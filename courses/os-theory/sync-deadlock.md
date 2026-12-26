# 进程同步互斥与死锁

来源：朋辈辅学专题二（Ch6–Ch7 讲义主脉络）+ 11-20 第二次课听记定位 + 正课课件（11/5 课堂提示期末 Semaphore 必考）与历年笔试大题。

::: tip 本专题回听定位（2026-11-20 第二次课 · 50:41）
`01:45` 临界区 · `08:47` 信号量与经典同步题 · `23:14` 死锁预防 · `32:38` 银行家算法 · `44:26` 死锁检测与恢复
:::

::: info 本专题核心清单
1. **Ch6 并发与临界区**：竞态条件本质（`count++` 三步非原子）、临界区四结构与**三要素（Mutual Exclusion / Progress / Bounded Waiting，不含无忙等）**、Peterson 算法三性质证明与硬件原子指令/自旋锁。
2. **Ch6 信号量与经典同步**：`P(S)/V(S)` 三类经典初值（互斥 1 / 同步 0 / 名额 N）、负值绝对值 = 等待进程数、**生产者-消费者（必防先 `mutex` 后 `empty` 死锁！）**、**读者-写者（写者饥饿）**、**哲学家进餐（三种破死锁法）**与 **DAG 前驱图例题**；**正课补充**：管程 Monitor 与就医/会议厅模型。
3. **Ch7 死锁基础与判环**：四个必要条件、资源分配图（RAG）判死锁三律（单实例充要、多实例看“局外人”）、四类处理策略及 **现实 OS 普遍采用忽略策略**。
4. **Ch7 预防、避免与恢复**：逐条打破四条件（按编号递增打破循环等待最实用）、安全状态与死锁包含关系、单实例 RAG 声明边算法与等待图（$O(N^2)$）、多实例**银行家算法**全步骤（$O(m \times n^2)$）与恢复三要素；**正课补充**：最少不死锁资源数公式 $n(k-1)+1$。
:::

## Ch6：竞态条件、临界区三要素与 Peterson / 硬件锁

> **一句话记住**：`count++` 拆成 `load → increment → store` 三步导致 **Race Condition**；任何合法临界区解法必须满足 **Mutual Exclusion、Progress、Bounded Waiting** 三条；**Peterson** 用 `flag + turn` 纯软件解双进程，**Spinlock（自旋锁）** 靠原子指令适用于**多核短临界区**。

### 1. 竞态条件（Race Condition）与临界区三要素
并发进程读写同一共享变量时，最终结果依赖指令交错顺序。例如 `x = 10`，两进程并发执行 `x++` 和 `x--` 无保护，结果可能是 **`9`、`10` 或 `11`**（23–24 第 35 题）。

访问共享数据的代码分为四区：**进入区（Entry）→ 临界区（Critical Section）→ 退出区（Exit）→ 剩余区（Remainder）**。合法解法必须同时满足三大性质：
1. **Mutual Exclusion（互斥性）**：临界区内至多 1 个进程执行。
2. **Progress（推进性/空闲让进）**：临界区空闲时，决定谁进入的行为不能无限推迟，且仅想进入的进程参与决策。
3. **Bounded Waiting（有界等待）**：等待进入的进程不能被无限插队，防止饥饿。

::: danger 高频陷阱（23–24 第 7 题 & 第 22 题）
1. **“无忙等（No Busy Waiting）”不是三要素之一！** Peterson 和自旋锁都忙等但完全合法。
2. **错误双 `flag` 辨析**：
   - 先 `while(flag[j]);` 再 `flag[i] = true;` → 两人可同时通过检查进入临界区，**违反 Mutual Exclusion**；
   - 先 `flag[i] = true;` 再 `while(flag[j]);`（无 `turn`） → 两人同时举旗互相干等，**死锁违反 Progress**。
:::

### 2. Peterson 算法与三要素证明（朋辈核心精讲）
```c
// 进程 Pi（对方为 j = 1 - i）
flag[i] = true;                // 声明我想进临界区
turn = j;                      // 主动谦让给对方先
while (flag[j] && turn == j);  // 仅当“对方想进 且 确实轮到对方”时忙等
/* ----- Critical Section ----- */
flag[i] = false;               // 退出时放下旗帜
```
- **满足 Mutual Exclusion**：`turn` 只能是 0 或 1（取决于谁后写入），不可能两人同时满足退出 `while` 条件。
- **满足 Progress**：若 $P_0$ 不想进，`flag[0] == false` 使 $P_1$ 立刻进入。
- **满足 Bounded Waiting**：$P_0$ 退出必置 `flag[0] = false`；即使立刻再次申请，也会先执行 `turn = 1` 让给 $P_1$，确保 $P_1$ 最多等 1 轮。

### 3. 硬件原子指令与自旋锁（Spinlock）
硬件提供不可打断的原子指令 **TestAndSet（TAS）**、**Swap**、**CompareAndSwap（CAS）**。基于原子指令的 `while (TestAndSet(&lock));` 称为 **Spinlock（自旋锁）**：
- **优点**：等待期间无需上下文切换；在**多处理器（Multiprocessor）+ 短临界区**下极高效（24–25 真题）。
- **缺点**：属于**忙等待（Busy Waiting）**，单核或长临界区下严重浪费 CPU。

## Ch6：信号量语义与四大经典同步大题

> **一句话记住**：信号量 `wait(S)/P(S)` 申请、`signal(S)/V(S)` 释放，**必须原子执行**；阻塞实现中当 $S < 0$ 时，**$|S|$ 等于等待队列中的阻塞进程数**；同时用资源信号量和互斥锁时，**永远先 `wait(资源)` 再 `wait(mutex)`！**

### 1. 信号量三类经典初值与计数公式（朋辈口诀）
- **互斥锁**：`mutex = 1`（同进程内成对 `wait` / `signal`）。
- **前驱同步**（A 完后 B 才开始）：`s = 0`（A 末尾 `signal(s)`，B 开头 `wait(s)`）。
- **名额/容量计数**（N 个可用槽位）：`counting = N`。
- **公式（24–25 第 17 题）**：初值 $S_0$，经 $W$ 次 `wait`、$V$ 次 `signal` 后 $S = S_0 - W + V$；若 $S < 0$，当前有 $|S|$ 个阻塞进程（与忙等待区分：阻塞式调用 `block()` 主动让出 CPU）。

### 2. 经典问题一：生产者-消费者（Bounded-Buffer）与死锁陷阱
容量为 $N$ 且**初始为空**的共享缓冲区，定义 3 个信号量（无论多少个生产者/消费者，缓冲区初值为空时只看容量 $N$；若初始已有 $k$ 项数据，则 `empty = N - k, full = k`）：`mutex = 1`，`empty = N`，`full = 0`。

```c
// Producer                              // Consumer
while (true) {                           while (true) {
    // produce item                          wait(full);    // 1. 先申请资源！
    wait(empty);   // 1. 先申请空槽！        wait(mutex);   // 2. 再申请互斥锁
    wait(mutex);   // 2. 再申请互斥锁        // remove item
    // add item                              signal(mutex);
    signal(mutex);                           signal(empty);
    signal(full);                            // consume item
}                                        }
```
> **朋辈必考追问：把 `wait(empty)` 和 `wait(mutex)` 交换顺序会怎样？**
> 缓冲区满时，生产者先拿到 `mutex` 锁住缓冲区，再执行 `wait(empty)` 发现无空位，于是**带着锁睡着了**；消费者想取数据释放空位，却被卡在 `wait(mutex)` 外面——互相死等，**立即死锁！**

### 3. 经典问题二：读者-写者（Readers-Writers）
规则：允许多个读者同时读；写者独占（与所有读者、其他写者互斥）。信号量：`mutex = 1`（保护 `readcount`），`wrt = 1`（写者锁），整型 `readcount = 0`。
- **写者**：`wait(wrt); /* write */ signal(wrt);`
- **读者**：
  - 进入：`wait(mutex); readcount++; if (readcount == 1) wait(wrt); signal(mutex);`（第 1 个读者锁住写者）；
  - 退出：`wait(mutex); readcount--; if (readcount == 0) signal(wrt); signal(mutex);`（最后 1 个读者放行写者）。
- **潜在缺陷**：这是**读者优先**方案——若读者源源不断进入使 `readcount` 永不归 0，**写者可能饥饿（Starvation）**。

### 4. 经典问题三：哲学家进餐（Dining Philosophers）
5 人 5 筷，信号量 `chopstick[5] = {1,1,1,1,1}`。若 5 人同时拿左筷再等右筷，**必然死锁**。三种破死锁经典方法：
1. **限制人数**：最多允许 4 位哲学家同时上桌；
2. **奇偶规则**：奇数号先左后右，偶数号先右后左（打破循环等待）；
3. **同时拿双筷**：仅当左右两筷都空闲时才一次性拿起（常借助管程实现）。

### 5. 朋辈综合例题：前驱图 DAG（S1–S6 八空）+ 正课补充（就医/管程）
- **朋辈例题（S1,S2→S4; S3→S5; S4,S5→S6）**：5 条边设 5 个初值 **`0`** 的信号量 `a,b,c,d,e`：
  - `S1: signal(a)`，`S2: signal(b)`，`S3: signal(c)`；
  - `S4: wait(a); wait(b); ...; signal(d)`；
  - `S5: wait(c); ...; signal(e)`；
  - `S6: wait(d); wait(e); ...`。（24–25 笔试大题二 `P1→P2→P3→P4` 同套路！）
- **正课补充 — 就医容量+互斥模型（22–23 大题二）**：20 候诊座 `seats=20`，取号机 `machine=1`，已取号 `patients=0`，医生叫号 `service=0`；病人必先 `wait(seats)` 再 `wait(machine)` 取号，叫号后 `signal(seats)`。
- **正课补充 — Monitor（管程）**：高级语言封装共享数据自带互斥；条件变量 `x.wait()` 释放管程锁并挂起，**`x.signal()` 若无人等待则什么也不做（无信号量式的计数累加！）**。

## Ch7：死锁四条件、资源分配图与处理策略

> **一句话记住**：同时满足 **互斥、占有并等待、不可抢占、循环等待** 才会死锁；RAG 中**无环必无死锁，单实例有环必死锁，多实例有环不一定死锁（看有没有能释放资源的“局外人”）**；现实主流 OS（Windows/Linux/UNIX）普遍采用**忽略策略**。

### 1. 四个必要条件与最少不死锁资源数
1. **Mutual Exclusion（互斥）**：资源一次只能被一个进程占用。
2. **Hold and Wait（持有并等待）**：持有至少一个资源的同时请求其他进程占有的资源。
3. **No Preemption（不可抢占）**：资源只能由持有者自愿释放。
4. **Circular Wait（循环等待）**：存在进程等待闭合环 $P_0 \to P_1 \to \dots \to P_n \to P_0$。

> **正课抽屉原理必考公式（11/22 课堂）**：$n$ 个进程各自最多需 $k_i$ 个同类资源，保证绝不死锁的最少资源总数为 $\sum_{i=1}^n (k_i - 1) + 1$（同需 $k$ 个即 **$n(k - 1) + 1$**）。

### 2. 资源分配图（RAG）判环三律
- 图中**无环** $\implies$ **一定无死锁**。
- 图中**有环**且每种资源均为**单实例** $\implies$ **一定有死锁（充要）**。
- 图中**有环**且存在**多实例** $\implies$ **不一定死锁**——只要环外有“局外人”进程持有该类资源另一实例并在完成后释放，就能打破僵局！

### 3. 四种处理策略与死锁预防（逐条破条件）

| 策略 | 核心做法 | 现实定位 / 优缺点 |
| :--- | :--- | :--- |
| **死锁预防（Prevention）** | 静态破坏 4 条件之一 | 绝对不死锁，但资源利用率低 |
| **死锁避免（Avoidance）** | 动态检查分配是否保安全（如银行家） | 需提前声明最大需求 `Max` |
| **检测与恢复（Detection & Recovery）** | 允许死锁后定期检测并终止/抢占恢复 | 数据库事务常用，常规 OS 开销高 |
| **忽略策略（Ignore / Ostrich）** | 假装死锁永不发生，交给应用/重启 | **Windows / Linux / FreeBSD UNIX 的真实选择（24–25 第 18 题！）** |

**预防四法对比（朋辈梳理）**：
- 破互斥：大多数硬件/锁天然互斥，通常无法破坏；
- 破持有并等待：一次性全量申请，或申请新资源前先释放旧资源（利用率低、易饥饿）；
- 破不可抢占：申请受阻时剥夺已持有资源（仅适用于 CPU 寄存器、内存等易保存恢复状态者，不适用于打印机）；
- **破循环等待（最实用）**：全局给所有资源编号，强制进程**严格按编号递增顺序申请**，绝不可能首尾成环。

## Ch7：安全状态、银行家算法与死锁恢复

> **一句话记住**：**Safe State 一定无死锁；Deadlock 是 Unsafe State 的真子集（不安全不等于已经死锁）**；银行家算法先查 `Request ≤ Need` 与 `Request ≤ Available`，再**试分配并运行安全性算法**，安全才批准，否则回滚等待。

```mermaid
flowchart TB
    S["系统全部状态"] --> Safe["Safe State 安全状态\n存在安全序列，绝不死锁"]
    S --> Unsafe["Unsafe State 不安全状态\n无法阻止后续请求引发死锁"]
    Unsafe --> DL["Deadlock 死锁\nUnsafe 的真子集"]
```

### 1. 单实例 vs 多实例避免与检测复杂度
- **单实例避免**：在 RAG 中加入虚线 **Claim Edge（声明边）**；申请时把声明边转为分配边，仅当不形成环才批准。单实例检测把资源节点消去得 **Wait-for Graph（等待图）**，判环复杂度 **$O(N^2)$**。
- **多实例避免 — 银行家算法（Banker's Algorithm）**（$n$ 进程，$m$ 类资源，复杂度 **$O(m \times n^2)$**）：
  - 四大数据结构：`Available[m]`、`Max[n][m]`、`Allocation[n][m]`、**`Need = Max - Allocation`**。
  - **安全性算法**：`Work = Available`，`Finish[0..n-1] = false`；循环找满足 `Finish[i]==false && Need[i] <= Work` 的 $P_i$，模拟运行释放 `Work += Allocation[i]` 并置 `Finish[i] = true`。全部为 `true` 则安全！
  - **资源请求算法**：① `Request_i <= Need_i`（否则报错越界）；② `Request_i <= Available`（否则等待）；③ 试分配（`Available -= Req`, `Alloc += Req`, `Need -= Req`）；④ 跑安全性算法，安全则生效，不安全则撤销恢复让 $P_i$ 等待。
- **多实例检测算法**：同安全性算法，只是把 `Need` 换成当前实际 `Request`，初始 `Allocation_i == 0` 标 `Finish=true`；结束时**所有 `Finish[i] == false` 的进程即已死锁**（复杂度 $O(m \times n^2)$）。

### 2. 银行家算法交互推演（教材经典 5 进程例）

资源总量 $A(10), B(5), C(7)$，`Available = (3, 3, 2)`：`P0: Alloc(0,1,0) Need(7,4,3)`、`P1: Alloc(2,0,0) Need(1,2,2)`、`P2: Alloc(3,0,2) Need(6,0,0)`、`P3: Alloc(2,1,1) Need(0,1,1)`、`P4: Alloc(0,0,2) Need(4,3,1)`。

<Walkthrough
  title="分步推演：银行家安全性算法（Work 向量滚雪球）"
  :steps="[
    '初始 Work = Available = (3, 3, 2)。对比 Need：P1(1,2,2) <= (3,3,2) 满足！选中 P1。',
    '释放 P1 Alloc(2,0,0) → Work = (5, 3, 2)。对比 Need：P3(0,1,1) <= (5,3,2) 满足！选中 P3。',
    '释放 P3 Alloc(2,1,1) → Work = (7, 4, 3)。此时 P4(4,3,1)、P2(6,0,0)、P0(7,4,3) 均满足，选 P4。',
    '释放 P4(0,0,2) 得 (7,4,5)，再选 P2(6,0,0) 释放 (3,0,2) 得 Work = (10, 4, 7)。',
    '最后选 P0(7,4,3) 释放 (0,1,0) 得 Work = (10, 5, 7)（正好等于总资源！）。安全序列之一：<P1, P3, P4, P2, P0>。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 146" role="img" aria-label="Banker safety algorithm Work vector trace">
      <text x="16" y="20" class="ttl">Work 向量演化（验算：最终 Work 必等于系统资源总量 (10,5,7)）</text>
      <g data-show="1-">
        <rect x="14" y="38" width="94" height="58" rx="6" class="box" data-hl="1"/>
        <text x="61" y="60" text-anchor="middle" class="mono small">初始 Work</text>
        <text x="61" y="80" text-anchor="middle" class="mono atxt">(3, 3, 2)</text>
      </g>
      <g data-show="2-">
        <text x="115" y="70" text-anchor="middle" class="mono small">→</text>
        <rect x="122" y="38" width="96" height="58" rx="6" class="hl" data-hl="2"/>
        <text x="170" y="60" text-anchor="middle" class="mono small">+P1(2,0,0)</text>
        <text x="170" y="80" text-anchor="middle" class="mono">(5, 3, 2)</text>
      </g>
      <g data-show="3-">
        <text x="225" y="70" text-anchor="middle" class="mono small">→</text>
        <rect x="232" y="38" width="96" height="58" rx="6" class="hl" data-hl="3"/>
        <text x="280" y="60" text-anchor="middle" class="mono small">+P3(2,1,1)</text>
        <text x="280" y="80" text-anchor="middle" class="mono">(7, 4, 3)</text>
      </g>
      <g data-show="4-">
        <text x="335" y="70" text-anchor="middle" class="mono small">→</text>
        <rect x="342" y="38" width="96" height="58" rx="6" class="wn" data-hl="4"/>
        <text x="390" y="60" text-anchor="middle" class="mono small">+P4,+P2</text>
        <text x="390" y="80" text-anchor="middle" class="mono">(10, 4, 7)</text>
      </g>
      <g data-show="5-">
        <text x="445" y="70" text-anchor="middle" class="mono small">→</text>
        <rect x="452" y="38" width="96" height="58" rx="6" class="node" data-hl="5"/>
        <text x="500" y="60" text-anchor="middle" class="mono small">+P0(0,1,0)</text>
        <text x="500" y="80" text-anchor="middle" class="mono atxt">(10, 5, 7)</text>
      </g>
      <text x="16" y="126" class="small">安全序列不唯一；只要存在任意一条完整序列即为 Safe State。</text>
    </svg>
  </div>
</Walkthrough>

### 3. 死锁恢复（Deadlock Recovery）
1. **终止进程（Process Termination）**：一次杀光所有死锁进程（快但浪费已算工作），或每次杀一个再重跑检测直到打破环（按优先级低、已跑时间短、占资源少等原则选目标）。
2. **资源抢占（Resource Preemption）三要素**：① **选 Victim（牺牲者）** 最小化代价；② **Rollback（回滚）** 到安全检查点或起点重启；③ **防 Starvation（饥饿）**——把进程**被回滚的次数计入成本因素**，防止同一进程反复当牺牲者！

<SectionPractice section="sync-deadlock" />
