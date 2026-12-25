# 考前逻辑与伪代码速记

专为 12 月 26 日上机考前 10 分钟快速过一遍设计。前半页覆盖**唯一非 Bonus 必考（调度算法全家族，含两小题）**，后半页覆盖 **Bonus（内存地址翻译全家族：Sv39 + Ch8 通用原型）**。

::: info 使用方式（不背死代码，只记 3 件事）
1. **读题 1 秒定模板**：先看下方速查表，按题干给的字段（`counter` / `quantum` / `remaining` / `VPN` / `limit`）立刻锁定对应模板。
2. **先默逻辑再填空**：每个模板都按「中文三步逻辑 → 10 行核心骨架 → 1 条防挂红线」排列，题面会给结构体和辅助函数，只需把逻辑填进去。
3. **写完先过文末 6 条自检**：确认无符号下溢、平局方向和移位位数后再提交 PTA。
:::

## 读题 1 秒定位模板

| 题干出现的关键字段 / 描述 | 立刻对应算法 | 核心操作 | 最高频丢分点 |
| :--- | :--- | :--- | :--- |
| `task[1..n-1]`、`priority`、`counter`、全 0 重置 | **Lab 2 计数调度** | `do_timer` 扣 `counter`；`schedule` 扫最大 `counter` | 忘先判 `counter == 0` 导致 `uint64_t` 下溢 |
| 固定 `quantum`、FIFO 队列（`q_push`/`q_pop`）、`remaining` | **Round Robin (RR)** | 扣 `remaining` 和 `counter`，未完回队尾 | 先判 `remaining == 0` 再判 `counter == 0`；同刻顺序 |
| 挑最短总时长（非抢占）或最短剩余时长（抢占） | **SJF / SRTF** | 扫就绪池找 `burst` 或 `remaining` 最小 | SRTF **严格小于 `<`** 才抢占（相等不抢占） |
| `priority` 比较（可能带 Aging 老化） | **Priority 调度** | 把 SJF/SRTF 的比较字段换成 `priority` | 看清题干是**数小优先**还是**数大优先** |
| 多条队列 `Q0..Qk`、不同时间片、用满降级 | **MLFQ 多级反馈队列** | 从 `lv = 0` 往下找首个非空队列；用满才 `level++` | 降级防越界 `level + 1 < MAX_LEVEL` |
| Sv39 三级页表、64 位 PTE、`0x1ff` / `0xfff` | **`walk_4k` / `create_mapping`** | `level = 2 → 0` 拆 9 位索引、查/写 8 字节 PTE | 读 PTE `(pte >> 10) << 12`，写 PTE `((pa >> 12) << 10) \| flags` |
| 单级页表 `pt[]`、段表 `limit/base`、动态重定位 | **Ch8 通用地址翻译** | 先校验有效位或严格越界 `< limit`，再拼接/相加 | 等于 `limit` 也算越界；有效位为 `i` 必报错 |

---

## 一、非 Bonus 必考：调度算法逻辑与伪代码

### 统一字段含义速记（看懂题干结构体）

```text
state     : 进程状态（TASK_RUNNING / TASK_READY / TASK_BLOCKED / TASK_TERMINATED）
pid       : 唯一进程号（平局判断 Tie-breaking 用）
counter   : 本次上 CPU 还能连续跑几拍（Lab 2 重置为 priority；RR/MLFQ 上场时设为 quantum）
remaining : 进程从头到尾总共还剩几拍（只减不重置，归 0 表示进程彻底结束）
burst     : 进程最初的总 CPU 需求时长（非抢占 SJF 比较用）
priority  : 静态优先级（Lab 2 / Priority 调度用）
level     : 当前所在队列层级（仅 MLFQ 使用）
```

### 外层总调度循环速览（看懂框架怎么调你的 10 行）

机考大概率已把外层搭成现成框架、只挖出里面的 10 行核心函数让你填。所有调度算法的外层驱动只有 3 种固定结构：

- **Lab 2 外层**：硬件时钟每拍触发 `do_timer()` → 归零时调 `schedule()` → `switch_to(next)`（线程是无限循环，无 `arrival`/`finish`）。
- **队列类外层（RR / MLFQ）**：每拍把 `arrival == now` 压入队尾（MLFQ 一律压 `Q0`）→ 调你的 `rr_on_tick()` / `mlfq_on_tick()` → 记录刚结束进程的 `finish = now`。
- **数组挑最值外层（FCFS / SJF / SRTF / Priority 共用）**：每拍把 `arrival == now` 置 `TASK_READY` → 调你的 `pick_next(cur, tasks, n)` → 切换 `state` 并扣减 `cur->remaining--`（归 0 记 `finish = now + 1` 并切 `idle`）。

```c
/* A. 队列类外层（RR / MLFQ 共用；MLFQ 仅多一行 level=0 并 q_push(0, &tasks[i])） */
for (uint64_t now = 0; finished < n; ++now) {
    for (int i = 0; i < n; ++i)
        if (tasks[i].state == TASK_NEW && tasks[i].arrival == now) {
            tasks[i].state = TASK_READY; q_push(&tasks[i]);
        }
    struct task_struct *prev = cur;
    cur = rr_on_tick(cur, quantum); // 或 mlfq_on_tick(cur)
    if (prev != idle && prev->state == TASK_TERMINATED && prev->finish == 0) {
        prev->finish = now; finished++;
    }
}

/* B. 数组挑最值外层（FCFS / SJF / SRTF / Priority 共用，只换中间的 pick_next） */
for (uint64_t now = 0; done < n; ++now) {
    for (int i = 0; i < n; ++i)
        if (raw[i].state == TASK_NEW && raw[i].arrival == now) raw[i].state = TASK_READY;
    struct task_struct *next = pick_next(cur, tasks, n); // 换 pick_fcfs/pick_sjf/pick_srtf/pick_priority
    if (cur != next) {
        if (cur != idle && cur->state == TASK_RUNNING) cur->state = TASK_READY;
        if (next != idle) next->state = TASK_RUNNING;
        cur = next;
    }
    if (cur != idle && --cur->remaining == 0) {
        cur->state = TASK_TERMINATED; cur->finish = now + 1; cur = idle; done++;
    }
}
```

> **考场拿到框架先核 3 件事**：① `remaining--` / `counter--` 是框架扣了还是归你扣；② `arrival == now` 是在调你函数之前还是之后入队；③ 队空时期待返回 `idle` 还是 `NULL`。

---

### 模板 1：Lab 2 计数调度（`do_timer` + `schedule`）

**中文三步逻辑**：
1. **`do_timer()`**：当前是 `idle`、非运行态或 `counter == 0` → 直接调 `schedule()` 返回；否则 `counter--`，减完归 0 再调 `schedule()`。
2. **`schedule()` 找最大者**：初值 `next = idle`（`idle->counter == 0`），从 `i = 1` 到 `nr_tasks - 1` 跳过 `TASK_BLOCKED`，找 `counter > next->counter` 的最大者。
3. **全 0 重置再扫一遍 + 统一交接**：若 `next == idle`，重置所有普通线程 `counter = priority` 再扫一遍；最后统一 `switch_to(next)`（全阻塞时 `next` 仍是 `idle`）。

```c
void do_timer(void) {
    if (current == idle || current->state != TASK_RUNNING || current->counter == 0) {
        schedule();
        return;
    }
    current->counter--;
    if (current->counter == 0) schedule();
}

void schedule(void) {
    struct task_struct *next = idle;
    for (int i = 1; i < nr_tasks; ++i)
        if (task[i]->state != TASK_BLOCKED && task[i]->counter > next->counter)
            next = task[i];

    if (next == idle) {
        for (int i = 1; i < nr_tasks; ++i) task[i]->counter = task[i]->priority;
        for (int i = 1; i < nr_tasks; ++i)
            if (task[i]->state != TASK_BLOCKED && task[i]->counter > next->counter)
                next = task[i];
    }
    switch_to(next);
}
```

> **防挂红线**：① `do_timer()` 必须先判 `counter == 0` 再自减；② 状态写 `!= TASK_BLOCKED`（含 `TASK_RUNNING` 和 `TASK_READY`）；③ 没找到只重置并再扫一遍，不递归，防全阻塞栈溢出。

---

### 模板 2：Round Robin（RR，时间片轮转）

#### A. 内核按拍回调版（最贴合 PTA 10 行框架填空）

**中文三步逻辑**：
1. 若当前有普通进程在跑，保护性扣减 `remaining` 与 `counter`。
2. **三选一分流**：`remaining == 0` 置 `TASK_TERMINATED`（不回队）；`else if (counter == 0)` 置 `TASK_READY` 回队尾；`else` 直接 `return cur` 继续跑。
3. 走到下面一定需要换新人：队空返回 `idle`，非空 `q_pop()` 弹队首、置 `TASK_RUNNING` 并重设 `next->counter = quantum`。

```c
struct task_struct *rr_on_tick(struct task_struct *cur, uint64_t quantum) {
    if (cur != NULL && cur != idle) {
        if (cur->remaining > 0) cur->remaining--;
        if (cur->counter > 0) cur->counter--;
        if (cur->remaining == 0) cur->state = TASK_TERMINATED;
        else if (cur->counter == 0) { cur->state = TASK_READY; q_push(cur); }
        else return cur;
    }
    if (q_empty()) return idle;
    struct task_struct *next = q_pop();
    next->state = TASK_RUNNING;
    next->counter = quantum;
    return next;
}
```

**同刻入队顺序（Tie-breaking Rule）两行速记**：
- **新到先入队**：`① 把 t=now 新到达入队 → ② 把刚耗尽的 cur 回队尾 → ③ 需换人时弹队首`。
- **旧者先回队**：`① 把刚耗尽的 cur 回队尾 → ② 把 t=now 新到达入队 → ③ 需换人时弹队首`。
- **铁律**：时间片**中途**（`arrival < now`）到达的进程早在之前就已入队，无论哪种规则都排在退回的 `cur` 前面。

#### B. 离线输入表模拟版（若题目直接给 `arrival[]` / `burst[]` 数组）

**变量速查**：`pending`（下一个尚未到达的进程下标，初值 `0`）、`ready[]` + `head`/`tail`（环形队列数组与队首/队尾游标，`head == tail` 为空、`CAP` 为队列容量）、`now`（当前仿真时刻）、`rem[]`（各进程剩余运行时间，初值等于 `burst[]`）、`run`（本次实际运行步长）、`new_first`（`true` 新到先入队 / `false` 旧者先回队）、`finish[]`（输出各进程完成时刻）。

```c
// 循环条件：还有未到达的进程(pending < n) 或 就绪队列非空(head < tail)
while (pending < n || head < tail) {
    if (head == tail && now < arrival[pending]) now = arrival[pending]; // 队空快进到下个待到达时刻
    while (pending < n && arrival[pending] <= now) ready[tail++ % CAP] = pending++; // 到点进程入队
    int pid = ready[head++ % CAP];                                      // 弹队首运行
    int run = rem[pid] < quantum ? rem[pid] : quantum;                  // 提前完成只推进实际步长
    now += run; rem[pid] -= run;
    while (pending < n && (arrival[pending] < now || (new_first && arrival[pending] == now)))
        ready[tail++ % CAP] = pending++;                                // 中途到达恒先入队；同刻看 new_first
    if (rem[pid] > 0) ready[tail++ % CAP] = pid;                        // 未完回队尾
    else finish[pid] = now;                                             // 跑完登记完成时刻
}
```

> **防挂红线**：① 最后一拍 `remaining` 和 `counter` 同时归 0 时，先判 `remaining == 0` 结束，不能误回队；② 离线版 `now += min(rem, quantum)`，不能固定 `now += quantum`。

---

### 模板 3：非抢占 SJF vs 抢占式 SRTF（Ch5 5.14–5.15 两小题原型）

**一句话区分**：两者只有开头那一行不同——非抢占 SJF 看到未完成的 `cur` 就**直接 `return cur`**；抢占式 SRTF 把未完成的 `cur` 当成**初始 `best`**，遍历就绪池只要遇到 `remaining` **严格更小（`<`）** 就抢占换人。

```c
// 非抢占 SJF：cur 没跑完绝不打断；cur 跑完后从 TASK_READY 里选 burst 最小者
struct task_struct *pick_sjf(struct task_struct *cur, struct task_struct *tasks[], int n) {
    if (cur != NULL && cur != idle && cur->state == TASK_RUNNING && cur->remaining > 0)
        return cur;
    struct task_struct *best = NULL;
    for (int i = 0; i < n; ++i)
        if (tasks[i]->state == TASK_READY && (best == NULL || tasks[i]->burst < best->burst))
            best = tasks[i];
    return best != NULL ? best : idle;
}

// 抢占式 SRTF：以未完成的 cur 为初始 best，仅候选 remaining 严格小于 best->remaining 才抢占
struct task_struct *pick_srtf(struct task_struct *cur, struct task_struct *tasks[], int n) {
    struct task_struct *best =
        (cur != NULL && cur != idle && cur->state == TASK_RUNNING && cur->remaining > 0)
            ? cur : NULL;
    for (int i = 0; i < n; ++i)
        if (tasks[i]->state == TASK_READY && (best == NULL || tasks[i]->remaining < best->remaining))
            best = tasks[i];
    return best != NULL ? best : idle;
}
```

> **防挂红线**：SRTF 比较的是当前剩余时间 `remaining`（不是初始 `burst`），且用严格小于 `<`（相等时不抢占正在运行的 `cur`）。

---

### 模板 4：Priority（优先级调度）与 FCFS

- **FCFS（先来先服务）**：把模板 2 的 `quantum` 看成无穷大（或者直接用 FIFO 队列，`cur` 未跑完继续跑，跑完后 `q_pop()` 取下一个）。
- **Priority（非抢占 / 抢占）**：直接把模板 3 的比较条件换成 `priority`：
  - 理论教材约定 **数小优先**：`tasks[i]->priority < best->priority`；
  - Lab 2 风格约定 **数大优先**：`tasks[i]->priority > best->priority`。
- **Aging（老化防饥饿）**：每隔固定拍数，遍历处于 `TASK_READY` 等待中的进程，将其优先级向高优方向调 1 档（注意不超过最高上限/不低于 0）。

---

### 模板 5：MLFQ（多级反馈队列）

**中文三步逻辑**：
1. **降级规则**：只有把当前层级的时间片用满（`cur->counter == 0`）且进程还没跑完（`cur->remaining > 0`），才执行 `if (cur->level + 1 < MAX_LEVEL) cur->level++;` 再放回对应队列；提前结束或 I/O 阻塞**不降级**。
2. **选人规则**：从 `lv = 0`（最高优先级）到 `MAX_LEVEL - 1` 顺序扫描，遇到第一个非空队列立刻 `q_pop(lv)`。
3. **重配时间片**：给新选中的进程设置该层级对应的时间片 `next->counter = quantum[lv]`。

```c
if (cur != NULL && cur != idle && cur->counter == 0 && cur->remaining > 0) {
    if (cur->level + 1 < MAX_LEVEL) cur->level++;
    cur->state = TASK_READY;
    q_push(cur->level, cur);
}
for (int lv = 0; lv < MAX_LEVEL; ++lv) {
    if (!q_empty(lv)) {
        struct task_struct *next = q_pop(lv);
        next->state = TASK_RUNNING;
        next->counter = quantum[lv];
        return next;
    }
}
return idle;
```

### 调度验算 3 条公式（手算样例用）

$$\text{Turnaround} = T_{\text{completion}} - T_{\text{arrival}},\quad \text{Waiting} = \text{Turnaround} - T_{\text{burst}},\quad \overline{\text{Turnaround}} - \overline{\text{Waiting}} \equiv \overline{\text{Burst}}$$

---

## 二、Bonus 题：内存地址翻译逻辑与伪代码

### 模板 6：RISC-V Sv39 查页表（真实内核指针版 + 稀疏数组版）

**必背 4 条位运算公式**：
- 拆下标：`vpn[0] = (va >> 12) & 0x1ff`、`vpn[1] = (va >> 21) & 0x1ff`、`vpn[2] = (va >> 30) & 0x1ff`
- 算格子地址（仅稀疏数组需要；指针版直接 `cur_table[idx]`）：`addr = table + 8 * vpn`
- 从 PTE 解出下级页表或目标物理页基址：`next_ppn = pte >> 10; next_pa = next_ppn << 12`
- 末级拼回低 12 位页内偏移：`pa = target_pa_base | (va & 0xfff)`

**必检失败条件（命中任意一条立刻 `return false`）**：
1. 有效位 `V == 0`：`(pte & PTE_V) == 0`（稀疏数组查不到表项同样失败）；
2. 非法保留权限 `W == 1 && R == 0`：`((pte & PTE_W) != 0) && ((pte & PTE_R) == 0)`；
3. 高 10 位保留位非零：`(pte >> 54) != 0`；
4. 叶子身份与层级不匹配：`is_leaf = ((pte & PTE_R) != 0) || ((pte & PTE_X) != 0)`，4 KiB 映射下 `level > 0` 必须 `!is_leaf`、`level == 0` 必须 `is_leaf`。

```c
/* 真实内核指针版（多中间变量清晰版；若题面未定义 PA2VA_OFFSET 则去掉 + PA2VA_OFFSET） */
bool translate_va_to_pa(uint64_t *root_pgtbl, uint64_t va, uint64_t *pa_out) {
    uint64_t vpn[3] = {(va >> 12) & 0x1ff, (va >> 21) & 0x1ff, (va >> 30) & 0x1ff};
    uint64_t offset = va & 0xfff;
    uint64_t *cur_table = root_pgtbl;
    for (int level = 2; level >= 0; level--) {
        uint64_t pte = cur_table[vpn[level]];
        bool valid    = (pte & PTE_V) != 0;
        bool bad_rw   = ((pte & PTE_W) != 0) && ((pte & PTE_R) == 0);
        bool bad_high = (pte >> 54) != 0;
        if (!valid || bad_rw || bad_high) return false;

        bool is_leaf = ((pte & PTE_R) != 0) || ((pte & PTE_X) != 0);
        if (level > 0) {
            if (is_leaf) return false;
            uint64_t next_pa = (pte >> 10) << 12;
            cur_table = (uint64_t *)(next_pa + PA2VA_OFFSET);
        } else {
            if (!is_leaf) return false;
            uint64_t target_pa_base = (pte >> 10) << 12;
            *pa_out = target_pa_base | offset;
            return true;
        }
    }
    return false;
}
```

> **防挂红线**：读 PTE 是 `(pte >> 10) << 12`（不是 `pte & ~0xfff` 也不是 `pte << 2`）；只查不改，遇空表项直接返回 `false`，绝不分配页；是否加 `PA2VA_OFFSET` 以题面顶部有无该宏为准。

---

### 模板 7：Lab 3 建立三级映射（`create_mapping`，多中间变量版）

**2 条 `PA2VA_OFFSET` 铁律**（仅题面给出 `PA2VA_OFFSET` 时需要；无该宏时不加减）：
- `kalloc()` 返回内核虚拟地址 → **写进 PTE 前要减 `PA2VA_OFFSET`**；
- 从 PTE 解出物理基址 → **用 C 指针 `cur_table[idx]` 访问前要加 `PA2VA_OFFSET`**。

```c
void create_mapping(uint64_t *root_pgtbl, uint64_t va, uint64_t pa,
                    uint64_t sz, uint64_t perm) {
    uint64_t end_va = va + sz;
    for (; va < end_va; va += PGSIZE, pa += PGSIZE) {
        uint64_t vpn[3] = {(va >> 12) & 0x1ff, (va >> 21) & 0x1ff, (va >> 30) & 0x1ff};
        uint64_t *cur_table = root_pgtbl;
        for (int level = 2; level > 0; level--) {
            uint64_t idx = vpn[level];
            uint64_t pte = cur_table[idx];
            if ((pte & PTE_V) == 0) {
                uint64_t new_page_va = (uint64_t)kalloc();
                uint64_t new_page_pa = new_page_va - PA2VA_OFFSET;
                uint64_t new_ppn     = new_page_pa >> 12;
                pte = (new_ppn << 10) | PTE_V;
                cur_table[idx] = pte;
            }
            uint64_t next_pa = (pte >> 10) << 12;
            cur_table = (uint64_t *)(next_pa + PA2VA_OFFSET);
        }
        uint64_t target_ppn = pa >> 12;
        cur_table[vpn[0]] = (target_ppn << 10) | perm;
    }
}
```

---

### 模板 8：Ch8 课件通用地址翻译三小件（防 Bonus 不限 Sv39）

```c
/* 1. 动态重定位（Ch8 8.19 / 8.23）：la 逻辑地址，base 物理基址，limit 合法长度上限，*pa 输出物理地址 */
bool translate_reloc(uint32_t la, uint32_t base, uint32_t limit, uint32_t *pa) {
    if (la >= limit) return false; // 必须严格小于 limit，等于也越界
    *pa = base + la;
    return true;
}

/* 2. 单级分页 + 有效位（Ch8 8.31 / 8.38）：offset_bits 页内偏移位数 n（页大小 2^n），pt[0..pt_len-1] 单级页表 */
bool translate_page(uint32_t la, uint32_t offset_bits,
                    const struct pte pt[], size_t pt_len, uint32_t *pa) {
    uint32_t p = la >> offset_bits;                     // 高位为页号 p
    uint32_t d = la & ((1u << offset_bits) - 1u);       // 低 offset_bits 位为页内偏移 d（1u 为无符号 1）
    if (p >= pt_len || !pt[p].valid) return false;      // 页号越界或有效位无效均报错
    *pa = (pt[p].frame << offset_bits) | d;             // 物理帧号左移后拼回页内偏移
    return true;
}

/* 3. 分段地址翻译（Ch8 8.56–8.59）：seg 段号，offset 段内偏移，st[0..stlr-1] 段表数组（stlr 为段表总项数） */
bool translate_seg(uint32_t seg, uint32_t offset,
                   const struct seg_desc st[], size_t stlr, uint32_t *pa) {
    if (seg >= stlr || offset >= st[seg].limit) return false; // 段号或段内偏移越界均报错
    *pa = st[seg].base + offset;
    return true;
}
```

**通用多级页表位宽现场推导**：
- 页内偏移位数 $= \log_2(\text{PGSIZE})$；单页表项数 $= \text{PGSIZE} / \text{PTE\_SIZE}$；每级索引位数 $= \log_2(\text{单页表项数})$。
- 若像 Pentium（Ch8 8.64）支持大页（如 4 KB 拆 `10/10/12` vs 4 MB 拆 `10/22`）：读完页目录项后先看页大小标志位，若是大页则跳过下一级，直接把剩余低位全部作为偏移拼接。

---

## 三、提交 PTA 前 30 秒必查 6 条

1. **无符号下溢**：对 `uint64_t`（如 `counter` / `remaining`）做 `--` 之前，有没有先判 `> 0` 或 `== 0`？
2. **平局与比较方向**：是 `<` 还是 `<=`、是 `>` 还是 `>=`、优先级是数小优先还是数大优先？
3. **提前完成 vs 时间片耗尽**：`remaining == 0` 是否写在 `counter == 0` 前面？
4. **队空与全阻塞兜底**：无可运行进程时是否安全切回 `idle`（或返回 `NULL`），没有空队列 `pop` 或无限递归？
5. **移位位数与越界符号**：Sv39 解 PTE 是 `(pte >> 10) << 12` 吗？界限检查是严格 `< limit`（即 `>= limit` 报错）吗？
6. **偏移宏开关**：纯物理模拟题里有没有手滑多加 `PA2VA_OFFSET`？内核线性映射题里有没有漏加/漏减？
