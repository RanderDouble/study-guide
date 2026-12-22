# 进程调度

来源：CPU Scheduling 课堂、Lab 2 `proc.c`、课堂复习提示、24–25 笔试大题一。

::: info 本章核心清单
1. 理解为什么需要调度、进程五态之间如何转换，以及周转时间与等待时间的计算方法。
2. 掌握 **Round Robin (RR)** 的就绪队列维护逻辑，能手推并写出处理**同刻到达、中途到达、提前完成、CPU 空闲跳时**的 C 代码。
3. 理解 **Lab 2 `do_timer()` 与 `schedule()`** 的计数优先级机制，避开无符号下溢、平局方向和全阻塞递归栈溢出三个坑。
4. 掌握 **抢占式 SJF（SRTF）与抢占式优先级** 的剩余时间比较与离散时间步 C 骨架。
:::

## 为什么需要进程调度，进程有哪些状态？

> **一句话记住**：单核 CPU 同一时刻只能运行 1 个进程，操作系统用**进程状态**区分“正在跑、排队等 CPU、在等外部事件”三类进程，再由**调度器**决定下一个把 CPU 交给谁。

### 1. 先搞清基本概念：进程与 PCB

我们写的程序编译后只是硬盘上的静态文件；一旦加载进内存开始执行，就变成一个动态的 **Process（进程，正在运行并拥有独立内存与运行栈的程序实例）**。

单核 CPU 同一时刻只能执行一个进程的指令，但电脑里往往同时开着几十个进程。为了让每个进程轮流推进、切换走后再切回来能接着刚才的位置继续跑，操作系统会给每个进程维护一块记录档案的结构体，叫做 **PCB（Process Control Block，进程控制块）**。在我们的 Lab 2 实验代码 `proc.c` 里，它就是 `struct task_struct`，里面记录着进程编号 `pid`、当前状态 `state`、剩余运行时间片 `counter`、优先级 `priority`，以及保存 CPU 寄存器现场的上下文 `thread`。

### 2. 进程为什么分成五种状态？

一个进程从诞生到结束，不会一直占着 CPU，它会因为“没轮到自己”或“等待慢速设备”而停下来。操作系统用 5 种状态来区分它们，并把状态的变化画成下面的状态转换图：

1. **New（新建态）→ Ready（就绪态）**：进程刚创建并准备好运行环境（Admitted），被放入 **Ready Queue（就绪队列，专门存放“万事俱备、只差 CPU”的进程列表）** 排队。
2. **Ready → Running（运行态）**：当 CPU 空出来时，**Scheduler（调度器，操作系统中负责挑选下一个运行进程的模块）** 调用 `schedule()` 从 Ready Queue 里选中一个进程并分派（Dispatch）给 CPU，此时单核系统中**只有这 1 个进程**处于 `Running`。
3. **Running → Ready（被抢占 / 时间片耗尽）**：正在运行的进程还没做完，但硬件 **Timer Interrupt（时钟中断，由定时器硬件周期性发出的中断信号）** 提醒它本次分配的 **Time Quantum（时间片，单次允许连续占用 CPU 的最大时长）** 已用完，或者有更紧急的进程到来触发了 **Preemption（抢占，强制让当前进程暂停并交出 CPU）**。操作系统保存它的寄存器现场，把它放回 Ready Queue 重新排队。
4. **Running → Blocked（阻塞态 / 等待态）**：正在运行的进程主动发起了慢速 I/O（如读磁盘）或等待一个尚未就绪的同步信号量。因为即便现在把 CPU 给它，它也无法继续往下算，所以操作系统把它移出 CPU，放进对应事件的等待队列，标记为 `Blocked`——**调度器选下一个进程时绝不会选 `Blocked` 状态的进程**。
5. **Blocked → Ready（唤醒，Wakeup）**：外部 I/O 完成或另一个进程发出了唤醒信号，操作系统把该进程状态改为 `Ready` 并重新放回 Ready Queue。注意：**唤醒只是“回到候补队列”，并不会自动把当前正在 `Running` 的进程踢下 CPU**。
6. **Running → Terminated（终止态）**：进程的指令全部执行完（剩余需求归零），调用退出（Exit）释放资源。

理解了这 6 条路径的因果后，再看下面的完整状态转换图就非常清楚：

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

### 3. 怎么衡量一个调度算法的好坏？

每个进程都有三个基础时间参数：
- **Arrival Time（到达时刻）**：进程进入系统、进入 Ready Queue 的时间点。
- **Burst Time（CPU 运行需求时间）**：这个进程一共需要占用 CPU 多少时间才能算完；运行过程中还没算完的部分叫 **Remaining Time（剩余运行时间）**。
- **Completion Time（完成时刻）**：进程彻底跑完离开系统的时间点。

机考和笔试最常算两个指标：
- **Turnaround Time（周转时间）**：进程从“到达系统”到“彻底完成”一共耗费的总时间（包含运行 + 排队等待）。
- **Waiting Time（等待时间）**：进程纯粹在 Ready Queue 里干等 CPU 的累计时间（不包含它自己占用 CPU 的时间，也不包含在 `Blocked` 状态等 I/O 的时间）。

**具体数字例子**：某进程在时刻 `2` 到达，总共需要占用 CPU `3` 单位时间，期间断断续续排队加运行，最终在时刻 `11` 完成。
- 它的周转时间 = `11 - 2 = 9`（在系统里一共待了 9 单位）。
- 其中有 `3` 单位真正在跑，剩下 `9 - 3 = 6` 单位就是在 Ready Queue 里干等，因此等待时间 = `6`。

写成通用公式就是：

$$\text{Turnaround Time} = T_{\text{completion}} - T_{\text{arrival}},\quad \text{Waiting Time} = \text{Turnaround Time} - T_{\text{burst}}$$

> 自查技巧：对同一组进程，不管用哪种调度算法，`(平均周转时间 - 平均等待时间)` 永远等于这组进程的平均 `Burst Time`，算完表可以直接用这一条验算。

::: danger 高频陷阱
1. `Waiting Time` 只统计在 `Ready Queue` 里等待 CPU 的时间，不含 I/O 阻塞等待时间。
2. 进程被唤醒（Wakeup）只意味着状态从 `Blocked` 变为 `Ready`，不等于立刻抢占 CPU，也不保证插到队首。
:::

## Round Robin (RR) 队列维护与同刻到达边界

> **一句话记住**：Round Robin（时间片轮转调度）用先进先出（FIFO）队列让每个就绪进程轮流跑至多 1 个时间片 `quantum`；写代码时必须严格区分**中途到达**、**同刻到达**、**提前完成**和**队空跳时**四种边界。

### 1. 为什么要有 Round Robin？

如果只按到达顺序把一个进程从头跑到尾（即 **FCFS，First-Come First-Served，先来先服务**），一旦排在最前面的是一个耗时极长的计算任务，后面排队的短任务就得干等很久（称为 **Convoy Effect，护航效应**）。

**Round Robin（RR，时间片轮转）** 的解决思路很直接：给单次运行加上上限 **Time Quantum（时间片 `q`）**，所有就绪进程排成一条 FIFO（先进先出）的 Ready Queue。每次只叫队首进程跑最多 `q` 单位时间；到点没跑完就退回队尾重新排，保证每个进程都能周期性拿到 CPU。若队列里一直有 $N$ 个进程，任意一个进程再次拿到 CPU 前最多等待 $(N-1)q$，因此**不会产生 Starvation（饥饿，指某个进程长期甚至永远得不到 CPU 的现象）**。

### 2. 每一轮调度的 4 个固定步骤与同刻边界

把 RR 写成模拟程序时，每次从队列挑一个进程执行，严格按以下 4 步推进：

1. **队空跳时与入队**：如果此时 Ready Queue 为空，但后面还有未到达的进程，说明 CPU 当前空闲，必须把当前时钟 `now` 直接推进到下一个待到达进程的 `arrival`，然后把所有 `arrival <= now` 的进程按顺序入队。
2. **出队并决定本次跑多久**：弹出队首进程 `pid`。注意它实际运行的时间**不是无脑加 `quantum`**，而是 `run = min(remaining[pid], quantum)`——如果它只剩 `1` 单位而 `quantum = 2`，它跑满 `1` 单位就**提前完成**，立刻把 CPU 交出来。随后更新 `now += run`、`remaining[pid] -= run`。
3. **处理本时间段内到达的新进程（核心边界坑！）**：在 `[旧 now, 新 now]` 这段时间内，可能有新进程到达。这里必须拆成两种情况：
   - **中途到达（`arrival < now`）**：新进程到达的瞬间早于旧进程时间片结束，它早就已经坐进队列了，所以**不管什么规则，中途到达的新进程永远排在退回的旧进程前面**。
   - **同刻到达（`arrival == now`）**：新进程到达的瞬间**恰好等于**旧进程用完时间片的瞬间。此时两个事件同时发生，谁先排进队尾没有自然先后，完全取决于题干指定的 **Tie-breaking Rule（平局顺序规则）**：
     - 规则 A（**newly arrived process is enqueued before the quantum-expired process**，新到先入队）：先把 `arrival == now` 的新进程入队，再把未完成的旧进程放回队尾。
     - 规则 B（**preempted process is re-enqueued before the newly arrived process**，旧者先回队）：先把未完成的旧进程放回队尾，再把 `arrival == now` 的新进程入队。
4. **旧进程收尾**：若 `remaining[pid] > 0`，把 `pid` 重新放回队尾；若 `remaining[pid] == 0`，记录 `finish[pid] = now`，不再回队。

### 3. 用真题数据步进推演

看 24–25 笔试大题一的 4 个进程数据（单核，时间片 `quantum = 2`）：

| Process | Arrival Time | Burst Time | 关键观察 |
| :--- | :---: | :---: | :--- |
| `P1` | 0 | 9 | `t = 0` 唯一到达，先跑 `0~2` |
| `P2` | 2 | 3 | 与 P1 第一个时间片结束（`t = 2`）**同刻到达** |
| `P3` | 4 | 5 | 与 `t = 4` 时间片结束**同刻到达** |
| `P4` | 6 | 3 | 与 `t = 6` 时间片结束**同刻到达** |

点击下方「下一步」，按**规则 A（新到先入队）**一步步看时间轴和 Ready Queue 怎么变化：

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

### 4. 把上面 4 步直接翻译成 C 代码

用环形数组 `ready[]` 搭配 `head`（队首下标）、`tail`（队尾下标）和 `pending`（下一个尚未入队的进程下标），控制“新到先入队”还是“旧者先回队”只差 `arrival[pending] == now` 这一个开关：

```c
// 1. 队空但还有未来进程时，把当前时间跳到下一个进程的到达时刻
if (head == tail && now < arrival[pending]) now = arrival[pending];
while (pending < n && arrival[pending] <= now) ready[tail++ % n] = pending++;

// 2. 队首出队并推进时间
int pid = ready[head++ % n];
int run = remaining[pid] < quantum ? remaining[pid] : quantum;
now += run;
remaining[pid] -= run;

// 3. 中途到达 (< now) 永远先入队；同刻到达 (== now) 由 new_first 决定
while (pending < n && (arrival[pending] < now || (new_first && arrival[pending] == now)))
    ready[tail++ % n] = pending++;
if (remaining[pid] > 0) ready[tail++ % n] = pid;
else finish[pid] = now;
```

两种同刻规则跑完这组数据的对比结果如下：

| 对比维度 | 新到先入队 (`new_first = true`) | 旧者先回队 (`new_first = false`) |
| :--- | :--- | :--- |
| `t = 2` 处队列 | `[P2, P1]`（`t = 2` 切到 P2） | `[P1, P2]`（P1 连跑第 2 个时间片） |
| 完成时刻（P1~P4） | `20, 9, 19, 16` | `19, 11, 20, 18` |
| 平均等待 / 平均周转 | `8.0 / 13.0` | `9.0 / 14.0` |

::: danger 三大必考边界坑
1. **同刻 vs 中途**：即使规则是“旧者先回队”，时间片中途到达（`arrival < now`）的新进程也早于时间片结束，必须排在退回的旧进程前面。
2. **提前结束**：运行长度一定是 `min(remaining, quantum)`，切勿写成 `now += quantum`。
3. **CPU 空闲跳时**：队列空且还有未到达进程时，必须令 `now = arrival[pending]`，否则循环提前退出或空队出队越界。
:::

## Lab 2 计数调度：`do_timer()` 与 `schedule()`

> **一句话记住**：Lab 2 不维护显式队列，而是给每个线程一个代表剩余时间片的 `counter`；每次时钟中断 `do_timer()` 扣减 1 直到归零，再由 `schedule()` 扫一遍数组选出 `counter` 最大的线程，全归零时统一重置为 `priority`。

### 1. 这套机制怎么运转？

在我们的 Lab 2 内核实验里，所有内核线程的 PCB 指针都存在全局数组 `task[0 .. nr_tasks-1]` 中：
- **`task[0]` 是 `idle` 线程（空闲兜底线程）**：系统刚启动或没有普通线程可跑时运行它，它的 `priority = 0`、`counter = 0`，不参与普通线程竞争。
- **`task[1 .. nr_tasks-1]` 是普通线程**：初始化时每个线程被分配一个静态 `priority`（1 最低、10 最高），初始 `counter = 0`。

整个调度的配合分两段：
1. **时钟中断入口 `do_timer()`**：硬件每滴答一次时钟中断就调用它。
   - 如果当前正在跑 `idle`，或者当前线程的 `counter` 已经是 `0`（例如刚初始化完成），立刻调用 `schedule()` 切换，**绝不能在 `counter == 0` 时执行 `counter--`**（防止无符号下溢成 $2^{64}-1$）。
   - 否则把 `current->counter` 减 1；只要减完还 `> 0`，直接返回让当前线程继续跑，直到减成 `0` 才调用 `schedule()` 交出 CPU。
2. **选人函数 `schedule()`**：
   - 从 `i = 1` 到 `nr_tasks - 1` 扫一遍，挑出 `counter` 最大的线程 `next`（使用严格大于 `>` 时，若多个线程同为最大，会选中最先遇到的、即 **PID 较小** 的那一个）。
   - 如果扫完一圈发现 `max_counter == 0`（说明这一轮所有线程的时间片都耗尽了），就把所有普通线程统一重置 `task[i]->counter = task[i]->priority`，再重新挑出最大的那个。
   - 最后调用 `switch_to(next)` 完成寄存器上下文切换（**Context Switch，上下文切换**，保存旧线程的 `ra/sp/s0..s11` 并恢复新线程的寄存器）。

```c
void do_timer() {
    if (current == idle || current->counter == 0) {
        schedule();
        return;
    }
    current->counter--;          // 必先判 0 再自减，防止 uint64_t 下溢
    if (current->counter > 0)
        return;
    schedule();
}

void schedule() {
    struct task_struct *next = NULL;
    uint64_t max_counter = 0;

    for (int i = 1; i < nr_tasks; ++i) {      // 从 1 开始，跳过 task[0] (idle)
        if (task[i]->counter > max_counter) { // 严格大于：平局时选 PID 较小者
            max_counter = task[i]->counter;
            next = task[i];
        }
    }
    if (max_counter == 0) {
        for (int i = 1; i < nr_tasks; ++i)
            task[i]->counter = task[i]->priority;
        schedule();
        return;
    }
    switch_to(next);
}
```

### 2. Lab 2 计数调度 vs Round Robin 对比

| 维度 | Round Robin (RR) | Lab 2 `counter` 优先级调度 |
| :--- | :--- | :--- |
| 数据结构 | FIFO 就绪队列 | 线性扫描 `task[1..nr_tasks-1]` |
| 单次运行时长 | 固定上限 `quantum` | 选 `counter` 最大者连续跑完其全部 `counter` |
| 优先级作用 | 不使用优先级 | `priority` 越高，每轮分到的 `counter` 越大且越先跑 |
| 防饥饿机制 | 最长等待 $(N-1)q$ | 必须等全体 `counter` 归零才重置，一轮内低优先级必能跑到 |

::: warning PTA 改编 Lab 2 时最常加的 3 个变体条件
1. **状态过滤**：原实验只有 `TASK_RUNNING` 一种状态；若 PTA 加入 `TASK_BLOCKED`，扫描时必须跳过阻塞态进程。
2. **防递归栈溢出**：若全部普通进程都在 `TASK_BLOCKED`，重置 `counter` 后依然找不到可运行进程。原代码直接递归调用 `schedule()` 会无限递归导致栈溢出，正确做法是改成**最多两轮循环（`for (int round = 0; round < 2; ++round)`）**，重置后再扫一遍仍找不到就切回 `idle`。
3. **平局方向**：正序 + `>` 选 PID 较小者；正序 + `>=`（或倒序 + `>`）选 PID 较大者，读题时务必核对。
:::

## 抢占式 SJF（SRTF）与抢占式优先级调度

> **一句话记住**：Preemptive SJF（又称 **SRTF，Shortest Remaining Time First，最短剩余时间优先**）在每个时刻都从所有已到达且未完成的进程中选 **Remaining Time 最小者**运行；抢占式优先级调度则选**优先级最高者**。

### 1. 为什么用“剩余时间”做抢占？

在理论调度里，**SJF（Shortest Job First，短作业优先）** 每次选总耗时最短的进程，可以证明它在已知所有运行时间时能取得**最小平均等待时间**。把它改造成**抢占式（Preemptive SJF / SRTF）**后，只要在运行中途有新进程到达、且新进程的耗时比当前进程**剩下的时间**还短，就立刻把当前进程踢回就绪态，先跑更短的新进程。

同理，**Preemptive Priority（抢占式优先级调度）** 在每刻都运行已到达进程中优先级最高的那个。

沿用 24–25 笔试大题一数据（`P1(0,9,prio=1)`、`P2(2,3,prio=2)`、`P3(4,5,prio=0)`、`P4(6,3,prio=3)`，本题约定**数字越小优先级越高**）：
- **SRTF 关键抢占点**：`t = 0~2` 跑 P1（剩 7）；`t = 2` P2(3 < 7) 到达抢占，一路跑到 `t = 5` 完成；`t = 5` 就绪队列里有 P1(剩 7) 和 `t = 4` 已到的 P3(剩 5)，选 P3 跑 `5~6`（剩 4）；`t = 6` P4(3 < 4) 到达抢占 P3，跑 `6~9` 完成；`t = 9` 切回 P3 跑完剩余 4 到 `t = 13`；最后跑完 P1 剩余 7 到 `t = 20`。

| 策略 | 执行轨迹（均在 `t = 20` 结束） | 完成时刻（P1~P4） | 平均等待 / 平均周转 |
| :--- | :--- | :--- | :--- |
| **FCFS（非抢占）** | `0:P1, 9:P2, 12:P3, 17:P4` | `9, 12, 17, 20` | `6.5 / 11.5` |
| **Preemptive SJF (SRTF)** | `0:P1, 2:P2, 5:P3, 6:P4, 9:P3, 13:P1` | `20, 5, 13, 9` | `3.75 / 8.75` |
| **Preemptive Priority（数小优先）** | `0:P1, 4:P3, 9:P1, 14:P2, 17:P4` | `14, 17, 9, 20` | `7.0 / 12.0` |

### 2. PTA 最稳的离散时间步 C 骨架

在整数时间单位的 PTA 题里，每次推进 `1` 单位时间并重新扫描所有已到达未完成进程，代码只有 10 行且绝不会漏掉任何中途抢占事件：

```c
// 离散时间步模拟 SRTF（把 rem[i] < rem[best] 改成比较优先级即得抢占式优先级调度）
int done = 0, now = 0;
while (done < n) {
    int best = -1;
    for (int i = 0; i < n; ++i) {
        if (arrival[i] <= now && rem[i] > 0) {
            if (best == -1 || rem[i] < rem[best]) best = i;
        }
    }
    if (best == -1) { now++; continue; } // CPU 空闲，推进 1 单位
    rem[best]--;
    now++;
    if (rem[best] == 0) { finish[best] = now; done++; }
}
```

::: danger 易错点
1. **比较对象**：SRTF 比较的是当前**剩余时间 `rem[i]`**，不是初始总 `burst[i]`。
2. **优先级方向**：理论题常约定“数字越小优先级越高”，但 Lab 2 代码约定 `1` 最低、`10` 最高，写 `<` 还是 `>` 前必须看清题干。
:::

## 核心术语速查表

| 英文原名 | 定义 |
| :--- | :--- |
| **Process & PCB (`task_struct`)** | 正在执行的程序实例；PCB 保存状态、PID、`counter`、`priority` 和寄存器上下文。 |
| **Ready Queue** | 就绪队列。存放已到达、等待分配 CPU 的进程，RR 中按 FIFO 管理。 |
| **Time Quantum / Time Slice** | 时间片（记作 `q`）。单次连续占用 CPU 的最大时长；到期由 Timer Interrupt 触发调度。 |
| **Arrival / Burst / Remaining Time** | 到达时刻 / 总 CPU 需求时长 / 当前尚未跑完的剩余时长。 |
| **Preemption / Context Switch** | 抢占（强制让出 CPU）/ 上下文切换（保存旧进程寄存器、恢复新进程寄存器）。 |
| **Turnaround & Waiting Time** | 周转时间 = `Completion - Arrival`；等待时间 = `Turnaround - Burst`（不含 I/O 等待）。 |
| **Tie-breaking Rule / Starvation** | 同刻或同值时的顺序约定 / 进程长期无法获得 CPU 的饥饿现象。 |

<SectionPractice section="sched" />
