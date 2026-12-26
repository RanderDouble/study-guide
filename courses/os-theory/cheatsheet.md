# 英文核心术语与考前公式速记

本页按 **2026 秋冬朋辈辅学五大专题脉络 + 正课重点补充**整理全书高频英汉词典、必背公式卡与 **Top 18 考场避坑清单**，可直接作为制作考场 A4 纸（具体张数待考前二次确认）的精简母本。

::: info 本页使用建议
- 全英文考卷最容易丢分的是**认错英文术语或看漏前提**（如单级 vs 多级页表 EAT、`Bitmap` 的 `1=free`、目录 `w+x` 权限、动态空洞切分复用）。
- 考前 48 小时通读两遍，确保每个英文词 2 秒内反映出机制与陷阱。
:::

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
   $$\text{Turnaround} = T_{\text{comp}} - T_{\text{arr}}, \quad \text{Waiting} = \text{Turnaround} - T_{\text{burst}}, \quad \overline{\text{Turnaround}} - \overline{\text{Waiting}} = \overline{\text{Burst}}$$
   $$\tau_{n+1} = \alpha t_n + (1 - \alpha)\tau_n$$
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
   - 连续：`LA / B → Q + start, R`；链式（指针 $P$ B）：`C = B - P`, `LA / C → 第 Q 块, offset = R + P`；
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
18. **SSD 与链式磁盘调度**：**SSD 用 FCFS 即可**（无寻道时间）；**原始链式分配**会让 SSTF/SCAN 等磁盘调度全部失效。
19. **RAID 0+1 vs 1+0 & I/O 模式**：判断第二块盘故障先画分组（**1+0** 每镜像对剩 1 盘即存活，容错优于 0+1）；区分多路复用与异步 I/O 看通知的是 **“现在可读”** 还是 **“已经读完”**。
