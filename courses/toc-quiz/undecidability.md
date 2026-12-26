# 判定问题、归约与复杂性概览

::: info 本章核心清单（朋辈第 4 讲 + 前瞻复杂性 + 课堂补充 · 考试绝对核心！）
1. 理解 **Church–Turing 公理**（并非定理）、对象**编码**、**三带 UTM**，以及 **停机问题 $H$ 与对角线矩阵 $H_d$**。
2. 彻底掌握**映射归约 $A \le B$ 的方向性**（含朋辈思考题 $A_{\text{REC}} \le \{a\}$）、**停机变体 $A_1/A_2/A_3$**（区分全停机 $\text{TOT}_{\text{TM}}$ 与全接受 $\text{ALL}_{\text{TM}}$）以及“为何不能写 `if M halts on w` 而必须截断步数”。
3. 掌握 **Rice 定理**（仅证不可判定）与 **Rice–Shapiro 定理**（单调有限支撑 + 有限见证族可有效枚举），熟背 **DFA / CFG / TM 判定问题全景表**。
4. 补齐课堂**维恩图**、**Turing 可枚举 vs 字典序可枚举**、**鸽巢原理有界空间/步数可判定**以及前瞻中的**计算复杂性（$P, NP, \le_P, \text{NPC}$）**。
:::

::: tip 本章回听定位（2026-12-12 朋辈辅学 · 1:29:42，主讲可判定性）
- **证明题优先回听**：`03:45` **规约方向** · `10:16` **可数性与停机问题** · `14:06` **对角线证明** · `23:58` **规约例题**。
- **全章完整时间点**：`00:08` 图灵机编码 · `03:45` 规约方向 · `10:16` 可数性与停机问题 · `14:06` 对角线证明 · `23:58` 规约例题 · `45:41` **Rice 定理与半判定性** · `1:07:26` 正则语言和上下文无关语言的判定问题（另见 `2026-10-24` 前瞻 `40:01` 不可判定性与规约、`48:25` 复杂性概览）。
:::

## 1. 判定问题基础、UTM 与停机问题对角线 {#church–turing-论题与通用图灵机-utm}

> **一句话记住**：机器编码可数、语言集合不可数 $\implies$ 必有非 R.E. 语言；三带 UTM 证明 $H$ 是 R.E.，对角线 $H_d$ 证明 $H$ 非递归且 $\overline{H}$ 非 R.E.！

- **Church–Turing 公理（Thesis，非定理）**：自然数函数能用确定性有限时间有效过程计算 $\iff$ 能被图灵机计算。因为“直观有效计算”非公理化概念，不可形式证明。
- **编码（Encoding）**：FA、RE、CFG、PDA、TM 均由有限个有限集合组成，故均可编码为字符串 `"O"`（或 $\langle O\rangle$）。问题可判定 $\iff$ 编码得到的语言是 REC；可半判定 $\iff$ 编码语言是 R.E.。
- **三带通用图灵机（UTM，朋辈 1.3 & 24–25 期末大题）**：$U(\text{“}M\text{”}\text{“}w\text{”}) = \text{“}M(w)\text{”}$。
  - **带 1**：模拟 $M$ 的纸带编码；**带 2**：存放 `"M"`（转移表）；**带 3**：存放 $M$ 当前状态编码。
  - **意义**：分离程序与硬件，并直接充当停机语言 $H$ 的半判定器。
- **停机问题与对角线表（朋辈 1.5）**：
  - $H = \{\text{“}M\text{”}\text{“}w\text{”} : M \text{ 在 } w \text{ 上停机}\}$ —— **R.E. 但非 REC**；
  - $H_d = \overline{H_1} = \{\text{“}M\text{”} : M \text{ 在 “}M\text{” 上不停机}\}$ —— **co-R.E. 但非 R.E.**！把所有图灵机排成行、所有编码排成列，表项 $(i, j)$ 表示 $M_i$ 是否接受 `"M_j"`，将主对角线逐位取反就是 $H_d$，它不可能等于任何一行 $L(M_k)$！

### 必背维恩图：REC / R.E. / co-R.E. / 双非区域 {#停机问题与-rec-r-e-co-r-e-维恩图}

<div class="dia"><svg viewBox="0 0 560 286" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="544" height="270" rx="12" class="box"/>
  <text x="24" y="32" font-size="12" font-weight="bold">所有语言 2^(Σ*)（不可数）</text>
  <ellipse cx="206" cy="144" rx="152" ry="86" class="node" fill-opacity="0.22" stroke-width="1.8"/>
  <ellipse cx="354" cy="144" rx="152" ry="86" class="node" fill-opacity="0.14" stroke-dasharray="6 3" stroke-width="1.8"/>
  <text x="122" y="96" text-anchor="middle" font-size="13" font-weight="bold">R.E.（可半判定）</text>
  <text x="122" y="124" text-anchor="middle" font-size="12">H, H₁, H_e</text>
  <text x="122" y="144" text-anchor="middle" font-size="11">SOME_TM</text>
  <text x="122" y="164" text-anchor="middle" font-size="11">L(M₁) ∩ L(M₂) ≠ ∅</text>
  <text x="438" y="96" text-anchor="middle" font-size="13" font-weight="bold">co-R.E.（补可半判定）</text>
  <text x="438" y="124" text-anchor="middle" font-size="12">H̄, H̄₁, H̄_e</text>
  <text x="438" y="144" text-anchor="middle" font-size="11">EMPTY_TM</text>
  <text x="438" y="164" text-anchor="middle" font-size="11">ALL_CFG, EQ_CFG</text>
  <text x="280" y="96" text-anchor="middle" font-size="13" font-weight="bold">REC（可判定）</text>
  <rect x="228" y="108" width="104" height="82" rx="8" class="node" stroke-width="1.4"/>
  <text x="280" y="128" text-anchor="middle" font-size="11" font-weight="bold">P ⊆ NP ⊆ REC</text>
  <text x="280" y="147" text-anchor="middle" font-size="11">RL ⊂ CFL</text>
  <text x="280" y="165" text-anchor="middle" font-size="11">A_DFA, E_DFA</text>
  <text x="280" y="182" text-anchor="middle" font-size="11">A_CFG, E_CFG</text>
  <text x="280" y="256" text-anchor="middle" font-size="11" font-weight="bold">双非：TOT_TM(A₃)、ALL_TM、EQ_TM、FIN_TM、REG_TM、CFL_TM、REC_TM</text>
</svg></div>

## 2. 映射归约 $A \le B$ 与停机三大变体 {#映射归约-mapping-reduction-与方向铁律}

> **一句话记住**：$A \le B$ 表示“**$A$ 不比 $B$ 难**”（简单向左传、困难向右传），且 $A \le B \iff \overline{A} \le \overline{B}$；写归约绝不能在变换函数里等 $M(w)$ 停机！

**定义**：$A \le B \iff$ 存在**总停机的可计算函数** $f: \Sigma^* \to \Sigma^*$ 使得 $\forall w,\ w \in A \iff f(w) \in B$。
- **四条传递铁律**：$B\text{ 递归}\Rightarrow A\text{ 递归}$；$B\text{ R.E.}\Rightarrow A\text{ R.E.}$；$A\text{ 非递归}\Rightarrow B\text{ 非递归}$；$A\text{ 非 R.E.}\Rightarrow B\text{ 非 R.E.}$。
- **朋辈经典思考题（1.2 节 · 彻底悟透归约）**：设 $A$ 是递归语言（比如很复杂的 $\{a^n b^n c^n\}$），$B = \{a\}$ 是超简单的正则语言，有 $A \le B$ 吗？**有！** 因为 $A$ 递归，我们可以直接造可计算函数 $f(w)$：先调用 $A$ 的判定器，若 $w\in A$ 输出 `a`，否则输出 `b`！这说明**任何递归语言都能归约到任何非平凡（非空非全）语言**——可计算归约不分辨“容易问题”的内部差别，只用来把**不可判定/非 R.E. 的困难向右传递**！

### 停机问题三大变体（朋辈 1.6 核心构造）

| 变体语言 | 准确分类 | 构造精髓 |
| :--- | :---: | :--- |
| **$A_1 = H_e$**（$M$ 在空串 $e$ 上停机） | **R.E. 非 REC** | 显然 R.E.；归约 $H \le A_1$：对 `"M""w"` 构造 $M'(u)$ 忽略 $u$ 直接运行 $M(w)$。 |
| **$A_2 = \text{SOME}_{\text{TM}}$**（存在某输入使 $M$ 停机） | **R.E. 非 REC** | 用**交错模拟（Dovetailing）**证 R.E.：第 $i$ 轮对前 $i$ 个串 $w_1,\dots,w_i$ 各跑 $i$ 步，任一停机就停机；同上 $H \le A_2$ 证非 REC。 |
| **$A_3 = \text{TOT}_{\text{TM}}$**（对所有输入都停机；另记全接受 $\text{ALL}_{\text{TM}}=\{\langle M\rangle : L(M)=\Sigma^*\}$） | **非 R.E.**（且非 co-R.E.） | 归约 $\overline{H} \le A_3$：构造 $M'("u")$——若 $M$ 在 $w$ 上**在 $u$ 步内停机**则死循环，否则停机！注：在“停机即接受”的半判定模型下二者重合，但在区分接受/拒绝时须区分全停机 $\text{TOT}_{\text{TM}}$ 与全接受 $\text{ALL}_{\text{TM}}$（两者均非 R.E. 且非 co-R.E.）。 |

::: danger 朋辈 1.6 致命排错：构造 $A_3$（$\text{TOT}_{\text{TM}}$）时为什么绝不能写 `if M halts on w: loop else: halt`？
因为“$M$ 在 $w$ 上是否停机”本身就是**不可判定**的！$M'$ 在运行过程中根本无法在有限步内判断 `else` 分支何时触发（如果 $M(w)$ 不停机，$M'$ 就会卡死在 `if` 里永远到不了 `else: halt`！）。必须把条件改成**有界步数检查** `if M halts on w within u steps`——这是**可数无穷个可判定检查规约到不停机**的万能神技！
:::

## 3. 证明方法、Rice 定理与 Rice–Shapiro 定理 {#可枚举性、rice-定理与判定问题全景}

> **一句话记住**：**能造算法 = REC**；**有有限正例就能停机 = R.E.**；**要穷尽无穷多输入 = Not R.E.**！Rice 定理只能证 **Not REC**；**Rice–Shapiro 定理**指出语义索引集是 R.E. 当且仅当“单调有限支撑 **且** 有限见证族可有效枚举”！

- **Rice 定理（朋辈 2.3）**：设 $\mathcal{C}$ 是 R.E. 语言的**非空真子集**（即非平凡语义性质，只依赖 $L(M)$ 不依赖机器写法），则 $\{\text{“}M\text{”} : L(M) \in \mathcal{C}\}$ **不可判定（Not REC）**。
  - **禁区**：不适用于语法/资源性质（状态数 $\le 3$、步数 $\le 1000$、空间 $\le 100$ 格）；不适用于平凡性质（恒真 $\Sigma^*$、恒假 $\emptyset$）；**绝不能用 Rice 定理直接证 Not R.E.**！
- **Rice–Shapiro 定理（朋辈 2.3 · 精确充要条件）**：
  索引集 $\{\text{“}M\text{”} : L(M) \in \mathcal{C}\}$ 是 **R.E.**（半可判定），**当且仅当同时满足**：
  1. **单调且有限支撑（必要条件）**：对任意 R.E. 语言 $L$，
     $\displaystyle L \in \mathcal{C} \iff \text{存在有限语言 } F \subseteq L \text{ 使得 } F \in \mathcal{C}$
  2. **有限见证族可有效枚举（补齐充分性）**：满足该性质的所有有限语言编码集合 $\mathcal{F}_{\mathcal{C}} = \{\langle F\rangle : F \text{ 有限且 } F \in \mathcal{C}\}$ 本身是 **R.E.（可有效枚举）**的！
  - **为何缺第 2 条不充分？** 反例：取 $\mathcal{C} = \{L : L \cap \overline{H} \neq \emptyset\}$，它显然单调且每个成员都有单点有限见证 $\{w\}\ (w\in \overline{H})$，但有限见证族不可有效枚举，故其索引集**并非 R.E.**！
  - **秒判用法**：
    - 证 **R.E. 非 REC**：$|L(M)| \ge 3$ 既满足单调有限支撑（3 元有限子集），且所有 3 元有限集显然可有效枚举 $\implies$ **R.E. 非 REC**；
    - 排除 **R.E.（Not R.E.）**：$|L(M)| \le 3$、$L(M)=\emptyset$、$L(M)$ 有限、$L(M)$ 正则往里加串会破坏条件（**不单调**），$L(M)$ 无穷则无有限见证，直接违反必要条件 $\implies$ **立刻锁定 Not R.E.**（考试写证明时再老实用 $\overline{H} \le L$ 写出正式归约！）。

### 不可判定题一图秒杀决策树（高清 SVG）

<div class="dia"><svg viewBox="0 0 760 286" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-ud" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="14" y="106" width="144" height="68" rx="10" class="node hl"/>
  <text x="86" y="133" text-anchor="middle" font-size="12.5" font-weight="bold">判断语言分类</text>
  <text x="86" y="153" text-anchor="middle" font-size="11">{⟨M⟩ : P(M)}</text>
  <path d="M158,122 C188,122 188,46 218,46" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M158,140 L218,140" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M158,158 C188,158 188,226 218,226" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="220" y="16" width="218" height="60" rx="8" class="node"/>
  <text x="329" y="39" text-anchor="middle" font-size="12" font-weight="bold">① 语法或有界资源限制？</text>
  <text x="329" y="58" text-anchor="middle" font-size="10.5" class="small">|K|≤3 · |⟨M⟩|&lt;1000 · ≤k步 · ≤100格</text>
  <line x1="438" y1="46" x2="478" y2="46" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="480" y="16" width="266" height="60" rx="8" class="node hl"/>
  <text x="613" y="39" text-anchor="middle" font-size="12" font-weight="bold">通常为 REC（可判定）</text>
  <text x="613" y="58" text-anchor="middle" font-size="10.5">Rice 不适用！靠有限枚举或鸽巢原理</text>
  <rect x="220" y="110" width="218" height="60" rx="8" class="node"/>
  <text x="329" y="133" text-anchor="middle" font-size="12" font-weight="bold">② 语义性质但恒真或恒假？</text>
  <text x="329" y="152" text-anchor="middle" font-size="10.5" class="small">L 可数 · 唯一 TM · ∃x∈L 或 y∉L</text>
  <line x1="438" y1="140" x2="478" y2="140" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="480" y="110" width="266" height="60" rx="8" class="node hl"/>
  <text x="613" y="133" text-anchor="middle" font-size="12" font-weight="bold">平凡性质 → REC（Σ* 或 ∅）</text>
  <text x="613" y="152" text-anchor="middle" font-size="10.5">做题第一步必查，防掉进空集/全集坑</text>
  <rect x="220" y="196" width="218" height="60" rx="8" class="node wn"/>
  <text x="329" y="219" text-anchor="middle" font-size="12" font-weight="bold">③ 非平凡语义性质（Rice 生效）</text>
  <text x="329" y="238" text-anchor="middle" font-size="10.5">已确定 Not REC → 查有限见证</text>
  <path d="M438,214 C460,214 460,204 478,204" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M438,238 C460,238 460,254 478,254" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="480" y="182" width="266" height="42" rx="7" class="box"/>
  <text x="613" y="200" text-anchor="middle" font-size="11" font-weight="bold">单调有限见证且可枚举 → R.E. 非 REC</text>
  <text x="613" y="216" text-anchor="middle" font-size="10.5" class="small">交错模拟证 R.E. + H ≤ L 证非 REC</text>
  <rect x="480" y="232" width="266" height="42" rx="7" class="box"/>
  <text x="613" y="250" text-anchor="middle" font-size="10.5" font-weight="bold">非单调 / 无有限见证 / 不可枚举 → Not R.E.</text>
  <text x="613" y="266" text-anchor="middle" font-size="10.5" class="small">直接从 H̄ 归约（H̄ ≤ L）一步证毕</text>
</svg></div>

::: danger 课堂高频反转：有界步数 & 有界空间是 REC！
- **有界空间（Quiz 2 第 15 题）**：判断 $M$ 在空输入上是否访问超过 $100$ 个纸带格 → **REC**！不出前 100 格的总格局数有限（$\alpha = |K|\cdot|\Sigma|^{100}\cdot 100$），由**鸽巢原理**跑满 $\alpha+1$ 步仍未越界必已循环！
- **有界步数**：判断是否存在 $w$ 使 $M$ 在 $1000$ 步内停机 → **REC**（1000 步最多看前 1000 格，有限枚举即可）！
- **对比陷阱**：判断是否存在 $|w|\le 100$ 使 $M(w)$ 停机 → **R.E. 非 REC**（输入短但步数无界！）。
:::

## 4. 正则 / CFG / 图灵机判定问题全景（朋辈 2.4–2.6）

| 问题类型 | DFA / 正则（**全可判定**） | CFG / PDA（**三可三不可**） | 图灵机 / 无限制文法 |
| :--- | :--- | :--- | :--- |
| **成员性** $w\in L$ | $A_{\text{DFA}}, A_{\text{NFA}}, A_{\text{REX}}$ → **REC** | $A_{\text{CFG}}, A_{\text{PDA}}$ → **REC** | $H$ / 无限制文法成员性 → **R.E. 非 REC** |
| **空性** $L=\emptyset$ | $E_{\text{DFA}}$（可达 BFS）→ **REC** | $E_{\text{CFG}}, E_{\text{PDA}}$（标可产终结符）→ **REC** | $\text{EMPTY}_{\text{TM}}$ → **co-R.E. 非 R.E.**（$\text{SOME}_{\text{TM}}$ 在 R.E.） |
| **有限性** $\lvert L\rvert <\infty$ | 判路径上有无环 → **REC** | CNF 去无用符判环 → **REC** | $\text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}$ → **双非**（既非 R.E. 也非 co-R.E.） |
| **全集性 / 全停机** | $\text{ALL}_{\text{DFA}}$（取补判空）→ **REC** | $\text{ALL}_{\text{CFG}}$（$L=\Sigma^*$）→ **co-R.E. 非 R.E.**（借交替反转计算历史串 $\overline{L_M}$ 证 $\overline{A_{\text{TM}}}\le \text{ALL}_{\text{CFG}}$） | 全接受 $\text{ALL}_{\text{TM}}$（$L=\Sigma^*$）与全停机 $\text{TOT}_{\text{TM}}$（$A_3$）均 **双非** |
| **等价性** $L_1=L_2$ | $\text{EQ}_{\text{DFA}}$（对称差判空）→ **REC** | $\text{EQ}_{\text{CFG}}$（$\text{ALL}_{\text{CFG}}\le \text{EQ}_{\text{CFG}}$）→ **co-R.E. 非 R.E.** | $\text{EQ}_{\text{TM}}$ → **双非** |
| **交集空性 / 正则性** | 交集空性 → **REC** | $L(G_1)\cap L(G_2)=\emptyset$ → **co-R.E. 非 R.E.** | $R_{\text{TM}}, \text{CF}_{\text{TM}}, \text{REC}_{\text{TM}}$ → **双非**（均满足 $\overline{H}\le L$ 且 $\overline{H}\le \overline{L}$！） |

### 关键证明备忘（朋辈 2.6 · 证 $R_{\text{TM}}$ 与 $\overline{R_{\text{TM}}}$ 均非 R.E.）

- **证 $\overline{H} \le R_{\text{TM}}$**：构造 $M'(x)$ 先模拟 $M(w)$，若停机再检查 $x \in \{0^n 1^n\}$。不停机得 $\emptyset$（正则），停机得 $\{0^n 1^n\}$（非正则）！
- **证 $\overline{H} \le \overline{R_{\text{TM}}}$**：构造 $M'(x)$ 先查 $x$ 是否形如 $0^n 1^n$（否则拒绝），再模拟 $M(w)$ 至多 $n$ 步，若停机就拒绝，否则接受！不停机得 $\{0^n 1^n\}$（非正则），在 $k$ 步停机只剩有限个 $n<k$ 的串（正则）！

## 5. 【课堂与前瞻补充】可枚举性与计算复杂性概览

> **一句话记住**：无序可枚举 $\equiv$ R.E.，字典序递增可枚举 $\equiv$ REC；$P \subseteq NP \subseteq \text{REC}$（全部都是可判定问题！）。

1. **图灵可枚举性等价定理（课本 5.5 节）**：
   - **Turing-Enumerable（允许无序与重复）$\iff$ R.E.**（靠交错模拟枚举器互转）；
   - **Lexicographically Enumerable（按字典序严格递增枚举）$\iff$ REC**（吐出超过 $w$ 的串即可立刻停机拒绝；推论：任意无穷 R.E. 语言必含无穷 REC 子语言！）。
2. **计算复杂性概览（朋辈课程前瞻 2.5 节 & 12 月 1 日课堂；回听见 `2026-10-24` `48:25`）**：
   - **$P$**：标准确定性图灵机在**多项式时间**内判定的语言类；对补、连接等封闭（$A,B\in P \Rightarrow AB\in P, \overline{A}\in P$）。
   - **$NP$**：标准**非确定性图灵机（NTM）**在多项式时间内判定的语言类（等价于：DTM 多项式时间**可验证**）；已知 $P \subseteq NP \subseteq \text{REC}$，$P = NP$ 与否尚无定论；且 $A,B\in NP \Rightarrow AB\in NP$。
   - **多项式归约 $A \le_P B$ 与 $NP$-完全（NPC）**：若存在多项式时间可计算归约 $f$ 使 $w\in A \iff f(w)\in B$，记 $A \le_P B$。若 $C \in NP$ 且对所有 $A\in NP$ 有 $A \le_P C$，则称 $C \in \text{NPC}$（代表：**SAT、极大团、顶点覆盖**）；传递性：$A\in \text{NPC},\ B\in NP,\ A\le_P B \implies B\in \text{NPC}$。

<SectionPractice section="undecidability" />
