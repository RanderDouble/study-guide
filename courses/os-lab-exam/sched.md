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

/* Lab 2 进程/线程控制块 PCB（机考题面会直接给出结构体定义，不用死背，只需看懂用途） */
struct task_struct {
    uint64_t state;    // 当前状态（TASK_RUNNING / TASK_READY / TASK_BLOCKED）
    uint64_t counter;  // 本轮剩余时间片：时钟中断扣它，调度器比它
    uint64_t priority; // 静态优先级：全为 0 重置时执行 counter = priority
    uint64_t pid;      // 唯一进程号：平局判断（Tie-breaking）用
    struct thread_struct thread; // 上下文现场（Lab 4/5 还会多出 pgd 页表基址与 mm）
};
```

> **机考看代码要点**：调度填空题通常只操作 `state`、`counter`（或 `remaining`）、`priority`、`pid` 这 4 个字段；不考手写汇编上下文切换。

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
    for (int round = 0; round < 2; ++round) { // 最多两轮，防止全阻塞时递归爆栈
        struct task_struct *next = NULL;
        uint64_t max_c = 0;
        for (int i = 1; i < nr_tasks; ++i) {  // 从 1 开始跳过 idle
            if (task[i]->state == TASK_BLOCKED) continue;
            if (task[i]->counter > max_c) {   // 严格大于：平局选 PID 较小者
                max_c = task[i]->counter;
                next = task[i];
            }
        }
        if (next != NULL) {
            switch_to(next);
            return;
        }
        if (round == 0) {
            for (int i = 1; i < nr_tasks; ++i)
                task[i]->counter = task[i]->priority;
        }
    }
    switch_to(idle); // 无可运行普通进程时切回 idle
}
```

::: warning PTA 改编 Lab 2 时最常考的 3 个细节
1. **无符号下溢**：`counter` 是 `uint64_t`，忘了先判 `counter == 0` 就自减会回绕成 $2^{64}-1$。
2. **全阻塞兜底**：原实验简化成只有 `TASK_RUNNING` 一种状态，直接递归 `schedule()`；PTA 如果有 `TASK_BLOCKED`，必须用上面的两轮循环，找不到时切 `idle`（或返回 `NULL`），避免栈溢出。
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
// 假设框架已封装好：q_push(p) 入队尾、q_pop() 弹队首、q_empty() 判空
// 规则：新到达进程已由框架在调本函数前放入 Ready Queue（即“新到先入队”）
struct task_struct *rr_on_tick(struct task_struct *cur, int quantum) {
    if (cur != NULL && cur != idle) {
        cur->remaining--;
        cur->slice_used++;
        if (cur->remaining == 0) {
            cur->state = TASK_TERMINATED;     // 提前完成：立即结束，不回队！
            cur = NULL;
        } else if (cur->slice_used == quantum) {
            cur->slice_used = 0;
            cur->state = TASK_READY;
            q_push(cur);                      // 时间片耗尽且未完：退回队尾
            cur = NULL;
        }
    }
    if (cur != NULL && cur != idle) return cur; // 还在时间片内，继续跑当前进程
    if (q_empty()) return idle;                 // 真实内核：队空直接切 idle，不跳时！
    struct task_struct *next = q_pop();
    next->state = TASK_RUNNING;
    next->slice_used = 0;
    return next;
}
```

看懂上面短短几行里藏着的 **4 个核心边界**：
1. **提前完成立刻切换**：哪怕 `slice_used < quantum`，只要 `remaining == 0` 就直接置结束并切下一个，绝不空占剩下的时间片。
2. **同刻入队顺序（Tie-breaking Rule，平局顺序规则）**：
   - 如果框架在调 `rr_on_tick()` **之前**把 `t = now` 新到达的进程放进队列 → 本函数里 `q_push(cur)` 排在后面，这就是 **newly arrived process is enqueued before the quantum-expired process（新到先入队）**。
   - 如果框架在调 `rr_on_tick()` **之后**才把 `t = now` 新到达的进程放进队列 → 本函数里 `q_push(cur)` 先执行，这就是 **preempted process is re-enqueued before the newly arrived process（旧者先回队）**。
   - **铁律**：在时间片**中途**（早于当前 `t`）到达的进程，早就已经在之前的拍里入过队了，不管哪种规则都一定排在退回的 `cur` 前面。
3. **队空兜底**：`q_empty()` 时返回 `idle`（或按题干返回 `NULL`），真实时钟由外部框架自然推进到下一拍。

### 3. 用真题数据步进推演（验证同刻边界）

用 24–25 笔试大题一的 4 个进程数据（单核，`quantum = 2`）：`P1(arrival=0, burst=9)`、`P2(2, 3)`、`P3(4, 5)`、`P4(6, 3)`。点击下方「下一步」，按**新到先入队**观察每一步的队列与提前完成（`t = 8 → 9`）：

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

### 4. 补充：如果题目出成“离线输入表算完成时刻”（而非内核回调）

少数类似数据结构题的考法会直接给你完整数组 `arrival[]`、`burst[]`，让你自己写一个主循环算出 `finish[]`。因为没有真实硬件时钟，当 Ready Queue 为空但还有未来进程时，用一行 `now = arrival[pending]` 在算术上快进掉本来在跑 `idle` 的空白时间：

```c
// 离线事件模拟版（仅当题目直接给 arrival[]/burst[] 让你写完整主循环时使用）
while (pending < n || head < tail) {
    if (head == tail && now < arrival[pending]) now = arrival[pending]; // 快进 idle 空白期
    while (pending < n && arrival[pending] <= now) ready[tail++ % n] = pending++;
    int pid = ready[head++ % n];
    int run = remaining[pid] < quantum ? remaining[pid] : quantum;
    now += run;
    remaining[pid] -= run;
    while (pending < n && (arrival[pending] < now || (new_first && arrival[pending] == now)))
        ready[tail++ % n] = pending++;
    if (remaining[pid] > 0) ready[tail++ % n] = pid;
    else finish[pid] = now;
}
```

## 抢占式 SJF（SRTF）、优先级与常见调度变体

> **一句话记住**：如果两道调度小题除了 Lab 2 / RR 之外还考到其他经典算法，核心都只是换一个“**从就绪进程里挑谁**”或“**用完时间片放回哪条队列**”的 5~10 行规则。

### 1. FCFS、SJF / SRTF 与 Priority（优先级）核心对比

- **FCFS（First-Come First-Served，先来先服务）**：非抢占，直接按到达顺序取 FIFO 队首一直跑到 `remaining == 0`。
- **SJF / SRTF（Shortest Job First / Shortest Remaining Time First，短作业优先 / 最短剩余时间优先）**：非抢占 SJF 只在当前进程结束后挑 `burst` 最小的；抢占式 SRTF 在每拍/新进程到达时都挑当前 **`remaining` 最小** 的（理论平均等待时间最短）。
- **Priority Scheduling（优先级调度）**：挑优先级最高者（有非抢占和抢占两种）。固定优先级可能导致低优先级进程 **Starvation（饥饿）**，常用 **Aging（老化，随等待时间递增逐步提高优先级）** 解决。

如果题干要求选剩余时间最短或优先级最高（张老师 12-22 提到“如果需要排序会给你现成排序函数”），核心比较逻辑只有 5 行：

```c
// 在当前已就绪的进程数组中选出“剩余时间最短”的进程（内核回调式，队空返回 idle）
// 若改为抢占式优先级调度，把 remaining 比较换成 priority 比较即可（注意数小优先还是数大优先！）
struct task_struct *pick_srtf(struct task_struct *tasks[], int n) {
    struct task_struct *best = NULL;
    for (int i = 0; i < n; ++i) {
        if (tasks[i]->state != TASK_READY && tasks[i]->state != TASK_RUNNING) continue;
        if (best == NULL || tasks[i]->remaining < best->remaining) {
            best = tasks[i];
        }
    }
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
// MLFQ 选人 + 降级核心片段（约 8 行）
if (cur->slice_used == quantum[cur->level] && cur->remaining > 0) {
    if (cur->level + 1 < MAX_LEVEL) cur->level++; // 用满时间片才降级
    q_push(cur->level, cur);
}
for (int lv = 0; lv < MAX_LEVEL; ++lv) {          // 从最高优先级队列往下找首个非空队列
    if (!q_empty(lv)) return q_pop(lv);
}
return idle;
```

::: danger 易错点
1. **比较对象**：SRTF 比较的是当前**剩余时间 `remaining`**，不是初始总 `burst`。
2. **优先级方向**：理论题常约定数小优先，Lab 2 代码约定 `1` 最低、`10` 最高，写 `<` 还是 `>` 前必须看清题干。
3. **MLFQ 边界**：最高级 `level` 降级时别越界（`level + 1 < MAX_LEVEL`），已在最底层队列的进程不能继续加 1。
:::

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
