# 高频边界坑清单

PTA 机考后台会用随机输入/输出跑单元测试（Unit Test），很多代码样例能过但隐藏用例挂掉，原因几乎全落在下面 12 个边界条件。写完每道 C 函数提交前，按模块逐条核对。

## 进程调度（Scheduling）

| 常见错误写法 | 为什么会挂（具体后果） | 正确写法 |
| :--- | :--- | :--- |
| `do_timer()` 直接 `current->counter--` | `counter` 是无符号 `uint64_t`，值为 `0` 时减 1 发生 **Unsigned Underflow（无符号下溢）**，变成 $2^{64}-1$ 长期霸占 CPU | 先判 `if (current == idle \|\| current->counter == 0) { schedule(); return; }` 再自减 |
| RR 每次固定 `now += quantum` | 当进程剩余时间小于时间片时多算了空闲时间，后续所有进程的完成时刻整体偏大 | 每次取 `run = rem[pid] < quantum ? rem[pid] : quantum; now += run;` |
| RR “旧者先回队”时把所有新到达都排在旧进程后 | 混淆了“中途到达”与“同刻到达”：时间片中途（`arrival < now`）到达的进程早就已经入队了 | 中途到达（`arrival < now`）恒先入队，仅同刻（`arrival == now`）由规则决定 |
| 队空时没做兜底（或把内核回调与离线模拟混写） | 内核回调式里队空继续 `q_pop()` 会读空队列崩溃；离线模拟式里若只判队列非空（`head < tail`），后面晚到达的进程会直接漏跑 | **内核回调式**：`if (q_empty()) return idle;`（真实时间由外部框架推进，绝不跳时）；**离线模拟式**：`pending` 为下一个尚未到达的进程下标，循环条件写 `while (pending < n \|\| head < tail)`，队空时快进 `now = arrival[pending]` |
| `schedule()` 扫描从 `i = 0` 开始，或全阻塞时无条件递归 `schedule()` | `task[0]` 是 `idle`（空闲兜底线程）不应参与竞争；全部阻塞时重置后仍无候选，无限递归会栈溢出 | 扫描从 `i = 1` 开始跳过 `TASK_BLOCKED`；未找到（`next == idle`）只重置后再扫一遍即止，不递归，统一 `switch_to(next)` |
| 不看题干直接写 `>` 或 `>=` | 正序扫描下 `>` 在平局时选 PID 较小者，`>=` 选 PID 较大者，输出顺序会直接判错 | 提交前核对题干的 **Tie-breaking Rule（平局顺序规则）** 与优先级大小方向 |

## Sv39 页表与虚拟内存（Virtual Memory）

| 常见错误写法 | 为什么会挂（具体后果） | 正确写法 |
| :--- | :--- | :--- |
| 用 `pte & ~0xfff` 解出物理页基址，或直接 `pa \| flags` 写 PTE | 物理地址的物理页号 **PPN** 从 bit 12 起，但 **PTE（页表项）** 里 PPN 从 bit 10 起，差 2 位会让地址错 4 倍 | 写 PTE 用 `((pa >> 12) << 10) \| flags`；读 PTE 用 `(pte >> 10) << 12` |
| `walk_4k` 只查 `V == 0` 漏查其他非法标志位 | 遇到硬件禁止的保留组合或错级叶子时错误返回了伪造物理地址 | 同时检查 `!(pte & 1)`、`(pte & 4) && !(pte & 2)`（只写不可读）、`pte >> 54 != 0`、以及 `leaf != (level == 0)` |
| `walk_4k` 查不到记录时返回 `0` 地址或分配新页 | 把“未映射（Page Fault）”误当成映射到了物理地址 `0x0`，或越权修改了页表 | 只查不改：查不到表项或校验失败一律返回 `false` |
| 不看题目环境凭习惯加减 `PA2VA_OFFSET` | 内核线性映射环境不加减偏移会访问错误地址；纯物理数组模拟环境乱加偏移会立刻越界 | 以题干给定框架和宏为准：内核已开分页时加减 `PA2VA_OFFSET`，纯物理模拟时不加 |

## 同步与互斥（Synchronization）

| 常见错误写法 | 为什么会挂（具体后果） | 正确写法 |
| :--- | :--- | :--- |
| `sem_signal()` 里把唤醒条件写成 `if (s->value < 0)` | 队列中只剩最后 1 个等待者时，`value` 从 `-1` 增为 `0`，`< 0` 为假导致 **Lost Wakeup（丢失唤醒）** | 严格记住：`wait` 减一后判 `< 0` 阻塞；`signal` 加一后判 `<= 0` 唤醒 |
| Bounded Buffer 先 `wait(mutex)` 再 `wait(empty)` / `wait(full)` | 缓冲区满或空时，进程拿着互斥锁 `mutex` 陷入阻塞，另一方拿不到锁无法释放槽位，立刻 **Deadlock（死锁）** | 同步 `wait(empty / full)` 永远写在互斥 `wait(mutex)` 外面；且 `read_count` 是普通整数而非信号量 |
