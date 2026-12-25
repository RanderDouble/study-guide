# 考前逻辑与伪代码速记

考前 3 分钟专用。全文只保留 **4 个核心函数**（调度：Lab 2、Round Robin；内存：Sv39 查页表、Sv39 建页表），每个均按 **主干逻辑 → 边界条件 → 标准实现** 排列。

---

## 一、Lab 2 优先级计数调度（`do_timer` + `schedule`）

### 主干逻辑

```mermaid
flowchart TD
    T1["时钟每拍触发 do_timer"] --> T2["当前运行线程剩余时间片减 1"]
    T2 -- "未归零" --> T3["继续运行，函数返回"]
    T2 -- "减完归零" --> S1["进入 schedule：扫描全部普通线程，找剩余时间片最大者"]
    S1 -- "找到非零最大者" --> S4["switch_to 切换到该线程"]
    S1 -- "可运行线程全为 0" --> S2["把所有普通线程的时间片重置为各自的优先级"]
    S2 --> S3["再扫描一遍找最大者（若仍无则保持 idle）"]
    S3 --> S4
```

### 边界条件

- **当前 CPU 空转或线程已不在运行态**：此时没有正在消耗时间片的普通线程，不能执行自减，应直接触发调度并返回（判定：`current == idle || current->state != TASK_RUNNING`）。
- **进入时钟中断时剩余时间片本来就是 0**：若直接自减，无符号整数会下溢成极大正数长期霸占 CPU，必须先判 0 直接调度返回再自减（判定：`current->counter == 0`）。
- **空闲兜底线程不能参与普通竞争**：数组中 0 号位置存放的是空闲线程，扫描普通线程时要跳过它，从第 1 个普通线程开始（判定：`for (int i = 1; i < nr_tasks; ++i)`；若变种题无空闲哨兵则从 `0` 开始）。
- **阻塞线程不可被选中，但当前仍在运行的线程可以继续连跑**：过滤状态时只跳过不可运行状态，不要把正在运行的线程误当成不可选（判定：`task[i]->state != TASK_BLOCKED`；四态题目还要跳过 `TASK_TERMINATED`）。
- **多个线程剩余时间片一样大（平局取舍）**：正序扫描时用严格大于会保留编号较小者；若题干要求选编号较大者改用大于等于，必须额外要求候选时间片大于 0，避免 0 盖掉空闲线程（判定：`task[i]->counter > next->counter`，选大编号时用 `counter > 0 && counter >= next->counter`）。
- **全部普通线程都阻塞时的防栈溢出**：全 0 重置后再扫一遍依然找不到可运行线程，此时绝不能递归重新调用调度函数，直接把结果保持为空闲线程交出去即可（判定：只重扫一轮，统一执行 `switch_to(next)`）。

### 标准实现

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

```mermaid
flowchart TD
    R1["时钟每拍进入 rr_on_tick"] --> R2["结算当前进程：总剩余时间与本次时间片各减 1"]
    R2 -- "总剩余时间归零" --> R3["标为已结束（不回队列）"]
    R2 -- "未结束但时间片归零" --> R4["标为就绪并压回队列尾"]
    R2 -- "两者均未归零" --> R5["直接返回当前进程继续跑"]
    R3 --> R6["从就绪队列弹出队首，设为运行态并赋满时间片返回"]
    R4 --> R6
```

### 边界条件

- **上一拍 CPU 处于空闲状态（冷启动）**：没有正在执行的普通进程需要结算扣减，直接跳过结算步骤去就绪队列取新进程上场（判定：`cur != NULL && cur != idle`）。
- **扣减前防止无符号数下溢**：总剩余时间和本次时间片都可能是无符号整数，先确认大于 0 再执行减 1（判定：`if (cur->remaining > 0) cur->remaining--;` 与 `if (cur->counter > 0) cur->counter--;`）。
- **最后一拍刚好做完，同时本次时间片也恰好耗尽**：进程已经彻底结束了，绝不能再把它放回就绪队列；必须先判断是否做完，再判断是否用完时间片（判定：先写 `if (cur->remaining == 0)`，再写 `else if (cur->counter == 0)`）。
- **就绪队列里没有任何等待进程**：此时不能执行出队操作，应安全返回空闲状态（判定：`if (q_empty()) return idle;`；若题目用空指针表示空闲则返回 `NULL`）。
- **新进程刚出队上 CPU 时的状态重置**：切到新进程时必须把它改成运行态并装满一个新的完整时间片，不能沿用上次剩下的值（判定：`next->state = TASK_RUNNING; next->counter = quantum;`）。
- **同刻到达与时间片耗尽同时发生**：只有旧进程用满时间片且未结束的这一拍才受规则影响（新到先入队 vs 旧者先回队）；在时间片中途到达的进程早就已经入队了，无论哪种规则都排在退回的旧进程前面。

### 标准实现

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

```mermaid
flowchart TD
    V1["拆虚拟地址：切出 3 级下标（右移 30/21/12 再 & 0x1ff）与低 12 位偏移"] --> V2["从根页表出发，level 从 2 降到 0 逐级读取表项"]
    V2 --> V3["检查表项合法性与目录/叶子身份"]
    V3 -- "任一项不合法" --> V4["立即返回 false（只查不改）"]
    V3 -- "中间级合法目录" --> V5["解出下一级页表物理基址，跳入下一级继续查"]
    V5 --> V2
    V3 -- "末级合法叶子" --> V6["解出目标物理页基址并拼回低 12 位偏移，返回 true"]
```

### 边界条件

- **查到空表项（该虚拟页根本没建立映射）**：访问无效，必须立刻中止返回失败，绝不能趁机分配新页表页（判定：`(pte & PTE_V) == 0`）。
- **表项出现硬件禁止的权限组合（允许写却不允许读）**：RISC-V 规范明确将其作为保留非法项，遇到立即返回失败（判定：`((pte & PTE_W) != 0) && ((pte & PTE_R) == 0)`）。
- **表项最高 10 位保留区域被填了非零值**：硬件规定 bit 63..54 必须全为 0，只要有任意一位是 1 就返回失败（判定：`(pte >> 54) != 0`）。
- **目录项与叶子项放错层级（仅支持 4 KiB 三级映射）**：只要可读或可执行任意一位开启就是叶子；前两级（根表与中间表）必须是指向下级表的目录项、不能提前出现叶子，最后一级（第 0 级）必须是叶子（判定：`is_leaf = ((pte & PTE_R) != 0) || ((pte & PTE_X) != 0)`；`level > 0` 遇 `is_leaf` 返回失败，`level == 0` 遇 `!is_leaf` 返回失败）。
- **把表项内容还原成物理页基址时不能残留低位标志**：物理页号在表项里从 bit 10 起、在物理地址里从 bit 12 起，必须先右移 10 位丢掉标志位再左移 12 位补零，不能直接左移 2 位或按位清低 12 位（写法：`(pte >> 10) << 12`）。
- **内核线性映射偏移要不要加**：拿到题先看顶部有没有给线性偏移宏；有定义则在中间级解出物理地址后加偏移转回指针，没定义就不要加（写法：`next_va = next_pa + PA2VA_OFFSET`）。

### 标准实现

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

```mermaid
flowchart TD
    M1["按每页 4 KiB 步进，逐页遍历待映射区间"] --> M2["拆当前虚拟地址的三级下标，从根页表出发走 level 2 与 1"]
    M2 --> M3["检查当前中间级目录项是否有效"]
    M3 -- "无效（缺下级页表）" --> M4["申请一页清零新页表，编码并只置有效位写回目录项"]
    M3 -- "已有效" --> M5["直接复用已有下级页表"]
    M4 --> M6["解出下一级页表基址，进入下一级"]
    M5 --> M6
    M6 -- "走完 level 2 和 1" --> M7["在第 0 级把目标物理页基址编码并填入权限写入叶子项"]
```

### 边界条件

- **多页共享同一个中间页表（不能重复覆盖）**：只有当中间级表项无效时才去申请新页表；如果已经有效必须直接复用，否则会把前面已经建好的同区映射全部覆盖丢掉（判定：`if ((pte & PTE_V) == 0)`）。
- **中间级目录项绝对不能带上读/写/执行权限**：目录项只负责指向下一张页表，若错填了读或执行位会被硬件误判成大页叶子（写法：`pte = (new_ppn << 10) | PTE_V;`）。
- **把物理地址写进表项前必须清掉低 12 位再归位**：先右移 12 位抽纯物理页号，再左移 10 位给权限位腾出低 10 位空间，不能直接右移 2 位（写法：`((pa >> 12) << 10) | perm`）。
- **内核线性映射环境的双向地址换算（仅题面给了偏移宏时需要）**：新申请出来的页表指针是内核虚拟地址，写进表项前必须先减去偏移变成物理地址；从表项读出下一级物理基址后必须加回偏移变成指针才能继续下标访问；而传入的目标物理地址本身已经是物理地址，末级写入时不要减偏移（写法：`new_page_pa = new_page_va - PA2VA_OFFSET`、`next_va = next_pa + PA2VA_OFFSET`）。

### 标准实现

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
