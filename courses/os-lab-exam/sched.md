# 进程调度

来源：CPU Scheduling 课堂、Lab 2 `proc.c`、课堂复习提示、24–25 笔试大题一。

::: info 本章核心清单
1. 分清进程状态（`READY` / `RUNNING` / `BLOCKED`）以及 Turnaround Time 与 Waiting Time 的计算公式。
2. 手推并用 C 数组队列写出 **Round Robin (RR)**，精准处理**时间片耗尽与新进程同刻到达**的顺序、中途到达与提前完成。
3. 吃透 **Lab 2 `do_timer()` 与 `schedule()`**：先判 `idle` 与 `counter == 0` 再递减、全零重置 `counter = priority`、平局选择顺序与无就绪进程保护。
4. 区分 RR（时间片轮转，防饥饿）与 Lab 2 优先级计数调度（高 `counter` 连续跑完）的行为差异。
:::

## 核心术语速览

| 英文原名 | 定义 |
| :--- | :--- |
| **Process & PCB (`task_struct`)** | 正在执行的程序实例；PCB（Lab 2 中为 `struct task_struct`）保存状态、PID、`counter`、`priority` 和上下文寄存器。 |
| **Ready Queue** | 就绪队列。存放已到达且具备运行条件、只差分配 CPU 的进程，在 RR 中按 FIFO 管理。 |
| **Time Quantum / Time Slice** | 时间片（记作 `q`）。单次连续占用 CPU 的最大时长；到期由硬件 Timer Interrupt 触发调度。 |
| **Arrival / Burst / Remaining Time** | 分别表示进程进入系统的时刻、总 CPU 需求时长、当前尚未执行完的剩余时长。 |
| **Turnaround & Waiting Time** | 周转时间 = `Completion - Arrival`；等待时间 = `Turnaround - Burst`（不含 I/O 阻塞等待）。 |
| **Tie-breaking Rule** | 平局顺序规则。当两个事件同刻发生或两个进程 `counter` 相等时，题干约定的先后选择规则。 |

## 进程状态转换与调度指标

> **一句话记住**：单核 CPU 同一时刻至多只有 1 个进程处于 `Running`，其余可运行进程都在 `Ready` 队列等待；等待 I/O 的进程在 `Blocked`，不参与 CPU 调度。

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Ready: Admitted 入就绪队列
    Ready --> Running: Dispatch 调度选中
    Running --> Ready: Timer Interrupt 时间片耗尽
    Running --> Blocked: I/O 或 wait 阻塞
    Blocked --> Ready: I/O 完成或 signal 唤醒
    Running --> Terminated: Exit 结束
    Terminated --> [*]
```

$$\text{Turnaround Time} = T_{\text{completion}} - T_{\text{arrival}},\quad \text{Waiting Time} = \text{Turnaround Time} - T_{\text{burst}}$$

> 自查技巧：对同一组进程，不论采用哪种调度算法，`(平均周转 - 平均等待)` 恒等于平均 Burst Time。

::: danger 高频陷阱
`Waiting Time` 只统计进程在 `Ready Queue` 里等待 CPU 的时间，不包括进入 `Blocked` 等 I/O 的时间；被唤醒（waken up）的进程只是变为 `Ready`，不能直接抢占 CPU 变成 `Running`。
:::

## Round Robin (RR) 队列维护与同刻到达边界

> **一句话记住**：每次从 Ready Queue 队首取出进程运行 `run = min(remaining, quantum)`；中途到达的新进程永远先入队，旧进程用完时间片且 `remaining > 0` 时按题干的 Tie-breaking Rule 决定与同刻到达新进程的先后入队顺序。

**标准示例数据（24–25 笔试大题一，单核，`quantum = 2`）**

| Process | Arrival Time | Burst Time | 说明 |
| :--- | :---: | :---: | :--- |
| `P1` | 0 | 9 | 最早到达 |
| `P2` | 2 | 3 | 与 P1 第一个时间片结束同刻到达 |
| `P3` | 4 | 5 | 与 `t = 4` 时间片结束同刻到达 |
| `P4` | 6 | 3 | 与 `t = 6` 时间片结束同刻到达 |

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

**RR C 代码核心骨架**（控制同刻先后只需改一个比较条件）：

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

| 对比维度 | 新到先入队 (`new_first = true`) | 旧者先回队 (`new_first = false`) |
| :--- | :--- | :--- |
| `t = 2` 处队列 | `[P2, P1]`（`t = 2` 切到 P2） | `[P1, P2]`（P1 连跑第 2 个时间片） |
| 完成时刻（P1~P4） | `20, 9, 19, 16` | `19, 11, 20, 18` |
| 平均等待 / 平均周转 | `8.0 / 13.0` | `9.0 / 14.0` |

::: danger 三大必考边界坑
1. **同刻 vs 中途**：即使规则是“旧者先回队”，时间片中途到达（`arrival < now`）的新进程也早于时间片结束，必须排在退回的旧进程前面。
2. **提前结束**：运行长度一定是 `min(remaining, quantum)`，切勿写成 `now += quantum`。
3. **CPU 空闲跳时**：队列空且还有未到达进程时，必须令 `now = arrival[pending]`。
:::

## Lab 2 计数调度：`do_timer()` 与 `schedule()`

> **一句话记住**：Lab 2 采用类 Linux v0.11 的计数优先级调度：每次时钟中断先判 `idle` 或 `counter == 0` 再递减；调度时挑 `counter` 最大者，全为 0 则统一重置 `counter = priority` 后重选。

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

| 维度 | Round Robin (RR) | Lab 2 `counter` 优先级调度 |
| :--- | :--- | :--- |
| 数据结构 | FIFO 就绪队列 | 线性扫描 `task[1..nr_tasks-1]` |
| 运行时长 | 每次最多固定 `quantum` | 选 `counter` 最大者连续跑完其 `counter` |
| 饥饿保护 | 最长等待 $(N-1)q$，无饥饿 | 全归零才集体重置 `counter = priority`，一轮内低优先级必能跑到 |

::: warning PTA 改编 Lab 2 时最常加的 3 个变体条件
1. **状态过滤**：只允许调度 `TASK_READY` / `TASK_RUNNING` 的进程，跳过 `TASK_BLOCKED`。
2. **防递归栈溢出**：若全部进程被阻塞，重置 `counter` 后仍找不到候选进程；此时不能无条件递归调用 `schedule()`，必须改为**最多两轮循环**，重置后仍无候选则切回 `idle`。
3. **平局方向**：正序 + `>` 选 PID 较小者；正序 + `>=`（或倒序 + `>`）选 PID 较大者。
:::

## 抢占式 SJF（SRTF）与抢占式优先级调度

> **一句话记住**：Preemptive SJF（又称 **SRTF，Shortest Remaining Time First**）在每个新进程到达或当前进程结束时，从所有已到达且未完成的进程中选 **Remaining Time 最小者**运行；抢占式优先级调度则选**优先级最高者**。

沿用 24–25 笔试大题一数据（`P1(0,9,prio=1)`、`P2(2,3,prio=2)`、`P3(4,5,prio=0)`、`P4(6,3,prio=3)`，数小优先）：

| 策略 | 执行轨迹（均在 `t = 20` 结束） | 完成时刻（P1~P4） | 平均等待 / 平均周转 |
| :--- | :--- | :--- | :--- |
| **FCFS（非抢占）** | `0:P1, 9:P2, 12:P3, 17:P4` | `9, 12, 17, 20` | `6.5 / 11.5` |
| **Preemptive SJF (SRTF)** | `0:P1, 2:P2, 5:P3, 6:P4, 9:P3, 13:P1` | `20, 5, 13, 9` | `3.75 / 8.75` |
| **Preemptive Priority（数小优先）** | `0:P1, 4:P3, 9:P1, 14:P2, 17:P4` | `14, 17, 9, 20` | `7.0 / 12.0` |

**PTA 离散时间步（1 单位时间一拍）通用 C 骨架**（最不容易漏抢占点）：

```c
// 离散时间步模拟 SRTF（改成比较 prio[i] 即为抢占式优先级调度）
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
1. **比较对象**：SRTF 比较的是当前**剩余时间 `rem[i]`**，不是初始总 `burst[i]`（如 `t = 6` 时 P3 剩 4、P4 剩 3，故 P4 抢占 P3）。
2. **优先级方向**：不同系统/题干约定相反（课堂理论题常为数小优先，Lab 2 代码里为 `1` 最低、`10` 最高），写 `<` 还是 `>` 前必须先核对题干。
:::

<SectionPractice section="sched" />
