# Sv39 页表与虚拟内存

来源：多级页表课堂、Lab 3 `vm.c`、Lab 5 `do_fork`、24–25 笔试大题三与 Q27。

::: info 本章核心清单（12/22 晚正式通知：内存地址翻译作为 Bonus 题）
1. 理解为什么引入虚拟内存、4 KiB 分页以及 RISC-V **Sv39 三级页表**（9+9+9+12 位切分与 8 字节 PTE），同时能类推到任意页大小与级数。
2. 牢记两组核心位运算：提取页号 `(va >> (12 + 9*l)) & 0x1ff`；写 PTE `((pa >> 12) << 10) | flags` 与解 PTE `(pte >> 10) << 12`。
3. 熟练写出 10 行级**只查表不分配的 `walk_4k`**（最契合“内存地址翻译”Bonus）与 **缺中级页表则分配的 `create_mapping`**，分清何时需要加减 `PA2VA_OFFSET`（**不考 `head.S` / `sfence.vma` 汇编手写**）。
4. 页面置换（OPT / LRU / Clock）作为理论考备用，上机考 Bonus 已明确聚焦内存地址翻译。
:::

## 为什么要有虚拟内存、分页和 Sv39 三级页表？

> **一句话记住**：为了隔离不同进程的内存并省下页表空间，RISC-V Sv39 把 4 KiB 作为最小映射单位，把 27 位虚拟页号拆成三段各 9 位的索引（`VPN[2..0]`），查三级页表把虚拟页号换成物理页号，低 12 位页内偏移原样不变。

### 1. 从物理地址到分页：为什么要把地址切成“页号 + 偏移”？

如果所有程序都直接读写内存条上的真实地址——**PA（Physical Address，物理地址）**，两个程序很容易互相覆盖数据，而且必须为每个程序找到一整块连续的物理内存。操作系统因此引入了一层间接映射：程序和 CPU 指令中看到的都是各自独立的 **VA（Virtual Address，虚拟地址）**，每次访存时由硬件 **MMU（Memory Management Unit，内存管理单元）** 查表翻译成对应的物理地址 `PA`。

如果按“每 1 个字节”记录一条映射，映射表本身会比内存条大很多倍。因此操作系统把虚拟空间和物理内存都按固定大小 **4 KiB（4096 = $2^{12}$ 字节）** 切成等大的块：
- 虚拟地址空间里的一块 4 KiB 叫 **Page（页）**；物理内存里的一块 4 KiB 叫 **Frame（物理帧）**。
- 一个地址内部第几个字节的位置叫 **Page Offset（页内偏移）**，因为 $4096 = 2^{12}$，所以它占最低的 **12 位（bit 11..0）**。整页搬移时，页内相对位置不变，**低 12 位在翻译前后原样照抄**。
- 高位剩下的部分用来区分“这是第几页”：虚拟地址的高位叫 **VPN（Virtual Page Number，虚拟页号）**，物理地址的高位叫 **PPN（Physical Page Number，物理页号，`PA >> 12`）**。翻译的本质就是：**查表把 `VPN` 换成 `PPN`，再拼上原来的低 12 位 `Page Offset`**。

### 2. 为什么 Sv39 要拆成“三级页表”？

在 64 位 RISC-V 的 **Sv39（39-bit Virtual Addressing，39 位虚拟寻址分页模式）** 中，虚拟地址虽然存在 64 位寄存器里，但只有低 39 位有效（高 25 位与第 38 位保持一致，全 0 为用户空间，全 1 为内核空间）。去掉 12 位页内偏移后，**VPN 一共占 27 位**。

如果只建一张巨大的单级数组表，需要 $2^{27}$ 条表项；每条 **PTE（Page Table Entry，页表项，记录一页映射关系和权限的 64 位记录）** 占 **8 字节**，单是给 1 个进程建页表就要吃掉 $2^{27} \times 8\text{ B} = 1\text{ GiB}$ 内存，而大部分进程只用到其中极小一部分虚拟地址。

**三级页表的解法（时间换空间）**：把 27 位 VPN 均分成三段，每段 **9 位**，从高到低记作 `VPN[2]`（根级，bit 38..30）、`VPN[1]`（中间级，bit 29..21）、`VPN[0]`（末级，bit 20..12）。
- 每一级页表只有 $2^9 = 512$ 项，每项 8 字节，整张表 $512 \times 8 = 4096\text{ B}$，**恰好塞进 1 个 4 KiB 物理页**。
- 没有用到的地址区间，下级页表根本不需要分配，极大节省内存。
- 根页表的物理页号存放在硬件控制寄存器 **`satp`（Supervisor Address Translation and Protection Register，监管态地址转换与保护寄存器）** 中（同时将 `MODE` 字段设为 `8` 表示启用 Sv39）。

### 3. 页表项（PTE）里的 64 位是怎么排的？

一条 64 位 PTE 从低到高分成三部分：
- **bit 0..9（低 10 位标志位）**：
  - `V`（Valid，bit 0 = `0x1`）：有效位。`V = 0` 表示该表项无效（未映射），访问会触发 **Page Fault（缺页异常）**。
  - `R / W / X`（Readable / Writable / Executable，bit 1/2/3 = `0x2 / 0x4 / 0x8`）：读、写、执行权限位。它们同时决定了表项的身份：
    - 当 `V = 1` 且 **`R = W = X = 0`** 时，这是 **Non-leaf PTE（非叶子目录项）**，里面的 `PPN` 指向**下一级页表的物理基址**。
    - 当 `V = 1` 且 **`R = 1` 或 `X = 1`** 时，这是 **Leaf PTE（叶子表项）**，里面的 `PPN` 指向**最终数据/代码所在的物理页基址**。
    - 当 `V = 1` 且 **`R = 0, W = 1`**（只写不可读）时，RISC-V 规范明确规定这是**保留非法组合**，必须报错。
  - `U / G / A / D / RSW`（bit 4..9）：用户态可访问、全局页、访问位、脏位、软件保留位。
- **bit 10..53（44 位 `PPN`）**：存放目标页的物理页号。注意：在物理地址里 PPN 从 **bit 12** 开始，但在 PTE 里低 10 位给了标志位，所以 PPN 从 **bit 10** 开始——这就是为什么写回和解出必须做移位换算。
- **bit 54..63（高 10 位保留位）**：硬件要求必须全为 `0`，非零即非法。

把上面这些位宽画成下面两行对齐图，就能把所有公式一眼记死：

<div class="dia">
  <svg viewBox="0 0 560 272" role="img" aria-label="RISC-V Sv39 Virtual Address and PTE bit layout">
    <text x="16" y="20" class="ttl">1. Sv39 虚拟地址 VA（低 39 位有效，高 25 位为符号扩展）</text>
    <text x="20" y="37" class="mono small">63..39</text>
    <text x="115" y="37" class="mono small">38..30</text>
    <text x="215" y="37" class="mono small">29..21</text>
    <text x="315" y="37" class="mono small">20..12</text>
    <text x="435" y="37" class="mono small">11..0</text>
    <rect x="20" y="42" width="85" height="36" class="node ghost"/>
    <text x="62" y="65" text-anchor="middle" class="mono small">Sign Ext</text>
    <rect x="105" y="42" width="100" height="36" class="node hl"/>
    <text x="155" y="65" text-anchor="middle" class="mono atxt">VPN[2] (9b)</text>
    <rect x="205" y="42" width="100" height="36" class="node hl"/>
    <text x="255" y="65" text-anchor="middle" class="mono atxt">VPN[1] (9b)</text>
    <rect x="305" y="42" width="100" height="36" class="node hl"/>
    <text x="355" y="65" text-anchor="middle" class="mono atxt">VPN[0] (9b)</text>
    <rect x="405" y="42" width="135" height="36" class="node"/>
    <text x="472" y="65" text-anchor="middle" class="mono">Offset (12b)</text>
    <text x="16" y="108" class="ttl">2. Sv39 页表项 PTE（64 位 = 8 字节；PPN 从 bit 10 开始，不是 bit 12）</text>
    <text x="20" y="125" class="mono small">63..54</text>
    <text x="145" y="125" class="mono small">53..10 (44 bits)</text>
    <text x="348" y="125" class="mono small">9..8</text>
    <text x="392" y="125" class="mono small">7 6 5 4 3 2 1 0</text>
    <rect x="20" y="130" width="76" height="38" class="node ghost"/>
    <text x="58" y="154" text-anchor="middle" class="mono small">Resv(0)</text>
    <rect x="96" y="130" width="244" height="38" class="node hl"/>
    <text x="218" y="154" text-anchor="middle" class="mono atxt">PPN = PA &gt;&gt; 12</text>
    <rect x="340" y="130" width="44" height="38" class="node"/>
    <text x="362" y="154" text-anchor="middle" class="mono small">RSW</text>
    <rect x="384" y="130" width="20" height="38" class="cell"/><text x="394" y="154" text-anchor="middle" class="mono small">D</text>
    <rect x="404" y="130" width="20" height="38" class="cell"/><text x="414" y="154" text-anchor="middle" class="mono small">A</text>
    <rect x="424" y="130" width="20" height="38" class="cell"/><text x="434" y="154" text-anchor="middle" class="mono small">G</text>
    <rect x="444" y="130" width="20" height="38" class="cell"/><text x="454" y="154" text-anchor="middle" class="mono small">U</text>
    <rect x="464" y="130" width="20" height="38" class="cell hl"/><text x="474" y="154" text-anchor="middle" class="mono small atxt">X</text>
    <rect x="484" y="130" width="20" height="38" class="cell hl"/><text x="494" y="154" text-anchor="middle" class="mono small atxt">W</text>
    <rect x="504" y="130" width="20" height="38" class="cell hl"/><text x="514" y="154" text-anchor="middle" class="mono small atxt">R</text>
    <rect x="524" y="130" width="20" height="38" class="cell wn"/><text x="534" y="154" text-anchor="middle" class="mono small wtxt">V</text>
    <rect x="20" y="182" width="524" height="76" rx="6" class="box"/>
    <text x="32" y="203" class="mono small">掩码：V=0x1(bit0)  R=0x2(bit1)  W=0x4(bit2)  X=0x8(bit3)  U=0x10(bit4)</text>
    <text x="32" y="224" class="mono small wtxt">非法判定：V==0 无效；(W==1 &amp;&amp; R==0) 硬件保留非法；bit 63..54 非零非法</text>
    <text x="32" y="245" class="mono small atxt">角色判定：V==1 且 R=W=X=0 为中间目录项；(R|X)!=0 为叶子映射项</text>
  </svg>
</div>

$$\text{VPN}[l] = (\text{VA} \gg (12 + 9l))\ \&\ \texttt{0x1ff},\quad \text{PTE\_addr} = \text{table\_base} + 8 \times \text{VPN}[l]$$

> **通用多级页表换算（防题目微调参数）**：若题目改变页大小 `PGSIZE` 或表项字节数 `PTE_SIZE`（例如改成 32 位二级页表），记住三条通用公式即可现场推出位宽——页内偏移位数 = $\log_2(\text{PGSIZE})$，单页表项数 = $\text{PGSIZE} / \text{PTE\_SIZE}$，每级索引位数 = $\log_2(\text{单页表项数})$。
>
> **高频硬件/框架结构速查（不用死背，题面会给）**：
> - `satp` 寄存器（64 位）：`[63:60]` 为 `MODE`（Sv39 填 `8`），`[59:44]` 为 `ASID`（填 `0`），`[43:0]` 为根页表物理页号 `root_pa >> 12`。
> - PTA 稀疏内存模拟常用结构：`struct entry { uint64_t address; uint64_t value; };`（`address` 是某条 PTE 所在的物理字节地址，`value` 是该处存放的 64 位 PTE 内容）。

::: danger 位运算头号杀手
- **写反移位**：写 PTE 是 `((pa >> 12) << 10) | flags`；解 PTE 是 `(pte >> 10) << 12`。误写成 `pte & ~0xfff` 会让物理地址缩小 4 倍。
- **分清两个地址**：“去哪里读这条 PTE”是 `table_base + 8 * vpn`（因为每条 PTE 占 8 字节）；“这条 PTE 指向哪里”是 `(pte >> 10) << 12`。
- **VPN 不存在 PTE 里**：在常规多级页表中，VPN 只是用来定位数组下标的索引，PTE 内部只存 PPN 和标志位。
:::

## 三级页表遍历（Page Table Walk：VA → PA）

> **一句话记住**：从根页表（`level = 2`）走到末级页表（`level = 0`），每一级都做相同的四步：**拆下标 → 算格子地址并读出 `pte` → 校验合法性与角色 → 对读出的 `pte` 解出下级表基址**；三层走完后把最终物理页基址与低 12 位偏移拼在一起。

### 0. 零基础完整流程（先分清符号，再走完三层）

先分清最容易混的 4 对符号（看懂这 4 条，后面的公式全部能现场推出来）：

| 符号 / 写法 | 含义 | 最常见的混淆与纠正 |
| :--- | :--- | :--- |
| **`l`** vs **`VPN[l]`** | `l` 是**层号**（`2 / 1 / 0`，三张表）；`VPN[l]` 是**格子下标**（9 位整数 `0 ~ 511`，每张表正好 512 格 × 8 字节 = 4096 B = 1 页） | 算格子偏移是 **`8 * VPN[l]`**，不是 `8 * l` |
| **`PTE_addr`** vs **`pte`** | `PTE_addr = table_base + 8 * VPN[l]` 是**去哪里读**（格子地址）；`pte` 是**从那个地址读出来的 64 位数值**（格子内容） | 只有读出来的 **`pte`** 才拿去做 `(pte >> 10) << 12`，`PTE_addr` 绝不做移位 |
| **`(pte >> 10) << 12`** vs `<< 2` / `& ~0xfff` | 物理地址中 PPN 从 bit 12 起，PTE 中低 10 位给了 Flags 所以 PPN 从 bit 10 起；先 `>> 10` **丢掉低 10 位标志位**，再 `<< 12` 归位并补 12 个 `0` | 直接 `pte << 2` 会把标志位混进地址（如 `0xc0b << 2 = 0x302c`）；直接 `pte & ~0xfff`（`~0xfff` 是高 52 位为 1、低 12 位为 0，用于清低 12 位）会把 bit 11..10 的 PPN 直接清没 |
| **`((pa >> 12) << 10) \| flags`** | 写回 PTE 时，先 `>> 12` 清掉低 12 位偏移得到纯 PPN，再 `<< 10` 空出低 10 位，最后用按位或 `\|` 把权限位（如 `V=0x1, R=0x2, X=0x8`）填进低 10 位 | 直接 `(pa >> 2) \| flags` 遇到未页对齐的 `pa` 会把偏移混进 Flags 污染权限 |

整套从虚拟地址 `VA` 翻译到物理地址 `PA` 的完整流程如下：

```mermaid
flowchart TD
    S["输入：根表基址 root 与虚拟地址 VA"] --> SPLIT["1. 拆 VA：右移 30/21/12 位再 & 0x1ff 得 VPN2/1/0；Offset = VA & 0xfff"]
    SPLIT --> INIT["初始化：table_base = root，level = 2"]
    INIT --> ADDR["2. 算格子地址：PTE_addr = table_base + 8 * vpn"]
    ADDR --> READ["3. 读取 PTE_addr 处的 64 位值 pte"]
    READ -- "查不到" --> FAIL["返回 false"]
    READ -- "读到 pte" --> CHK["4. 校验：V==1、非(W=1且R=0)、高10位==0、叶子层级匹配"]
    CHK -- "不合法" --> FAIL
    CHK -- "全部通过" --> DECODE["5. 对 pte 解出下级基址：table_base = (pte >> 10) << 12"]
    DECODE -- "level > 0（level--）" --> ADDR
    DECODE -- "level == 0（走完3级）" --> OUT["6. 拼页内偏移：PA = table_base | (VA & 0xfff)，返回 true"]
```

**真实内核指针版查页表（多中间变量清晰版，与 Lab 3 / Lab 5 内核完全一致）**：

> **考场 3 秒判断**：① 宏 `PTE_V/R/W/X` 题面顶部给了就直接用，没给用 `0x1/0x2/0x4/0x8`；② 代码框顶部给了 `PA2VA_OFFSET` 才加减它，普通 PTA 模拟题没给就**不要**加减。

```c
bool translate_va_to_pa(uint64_t *root_pgtbl, uint64_t va, uint64_t *pa_out) {
    // 1. 拆虚拟地址：三级下标 + 低 12 位页内偏移
    uint64_t vpn[3];
    vpn[0] = (va >> 12) & 0x1ff;
    vpn[1] = (va >> 21) & 0x1ff;
    vpn[2] = (va >> 30) & 0x1ff;
    uint64_t offset = va & 0xfff;

    uint64_t *cur_table = root_pgtbl;

    // 2. 逐级查第 2 级 → 第 1 级 → 第 0 级
    for (int level = 2; level >= 0; level--) {
        uint64_t idx = vpn[level];
        uint64_t pte = cur_table[idx]; // 指针下标直接读出该格 64 位表项内容

        // 3. 校验合法性（有效位 / 禁止 W=1 且 R=0 / 高 10 位必须为 0）
        bool valid    = (pte & PTE_V) != 0;
        bool bad_rw   = ((pte & PTE_W) != 0) && ((pte & PTE_R) == 0);
        bool bad_high = (pte >> 54) != 0;
        if (!valid || bad_rw || bad_high) {
            return false;
        }

        // 判断是不是叶子项：R(0x2) 或 X(0x8) 至少一位为 1
        bool is_leaf = ((pte & PTE_R) != 0) || ((pte & PTE_X) != 0);

        if (level > 0) {
            if (is_leaf) return false; // 4 KiB 映射下，中间级不能提前出现叶子
            uint64_t next_ppn = pte >> 10;
            uint64_t next_pa  = next_ppn << 12;
            uint64_t next_va  = next_pa + PA2VA_OFFSET; // 题面无 PA2VA_OFFSET 时不加
            cur_table = (uint64_t *)next_va;
        } else {
            if (!is_leaf) return false; // 末级必须是叶子
            uint64_t target_ppn     = pte >> 10;
            uint64_t target_pa_base = target_ppn << 12;
            *pa_out = target_pa_base | offset;
            return true;
        }
    }
    return false;
}
```

**PTA 稀疏数组模拟版（无指针解引用、通过 `entries[]` 按字节地址查表）**：

```c
bool walk_4k(uint64_t root, uint64_t va,
             const struct entry entries[], size_t length, uint64_t *pa) {
    uint64_t vpn[3] = {
        (va >> 12) & 0x1ff,
        (va >> 21) & 0x1ff,
        (va >> 30) & 0x1ff,
    };
    uint64_t table_base = root;

    for (int level = 2; level >= 0; --level) {
        uint64_t pte_addr = table_base + 8 * vpn[level];
        size_t pos = 0;
        while (pos < length && entries[pos].address != pte_addr) ++pos;
        if (pos == length) return false;
        uint64_t pte = entries[pos].value;

        if (!(pte & 1) || ((pte & 4) && !(pte & 2)) || (pte >> 54)) return false;
        bool is_leaf = (pte & 2) || (pte & 8);
        if (is_leaf != (level == 0)) return false;

        table_base = (pte >> 10) << 12;
    }

    *pa = table_base | (va & 0xfff);
    return true;
}
```

### 1. 用一组具体数字走完三层

假设我们要翻译 `VA = 0x80000abc`，已知根页表（Level 2）物理基址在 `0x1000`，二级页表（Level 1）在 `0x2000`，末级页表（Level 0）在 `0x3000`，最终代码页（可读可执行，权限 `V|R|X = 0xb`）位于物理页 `0xa000`。点击下方分步推演核对每一级的 `PTE_addr`、读出的 `pte` 与解出的下一级 `table_base`：

<Walkthrough
  title="分步手算：VA = 0x80000abc，根表 0x1000，二级 0x2000，三级 0x3000，目标物理页 0xa000（V|R|X）"
  :steps="[
    '拆 VA = 0x80000abc：VPN[2] = (0x80000abc >> 30) & 0x1ff = 2；VPN[1] = 0；VPN[0] = 0；Offset = 0xabc。',
    '查 Level 2 根表（0x1000）：表项位于 0x1000 + 8×2 = 0x1010，指向 0x2000（非叶子仅 V=1），编码为 ((0x2000 >> 12) << 10) | 1 = 0x801。',
    '查 Level 1 页表（0x2000）：表项位于 0x2000 + 8×0 = 0x2000，指向 0x3000（非叶子仅 V=1），编码为 (3 << 10) | 1 = 0xc01。',
    '查 Level 0 末级页表（0x3000）：表项位于 0x3000 + 8×0 = 0x3000，指向物理页 0xa000，权限 V|R|X = 0xb，编码为 (0xa << 10) | 0xb = 0x280b。',
    '拼页内偏移：((0x280b >> 10) << 12) | 0xabc = 0xa000 | 0xabc = 0xaabc。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 230" role="img" aria-label="Sv39 3-level page table walk example">
      <text x="16" y="20" class="mono small">VA = 0x80000abc = 0b... 000000010 | 000000000 | 000000000 | 101010111100</text>
      <g data-show="1-">
        <rect x="20" y="34" width="110" height="32" class="node hl" data-hl="1"/>
        <text x="75" y="55" text-anchor="middle" class="mono small atxt">VPN[2] = 2</text>
        <rect x="140" y="34" width="110" height="32" class="node" data-hl="1"/>
        <text x="195" y="55" text-anchor="middle" class="mono small">VPN[1] = 0</text>
        <rect x="260" y="34" width="110" height="32" class="node" data-hl="1"/>
        <text x="315" y="55" text-anchor="middle" class="mono small">VPN[0] = 0</text>
        <rect x="380" y="34" width="160" height="32" class="node" data-hl="1,5"/>
        <text x="460" y="55" text-anchor="middle" class="mono small">Offset = 0xabc</text>
      </g>
      <g data-show="2-">
        <rect x="20" y="96" width="150" height="84" rx="6" class="box" data-hl="2"/>
        <text x="95" y="114" text-anchor="middle" class="mono small atxt">Level 2 (根表 0x1000)</text>
        <text x="95" y="134" text-anchor="middle" class="mono small">addr = 0x1000+8×2</text>
        <text x="95" y="150" text-anchor="middle" class="mono small">= 0x1010</text>
        <text x="95" y="170" text-anchor="middle" class="mono small wtxt">PTE = 0x801 (V)</text>
      </g>
      <g data-show="3-">
        <line x1="170" y1="138" x2="202" y2="138" class="arrow" marker-end="url(#ah)"/>
        <rect x="205" y="96" width="150" height="84" rx="6" class="box" data-hl="3"/>
        <text x="280" y="114" text-anchor="middle" class="mono small atxt">Level 1 (中表 0x2000)</text>
        <text x="280" y="134" text-anchor="middle" class="mono small">addr = 0x2000+8×0</text>
        <text x="280" y="150" text-anchor="middle" class="mono small">= 0x2000</text>
        <text x="280" y="170" text-anchor="middle" class="mono small wtxt">PTE = 0xc01 (V)</text>
      </g>
      <g data-show="4-">
        <line x1="355" y1="138" x2="387" y2="138" class="arrow" marker-end="url(#ah)"/>
        <rect x="390" y="96" width="150" height="84" rx="6" class="box" data-hl="4"/>
        <text x="465" y="114" text-anchor="middle" class="mono small atxt">Level 0 (叶表 0x3000)</text>
        <text x="465" y="134" text-anchor="middle" class="mono small">addr = 0x3000+8×0</text>
        <text x="465" y="150" text-anchor="middle" class="mono small">= 0x3000</text>
        <text x="465" y="170" text-anchor="middle" class="mono small wtxt">PTE = 0x280b (VRX)</text>
      </g>
      <g data-show="5-">
        <rect x="110" y="194" width="340" height="28" rx="6" class="node hl" data-hl="5"/>
        <text x="280" y="213" text-anchor="middle" class="mono atxt">PA = ((0x280b &gt;&gt; 10) &lt;&lt; 12) | 0xabc = 0xaabc</text>
      </g>
    </svg>
  </div>
</Walkthrough>

> **访存次数提示**：在没有 **TLB（Translation Lookaside Buffer，快表，硬件用来缓存近期页表翻译结果的高速缓存）** 命中时，三级页表需要查 3 次页表内存 + 1 次读取最终数据 = 共 **4 次**访存。

## `walk_4k`（只查表）vs `create_mapping`（建立映射）

> **一句话记住**：`walk_4k` 是“只读翻译”，遇到空表项必须立刻返回失败；`create_mapping` 是“写入建表”，遇到中间级空表项要调用 `kalloc()` 分配新的 4 KiB 页表页。

### 1. 为什么内核代码里会多出一个 `PA2VA_OFFSET`？

很多同学看 Lab 3 `vm.c` 时最困惑的就是加减 `PA2VA_OFFSET`。原因很简单：
- 在内核开启虚拟内存后，CPU 执行 C 代码解引用指针 `*cur` 时，**硬件会把指针值当作虚拟地址去查页表**。
- 为了让内核能方便读写任意物理内存，Lab 3 预先做了一段 **Linear Mapping（线性映射 / 直接映射）**，把所有物理地址加上固定常数偏移 `PA2VA_OFFSET` 映射到内核高地址（`VA = PA + PA2VA_OFFSET`）。
- 于是产生了两条铁律：
  1. `kalloc()` 返回给 C 代码的是**内核虚拟地址**，但写进 PTE 的必须是硬件认识的**物理页号**，所以写之前要减掉偏移：`(uint64_t)page - PA2VA_OFFSET`。
  2. 从 PTE 解出下一级页表地址 `(((*pte) >> 10) << 12)` 后，得到的是**物理地址**，C 代码想用指针 `cur[vpn]` 读写它，必须加回偏移：`+ PA2VA_OFFSET`。

| 对比项 | `walk_4k`（只查表） | `create_mapping`（建立映射） |
| :--- | :--- | :--- |
| 使用时机 | 翻译已存在的 `VA → PA` | 给一段区间 `[va, va + sz)` 建立页表映射 |
| 遇 `!(pte & PTE_V)` | 直接返回 `false`（绝不修改页表） | 中间级调 `kalloc()` 分配清零页并置 `PTE_V` |
| 权限位设置/校验 | 校验 `W && !R`、保留位和叶子层级 | 中间级仅置 `PTE_V`（`R=W=X=0`），末级写 `perm` |
| 是否加减 `PA2VA_OFFSET` | PTA 纯物理数组模拟中**不加** | Lab 3 已开分页内核中**要加减** |

```c
// Lab 3 create_mapping（多中间变量清晰版）：按 PGSIZE (4 KiB = 0x1000) 逐页建立三级映射
void create_mapping(uint64_t *root_pgtbl, uint64_t va, uint64_t pa,
                    uint64_t sz, uint64_t perm) {
    uint64_t end_va = va + sz;

    for (; va < end_va; va += PGSIZE, pa += PGSIZE) {
        // 1. 拆出三级下标
        uint64_t vpn[3];
        vpn[0] = (va >> 12) & 0x1ff;
        vpn[1] = (va >> 21) & 0x1ff;
        vpn[2] = (va >> 30) & 0x1ff;

        uint64_t *cur_table = root_pgtbl;

        // 2. 走第 2 级、第 1 级：缺中间页表就分配并填目录项
        for (int level = 2; level > 0; level--) {
            uint64_t idx = vpn[level];
            uint64_t pte = cur_table[idx];

            if ((pte & PTE_V) == 0) {
                uint64_t new_page_va = (uint64_t)kalloc();       // 分配清零新页（内核虚址）
                uint64_t new_page_pa = new_page_va - PA2VA_OFFSET; // 题面无 PA2VA_OFFSET 时不减
                uint64_t new_ppn     = new_page_pa >> 12;
                pte = (new_ppn << 10) | PTE_V;                   // 中间目录项仅置 V，R/W/X=0
                cur_table[idx] = pte;
            }

            uint64_t next_ppn = pte >> 10;
            uint64_t next_pa  = next_ppn << 12;
            uint64_t next_va  = next_pa + PA2VA_OFFSET;          // 题面无 PA2VA_OFFSET 时不加
            cur_table = (uint64_t *)next_va;
        }

        // 3. 第 0 级：pa 本身已是物理地址，直接编码写入叶子项与权限 perm
        uint64_t target_ppn = pa >> 12;
        cur_table[vpn[0]] = (target_ppn << 10) | perm;
    }
}
```

### 2. 实战对照：把 `walk` 和 `create_mapping` 串起来的 `do_fork`

在实验 `proc.c` 的 `do_fork` 中，因为采用了 **Demand Paging（按需调页，进程刚创建时不立刻分配全部物理页，等到真正访问触发缺页异常时才分配）**，父进程一段虚拟内存区域 **VMA（Virtual Memory Area，记录某段连续虚拟地址 `[vm_start, vm_end)` 及其属性的结构体）** 里只有一部分页建立了有效映射。所以 `do_fork` 先对父进程页表做**只读 walk**（遇到未映射直接跳过，绝不给父进程乱分配页），对已映射的页再申请新物理页深拷贝内容，并调 `create_mapping` 写进子进程页表：

```c
// PGROUNDDOWN(x)：向下对齐到 4 KiB 页边界（清除低 12 位）；current->pgd / child->pgd 为父/子进程根页表虚址
for (uint64_t va = PGROUNDDOWN(vma->vm_start); va < vma->vm_end; va += PGSIZE) {
    uint64_t vpn[3] = {(va >> 12) & 0x1ff, (va >> 21) & 0x1ff, (va >> 30) & 0x1ff};
    uint64_t *cur = current->pgd;
    int mapped = 1; // 标记当前 va 在父进程三级页表中是否有效映射（0 表示中途断链）
    for (int level = 2; level > 0; level--) {
        if (!(cur[vpn[level]] & PTE_V)) { mapped = 0; break; } // 只查不分配，缺页表直接退出
        cur = (uint64_t *)(((cur[vpn[level]] >> 10) << 12) + PA2VA_OFFSET);
    }
    if (!mapped || !(cur[vpn[0]] & PTE_V)) continue;           // 未映射页直接跳过
    uint64_t parent_pa = (cur[vpn[0]] >> 10) << 12;            // 解出父进程该页的物理基址
    uint64_t perm = cur[vpn[0]] & 0x1f;                        // 0x1f = 0b11111，提取低 5 位权限 V|R|W|X|U
    void *page = kalloc();                                     // 为子进程分配独立的新物理页（返回内核虚址）
    memcpy(page, (void *)(parent_pa + PA2VA_OFFSET), PGSIZE);  // 按物理页对应的内核虚址深拷贝 4 KiB 内容
    create_mapping(child->pgd, va, (uint64_t)page - PA2VA_OFFSET, PGSIZE, perm);
}
```

::: danger 环境差异提醒
PTA 独立 C 模拟题如果没有定义 `PA2VA_OFFSET`（例如用数组直接模拟物理内存），就不要凭习惯去加减偏移；一切以题目给出的函数签名和宏为准。
:::

## 课件原例：通用地址翻译原型（Ch8 PPT，Bonus 防变式）

> **一句话记住**：`ch8 Main Memory.pptx` 与 `ch9 Virtual Memory.pptx` 中**没有 Sv39 数值例题**；如果 Bonus 题不限定 RISC-V Sv39，而是照课件出通用地址翻译函数，核心就是下面 4 种不超过 10 行的“越界/有效位校验 + 地址拼接”。

### 1. 基址与界限（Dynamic Relocation，Ch8 8.13 / 8.19 / 8.23）

在最简单的连续内存分配模型里，硬件用两个寄存器保护并重定位进程地址：
- **`limit`（界限寄存器）**：当前进程合法逻辑地址的最大长度，逻辑地址 `LA` 必须满足 **`LA < limit`（严格小于，等于也越界）**。
- **`relocation` / `base`（重定位 / 基址寄存器）**：进程在物理内存中的起始地址。越界检查通过后，硬件执行 `PA = base + LA`。

课件原例：`8.19` 中 `relocation = 14000, LA = 346 → PA = 14346`；`8.13` 中 `base = 300040, limit = 120900`，合法物理区间为左闭右开 `[300040, 420940)`，最后一个合法字节是 `420939`。

### 2. 单级分页与有效位校验（Single-Level Paging，Ch8 8.31 / 8.38）

给定页大小 $2^n$（`offset_bits = n`），逻辑地址 `LA` 的高位移出页号 `p = LA >> n`（等价 `LA / 2^n`），低 `n` 位取出页内偏移 `d = LA & ((1u << n) - 1)`（等价 `LA % 2^n`），查页表得物理帧号 `f = pt[p].frame`，最终拼接 `PA = (f << n) | d`。

**Ch8 8.31 原表展开**（物理内存 32 B，页大小 4 B即 `n = 2`，页表 `[5, 6, 1, 2]`）：

| 页号 `p` | 逻辑地址 `LA` | 对应字符 | 页表帧号 `f` | 物理地址 `PA = f × 4 + d` |
| ---: | :--- | :--- | ---: | :--- |
| `0` | `0, 1, 2, 3` | `a, b, c, d` | `5` | `20, 21, 22, 23` |
| `1` | `4, 5, 6, 7` | `e, f, g, h` | `6` | `24, 25, 26, 27` |
| `2` | `8, 9, 10, 11` | `i, j, k, l` | `1` | `4, 5, 6, 7` |
| `3` | `12, 13, 14, 15` | `m, n, o, p` | `2` | `8, 9, 10, 11` |

**Ch8 8.38 保护陷阱**：页表第 0–5 项的 **valid-invalid bit（有效-无效位）** 为 `v`（合法），第 6、7 项帧号栏虽然填了 `0`，但有效位是 `i`（无效）。代码里必须先检查 `p < pt_len && pt[p].valid`，绝不能跳过有效位检查直接返回帧 0 的地址：

```c
// 单级分页地址翻译（7 行，覆盖 Ch8 8.31 与 8.38）
// 参数：la 逻辑地址，offset_bits 页内偏移位数 n（页大小 2^n），pt[0..pt_len-1] 单级页表数组，*pa 输出物理地址
struct pte { uint32_t frame; bool valid; };

bool translate_page(uint32_t la, uint32_t offset_bits,
                    const struct pte pt[], size_t pt_len, uint32_t *pa) {
    uint32_t p = la >> offset_bits;               // 高位为页号 p
    uint32_t d = la & ((1u << offset_bits) - 1u); // 低 offset_bits 位为页内偏移 d（1u 表示无符号 1）
    if (p >= pt_len || !pt[p].valid) return false; // 越界或有效位无效直接报错
    *pa = (pt[p].frame << offset_bits) | d;       // 物理帧号左移后拼上页内偏移
    return true;
}
```

### 3. 通用多级页表位宽与 4 KB / 4 MB 大页切换（Ch8 8.44–8.46 / 8.64）

只要看清题干给的每一级位宽，就用 `>>` 和掩码 `(1ULL << bits) - 1` 逐段拆出索引，逻辑与 Sv39 完全同构：

| 课件原图 | 架构 / 场景 | 从高位到低位的位宽拆分 | 代码要点 |
| :--- | :--- | :--- | :--- |
| **Ch8 8.44–8.45** | 32 位地址，1 KiB 页 | `12 (p1) / 10 (p2) / 10 (offset)` | 外层右移 20 取 12 位，内层右移 10 取 10 位 |
| **Ch8 8.46 上 / 下** | 64 位地址，4 KiB 页 | 二级 `42 / 10 / 12`；三级 `32 / 10 / 10 / 12` | 64 位移位必须用 `uint64_t` 与 `1ULL` |
| **Ch8 8.64 (Pentium)** | 32 位 4 KB 普通页 vs 4 MB 大页 | 4 KB：`10 / 10 / 12`；4 MB：`10 / 22` | 读页目录项 PDE 后先看页大小标志位：若为大页则跳过二级页表，直接把低 22 位拼作偏移 |

### 4. 分段地址翻译（Segmentation，Ch8 8.56–8.59）

分段把逻辑地址表示成二元组 `(s, d)`，其中 `s` 是 **Segment Number（段号）**，`d` 是 **Offset（段内偏移）**。硬件寄存器 **STBR（Segment-Table Base Register，段表基址寄存器）** 指向段表，**STLR（Segment-Table Length Register，段表长度寄存器）** 记录段总数。翻译前必须依次做两重越界判断：`s < STLR` 且 `d < limit[s]`，通过后再算 `PA = base[s] + d`。

**Ch8 8.59 原段表**（特别留意原表列序为 **`limit` 在前、`base` 在后**，切勿读反）：

| 段号 `s` | 段用途 | `limit`（段长） | `base`（物理基址） | 合法物理区间 `[base, base + limit)` |
| ---: | :--- | ---: | ---: | :--- |
| `0` | subroutine | `1000` | `1400` | `[1400, 2400)` |
| `1` | Sqrt | `400` | `6300` | `[6300, 6700)` |
| `2` | main program | `400` | `4300` | `[4300, 4700)` |
| `3` | stack | `1100` | `3200` | `[3200, 4300)` |
| `4` | symbol table | `1000` | `4700` | `[4700, 5700)` |

```c
// 分段地址翻译（5 行，覆盖 Ch8 8.56–8.59）
// 参数：seg 段号，offset 段内偏移，st[0..stlr-1] 段表数组（stlr 为段表总项数），*pa 输出物理地址
struct seg_desc { uint32_t limit; uint32_t base; };

bool translate_seg(uint32_t seg, uint32_t offset,
                   const struct seg_desc st[], size_t stlr, uint32_t *pa) {
    if (seg >= stlr || offset >= st[seg].limit) return false; // 段号越界或偏移 >= limit 报错
    *pa = st[seg].base + offset;
    return true;
}
```

## 备选考点：页面置换算法（OPT / LRU / Clock）

> **一句话记住**：当程序访问的页不在内存中（触发缺页）且所有物理帧都已被占满时，操作系统必须按置换策略挑一页换出到磁盘，再把新页装进来。

张治坤老师在 12 月 8 日课后曾点名过三种经典页面置换算法，它们的核心区别在于**怎么挑“牺牲页（Victim Page）”**：

1. **OPT（Optimal，最佳置换算法）**：往后看未来的访问序列，淘汰**下一次出现时间最晚**（或者以后再也不出现）的页。它能达到理论最少缺页次数，但现实系统无法预知未来，常用来做对比基准。
2. **LRU（Least Recently Used，最近最久未使用）**：用过去预测未来——为每个物理帧记录最近一次被访问的步号 `last[i]`。每次**命中（Page Hit）**时把对应帧的 `last[hit] = t` 刷新为当前步号；发生**缺页（Page Fault）**需要替换时，挑 `last[i]` 最小的那个帧换出。
3. **Clock（时钟算法 / Second Chance，二次机会算法）**：LRU 维护精确时间戳开销偏大，Clock 用环形数组加一个 1 比特引用位 `use[i]` 近似 LRU，并维护一个顺时针扫描指针 `hand`：
   - **命中时**：只需把命中帧的 `use[hit] = 1`，**绝对不要移动指针 `hand`**。
   - **缺页替换时**：从当前 `hand` 开始顺时针检查——如果 `use[hand] == 1`，说明它近期用过，给它“第二次机会”：把 `use[hand]` 清为 `0` 并前进一格；直到找到第一个 `use[hand] == 0` 的帧，把新页装入该帧、置 `use[hand] = 1`，最后把 `hand` 前进一格指向下一帧。

| 算法 | 换出策略 | 命中时动作 | C 实现要点 |
| :--- | :--- | :--- | :--- |
| **OPT** | 淘汰未来最晚再用（或不再用）的页 | 无状态更新 | 向后扫描访问串 |
| **LRU** | 淘汰 `last[i]` 最小的帧 | `last[hit] = t` | 空帧初始化 `last = -1` 会最先被选中 |
| **Clock** | 沿 `hand` 扫：`1` 清零前进，`0` 替换置 `1` 后前进 | 仅置 `use[hit] = 1`，**不动 `hand`** | `hand = (hand + 1) % frames` |

> **真题校验（24–25 Q27）**：4 个初始空帧，访问串 `1, 3, 7, 3, 4, 2, 3, 2, 6, 2, 1, 5, 6, 2, 1`：OPT 共 **7 次**缺页；LRU 与 Clock 均为 **8 次**缺页。

```c
// LRU：返回缺页总次数（frames 为物理帧总数，ref[0..n-1] 为长度 n 的页面访问序列）
// 变量：page[i] 第 i 帧当前存放的页号（-1 为空帧）；last[i] 该帧最近一次被访问的步号（-1 表示空帧）；
//       hit 命中帧下标（-1 表示未命中即缺页）；victim 被选中换出的牺牲帧下标；faults 累计缺页次数
int sim_lru(int frames, const int ref[], int n) {
    int page[64], last[64], faults = 0;
    for (int i = 0; i < frames; ++i) { page[i] = -1; last[i] = -1; }
    for (int t = 0; t < n; ++t) {
        int hit = -1;
        for (int i = 0; i < frames; ++i)
            if (page[i] == ref[t]) { hit = i; break; }
        if (hit != -1) { last[hit] = t; continue; } // 命中仅刷新最近访问步号
        faults++;
        int victim = 0;
        for (int i = 1; i < frames; ++i)
            if (last[i] < last[victim]) victim = i; // 空帧 last=-1 最小，会最先被选中
        page[victim] = ref[t]; last[victim] = t;
    }
    return faults;
}

// Clock (Second Chance)：use[i] 为第 i 帧的 1 比特引用位，hand 为顺时针扫描指针
// 规则：命中仅置 use[hit]=1 不动 hand；替换遇 1 清零前进，遇 0 装入新页置 1 后前进一格
int sim_clock(int frames, const int ref[], int n) {
    int page[64], use[64], hand = 0, faults = 0;
    for (int i = 0; i < frames; ++i) { page[i] = -1; use[i] = 0; }
    for (int t = 0; t < n; ++t) {
        int hit = -1;
        for (int i = 0; i < frames; ++i)
            if (page[i] == ref[t]) { hit = i; break; }
        if (hit != -1) { use[hit] = 1; continue; }  // 命中绝不移动 hand
        faults++;
        while (use[hand] == 1) {
            use[hand] = 0;
            hand = (hand + 1) % frames;
        }
        page[hand] = ref[t]; use[hand] = 1;
        hand = (hand + 1) % frames;
    }
    return faults;
}
```

## 核心术语速查表

| 英文原名 | 定义 |
| :--- | :--- |
| **VA / PA / MMU** | 虚拟地址 / 物理地址 / 负责硬件地址翻译的内存管理单元。 |
| **Page / Frame / Page Offset** | 4 KiB 虚拟页 / 物理帧 / 低 12 位页内偏移（翻译前后不变）。 |
| **VPN & PPN** | Sv39 虚拟页号（3 段各 9 位 `VPN[2..0]`）与物理页号（`PA >> 12`，44 位）。 |
| **PTE (Page Table Entry)** | 64 位（8 字节）页表项：bit 0..9 标志位，bit 10..53 存 PPN，bit 54..63 保留为 0。 |
| **Leaf vs Non-leaf PTE** | `V=1, R=W=X=0` 指向下级页表（目录项）；`R=1` 或 `X=1` 为最终物理页（叶子项）。 |
| **`satp` / `PA2VA_OFFSET` / TLB** | 根页表控制寄存器 / 内核线性映射偏移 / 缓存近期翻译结果的硬件快表。 |
| **Demand Paging & Page Fault** | 按需调页（用到时才分配装入）与缺页异常。 |

<SectionPractice section="vm" />
