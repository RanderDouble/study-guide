# 英文核心术语与考前公式速记

本页按 **2026 秋冬朋辈辅学五大专题脉络 + 正课重点补充**整理全书高频英汉词典、必背公式卡与 **Top 18 考场避坑清单**，可直接作为制作考场 A4 纸（具体张数待考前二次确认）的精简母本。

::: info 本页使用建议
- 全英文考卷最容易丢分的是**认错英文术语或看漏前提**（如单级 vs 多级页表 EAT、`Bitmap` 的 `1=free`、目录 `w+x` 权限、动态空洞切分复用）。
- 本页前半部分用 **主干逻辑 → 边界条件 → 标准实现** 三段式浓缩五大核心大题解法与具体数字算例，后半部分保留全书英文术语表、公式卡与 Top 18 避坑清单，便于考前快速复盘与整理纸质笔记。
:::

## CPU 调度甘特图与指标计算

### 主干逻辑

```mermaid
flowchart TD
    S1["1. 抄清输入表：Arrival、Burst、Priority方向与量子 q"] --> S2["2. 按到达时刻标出事件点，按算法规则逐段画甘特图"]
    S2 --> S3["3. 读出各进程首次运行时刻 FirstRun 与完成时刻 Comp"]
    S3 --> S4["4. 算 Turn = Comp - Arr；无阻塞 Wait = Turn - Burst"]
    S4 --> S5["5. 无 I/O 阻塞时用 AvgTurn - AvgWait == AvgBurst 验算"]
```

### 边界条件

- **抢占式 SRTF 新进程到达时剩余时间恰好相等**：只有新进程 Burst **严格小于**当前运行进程剩余时间（`new_burst < cur_rem`）才抢占，相等时不抢占继续运行原进程。
- **Round Robin 同刻到达与时间片耗尽同时发生**：先看题面约定（常见“新到先入队”，例如 `t=2` 时 `P2` 到且 `P1` 耗尽，队列排 `[P2, P1]`）；时间片中途到达的进程本就已在队内，不受该规则影响。
- **进程在当前时间片内提前跑完**：剩余时间归零即退出（记录 `Comp`），**不再回就绪队列尾部**，立刻切换队首下一进程。
- **优先级数值大小方向弄反**：动手画图前必圈出题干关键词（`smaller number indicates higher priority` 则 `0` 最高，反之则大数优先）。
- **题目含 I/O 或同步阻塞时间（$T_{\text{blocked}}$）**：`Waiting Time` 只统计在 **Ready Queue** 等 CPU 的累计时间；无 I/O 阻塞时 `Wait = Turn - Burst`，**若存在阻塞时间则必须再减去阻塞时长**：`Wait = Turn - Burst - T_blocked`。

### 标准实现

**规范解题步骤（理论笔试 4 步）**：
1. 确认各进程是否纯 CPU 任务（无 I/O 阻塞），先算 `总 Burst` 与 `平均 Burst` 作验算基准；
2. 维护 `(当前时刻 t, 当前进程剩余时间 rem, 就绪队列 Q)`，在每个到达点或完成点更新甘特图分段；
3. 按行填写 `Comp`、`Turn = Comp - Arr`、`Resp = FirstRun - Arr` 与 `Wait`（无 I/O 阻塞用 `Turn - Burst`，有阻塞用 `Turn - Burst - T_blocked`）；
4. 无 I/O 阻塞时检查每行 `Turn - Wait == Burst` 且平均差等于 `Avg Burst`。

**具体数字算例**：纯 CPU 任务（无 I/O 阻塞）`P1(Arr=0, Burst=7)`、`P2(Arr=2, Burst=4)`、`P3(Arr=4, Burst=1)`，求 **SRTF**：
- `t=0~2` 跑 `P1`（`rem=5`）；`t=2` `P2(4) < 5` 抢占；`t=2~4` 跑 `P2`（`rem=2`）；`t=4` `P3(1) < 2` 抢占至 `t=5` 完成（`C3=5`）；随后 `P2(2)` 至 `t=7` 完成（`C2=7`），`P1(5)` 至 `t=12` 完成（`C1=12`）。
- 周转：`P1=12, P2=5, P3=1`（均 `6.0`）；因无 I/O 阻塞，等待 `Turn - Burst` 得 `P1=5, P2=1, P3=0`（均 `2.0`）；验算 `6.0 - 2.0 = 4.0 = (7+4+1)/3` ✅。（若某进程 `Arr=0, Burst=4, Comp=11` 且中途在 `Blocked` 等了 `T_blocked=3`，则 `Turn=11`、`Wait = 11 - 4 - 3 = 4`。）

## 信号量同步设计与计数速算

### 主干逻辑

```mermaid
flowchart TD
    Y1["1. 拆关系：互斥保护 / 资源名额 / 前驱顺序 DAG"] --> Y2["2. 设初值：互斥 mutex=1、空缓冲 empty=N/full=0、前驱 s=0"]
    Y2 --> Y3["3. 排顺序：外层先 wait 资源或前驱，内层再 wait 互斥锁"]
    Y3 --> Y4["4. 核边界：检查缓冲区满或空时是否持锁阻塞致死锁"]
```

### 边界条件

- **同时需要资源信号量与互斥锁却写反 `wait` 顺序**：若先 `wait(mutex)` 再 `wait(empty)`，缓冲区满时生产者带着 `mutex` 睡死，消费者进不去临界区无法 `signal(empty)`，瞬间死锁；必须外层先 `wait(empty/full)`、内层再 `wait(mutex)`。
- **多个生产者/消费者误把进程数当信号量初值**：在**缓冲区初始为空**的前提下，有界缓冲区三信号量初值只看容量 $N$（`mutex=1, empty=N, full=0`），与生产者或消费者个数无关（若题目指定初始已有 $k$ 项数据，则 `empty = N - k, full = k`）。
- **把信号量当前负值误算为可用资源数**：阻塞式信号量经 $W$ 次 `wait` 与 $V$ 次 `signal` 后 $S = S_0 - W + V$；只要 $S < 0$，可用资源为 `0`，**$|S|$ 正好等于当前阻塞等待的进程数**。
- **把管程条件变量的 `signal()` 当成信号量累加**：管程 `x.signal()` 若等待队列为空则直接空操作（无记忆计数），不会像信号量那样把值加 1 留给后来的 `wait()`。

### 标准实现

**规范解题步骤**：
1. 写清每个信号量名字、含义与初值；
2. 互斥类在**同一进程内**成对 `wait(mutex) ... signal(mutex)`；同步前驱类由**前驱末尾 `signal(s)`、后继开头 `wait(s)`**；
3. 模拟极端交错（空/满/同时到达）确认无死锁、无竞态。

**具体数字与伪代码算例**：
- **计数速算**：初值 `S0 = 10`，完成 `28` 次 `wait`、`18` 次 `signal` 后 `S = 10 - 28 + 18 = 0`；再发 `3` 次 `wait` 得 `S = -3` → 当前阻塞进程数 = `|-3| = 3`。
- **前驱图 + 互斥标准骨架**：
```c
// 资源与互斥：外层资源，内层互斥          // 前驱边 A -> B（初值 s_ab = 0）
wait(empty);   // 先占空槽                // 进程 A 末尾:  signal(s_ab);
wait(mutex);   // 再锁缓冲区              // 进程 B 开头:  wait(s_ab);
  put_item();
signal(mutex);
signal(full);  // 释放数据项
```

## 银行家算法安全性与资源请求判定

### 主干逻辑

```mermaid
flowchart TD
    B1["1. 算 Need 矩阵：Need = Max - Allocation"] --> B2["2. 审合法与可用：Req <= Need 且 Req <= Available"]
    B2 -- "任一不满足" --> B3["超 Need 报错 / 超 Available 让进程等待"]
    B2 -- "均满足" --> B4["3. 试分配：Avail-=Req、Alloc+=Req、Need-=Req"]
    B4 --> B5["4. 安全性检查：Work=Avail，循环找 Need<=Work 回收 Alloc"]
    B5 -- "全部 Finish=true" --> B6["Safe：正式批准分配"]
    B5 -- "中途卡死" --> B7["Unsafe：撤销试分配，恢复原状并等待"]
```

### 边界条件

- **请求超出声明最大需求 vs 超出当前余量**：`Request > Need` 直接报**错误（Error）**；`Request <= Need` 但 `Request > Available` 不是错误，而是让进程**等待（Wait）**。
- **跳过安全性检查直接分配**：即使 `Request <= Available`，也可能在分配后陷入找不到安全序列的不安全状态，必须试分配后跑完整安全性算法。
- **把 Unsafe 等同于 Deadlock**：`Safe` 一定无死锁；`Deadlock` 是 `Unsafe` 的真子集，不安全只是存在演变为死锁的风险。
- **安全序列漏算或加错**：每次模拟某进程完成后，是把该进程的 **`Allocation`**（不是 `Max` 或 `Need`）加回 `Work`；全部完成时 **`Work` 必恰好等于系统资源总量**。

### 标准实现

**规范解题步骤**：
1. 先逐行算出 `Need = Max - Allocation` 并核对总资源 `Total = Available + sum(Allocation)`；
2. 收到请求后先做两次向量逐分量比较（每类资源都须满足 `<=`），再写出试分配后的新表；
3. 列表记录每步选中的进程与更新后的 `Work`，写出一条完整安全序列（或指出卡住的剩余进程集）。

**具体数字算例（独立完整可验）**：资源总量 `(A=10, B=5, C=7)`，请求前 `Available = (3, 3, 2)`，初始各进程 `Alloc / Max / Need` 如下：`P0: (0,1,0) / (7,5,3) / (7,4,3)`、`P1: (2,0,0) / (3,2,2) / (1,2,2)`、`P2: (3,0,2) / (9,0,2) / (6,0,0)`、`P3: (2,1,1) / (2,2,2) / (0,1,1)`、`P4: (0,0,2) / (4,3,3) / (4,3,1)`。现 `P1` 请求 `Req1 = (1, 0, 2)`：
- **合法与可用校验**：`Req1 (1,0,2) <= Need1 (1,2,2)` 且 `Req1 (1,0,2) <= Available (3,3,2)`，两项均通过；
- **试分配后完整状态**（`Available = (3,3,2) - (1,0,2) = (2, 3, 0)`，仅 `P1` 变动，核对 `sum(Alloc) + Available = (8,2,7) + (2,3,0) = (10,5,7)`）：

| 进程 | 试分配后 `Allocation` | 试分配后 `Need` |
| :--- | :---: | :---: |
| `P0` | `(0, 1, 0)` | `(7, 4, 3)` |
| `P1` | `(3, 0, 2)` | `(0, 2, 0)` |
| `P2` | `(3, 0, 2)` | `(6, 0, 0)` |
| `P3` | `(2, 1, 1)` | `(0, 1, 1)` |
| `P4` | `(0, 0, 2)` | `(4, 3, 1)` |

- **安全性算法逐轮对比与回收**（初始 `Work = Available = (2, 3, 0)`）：
  1. 选 **`P1`**：`Need1 (0,2,0) <= Work (2,3,0)` → 回收 `Alloc1 (3,0,2)` → `Work = (2,3,0) + (3,0,2) = (5, 3, 2)`，`Finish[P1] = true`；
  2. 选 **`P3`**：`Need3 (0,1,1) <= Work (5,3,2)` → 回收 `Alloc3 (2,1,1)` → `Work = (5,3,2) + (2,1,1) = (7, 4, 3)`，`Finish[P3] = true`；
  3. 选 **`P4`**：`Need4 (4,3,1) <= Work (7,4,3)` → 回收 `Alloc4 (0,0,2)` → `Work = (7,4,3) + (0,0,2) = (7, 4, 5)`，`Finish[P4] = true`；
  4. 选 **`P0`**：`Need0 (7,4,3) <= Work (7,4,5)` → 回收 `Alloc0 (0,1,0)` → `Work = (7,4,5) + (0,1,0) = (7, 5, 5)`，`Finish[P0] = true`；
  5. 选 **`P2`**：`Need2 (6,0,0) <= Work (7,5,5)` → 回收 `Alloc2 (3,0,2)` → `Work = (7,5,5) + (3,0,2) = (10, 5, 7)`（等于总量 ✅），`Finish[P2] = true`。
- 全部 `Finish = true`，存在安全序列 `<P1, P3, P4, P0, P2>`，故**正式批准**该请求！

## 多级页表、Sv39 位移拆位与虚存 EAT / 置换

### 主干逻辑

```mermaid
flowchart TD
    M1["1. 按页大小 2^n 拆低 n 位 offset，高位拆各级页号 VPN"] --> M2["2. 逐级查表：表项地址 = 当前页表基址 + VPN * PTE_size"]
    M2 --> M3["3. 拼表项值：Sv39 为 (PPN << 10) | Flags，叶项拼偏移得 PA"]
    M3 --> M4["4. 算性能：TLB EAT 区分级数 L，缺页 EAT 先统一时间单位"]
    M4 --> M5["5. 算置换：画帧表逐次标 H/F，FIFO 汰最老、LRU 汰最久、OPT 汰最晚"]
```

### 边界条件

- **Sv39 位移与掩码算错位数**：页大小 `4KB = 2^12` 占低 12 位，每级 512 项占 9 位（掩码 `0x1FF`），PTE 中 PPN 从 bit 10 起放——务必区分 **`PA >> 12` 得 PPN** 与 **`PPN << 10` 放进 PTE**！
- **非叶 PTE 与叶 PTE 标志位混淆**：Sv39 指向下级页表的非叶表项必须设 **`R=W=X=0, V=1`（`0x1`）**；叶表项按权限设低 4 位 `XWRV`（代码只读执行 `1011 = 0xB`，数据读写 `0111 = 0x7`）。
- **TLB 有效访问时间忘乘页表级数 $L$**：$L$ 级页表 TLB miss 要访存 **$L + 1$ 次**（单级 $L=1$ 访 `2t`，二级 $L=2$ 访 `3t`）；例如 `t=100ns, k=20ns, α=80%` 时，单级得 **`140ns`**，二级得 **`160ns`**！
- **分段地址漏做越界检查**：`<seg, offset>` 翻译前必先查 **`0 <= offset < limit`**，一旦 `offset >= limit` 直接触发地址越界 Trap，不可盲算 `base + offset`。
- **缺页 EAT 忘记统一时间单位**：主存常给 `ns`，缺页服务常给 `ms`（$1\text{ ms} = 10^6\text{ ns}$），必须先全部换算成同一单位再加权。

### 标准实现

**具体数字与位移算例（Sv39 + 32 位两级页表 + EAT）**：
1. **Sv39 位移拆位**：`VA = 0xC000_2000`（数据段读写，目标 `PA = 0xB000`，三级表基址 `0x4000 / 0x5000 / 0x6000`）：
   - `VPN[2] = (0xC0002000 >> 30) & 0x1FF = 3`；`VPN[1] = (0xC0002000 >> 21) & 0x1FF = 0`；
   - `VPN[0] = (0xC0002000 >> 12) & 0x1FF = 2`；`offset = 0xC0002000 & 0xFFF = 0x000`；
   - 根表项：`0x4000 + 3×8 = 0x4018`，值 `((0x5000 >> 12) << 10) | 0x1 = (5 << 10) | 1 = 0x1401`；
   - 二级项：`0x5000 + 0×8 = 0x5000`，值 `(6 << 10) | 0x1 = 0x1801`；
   - 叶表项：`0x6000 + 2×8 = 0x6010`，值 `((0xB000 >> 12) << 10) | 0x7 = (0xB << 10) | 0x7 = 0x2C07`。
2. **32 位 `10+10+12` 拆位**：`VA = 0x1112_3456` → `p1 = 0x11123456 >> 22 = 0x44`，`p2 = (0x11123456 >> 12) & 0x3FF = 0x123`，`offset = 0x456`。
3. **缺页 EAT 换算**：$p = 0.002, T_m = 100\text{ ns}, T_{\text{pf}} = 25\text{ ms} = 2.5 \times 10^7\text{ ns}$ → $\text{EAT} = 0.998 \times 100 + 0.002 \times 2.5 \times 10^7 = 50,099.8\text{ ns} \approx 50.1\ \mu\text{s}$。

## UNIX 混合索引 inode 与磁盘调度六法

### 主干逻辑

```mermaid
flowchart TD
    F1["inode 算例：算每块指针数 N = floor(B/P)"] --> F2["划逻辑块区间：直接 0..11、一级 N、二级 N^2、三级 N^3"]
    F2 --> F3["按偏移求逻辑块号 Q = floor(LA/B)，定位层级累加磁盘读次数"]
    D1["磁盘调度：定起点、方向、物理边界 0..Max"] --> D2["按算法生成服务序列（SCAN 撞边界，LOOK 至最远请求折返）"]
    D2 --> D3["末请求处理完即停，分段绝对值累加总移动柱面数"]
```

### 边界条件

- **把索引块本身计入文件数据容量**：索引块只存块地址指针，不算有效数据，最大文件长度仅为可寻址的**数据块数 × 块大小 $B$**。
- **漏看 `inode` 是否已在内存或数据是否跨块**：`inode` 在内存时直接块需 `1` 次读、一级间址 `2` 次、二级 `3` 次、三级 `4` 次；若 `inode` 未入内存全部 `+1`；跨块读取覆盖 `[floor(A/B), floor((A+L-1)/B)]`，公共索引块若允许缓存不重复计次。
- **链式分配块内有效容量与偏移**：若块大小 $B$、指针占 $P$ 字节，有效容量为 $C = B - P$，逻辑块号 `Q = floor(LA / C)`；**当链接指针位于块首时**，块内偏移为 **`R + P`**（如 `B=512, P=1` 且指针在块首，则除以 `511` 且偏移 `R+1`；若指针放块尾则偏移仍为 `R`）。
- **空闲位图 0/1 记反**：本课课件约定 **`bit[i] = 1` 为空闲（free），`0` 为已占用（occupied）**。
- **磁盘调度方向、端点与回跳易错**：由 `current - previous` 符号定方向；`SCAN`/`C-SCAN` 必走到 `0` 或 `Max`，`LOOK`/`C-LOOK` 到最远请求即折返/跳回；全部请求服务完即停，不再多走剩余空白。

### 标准实现

**具体数字算例（UNIX inode + 四扫描算法对比）**：
1. **UNIX inode**：$B = 4\text{ KB}, P = 4\text{ B} \implies N = 4096/4 = 1024 = 2^{10}$。直接块 `0..11`（`48 KB`），一级间址 `12..1035`（`4 MB`），二级间址上限 `4 GB`；读取偏移 `24 MB + 9 KB`（`inode` 在内存、无缓存）落在二级间址区 → 读二级块 + 一级块 + 数据块 = **`3` 次磁盘 I/O**。
2. **磁盘四扫描一题对比**：柱面 `0–199`，起点 `50` 向增大，队列 `{10, 20, 60, 90}`（回跳计入、末请求即停）：
   - **LOOK**：`50→60→90→20→10`，`(90-50)+(90-10) = 120`；
   - **C-LOOK**：`50→60→90→10→20`，`(90-50)+(90-10)+(20-10) = 130`；
   - **SCAN**：`50→60→90→199→20→10`，`(199-50)+(199-10) = 338`；
   - **C-SCAN**：`50→60→90→199→0→10→20`，`(199-50)+199+20 = 368`。

## 五大专题高频英文术语速查表

| 专题 | 英文术语 | 中文含义与考场秒记关键词 |
| :--- | :--- | :--- |
| **专题一（Ch1–5）** | **Interrupt / Trap (Exception)** | 硬件中断（外设异步）/ 陷入异常（同步：除零、缺页、System Call） |
| **专题一（Ch1–5）** | **Multiprogramming vs Time Sharing** | 多道程序（让 CPU 不闲着，提利用率）/ 分时（让用户不久等，提响应） |
| **专题一（Ch1–5）** | **Dual-Mode / Privileged Instruction** | 双模式（User=1 / Kernel=0）/ 仅内核态可执行特权指令；`sin()` 不切内核 |
| **专题一（Ch1–5）** | **System Call Table / Microkernel** | 系统调用号索引此表 / 微内核安全可靠易改，但 IPC 导致**效率低** |
| **专题一（Ch1–5）** | **Process / Thread / PCB / TSD** | 资源分配单位 / CPU 调度单位 / PCB 存内核不含代码与栈本体 / 线程特定数据 |
| **专题一（Ch1–5）** | **Many-to-One / One-to-One / Thread Pool** | 多对一（一阻塞全阻塞）/ 一对一（可多核并行）/ 线程池（省开销+控并发） |
| **专题一（Ch1–5）** | **Dispatcher / Dispatch Latency** | 分派器 / 停旧进程启新进程的切换耗时 |
| **专题一（Ch1–5）** | **Convoy Effect / Starvation / Aging / MLFQ** | FCFS 护航 / 饥饿 / 老化提优先级 / 多级反馈队列（最灵活） |
| **专题二（Ch6–7）** | **Race Condition / Critical Section** | 竞态条件 / 临界区（三要素：互斥、前进、有限等待，**无“无忙等”**） |
| **专题二（Ch6–7）** | **Peterson / Spinlock / Atomic (TAS, CAS)** | `flag+turn` 纯软件解 / 自旋锁（**多核短临界区**）/ 不可打断原子指令 |
| **专题二（Ch6–7）** | **Semaphore / Monitor** | `wait/signal` 原子执行，$S<0$ 时 $\lvert S\rvert$ 为阻塞数 / 管程 `signal` 无记忆计数 |
| **专题二（Ch6–7）** | **Hold and Wait / Circular Wait / RAG** | 占有并等待 / 循环等待（按号递增可破）/ 单实例有环充要，多实例看“局外人” |
| **专题二（Ch6–7）** | **Safe State / Banker's / Wait-for Graph** | 安全状态一定无死锁 / 现实 OS **不用银行家而用 Ignore** / 单实例检测 $O(N^2)$ |
| **专题三（Ch8–9）** | **MMU (Base/Limit) / Compaction** | `0 ≤ LA < Limit` 越界保护 / 紧凑消外碎片（需执行期动态重定位） |
| **专题三（Ch8–9）** | **Internal vs External Fragmentation** | 内部碎片（分页、固定分区、段页式）/ 外部碎片（动态分区、纯分段） |
| **专题三（Ch8–9）** | **TLB / Inverted Page Table / Sv39** | 快表加速翻译 / 反向页表（全系统仅 1 张按帧索引，难共享）/ RISC-V 三级页表 |
| **专题三（Ch8–9）** | **Demand Paging / Page Fault / COW** | 按需分页 / **MMU** 发缺页陷入 / 写时复制（`fork()` 首次写才复制） |
| **专题三（Ch8–9）** | **Memory-Mapped Files / Belady's Anomaly** | 内存映射文件 / 增加帧反缺页多（**FIFO 有**，OPT/LRU 无） |
| **专题三（Ch8–9）** | **Thrashing / Working Set / PFF** | 抖动（CPU 13% 磁盘 99% → **降并发度**）/ $\Delta$ 窗口去重集合 / 缺页率控制 |
| **专题三（Ch8–9）** | **Buddy System / Slab Allocator** | 2 的幂次分裂合并（21KB→32KB）/ 固定内核对象零碎片缓存（Cache→Slab→Object） |
| **专题四（Ch10–11）** | **Magic Bytes / Open-File Table / `fd`** | 文件头魔数（ELF/PNG）/ 三级打开表 / `fd` 为进程级表下标（非 inode 号） |
| **专题四（Ch10–11）** | **Hard Link vs Soft Link / Dangling Pointer** | 硬链接共用 inode 删原可读 / 软链接存路径删原变悬空死链 |
| **专题四（Ch10–11）** | **UNIX vs Session Semantics / ACL** | 写立即可见 vs 关闭后对新会话可见 / 细粒度访问控制列表 |
| **专题四（Ch10–11）** | **VFS (`vnode`) / Extent / FAT / Combined Inode** | 虚拟文件系统 / 区段分配 / 链表表化 / UNIX 12+1+1+1 混合索引 |
| **专题四（Ch10–11）** | **Bit Vector / Unified Cache / Journaling / LSM** | **`1=free, 0=occupied`** / 消双缓存 / 日志四步恢复 / 顺序写 MemTable→SSTable |
| **专题五（Ch12+IO）** | **Platter / Track / Cylinder / Sector** | 盘片 / 磁道 / 柱面（同柱面零寻道）/ 扇区 |
| **专题五（Ch12+IO）** | **Seek Time / Rotational Latency** | 寻道时间（主导项）/ 旋转延迟（平均半圈 $30000/\text{RPM}$ ms） |
| **专题五（Ch12+IO）** | **SSTF / SCAN / C-SCAN / LOOK / C-LOOK** | 最短寻道（非全局优、会饥饿）/ `C-` 单向均匀 / `LOOK` 最远请求折返 |
| **专题五（Ch12+IO）** | **Sector Sparing / Spooling / Block Device** | 坏扇区重映射 / 打印机输出假脱机 / 块设备（硬盘支持随机访问） |
| **专题五（Ch12+IO）** | **RAID 0–6 / RAID 0+1 vs 1+0** | 0($N$), 1($N/2$), 5($N-1$), 6($N-2$) / 0+1 先条带再镜像，1+0 先镜像再条带 |
| **专题五（Ch12+IO）** | **Port-Mapped vs Memory-Mapped I/O** | 专用 I/O 指令访问寄存器 vs 寄存器编入内存地址空间用普通访存访问 |
| **专题五（Ch12+IO）** | **I/O Multiplexing vs Asynchronous I/O** | 多路复用通知**“现在可读”**（调用者再读）/ 异步读通知**“已经读完”**（系统完成） |

## 全书核心公式速查卡

1. **调度恒等式与指数平均**：
   $$\text{Turnaround} = T_{\text{comp}} - T_{\text{arr}}, \quad \text{Waiting} = \begin{cases} \text{Turnaround} - T_{\text{burst}} & (\text{无 I/O 阻塞}) \\ \text{Turnaround} - T_{\text{burst}} - T_{\text{blocked}} & (\text{含阻塞时长 } T_{\text{blocked}}) \end{cases}$$
   $$\text{无 I/O 阻塞时恒有 }\overline{\text{Turnaround}} - \overline{\text{Waiting}} = \overline{\text{Burst}}, \qquad \tau_{n+1} = \alpha t_n + (1 - \alpha)\tau_n$$
2. **信号量与死锁资源下界**：
   $$S_{\text{final}} = S_0 - W + V \quad (S < 0 \implies |S|\text{ 个阻塞进程}), \qquad \text{绝不死锁最少资源数} = \sum_{i=1}^{n}(k_i - 1) + 1$$
3. **银行家与检测复杂度**：
   $$\text{Need} = \text{Max} - \text{Allocation}, \quad \text{单实例等待图判环 } O(N^2), \quad \text{多实例银行家/检测 } O(m \times n^2)$$
4. **TLB（$L$ 级页表）、按需分页 EAT 与比例帧分配**：
   $$\text{EAT}_{\text{TLB}} = \alpha(k + t) + (1 - \alpha)\big(k + (L + 1)t\big), \qquad \text{EAT}_{\text{VM}} = (1 - p)T_m + p T_{\text{pf}}, \qquad a_i = \frac{s_i}{\sum s_j} \times m$$
5. **RISC-V Sv39 三级页表**：
   - 拆分 `VPN[2](9) + VPN[1](9) + VPN[0](9) + Offset(12)`；
   - 表项地址 $= \text{Base} + \text{VPN} \times 8$；表项值 $= (\text{PPN} \ll 10) \mid \text{Flags}$（非叶 `0x1`，只读执行 `0xB`，读写 `0x7`）。
6. **文件系统映射、UNIX inode 与位图**：
   - 连续：`LA / B → Q + start, R`；链式（指针 $P$ B）：`C = B - P`, `LA / C → 第 Q 块`（**指针在块首时** `offset = R + P`，指针在块尾时为 `R`）；
   - UNIX 混合 inode：$N = \lfloor B / P \rfloor$，$S_{\max} = (12 + N + N^2 + N^3) \times B$（**索引块不算文件数据！**）；
   - Bitmap 首空闲块 $= (\text{bits/word}) \times (\text{0-value words}) + (\text{first 1-bit offset})$（**`1 = free`**）。
7. **磁盘容量与访问时间**：
   $$\text{Capacity} = \text{有效盘面数} \times \text{每面磁道数} \times \text{每道扇区数} \times \text{每扇区字节数}$$
   $$T_{\text{access}} = T_{\text{seek}} + \frac{30,000}{\text{RPM}}\text{ (ms)} + \frac{\text{Size}}{\text{Transfer Rate}} \ (+ T_{\text{controller}})$$

## 考场 Top 18 高频避坑清单

1. **Bootloader** 不是 OS 组件；**`sin()` / `strlen()`** 是用户态库函数，**不切内核态**。
2. **微内核 vs 宏内核**：微内核优点是安全、可靠、易改扩展，**不含高效（Efficient）**。
3. **五态图**：`Waiting → Ready` 唤醒后绝不直接进 `Running`；单核不可能停在 `0 Running + 1 Ready`。
4. **PCB 不存完整代码段和进程栈本体**；上下文切换耗时**与就绪队列长度无关**。
5. **临界区三要素没有 `No Busy Waiting`**；先查对方 `while(flag[j])` 再举旗**破坏互斥**；先举旗无 `turn`**死锁破坏 Progress**。
6. **Spinlock** 只适用于**多核短临界区**；**先 `wait(empty/full)` 再 `wait(mutex)`**，写反死锁！
7. **银行家算法**：Windows / Linux / FreeBSD UNIX **全部不用**，现实系统选 **Ignore（None）**。
8. **动态分区切分**：分配后**剩余的空洞可继续分配给后续进程**（别当成固定分区只放一个！）。
9. **内外碎片**：**纯分段与动态分区无内部碎片**，**纯分页无外部碎片**；段翻译先查 `0 ≤ offset < limit`！
10. **多级页表 TLB EAT**：看清是单级（miss 访存 $2t$）还是二级（miss 访存 $3t$），140ns vs 160ns 一步差错！
11. **Page Fault 发出者是 MMU**；缺页 EAT 先统一时间单位（ns / μs / ms）。
12. **Thrashing（CPU 13%、磁盘 99%）**：唯一正解是**降低多道程序度（Decrease multiprogramming）**。
13. **`open()` 只读 FCB 元数据入表，不读数据**；两次独立 `open()` 偏移独立，**`fork()` 继承 `fd` 共享偏移**。
14. **软硬链接**：`ln` 硬链接删原文件**仍可读**；`ln -s` 软链接删原文件**变悬空死链**。
15. **UNIX 目录权限**：创建/删除文件看的是**父目录的 `w` 和 `x` 权限**。
16. **索引分配容量**：**索引块本身保存块地址，不算文件数据容量！**
17. **Bitmap 位图**：本课课件 **`1 = free，0 = occupied`**，切勿记反！
18. **磁盘、RAID 与 I/O 易错**：**SSD 用 FCFS 即可**（无寻道时间），**原始链式分配**会让 SSTF/SCAN 全部失效；**RAID 0+1 vs 1+0** 判第二盘故障先画分组（**1+0** 每镜像对剩 1 盘即存活）；区分多路复用与异步 I/O 看通知的是 **“现在可读”** 还是 **“已经读完”**。
