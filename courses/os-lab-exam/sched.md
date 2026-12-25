# 进程调度

来源：CPU Scheduling 课堂、Lab 2 `proc.c`、12-15 / 12-22 课堂复习提示、24–25 笔试大题一。

::: info 本章核心清单（12/22 晚正式通知：唯一非 Bonus 必考核心，含两个小题！）
1. 理解为什么需要调度、进程五态转换，以及 **PCB（`struct task_struct`）** 中参与调度的核心字段（框架会给，不用背拼写，只需 1 秒认出作用）。
2. 吃透**最可能出成“两小题”的核心组合**：
   - 组合 A：Lab 2 的 **`do_timer()` + `schedule()`**（两段紧耦合内核回调，各约 6~10 行）；
   - 组合 B：**两种基础调度算法各 1 小题**（如 **Round Robin 就绪队列** + **Lab 2 优先级计数 / SJF / SRTF / 优先级 / MLFQ**）。
3. 精准掌握寿老师重点点名的 **Round Robin 边界**：同刻到达 vs 时间片耗尽先后、中途到达、提前完成、队空切 `idle`。
4. 掌握 **FCFS / SJF / SRTF / 优先级（含 Aging）/ MLFQ** 的 5~10 行核心 C 逻辑与平局方向。
:::

## 为什么需要进程调度，进程有哪些状态？

> **一句话记住**：单核 CPU 同一时刻只能运行 1 个进程，操作系统用**进程状态**区分“正在跑、排队等 CPU、在等外部事件”三类进程，再由**调度器**决定下一个把 CPU 交给谁。

### 1. 基本概念：进程、PCB 与 `struct task_struct` 字段速查

程序编译后只是硬盘上的静态文件；加载进内存执行时，就成为动态的 **Process（进程，拥有独立内存和运行栈的执行实例）**。

单核 CPU 同一时刻只能跑 1 个进程。为了能随时暂停当前进程、换另一个进程上 CPU、过会儿再切回来接着跑，操作系统为每个进程维护一块档案结构体，叫做 **PCB（Process Control Block，进程控制块）**。在 Lab 2 中它就是 `struct task_struct`：

```c
/* 线程执行上下文（由底层汇编 __switch_to 保存/恢复，机考纯 C 调度代码一般不直接改） */
struct thread_struct {
    uint64_t ra;     // 返回地址寄存器：下次切回该线程时从哪条指令继续跑
    uint64_t sp;     // 栈指针：每个线程独立的运行栈顶
    uint64_t s[12];  // s0~s11 被调用者保存寄存器：暂停时必须保留的现场
};

/* Lab 2 与机考通用进程/线程控制块 PCB（机考题面会直接给出结构体定义，不用死背，只需看懂用途） */
struct task_struct {
    uint64_t state;     // 当前状态（TASK_RUNNING / TASK_READY / TASK_BLOCKED / TASK_TERMINATED）
    uint64_t counter;   // 本次时间片剩余拍数：Lab 2 重置为 priority；RR/MLFQ 上场时设为 quantum
    uint64_t priority;  // 静态优先级：Lab 2 全 0 重置或 Priority 调度时使用
    uint64_t pid;       // 唯一进程号：平局判断（Tie-breaking）用
    /* 以下字段在 Lab 2 死循环线程里没有，但在 RR / SJF / SRTF / MLFQ 题目中按需出现 */
    uint64_t burst;     // 总 CPU 运行需求（非抢占 SJF 比较用）
    uint64_t remaining; // 尚未跑完的总剩余时间（RR / SRTF 判提前完成与比较用）
    uint64_t level;     // 当前所在队列层级（仅 MLFQ 使用）
    struct thread_struct thread; // 上下文现场（Lab 4/5 还会多出 pgd 页表基址与 mm）
};
```

> **机考看代码要点**：整章后续的 Lab 2、RR、SJF/SRTF、MLFQ 代码都复用同一个 `struct task_struct` 字段名——**`counter` 始终表示“本次上 CPU 还能再跑几拍（当前时间片余额）”**，`remaining` 表示“进程总共还剩几拍没跑完”；不考手写汇编上下文切换。

### 2. 进程为什么分成五种状态？

一个进程从诞生到结束不会一直占着 CPU，操作系统用 5 种状态管理它，共 6 条核心状态转移路径：

1. **New（新建态）→ Ready（就绪态）**：进程刚创建并准备好运行环境（Admitted），被放入 **Ready Queue（就绪队列，存放“万事俱备、只差 CPU”的进程列表）** 排队。
2. **Ready → Running（运行态）**：CPU 空闲或发生切换时，**Scheduler（调度器）** 选中一个就绪进程分派（Dispatch）给 CPU，单核系统中此时**至多只有 1 个进程**处于 `Running`。
3. **Running → Ready（被抢占 / 时间片耗尽）**：正在运行的进程还没做完，但硬件 **Timer Interrupt（时钟中断，由硬件定时器周期发出的中断信号）** 通知操作系统本次分配的 **Time Quantum（时间片，单次允许连续占用 CPU 的最大时长）** 已耗尽，或有更高优先级进程触发了 **Preemption（抢占，强制让当前进程暂停让出 CPU）**。内核保存现场后把它放回 Ready Queue。
4. **Running → Blocked（阻塞态 / 等待态）**：正在运行的进程主动等待慢速 I/O（如读磁盘）或等待尚未就绪的同步信号量。即便给它 CPU 它也算不下去，因此被移出 CPU 标记为 `Blocked`——**调度器绝不选 `Blocked` 状态的进程**。
5. **Blocked → Ready（唤醒，Wakeup）**：外部事件完成，内核把该进程状态改回 `Ready` 并放回 Ready Queue。注意：**唤醒默认只改状态和入队，不会立刻抢占 CPU，也不会擅自重置 `counter`**。
6. **Running → Terminated（终止态）**：进程全部运行需求完成（剩余时间归零），退出释放资源。

顺着上面 6 条因果再看状态转换图：

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Ready: Admitted 入就绪队列
    Ready --> Running: Dispatch 调度选中
    Running --> Ready: Timer Interrupt 时间片耗尽或被抢占
    Running --> Blocked: I/O 或 wait 阻塞
    Blocked --> Ready: I/O 完成或 signal 唤醒
    Running --> Terminated: Exit 结束
    Terminated --> [*]
```

### 3. 调度指标怎么算？

每个进程有三个时间点/时长：**Arrival Time（到达时刻）**、**Burst Time（总 CPU 运行需求，未跑完的部分叫 Remaining Time）**、**Completion Time（完成时刻）**。
- **Turnaround Time（周转时间）**：从到达系统到彻底完成的总耗时（运行 + 在就绪队列等待）。
- **Waiting Time（等待时间）**：纯粹在 Ready Queue 里干等 CPU 的累计时间（不含运行时间，也不含在 `Blocked` 等 I/O 的时间）。

**数字例子**：某进程在时刻 `2` 到达，总需求 `3` 单位，最终在时刻 `11` 完成 → 周转时间 = `11 - 2 = 9`，等待时间 = `9 - 3 = 6`。

$$\text{Turnaround Time} = T_{\text{completion}} - T_{\text{arrival}},\quad \text{Waiting Time} = \text{Turnaround Time} - T_{\text{burst}}$$

> 自查技巧：对同一组进程，不论哪种调度算法，`(平均周转时间 - 平均等待时间)` 恒等于平均 `Burst Time`。

::: danger 高频陷阱
1. `Waiting Time` 不包含在 `Blocked` 状态等 I/O 的时间。
2. 唤醒（Wakeup）只让进程从 `Blocked → Ready`，不保证立刻上 CPU，也不保证插到队首。
:::

## Lab 2 计数调度：`do_timer()` 与 `schedule()`

> **一句话记住**：这是真实内核的回调式调度原型——评测框架每推进 1 拍时钟调用一次 `do_timer()`，先判 `idle` 与 `counter == 0` 再减 1，归零后调用 `schedule()` 选出 `counter` 最大的可运行线程，全为 0 时集体重置为 `priority`。

### 1. 真实内核里是怎么运转的？

在真实操作系统内核（以及 Lab 2）中，时间是由硬件时钟一拍一拍真实推进的，**不存在“跳过时间”的操作**：
- 所有线程指针放在数组 `task[0 .. nr_tasks - 1]` 中。
- **`task[0]` 是 `idle`（空闲兜底线程）**：当系统里没有任何普通进程处于可运行状态时，CPU 切到 `idle` 执行低功耗等待指令（如 RISC-V 的 `wfi`），静静等下一次中断到来。`idle` 的 `priority = 0`、`counter = 0`，不参与普通线程竞争。
- **`task[1 .. nr_tasks - 1]` 是普通线程**：每个线程有静态 `priority`（Lab 2 中 `1` 最低、`10` 最高），以及本轮剩余时间片 `counter`。

每次时钟中断进入 `do_timer()`，与 `schedule()` 按两步配合：
1. **`do_timer()`**：如果当前正在跑 `idle`（或当前线程已经不是运行态、或 `counter` 已经是 `0`），直接调 `schedule()`；否则执行 `current->counter--`，若减完还 `> 0` 就直接返回继续跑，减到 `0` 再调 `schedule()`。
2. **`schedule()`**：从 `i = 1` 到 `nr_tasks - 1` 扫描可运行线程，选 `counter` 最大的 `next`（严格大于 `>` 时，平局选 PID 较小者）。如果扫完发现 `max_counter == 0`（本轮全部耗尽），就把所有普通线程重置 `counter = priority` 再重扫一次；如果重置后依然没有可运行线程（例如全部处于 `TASK_BLOCKED`），直接 `switch_to(idle)` 兜底。

```c
// Lab 2 原型 + PTA 安全防坑版（约 10 行核心逻辑）
void do_timer(void) {
    if (current == idle || current->state != TASK_RUNNING || current->counter == 0) {
        schedule();
        return;
    }
    current->counter--;          // 必先判 0 再自减，防止 uint64_t 无符号下溢
    if (current->counter == 0) {
        schedule();
    }
}

void schedule(void) {
    // 1. 直接扫一遍，找 counter 最大的非阻塞线程（idle->counter == 0，天然作初值）
    struct task_struct *next = idle;
    for (int i = 1; i < nr_tasks; ++i) {
        if (task[i]->state == TASK_BLOCKED) continue;
        if (task[i]->counter > next->counter) next = task[i];
    }

    // 2. 全为 0 没找到时，集体重置后再扫一遍（不递归，彻底防全阻塞栈溢出）
    if (next == idle) {
        for (int i = 1; i < nr_tasks; ++i)
            task[i]->counter = task[i]->priority;
        for (int i = 1; i < nr_tasks; ++i) {
            if (task[i]->state == TASK_BLOCKED) continue;
            if (task[i]->counter > next->counter) next = task[i];
        }
    }

    // 3. 统一交接（找到切 next；全阻塞时 next 仍是 idle，自动切回 idle）
    switch_to(next);
}
```

::: warning PTA 改编 Lab 2 时最常考的 3 个细节
1. **无符号下溢**：`counter` 是 `uint64_t`，忘了先判 `counter == 0` 就自减会回绕成 $2^{64}-1$。
2. **全阻塞兜底**：原实验简化成只有 `TASK_RUNNING` 一种状态，直接递归 `schedule()`；PTA 如果有 `TASK_BLOCKED`，必须像上面这样“重置后再扫一遍即止”，找不到时 `next` 保持 `idle` 直接 `switch_to(idle)`，避免递归栈溢出。
3. **平局方向**：正序 + `>` 选 PID 较小者；正序 + `>=`（或倒序 + `>`）选 PID 较大者，读题时务必核对。
:::

## Round Robin (RR) 队列维护与同刻到达边界

> **一句话记住**：Round Robin（时间片轮转调度）用 FIFO 就绪队列让每个就绪进程轮流跑至多 1 个时间片 `quantum`；寿老师特别强调：**必须写清“当前进程时间片耗尽”与“新进程同刻到达”的先后入队顺序，以及提前完成和队空返回 `idle` 的处理**。

### 1. 为什么要有 Round Robin？

如果只按到达顺序让先来的进程一口气跑完（**FCFS，First-Come First-Served，先来先服务**），一旦前面有个超长计算任务，后面的短任务只能干等（称为 **Convoy Effect，护航效应**）。

**Round Robin（RR）** 给每次上 CPU 加上时间上限 `quantum`（时间片），所有就绪进程排成一条 FIFO（先进先出）队列：每次叫队首跑至多 `quantum`，没跑完就退回队尾重新排。队列里有 $N$ 个就绪进程时，任一进程再次拿到 CPU 前最多等待 $(N-1)q$，彻底消除了 **Starvation（饥饿，进程长期得不到 CPU）**。

### 2. 机考最主流形态：内核回调式 10 行填空

结合 12 月 22 日张老师和伍老师的最新说明（**框架搭好、队列指针操作封装成现成辅助函数、只填一个约 10 行的核心函数**），PTA 考 RR 极可能长成下面这种**按拍回调**形式——外部框架按真实时钟每 1 拍推进 `now`、把本拍到达的新进程入队或传给你，你只负责填调度决策函数：

```c
/* 复用上文的 struct task_struct：RR 只需用到下面 4 个字段 */
struct task_struct {
    uint64_t state;      // TASK_RUNNING / TASK_READY / TASK_TERMINATED
    uint64_t pid;        // 进程号
    uint64_t counter;    // 本次时间片剩余拍数（上 CPU 时设为 quantum，每拍减 1）
    uint64_t remaining;  // 进程总剩余运行时间（减到 0 表示任务彻底结束）
};

// 假设框架已封装好：q_push(p) 入队尾、q_pop() 弹队首、q_empty() 判空
// 规则：新到达进程已由框架在调本函数前放入 Ready Queue（即“新到先入队”）
struct task_struct *rr_on_tick(struct task_struct *cur, uint64_t quantum) {
    // 1. 当前有普通进程在跑：扣 1 拍，按“结束 / 到期 / 继续”三选一
    if (cur != NULL && cur != idle) {
        if (cur->counter > 0 && cur->remaining > 0) { // 同时 >0 再自减，防下溢且不误扣
            cur->counter--;
            cur->remaining--;
        }
        if (cur->remaining == 0) {
            cur->state = TASK_TERMINATED;     // 跑完：不回队，往下换新人
        } else if (cur->counter == 0) {
            cur->state = TASK_READY;
            q_push(cur);                      // 时间片耗尽：回队尾，往下换新人
        } else {
            return cur;                       // 既没完也没到期：直接继续跑
        }
    }

    // 2. 走到这里一定需要换新人：队空切 idle，非空弹队首并重设时间片
    if (q_empty()) return idle;
    struct task_struct *next = q_pop();
    next->state = TASK_RUNNING;
    next->counter = quantum;
    return next;
}
```

看懂上面代码里的 **3 个核心边界**：
1. **提前完成立刻切换**：哪怕本次时间片还没用完（`counter > 0`），只要 `remaining == 0` 就直接置 `TASK_TERMINATED` 并切下一个，绝不空占剩下的时间片。
2. **先判 `remaining == 0` 再判 `counter == 0`**：如果进程恰好在时间片最后一拍把任务跑完，两个值会同时变成 `0`，必须先判结束，不能把已完成的进程误塞回队列。
3. **队空兜底**：`q_empty()` 时返回 `idle`（或按题干返回 `NULL`），真实时钟由外部框架自然推进到下一拍。

**补充：外层总调度循环长什么样？（看懂谁在调你的 `rr_on_tick`）**
机考大概率已把外层循环写成现成框架、只让你填 `rr_on_tick()`；但看懂下面这 18 行外层代码，上考场就能 30 秒核对清“谁扣时间、新到达在哪入队、队空返回什么”：

```c
/* RR 外层总循环（逐拍驱动 Tick-by-Tick）：通常由考试框架提供 */
void run_rr_simulation(struct task_struct tasks[], int n, uint64_t quantum) {
    struct task_struct *cur = idle; // 当前正在 CPU 上运行的进程指针（空闲时指向 idle）
    int finished = 0;               // 已彻底运行结束的进程数量

    for (uint64_t now = 0; finished < n; ++now) { // now 为当前物理时钟拍数，每拍 +1，无需跳时
        // ① [框架] 把本拍刚到达（state 仍为新建 TASK_NEW 且 arrival == now）的进程放入队尾
        for (int i = 0; i < n; ++i) {
            if (tasks[i].state == TASK_NEW && tasks[i].arrival == now) {
                tasks[i].state = TASK_READY;
                q_push(&tasks[i]);
            }
        }
        // ② [考题核心 10 行] 结算上一拍的 cur，并决定下一拍谁上 CPU
        struct task_struct *prev = cur; // 暂存结算前正在跑的进程，便于下面检查它是否刚结束
        cur = rr_on_tick(cur, quantum);
        // ③ [框架] 如果 prev 刚好在这一拍结束且尚未登记 finish，记录它的完成时刻
        if (prev != idle && prev->state == TASK_TERMINATED && prev->finish == 0) {
            prev->finish = now;
            finished++;
        }
    }
}
```

> **考场读外层框架 3 步检查**：① `remaining--` 和 `counter--` 是框架先扣了，还是归你扣（别重复减）；② `arrival == now` 的新进程是在调你函数之前还是之后入队；③ 队空时框架期待返回 `idle` 还是 `NULL`。

### 3. 最容易糊涂的边界：同刻入队顺序（Tie-breaking Rule）到底怎么回事？

上面 `rr_on_tick()` 里只写了“把旧进程 `cur` 放回队尾”，没写“把新到达进程放进队尾”，是因为那一步在外部框架里。把两步拼到一起看，就一下明白了：

**先看一个最小例子**：设时间片 `quantum = 2`，`P1` 在 `t = 0` 到达（需要 9 拍），`P2` 在 **`t = 2`** 到达（需要 3 拍）。
- `t = 0 ~ 2`：`P1` 在 CPU 上跑了 2 拍，此时 Ready Queue 是**空的**。
- 来到 **`t = 2`** 这一瞬间，**同时撞上了两件事**：
  - 事件 A：`P1` 的 `counter` 减到 `0`（时间片用完但 `remaining = 7 > 0`），必须 `q_push(P1)` 退回队尾；
  - 事件 B：`P2` 恰好在 `t = 2` 到达，必须 `q_push(P2)` 放进队尾。

两人都要进同一个空队列，**谁先执行 `q_push`，谁就排在队首，下一拍就先上 CPU**：

| 规则名称 | `t = 2` 时的两步先后顺序 | `t = 2` 结束后队列（左队首） | `t = 2 ~ 4` 谁运行？ |
| :--- | :--- | :--- | :--- |
| **新到先入队**（`newly arrived first`） | 先 `q_push(P2)`，再 `q_push(P1)` | `[P2, P1]` | 弹出队首 **`P2`** |
| **旧者先回队**（`preempted first`） | 先 `q_push(P1)`，再 `q_push(P2)` | `[P1, P2]` | 弹出队首 **`P1`**（连跑第 2 个时间片） |

体现在每一拍的完整调度代码里，区别就是**前两行谁写在上面**：

```c
/* 规则 1：新到先入队（t=2 队列变 [P2, P1]，下一拍跑 P2） */
enqueue_new_arrivals(now);        // ① 先把 t=now 新到达的进程放进队尾
handle_cur_tick_and_requeue();    // ② 再把刚耗尽时间片的旧进程 cur 放回队尾
cur = dispatch_if_needed(cur);    // ③ 需要换人时，从队首弹出下一个运行

/* 规则 2：旧者先回队（t=2 队列变 [P1, P2]，下一拍继续跑 P1） */
handle_cur_tick_and_requeue();    // ① 先把刚耗尽时间片的旧进程 cur 放回队尾
enqueue_new_arrivals(now);        // ② 再把 t=now 新到达的进程放进队尾
cur = dispatch_if_needed(cur);    // ③ 需要换人时，从队首弹出下一个运行
```

**那“中途到达一定排在前面”又是什么意思？**
把上面例子里的 `P2` 改成在 **`t = 1`**（`P1` 时间片还没跑完的半路上）到达，走一遍就清楚了：
- 到 `t = 1` 时：`P2` 已经执行 `q_push(P2)` 进队了，队列是 `[P2]`；此时 `P1` 才跑 1 拍（`counter` 从 `2` 变 `1`，还没耗尽），**不会回队**，继续在 CPU 上跑。
- 到 `t = 2` 时：`P1` 才跑满 2 拍执行 `q_push(P1)` 退回队尾——而 `P2` 早在 1 拍之前就进队了，所以无论规则 1 还是规则 2，队列都一定是 `[P2, P1]`。

> **做题口诀**：同刻规则只管 `arrival == now` 撞在一起的那一瞬间；早于 `now`（时间片中途）到达的进程早就进队了，永远排在退回的旧进程前面。

### 4. 用真题数据步进推演（验证同刻边界）

下面直接给出完整输入表（数据取自 [24–25 笔试回忆] 大题一的 4 个进程；原笔试题问的是 FCFS / 抢占式 SJF / 抢占式优先级，这里借用同一张表来跑 **Round Robin**，专门用来观察 `t = 2, 4, 6` 三个“新进程到达与时间片耗尽撞在同一时刻”的边界）：

**题面**：单核 CPU，采用 Round Robin 调度，时间片 **`quantum = 2`**，采用**新到先入队**规则。请画出时间轴上的执行顺序，并求出 4 个进程各自的完成时刻（Completion Time）、平均等待时间与平均周转时间。

| 进程 | Arrival Time（到达时刻） | Burst Time（总运行需求） |
| :--- | ---: | ---: |
| `P1` | `0` | `9` |
| `P2` | `2` | `3` |
| `P3` | `4` | `5` |
| `P4` | `6` | `3` |

对照上面的输入表，点击下方「下一步」观察每 2 拍的队列变化，以及 `t = 8 → 9` 时 `P2` 提前完成的切换：

<Walkthrough
  title="分步推演：RR（quantum = 2，新到达进程优先于时间片耗尽进程入队）"
  :steps="[
    't = 0~2：P1 出队运行 2 单位（rem = 7）。t = 2 时 P2 到达、P1 时间片耗尽，按新到先入队，队列变为 [P2, P1]。',
    't = 2~4：队首 P2 出队运行 2 单位（rem = 1），队列余 [P1]。t = 4 时 P3 先入队、P2 后回队，队列变为 [P1, P3, P2]。',
    't = 4~6：队首 P1 出队运行 2 单位（rem = 5），队列余 [P3, P2]。t = 6 时 P4 先入队、P1 后回队，队列变为 [P3, P2, P4, P1]。',
    't = 6~8：队首 P3 出队运行 2 单位（rem = 3），无新进程到达，P3 回队尾，队列变为 [P2, P4, P1, P3]。',
    't = 8~9：队首 P2 只剩 1 单位，run = min(1, 2) = 1，在 t = 9 立即完成退出（Completion = 9，不回队），t = 9 立刻切换到 P4。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 220" role="img" aria-label="Round Robin Gantt chart and ready queue step by step">
      <text x="16" y="22" class="ttl">时间轴 Gantt Chart（0~10）</text>
      <line x1="20" y1="78" x2="540" y2="78" class="axis"/>
      <text x="20" y="96" class="mono small">0</text>
      <text x="120" y="96" class="mono small">2</text>
      <text x="220" y="96" class="mono small">4</text>
      <text x="320" y="96" class="mono small">6</text>
      <text x="420" y="96" class="mono small">8</text>
      <text x="470" y="96" class="mono small">9</text>
      <text x="520" y="96" class="mono small">10</text>
      <g data-show="1-">
        <rect x="20" y="38" width="100" height="40" class="node" data-hl="1"/>
        <text x="70" y="63" text-anchor="middle" class="mono">P1 (rem:7)</text>
      </g>
      <g data-show="2-">
        <rect x="120" y="38" width="100" height="40" class="node" data-hl="2"/>
        <text x="170" y="63" text-anchor="middle" class="mono">P2 (rem:1)</text>
      </g>
      <g data-show="3-">
        <rect x="220" y="38" width="100" height="40" class="node" data-hl="3"/>
        <text x="270" y="63" text-anchor="middle" class="mono">P1 (rem:5)</text>
      </g>
      <g data-show="4-">
        <rect x="320" y="38" width="100" height="40" class="node" data-hl="4"/>
        <text x="370" y="63" text-anchor="middle" class="mono">P3 (rem:3)</text>
      </g>
      <g data-show="5-">
        <rect x="420" y="38" width="50" height="40" class="node wn" data-hl="5"/>
        <text x="445" y="63" text-anchor="middle" class="mono wtxt">P2✓</text>
        <rect x="470" y="38" width="50" height="40" class="node hl" data-hl="5"/>
        <text x="495" y="63" text-anchor="middle" class="mono atxt">P4…</text>
      </g>
      <text x="16" y="130" class="ttl">关键时刻操作完后的 Ready Queue（左 Head，右 Tail）</text>
      <g data-show="1-">
        <rect x="20" y="142" width="122" height="60" rx="6" class="box" data-hl="1"/>
        <text x="81" y="162" text-anchor="middle" class="mono small atxt">t=2 结束</text>
        <text x="81" y="180" text-anchor="middle" class="mono">[P2, P1]</text>
        <text x="81" y="195" text-anchor="middle" class="small">P2先入, P1后回</text>
      </g>
      <g data-show="2-">
        <rect x="152" y="142" width="126" height="60" rx="6" class="box" data-hl="2"/>
        <text x="215" y="162" text-anchor="middle" class="mono small atxt">t=4 结束</text>
        <text x="215" y="180" text-anchor="middle" class="mono">[P1, P3, P2]</text>
        <text x="215" y="195" text-anchor="middle" class="small">P3先入, P2后回</text>
      </g>
      <g data-show="3-">
        <rect x="288" y="142" width="126" height="60" rx="6" class="box" data-hl="3"/>
        <text x="351" y="162" text-anchor="middle" class="mono small atxt">t=6 结束</text>
        <text x="351" y="180" text-anchor="middle" class="mono">[P3, P2, P4, P1]</text>
        <text x="351" y="195" text-anchor="middle" class="small">P4先入, P1后回</text>
      </g>
      <g data-show="4-">
        <rect x="424" y="142" width="122" height="60" rx="6" class="box" data-hl="4-5"/>
        <text x="485" y="162" text-anchor="middle" class="mono small atxt">t=8 / t=9</text>
        <text x="485" y="180" text-anchor="middle" class="mono">[P2, P4, P1, P3]</text>
        <text x="485" y="195" text-anchor="middle" class="small">t=9 P2完成不回队</text>
      </g>
    </svg>
  </div>
</Walkthrough>

| 对比维度 | 新到先入队 (`new_first = true`) | 旧者先回队 (`new_first = false`) |
| :--- | :--- | :--- |
| `t = 2` 处队列 | `[P2, P1]`（`t = 2` 切到 P2） | `[P1, P2]`（P1 连跑第 2 个时间片） |
| 完成时刻（P1~P4） | `20, 9, 19, 16` | `19, 11, 20, 18` |
| 平均等待 / 平均周转 | `8.0 / 13.0` | `9.0 / 14.0` |

### 5. 补充：如果题目出成“离线输入表算完成时刻”（而非内核回调）

少数类似数据结构题的考法不给你外层按拍时钟，而是直接给你按到达时刻从小到大排好序的完整数组 `arrival[]`、`burst[]`，让你自己写主循环把每个进程的完成时刻填进 `finish[]`。

先看清这段代码里用到的所有变量，每个都只干一件事：

| 变量名 | 含义与作用 |
| :--- | :--- |
| `n` | 进程总数（下标 `0 .. n-1`，已按 `arrival[]` 从小到大排好序）。 |
| `pending` | **待到达指针（下一个尚未到达的进程下标，初值 `0`）**：`0 .. pending-1` 都已到达过，`pending .. n-1` 还没到点；`pending == n` 表示全部进程都已到达。 |
| `ready[]`、`head`、`tail` | 用普通数组手写的**环形 FIFO 就绪队列**：`head` 指向队首（下一次出队位置），`tail` 指向队尾空位（下一次入队位置）；`head == tail` 表示队空，`head < tail` 表示队里有进程；下标对数组容量 `CAP` 取模即可循环复用空间。 |
| `now` | 当前仿真时钟时刻（初值 `0`）。因为没有真实硬件时钟，每次直接把 `now` 往后推进一整段 `run`。 |
| `remaining[]` | 每个进程还剩多少运行时间（初值拷贝自 `burst[]`，减到 `0` 表示完成）。 |
| `run` | 当前进程本次上 CPU 实际运行的时长，取 `min(remaining[pid], quantum)`（防止最后一段不足时间片时多加时间）。 |
| `new_first` | 布尔开关：`true` 表示同刻撞车时**新到先入队**，`false` 表示**旧者先回队**。 |
| `finish[]` | 输出数组，`finish[pid]` 记录进程 `pid` 跑完的时刻。 |

看懂上面的变量后，再逐行读这段循环：

```c
// 离线事件模拟版（仅当题目直接给 arrival[]/burst[] 让你写完整主循环时使用）
// 初值：pending = 0（还没任何进程到达）, head = tail = 0（队列空）, now = 0, CAP = 1024
while (pending < n || head < tail) {       // 只要“还有未来未到达的进程”或“就绪队列非空”，就不能停
    // ① 队空但还有未来进程没到：直接把时钟快进到下一个待到达进程 arrival[pending] 的到达时刻
    if (head == tail && now < arrival[pending])
        now = arrival[pending];

    // ② 把所有在当前时刻 now 及之前到达的进程依次入队，并把 pending 往后移
    while (pending < n && arrival[pending] <= now)
        ready[tail++ % CAP] = pending++;

    // ③ 弹出队首进程 pid，实际运行 run = min(剩余时间, 时间片)，推进时钟并扣减剩余时间
    int pid = ready[head++ % CAP];
    int run = remaining[pid] < quantum ? remaining[pid] : quantum;
    now += run;
    remaining[pid] -= run;

    // ④ 放回旧进程前，先把“时间片中途到达(arrival < now)”的进程入队；
    //    若规则为新到先入队(new_first == true)，把“同刻到达(arrival == now)”也一并先入队
    while (pending < n && (arrival[pending] < now || (new_first && arrival[pending] == now)))
        ready[tail++ % CAP] = pending++;

    // ⑤ 旧进程没跑完就退回队尾；跑完了就登记完成时刻 finish[pid]
    if (remaining[pid] > 0)
        ready[tail++ % CAP] = pid;
    else
        finish[pid] = now;
}
```

## 抢占式 SJF（SRTF）、优先级与常见调度变体

> **一句话记住**：如果两道调度小题除了 Lab 2 / RR 之外还考到其他经典算法，核心都只是换一个“**从就绪进程里挑谁**”或“**用完时间片放回哪条队列**”的 5~10 行规则。

### 1. FCFS、SJF / SRTF 与 Priority（优先级）核心对比

- **FCFS（First-Come First-Served，先来先服务）**：非抢占，直接按到达顺序取 FIFO 队首一直跑到 `remaining == 0`。
- **SJF / SRTF（Shortest Job First / Shortest Remaining Time First，短作业优先 / 最短剩余时间优先）**：非抢占 SJF 只在当前进程结束后挑 `burst` 最小的；抢占式 SRTF 在每拍/新进程到达时都挑当前 **`remaining` 最小** 的（理论平均等待时间最短）。
- **Priority Scheduling（优先级调度）**：挑优先级最高者（有非抢占和抢占两种）。固定优先级可能导致低优先级进程 **Starvation（饥饿）**，常用 **Aging（老化，随等待时间递增逐步提高优先级）** 解决。

**外层总调度循环怎么驱动它们？（FCFS / SJF / SRTF / Priority 共用同一套 20 行外层）**

与 RR 用 FIFO 队列不同，FCFS / 非抢占 SJF / 抢占 SRTF / 优先级调度在逐拍模拟时可以**完全共用同一个外层总循环**——区别仅仅在于中间调用的 8 行选人函数 `pick_next(cur, tasks, n)`：

```c
/* 通用外层总循环：把 pick_next 换成 pick_fcfs / pick_sjf / pick_srtf / pick_priority 即可切换算法
 * 参数：raw[] 进程结构体数组，n 进程总数，pick_next 当前选用的“8 行选人函数” */
void run_array_scheduler(struct task_struct raw[], int n,
                         struct task_struct *(*pick_next)(struct task_struct *, struct task_struct *[], int)) {
    struct task_struct *tasks[64]; // 指向每个进程结构体的指针数组（供 pick_next 统一遍历）
    for (int i = 0; i < n; ++i) tasks[i] = &raw[i];
    struct task_struct *cur = idle; // 当前正在 CPU 上运行的进程指针（空闲时为 idle）
    int done = 0;                   // 已彻底结束的进程计数

    for (uint64_t now = 0; done < n; ++now) { // now 为当前物理时钟拍数
        // ① [框架] 把本拍新到达的进程从 TASK_NEW 置为就绪态 TASK_READY
        for (int i = 0; i < n; ++i)
            if (raw[i].state == TASK_NEW && raw[i].arrival == now)
                raw[i].state = TASK_READY;

        // ② [考题核心 8 行] 调用选人函数，决定这一拍谁上 CPU（是否抢占完全由 pick_next 决定）
        struct task_struct *next = pick_next(cur, tasks, n);
        if (cur != next) { // 发生切换：把被换下的旧进程改回就绪态，把新进程改为运行态
            if (cur != idle && cur->state == TASK_RUNNING) cur->state = TASK_READY;
            if (next != idle) next->state = TASK_RUNNING;
            cur = next;
        }
        // ③ [框架] 让选中的进程跑完这一拍（now ~ now+1），若总剩余时间归 0 则登记完成时刻
        if (cur != idle) {
            cur->remaining--;
            if (cur->remaining == 0) {
                cur->state = TASK_TERMINATED;
                cur->finish = now + 1;
                cur = idle;
                done++;
            }
        }
    }
}
```

其中各算法对应的 5~8 行选人函数只改比较逻辑（参数 `cur` 是当前运行进程，`tasks[0..n-1]` 是全部进程指针数组，`best` 是目前扫到的最优候选）：

```c
// 1. 抢占式 SRTF（以未完成的 cur 为初始 best，仅当候选 remaining 严格更小时才抢占）
struct task_struct *pick_srtf(struct task_struct *cur, struct task_struct *tasks[], int n) {
    struct task_struct *best =
        (cur != NULL && cur != idle && cur->state == TASK_RUNNING && cur->remaining > 0) ? cur : NULL;
    for (int i = 0; i < n; ++i)
        if (tasks[i]->state == TASK_READY && (best == NULL || tasks[i]->remaining < best->remaining))
            best = tasks[i];
    return best != NULL ? best : idle;
}

// 2. 抢占式 Priority（数小优先；若改为数大优先只需把 < 换成 >；若改为非抢占则开头未完直接 return cur）
struct task_struct *pick_priority(struct task_struct *cur, struct task_struct *tasks[], int n) {
    struct task_struct *best =
        (cur != NULL && cur != idle && cur->state == TASK_RUNNING && cur->remaining > 0) ? cur : NULL;
    for (int i = 0; i < n; ++i)
        if (tasks[i]->state == TASK_READY && (best == NULL || tasks[i]->priority < best->priority))
            best = tasks[i];
    return best != NULL ? best : idle;
}
```

沿用 24–25 笔试大题一数据（`P1(0,9,prio=1)`、`P2(2,3,prio=2)`、`P3(4,5,prio=0)`、`P4(6,3,prio=3)`，数小优先）的对照结果：

| 策略 | 执行轨迹（均在 `t = 20` 结束） | 完成时刻（P1~P4） | 平均等待 / 平均周转 |
| :--- | :--- | :--- | :--- |
| **FCFS（非抢占）** | `0:P1, 9:P2, 12:P3, 17:P4` | `9, 12, 17, 20` | `6.5 / 11.5` |
| **Preemptive SJF (SRTF)** | `0:P1, 2:P2, 5:P3, 6:P4, 9:P3, 13:P1` | `20, 5, 13, 9` | `3.75 / 8.75` |
| **Preemptive Priority（数小优先）** | `0:P1, 4:P3, 9:P1, 14:P2, 17:P4` | `14, 17, 9, 20` | `7.0 / 12.0` |

### 2. Multilevel Feedback Queue（MLFQ，多级反馈队列）防冷门速览

课堂（10-22）重点讲过三层队列（如 `Q0` 8ms RR → `Q1` 16ms RR → `Q2` FCFS）：
- **新进程**先进入最高优先级队列 `Q0`（保证短交互任务快速响应）。
- **选人规则**：总是从**编号最小（优先级最高）且非空**的队列取队首运行。
- **降级规则**：若进程把当前队列 `level` 的整个时间片用满仍未完成，说明偏向长计算，将其降级到下一层 `if (level + 1 < MAX_LEVEL) level++` 再入队；若在时间片用满前就因 I/O 阻塞或提前结束，则**不降级**。

```c
// MLFQ 按拍回调完整逻辑
// 已知：MAX_LEVEL 为总队列层数（如 3 层即 0/1/2），quantum[lv] 为第 lv 层的时间片长度
// 框架封装：q_push(lv, p) 压入第 lv 队尾，q_pop(lv) 弹第 lv 队首，q_empty(lv) 判第 lv 队是否空
// 外层总循环与 RR 相同，只把新到达进程一律设为 level = 0 并调用 q_push(0, p) 入最高级队列
struct task_struct *mlfq_on_tick(struct task_struct *cur) {
    if (cur != NULL && cur != idle) {
        if (cur->counter > 0 && cur->remaining > 0) {
            cur->counter--;
            cur->remaining--;
        }
        if (cur->remaining == 0) {
            cur->state = TASK_TERMINATED;
        } else if (cur->counter == 0) {
            if (cur->level + 1 < MAX_LEVEL) cur->level++; // 用满本层时间片才降到下一层（不越界）
            cur->state = TASK_READY;
            q_push(cur->level, cur);
        } else {
            return cur;                                   // 既没完也没到期，继续跑
        }
    }
    for (int lv = 0; lv < MAX_LEVEL; ++lv) {              // lv 为队列层号，从 0（最高优）往下找首个非空队列
        if (!q_empty(lv)) {
            struct task_struct *next = q_pop(lv);
            next->state = TASK_RUNNING;
            next->counter = quantum[lv];                  // 按该队列层级分配对应时间片
            return next;
        }
    }
    return idle;
}
```

::: danger 易错点
1. **比较对象**：SRTF 比较的是当前**剩余时间 `remaining`**，不是初始总 `burst`。
2. **优先级方向**：理论题常约定数小优先，Lab 2 代码约定 `1` 最低、`10` 最高，写 `<` 还是 `>` 前必须看清题干。
3. **MLFQ 边界**：最高级 `level` 降级时别越界（`level + 1 < MAX_LEVEL`），已在最底层队列的进程不能继续加 1。
:::

## 课件原例对照（Ch5 PPT 高频原型）

> **一句话记住**：张治坤班 `ch5 CPU Scheduling.pptx` 里的经典数字例题，可以直接对应机考“同一框架两小题”的出题套路；先把这几组原表和边界跑通，遇到改编题就能直接套用。

### 1. 同表双小题原型：非抢占 SJF vs 抢占式 SRTF（Ch5 5.13–5.15）

课件第 5.14 页和第 5.15 页共用完全相同的 4 个进程输入表，区别只有一条：**是否允许中途抢占**。注意第 5.13 页明确给出的抢占条件是新到达进程的 CPU 需求**严格小于**当前运行进程的剩余时间（代码里必须写 `<`，相等时不抢占）。

| 进程 | Arrival Time（到达时刻） | Burst Time（总运行需求） | 5.14 非抢占 SJF 等待时间 | 5.15 抢占式 SRTF 等待时间 |
| :--- | ---: | ---: | ---: | ---: |
| `P1` | 0 | 7 | 0（0–7） | 9（0–2, 11–16） |
| `P2` | 2 | 4 | 6（8–12） | 1（2–4, 5–7） |
| `P3` | 4 | 1 | 3（7–8） | 0（4–5） |
| `P4` | 5 | 4 | 7（12–16） | 2（7–11） |
| **平均等待** | — | — | **4.0** | **3.0** |

点击下方分步推演，对照两条甘特图看清为什么在 `t = 5` 时 `P4` 到达后仍然继续运行 `P2`：

<Walkthrough
  title="Ch5 5.14–5.15 同表分步推演：非抢占 SJF（上）vs 抢占式 SRTF（下）"
  :steps="[
    't = 0~2：只有 P1 在系统内，两种算法都先运行 P1。到 t = 2 时 P2(burst=4) 到达，P1 还剩 5。非抢占 SJF 继续跑 P1；抢占式 SRTF 因 4 < 5，立刻切换到 P2。',
    't = 4：P3(burst=1) 到达。此时 SRTF 中正在运行的 P2 还剩 2，因为 1 < 2，P3 立刻抢占 P2。非抢占 SJF 依然让 P1 跑到 t = 7 才结束。',
    't = 5：SRTF 中 P3 刚跑完（剩 0），同时 P4(burst=4) 到达。此刻就绪进程剩余时间分别为 P2=2、P4=4、P1=5，因此 SRTF 选最短的 P2 继续运行到 t = 7。',
    't = 7：非抢占 SJF 中 P1 终于完成，就绪池有 P2(4)、P3(1)、P4(4)，选最短的 P3(7~8) 再依次跑 P2(8~12) 和 P4(12~16)。SRTF 中 P2 完成，在 P4(4) 与 P1(5) 中选 P4(7~11)。',
    't = 11~16：SRTF 中 P4 完成，最后把 P1 剩下的 5 单位跑完（11~16），平均等待时间 3.0 小于非抢占 SJF 的 4.0。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 220" role="img" aria-label="Ch5 5.14 SJF and 5.15 SRTF Gantt chart comparison">
      <text x="16" y="20" class="ttl">5.14 非抢占 SJF（平均等待 = 4.0）</text>
      <line x1="20" y1="68" x2="540" y2="68" class="axis"/>
      <text x="20" y="84" class="mono small">0</text>
      <text x="230" y="84" class="mono small">7</text>
      <text x="260" y="84" class="mono small">8</text>
      <text x="380" y="84" class="mono small">12</text>
      <text x="500" y="84" class="mono small">16</text>
      <g data-show="1-">
        <rect x="20" y="30" width="210" height="36" class="node" data-hl="1-2"/>
        <text x="125" y="53" text-anchor="middle" class="mono">P1 (0-7)</text>
      </g>
      <g data-show="4-">
        <rect x="230" y="30" width="30" height="36" class="node wn" data-hl="4"/>
        <text x="245" y="53" text-anchor="middle" class="mono small wtxt">P3</text>
        <rect x="260" y="30" width="120" height="36" class="node" data-hl="4"/>
        <text x="320" y="53" text-anchor="middle" class="mono">P2 (8-12)</text>
        <rect x="380" y="30" width="120" height="36" class="node" data-hl="4-5"/>
        <text x="440" y="53" text-anchor="middle" class="mono">P4 (12-16)</text>
      </g>
      <text x="16" y="122" class="ttl">5.15 抢占式 SRTF（严格小于才抢占，平均等待 = 3.0）</text>
      <line x1="20" y1="170" x2="540" y2="170" class="axis"/>
      <text x="20" y="186" class="mono small">0</text>
      <text x="80" y="186" class="mono small">2</text>
      <text x="140" y="186" class="mono small">4</text>
      <text x="170" y="186" class="mono small">5</text>
      <text x="230" y="186" class="mono small">7</text>
      <text x="350" y="186" class="mono small">11</text>
      <text x="500" y="186" class="mono small">16</text>
      <g data-show="1-">
        <rect x="20" y="132" width="60" height="36" class="node" data-hl="1"/>
        <text x="50" y="155" text-anchor="middle" class="mono small">P1</text>
        <rect x="80" y="132" width="60" height="36" class="node hl" data-hl="1"/>
        <text x="110" y="155" text-anchor="middle" class="mono small atxt">P2</text>
      </g>
      <g data-show="2-">
        <rect x="140" y="132" width="30" height="36" class="node wn" data-hl="2"/>
        <text x="155" y="155" text-anchor="middle" class="mono small wtxt">P3</text>
      </g>
      <g data-show="3-">
        <rect x="170" y="132" width="60" height="36" class="node hl" data-hl="3"/>
        <text x="200" y="155" text-anchor="middle" class="mono small atxt">P2(剩2)</text>
      </g>
      <g data-show="4-">
        <rect x="230" y="132" width="120" height="36" class="node" data-hl="4"/>
        <text x="290" y="155" text-anchor="middle" class="mono">P4 (7-11)</text>
      </g>
      <g data-show="5-">
        <rect x="350" y="132" width="150" height="36" class="node" data-hl="5"/>
        <text x="425" y="155" text-anchor="middle" class="mono">P1 剩余5 (11-16)</text>
      </g>
      <text x="20" y="210" class="mono small">关键边界：t=5 时 P4(4) 到达，但 P2 只剩 2，故继续跑 P2；仅新到达/就绪剩余 &lt; 当前剩余时才切换。</text>
    </svg>
  </div>
</Walkthrough>

如果机考把 5.14 和 5.15 做成同一内核框架下的两道 8 行 C 函数填空，两者的差异集中在一句话——**是否先把未完成的 `cur` 直接返回（非抢占），还是以 `cur` 为初始 `best` 允许更短者覆盖（抢占）**：

```c
// 小题 A：非抢占 SJF（cur 未完成则继续跑；否则从 TASK_READY 里选 burst 最小者）
struct task_struct *pick_nonpreempt_sjf(struct task_struct *cur,
                                        struct task_struct *tasks[], int n) {
    if (cur != NULL && cur != idle && cur->state == TASK_RUNNING && cur->remaining > 0)
        return cur;
    struct task_struct *best = NULL;
    for (int i = 0; i < n; ++i) {
        if (tasks[i]->state != TASK_READY) continue;
        if (best == NULL || tasks[i]->burst < best->burst) best = tasks[i];
    }
    return best != NULL ? best : idle;
}

// 小题 B：抢占式 SRTF（以未完成的 cur 为初始 best，仅当候选 remaining 严格更小时才抢占）
struct task_struct *pick_preempt_srtf(struct task_struct *cur,
                                      struct task_struct *tasks[], int n) {
    struct task_struct *best =
        (cur != NULL && cur != idle && cur->state == TASK_RUNNING && cur->remaining > 0)
            ? cur : NULL;
    for (int i = 0; i < n; ++i) {
        if (tasks[i]->state != TASK_READY) continue;
        if (best == NULL || tasks[i]->remaining < best->remaining) best = tasks[i];
    }
    return best != NULL ? best : idle;
}
```

### 2. 课件其余高频数字例题速查（FCFS / RR `q=20` / 五进程对照）

| 课件页码 | 原始输入数据 | 算法与核心结果 | 写代码时的边界启示 |
| :--- | :--- | :--- | :--- |
| **Ch5 5.11–5.12** | `P1=24, P2=3, P3=3`（均 `t=0`） | FCFS 按 `P1,P2,P3` 等待 `0,24,27`（平均 `17`）；换序 `P2,P3,P1` 等待 `6,0,3`（平均 `3`） | 展示 **Convoy Effect（护航效应）**，FCFS 对到达顺序极其敏感。 |
| **Ch5 5.22** | `P1=53, P2=17, P3=68, P4=24`（均 `t=0`） | RR `q=20`：`P1(0-20), P2(20-37), P3(37-57), P4(57-77), P1(77-97), P3(97-117), P4(117-121), P1(121-134), P3(134-154), P3(154-162)`；完成时刻 `134, 37, 162, 121`，平均等待 `73` | `P2` 跑 `17` 提前完成立刻切走；只剩 `P3` 时仍按时间片在 `154` 切开。 |
| **Ch5 5.24** | `P1=6, P2=3, P3=1, P4=7`（均 `t=0`） | 非抢占 SJF 顺序 `P3,P2,P1,P4`，平均周转 `(1+4+10+17)/4 = 8`；RR 平均周转随 `q=1..7` 并非单调变化 | 切忌用直觉猜 `q` 越大平均周转越小，必须跑完序列再算。 |
| **Ch5 5.46–5.48** | 反推同组 5 进程：`10, 29, 3, 7, 12`（均 `t=0`） | 5.46 为 FCFS（`0,10,39,42,49,61`）；5.47 为非抢占 SJF（`P3,P4,P1,P5,P2`）；5.48 为 RR `q=10`（`P1,P2,P3,P4,P5,P2,P5,P2`） | 适合拿来当作自测用例，一次性交叉验证三种调度函数。 |

## 核心术语速查表

| 英文原名 | 定义 |
| :--- | :--- |
| **Process & PCB (`task_struct`)** | 正在执行的程序实例；PCB 保存状态、PID、`counter`、`priority` 和寄存器上下文。 |
| **Ready Queue & `idle`** | 就绪队列（存放等待 CPU 的进程）/ 队空时兜底运行的空闲线程（`task[0]`）。 |
| **Time Quantum / Time Slice** | 时间片（记作 `q`）。单次连续占用 CPU 的最大时长；到期由 Timer Interrupt 触发调度。 |
| **Arrival / Burst / Remaining Time** | 到达时刻 / 总 CPU 需求时长 / 当前尚未跑完的剩余时长。 |
| **Preemption / Context Switch** | 抢占（强制让出 CPU）/ 上下文切换（保存旧进程寄存器、恢复新进程寄存器）。 |
| **Turnaround & Waiting Time** | 周转时间 = `Completion - Arrival`；等待时间 = `Turnaround - Burst`（不含 I/O 等待）。 |
| **Tie-breaking Rule / Starvation** | 同刻或同值时的顺序约定 / 进程长期无法获得 CPU 的饥饿现象。 |

<SectionPractice section="sched" />
