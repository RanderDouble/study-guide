# 系统基础、进程与 CPU 调度

来源：朋辈辅学专题一（Ch1–Ch5 讲义主脉络）+ 11-08 第一次课听记定位 + 正课课件与 22–25 笔试高频补充。

::: tip 本专题回听定位（2026-11-08 第一次课 · 1:09:03）
`02:54` 中断 · `07:28` 分时 · `12:32` 系统调用 · `17:50` 进程状态 · `26:26` 调度队列 · `31:58` 线程模型 · `43:58` CPU 调度
:::

::: info 本专题核心清单（五问贯通 Ch1–Ch5）
1. **Ch1 操作系统是什么**：两角色（Resource Allocator / Control Program）、两目标（Convenience / Efficiency）、中断机制、多道程序 vs 分时系统、双模式（User / Kernel Mode）与 Trap。
2. **Ch2 如何提供服务**：5 类系统调用、API vs System Call、5 种内核结构对比；**正课补充**：系统调用表索引、3 种参数传递、机制与策略分离、Bootloader/DMA/`sin()` 辨析。
3. **Ch3 操作系统管理什么**：被动程序 vs 主动进程、四段内存布局、五态转换 6 条边、内核态 PCB、上下文切换 4 步、3 队列 + 3 级调度、`fork`/`exec`/`wait`/`exit`；**正课补充**：IPC 两模型、僵尸/孤儿进程、单核不可能状态与多层 `fork()` 计数。
4. **Ch4 如何让程序并发**：多线程 4 优势、私有 vs 共享资源表、用户级 vs 内核级线程、4 种映射模型、**线程池（Thread Pool）**与**线程特定数据（TSD）**；**正课补充**：异步 vs 延迟取消。
5. **Ch5 CPU 先执行谁**：4 类调度时机、Dispatcher 与 Dispatch Latency、6 项评价指标、**7 种调度算法**（FCFS / SJF / SRTF / Priority / RR / MLQ / MLFQ）及 24–25 笔试大题一全过程推演。
:::

## Ch1：操作系统是什么？中断、多道分时与双模式

> **一句话记住**：操作系统充当用户与硬件之间的中介（资源分配者 + 控制程序），靠 **Interrupt（中断）** 驱动运转，借 **Dual-Mode（双模式）** 与 **Timer（定时器）** 保护内核不被用户程序破坏。

### 1. 两角色、两目标与组件边界
- **两大角色**：
  - **Resource Allocator（资源分配者）**：管理 CPU、内存、I/O 等全部软硬件资源，公平高效分配。
  - **Control Program（控制程序）**：控制程序执行，防止错误操作与资源滥用。
- **两大目标**：**Convenience（方便使用）** 与 **Efficiency（高效利用硬件）**。
- **正课与真题补充（OS 边界与存储层次）**：
  - 属于 OS 核心组件：Process Scheduler、Memory Manager、File System Driver、I/O Subsystem、IPC。
  - **不属于 OS 运行时组件（24–25 第 1 题）**：**Bootloader**（仅开机把内核装入内存）、Compiler、Game Engine。
  - 存储层次速度递减、容量递增：`Registers → Cache → Main Memory(DRAM, 易失) → SSD/NVM → HDD → Tape(非易失)`。

### 2. 中断机制（Interrupt）与 DMA
操作系统是**中断驱动（Interrupt-Driven）**的。发生中断时必须做到：
1. 保存引发中断处的指令地址（**PC**）和寄存器现场，便于处理完恢复原任务；
2. 适当屏蔽/避免无保护的嵌套中断覆盖返回地址；
3. 查 **Interrupt Vector（中断向量表）** 将控制权交给对应的 **ISR（Interrupt Service Routine，中断服务程序）**。

- **正课补充 — 硬件中断 vs 软中断 Trap vs DMA**：
  - **Hardware Interrupt（硬件中断）**：外设异步触发（时钟、键盘、磁盘完成）。
  - **Trap / Exception（陷入/异常）**：当前指令同步触发（除以零、缺页、**System Call**）。
  - **DMA（Direct Memory Access）**：高速块设备直接与主存成块传输数据，**每整块只发一次中断**，避免逐字节打断 CPU。

### 3. 多道程序设计 vs 分时系统（朋辈核心辨析）

| 机制 | 核心做法 | 核心目标 | 一句话抓住区别 |
| :--- | :--- | :--- | :--- |
| **Multiprogramming（多道程序设计）** | 多道程序同时驻留内存；当前程序等 I/O 时 CPU 立刻切去跑别的程序 | 提高 **CPU 利用率** | 侧重**让 CPU 不闲着** |
| **Time Sharing / Multitasking（分时/多任务）** | CPU 在多个进程间按极短时间片高频切换（如 UNIX） | 提高 **交互性与响应速度** | 侧重**让用户不必久等** |

### 4. 双模式机制（Dual Mode）：用户态与内核态

硬件提供 **Mode Bit** 区分运行权限，防止普通程序破坏内核与其他进程：

| 维度 | User Mode（用户态，mode bit = 1） | Kernel Mode（内核态，mode bit = 0） |
| :--- | :--- | :--- |
| 运行内容 | 普通应用程序 | 操作系统内核代码 |
| 特权指令（Privileged Instructions） | **不能执行**（如关中断、直接 I/O、改页表/定时器） | **可以执行** |
| 硬件访问权限 | 受限 | 拥有必要硬件控制权 |

```mermaid
flowchart LR
    U["User Mode 用户态\nmode bit = 1"] -->|"1. System Call 系统调用\nread / write / fork / open"| K["Kernel Mode 内核态\nmode bit = 0"]
    U -->|"2. Exception 异常\n除零 / 非法访存 / 缺页"| K
    U -->|"3. Hardware Interrupt\n时钟中断 / I/O 完成"| K
    K -->|"处理完成，恢复 mode bit = 1"| U
```

::: danger 高频陷阱（24–25 第 14 题 & 23–24 第 20 题）
1. **哪些操作切内核态**：除以零（异常）✅、`read()`（系统调用）✅、**`sin()` / `strlen()`（纯用户态库函数）❌ 不切内核态！**
2. **双模式不需要什么**：不需要 `user program in kernel`（用户程序绝不在内核态运行）。
:::

## Ch2：操作系统如何提供服务？系统调用与内核结构

> **一句话记住**：**System Call（系统调用）**是进入内核的受控入口，程序员常调用封装它的 **API/库函数**；**微内核（Microkernel）**把服务移到用户态换取高可靠与高安全，代价是 IPC 通信导致**效率不如宏内核**。

### 1. 系统调用、API 与参数传递
- **五类常见系统调用**：进程控制（Process Control）、文件管理（File Management）、设备管理（Device Management）、信息维护（Information Maintenance）、通信（Communications）。
- **API vs System Call**：API 面向程序员（保证可移植性，如 POSIX/Win32），库函数通常封装底层系统调用——典型例子：C 库 `printf()` 在用户态格式化字符串后，底层再调用 `write()` 系统调用；而 `sin()` 完全不触发系统调用。
- **正课补充（24–25 填空第 44 题 & 参数传递）**：
  - 陷入内核时，OS 以 **System Call Number（系统调用号）** 为下标查 **System Call Table（系统调用表）** 派发内核例程。
  - **三种参数传递方式**：① 寄存器（快但个数受限）；② 内存块/表（寄存器只传表首地址，Linux/Solaris 常用）；③ 压栈传递（不受个数限制）。

### 2. 五种主流内核结构与机制策略分离

| 内核结构 | 核心特点 | 主要优点 | 主要缺点 |
| :--- | :--- | :--- | :--- |
| **Simple Structure** | 模块界限不清（如 MS-DOS） | 实现简单 | 保护性差，易崩溃 |
| **Layered Approach** | 严格分层（第 0 层硬件，第 N 层用户接口） | 易调试验证、易维护 | 层次难划分、跨层开销大 |
| **Monolithic Kernel（宏内核）** | 核心服务全部集中在内核空间（传统 UNIX） | **直接调用，性能效率最高** | 代码复杂耦合重，单点崩溃危及全局 |
| **Microkernel（微内核）** | 内核只留精简 IPC/调度/基础内存，驱动与文件系统移到用户态靠消息传递通信 | **易修改、高安全、高可靠、易扩展** | **频繁 IPC 通信与切换导致性能开销大（效率不如宏内核，23–24 第 40 题！）** |
| **Modular / Hybrid（模块化/混合）** | 核心内核 + 可动态加载内核模块（LKM，如现代 Linux/Solaris） | **兼顾模块化灵活性与宏内核零 IPC 高性能** | 需维护稳定内核模块接口 |

- **正课补充 — Separation of Mechanism and Policy（机制与策略分离）**：**Mechanism** 是“怎么做（How）”（如硬件定时器、可插拔调度框架），**Policy** 是“做什么（What）”（如时间片取 10ms 还是 100ms、高负载切 SCAN）。两者分离使策略变动无需重写底层机制。

## Ch3：操作系统管理什么？进程、五态、PCB 与 `fork`

> **一句话记住**：**Program** 是静态被动文件，**Process** 是运行中的主动实体；**PCB** 存放在内核空间代表一个进程（不含代码段和进程栈本体）；**Context Switch** 的核心是切换 **PC 与 Stack**；`fork()` 一分为二父子地址空间独立，`exec()` 替换映像不建新进程。

### 1. 进程内存布局与五态转换（必熟背！）
进程地址空间自低向高分 4 段：**Text（只读代码）**、**Data（全局/静态变量，含 BSS）**、**Heap（动态 `malloc`，启动时大小未知，向高增长）**、**Stack（局部变量/参数/返回地址，向低增长）**。

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Ready: ① Admitted 被接纳进入就绪队列
    Ready --> Running: ② Dispatch 调度选中分配 CPU
    Running --> Ready: ③ 时间片用完 / 被高优先级抢占
    Running --> Waiting: ④ 主动等 I/O 或同步事件阻塞
    Waiting --> Ready: ⑤ I/O 或事件完成唤醒（不能直达 Running!）
    Running --> Terminated: ⑥ 运行结束或异常退出
    Terminated --> [*]
```

- **真题核心结论**：
  - Running 的 3 条直接出边：**Ready、Waiting(Blocked)、Terminated**（24–25 第 43 题）。
  - **Wakeup（唤醒）**：只把进程从 `Waiting → Ready` 放回就绪队列，**不会直接上 CPU，也不改优先级**（24–25 第 12 题）。
  - **单核不可能状态（23–24 第 15 题）**：不能稳定出现 `0 Running + 1 Ready + (n-1) Waiting`（只要 Ready 非空且 CPU 空闲，调度器立刻派其运行）。

### 2. PCB、上下文切换与三级调度
- **PCB（Process Control Block）**：由内核在**内核空间**维护（用户程序无法直接读写，常用链表组织），包含 7 类信息：① 进程状态、② PC、③ CPU 寄存器、④ 调度信息（优先级）、⑤ 内存管理信息（Base/Limit、页表指针）、⑥ 统计信息、⑦ I/O 状态（打开文件、设备）。**不含完整代码段和进程栈本体（23–24 第 6 题）！**
- **Context Switch（上下文切换）** 4 步：保存 $P_0$ 现场到 $PCB_0$ → 调度器选中 $P_1$ → 从 $PCB_1$ 恢复 $P_1$ 上下文 → CPU 继续跑 $P_1$。
  - **关键点**：切换 **PC 与 Stack**（24–25 第 11 题）；属于纯粹 **OS Overhead**，耗时取决于硬件寄存器组与 OS 复杂度，**与就绪队列长度无关**。
- **三类队列**：Job Queue（系统全部进程）、Ready Queue（等 CPU）、Device Queue（等特定 I/O 设备）。
- **三级调度器**：
  - **Long-term Scheduler（长程/作业调度）**：选作业进内存，控制 **Degree of Multiprogramming（多道程序度）**，调用频率很低，需搭配 I/O-bound 与 CPU-bound（若全 I/O-bound，就绪队列常空、短期调度器很闲）。
  - **Short-term Scheduler（短程/CPU 调度）**：从就绪队列选下一个上 CPU 的进程，调用极频繁（毫秒级）。
  - **Medium-term Scheduler（中程调度）**：通过 **Swapping（对换）** 把部分进程换出磁盘/换回内存，调节内存负载。

### 3. 进程创建与终止（`fork` / `exec` / `wait` / `exit`）与 IPC 补充
- **`fork()`**：一次调用返回两次——父进程得**子进程 PID（$>0$）**，子进程得 **`0`**，失败得 `<0`。父子逻辑地址空间独立（修改全局变量互不影响），PID 绝不相同。
- **`exec()`**：用全新程序覆盖当前进程映像，**不创建新进程**；成功后原后续代码永不执行。
- **`wait()` 与 `exit()`**：成对完成父子同步（父 `wait` 阻塞 → 子 `exit` 唤醒父回收状态）。
  - **Zombie（僵尸进程）**：子已 `exit`，父尚未 `wait` 回收其 PCB；
  - **Orphan（孤儿进程）**：父先结束，子由 `init`/`systemd` 领养回收。
- **多层 `fork()` 速算（23–24 第 3 题）**：连续 $k$ 次无条件 `fork()` 得 $2^k$ 个总进程、**$2^k - 1$ 个新子进程**（注意审题问总进程还是子进程！）。
- **正课补充 — IPC 两种模型**：
  - **Shared Memory（共享内存）**：仅建共享区需系统调用，后续读写不经内核、吞吐极高，但需程序员自行处理同步互斥。
  - **Message Passing（消息传递）**：每次 `send()`/`receive()` 均由内核拷贝，开销较高但天然免共享冲突，适合小数据量与分布式系统。

## Ch4：如何让程序并发执行？线程与映射模型

> **一句话记住**：**Process** 是资源分配基本单位，**Thread** 是 CPU 调度基本单位；同进程线程共享 **Code/Data/Heap/Open Files**，私有 **Registers/PC/Stack/TID/TSD**；**Many-to-One** 模型中任意一线程阻塞系统调用会让**整个进程阻塞**。

### 1. 进程 vs 线程与资源归属（必背！）
多线程四大优势：**Responsiveness（响应性）**、**Resource Sharing（资源共享）**、**Economy（创建与切换开销小）**、**Scalability / Parallelism（多核并行）**。

| 维度 | 进程（Process） | 线程（Thread） |
| :--- | :--- | :--- |
| 基本地位 | **资源分配（Resource Allocation）**基本单位 | **CPU 调度（Scheduling / Execution）**基本单位 |
| 地址空间 | 不同进程通常独立 | 同一进程内线程共享 |
| 通信方式 | 需借助 IPC | 直接访问共享内存（全局变量/堆） |
| 创建与切换开销 | 大（需建/切页表与地址空间） | 小（同地址空间，无需刷页表/TLB） |

- **同进程多线程共享（Shared）**：`Code`、`Data（全局变量）`、`Heap`、`Open files & OS resources`。
- **每个线程私有（Private）**：`Registers`、`Program Counter (PC)`、`Stack（局部变量）`、`Thread ID (TID)`、**`Thread-Specific Data (TSD，线程特定数据)`**。

### 2. 用户级 vs 内核级线程与四种映射模型

| 映射模型 | 结构特点 | 阻塞系统调用后果 | 多核并行 |
| :--- | :--- | :--- | :---: |
| **Many-to-One（多对一）** | 多个用户线程 → 1 个内核线程（用户库管理，内核不可见） | **一线程阻塞 → 全进程所有线程一起阻塞**（24–25 第 10 题！） | ❌ 不能 |
| **One-to-One（一对一）** | 1 用户线程 → 1 内核线程（Linux / Windows 主流） | 互不影响 | ✅ 可并行（但创建过多耗内核资源） |
| **Many-to-Many（多对多）** | $M$ 用户线程复用到 $N$ 内核线程（$N \le M$） | 调度器可用其他内核线程继续运行 | ✅ 可并行且控制内核线程数 |
| **Two-Level（两级模型）** | 多对多基础上允许关键线程单独绑定 1 对 1 内核线程 | 互不影响 | ✅ 兼顾灵活性与关键任务保障 |

### 3. 朋辈重点补充：线程池、线程特定数据与取消机制
- **Thread Pool（线程池）**：预创建一批线程待命，三大好处：① 省去频繁创建销毁开销；② 限制并发线程总数防耗尽系统资源；③ 直接复用现有线程响应更快。
- **Thread-Specific Data（TSD，线程特定数据）**：虽然线程共享地址空间，但有时（尤其在使用线程池、无法手动管线程创建时）希望某变量对每个线程各自独立一份私有副本，互不干扰，这就是 TSD 的用途。
- **正课补充 — Thread Cancellation（线程取消）**：**Asynchronous（异步立即强杀）** 易导致锁未释放或数据损坏；**Deferred（延迟取消，推荐）** 让线程定期检查取消点，安全清理后再退出。

## Ch5：CPU 应该先执行谁？调度指标与 7 种算法

> **一句话记住**：**SJF/SRTF** 理论平均等待最短但会饿死长作业；**Priority** 用 **Aging** 解饥饿；**RR** 时间片过大退化为 **FCFS**、过小则上下文切换暴增；**MLFQ** 最灵活。纯 CPU 任务（无 I/O 阻塞）大题牢记恒等式：$\overline{\text{Turnaround}} - \overline{\text{Waiting}} = \overline{\text{Burst}}$（若含阻塞时长 $T_{\text{blocked}}$ 须额外扣除）。

### 1. 调度时机、分派器与 6 项评价指标
进程在 **CPU Burst** 与 **I/O Burst** 间交替。调度决策发生在 4 种场景：
1. `Running → Waiting`（等 I/O）；2. `Running → Ready`（时间片用完或被抢占）；3. `Waiting → Ready`（I/O 完成）；4. `Running → Terminated`（结束）。
- **Non-preemptive（非抢占）**仅在 **1、4** 发生；**Preemptive（抢占）**在 **1、2、3、4** 均可能发生。
- **Scheduler vs Dispatcher**：Scheduler 决定“选谁”；**Dispatcher** 执行上下文切换并交出 CPU，停旧启新的耗时叫 **Dispatch Latency（分派延迟）**。

| 指标 | 定义 / 计算公式 | 优化方向 |
| :--- | :--- | :---: |
| **CPU Utilization** | CPU 忙碌时间占比 | 越大越好 |
| **Throughput** | 单位时间内完成进程数 | 越大越好 |
| **Turnaround Time（周转）** | $T_{\text{completion}} - T_{\text{arrival}}$ | 越小越好 |
| **Burst Time（执行）** | 进程实际占用 CPU 运行的总时长 | （任务固有属性） |
| **Waiting Time（等待）** | 在 Ready Queue 累计等待时长：无 I/O 阻塞时 $= \text{Turnaround} - \text{Burst}$；含阻塞时间时 $= \text{Turnaround} - \text{Burst} - T_{\text{blocked}}$ | 越小越好 |
| **Response Time（响应）** | $T_{\text{first\_run}} - T_{\text{arrival}}$（分时系统核心指标） | 越小越好 |

> **指标数字速算例**：某进程在 `t = 2` 到达，总 CPU 需求 `Burst = 3`，在 `t = 4` 首次获得 CPU，最终在 `t = 11` 完成 → 响应时间 `Response = 4 - 2 = 2`，周转时间 `Turnaround = 11 - 2 = 9`；若全程**无 I/O 阻塞**，则等待时间 `Waiting = 9 - 3 = 6`；若中途在 `Blocked` 态等了 `T_blocked = 2` 单位 I/O，则等待时间 `Waiting = 9 - 3 - 2 = 4`。

### 2. 七大 CPU 调度算法速览（朋辈主线梳理）
1. **FCFS（先来先服务）**：非抢占 FIFO；简单无饥饿，但存在 **Convoy Effect（护航效应）**。
2. **Non-preemptive SJF（非抢占最短作业优先）**：选当前就绪中 burst 最短（平局按 FCFS）。理论平均等待最优，但现实需用 **Exponential Averaging（指数平均）** 预测：$\tau_{n+1} = \alpha t_n + (1 - \alpha)\tau_n$（**数字例**：初猜 $\tau_0 = 10$，首轮实测 $t_0 = 6$，取 $\alpha = 0.5$，则下轮预测 $\tau_1 = 0.5 \times 6 + 0.5 \times 10 = \mathbf{8}$）。
3. **Preemptive SJF / SRTF（最短剩余时间优先）**：SJF 抢占版！新进程到达时比较的是新进程 burst 与当前运行进程的 **Remaining Time**（**严格小于 `<` 才抢占**！）。
4. **Priority Scheduling（优先级调度，分抢占/非抢占）**：看清题目是数字小优先还是数字大优先！核心问题是 **Starvation（饥饿）**，解法是 **Aging（老化：随等待时间逐步提高优先级）**。SJF 本质是以预测 burst 倒数为优先级的特例。
5. **Round Robin（RR，时间片轮转）**：抢占式，每进程最多连跑一个时间片 $q$ 未完回队尾。公平、无饥饿、响应好；**$q$ 太大退化为 FCFS，$q$ 太小上下文切换开销爆炸**（经验：80% burst 短于 $q$，且 $q \gg$ 切换耗时）。
6. **Multilevel Queue（MLQ，多级队列）**：将就绪队列划为多个独立队列（如前台 RR、后台 FCFS），**进程永久固定在某一队列**；队列间可用固定优先级（低队列可能饥饿）或按比例分配时间片（如 80% / 20%）。
7. **Multilevel Feedback Queue（MLFQ，多级反馈队列）**：**允许进程跨队列动态移动**——用完时间片降级到时间片更大的低队列，久等进程通过 Aging 升级。它是**最灵活（Most Flexible）**的通用调度算法（24–25 真题）。

### 3. 真题级实战推演：24–25 笔试大题一（12 分）

输入表（优先级：**数字越小越高**，平均 Burst $= (9+3+5+3)/4 = 5.0$）：
`P1(Arr=0, Burst=9, Prio=1)`、`P2(Arr=2, Burst=3, Prio=2)`、`P3(Arr=4, Burst=5, Prio=0)`、`P4(Arr=6, Burst=3, Prio=3)`。

<Walkthrough
  title="分步推演：Preemptive SJF (SRTF) 甘特图（24–25 笔试大题一原数据）"
  :steps="[
    't = 0~2：仅 P1 在系统内运行 2 单位，剩余 rem(P1) = 7。t = 2 时 P2(3) 到达，3 < 7，P2 立即抢占！',
    't = 2~4：P2 运行 2 单位，剩 rem(P2) = 1。t = 4 时 P3(5) 到达，P2(1) < P3(5) < P1(7)，P2 继续运行。',
    't = 4~5：P2 跑完最后 1 单位在 t = 5 完成（C2 = 5）。就绪队列 P3(5) < P1(7)，选中 P3 上 CPU。',
    't = 5~6：P3 运行 1 单位剩 rem(P3) = 4。t = 6 时 P4(3) 到达，3 < 4，P4 立即抢占 P3！',
    't = 6~20：P4 跑完(6~9, C4=9) → P3 跑完剩余 4(9~13, C3=13) → P1 跑完剩余 7(13~20, C1=20)。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 155" role="img" aria-label="Preemptive SJF SRTF Gantt Chart step by step">
      <text x="16" y="22" class="ttl">SRTF 甘特图（总时长 0 ~ 20）</text>
      <g data-show="1-">
        <rect x="20" y="42" width="52" height="44" rx="4" class="box" data-hl="1"/>
        <text x="46" y="69" text-anchor="middle" class="mono">P1</text>
        <text x="20" y="102" text-anchor="middle" class="mono small">0</text>
        <text x="72" y="102" text-anchor="middle" class="mono small">2</text>
      </g>
      <g data-show="2-">
        <rect x="72" y="42" width="52" height="44" rx="4" class="hl" data-hl="2"/>
        <text x="98" y="69" text-anchor="middle" class="mono">P2</text>
        <text x="124" y="102" text-anchor="middle" class="mono small">4</text>
      </g>
      <g data-show="3-">
        <rect x="124" y="42" width="26" height="44" rx="4" class="hl" data-hl="3"/>
        <text x="137" y="69" text-anchor="middle" class="mono small">P2</text>
        <text x="150" y="102" text-anchor="middle" class="mono small">5</text>
      </g>
      <g data-show="4-">
        <rect x="150" y="42" width="26" height="44" rx="4" class="wn" data-hl="4"/>
        <text x="163" y="69" text-anchor="middle" class="mono small">P3</text>
        <text x="176" y="102" text-anchor="middle" class="mono small">6</text>
      </g>
      <g data-show="5-">
        <rect x="176" y="42" width="78" height="44" rx="4" class="node" data-hl="5"/>
        <text x="215" y="69" text-anchor="middle" class="mono">P4</text>
        <text x="254" y="102" text-anchor="middle" class="mono small">9</text>
        <rect x="254" y="42" width="104" height="44" rx="4" class="wn" data-hl="5"/>
        <text x="306" y="69" text-anchor="middle" class="mono">P3</text>
        <text x="358" y="102" text-anchor="middle" class="mono small">13</text>
        <rect x="358" y="42" width="182" height="44" rx="4" class="box" data-hl="5"/>
        <text x="449" y="69" text-anchor="middle" class="mono">P1</text>
        <text x="540" y="102" text-anchor="middle" class="mono small">20</text>
      </g>
      <text x="20" y="135" class="small">核验：P1(C=20,T=20,W=11) · P2(C=5,T=3,W=0) · P3(C=13,T=9,W=4) · P4(C=9,T=3,W=0)</text>
    </svg>
  </div>
</Walkthrough>

| 算法 | 甘特图序列 | 完成时刻 $(C_1..C_4)$ | 平均等待 AWT | 平均周转 ATT |
| :--- | :--- | :--- | ---: | ---: |
| **FCFS** | `P1[0–9], P2[9–12], P3[12–17], P4[17–20]` | `(9, 12, 17, 20)` | **6.5** | **11.5** |
| **SRTF** | `P1[0–2], P2[2–5], P3[5–6], P4[6–9], P3[9–13], P1[13–20]` | `(20, 5, 13, 9)` | **3.75** | **8.75** |
| **Preemptive Priority** | `P1[0–4], P3[4–9], P1[9–14], P2[14–17], P4[17–20]` | `(14, 17, 9, 20)` | **7.0** | **12.0** |

- **正课补充**：SMP 多处理器调度重视 **Processor Affinity（处理器亲和性，复用热 Cache）** 与 **Load Balancing**；实时调度区分 **Soft Real-Time** 与 **Hard Real-Time（严格 Deadline）**。

<SectionPractice section="basics-sched" />
