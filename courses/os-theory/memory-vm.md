# 主存管理与虚拟内存

来源：朋辈辅学专题三（Ch8–Ch9 讲义主脉络与 3 道例题）+ 12-06 第三次课听记定位 + 正课补充（RISC-V Sv39 三级页表、COW 缺页计数、二维数组行列遍历缺页）。

::: tip 本专题回听定位（2026-12-06 第三次课 · 1:02:28）
`04:40` 地址映射 · `07:49` 动态分配与碎片 · `13:11` 分页 · `16:45` TLB 与多级页表 · `25:11` 分段 · `30:36` 按需分页 · `35:11` 缺页率计算 · `40:03` 页面置换 · `47:50` 帧分配与抖动 · `57:07` 内核内存
:::

::: info 本专题核心清单
1. **Ch8 连续分配与碎片**：Logical vs Physical Address、MMU（Base/Limit 保护）、地址绑定 3 阶段、Swapping、动态分配 **First-fit / Best-fit / Worst-fit（注意动态切分后的剩余空洞可继续分配！）**、内外碎片与 Compaction。
2. **Ch8 分页、TLB 与多级页表**：分页地址拆分、**TLB 单级 vs 多级 EAT 辨析（140ns 错解 vs 160ns 正解）**、多级页表四步计算法、反置页表/哈希页表、分段与段页式；**正课补充**：**RISC-V Sv39 三级页表**（24–25 大题三 C 问）与动态加载/链接。
3. **Ch9 按需分页与缺页处理**：Demand Paging、缺页 6 步流程、**十六进制带缺页调入地址翻译**、缺页 EAT（先统一单位！）、**COW 写时复制**与 **Memory-Mapped Files**。
4. **Ch9 页面置换、抖动与内核内存**：FIFO（Belady 异常）/ OPT / LRU / Second-Chance (Clock) / LFU & MFU、**3 帧 vs 4 帧对比实战**、页框分配（Equal / Proportional / Priority）与全局/局部置换、Thrashing 恶性循环、Working Set 与 **PFF**、**Buddy System（21KB→32KB）& Slab Allocator**；**正课补充**：二维数组按行/列缺页与页大小权衡。
:::

## Ch8：地址转换、动态分配与内外碎片

> **一句话记住**：**Logical Address** 由 CPU 生成，经硬件 **MMU**（检查 `0 ≤ LA < Limit` 并加 `Base`）转为 **Physical Address**；**纯分页无外碎片、纯分段/动态分区无内碎片**；动态分配练习务必注意**大洞切分后的剩余空间可继续被后续进程使用**！

### 1. MMU 保护、地址绑定三阶段与动态加载/链接
- **地址绑定 3 阶段**：① **Compile Time**（绝对代码）；② **Load Time**（可重定位代码）；③ **Execution Time**（现代 OS，运行期可移动，由 MMU 动态翻译）。
- **正课补充**：**Dynamic Loading（动态加载）** 直到调用例程才装入，无需 OS 特殊支持；**Dynamic Linking（动态链接）** 通过 Stub 运行时链接共享库，允许跨进程共享库代码，**需要 OS 支持**。

### 2. 动态分配算法、碎片与 Compaction（含朋辈例题一）
- **First-Fit**：选地址序中第一个足够大的洞（快、综合好）。
- **Best-Fit**：扫全表选满足要求的最小洞（易留大量极小碎洞）。
- **Worst-Fit**：扫全表选最大洞（剩余洞大，但速度与利用率不如 FF/BF）。
- **Compaction（压缩/紧凑）**：移动已分配块合并外部碎片，**前提是系统支持执行期动态重定位**。

> **朋辈原味例题（动态切分必练！）**：依次有 6 个空闲分区 `[100, 170, 40, 205, 300, 185]` MB，按顺序放入 6 个进程 `[200, 15, 185, 75, 175, 80]` MB（切分后剩余洞继续参与分配）：
> - **First-Fit**：`200→205(剩5)`，`15→100(剩85)`，`185→300(剩115)`，**`75→原100剩余的85(剩10)`**，`175→185(剩10)`，`80→170(剩90)`。
> - **Best-Fit**：`200→205(剩5)`，`15→40(剩25)`，`185→185(剩0)`，`75→100(剩25)`，`175→300(剩125)`，**`80→原300剩余的125(剩45)`**。
> - **Worst-Fit**：`200→300(剩100)`，`15→205(剩190)`，**`185→原205剩余的190(剩5)`**，`75→185(剩110)`，**`175→must wait`（当前最大洞仅 170！）**，`80→170(剩90)`。

| 方案 | 内部碎片 (Internal) | 外部碎片 (External) | 核心特征 |
| :--- | :---: | :---: | :--- |
| **固定分区** | 有 | 无 | 分区等长或预设，小进程浪费内部 |
| **动态分区** | **无** | 有 | 按需切洞，产生零散外部空洞 |
| **Paging（纯分页）** | 有（仅尾页，平均半页） | **无** | 物理页框等大，离散存放 |
| **Segmentation（纯分段）** | **无** | 有 | 按逻辑段长分配，`<s, d>` 先查 `0 ≤ d < limit` |
| **Segmentation with Paging（段页式）** | 有（每段尾页） | **无** | 先分段再对每段分页，段表找页表、页表找帧 |

## Ch8：分页、TLB EAT、多级页表与 RISC-V Sv39

> **一句话记住**：单级分页无 TLB 需访存 **2 次**，$L$ 级页表 TLB 未命中需访存 **$L + 1$ 次**（绝别把二级页表当单级算！）；**多级页表**省掉未用虚拟区的子表空间，**反置页表**全系统仅一张表按物理帧索引。

### 1. 分页拆分与单/多级 TLB 有效访问时间（朋辈高频纠错！）
- 若共有 $2^m$ 页、页大小 $2^n$ 字节：虚拟地址高 $m$ 位为页号 $p$，低 $n$ 位为偏移 $d$。
  - **位移与掩码数字例**：32 位地址、4KB（$2^{12}$）页，逻辑地址 `VA = 0x1112_3456` → 单级页号 `p = 0x11123456 >> 12 = 0x11123`，页内偏移 `d = 0x11123456 & 0xFFF = 0x456`；若采用 32 位 `10+10+12` 二级页表，则外层页号 `p1 = 0x11123456 >> 22 = 0x44`（68），内层页号 `p2 = (0x11123456 >> 12) & 0x3FF = 0x123`（291），偏移仍为 `0x456`。
- 设主存访问时间 $t$、TLB 查询时间 $k$、命中率 $\alpha$、页表级数 $L$：
  $$\text{EAT} = \alpha(k + t) + (1 - \alpha)\big(k + (L + 1)t\big)$$
- **朋辈经典陷阱对比**（$t = 100\text{ ns}, k = 20\text{ ns}, \alpha = 80\%$）：
  - 若为**单级页表（$L=1$）**：$0.8 \times (20+100) + 0.2 \times (20+200) = \mathbf{140\text{ ns}}$；
  - 若为**二级页表（$L=2$）**：$0.8 \times (20+100) + 0.2 \times (20+300) = \mathbf{160\text{ ns}}$！（看清几级页表再动笔！）
  - **加速地址翻译（24–25 第 20 题）**：增大 TLB 容量 ✅、页表常驻内存 ✅；增大 Swap 空间 ❌ 无关。

### 2. 多级页表四步法 & 其他页表结构
**多级页表计算 4 步法（朋辈模板）**：
① 由页大小得 Offset 位数；② 虚拟地址总位 − Offset = VPN 位数；③ 用“一页大小 ÷ 单条 PTE 大小”算每级表项数；④ 确定各级索引位数与空间（**注意：页表总占用不仅取决于用了多少页，还取决于这些页在虚拟空间中的分布跨度！** 例：32 位、4KB 页、4B PTE → `10 + 10 + 12`）。

| 页表结构 | 优势 | 代价 / 短板 |
| :--- | :--- | :--- |
| **多级页表（Hierarchical）** | 稀疏空间大幅节省未用区域的页表内存 | TLB miss 时需多级访存 |
| **哈希页表（Hashed）** | 适合 $>32$ 位超大稀疏虚拟空间 | 需计算哈希与遍历冲突链表 |
| **反置页表（Inverted）** | **全系统仅 1 张表**，大小仅与物理帧数相关 | 查找较慢（常配哈希）；**共享内存实现困难** |

### 3. 正课核心补充：RISC-V Sv39 三级页表（24–25 大题三 C 问）

<div class="dia">
<svg viewBox="0 0 560 198" role="img" aria-label="RISC-V Sv39 virtual address and 64-bit PTE bit layout">
  <text x="14" y="18" class="ttl">Sv39 39 位虚拟地址拆分：VPN[2](9) + VPN[1](9) + VPN[0](9) + Offset(12)</text>
  <rect x="14" y="26" width="110" height="32" rx="4" class="hl"/>
  <text x="69" y="46" text-anchor="middle" class="mono small">VPN[2] [38:30]</text>
  <rect x="124" y="26" width="110" height="32" rx="4" class="box"/>
  <text x="179" y="46" text-anchor="middle" class="mono small">VPN[1] [29:21]</text>
  <rect x="234" y="26" width="110" height="32" rx="4" class="box"/>
  <text x="289" y="46" text-anchor="middle" class="mono small">VPN[0] [20:12]</text>
  <rect x="344" y="26" width="202" height="32" rx="4" class="wn"/>
  <text x="445" y="46" text-anchor="middle" class="mono small">Page Offset [11:0] (4KB)</text>
  <text x="14" y="80" class="ttl">Sv39 64 位 PTE（每项 8 字节，PPN 占 bit[53:10]，标志位 bit[7:0]）</text>
  <rect x="14" y="88" width="70" height="34" rx="4" class="ghost"/>
  <text x="49" y="109" text-anchor="middle" class="mono small">Res [63:54]</text>
  <rect x="84" y="88" width="212" height="34" rx="4" class="hl"/>
  <text x="190" y="109" text-anchor="middle" class="mono small">PPN[2..0] [53:10] = PA &gt;&gt; 12</text>
  <rect x="296" y="88" width="54" height="34" rx="4" class="ghost"/>
  <text x="323" y="109" text-anchor="middle" class="mono small">RSW[9:8]</text>
  <rect x="350" y="88" width="196" height="34" rx="4" class="wn"/>
  <text x="448" y="109" text-anchor="middle" class="mono small">D A G U | X W R V [7:0]</text>
  <text x="14" y="144" class="small">① 表项物理地址 = 页表基址 + VPN[level] × 8</text>
  <text x="14" y="164" class="small">② 表项值 = (目标页框号 PPN &lt;&lt; 10) | Flags（非叶 V=1, RWX=0 → 0x1）</text>
  <text x="14" y="184" class="small">③ 叶节点：只读可执行 X=1,W=0,R=1,V=1 → 0xB；可读可写 X=0,W=1,R=1,V=1 → 0x7</text>
</svg>
</div>

**24–25 大题三 C 问逐位位移速算**：代码段逻辑地址 `0x8000_0000` → 物理地址 `0xa000`，三级页表基址 `0x1000 / 0x2000 / 0x3000`：
- **位移拆位（9+9+9+12，掩码 `0x1FF` / `0xFFF`）**：
  - `VPN[2] = (0x80000000 >> 30) & 0x1FF = 2`；
  - `VPN[1] = (0x80000000 >> 21) & 0x1FF = 0`；
  - `VPN[0] = (0x80000000 >> 12) & 0x1FF = 0`；
  - `offset = 0x80000000 & 0xFFF = 0x000`。
- **根表项（`0x1000`）**：地址 `0x1000 + 2×8 = 0x1010`；指向 `0x2000`（`PPN = 0x2000 >> 12 = 0x2`），非叶 `V=1` → 值 `(0x2 << 10) | 0x1 = 0x801`；
- **二级表项（`0x2000`）**：地址 `0x2000 + 0×8 = 0x2000`；指向 `0x3000`（`PPN = 0x3`），非叶 `V=1` → 值 `(0x3 << 10) | 0x1 = 0xC01`；
- **三级叶项（`0x3000`）**：地址 `0x3000 + 0×8 = 0x3000`；指向 `0xa000`（`PPN = 0xa`），只读执行 `X=1,W=0,R=1,V=1 → 0xB` → 值 `(0xa << 10) | 0xB = 0x280B`。

## Ch9：按需分页、缺页调入、COW 与内存映射

> **一句话记住**：**Demand Paging** 只调当前要用的页；**Page Fault** 由 **MMU** 触发、OS 按 6 步处理；缺页 EAT 务必先**统一时间单位**；**COW** 让 `fork()` 共享只读页直到首次写入才复制，**Memory-Mapped Files** 把文件映射到虚拟地址空间实现按需读与共享。

### 1. 缺页中断 6 步标准流程（23–25 连年必考排序！）

```mermaid
flowchart LR
    S1["1. MMU 查页表\n发现 Valid=i"] --> S2["2. 触发 Page Fault Trap\n陷入 OS"]
    S2 --> S3["3. OS 查内部表\n判非法(终止)或合法不在内存"]
    S3 --> S4["4. 找空闲 Frame\n(满则页面置换)并从磁盘调入"]
    S4 --> S5["5. 更新页表\n填入帧号设 Valid=1"]
    S5 --> S6["6. 重启被中断指令\nRestart Instruction"]
```

- **朋辈例题二（带缺页调入的 12 位十六进制地址翻译）**：12 位 VA/PA、256B 页（高 1 位十六进制 = 页号，低 2 位 = 偏移）。页表 `0:-, 1:2, 2:C, 3:A, 4:-, 5:4, 6:3, 7:-, 8:B, 9:0`，空闲帧队列 `D, E, F`：
  - `0x9EF` → 页 9 命中帧 `0` → **`0x0EF`**；
  - `0x111` → 页 1 命中帧 `2` → **`0x211`**；
  - `0x700` → 页 7 缺页！取队首空闲帧 `D` → **`0xD00`**；
  - `0x0FF` → 页 0 缺页！取下一个空闲帧 `E` → **`0xEFF`**。
- **缺页 EAT 公式**：$\text{EAT} = (1 - p) T_m + p T_{\text{pf}}$（先统一 ns/μs/ms！$p=0.2\%, T_m=100\text{ns}, T_{\text{pf}}=25\text{ms} \implies \text{EAT} \approx 50\ \mu\text{s}$，性能慢 500 倍）。

### 2. Copy-on-Write（COW）与 Memory-Mapped Files
- **COW 机制 + 24–25 大题三 B 问实算**：进程 `code`(只读)、`stack`(读写)、`heap`(读写) 各 1 页，连续两次 `fork()`，前后三段代码均访问三段内存：
  - 第 1 次 `fork()` 前首次调入 3 页 → **`3` 次**；
  - 第 1 次 `fork()` 后 2 进程共享 `stack`/`heap`（`code` 只读不触发 COW），首次写各复制 1 份 → **`2` 次**；
  - 第 2 次 `fork()` 后分成 2 组各 2 进程，每组对 `stack`/`heap` 各触发 1 次复制 → **`4` 次**；
  - 合计 **$3 + 2 + 4 = 9$ 次缺页**！
- **Memory-Mapped Files（内存映射文件）**：将磁盘文件直接映射到虚拟地址空间，用普通内存读写访问文件、自动享受按需调页，且多进程映射同一文件可直接共享数据。

## Ch9：页面置换算法、抖动、工作集与 Buddy / Slab

> **一句话记住**：牺牲页仅在 **Dirty Bit = 1** 时需写回磁盘；**FIFO 有 Belady 异常，OPT 和 LRU 绝无**；看到 **CPU 利用率极低 + 磁盘接近 100%** 就是 **Thrashing（抖动）**，唯一正解是**降低多道程序度**。

### 1. 页面置换算法全景（含朋辈 3 帧 vs 4 帧对比例题）

| 算法 | 淘汰依据 | 特点 / 考点 | Belady 异常 |
| :--- | :--- | :--- | :---: |
| **FIFO** | 最早进入内存 | 队列实现最简，但可能换出热点页 | **有** |
| **OPT** | 未来最晚再次访问 | 理论最少缺页基准（需预知未来） | **无** |
| **LRU** | 过去最久未被访问 | 基于时间局部性，需计数器或栈维护 | **无** |
| **Second-Chance (Clock)** | 循环队列 + Reference Bit (`1` 清 0 跳过，`0` 淘汰) | 实用低开销 LRU 近似算法 | **有** |
| **LFU / MFU** | 累计访问次数最少 / 最多 | 计数类近似算法（实现开销大、极少商用） | — |

> **朋辈原味例题三（3 帧 vs 4 帧对比）**：引用串（20 次）`1, 2, 3, 4, 2, 1, 5, 6, 2, 1, 2, 3, 7, 6, 3, 2, 1, 2, 3, 6`：
> - **3 个页框**：LRU = **`15`**，FIFO = **`16`**，OPT = **`11`**；
> - **4 个页框**：LRU = **`10`**，FIFO = **`14`**，OPT = **`8`**。

<Walkthrough
  title="分步推演：OPT 页面置换（4 帧，24–25 第 27 题原序列 1,3,7,3,4,2,3,2,6,2,1,5,6,2,1）"
  :steps="[
    '前 5 次（1,3,7,3,4）：1(缺)、3(缺)、7(缺)、3(命中)、4(缺) → 装满 [1, 3, 7, 4]，缺页 4 次。',
    '访问 2（缺页 #5）：剩余序列中 7 和 4 再也不出现，换出 7 → [1, 3, 2, 4]。',
    '访问 3、2：全部命中！保持 [1, 3, 2, 4]，缺页 5 次。',
    '访问 6（缺页 #6）：换出永不再用的 4 → [1, 3, 2, 6]；随后 2、1 全部命中！',
    '访问 5（缺页 #7）：换出永不再用的 3 → [1, 5, 2, 6]；最后 6、2、1 全命中！总计 7 次缺页。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 155" role="img" aria-label="Optimal page replacement 4 frames trace">
      <text x="16" y="20" class="ttl">4 页框 OPT 关键状态快照（最终 7 次缺页）</text>
      <g data-show="1-">
        <rect x="14" y="34" width="100" height="90" rx="6" class="box" data-hl="1"/>
        <text x="64" y="54" text-anchor="middle" class="mono small">初始装满</text>
        <text x="64" y="76" text-anchor="middle" class="mono">[1, 3, 7, 4]</text>
        <text x="64" y="96" text-anchor="middle" class="small">1,3,7,3,4</text>
        <text x="64" y="114" text-anchor="middle" class="mono small atxt">缺页 = 4</text>
      </g>
      <g data-show="2-">
        <rect x="122" y="34" width="102" height="90" rx="6" class="hl" data-hl="2"/>
        <text x="173" y="54" text-anchor="middle" class="mono small">访 2 换出 7</text>
        <text x="173" y="76" text-anchor="middle" class="mono">[1, 3, 2, 4]</text>
        <text x="173" y="96" text-anchor="middle" class="small">7 不再用</text>
        <text x="173" y="114" text-anchor="middle" class="mono small atxt">缺页 = 5</text>
      </g>
      <g data-show="3-">
        <rect x="232" y="34" width="98" height="90" rx="6" class="node" data-hl="3"/>
        <text x="281" y="54" text-anchor="middle" class="mono small">访 3, 2</text>
        <text x="281" y="76" text-anchor="middle" class="mono">[1, 3, 2, 4]</text>
        <text x="281" y="96" text-anchor="middle" class="small">命中 Hit</text>
        <text x="281" y="114" text-anchor="middle" class="mono small">缺页 = 5</text>
      </g>
      <g data-show="4-">
        <rect x="338" y="34" width="102" height="90" rx="6" class="hl" data-hl="4"/>
        <text x="389" y="54" text-anchor="middle" class="mono small">访 6 换出 4</text>
        <text x="389" y="76" text-anchor="middle" class="mono">[1, 3, 2, 6]</text>
        <text x="389" y="96" text-anchor="middle" class="small">后 2,1 命中</text>
        <text x="389" y="114" text-anchor="middle" class="mono small atxt">缺页 = 6</text>
      </g>
      <g data-show="5-">
        <rect x="448" y="34" width="100" height="90" rx="6" class="wn" data-hl="5"/>
        <text x="498" y="54" text-anchor="middle" class="mono small">访 5 换出 3</text>
        <text x="498" y="76" text-anchor="middle" class="mono">[1, 5, 2, 6]</text>
        <text x="498" y="96" text-anchor="middle" class="small">末 6,2,1 命中</text>
        <text x="498" y="114" text-anchor="middle" class="mono small atxt">总缺页 = 7</text>
      </g>
    </svg>
  </div>
</Walkthrough>

### 2. 页框分配、抖动、工作集与 PFF
- **页框分配策略**：① **Equal（均分）**；② **Proportional（按进程大小比例 $a_i = \frac{s_i}{\sum s_j} \times m$；数字例：进程 `20 KB` 与 `80 KB` 共享 `50` 帧 → 分别分得 $\frac{20}{100}\times 50 = \mathbf{10}$ 帧与 $\mathbf{40}$ 帧）**；③ **Priority（按优先级）**。
- **Global vs Local Replacement**：Global 可抢他人帧（吞吐高，但会互相传染抖动）；Local 仅换自己帧（隔离好，但整体利用率低）。
- **Thrashing（抖动）与 Locality（时间/空间局部性）**：
  - 恶性循环：并发过多 → 帧不够装工作集 → 缺页率飙升、磁盘 99%、CPU 跌到 13% → 若错误增加并发度会彻底雪崩！
  - **Working Set（工作集）**：最近 $\Delta$ 次访问的不同页集合，大小 $WSS_i$，总需求 $D = \sum WSS_i$。若 $D > m$ 则必抖动，需**挂起部分进程降低并发度**。
  - **PFF（Page-Fault Frequency，缺页率控制）**：直接设缺页率上下界——过高则增配页框，过低则回收页框。
- **正课补充 — 二维数组按行 vs 按列遍历（22–23 大题一）**：C 数组行优先存放！`int a[1024][1024]`（每行 4KB 刚好 1 页），仅 1 帧时按行遍历缺页 **`1024` 次**，按列遍历每次跨行换页缺页 **`1,048,576` 次**！页越大页表越小、TLB Reach 越大、顺序缺页越少，但内部碎片越大。

### 3. 内核内存分配：Buddy System & Slab Allocator
- **Buddy System（伙伴系统）**：按 2 的幂次切分物理连续块（请求 21KB 向上取整分 **32KB**），不足时二分分裂，释放时若伙伴空闲自动合并；缺点是有内部碎片。
- **Slab Allocator**：为固定类型内核对象（PCB、inode）预建缓存——层级 **`Cache → Slab（1 或多页）→ Object`**，分配释放极快且几乎**零内部碎片**。

<SectionPractice section="memory-vm" />
