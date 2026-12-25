# 考前逻辑与伪代码速记

考前 3 分钟专用。全文只保留 **4 个核心函数**（调度：Lab 2、Round Robin；内存：Sv39 查页表、Sv39 建页表），每个都按 **「主干逻辑 → 必查边界条件 → 唯一标准实现」** 排列。

---

## 一、Lab 2 优先级计数调度（`do_timer` + `schedule`）

### 主干逻辑
1. **`do_timer()`**：每拍把当前运行线程的 `counter` 减 1；减到 0 时调用 `schedule()` 换人。
2. **`schedule()`**：从普通线程里找 `counter` 最大的那个并 `switch_to(next)`；如果所有可运行线程的 `counter` 都归 0 了，把大家的 `counter` 重置为各自的 `priority`，再找一次最大者并切换。

### 逻辑之外必须判定的边界条件
- **`current == idle` 或 `current->state != TASK_RUNNING`**：直接调 `schedule()` 返回，**不减 `counter`**。
- **`current->counter == 0`**：必须先判再减，直接调 `schedule()` 返回，防止 `uint64_t` **无符号下溢**变成 $2^{64}-1$。
- **跳过 `task[0]`（`idle`）**：扫描普通线程从 `i = 1` 开始（若变种题无 `idle` 哨兵则从 `0` 开始）。
- **状态过滤**：跳过 `TASK_BLOCKED`（四态题目还要跳过 `TASK_TERMINATED`），注意 `TASK_RUNNING` 且 `counter > 0` 的线程仍可被再次选中。
- **平局方向**：正序扫描用 `>` 选小 PID；若题干要求选大 PID 用 `>=`，必须额外加 `counter > 0` 防 0 覆盖 `idle`。
- **全阻塞防死循环**：全 0 重置后**只再扫一遍，绝不递归调 `schedule()`**；仍无候选时 `next` 保持 `idle`，安全执行 `switch_to(idle)`。

### 最标准实现

```c
void do_timer(void) {
    if (current == idle || current->state != TASK_RUNNING || current->counter == 0) {
        schedule();
        return;
    }
    current->counter--;
    if (current->counter == 0) {
        schedule();
    }
}

void schedule(void) {
    struct task_struct *next = idle;
    for (int i = 1; i < nr_tasks; ++i) {
        if (task[i]->state != TASK_BLOCKED && task[i]->counter > next->counter)
            next = task[i];
    }
    if (next == idle) {
        for (int i = 1; i < nr_tasks; ++i)
            task[i]->counter = task[i]->priority;
        for (int i = 1; i < nr_tasks; ++i) {
            if (task[i]->state != TASK_BLOCKED && task[i]->counter > next->counter)
                next = task[i];
        }
    }
    switch_to(next);
}
```

---

## 二、Round Robin 时间片轮转（`rr_on_tick`）

### 主干逻辑
1. 结算当前正在运行的进程 `cur`：总剩余时间 `remaining` 和本次时间片余额 `counter` 各减 1。
2. 三选一分流：做完（`remaining == 0`）则结束离场；未做完但时间片耗尽（`counter == 0`）则退回就绪队列尾；两者都没归 0 则继续跑 `cur`。
3. 需要换人时，从就绪队列队首弹出下一个进程 `next`，设为运行态并赋完整时间片 `quantum` 返回。

### 逻辑之外必须判定的边界条件
- **空闲冷启动（`cur == NULL || cur == idle`）**：跳过扣减步骤，直接去就绪队列取新人上场。
- **防无符号下溢**：对 `remaining` 和 `counter` 自减前先判 `> 0`。
- **`remaining == 0` 必须写在 `counter == 0` 前面**：最后一拍两者同时归 0 时，进程已经彻底结束，**绝不能再压回队尾**。
- **队列为空兜底**：`if (q_empty()) return idle;`（若题目用 `NULL` 表示空闲则返回 `NULL`），绝不能对空队列 `q_pop()`。
- **上场初始化**：从队列弹出的 `next` 必须设 `next->state = TASK_RUNNING` 和 `next->counter = quantum`。
- **同刻入队顺序**：仅影响「旧进程刚耗尽时间片」与「新进程同刻到达」冲突的那一拍（新到先入队 vs 旧者先回队）；时间片**中途**到达的新进程早在之前就已入队，永远排在退回的旧进程前面。

### 最标准实现

```c
struct task_struct *rr_on_tick(struct task_struct *cur, uint64_t quantum) {
    if (cur != NULL && cur != idle) {
        if (cur->remaining > 0) cur->remaining--;
        if (cur->counter > 0) cur->counter--;
        if (cur->remaining == 0) {
            cur->state = TASK_TERMINATED;
        } else if (cur->counter == 0) {
            cur->state = TASK_READY;
            q_push(cur);
        } else {
            return cur;
        }
    }
    if (q_empty()) return idle;
    struct task_struct *next = q_pop();
    next->state = TASK_RUNNING;
    next->counter = quantum;
    return next;
}
```

---

## 三、Sv39 查页表：虚拟地址翻译（`translate_va_to_pa`）

### 主干逻辑
1. 把虚拟地址 `va` 拆成三级下标 `vpn[2]`（右移 30）、`vpn[1]`（右移 21）、`vpn[0]`（右移 12，均 `& 0x1ff`）和低 12 位偏移 `offset = va & 0xfff`。
2. 从根页表 `root_pgtbl` 出发，按 `level = 2 → 1 → 0` 依次读取本级表项 `pte = cur_table[vpn[level]]`。
3. 校验 `pte` 合法后，解出物理页基址 `(pte >> 10) << 12`：中间级跳到下一张页表继续查，末级拼回 `| offset` 即为最终物理地址。

### 逻辑之外必须判定的边界条件
- **有效位 `V`（`0x1`）**：`(pte & PTE_V) == 0` 表示未映射，直接返回 `false`（**只查不改**，绝不分配新页）。
- **非法保留权限（只写不可读）**：`W == 1 && R == 0`（`((pte & PTE_W) != 0) && ((pte & PTE_R) == 0)`）直接返回 `false`。
- **高 10 位保留位**：bit 63..54 必须全 0，`(pte >> 54) != 0` 直接返回 `false`。
- **叶子与层级匹配（4 KiB 三级映射）**：`is_leaf = ((pte & PTE_R) != 0) || ((pte & PTE_X) != 0)`；
  - `level = 2, 1`（中间级）**不能是叶子**（`if (is_leaf) return false;`）；
  - `level = 0`（末级）**必须是叶子**（`if (!is_leaf) return false;`）。
- **移位清零**：解出物理页基址必须是 `(pte >> 10) << 12`（先右移 10 丢掉标志位，再左移 12 补零），不能写成 `pte << 2` 或 `pte & ~0xfff`。
- **是否加 `PA2VA_OFFSET`**：看题面代码框顶部是否定义了 `PA2VA_OFFSET`——有定义就在中间级转指针时 `+ PA2VA_OFFSET`，无定义则不加。

### 最标准实现

```c
bool translate_va_to_pa(uint64_t *root_pgtbl, uint64_t va, uint64_t *pa_out) {
    uint64_t vpn[3];
    vpn[0] = (va >> 12) & 0x1ff;
    vpn[1] = (va >> 21) & 0x1ff;
    vpn[2] = (va >> 30) & 0x1ff;
    uint64_t offset = va & 0xfff;

    uint64_t *cur_table = root_pgtbl;
    for (int level = 2; level >= 0; level--) {
        uint64_t idx = vpn[level];
        uint64_t pte = cur_table[idx];

        bool valid    = (pte & PTE_V) != 0;
        bool bad_rw   = ((pte & PTE_W) != 0) && ((pte & PTE_R) == 0);
        bool bad_high = (pte >> 54) != 0;
        if (!valid || bad_rw || bad_high) {
            return false;
        }

        bool is_leaf = ((pte & PTE_R) != 0) || ((pte & PTE_X) != 0);
        if (level > 0) {
            if (is_leaf) return false;
            uint64_t next_ppn = pte >> 10;
            uint64_t next_pa  = next_ppn << 12;
            uint64_t next_va  = next_pa + PA2VA_OFFSET;
            cur_table = (uint64_t *)next_va;
        } else {
            if (!is_leaf) return false;
            uint64_t target_ppn     = pte >> 10;
            uint64_t target_pa_base = target_ppn << 12;
            *pa_out = target_pa_base | offset;
            return true;
        }
    }
    return false;
}
```

---

## 四、Sv39 建页表：建立三级映射（`create_mapping`）

### 主干逻辑
1. 按页大小 `PGSIZE`（`0x1000`）步进，逐页把 `[va, va + sz)` 映射到 `[pa, pa + sz)`。
2. 对每一页拆出 `vpn[2..0]`，从根表走到第 1 级：遇到无效目录项就调 `kalloc()` 分配一页新页表并写入目录项，然后跳到下一级页表。
3. 到达第 0 级时，把目标物理地址 `pa` 编码并按位或上权限 `perm` 写进 `cur_table[vpn[0]]`。

### 逻辑之外必须判定的边界条件
- **中间级缺页才分配，已有则直接复用**：先判断 `(pte & PTE_V) == 0` 才调用 `kalloc()`，避免多页同属一个中间表时反复覆盖导致已有映射丢失。
- **中间级目录项只置 `PTE_V`**：`R / W / X` 必须全为 0，否则硬件会误认为大页叶子。
- **移位编码**：写 PTE 必须是 `((pa >> 12) << 10) | flags`，先右移 12 清掉低位偏移再左移 10，不能写成 `(pa >> 2) | flags`。
- **`PA2VA_OFFSET` 双向转换**（仅题面给出 `PA2VA_OFFSET` 时需要）：
  - `kalloc()` 返回内核虚址 → 写进 PTE 前先 **`- PA2VA_OFFSET`** 转物理地址；
  - 从 PTE 解出下一级物理基址 → 赋给 `cur_table` 指针前先 **`+ PA2VA_OFFSET`** 转回内核虚址；
  - 末级参数 `pa` 本身已经是物理地址，**直接编码，不要减 `PA2VA_OFFSET`**。

### 最标准实现

```c
void create_mapping(uint64_t *root_pgtbl, uint64_t va, uint64_t pa,
                    uint64_t sz, uint64_t perm) {
    uint64_t end_va = va + sz;
    for (; va < end_va; va += PGSIZE, pa += PGSIZE) {
        uint64_t vpn[3];
        vpn[0] = (va >> 12) & 0x1ff;
        vpn[1] = (va >> 21) & 0x1ff;
        vpn[2] = (va >> 30) & 0x1ff;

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
            uint64_t next_ppn = pte >> 10;
            uint64_t next_pa  = next_ppn << 12;
            uint64_t next_va  = next_pa + PA2VA_OFFSET;
            cur_table = (uint64_t *)next_va;
        }

        uint64_t target_ppn = pa >> 12;
        cur_table[vpn[0]] = (target_ppn << 10) | perm;
    }
}
```
