# Sv39 页表与虚拟内存

来源：多级页表课堂、Lab 3 `vm.c`、24–25 笔试大题三。

::: info 本章核心清单
1. 背牢 Sv39 位切分：低 12 位 `Page Offset`，往上依次 9 位 `VPN[0]`、9 位 `VPN[1]`、9 位 `VPN[2]`；每个 PTE 占 **8 字节**，一页 4 KiB 放 **512 个 PTE**。
2. 精准区分两个移位：**写 PTE** 时 `(pa >> 12) << 10`；**读 PTE** 时 `(pte >> 10) << 12`。
3. 熟练区分**只查表不分配的 `walk_4k`** 与 **缺页表则分配的 `create_mapping`**，分清何时需要加减 `PA2VA_OFFSET`。
4. 作为备用，会手算与写出 OPT / LRU / Clock 页面置换算法。
:::

## 核心术语速览

| 英文原名 | 定义 |
| :--- | :--- |
| **Virtual Address (VA) & Physical Address (PA)** | 程序使用虚拟地址，MMU 查页表翻译为访问主存硬件的物理地址。 |
| **Page / Frame / Page Offset** | 4 KiB（$2^{12}$ B）切分单位；低 12 位页内偏移翻译前后原样不变。 |
| **VPN & PPN** | Sv39 虚拟页号分 3 段各 9 位（`VPN[2..0]`）；物理页号 `PPN = PA >> 12` 占 44 位。 |
| **Page Table Entry (PTE)** | 64 位（8 字节）：bit 0~9 标志位（`V,R,W,X,U,G,A,D,RSW`），bit 10~53 存 44 位 `PPN`，bit 54~63 保留为 0。 |
| **Leaf vs Non-leaf PTE** | `V=1` 且 `R=W=X=0` 指向下一级页表（目录项）；`R=1` 或 `X=1` 为最终映射（叶子项）。 |
| **`satp` & `PA2VA_OFFSET`** | `satp` 存分页模式（Sv39 为 8）与根页表 PPN；内核开启线性映射后经 `VA = PA + PA2VA_OFFSET` 访问页表。 |

## Sv39 地址格式与 PTE 位布局

> **一句话记住**：`VPN` 是查表下标（不存进 PTE），`PPN` 存在 PTE 的 bit 10~53；取下标为 `(VA >> (12 + 9*level)) & 0x1ff`，表项物理地址为 `table_base + 8 * vpn`。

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

::: danger 位运算头号杀手
- **写反移位**：写 PTE 是 `((pa >> 12) << 10) | flags`；解 PTE 是 `(pte >> 10) << 12`。误写成 `pte & ~0xfff` 会让物理地址缩小 4 倍。
- **保留组合非法**：`R = 0, W = 1`（只写不可读）属于硬件保留非法组合，遇到必须立刻判失败。
- **分清两个地址**：“去哪读这个 PTE”是 `table_base + 8 * vpn`；“这个 PTE 指向哪”是 `(pte >> 10) << 12`。
:::

## 三级页表遍历（Page Table Walk：VA → PA）

> **一句话记住**：从 `level = 2` 走到 `level = 0`，每级用 `VPN[level]` 定位 PTE，校验合法性与叶子/非叶子身份，取其 `PPN << 12` 进入下一级，最后一级拼上 `va & 0xfff` 得物理地址。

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

**只查 4 KiB 映射时的 5 条必检失败条件**：
1. 表项地址在稀疏内存中查不到（缺失）。
2. `(pte & 0x1) == 0`（有效位 `V = 0`）。
3. `((pte & 0x4) && !(pte & 0x2))`（`W = 1, R = 0` 非法）或高位保留位 `(pte >> 54) != 0`。
4. 在 `level > 0` 时遇到叶子表项 `(pte & 0xa) != 0`（大页；仅限 4 KiB 时判失败）。
5. 在 `level == 0` 时仍是目录项 `(pte & 0xa) == 0`。

## `walk_4k`（只查表）vs `create_mapping`（建立映射）

> **一句话记住**：翻译查询绝不分配新页，遇无效项直接返回失败；建立映射在中间级遇 `V == 0` 时才 `kalloc()` 分配新页表页，末级写入目标 `PPN | perm`。

| 对比项 | `walk_4k`（只查表） | `create_mapping`（建立映射） |
| :--- | :--- | :--- |
| 遇 `!(pte & PTE_V)` | 直接返回 `false`（Page Fault） | 中间级调 `kalloc()` 分配清零页并置 `PTE_V` |
| 权限位校验 | 必须校验 `W && !R`、保留位和叶子层级 | 中间级仅置 `PTE_V`（`R=W=X=0`），末级写 `perm` |
| 返回结果 | 写入 `*pa = ((pte >> 10) << 12) | (va & 0xfff)` | 按 `PGSIZE` 循环完成 `[va, va + sz)` 映射 |

```c
void create_mapping(uint64_t *pgtbl, uint64_t va, uint64_t pa, uint64_t sz, uint64_t perm) {
    uint64_t end = va + sz;
    for (; va < end; va += PGSIZE, pa += PGSIZE) {
        uint64_t vpn[3] = {(va >> 12) & 0x1ff, (va >> 21) & 0x1ff, (va >> 30) & 0x1ff};
        uint64_t *cur = pgtbl;
        for (int level = 2; level > 0; level--) {
            uint64_t *pte = &cur[vpn[level]];
            if (!(*pte & PTE_V)) {
                uint64_t *page = (uint64_t *)kalloc(); // 内核中返回虚拟地址
                *pte = ((((uint64_t)page - PA2VA_OFFSET) >> 12) << 10) | PTE_V;
            }
            cur = (uint64_t *)((((*pte) >> 10) << 12) + PA2VA_OFFSET);
        }
        cur[vpn[0]] = ((pa >> 12) << 10) | perm;
    }
}
```

::: danger 看清环境要不要加减 `PA2VA_OFFSET`
在 Lab 3 真内核里，`kalloc()` 返回内核虚拟地址，写 PTE 前要 `- PA2VA_OFFSET`，读 PTE 解引用前要 `+ PA2VA_OFFSET`。但在 PTA 纯物理数组模拟环境里**不需要**偏移——一切以题干框架代码为准。
:::

**实战对照：Lab 5 `do_fork` 中“查父进程页表 + 深拷贝到子进程”**（你实验 `proc.c` 的真实片段，一次串联 `walk` 与 `create_mapping`）：

```c
for (uint64_t va = PGROUNDDOWN(vma->vm_start); va < vma->vm_end; va += PGSIZE) {
    uint64_t vpn[3] = {(va >> 12) & 0x1ff, (va >> 21) & 0x1ff, (va >> 30) & 0x1ff};
    uint64_t *cur = current->pgd;
    int mapped = 1;
    for (int level = 2; level > 0; level--) {
        if (!(cur[vpn[level]] & PTE_V)) { mapped = 0; break; } // 只查不分配！
        cur = (uint64_t *)(((cur[vpn[level]] >> 10) << 12) + PA2VA_OFFSET);
    }
    if (!mapped || !(cur[vpn[0]] & PTE_V)) continue;           // 未触发缺页的页跳过
    uint64_t parent_pa = (cur[vpn[0]] >> 10) << 12;
    uint64_t perm = cur[vpn[0]] & 0x1f;                        // 保留 V|R|W|X|U
    void *page = kalloc();
    memcpy(page, (void *)(parent_pa + PA2VA_OFFSET), PGSIZE);
    create_mapping(child->pgd, va, (uint64_t)page - PA2VA_OFFSET, PGSIZE, perm);
}
```

## 备用考点：页面置换算法（OPT / LRU / Clock）

> **一句话记住**：物理帧已满时，OPT 换未来最久不用，LRU 换过去最久未用，Clock 用环形指针找首个 `ref = 0` 的帧，路过 `ref = 1` 时清零给第二次机会。

| 算法 | 换出策略 | 命中时动作 | C 实现要点 |
| :--- | :--- | :--- | :--- |
| **OPT** | 淘汰下一次出现最晚（或不再出现）的页 | 无状态更新 | 需向后扫描访问串 |
| **LRU** | 淘汰 `last_used` 时间戳最小的页 | `last_used = step` | 每帧记录最近访问步号 |
| **Clock** | 顺时针扫：`ref == 1` 清零并前进；遇 `ref == 0` 替换并置 `ref = 1` 后前进 | 只把命中帧置 `ref = 1`，**不动指针 `hand`** | `hand = (hand + 1) % frames` |

> **真题校验（24–25 Q27）**：4 个初始空帧，访问串 `1, 3, 7, 3, 4, 2, 3, 2, 6, 2, 1, 5, 6, 2, 1`：OPT 共 **7 次**缺页；LRU 与 Clock 均为 **8 次**缺页。

**张治坤 12-08 点名算法 · LRU 与 Clock (Second Chance) 精简 C 模板**：

```c
// LRU：返回缺页总次数（frames 为帧数，ref[] 为长度 n 的访问串）
int sim_lru(int frames, const int ref[], int n) {
    int page[64], last[64], faults = 0;
    for (int i = 0; i < frames; ++i) { page[i] = -1; last[i] = -1; }
    for (int t = 0; t < n; ++t) {
        int hit = -1;
        for (int i = 0; i < frames; ++i)
            if (page[i] == ref[t]) { hit = i; break; }
        if (hit != -1) { last[hit] = t; continue; } // 命中仅更新时间戳
        faults++;
        int victim = 0;
        for (int i = 1; i < frames; ++i)
            if (last[i] < last[victim]) victim = i; // 空帧 last=-1 最先被选中
        page[victim] = ref[t]; last[victim] = t;
    }
    return faults;
}

// Clock (Second Chance)：命中置 use=1 不动 hand；替换遇 1 清零前进，遇 0 装入后前进
int sim_clock(int frames, const int ref[], int n) {
    int page[64], use[64], hand = 0, faults = 0;
    for (int i = 0; i < frames; ++i) { page[i] = -1; use[i] = 0; }
    for (int t = 0; t < n; ++t) {
        int hit = -1;
        for (int i = 0; i < frames; ++i)
            if (page[i] == ref[t]) { hit = i; break; }
        if (hit != -1) { use[hit] = 1; continue; }  // 命中不移动 hand！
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

<SectionPractice section="vm" />
