# 语言、有限自动机与正则表达式

::: info 本章核心清单（朋辈第 1 讲主线 + 课堂补充）
1. 掌握符号集 $\Sigma$、空串 $e$（$\varepsilon$）、字符串与语言运算（$\Sigma^*, \Sigma^+, \Sigma^n, L^*, L^+$）以及空语言 $\emptyset$ 与 $\{e\}$ 的区别。
2. 熟练读写 **DFA** 与 **NFA** 五元组及标准表示，掌握 **DFA 最小化（Myhill–Nerode 等价类划分）** 与 **NFA 转 DFA（$\varepsilon$-闭包 + 子集构造 BFS）**。
3. 打通三者等价链：**RE → NFA（Thompson 构造）**、**NFA → RE（广义 NFA 状态消除法 / $R(i,j,k)$）**，牢记正则语言**全部闭包性质（含同态与逆同态）**。
4. 掌握**正则泵引理（Pumping Theorem）**的几何直观、量词顺序与逆否反证，以及朋辈 3 大判定例题与课堂“存在性伪非正则”陷阱。
:::

::: tip 本章回听定位（2026-11-07 朋辈辅学 · 52:55）
- `01:03` 正则语言和 DFA · `04:52` DFA 最小化 · `12:58` NFA 和子集构造 · `19:43` 正则表达式与自动机互转 · `32:33` **正则性与泵引理**（另见 `2026-10-24` 前瞻 `09:21` 有限自动机）。
:::

## 1. 语言与字符串基础

> **一句话记住**：字符串是 $\Sigma$ 上有限序列，语言是字符串集合（$L \subseteq \Sigma^*$）；$\emptyset$ 是 0 个串，$\{e\}$ 是含 1 个空串的语言，且 $\emptyset^* = \{e\}$。

- **符号集（字母表）** $\Sigma$：有限符号集合。
- **字符串（String）** $w$：$\Sigma$ 中符号的有限序列；长度为 0 的唯一串是**空串** $e$（也记作 $\varepsilon$）。
  - $\Sigma^*$：所有有限长串；$\Sigma^+$：所有非空串；$\Sigma^n$：长度为 $n$ 的串。
  - 串运算：连接 $w_1 w_2$（$w_1 \circ w_2$）、反转 $w^R$、重复 $w^k$、长度 $|w|$。
- **语言（Language）** $L \subseteq \Sigma^*$：
  - 空语言 $\emptyset$（0 个元素），含空串语言 $\{e\}$（1 个元素）。
  - 语言运算：并 $L_1 \cup L_2$、交 $L_1 \cap L_2$、差 $L_1 - L_2$、连接 $L_1 L_2 = \{w_1 w_2 : w_1 \in L_1, w_2 \in L_2\}$、克林星号 $L^* = \bigcup_{i=0}^\infty L^i$（含 $L^0 = \{e\}$）、正闭包 $L^+ = L L^*$。
- **数量直觉（伏笔）**：单个语言里的串数量至多**可数**（因为 $\Sigma^*$ 可数），但当 $|\Sigma|\ge 1$ 时，$\Sigma$ 上所有语言的集合 $2^{\Sigma^*}$ 是**不可数**的！（若对集合关系、等价类、偏序与可数性还不熟，可先补读 [集合关系与可数性专题](./foundations)。）

## 2. 有限自动机（DFA、DFA 最小化、NFA 与子集构造） {#dfa、nfa-与余数自动机模型}

> **一句话记住**：DFA 每一步唯一确定，且每个正则语言都有**唯一的最小 DFA**；NFA 允许 $\varepsilon$-移动与多分支，但通过**子集构造法**与 DFA 完全等价。

### 2.1 确定性有限自动机（DFA）与标准表示

**DFA** 是五元组 $M = (K, \Sigma, \delta, s, F)$，其中 $\delta: K \times \Sigma \to K$ 是**全函数**（每个状态对每个输入字符恰有 1 条出边）。
- **配置（Configuration）**：$(q, w) \in K \times \Sigma^*$（当前状态 + 未读串）；一步转移 $(q, aw) \vdash_M (q', w)$，多步转移 $\vdash_M^*$。
- **接受条件**：$(s, w) \vdash_M^* (q, e)$ 且 $q \in F$。特别地，空串 $e \in L(M) \iff s \in F$。
- **经典例（朋辈 2.2 · 不含 `bbb`）**：状态 $q_0, q_1, q_2$ 分别记录“末尾连续出现了 0/1/2 个 `b`”（均为接受态），一旦连续读到第 3 个 `b` 就跌入**吸收死状态** $q_3$（对 `a, b` 全自环，非接受态）。
- **课堂高频例（Quiz 1 第 2 题 · 二进制模 3 余 1）**：3 个状态 $q_0, q_1, q_2$ 分别代表当前余数 $0, 1, 2$，初态 $q_0$、接受态 $F=\{q_1\}$（自然排除空串），转移按 $r_{\text{new}} = (2r + b) \bmod 3$：

| 当前余数状态 | 读 `0`（$2r \bmod 3$） | 读 `1`（$(2r+1) \bmod 3$） | 重要推论 |
| :--- | :---: | :---: | :--- |
| $q_0$（初态） | $q_0$ | $q_1$ | 任意固定输入符号下，三个下一状态互不相同（双射） |
| $q_1$（接受态） | $q_2$ | $q_0$ | 读 `00`：$4r \equiv r \pmod 3$（回原状态） |
| $q_2$ | $q_1$ | $q_2$ | 读 `11`：$4r + 3 \equiv r \pmod 3$（也回原状态！） |

### 2.2 DFA 最小化与 Myhill–Nerode 等价类（朋辈 2.3 核心）

**定理**：任意正则语言都存在**唯一（同构意义下）的最小 DFA**。其数学本质是字符串等价关系：
$$x \approx_L y \iff \forall z \in \Sigma^*,\ (xz \in L \iff yz \in L)$$
（直觉：读完前缀 $x$ 和读完前缀 $y$ 之后，“未来不管再接什么后缀 $z$，最终接不接受的结果永远一致”，那这两个状态根本没必要分开记！）

**实操两步法（把任意 DFA 化到最简）**：
1. **删去从初态不可达的状态**；
2. **不断细分等价类**：
   - 初始划分为 2 组：$\{K - F,\ F\}$（接受态与非接受态绝不等价）；
   - 检查同一组内的两个状态 $p, q$：如果存在某个输入符号 $a \in \Sigma$，使得 $\delta(p, a)$ 与 $\delta(q, a)$ 落在了**不同组**里，就把它们拆开；
   - 重复直到所有组都无法再细分，把每个最终等价类合并成 1 个状态！

**朋辈经典例（Example 2.5.1：$L = (ab \cup ba)^*$）**，一共恰好 4 个 Myhill–Nerode 等价类（故最小 DFA 必有 **4 个状态**）：
- $[e] = L$（接受态）：已完成配对；
- $[a] = La$：刚读了 `a`，正等一个 `b` 完成配对；
- $[b] = Lb$：刚读了 `b`，正等一个 `a` 完成配对；
- $[aa] = L(aa \cup bb)\Sigma^*$（死状态）：已出现连续相同字符，永远无法补救。

### 2.3 NFA 与子集构造法（NFA → DFA） {#闭包与子集构造法-nfa-→-dfa}

**NFA** 是五元组 $M = (K, \Sigma, \Delta, s, F)$，其中 $\Delta \subseteq K \times (\Sigma \cup \{e\}) \times K$ 允许空移动（$\varepsilon$-move）、多条出边或零出边；**存在至少一条路径**把 $w$ 读完停在 $F$ 即接受。

用**子集构造法（Subset Construction，最坏指数级 $2^{|K|}$ 状态）**把任意 NFA 转为完整 DFA：
1. 先算每个状态的 **$\varepsilon$-闭包** $E(q) = \{p \in K : (q, e) \vdash_M^* (p, e)\}$（**一定包含 $q$ 本身**）；
2. **新初态**：$s' = E(s)$；
3. **新转移（用 BFS 展开可达状态）**：对子集 $Q$ 和符号 $a$，先找 $Q$ 中所有能经 $a$ 边一步到达的状态，再统一取 $\varepsilon$-闭包：
   $$\delta'(Q, a) = \bigcup \{E(p) : \exists q \in Q,\ (q, a, p) \in \Delta\}$$
   若无出边则转到**空集死状态** $\emptyset$（且 $\emptyset$ 对所有字符自环）；
4. **新接受态**：$F' = \{Q : Q \cap F \neq \emptyset\}$（只要子集含至少一个原接受态即接受）。

<Walkthrough title="子集构造四步演练：带 ε-边的 NFA 转完整 DFA" :steps="[
  '原 NFA：s=q0，F={q2}，转移有 (q0,ε,q1)、(q0,0,q0)、(q1,1,q2)、(q2,0,q2)。先算 ε-闭包：E(q0)={q0,q1}，E(q1)={q1}，E(q2)={q2}。',
  '步骤 1（定初态）：DFA 初态为 E(q0) = {q0, q1}。因不含 q2，不是接受态。',
  '步骤 2（BFS 展开 {q0, q1}）：读 0 → 仅 q0 走到 q0 → E(q0)={q0,q1}（自环）；读 1 → 仅 q1 走到 q2 → E(q2)={q2}（含 q2 为接受态）。',
  '步骤 3（展开 {q2} 与死状态 ∅）：{q2} 读 0 → {q2}，读 1 → 无出边进入 ∅；∅ 对 0、1 全自环。共 3 个可达状态，完整 DFA 构造完毕。'
]">
<div class="dia"><svg viewBox="0 0 560 190" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-reg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <text x="16" y="22" class="atxt" font-size="13" font-weight="bold">NFA → DFA 可达状态演化</text>
  <g data-show="1-" data-hl="1">
    <rect x="16" y="38" width="144" height="44" rx="8" class="box"/>
    <text x="88" y="57" text-anchor="middle" font-size="12" font-weight="bold">E(q0) = {q0, q1}</text>
    <text x="88" y="73" text-anchor="middle" font-size="11">E(q1)={q1}, E(q2)={q2}</text>
  </g>
  <g data-show="2-" data-hl="2">
    <rect x="190" y="38" width="95" height="44" rx="8" class="node"/>
    <text x="237" y="65" text-anchor="middle" font-size="13" font-weight="bold">{q0, q1}</text>
    <line x1="164" y1="60" x2="188" y2="60" class="arrow" marker-end="url(#arr-reg)"/>
  </g>
  <g data-show="3-" data-hl="3">
    <path d="M 220 38 C 210 10, 265 10, 255 38" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="237" y="14" text-anchor="middle" font-size="11">0</text>
    <line x1="285" y1="60" x2="345" y2="60" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="315" y="52" text-anchor="middle" font-size="11">1</text>
    <rect x="348" y="38" width="76" height="44" rx="8" class="node hl"/>
    <rect x="352" y="42" width="68" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="386" y="65" text-anchor="middle" font-size="13" font-weight="bold">{q2}</text>
  </g>
  <g data-show="4-" data-hl="4">
    <path d="M 370 38 C 360 10, 412 10, 402 38" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="386" y="14" text-anchor="middle" font-size="11">0</text>
    <line x1="424" y1="60" x2="474" y2="60" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="449" y="52" text-anchor="middle" font-size="11">1</text>
    <rect x="476" y="38" width="64" height="44" rx="8" class="node wn"/>
    <text x="508" y="65" text-anchor="middle" font-size="13" font-weight="bold">∅</text>
    <path d="M 494 82 C 484 114, 532 114, 522 82" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="508" y="122" text-anchor="middle" font-size="11">0, 1</text>
  </g>
  <g data-show="1-">
    <rect x="16" y="138" width="524" height="38" rx="6" class="box"/>
    <text x="278" y="161" text-anchor="middle" font-size="12">Quiz 1 速解技巧：从 E(s) 做 BFS 展开可达子集，记得算上可能产生的空集死状态 ∅！</text>
  </g>
</svg></div>
</Walkthrough>

::: danger 高频陷阱：千万不能直接在 NFA 上反转接受态来求补集！
求补语言 $\overline{L(M)}$ 必须先转成**完整 DFA**（含死状态 $\emptyset$），再把 $F$ 换成 $K - F$。NFA 只要有一条路径接受就算接受，直接互换终态会导致同时有接受路径和非接受路径的串被两边同时接受！
:::

## 3. 正则表达式、互转构造与闭包性质 {#正则表达式、gfa-删节点法与语义等价}

> **一句话记住**：正则运算优先级 **$* > \circ > \cup$**；RE $\to$ NFA 用 **Thompson 构造**（多项式级），NFA $\to$ RE 用 **GFA 状态消除法**；正则语言对**并、连接、星号、补、交、差、逆序、同态与逆同态**全封闭。

### 3.1 Thompson 构造（RE → NFA，朋辈 3.2）

给定 NFA $M_1, M_2$：
- **并 $L(M_1) \cup L(M_2)$**：新建初态 $s$，加两条空边 $(s, e, s_1)$、$(s, e, s_2)$，$F = F_1 \cup F_2$；
- **连接 $L(M_1) \circ L(M_2)$**：把 $F_1$ 中每个状态加空边连到 $s_2$，新终态 $F = F_2$；
- **星号 $L(M_1)^*$**：把 $F_1$ 中每个状态加空边回连 $s_1$，**并且必须新建初态 $s$（加入 $F$）再连 $(s, e, s_1)$**！
  - **为什么星号必须建新初态？（高频简答/判断）** 如果直接把原初态 $s_1$ 标成接受态并连回边，一旦 $s_1$ 原本有其他入边，就会让机器在中途经过 $s_1$ 时错误接受本不该接受的串！

### 3.2 GFA 状态消除法（NFA → RE，朋辈 3.3）

先把 NFA 规范化为**广义 NFA（GFA）**：新建唯一初态 $s_G$（无入边）连 $e$ 到原初态，新建唯一终态 $f_G$（无出边）由原所有接受态连 $e$ 指向它。然后逐个删除中间节点 $q$：对每对入点 $p$ 和出点 $r$，若存在 $(p, a_1, q)$、$(q, a_2, r)$，则更新 $p \to r$ 的边标（即课本 DP 公式 $R(i,j,k) = R(i,j,k-1) \cup R(i,k,k-1)R(k,k,k-1)^*R(k,j,k-1)$）：
$$R_{pr}^{\text{new}} = R_{pr} \cup a_1 (a_3)^* a_2 \quad (\text{其中 } a_3 \text{ 为 } q \text{ 的自环，无自环时直接并 } a_1 a_2)$$

### 3.3 正则表达式语义对比（Quiz 1 经典题）

- **$(a^*b^*)^* = (a \cup b)^*$**：外层星号允许先取 $a^0 b^1=b$ 再取 $a^1 b^0=a$，故**包含 `ba`**；
- **$(ab)^*a = a(ba)^*$**：都表示以 $a$ 开头结尾、$a, b$ 严格交替的串，**等价**；
- **$r = (a \cup bb)^*$ vs $s = a^*(ba^*ba^*)^*$**：$r$ 要求 $b$ 成对相邻，$s$ 只要求 $b$ 总数为偶，最短区分串为 **`bab`**（长 3）；
- **$r = (b \cup ab)^*aa(b \cup ba)^*$ vs $s = (a \cup b)^*aa(a \cup b)^*$**：$r$ 恰含一次 `aa`（不含 `aaa`），$s$ 至少含一次 `aa`，最短区分串为 **`aaa`**（长 3）。

### 3.4 正则语言的完整闭包性质（朋辈 3.4） {#正则语言的封闭性与证明正则-非正则}

设 $A, B$ 为正则语言，则下列结果**全部保证是正则语言**：
- **基本与布尔运算**：$A \cup B$、$A \circ B$、$A^*$、补集 $\overline{A}$、逆序 $A^R$、交集 $A \cap B = \overline{\overline{A} \cup \overline{B}}$、差集 $A - B = A \cap \overline{B}$；
- **同态与逆同态（Homomorphism / Inverse Homomorphism）**：给定字符替换映射 $h: \Sigma \to \Gamma^*$（按字符拼接扩展到串），则正向像 $h(A) = \{h(w) : w \in A\}$ 与原像 $h^{-1}(A) = \{w : h(w) \in A\}$ **均是正则语言**！
- **非封闭边界**：**无限次并/交**（如 $\bigcup_{n\ge 0}\{a^n b^n\}$）和**取任意子集**均不保正则！

## 4. 正则泵引理与判定实战

> **一句话记住**：泵引理的几何直观是“**FA 只有 $p=|K|$ 个状态，读 $\ge p$ 步必成环，环可以重复 0 次或任意次**”；它只是**必要条件**，只能用来反证非正则！

### 4.1 正则泵引理（精确量词与逆否变形）

- **正向表述（量词铁序 $\exists p\ \forall w\ \exists xyz\ \forall i$）**：若 $L$ 正则，则 $\exists p \ge 1$，$\forall w \in L\ (|w| \ge p)$，$\exists x,y,z$ 使 $w=xyz,\ |xy|\le p,\ |y|\ge 1$，满足 $\forall i \ge 0,\ xy^i z \in L$。
- **反证变形（做题直接套）**：若 $\forall p \ge 1$，你能构造一个 $w \in L\ (|w| \ge p)$，使得对**所有**合法切分 $w=xyz\ (|xy|\le p,\ |y|\ge 1)$，都**存在**某个 $i \ge 0$ 使 $xy^i z \notin L$，则 $L$ **非正则**！
- **鸽巢原理证明**：取 $p = |K|$（DFA 状态数）。读前 $p$ 个字符共经过 $p+1$ 个状态，必有某状态 $q_s$ 重复出现，两次访问之间的子串就是 $y$（满足 $|y|\ge 1$ 且 $|xy|\le p$）。

### 4.2 朋辈 3 大判定例题 + 课堂存在性陷阱

| 目标语言 | 结论 | 核心技巧 |
| :--- | :---: | :--- |
| **朋辈例 1**：$\{a^i b^j c^k : i + j \not\equiv k \pmod 3\}$ | **正则** | 把 $i,j,k$ 按模 3 余数 $(t_1, t_2, t_3)$ 分成有限种组合，写成有限个正则语言 $L_{1,t_1} L_{2,t_2} L_{3,t_3}$ 的并！ |
| **朋辈例 2**：二进制表示能被 3 整除的自然数 | **正则** | 余数自动机（读 0 乘 2、读 1 乘 2 加 1 均模 3；若禁前导 0 只需多设 1 个单独处理 `"0"` 的分支） |
| **朋辈例 3**：$\{w \in \{a,b\}^* : w \neq w^R\}$（非回文串） | **非正则** | 先用补集封闭性取补得回文串 $L' = \{w : w = w^R\}$，再选 $w = a^p b a^p$ 泵 $i=0$ 导出矛盾！ |
| **课堂陷阱 1**：$\{w \in \{0,1\}^* : \#_{01}(w) = \#_{10}(w)\}$ | **正则！** | `01` 与 `10` 必然交替出现，数量相等 $\iff$ 串长 $\le 1$ 或首末字符相同！ |
| **课堂陷阱 2**：$\{wvw^R : w \in \{a,b\}^+,\ v \in \{a,b\}^*\}$ | **正则！** | 存在性切分可退化为 $\lvert w\rvert =1$，等价于 $a(a\cup b)^*a \cup b(a\cup b)^*b$（首末字符相同）！ |
| **课堂陷阱 3**：$\{1^k y : y \in \{0,1\}^*,\ \#_1(y) \ge k,\ k\ge 1\}$ | **正则！** | 存在性 $k$ 可直接取 $k=1$，即 $1(0\cup 1)^*1(0\cup 1)^*$（注意把“至少”改成“至多”后非正则！） |

<SectionPractice section="regular" />
