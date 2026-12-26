# 文件系统接口与实现

来源：朋辈辅学专题四（Ch10–Ch11 讲义主脉络与 4 道例题）+ 12-18 第四次课听记定位 + 正课 12/17–12/22 重点补充。

::: tip 本专题回听定位（2026-12-18 第四次课 · 1:12:30）
`01:12` 文件操作 · `03:59` FCB 与 inode · `07:50` 目录 · `17:10` 链接与挂载 · `19:42` ACL · `23:04` VFS · `28:54` 分配方式 · `42:25` 插入的磁盘访问次数 · `47:38` 多级索引 · `53:39` Unix 混合索引 · `1:01:55` 空闲空间 · `1:07:22` NFS 与 LSM Tree
:::

::: info 本专题核心清单
1. **Ch10 文件与打开表**：文件属性、6 大操作、**Magic Bytes（魔数）**、FCB 与**三级打开文件结构（区分两次独立 `open()` vs `fork()` 继承偏移量）**、顺序/直接/索引三种访问方式。
2. **Ch10 目录、链接、一致性与保护**：5 种目录结构、硬链接 vs 软链接（Aliasing / Dangling Pointer / 引用计数与通用图环）、挂载隐藏机制、**UNIX Semantics vs Session Semantics**、**UNIX 权限（普通文件 vs 目录 `r/w/x` 区别与父目录 `w+x`）**与 ACL。
3. **Ch11 结构与磁盘分配**：`File Name → Directory Entry → inode → Data Blocks` 分离、磁盘 4 结构 vs 内存 4 结构、VFS（`vnode` vs `inode`）、目录实现（线性表 vs 哈希表）、**连续/区段、链式/FAT、单级/多级索引、UNIX 混合 inode**。
4. **Ch11 计算与运维机制**：**4 道朋辈原味例题（记录插入 I/O、4TB 区段+直接索引、11.6 跳块读、UNIX inode 16GB）**、磁盘访问次数 5 步法与跨块计算、空闲空间管理（**Bit Vector `1=free`** / 链表 / 分组 / 计数）、Unified Buffer Cache、**Journaling 日志恢复**、**NFS 无状态模型 & LSM Tree**。
:::

## Ch10：文件概念、三级打开文件表与访问方式

> **一句话记住**：`open()` 只把文件元数据（FCB/inode）加载到内存打开表并返回进程内下标 **`fd`**，**绝不读文件数据**；两次独立 `open()` 拥有**各自独立的文件偏移**，而 `fork()` 继承的 `fd` 指向同一打开文件实例、**共享文件偏移**。

### 1. 文件属性、操作与 Magic Bytes
- **文件（File）**：逻辑上连续的地址空间，但在物理磁盘上不一定连续存放。
- **常见属性**：Name、Identifier（inode 号）、Type、Location、Size、Protection、Timestamp、Owner。
- **6 大基本操作**：`Create`、`Read / Write`（自动推进偏移）、`Seek`（只改偏移不读写）、`Delete`、`Truncate`（清空内容但保留文件实体/元数据）、`Open / Close`。
- **Magic Bytes（魔数，朋辈新增要点）**：文件类型不仅靠扩展名判断，OS/工具常检查文件头部特定魔数字节序列（如 Linux 可执行文件 `ELF`、Windows `MZ`、图片 `PNG`）。

### 2. FCB 与打开文件的三级管理结构（朋辈深度辨析！）
1. **Per-process Descriptor Table（进程级文件描述符表）**：每个进程独立一份，**`fd`（文件描述符）是该表的下标索引**（不是 inode 编号！24–25 填空第 44 题），指向打开文件实例。
2. **System-wide Open-File Table（系统级打开文件表）**：全系统共用，记录**当前文件偏移量、访问模式、打开引用计数**。
3. **V-node / inode Table（内存中元数据表）**：保存文件属性与底层磁盘块指针。

- **独立两次 `open()`**：产生两个独立的系统级打开实例，偏移量互不影响。
- **`fork()` 继承 `fd`**：父子进程表项指向**同一个系统级打开文件实例**，读写偏移量相互共享推进！

### 3. 三种访问方式（Access Methods）
1. **Sequential Access（顺序访问）**：`read next`、`write next`、`reset`；读写后位置指针 `cp` 自动后移。
2. **Direct Access（直接/随机访问）**：`read n`、`write n`、`position to n`（`n` 是相对文件开头的**逻辑块号**，不是磁盘物理块号）。用直接访问模拟顺序访问：`reset → cp=0`，`read next → read(cp); cp++`。
3. **Indexed Access（索引访问）**：先查索引表把关键字映射到逻辑块号，再通过直接访问读出数据记录。

## Ch10：目录结构、链接机制、一致性语义与保护

> **一句话记住**：**Hard Link** 共用同一 inode 且增加引用计数（删原文件仍可读），**Soft Link** 仅存目标路径字符串（删原文件变悬空死链）；在 UNIX 中**创建或删除目录里的文件需要该父目录的 `w` 和 `x` 权限**。

### 1. 五种目录结构与软硬链接对比
- **Single-Level**（单级：重名冲突与无法分组）→ **Two-Level**（两级：按用户隔离解决跨用户重名，23–24 第 12 题）→ **Tree-Structured**（树形：支持绝对路径从 Root 出发、相对路径从当前目录出发，23–24 第 25 题）→ **Acyclic-Graph**（无环图：支持共享文件，引入 Aliasing 别名与 Dangling Pointer 悬空指针）→ **General-Graph**（通用图：允许环，两目录互相引用会导致引用计数永不为 0，需靠**限制目录硬链接 / 建链前判环 / 从根做垃圾回收**解决）。

| 对比维度 | Hard Link（硬链接：`ln old new`） | Soft / Symbolic Link（软链接：`ln -s old new`） |
| :--- | :--- | :--- |
| 底层本质 | 目录项直接指向**同一个 inode** | 独立小文件（新 inode），内容存目标路径名 |
| 引用计数 | **+1**（仅当硬链接计数归 0 且无进程打开时才回收数据） | 不改变目标 inode 的硬链接计数 |
| 删原文件 `old` 后 | **仍可通过 `new` 正常读取！** | 变成悬空链接（Dangling Link），访问报错 |
| 跨分区 / 链目录 | 不可跨文件系统，通常禁链目录防成环 | 可跨文件系统，可链目录 |

### 2. 挂载（Mounting）、一致性语义与 UNIX 文件保护（朋辈重点）
- **Mounting（`mount /dev/dsk /users`）**：挂载改变的是目录树的访问视图（不复制文件也不删原文件）；若挂载点 `/users` 原来有文件，挂载期间会被**暂时隐藏**，卸载（`umount`）后重新可见。
- **共享一致性语义（Consistency Semantics）**：
  - **UNIX Semantics**：某用户对打开文件的写入**立刻对其他同时打开该文件的访问者可见**（一致性强）。
  - **Session Semantics**（如 AFS）：写入通常在文件**关闭（`close()`）后才提交**，仅对之后新打开的会话可见（大幅减少远程网络通信开销）。
- **UNIX 文件保护（`r = 4, w = 2, x = 1`；Owner / Group / Others）与 ACL**：

| 权限位 | 对普通文件（File）含义 | 对目录（Directory）含义 |
| :---: | :--- | :--- |
| **`r` (4)** | 读取文件内容 | 列出目录内文件名清单（`ls`） |
| **`w` (2)** | 修改文件内容 | 在目录内创建、删除、重命名目录项 |
| **`x` (1)** | 作为程序执行 | 搜索并进入该目录（`cd` / 路径穿越） |

> **考场易错**：真正创建或删除某个目录里的文件，需要的是**父目录的 `w` 和 `x` 权限**（不是文件本身的权限！）。**ACL（Access Control List）** 则可为特定单个用户/组指定更细粒度权限。

## Ch11：文件系统实现、磁盘分配与 4 道朋辈例题

> **一句话记住**：`File Name → Directory Entry → inode → Data Blocks` 实现文件名与实体分离；**连续分配**快但难增长且有外碎片，**链式分配**易增长但难随机（$C = B - P$，指针位于块首时偏移 $R + P$），**索引/UNIX 混合 inode** 兼顾随机读与大容量，计算文件容量时**绝不要把索引块本身算进文件数据！**

### 1. 磁盘/内存四结构、VFS 与目录实现
- **磁盘上 4 结构**：Boot Control Block（引导块）、Volume Control Block（卷控制块/Superblock）、Directory Structure、FCB / inode。
- **内存中 4 结构**：Mount Table、Directory Cache、System-wide Open-File Table、Per-process Descriptor Table。
- **VFS（Virtual File System）**：屏蔽 ext4 / FAT / NTFS / NFS 差异提供统一接口；**`inode` 属于具体文件系统，`vnode` 是 VFS 层的抽象对象**。
- **目录实现**：① **Linear List**（线性表，实现简单但查找慢）；② **Hash Table**（查找快，需处理哈希冲突）。

### 2. 三大基础分配方式与地址公式（含朋辈例题一 & 例题三）

| 分配方式 | 逻辑字节 `LA` → 物理地址公式 | 优缺点与变体 |
| :--- | :--- | :--- |
| **Contiguous（连续）** | $Q = \lfloor LA / B \rfloor,\ R = LA \bmod B$<br>物理块 $= Q + \text{Start}$，偏移 $= R$ | 顺序与随机访问均最快；有外部碎片、难动态增长。<br>**变体 Extent-Based（区段分配）**：文件由多个内部连续的区段组成，缓解外碎片与增长困难 |
| **Linked（链式）** | 指针占 $P$ 字节，有效容量 $C = B - P$<br>$Q = \lfloor LA / C \rfloor,\ R = LA \bmod C$<br>沿链走第 $Q$ 块；**指针位于块首时**块内偏移 $= \mathbf{R + P}$（指针在块尾则为 $R$） | 无外部碎片、极易增长；不支持随机访问、断链损坏后续数据。<br>**变体 FAT**：把指针集中抽到内存表，显著减少寻链磁盘 I/O |
| **Indexed（单/多级索引）** | $Q = \lfloor LA / B \rfloor,\ R = LA \bmod B$<br>二级：$Q_1 = \lfloor Q / N \rfloor,\ Q_2 = Q \bmod N$（$N = \lfloor B/P \rfloor$） | 支持直接访问且无外碎片；索引块占额外空间（不算文件数据！）；容量：一级 $NB$、二级 $N^2 B$、三级 $N^3 B$ |

> **地址换算数字例（设 `LA = 1200`, 块大小 `B = 512`）**：
> - **连续分配**（`Start = 10`）：`Q = floor(1200 / 512) = 2`，`R = 1200 mod 512 = 176` → 物理块 `10 + 2 = 12`，块内偏移 `176`；
> - **链式分配**（指针位于块首占 `P = 1`，有效容量 `C = 511`）：`Q = floor(1200 / 511) = 2`，`R = 1200 mod 511 = 178` → 沿链表走第 `2` 号块（第 3 块），因指针占首单位，块内偏移 `R + 1 = 179`（若指针放块尾则偏移仍为 `178`）。

> **朋辈例题一（200 条记录第 30 位插入，1 块存 1 条记录）**：
> - **连续分配**（前后均有空闲块）：向前移动前 29 块（每块 1 读 + 1 写 = 58 次）比后移 171 块省得多，再把新记录写入空出的第 30 块（+1 写）= 最少 **`59` 次**磁盘访问！FCB 的**起始块号（-1）与文件长度（+1）**均改变。
> - **链式分配**：从第 1 块顺链读到第 29 块（29 读）→ 写新第 30 块指向原第 30 块（+1 写）→ 改第 29 块指针写回（+1 写）= **`31` 次**磁盘访问！若块 1KB、指针 4B，有效数据 1020B，最多 $2^{32}$ 块 → 最大文件 $= 1020\text{B} \times 2^{32} = \mathbf{4080\text{ GB}}$。

> **朋辈例题三（教材 11.6 题，块 512B，FCB 已在内存，当前在第 10 块想访问第 4 块）**：
> - **连续**：直接算位置读数据块 = **`1` 次**；
> - **链式**：从第 1 块追到第 4 块 = **`4` 次**；
> - **索引**：若索引块未缓存，先读索引块（1）+ 再读数据块（1）= **`2` 次**（若题目明确说明索引块已在内存则仅需 1 次，审题看清前提！）。

### 3. UNIX 混合索引 inode 与磁盘 I/O 次数 5 步法（含例题二 & 例题四）

<div class="dia">
<svg viewBox="0 0 560 192" role="img" aria-label="UNIX combined inode structure with 12 direct and 3 indirect pointers">
  <text x="14" y="18" class="ttl">UNIX 混合索引 inode（12 直接 + 1 一级 + 1 二级 + 1 三级；N = ⌊B / P⌋）</text>
  <rect x="14" y="30" width="136" height="146" rx="6" class="box"/>
  <text x="82" y="50" text-anchor="middle" class="mono small atxt">inode 元数据</text>
  <line x1="20" y1="58" x2="144" y2="58" class="axis"/>
  <text x="82" y="76" text-anchor="middle" class="mono small">12 × Direct 直接块</text>
  <line x1="20" y1="86" x2="144" y2="86" class="axis"/>
  <text x="82" y="106" text-anchor="middle" class="mono small">1 × Single Indirect</text>
  <line x1="20" y1="116" x2="144" y2="116" class="axis"/>
  <text x="82" y="136" text-anchor="middle" class="mono small">1 × Double Indirect</text>
  <line x1="20" y1="146" x2="144" y2="146" class="axis"/>
  <text x="82" y="166" text-anchor="middle" class="mono small">1 × Triple Indirect</text>
  <rect x="184" y="60" width="110" height="24" rx="4" class="hl"/>
  <text x="239" y="76" text-anchor="middle" class="mono small">逻辑块 0 – 11</text>
  <text x="310" y="76" class="small">12B（inode 在内存仅 1 次磁盘读）</text>
  <rect x="184" y="92" width="110" height="24" rx="4" class="node"/>
  <text x="239" y="108" text-anchor="middle" class="mono small">12 – 11+N</text>
  <text x="310" y="108" class="small">NB（1 索引 + 1 数据 = 2 次读）</text>
  <rect x="184" y="124" width="110" height="24" rx="4" class="wn"/>
  <text x="239" y="140" text-anchor="middle" class="mono small">12+N – 11+N+N²</text>
  <text x="310" y="140" class="small">N²B（2 索引 + 1 数据 = 3 次读）</text>
  <rect x="184" y="156" width="110" height="24" rx="4" class="wn"/>
  <text x="239" y="172" text-anchor="middle" class="mono small">12+N+N² – …</text>
  <text x="310" y="172" class="small">N³B（3 索引 + 1 数据 = 4 次读）</text>
</svg>
</div>

$$N = \left\lfloor \frac{B}{P} \right\rfloor, \qquad S_{\max} = (12 + N + N^2 + N^3) \times B$$

- **朋辈例题四（伍赛作业五第 10 题）**：$B = 1\text{ KB}, P = 4\text{ B} \implies N = 256 = 2^8$ → 最大文件 $\approx (2^8)^3 \times 1\text{ KB} = 2^{24}\text{ KB} = \mathbf{16\text{ GB}}$。
- **朋辈例题二（4TB 空间、1KB 块、512B FCB 索引表区）**：
  - 总块数 $= 2^{42}/2^{10} = 2^{32}$ → 块号最少占 **4 B**；纯直接索引放 `512/4 = 128` 项 → 最大文件 **`128 KB`**。
  - 若 0–7B 存 `<起始块号(6B), 块数(2B)>` 连续区段 + 余 504B 存 6B 直接指针（84 项）：最大文件 $= 2^{16}\text{ KB} + 84\text{ KB} = \mathbf{65620\text{ KB}}$；要达到 4TB 上限（$2^{32}$ 块），块数至少占 4B，合理划分如 `<4B, 4B>`。
- **磁盘访问次数完整解题 5 步法（朋辈模板）**：
  ① 确认 inode、目录、索引块是否已在内存（若 inode 未入内存需 `+1`）；
  ② 判跨块：起始字节 $A$、读长 $L$、块大小 $B$，覆盖逻辑块从 $\lfloor A/B \rfloor$ 到 $\lfloor (A+L-1)/B \rfloor$；
  ③ 判断每个数据块落在直接/一级/二级/三级区；
  ④ 画出访问路径；
  ⑤ 若题目允许复用/缓存公共索引块，公共路径不重复计次！

## Ch11：空闲空间管理、性能优化、日志恢复与 NFS / LSM

> **一句话记住**：本课课件 **Bit Vector（位图）约定 `1 = free，0 = occupied`**；**Unified Buffer Cache** 消除双缓存；**Journaling（日志）**通过“写日志→提交→更新→回收”保障崩溃快恢复；**LSM Tree** 用顺序写优化写密集负载。

### 1. 四种空闲空间管理方法
1. **Bit Vector（位图法）**：**`bit[i] = 1` 表示空闲（free），`bit[i] = 0` 表示已占用（occupied）**（张治坤 12/22 课堂反复提醒别记反！）。
   - **空间占用**：$1\text{ GB}(2^{30}\text{B})$ 盘、$4\text{ KB}(2^{12}\text{B})$ 块 $\implies 2^{18}\text{ bits} = 2^{15}\text{ B} = \mathbf{32\text{ KB}}$。
   - **首空闲块号**：$\text{Block \#} = (\text{bits/word}) \times (\text{0-value words}) + (\text{offset of first 1-bit})$（**数字例**：32 位字长，前 `3` 个字全为 `0`，第 4 个字首个 `1` 位在下标 `5` → 首空闲块号 $= 32 \times 3 + 5 = \mathbf{101}$）。易找连续空闲块。
2. **Linked List（空闲链表）**：省额外空间，但难找连续空闲块。
3. **Grouping（分组法）**：首个空闲块存 $n$ 个空闲块地址，前 $n-1$ 个直接可用，最后 1 个指向下一组，批量找空闲快。
4. **Counting（计数法）**：记录 `(起始空闲块号, 连续空闲块数 n)`，适合成片连续分配与释放。

### 2. 性能优化、日志恢复、NFS 与 LSM Tree（朋辈压轴补充）
- **性能三剑客**：**Disk/Buffer Cache**（缓存热点块）、**Read-Ahead（预读）**、**Unified Buffer Cache（统一页缓存）**——合并普通文件 I/O 与内存映射 `mmap()` 缓存，消除 **Double Caching**（内存浪费与数据不一致）。
- **文件系统恢复（Recovery）**：
  - **Consistency Checking（一致性检查，如 `fsck`）**：扫描核对目录、元数据与块状态，大盘耗时久；
  - **Backup & Restore**：完整备份 / 增量备份；
  - **Journaling（日志文件系统，现代 ext4 主流）** 4 步：`记录日志 → 持久化提交（Commit）→ 更新文件系统 → 回收日志`。崩溃后只需重放已提交但未落盘的事务，恢复极快。
- **NFS（Network File System）**：服务器 `Export` 导出目录、客户端 `Mount` 挂载；**经典 NFS 是无状态（Stateless）模型**，每次请求自带完整位置等参数，服务端崩溃重启后恢复极容易。
- **LSM Tree（Log-Structured Merge-Tree）**：`MemTable（内存有序写） → Flush → SSTable（磁盘不可变有序文件） → Compaction（后台归并）`。把随机写转化为**顺序写**极大提升写吞吐，代价是增加读放大与后台合并开销。

<SectionPractice section="filesystem" />
