# 上下文无关语言与下推自动机

## 1. 上下文无关文法（CFG）、解析树与歧义性 {#cfg、语法树、推导偏序与二义性}

### 真题引入 · 同一个串能有两种生成方式吗？（Quiz 2 第 4 题）

> For the context-free grammar $S \to aSb \mid aSbb \mid e$, what is the length of a shortest string with two different parse trees? Enter only a number.

#### 先读懂题干里的文法记号

- **非终结符（nonterminal）与终结符（terminal）**：一般文法由符号集合明确区分两类符号（例如后文表达式文法中 `+`、`*` 也是终结符）。在本题中，大写字母 $S$ 是待替换的**非终结符**（也是**起始符 / start symbol**），小写 `a, b` 是最终留在结果串里的**终结符**，$e$ 表示空串。
- **产生式（production）与 `|`**：“$S \to aSb \mid aSbb \mid e$”表示三条替换规则：$S \to aSb$、$S \to aSbb$、$S \to e$（消去 $S$）。
- **解析树（parse tree）与歧义（ambiguity）**：以起始符 $S$ 为根，每次把某个非终结符替换为某条产生式右部的全部符号并按顺序挂作子节点，直到所有叶节点都是终结符或 $e$；从左到右把叶节点拼起来（忽略 $e$）就是生成的串。如果同一个终结符串存在**两棵不同的有序、带标签的解析树**（不仅看树形，节点标签或子节点次序不同也算不同；例如 $S \to A \mid B,\ A \to a,\ B \to a$ 生成 `a` 的两棵树形状相同但中间节点标签不同，依然有歧义），则该文法有歧义。

下图并排画出串 `aabbb` 的两棵不同解析树（每棵树最后都由内层 $S$ 应用 $S \to e$ 结束）：

<div class="dia"><svg viewBox="0 0 560 238" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="8" width="262" height="222" rx="8" class="box"/>
  <text x="141" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">解析树 1：外层 S→aSb，内层 S→aSbb</text>
  <circle cx="141" cy="52" r="13" class="node"/><text x="141" y="56" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <line x1="130" y1="62" x2="72" y2="94" class="arrow"/><line x1="141" y1="65" x2="141" y2="91" class="arrow"/><line x1="152" y1="62" x2="210" y2="94" class="arrow"/>
  <text x="66" y="108" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <circle cx="141" cy="105" r="13" class="node hl"/><text x="141" y="109" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <text x="216" y="108" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <line x1="131" y1="115" x2="92" y2="148" class="arrow"/><line x1="138" y1="118" x2="128" y2="147" class="arrow"/><line x1="146" y1="118" x2="162" y2="148" class="arrow"/><line x1="152" y1="114" x2="192" y2="148" class="arrow"/>
  <text x="88" y="164" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <circle cx="128" cy="160" r="12" class="node"/><text x="128" y="164" text-anchor="middle" font-size="11.5" font-weight="bold">S</text>
  <text x="164" y="164" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <text x="194" y="164" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <line x1="128" y1="172" x2="128" y2="198" class="arrow"/>
  <text x="128" y="213" text-anchor="middle" font-size="12" class="atxt">e</text>
  <rect x="288" y="8" width="262" height="222" rx="8" class="box"/>
  <text x="419" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">解析树 2：外层 S→aSbb，内层 S→aSb</text>
  <circle cx="419" cy="52" r="13" class="node"/><text x="419" y="56" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <line x1="408" y1="62" x2="344" y2="94" class="arrow"/><line x1="416" y1="65" x2="394" y2="91" class="arrow"/><line x1="424" y1="65" x2="454" y2="94" class="arrow"/><line x1="430" y1="61" x2="494" y2="94" class="arrow"/>
  <text x="338" y="108" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <circle cx="394" cy="105" r="13" class="node hl"/><text x="394" y="109" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <text x="458" y="108" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <text x="498" y="108" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <line x1="384" y1="115" x2="358" y2="148" class="arrow"/><line x1="394" y1="118" x2="394" y2="147" class="arrow"/><line x1="404" y1="115" x2="430" y2="148" class="arrow"/>
  <text x="354" y="164" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <circle cx="394" cy="160" r="12" class="node"/><text x="394" y="164" text-anchor="middle" font-size="11.5" font-weight="bold">S</text>
  <text x="432" y="164" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <line x1="394" y1="172" x2="394" y2="198" class="arrow"/>
  <text x="394" y="213" text-anchor="middle" font-size="12" class="atxt">e</text>
</svg></div>

**答案为 `5`（一个满足条件的最短串是 `aabbb`）**。每应用一次递归产生式 $S \to aSb$ 或 $S \to aSbb$ 都会生成一个 `a`，最后都还需应用一次 $S \to e$ 结束：
1. 使用 $0$ 次或 $1$ 次递归产生式，只能得到 $e$、`ab`、`abb`，生成方式均唯一。
2. 使用 $2$ 次递归产生式时，长度为 $4$ 的 `aabb` 只能两次都用 $S \to aSb$。想让两次递归产生不同解析树，必须 $S \to aSb$ 与 $S \to aSbb$ 各用一次，生成两个 `a` 和三个 `b`，总长 $5$。
3. 使用 $3$ 次以上递归产生式时，每次至少产出 $2$ 个终结符，串长至少为 $6$。因此最短长度为 `5`。

### CFG 的正式定义、推导（Derivation）与推导顺序

**上下文无关文法（context-free grammar, CFG）** 定义为四元组 $G = (V, \Sigma, R, S)$：
- $V$ 为全部符号集，$\Sigma \subseteq V$ 为终结符集，$V - \Sigma$ 为非终结符集，$S \in V - \Sigma$ 为起始符；
- $R \subseteq (V - \Sigma) \times V^*$ 为有限产生式集，每条产生式 $(A, \alpha) \in R$ 写作 $A \to \alpha$（左部只有一个非终结符，替换时不依赖它左右相邻的符号）。

**一步推导（derivation step）** $\Rightarrow$ 表示把当前符号串（称为**句型 / sentential form**）中某个非终结符按一条产生式替换；**零步或多步推导** $\Rightarrow^*$ 是 $\Rightarrow$ 的自反传递闭包。例如上图解析树 1 对应的推导为
$$S \Rightarrow aSb \Rightarrow aaSbbb \Rightarrow aabbb.$$
文法 $G$ **生成（generate）** 的语言定义为
$$L(G) = \{w \in \Sigma^* : S \Rightarrow^* w\}.$$
凡是能由某个 CFG 生成的语言称为**上下文无关语言（context-free language, CFL）**。

#### 同一棵树的不同展开顺序 vs 两棵不同的解析树

看例子 $S \to AB,\ A \to a,\ B \to b$，对比下面两条推导：
- 推导 $D_1$（先展开左边的 $A$）：$S \Rightarrow AB \Rightarrow aB \Rightarrow ab$；
- 推导 $D_2$（先展开右边的 $B$）：$S \Rightarrow AB \Rightarrow Ab \Rightarrow ab$。

这两条推导只在“先替换同层中已出现的 $A$ 还是 $B$”上顺序不同，对应的父子关系完全一致，因此属于**同一棵解析树**（无歧义）。判断文法有无歧义，固定每次总是替换最左边的非终结符——即**最左推导（leftmost derivation）**；当且仅当同一个串存在**两条不同的最左推导**时，文法才有歧义。

换成表达式文法 $E \to E+E \mid E*E \mid a$，串 `a+a*a` 的两棵解析树根节点都是 $E$，但第一层分别应用 $E \to E+E$（对应 `a+(a*a)`）和 $E \to E*E$（对应 `(a+a)*a`），对应两条不同的最左推导，因此该文法有歧义。

::: details 课堂术语 · precedes 与 similarity
- 若推导 $D$ 与 $D'$ 只在相邻两步交换了同层中两个互不干扰的非终结符的替换顺序，且 $D$ 先替换更靠左的那一个，则记 $D\ \text{precedes}\ D'$。其自反传递闭包是**偏序**：同一解析树内，最小元是**最左推导（leftmost derivation）**，最大元是**最右推导（rightmost derivation）**。
- `precedes` 的等价闭包（自反对称传递闭包）是等价关系 **`similarity`**；两个推导相似 $\iff$ 它们对应同一棵解析树。
:::

## 2. 下推自动机（PDA）与 CFG ↔ PDA 互转 {#下推自动机-pda-与空栈-终态接受}

### 真题引入 · 比较分隔符左右的两个串（Quiz 2 第 9 题）

> Let $x, y \in \{0, 1\}^*$ be binary strings separated by `#`. Which of the following two languages can be accepted by a pushdown automaton (PDA)?
>
> 1. $L_1 = \{x\#y : x = y\}$
> 2. $L_2 = \{x\#y : x \neq y\}$

#### 先认识下推自动机（Pushdown Automaton, PDA）的运行规则

**下推自动机（pushdown automaton, PDA）** 是在 NFA 基础上增加一个后进先出（LIFO）的**栈（stack）** 构成的六元组 $M = (K, \Sigma, \Gamma, \Delta, s, F)$，其中 $\Gamma$ 为栈符号表：
- **配置（configuration）** 写作三元组 $(q, w, \gamma)$：依次表示当前状态 $q \in K$、尚未读完的输入 $w \in \Sigma^*$、当前栈内容 $\gamma \in \Gamma^*$（**左端为栈顶 / stack top**）。
- **转移规则** $((q_1, a, x), (q_2, y)) \in \Delta$（图上简写为 `a, x / y`，其中 $a \in \Sigma \cup \{e\}$、$x, y \in \Gamma^*$）：
  - 当处于状态 $q_1$、当前栈内容以 $x$ 为前缀（即形如 $x\beta$）时，消耗输入 $a$（$a = e$ 表示不读输入）、**弹出（pop）** 栈顶串 $x$（$x = e$ 表示不弹栈，**不要求栈为空**）、**压入（push）** 串 $y$（$y = e$ 表示不压栈），进入状态 $q_2$。一步配置变化记作
    $$(q_1, aw, x\beta) \vdash_M (q_2, w, y\beta),$$
    其中 $\beta$ 是栈中位于 $x$ 下方未受影响的部分。
- **接受条件（本课标准约定）**：从初始配置 $(s, w, e)$ 经过零步或多步到达 $(f, e, e)$，即同时满足**输入读完、处于接受态（accepting state）$f \in F$、且栈为空**。

#### 回到第 9 题：为什么单栈 PDA 能识别 $L_2$（$x \neq y$）？

栈是后进先出的（依次压入 `0`、`1`，弹出顺序为 `1`、`0`）。要确认 $x \neq y$，只需找到“长度不同”或“某一位字符不同”两类差异之一。PDA 从初态**非确定地猜测（nondeterministically guess）** 走以下两条支路之一，只要有一条到达“读完输入 + 接受态 + 空栈”即接受：
1. **支路 1（长度不同，$|x| \neq |y|$）**：先压入栈底标记 $Z$；每读 $x$ 的一位就压入一个计数符 `X`；读 `#` 后，每读 $y$ 的一位就弹出一个 `X`：
   - 若读完 $y$ 前 `X` 已用完（露出 $Z$ 且 $y$ 还有剩余字符），说明 $|x| < |y|$，转入收尾态：把 $y$ 的剩余字符读完并弹出 $Z$，进入接受态且栈空；
   - 若 $y$ 读完后栈顶仍是 `X`（未露出 $Z$），说明 $|x| > |y|$，转入清空态：不断弹出剩余 `X` 和 $Z$，进入接受态且栈空。
2. **支路 2（存在第 $k$ 位字符不同，$x_k \neq y_k$）**：先压栈底标记 $Z$；读 $x$ 时，在所猜位置之前的每个字符都压入一个 `X`；到所猜的第 $k$ 位时，不压 `X`，而是把该位字符（`0` 或 `1`）记在**有限状态**里（分支进 $q_{\text{saw0}}$ 或 $q_{\text{saw1}}$）；随后跳过 $x$ 剩余的所有字符直到读入 `#`；读完 `#` 后，每读 $y$ 的一位就弹出一个 `X`；当栈顶重新露出 $Z$ 时，此刻正在读的恰好是 $y$ 的第 $k$ 位——如果它与状态里记住的字符不同，就弹出 $Z$、读完 $y$ 剩余的所有字符，进入接受态且栈空。
   - **以 `010#000`（第 2 位不同）追踪支路 2**：
     `(s, 010#000, e) ⊢ (q_push, 010#000, Z) ⊢ (q_push, 10#000, XZ)`（第 1 位压 `X`）
     `⊢ (q_saw1, 0#000, XZ)`（猜第 2 位是 `1` 并记入状态）
     `⊢ (q_saw1, #000, XZ)`（跳过 $x$ 剩余位 `0`）
     `⊢ (q_pop1, 000, XZ)`（越过 `#`）
     `⊢ (q_pop1, 00, Z)`（读 $y$ 第 1 位并弹 1 个 `X`）
     `⊢ (q_fin, 0, e)`（栈顶露出 $Z$，读 $y$ 第 2 位 `0 ≠ 1`，弹 $Z$ 转收尾态）
     `⊢ (q_fin, e, e)`（读完 $y$ 剩余位，停在接受态且栈空 $\implies$ 接受）。

至于 $L_1 = \{x\#y : x = y\}$，单栈无法同时核对每一对同序位置；我们在第 3 节建立模型等价与泵引理后给出 $L_1$ 不可由任何 PDA 识别的严格证明。

### 2.1 PDA 经典构造与逐步追踪演练

#### 例 1 · 相等数量的 `a` 与 `b`（Example 3.3.3）

> Construct a pushdown automaton (PDA) over $\Sigma = \{a, b\}$ that accepts $L = \{w \in \{a, b\}^* : C_a(w) = C_b(w)\}$, where $C_a(w)$ and $C_b(w)$ denote the numbers of `a`s and `b`s in $w$.

**构造方法**：
1. 先走 $((s, e, e), (q, c))$ 压入**栈底标记（bottom-of-stack marker）** $c$。
2. 在状态 $q$ 中，**栈底标记 $c$ 上方只保存当前多出来的那种字符**：
   - 读到 `a`：若栈顶是 `b` 则抵消弹出（`a, b / e`）；否则若栈顶是 `a` 或 $c$ 则压入 `a`（`a, a / aa`、`a, c / ac`）；
   - 读到 `b`：若栈顶是 `a` 则抵消弹出（`b, a / e`）；否则若栈顶是 `b` 或 $c$ 则压入 `b`（`b, b / bb`、`b, c / bc`）。
3. 读完输入时若栈顶正好露出栈底标记 $c$，走 $((q, e, c), (f, e))$ 弹出 $c$ 进入接受态 $f$。

以输入 `abba` 为例，每步配置如下（栈顶在左）：

| 步骤 | 执行转移 | 配置 `(状态, 剩余输入, 栈内容)` |
| :---: | :--- | :--- |
| 0 | 初始 | `(s, abba, e)` |
| 1 | `e, e / c` | `(q, abba, c)` |
| 2 | `a, c / ac` | `(q, bba, ac)` |
| 3 | `b, a / e` | `(q, ba, c)` |
| 4 | `b, c / bc` | `(q, a, bc)` |
| 5 | `a, b / e` | `(q, e, c)` |
| 6 | `e, c / e` | `(f, e, e)`（接受） |

#### 例 2 · 带中心分隔符的回文串（Palindrome）$w c w^R$

> Construct a deterministic PDA over $\Sigma = \{a, b, c\}$ that accepts $L = \{w c w^R : w \in \{a, b\}^*\}$, and trace its execution on input `abcba`.

这里 `c` 是输入中的中心分隔符（与上例的栈底标记 $c$ 无关）。前段在状态 $q_0$ 把字符原样压栈，读到中心分隔符 `c` 切入状态 $q_1$，后段逐字符弹栈核对。下面以 `abcba` 逐字符追踪 6 步配置：

<Walkthrough title="PDA 逐字符演练：识别 wcwᴿ（输入 abcba）" :steps="[
  '步骤 0（初始）：配置 (q₀, abcba, e)。输入未读，栈为空。',
  '步骤 1（读 a）：在 q₀ 走 (a, e/a)，配置变为 (q₀, bcba, a)。',
  '步骤 2（读 b）：在 q₀ 走 (b, e/b)，配置变为 (q₀, cba, ba)（b 在栈顶）。',
  '步骤 3（读中心 c）：沿边 (c, e/e) 切到弹栈态 q₁，配置变为 (q₁, ba, ba)。',
  '步骤 4（读 b）：在 q₁ 走 (b, b/e) 弹出栈顶 b，配置变为 (q₁, a, a)。',
  '步骤 5（读 a）：在 q₁ 走 (a, a/e) 弹出栈顶 a，到达 (q₁, e, e)。输入耗尽、处于接受态 q₁ 且栈空 → 接受。'
]">
<div class="dia"><svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-pda" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-">
    <line x1="30" y1="82" x2="65" y2="82" class="arrow" marker-end="url(#arr-pda)"/>
    <line x1="123" y1="82" x2="215" y2="82" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="169" y="72" text-anchor="middle" font-size="11">c, e/e</text>
  </g>
  <g data-show="1-" data-hl="1-3">
    <circle cx="95" cy="82" r="28" class="node"/>
    <text x="95" y="87" text-anchor="middle" font-size="14" font-weight="bold">q<tspan dy="3" font-size="9.5">0</tspan></text>
    <path d="M 78 57 C 60 15, 130 15, 112 57" fill="none" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="95" y="18" text-anchor="middle" font-size="11">a, e/a ; b, e/b</text>
  </g>
  <g data-show="1-" data-hl="4-6">
    <circle cx="245" cy="82" r="28" class="node hl"/>
    <circle cx="245" cy="82" r="23" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="245" y="87" text-anchor="middle" font-size="14" font-weight="bold">q<tspan dy="3" font-size="9.5">1</tspan></text>
    <path d="M 228 57 C 210 15, 280 15, 262 57" fill="none" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="245" y="18" text-anchor="middle" font-size="11">a, a/e ; b, b/e</text>
  </g>
  <g data-show="1-1"><rect x="330" y="34" width="212" height="58" rx="6" class="box"/><text x="436" y="57" text-anchor="middle" font-size="12" font-weight="bold">当前栈：[ 空 ]</text><text x="436" y="77" text-anchor="middle" font-size="11">剩余输入：abcba（态 q<tspan dy="2.5" font-size="8">0</tspan><tspan dy="-2.5">）</tspan></text></g>
  <g data-show="2-2"><rect x="330" y="34" width="212" height="58" rx="6" class="box"/><text x="436" y="57" text-anchor="middle" font-size="12" font-weight="bold">当前栈：[ a ]</text><text x="436" y="77" text-anchor="middle" font-size="11">剩余输入：bcba（态 q<tspan dy="2.5" font-size="8">0</tspan><tspan dy="-2.5">）</tspan></text></g>
  <g data-show="3-3"><rect x="330" y="34" width="212" height="58" rx="6" class="box"/><text x="436" y="57" text-anchor="middle" font-size="12" font-weight="bold">当前栈：[ b | a ]</text><text x="436" y="77" text-anchor="middle" font-size="11">剩余输入：cba（态 q<tspan dy="2.5" font-size="8">0</tspan><tspan dy="-2.5">）</tspan></text></g>
  <g data-show="4-4"><rect x="330" y="34" width="212" height="58" rx="6" class="box"/><text x="436" y="57" text-anchor="middle" font-size="12" font-weight="bold">当前栈：[ b | a ]</text><text x="436" y="77" text-anchor="middle" font-size="11">剩余输入：ba（切至 q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">）</tspan></text></g>
  <g data-show="5-5"><rect x="330" y="34" width="212" height="58" rx="6" class="box"/><text x="436" y="57" text-anchor="middle" font-size="12" font-weight="bold">当前栈：[ a ]</text><text x="436" y="77" text-anchor="middle" font-size="11">剩余输入：a（态 q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">）</tspan></text></g>
  <g data-show="6-6"><rect x="330" y="34" width="212" height="58" rx="6" class="node hl"/><text x="436" y="57" text-anchor="middle" font-size="12" font-weight="bold">当前栈：[ 空 ]</text><text x="436" y="77" text-anchor="middle" font-size="11">剩余输入：e（终态 q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">，接受）</tspan></text></g>
  <g data-show="1-">
    <rect x="16" y="135" width="524" height="30" rx="6" class="box"/>
    <text x="278" y="154" text-anchor="middle" font-size="12">输入串 abcba · 边标签含义：读入字符, 弹出栈顶 / 压入栈顶（栈顶在左）</text>
  </g>
</svg></div>
</Walkthrough>

### 2.2 文法与下推自动机的等价转换（CFG ↔ PDA）

下面两个方向的构造合起来证明**模型等价定理（Equivalence Theorem）**：一个语言能由 CFG 生成，当且仅当它能被非确定性 PDA（NPDA）接受——两者定义的语言类都是 CFL。

#### 方向 1：CFG → 2 状态 PDA（用栈模拟最左推导）

先把待匹配的句型（sentential form）放在栈中：栈顶是非终结符时按产生式展开，栈顶是终结符时与输入字符逐个抵消。以简单文法 $S \to aSb \mid e$ 和输入 `ab` 演示 5 步配置变化：
$$(s, \texttt{ab}, e) \vdash (f, \texttt{ab}, S) \vdash (f, \texttt{ab}, aSb) \vdash (f, \texttt{b}, Sb) \vdash (f, \texttt{b}, b) \vdash (f, e, e).$$
虽然第一步就进入了接受态 $f$，但因为此时输入未读完且栈内非空，不会提前接受；只有全部字符匹配完且栈彻底清空时才接受。

归纳为一般 2 状态 PDA 构造（$K = \{s, f\},\ F = \{f\},\ \Gamma = V$）：
- 初始压入起始符：$((s, e, e), (f, S))$；
- 对每条产生式 $A \to \alpha \in R$：加 $((f, e, A), (f, \alpha))$（不读输入，把栈顶非终结符 $A$ 替换为 $\alpha$）；
- 对每个终结符 $a \in \Sigma$：加 $((f, a, a), (f, e))$（读入输入字符 $a$，与栈顶 $a$ 抵消弹出）。

#### 方向 2：任意 PDA → 简单 PDA（Simple PDA）→ CFG

1. **什么是简单 PDA（Simple PDA）**：一种格式规范化的 PDA——增设新初态 $s'$、新唯一接受态 $f'$ 和专用栈底标记 $Z$，加入 $((s', e, e), (s, Z))$ 与 $((f, e, Z), (f', e))$（对每个原接受态 $f \in F$），确保原机在进入任一原接受态且原栈清空时弹出 $Z$ 并停在唯一新终态 $f'$；且除初态压入 $Z$ 外，每条转移都满足**恰好弹出 $1$ 个符号（$|\beta| = 1$）、压入至多 $2$ 个符号（$|\gamma| \le 2$）**。
2. **如何把任意 PDA 改写成 Simple PDA（注意先后顺序）**：
   - **第一步（拆分长操作，引入中间状态 / intermediate state）**：把弹出超过 $1$ 个符号、或压入超过 $1$ 个符号的转移拆成多步连续转移（只读一次输入，其余步输入为 $e$），使每步至多弹 $1$ 个、至多压 $1$ 个新符号（例如不弹栈而压入 `XY` 的规则，拆成先压 `Y`、再压 `X`）。
   - **第二步（消除不弹栈规则）**：对每条不弹栈的转移 $((q, a, e), (r, \gamma))$（此时 $|\gamma| \le 1$），枚举当前栈顶可能是的每个符号 $A \in \Gamma \cup \{Z\}$，改写成 $((q, a, A), (r, \gamma A))$（例如原规则压入 `X`，改写为弹 $A$ 再压 `XA`，净效果等于在 $A$ 上方压入 `X`，且压入长度至多为 $2$，不会超过 Simple PDA 上限）。
3. **如何把 Simple PDA 转成等价 CFG**：
   - 引入三元组非终结符 $\langle q, A, r\rangle$，表示所有能使机器从配置 $(q, w, A\beta)$ 走到 $(r, e, \beta)$、且**中途绝不触碰 $A$ 下方栈后缀 $\beta$** 的输入串 $w$。
   - 起始产生式：$S \to \langle s, Z, f'\rangle$（从压入 $Z$ 后的原初态 $s$ 出发，直到把 $Z$ 彻底弹出并进入唯一终态 $f'$）。
   - 按转移压入符号的个数（$0$、$1$ 或 $2$ 个）写出三类产生式：
     - **压入 $0$ 个符号** $((q, a, B), (r, e))$：立刻弹出 $B$ 到达 $r$，加 $\langle q, B, r\rangle \to a$；
     - **压入 $1$ 个符号** $((q, a, B), (r, C))$：把 $B$ 换成 $C$ 后还需把 $C$ 弹出到达 $p$，对每个状态 $p$ 加 $\langle q, B, p\rangle \to a\langle r, C, p\rangle$；
     - **压入 $2$ 个符号** $((q, a, B), (r, C_1 C_2))$：必须先从 $r$ 把上方 $C_1$ 彻底弹出到达某个中间状态 $p'$，再从 $p'$ 把下方 $C_2$ 彻底弹出到达 $p$，对每对状态 $p, p'$ 加 $\langle q, B, p\rangle \to a\langle r, C_1, p'\rangle\langle p', C_2, p\rangle$。

## 3. CFL 封闭性、CNF 与 CFL 泵引理（Closure Properties, CNF & Pumping Lemma） {#cfl-封闭性、非封闭性与经典判定技巧}

### 真题引入 · 逻辑“或”与 `max` 约束（Quiz 2 第 11 题）

> For each of the following languages (where $i, j, k \ge 0$ are nonnegative integers), determine whether it is context-free (CFL):
>
> 1. $L_1 = \{a^i b^j c^k : i = j \text{ or } j = k\}$
> 2. $L_2 = \{a^i b^j c^k : j = \max(i, k)\}$

先读懂条件：$a^i b^j c^k$ 要求所有 `a` 在前、所有 `b` 在中、所有 `c` 在后；$L_1$ 只要求 `b` 的个数等于 `a` 或 `c` 中至少一边；$L_2$ 要求 $j$ 等于 $i, k$ 中的最大值（当 $i = k$ 时，$j$ 也必须等于这个共同值；例如 `abbccc` 满足 $i=1, j=2, k=3$，但 $\max(1, 3) = 3 \neq 2$，不属于 $L_2$）。

- **$L_1$ 是 CFL**：PDA 先用有限状态保证输入按 `a`、`b`、`c` 的顺序出现，同时非确定地选一条支路：支路 1 在 `a` 阶段压栈、在 `b` 阶段弹栈核对 $i = j$，随后跳过所有 `c`；支路 2 跳过所有 `a`，在 `b` 阶段压栈、在 `c` 阶段弹栈核对 $j = k$。
- **$L_2$ 不是 CFL**：要严格证明**没有任何** CFG 或 PDA 能识别 $L_2$，需要下面的乔姆斯基范式与 CFL 泵引理（我们在 3.2 节末尾完成 $L_2$ 的反证）。

### 3.1 乔姆斯基范式（CNF）与 CFL 泵引理（Pumping Lemma for CFL） {#cfl-泵引理-pumping-theorem-for-cfl}

#### 为什么要先转成乔姆斯基范式（Chomsky Normal Form, CNF）？

如果文法产生式右部长度不受限制，解析树的高度和叶节点个数之间没有简洁的数量关系。**乔姆斯基范式（Chomsky Normal Form, CNF）** 规定每条产生式只能取两种形状：$A \to BC$（$B, C$ 为非起始符的非终结符）或 $A \to a$（单终结符）；仅当语言含空串时额外允许 $S_0 \to e$。
- **步数公式**：在 CNF 中，生成一个长度为 $n \ge 1$ 的串需要应用恰好 $n$ 次 $A \to a$ 产生 $n$ 个叶节点，以及恰好 $n - 1$ 次二分规则 $A \to BC$ 将 $1$ 个根拆成 $n$ 个分支，合计**恰好 $2n - 1$ 步推导**。
- **二叉树叶节点上界**：一棵高度为 $h$（从根到最远非终结符叶的边数，再接一层终结符）的 CNF 解析树，最多生成 $2^h$ 个终结符。

**把任意 CFG 转为 CNF 的 4 步流程**（以小文法 $S \to aSb \mid A,\ A \to B \mid e,\ B \to c$ 为例）：
1. **引入新起始符**：加 $S_0 \to S$，确保起始符不再出现在产生式右部。
2. **消去 $\varepsilon$-产生式（除 $S_0 \to e$）**：先自底向上找出所有可推出空串的**可空非终结符（nullable nonterminal）**（本例先标 $A$，因 $S \to A$ 故再标 $S$）；对每条含可空符的规则枚举每个出现位置的保留或省略（$S \to aSb$ 衍生出 $S \to ab$，$S_0 \to S$ 衍生出 $S_0 \to e$），再删去除 $S_0 \to e$ 外的空产生式。
3. **消去单位产生式（unit production）$X \to Y$**：找出所有 $X \Rightarrow^* Y$（如 $S \to A \to B$），对每条非单位产生式 $Y \to \alpha$ 加入 $X \to \alpha$（添入 $S \to c,\ A \to c$），再删去全部单位产生式。
4. **规范化右部长度**：把长度 $\ge 2$ 规则中的终结符 $a$ 替换为新非终结符 $T_a$（配 $T_a \to a$）；把右部长 $k \ge 3$ 的规则 $A \to X_1 X_2 \cdots X_k$ 拆成二分链：
   $$A \to X_1 Y_1,\quad Y_1 \to X_2 Y_2,\quad \dots,\quad Y_{k-2} \to X_{k-1} X_k.$$

#### 强版 CFL 泵引理的推导（含 $|vxy| \le p$ 与 $|vy| \ge 1$ 的完整证明）

<div class="dia"><svg viewBox="0 0 560 198" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="544" height="182" rx="8" class="box"/>
  <text x="280" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">CNF 解析树重复非终结符 Q：外层产出 uvxyz，上层 Q 产出 vxy，下层 Q 产出 x</text>
  <polygon points="280,44 76,166 484,166" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.3"/>
  <polygon points="280,82 152,166 408,166" class="node" fill-opacity="0.18" stroke-width="1.4"/>
  <polygon points="280,122 224,166 336,166" class="node hl" fill-opacity="0.28" stroke-width="1.4"/>
  <circle cx="280" cy="46" r="11" class="node"/><text x="280" y="50" text-anchor="middle" font-size="11" font-weight="bold">S</text>
  <circle cx="280" cy="84" r="11" class="node hl"/><text x="280" y="88" text-anchor="middle" font-size="11" font-weight="bold">Q</text>
  <circle cx="280" cy="124" r="11" class="node hl"/><text x="280" y="128" text-anchor="middle" font-size="11" font-weight="bold">Q</text>
  <line x1="280" y1="57" x2="280" y2="73" stroke="currentColor" stroke-dasharray="3 2"/>
  <line x1="280" y1="95" x2="280" y2="113" stroke="currentColor" stroke-dasharray="3 2"/>
  <text x="114" y="182" text-anchor="middle" font-size="12" font-weight="bold">u</text>
  <text x="188" y="182" text-anchor="middle" font-size="12" font-weight="bold" class="atxt">v</text>
  <text x="280" y="182" text-anchor="middle" font-size="12" font-weight="bold">x</text>
  <text x="372" y="182" text-anchor="middle" font-size="12" font-weight="bold" class="atxt">y</text>
  <text x="446" y="182" text-anchor="middle" font-size="12" font-weight="bold">z</text>
</svg></div>

设 $L$ 是 CFL，由 CNF 文法 $G$ 生成，记非终结符个数为 $N = |V - \Sigma|$，取**泵长度（pumping length）** $p = 2^{N + 1}$。对任意串 $w \in L$ 且 $|w| \ge p$：
1. **必有深度足够长的路径**：由二叉树叶节点上界，$|w| \ge 2^{N + 1}$ 说明解析树的最长根到叶路径上至少有 $N + 2$ 个非终结符。
2. **从叶端往上找重复（保证 $|vxy| \le p$）**：只取这条最长路径上**最靠近叶子的 $N + 1$ 个非终结符**。由鸽巢原理，其中必有同一个非终结符 $Q$ 出现两次（上图上层 $Q$ 与下层 $Q$）。因为上层 $Q$ 到最远叶节点最多包含 $N + 1$ 个非终结符，该子树高度不超过 $N + 1$，所以它生成的子串 $vxy$ 满足 **$|vxy| \le 2^{N + 1} = p$**。
3. **证明 $|vy| \ge 1$**：在 CNF 中，上层 $Q$ 到下层 $Q$ 至少经过一次二分规则 $Q \to BC$；另一侧分支（不走向下层 $Q$ 的那个非终结符）在无空产生式的 CNF 中必然产出至少 $1$ 个终结符，这个终结符落入 $v$ 或 $y$，因此 **$|vy| \ge 1$**。
4. **同步重复（pump up / down）**：记整棵树产出 $w = uvxyz$，上层 $Q$ 满足 $Q \Rightarrow^* vQy$，下层 $Q$ 满足 $Q \Rightarrow^* x$。于是对任意整数 $t \ge 0$，把下层 $Q$ 直接换成 $x$（$t = 0$）或连续展开 $t$ 次（$t \ge 1$），都得 $S \Rightarrow^* uQz \Rightarrow^* u v^t x y^t z \in L$。

- **强版 CFL 泵引理正式表述**：若 $L \in \text{CFL}$，则存在常数 $p \ge 1$，使得对任意 $w \in L$（$|w| \ge p$），都存在分解（decomposition）$w = uvxyz$ 满足 $|vy| \ge 1$、**$|vxy| \le p$**，且对所有 $t \ge 0$ 都有 $u v^t x y^t z \in L$。
- **反证量词顺序**：任给 $p \ge 1$ $\to$ 选一个成员串 $w \in L$（$|w| \ge p$）$\to$ 对**所有**合法切分 $w = uvxyz$（$|vy| \ge 1,\ |vxy| \le p$）$\to$ 找出某个 $t \ge 0$ 使 $u v^t x y^t z \notin L$。
- **课本弱版与强版的区别**：课本弱版不先转 CNF，直接取分支数下界 $b = \max(2, \phi(G))$（其中 $\phi(G)$ 为产生式右部最大长度，下界取 $2$ 避免退化文法如 $S \to a$ 出现 $\phi(G) = 1$）得泵阈值，且**不带 $|vxy| \le p$ 限制**。没有 $|vxy| \le p$ 时，无法直接证明 $\{ww : w \in \{a, b\}^*\}$ 非 CFL：因为对任意非空串 $w$（写成 $w = uv$ 且 $v \neq e$），把 $ww$ 切成 $x = u,\ y = v,\ z = e$，则 $u v^t x y^t z = (u v^t)(u v^t)$ 对任意 $t \ge 0$ 都留在 $\{ww\}$ 中。

#### 用强版 CFL 泵引理完成三道核心反证

1. **完成 Quiz 2 第 11 题：证明 $L_2 = \{a^i b^j c^k : j = \max(i, k)\}$ 非 CFL**
   - 反设 $L_2$ 是 CFL，设泵长度为 $p$，选 $w = a^p b^p c^p \in L_2$（满足 $p = \max(p, p)$）。
   - 任取合法切分 $w = uvxyz$（$|vxy| \le p,\ |vy| \ge 1$）。因为中间的 `b` 段长 $p$，子串 $vxy$ 无法同时包含 `a` 和 `c`，所以 `a` 和 `c` 至少有一侧始终保持 $p$ 个。
   - 情形 A（$vy$ 含至少一个 `b`）：取 $t = 0$，删去 $v$ 和 $y$ 后 `b` 的个数严格小于 $p$，但左右两侧至少有一侧仍为 $p$，破坏 $j = \max(i, k)$。
   - 情形 B（$vy$ 不含 `b`）：由于 $|vy| \ge 1$，$vy$ 必含 `a` 或 `c`。取 $t = 2$，重复 $v$ 和 $y$ 后 `b` 的个数仍为 $p$，但 `a` 或 `c` 至少有一侧严格大于 $p$，同样破坏 $j = \max(i, k)$。
   - 两种情形均矛盾，因此**只有 $L_1$ 是上下文无关语言**。
2. **证明 $\{a^n b^n c^n : n \ge 0\}$ 非 CFL**
   - 反设其为 CFL，设泵长度为 $p$，选 $w = a^p b^p c^p$。任取合法切分，$|vxy| \le p$ 导致 $vy$ 至多包含三种字符中的两种。取 $t = 0$ 删去 $v$ 和 $y$，由于 $|vy| \ge 1$，至少一种字符个数减少，至少一种字符个数仍为 $p$，三段不再相等，矛盾。
3. **证明 $\{ww : w \in \{a, b\}^*\}$ 非 CFL**
   - 反设其为 CFL，设泵长度为 $p$，选 $w' = a^p b^p a^p b^p$。任取合法切分（$|vxy| \le p,\ |vy| \ge 1$），因每段长 $p$，子串 $vxy$ 至多跨越相邻两段。取 $t = 0$ 删去 $v$ 和 $y$：
     - 若四段均未被删空，结果形如 $a^r b^s a^u b^v$（$r,s,u,v \ge 1$），此类串为平方串当且仅当 $r = u$ 且 $s = v$；但被删的 $vy$ 无法同时动前 `a` 与后 `a`，也无法同时动前 `b` 与后 `b`，必破坏 $r = u$ 或 $s = v$。
     - 若某一段被完全删空，被删的恰是一整段（因 $|vxy| \le p$，删完一整段后无法再删其他字符），剩余 3 段的总长是 $3p$（若 $p$ 奇数不能对半切分；即使 $p$ 偶数，对半切分后两半的 `a` 或 `b` 个数不等，例如删去第一段 `a^p` 得 $b^p a^p b^p$，前半含 $p$ 个 `b`、后半仅含 $p/2$ 个 `b`）。
   - 全部情形矛盾，故 $\{ww\}$ 非 CFL。
4. **回补第 2 节 Quiz 2 第 9 题：证明 $L_1 = \{x\#y : x, y \in \{0,1\}^*,\ x = y\}$ 非 CFL**
   - 反设 $L_1$ 是 CFL，设泵长度为 $p$，选 $w = 0^p 1^p \# 0^p 1^p \in L_1$。任取合法切分 $w = uvxyz$（$|vxy| \le p,\ |vy| \ge 1$），取 $t = 0$ 删去 $v$ 和 $y$：
     - 若 `vy` 含 `#`：删去后不再含 `#`，格式非法；
     - 若 `vy` 全在 `#` 的同一侧：删去后左右两侧长度不等；
     - 若 `v` 在 `#` 左侧、`y` 在 `#` 右侧（即 `#` 在 $x$ 中）：由于 $|vxy| \le p$，子串 $vxy$ 只能落入左侧末尾的 $1^p$、分隔符 `#` 与右侧开头的 $0^p$，因此只能删去左侧的 `1` 和右侧的 `0`，导致左侧仍含 $p$ 个 `0` 而右侧 `0` 减少（或右侧仍含 $p$ 个 `1` 而左侧 `1` 减少），两侧不再相等。
   - 全部情形矛盾，故 $L_1$ 非 CFL（也不能被单栈 PDA 识别）。

### 3.2 CFL 的封闭性（Closure Properties）与经典反例

设 $A, B, L$ 为上下文无关语言（CFL），$R$ 为正则语言（RL）：
- **所有正则语言都是 CFL**：给定识别 $R$ 的 DFA $M = (K, \Sigma, \delta, s, F)$，为每个状态 $q \in K$ 设非终结符 $A_q$（以 $A_s$ 为起始符），每条转移 $\delta(p, a) = q$ 写规则 $A_p \to a A_q$，并对**每个接受态 $f \in F$ 加入终止产生式 $A_f \to e$**。例如接受单个 `a` 的 2 状态 DFA（$q_0 \xrightarrow{a} q_1,\ F = \{q_1\}$）转为 $A_{q_0} \to a A_{q_1},\ A_{q_1} \to e$，推出 $A_{q_0} \Rightarrow a A_{q_1} \Rightarrow a$。
- **封闭（closed under）**：
  - **并 $A \cup B$**（新起始符 $S \to S_A \mid S_B$）、**连接 $A \circ B$**（$S \to S_A S_B$）、**星号 $A^*$**（$S \to S_A S \mid e$）、**逆序 $A^R$**、**同态 $h(A)$**、**逆同态 $h^{-1}(A)$**；
  - **与正则语言求交 $L \cap R$**（把识别 $L$ 的 PDA 状态与识别 $R$ 的 DFA 状态做笛卡尔积同步运行，两者同时处于接受态且栈空时接受）；
  - **减去正则语言 $L - R$**（因 $R$ 正则 $\implies \overline{R}$ 正则，故 $L - R = L \cap \overline{R} \in \text{CFL}$）。
- **不封闭（counterexamples）**：
  - **两个 CFL 的交集**：令 $A = \{a^n b^n c^m : n, m \ge 0\}$ 与 $B = \{a^m b^n c^n : m, n \ge 0\}$，两者皆为 CFL，但 $A \cap B = \{a^n b^n c^n : n \ge 0\} \notin \text{CFL}$（3.1 节已证）。
  - **补集与一般差集**：由 3.1 节知 $\{a^n b^n c^n\}$ 非 CFL，但它的补集
    $$\overline{\{a^n b^n c^n\}} = (\Sigma^* - a^* b^* c^*) \cup \{a^i b^j c^k : i \neq j\} \cup \{a^i b^j c^k : j \neq k\}$$
    是 CFL（第一项是正则语言；后两项各自拆成“$<$”与“$>$”两个 CFL 的并，例如 $i < j$ 只需在等量 $a^i b^i$ 后再补至少一个 `b` 和任意个 `c`）。对这个 CFL 再取补（或用 $\Sigma^*$ 减去它）就会得到非 CFL $\{a^n b^n c^n\}$，因此 CFL 对**补集**和**一般差集**均不封闭。
  - **任意子集不保 CFL**：取 $C = \Sigma^*$（CFL）与 $R = \emptyset$（正则），$C - R = \Sigma^*$ 是 CFL，但它的子集 $\{a^n b^n c^n\}$ 非 CFL。
  - **无穷 CFL 未必含无穷正则子语言**：例如 $L_{\text{ab}} = \{a^n b^n : n \ge 0\}$ 是无穷 CFL。设 $B \subseteq L_{\text{ab}}$ 是任意无穷子集，令指数集 $I = \{n \ge 0 : a^n b^n \in B\}$（无穷集）。任取不同的 $i, j \in I$，接后缀 $b^i$ 得 $a^i b^i \in B$ 而 $a^j b^i \notin B$，故 $B$ 有无穷多个 Myhill–Nerode 等价类，任何无穷子集 $B$ 都非正则。

## 4. CFL 构造与判定实战（CFG / PDA Design & Review Exercises）

### 例 1 · 回文与多重不等式 CFG 构造（根据历年期末构造题改编）

> Construct a context-free grammar (CFG) generating $L = \{w w^R a^n b^m c^k : w \in \{a, b\}^*,\ n > m \text{ or } m = k\}$, where $w^R$ denotes the reversal of $w$.

**三步构造**：
1. **按拼接切段**：令 $S \to W X$，其中 $W \to aWa \mid bWb \mid e$ 生成偶长度回文串 $ww^R$（例如 $W \Rightarrow aWa \Rightarrow abWba \Rightarrow abba$，每步左右同步添写同一字符）。
2. **按“或”拆两条分支**：$X \to X_1 \mid X_2$：
   - $X_1$（负责 $n > m$，$k$ 任意）：$X_1 \to A_1 C$，其中 $A_1 \to aA_1b \mid aA_1 \mid a$（先用 $aA_1b$ 同步加一对 `a, b`，用 $aA_1$ 追加多余的 `a`，最后由终止规则 $A_1 \to a$ 保证严格多出至少 1 个 `a`），$C \to cC \mid e$；
   - $X_2$（负责 $m = k$，$n$ 任意）：$X_2 \to A B_2$，其中 $A \to aA \mid e$，$B_2 \to bB_2c \mid e$。
3. **正确性核对**：每次由 $S \to WX$ 生成的串，都由 $W$ 产生一个回文前缀 $ww^R$、由 $X_1$ 或 $X_2$ 产生满足对应不等式的后缀，因此一定存在合法切分使该串属于 $L$；反过来，对 $L$ 中任意串按其合法切分，分别用 $W$ 与相应的 $X_1$ 或 $X_2$ 即可推导生成（注意两段间没有分隔符，判断某串是否合法必须检查是否存在**至少一种**合法切分，不能仅凭一种失败切分下结论）。

### 例 2（23–24 期末第 4 题）· 奇偶与严格不等式同时约束的 CFG

> Construct a CFG generating $L = \{w w^R c a^n b^m : w \in \{a, b\}^*,\ n > m,\ n \text{ is even},\ m \text{ is odd}\}$.

**构造方法（先选满足奇偶约束的最小参数，再每次增 2 保持奇偶）**：
- $S \to R c T$，$R \to aRa \mid bRb \mid e$（生成偶长度回文 $ww^R$）。
- 满足 $n > m$、$n$ 偶、$m$ 奇的最小参数是 $m = 1,\ n = 2$，因此先用 $T \to aa U b$ 生成这两个 `a` 和一个 `b`。
- 记剩余增量 $r = (n - 2)/2$、$s = (m - 1)/2$。因为 $n, m$ 一偶一奇且 $n > m$，必有 $n \ge m + 1$，从而 $n - 2 \ge m - 1$，即 $r \ge s \ge 0$ 且均为整数。
- 令 $U \to aa U bb \mid aa U \mid e$：对任意合法 $(n, m)$，只需先用 $s$ 次 $U \to aaUbb$、再用 $r - s$ 次 $U \to aaU$、最后用 $U \to e$ 即可精确覆盖全部合法串。例如 $(n, m) = (6, 3)$（$r = 2, s = 1$）：$T \Rightarrow aaUb \Rightarrow aaaaUbbb \Rightarrow aaaaaaUbbb \Rightarrow aaaaaabbb$。

### 例 3（24–25 期末第 3 题）· 同一语言同时构造 CFG 与 PDA

> Over $\Sigma = \{a, b, c\}$, let $L_3 = \{a^m b^n c x y^R : x, y \in \{a, b\}^*,\ n \le m \le 3n,\ \lvert x\rvert = \lvert y\rvert \text{ is odd},\ x \text{ and } y \text{ differ only in their first symbol}\}$. Construct both a CFG generating $L_3$ and a PDA accepting $L_3$.

**先化简后半段结构**：设 $x = d_1 u$、$y = d_2 u$（首字符 $d_1 \neq d_2$，且 $|x| = |y|$ 为奇数推出 $|u| = 2k$ 为偶数），则 $x y^R = d_1 u u^R d_2$——外层首尾字符相异，内层 $u u^R$ 是由长度为偶数的 $u$ 构成的回文。

- **(a) CFG 构造**：
  - 切段：$S \to T c V$。
  - $a^m b^n$（$n \le m \le 3n$）：先给每个 `b` 分配 $1$ 个 `a`，剩余 $m - n$ 个 `a`（满足 $0 \le m - n \le 2n$）总能分配给这 $n$ 个 `b`，使每个 `b` 额外再分到 $0$、$1$ 或 $2$ 个 `a`（即每个 `b` 配 $1, 2$ 或 $3$ 个 `a`），写为 $T \to aaaTb \mid aaTb \mid aTb \mid e$。
  - $d_1 u u^R d_2$（$|u|$ 为偶数）：外层定相异首尾 $V \to aRb \mid bRa$；内层用两个非终结符 $R, P$ 交替记录已生成的配对层数奇偶性：$R \to aPa \mid bPb \mid e$（偶数层，可结束），$P \to aRa \mid bRb$（奇数层，必须再展开一层回到偶数层）。
- **(b) PDA 构造（终态且空栈接受）**：

<div class="dia"><svg viewBox="0 0 650 176" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-pda24" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="8" y1="90" x2="24" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <circle cx="42" cy="90" r="16" class="node"/><text x="42" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">s</text>
  <line x1="58" y1="90" x2="102" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="80" y="82" text-anchor="middle" font-size="9.5">e,e/Z</text>
  <circle cx="120" cy="90" r="16" class="node"/><text x="120" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">q<tspan dy="3" font-size="8">0</tspan></text>
  <path d="M 110 76 C 102 46, 138 46, 130 76" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="120" y="47" text-anchor="middle" font-size="9.5">a, e/A</text>
  <line x1="136" y1="90" x2="180" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="158" y="82" text-anchor="middle" font-size="9.5">e,e/e</text>
  <circle cx="198" cy="90" r="16" class="node"/><text x="198" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">q<tspan dy="3" font-size="8">1</tspan></text>
  <path d="M 188 76 C 180 46, 216 46, 208 76" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="198" y="21" text-anchor="middle" font-size="9">b, A/e</text>
  <text x="198" y="33" text-anchor="middle" font-size="9">b, AA/e</text>
  <text x="198" y="45" text-anchor="middle" font-size="9">b, AAA/e</text>
  <line x1="214" y1="90" x2="258" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="236" y="82" text-anchor="middle" font-size="9.5">c,Z/Z</text>
  <circle cx="276" cy="90" r="16" class="node"/><text x="276" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">q<tspan dy="3" font-size="8">2</tspan></text>
  <line x1="292" y1="90" x2="354" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="323" y="70" text-anchor="middle" font-size="9">a,Z/bZ</text>
  <text x="323" y="82" text-anchor="middle" font-size="9">b,Z/aZ</text>
  <circle cx="378" cy="90" r="22" class="node hl"/><text x="378" y="94" text-anchor="middle" font-size="10" font-weight="bold">q<tspan dy="3" font-size="7.5">even</tspan></text>
  <path d="M 366 109 Q 354 134, 366 146" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <path d="M 392 146 Q 404 134, 390 109" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <circle cx="379" cy="152" r="19" class="node"/><text x="379" y="156" text-anchor="middle" font-size="10" font-weight="bold">q<tspan dy="3" font-size="7.5">odd</tspan></text>
  <text x="348" y="137" text-anchor="end" font-size="9">a,e/a ; b,e/b</text>
  <text x="410" y="137" text-anchor="start" font-size="9">a,e/a ; b,e/b</text>
  <line x1="400" y1="90" x2="464" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="432" y="82" text-anchor="middle" font-size="9.5">e,e/e</text>
  <circle cx="490" cy="90" r="24" class="node"/><text x="490" y="94" text-anchor="middle" font-size="10" font-weight="bold">q<tspan dy="3" font-size="7.5">pop</tspan></text>
  <path d="M 480 67 C 470 36, 510 36, 500 67" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="490" y="31" text-anchor="middle" font-size="9.5">a,a/e ; b,b/e</text>
  <line x1="514" y1="90" x2="572" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="543" y="82" text-anchor="middle" font-size="9.5">e,Z/e</text>
  <circle cx="592" cy="90" r="18" class="node hl"/><circle cx="592" cy="90" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="592" y="94" text-anchor="middle" font-size="12" font-weight="bold">f</text>
</svg></div>

按三段说明运行机制，并以 $m=2, n=1, x=\texttt{aab}, y=\texttt{bab}$（即串 `aabcaabbab`）追踪：
1. **前段计数（$q_0, q_1$）**：压入底符 $Z$ 后，读 `aa` 压两个 `A`（栈 `AAZ`）；到 $q_1$ 读 `b` 时非确定弹出 `AA`（1 个 `b` 对应弹出 1、2 或 3 个 `A`），露出栈顶 $Z$ 后读 `c` 进入 $q_2$，保证 $n \le m \le 3n$。
2. **首尾相异（$q_2$）**：读 $d_1 = \texttt{a}$ 时把**相反字符** `b` 压在 $Z$ 之上（栈 `bZ`），供末尾 $d_2 = \texttt{b}$ 核对。
3. **偶长回文（$q_{\text{even}}, q_{\text{odd}}, q_{\text{pop}}$）**：读 $u = \texttt{ab}$ 在 $q_{\text{even}} \to q_{\text{odd}} \to q_{\text{even}}$ 间交替压栈（栈 `babZ`）；只允许从偶数态 $q_{\text{even}}$ 进入 $q_{\text{pop}}$，保证了 $|u|$ 为偶数；接着读 $u^R d_2 = \texttt{bab}$ 依次弹出 `b, a, b` 露出 $Z$，再弹 $Z$ 进入终态 $f$ 接受。

::: details 证明文法生成的语言恰好为目标语言（双向包含证明）
> Let $G$ be the CFG $S \to aB \mid bA,\ A \to a \mid aS \mid BAA,\ B \to b \mid bS \mid ABB$. Prove that $L(G) = L_{\text{eq}} = \{w \in \{a, b\}^+ : C_a(w) = C_b(w)\}$.

1. **证 $L(G) \subseteq L_{\text{eq}}$（推导不变量 / invariant）**：
   - 定义符号权重 $f'(S) = 0,\ f'(a) = f'(A) = 1,\ f'(b) = f'(B) = -1$，串权重为各符号权重之和。
   - 核对每条产生式，左右两端权重完全相等，且每条产生式右部均非空。因此任意推导 $S \Rightarrow^* w$（$w \in \Sigma^*$）既保证 $w$ 非空（$w \in \{a, b\}^+$），又满足 $C_a(w) - C_b(w) = f'(w) = f'(S) = 0$，即 $w \in L_{\text{eq}}$。
2. **证 $L_{\text{eq}} \subseteq L(G)$（对所有非空串 $w \in \{a, b\}^+$ 按串长 $|w|$ 强归纳 / strong induction）**：
   - 令 $f(w) = C_a(w) - C_b(w)$，同时归纳三个命题（**均限定 $w \in \{a, b\}^+$**）：① $f(w) = 0 \implies S \Rightarrow^* w$；② $f(w) = 1 \implies A \Rightarrow^* w$；③ $f(w) = -1 \implies B \Rightarrow^* w$。
   - **基例（$|w| = 1, 2$）**：长 $1$ 时 `a` 由 $A \to a$ 生成、`b` 由 $B \to b$ 生成；长 $2$ 时 `ab` 由 $S \Rightarrow aB \Rightarrow ab$ 生成、`ba` 由 $S \Rightarrow bA \Rightarrow ba$ 生成（无长 $2$ 串满足 $f(w) = \pm 1$）。
   - **归纳步（$|w| = k + 1 \ge 3$）**：假设所有更短非空串成立，按 $f(w)$ 与首字符分类：
     - $f(w) = 0$：若 $w = aw'$，则 $w'$ 非空且 $f(w') = -1$，由归纳假设 $B \Rightarrow^* w'$，故 $S \Rightarrow aB \Rightarrow^* aw' = w$；若 $w = bw'$，同理用 $S \to bA$。
     - $f(w) = 1$ 且 $w = aw'$：此时 $w'$ 非空且 $f(w') = 0$，由归纳假设 $S \Rightarrow^* w'$，故 $A \Rightarrow aS \Rightarrow^* aw' = w$。
     - $f(w) = 1$ 且 $w = bw'$：此时 $f(w') = 2$。考察 $w'$ 的前缀差值：从空前缀的 $0$ 出发，每多读一个字符差值只加 $1$ 或减 $1$，最终到达 $2$，中途必经过 $1$；取首次到达 $1$ 的位置将 $w'$ 切为非空两段 $w' = u_1 u_2$（长度均严格小于 $|w|$），满足 $f(u_1) = 1$ 且 $f(u_2) = 2 - 1 = 1$。由归纳假设 $A \Rightarrow^* u_1$ 且 $A \Rightarrow^* u_2$，于是 $A \Rightarrow BAA \Rightarrow bAA \Rightarrow^* b u_1 u_2 = w$。
     - $f(w) = -1$：与 $f(w) = 1$ 完全对称（交换 `a, b` 与 $A, B$，分别用 $B \to bS$ 与 $B \to ABB$）。
:::

### 例 4（总复习课件 Slide 40）· 线性组合指数 $L = \{a b^m c^n a^{m+2n} c : m, n \ge 0\}$ 的 CFG 与 PDA

> Let $L = \{a b^m c^n a^{m+2n} c : m, n \ge 0\}$ over $\Sigma = \{a, b, c\}$.
>
> 1. Construct a context-free grammar (CFG) $G = (V, \Sigma, R, S)$ generating $L$.
> 2. Design a pushdown automaton (PDA) $M = (K, \Sigma, \Gamma, \Delta, s, F)$ accepting $L$ (by final state and empty stack).

**1. CFG Construction（由外向内按 $b \leftrightarrow a$、$c \leftrightarrow aa$ 嵌套匹配）**：
- $V = \{S, S_1, S_2, a, b, c\}$，$\Sigma = \{a, b, c\}$，起始符 $S$，产生式集：
  $$R = \{S \to a S_1 c,\quad S_1 \to b S_1 a \mid S_2,\quad S_2 \to c S_2 aa \mid e\}.$$
- **Derivation check on $m = 1, n = 1$（`abcaaac`）**：$S \Rightarrow a S_1 c \Rightarrow a b S_1 a c \Rightarrow a b S_2 a c \Rightarrow a b c S_2 aaa c \Rightarrow a b c aaa c$。

**2. PDA Construction（5 状态顺序扫描 + 用栈累积 $m + 2n$ 个 `b`）**：
- $K = \{s, p, q, r, t\}$，初态 $s$，唯一接受态 $F = \{t\}$，$\Sigma = \Gamma = \{a, b, c\}$，转移关系 $\Delta$ 共 7 条：
  1. $((s, a, e), (p, e))$ — read the leading `a`（确认开头 `a`）；
  2. $((p, b, e), (p, b))$ — push one `b` for each `b`（累计 $m$ 个 `b`）；
  3. $((p, e, e), (q, e))$ — switch from `b`-phase to `c`-phase；
  4. $((q, c, e), (q, bb))$ — push two `b`s for each `c`（每个 `c` 压入 2 个 `b`，共累计 $m + 2n$ 个 `b`）；
  5. $((q, e, e), (r, e))$ — switch from `c`-phase to matching `a`-phase；
  6. $((r, a, b), (r, e))$ — pop one `b` for each `a`（逐一抵消 $m + 2n$ 个 `a`）；
  7. $((r, c, e), (t, e))$ — read the trailing `c` and enter final state $t$（只有当栈已完全清空且输入读尽时才被接受）。

### 例 5（总复习课件 Slides 36–39）· 期末高频 CFL 真假判断与封闭性辨析

> Determine whether each of the following statements or languages is **True (must be CFL)** or **False (need not be CFL)**. Justify every answer:
>
> 1. If $L_1, L_2$ are CFLs, which of $L_1 \cap L_2$, $\overline{L_1}$, $L_1 \oplus L_2$, and $L_1^* L_2^*$ **must** be context-free?
> 2. If $L$ is context-free and $R$ is regular, compare $L - R$ vs. $R - L$.
> 3. $L_a = \{x c y : x, y \in \{a, b\}^*,\ \lvert x\rvert \le \lvert y\rvert \le 3\lvert x\rvert\}$;
> 4. $L_b = \{a b^n c^n d^n : n \ge 0\} \cup \{a^i w : w \in \{b, c, d\}^*,\ i \ge 0,\ i \neq 1\}$;
> 5. $L_c = \{a^i b^j c^k : i, j, k \ge 0,\ k = i + j\}$;
> 6. $L_d = \{w u w : w, u \in \Sigma^*\}$.

1. **Only $L_1^* L_2^*$ must be CFL**：CFL 对 Kleene star 与 concatenation 封闭；对交集 $L_1 \cap L_2$、补集 $\overline{L_1}$ 与对称差 $L_1 \oplus L_2$ 均不封闭（取 $L_1 = \Sigma^*$ 得 $L_1 \oplus L_2 = \overline{L_2}$，不保 CFL）。
2. **$L - R$ 必为 CFL，$R - L$ 未必为 CFL**：$L - R = L \cap \overline{R}$ 是 CFL 与正则语言的交集，必为 CFL；但取 $R = \Sigma^*$ 时 $R - L = \overline{L}$，未必为 CFL（如 $L = \overline{\{a^n b^n c^n\}}$）。
3. **$L_a$ 是 CFL（True）**：构造非确定 PDA——读入 `c` 之前，每读入 $x$ 的 1 个字符（`a` 或 `b`），非确定地向栈中压入 **1 个、2 个或 3 个**标记 `X`；读入分隔符 `c` 后切换至弹栈状态，每读入 $y$ 的 1 个字符弹出 1 个 `X`；读完输入且栈空时接受。因压入的总标记数可取区间 $[\lvert x\rvert, 3\lvert x\rvert]$ 内的任意整数，故精确接受 $L_a$。
4. **$L_b$ 不是 CFL（False）**：反设 $L_b \in \text{CFL}$。取正则语言 $R = a b^* c^* d^*$，因第二项要求开头 `a` 的个数 $i \neq 1$，故 $L_b \cap R = \{a b^n c^n d^n : n \ge 0\}$ 也必为 CFL。但这与 $\{b^n c^n d^n\}$ 非 CFL 矛盾（用同态删去首 `a` 或直接对 $a b^p c^p d^p$ 用强版泵引理即得矛盾）。
5. **$L_c$ 是 CFL（True）**：写为 $a^i (b^j c^j) c^i$ 的嵌套结构，直接给 CFG：$S \to a S c \mid T,\ T \to b T c \mid e$。
6. **$L_d$ 是 CFL（True）**：因为题干允许 $w \in \Sigma^*$ 取空串 $w = e$，任意串 $s \in \Sigma^*$ 均可写作 $e \cdot s \cdot e$，故 $L_d = \Sigma^*$（不仅是 CFL，而且是正则语言）。

### 三道独立判定与构造练习

> For each of the following languages, determine whether it is context-free (CFL). Justify your answer.
>
> 1. $L_a = \{w \in \{a, b\}^* : C_a(w) \neq C_b(w),\ w\text{ does not contain }\texttt{abaa}\text{ as a substring}\}$
> 2. $L_b = \{a^i b^j c^i d^j : i, j \ge 0\}$
> 3. $L_c = \{a^m b^n c^k d^l : m, n, k, l \ge 0,\ m + n = k + l\}$

1. **$L_a$ 是 CFL**：
   - 把 $L_a$ 写成 $L_a = L_{\neq} \cap \overline{R}$，其中 $R = (a \cup b)^* abaa (a \cup b)^*$ 正则，故 $\overline{R}$ 正则。只需证 $L_{\neq} = \{w : C_a(w) \neq C_b(w)\}$ 是 CFL，再由 CFL 交正则封闭即得证。
   - **法 A（PDA）**：复用 2.1 节例 1 的抵消法（压栈底标记 $c$ 并在其上方只存多余字符）。读完输入后，**必须检查栈顶是 `a` 或 `b`（绝不能只剩 $c$，否则会误收等量串 `ab`）**，先弹出至少一个多余的 `a` 或 `b` 进入清空态，再把剩余字符与 $c$ 全部弹空并进入接受态。
   - **法 B（CFG）**：先用 $E \to aEb \mid bEa \mid EE \mid e$ 生成所有等量串，再用 $A \to EaE \mid EaA$（含至少 1 个多余 `a`，且多余 `a` 可分散在任意等量段之间）、$B \to EbE \mid EbB$（含至少 1 个多余 `b`），令 $S \to A \mid B$。
2. **$L_b$ 不是 CFL**：
   - 反设 $L_b$ 是 CFL，设泵长度为 $p$，选 $w = a^p b^p c^p d^p \in L_b$。
   - 任取合法切分 $w = uvxyz$（$|vxy| \le p,\ |vy| \ge 1$）。由于每段长 $p$，子串 $vxy$ 至多覆盖相邻两段（不能同时包含 `a` 和 `c`，也不能同时包含 `b` 和 `d`）。取 $t = 0$ 删去 $v$ 和 $y$：因 $|vy| \ge 1$，至少有一段字符个数减少，而与它配对的另一段未受影响，故所得串不属于 $L_b$，矛盾。
3. **$L_c$ 是 CFL（三种证明方法）**：
   - **法一（与正则语言求交）**：先证 $L' = \{w_1 w_2 : w_1 \in \{a, b\}^*,\ w_2 \in \{c, d\}^*,\ |w_1| = |w_2|\}$ 是 CFL（单栈 PDA 在读 `a, b` 时压 `X`，切入后段读 `c, d` 时弹 `X`），再与正则语言 $a^* b^* c^* d^*$ 求交即得 $L_c$。
   - **法二（CFG）**：以 $S_{ad}$ 为起始符，从外向内同步配对（左侧从 `a` 过渡到 `b`，右侧从 `d` 过渡到 `c`）：
     $$S_{ad} \to a S_{ad} d \mid S_{ac} \mid S_{bd},\qquad S_{ac} \to a S_{ac} c \mid S_{bc},\qquad S_{bd} \to b S_{bd} d \mid S_{bc},\qquad S_{bc} \to b S_{bc} c \mid e.$$
   - **法三（4 阶段 PDA）**：设按顺序切换的 4 个状态 $q_a \to q_b \to q_c \to q_d$（防止误收乱序串如 `bacd`）。在 $q_a$ 只读 `a` 压 `X`，在 $q_b$ 只读 `b` 压 `X`，在 $q_c$ 只读 `c` 弹 `X`，在 $q_d$ 只读 `d` 弹 `X`，最后输入耗尽且栈顶仅剩底符 $Z$ 时弹出 $Z$ 接受。

### 正则语言与非 CFL 做并、差、交运算

> Let $K$ be a non-CFL and $R$ be a regular language. If $K \cup R$ is a CFL, determine whether $K - R$ and $K \cap R$ can be context-free languages.

把 $K$ 按是否落在 $R$ 内分成两块，得到 $K = (K - R) \cup (K \cap R)$。

若 $K \cup R$ 是上下文无关语言，由于 CFL 减去正则语言仍为 CFL，从 $K \cup R$ 减去 $R$ 即得 $K - R \in \text{CFL}$。此时如果 $K \cap R$ 也是上下文无关语言，两块取并（CFL 对并封闭）就会推出 $K$ 也是 CFL，与题设矛盾。因此 $K \cap R$ 必定**不是**上下文无关语言。

反过来，只要 $K - R$ 是上下文无关语言，再并回正则语言 $R$ 就得到 $K \cup R$ 也是 CFL。这说明 $K - R$ 与 $K \cup R$ 的分类总是一致。

::: details 确定性、非确定性与双栈模型对比
- **确定性下推自动机（DPDA）** 在每一步至多有一种可选转移，**非确定性下推自动机（NPDA）** 允许尝试多条分支。按识别的语言类比较：$\text{RL} \subsetneq \text{DCFL} \subsetneq \text{CFL}$。
  - $\text{RL} \subsetneq \text{DCFL}$：$\{a^n b^n : n \ge 0\}$ 可由 DPDA 识别，但非正则；
  - $\text{DCFL} \subsetneq \text{CFL}$：无中心分隔符的偶回文语言 $\{w w^R : w \in \{a, b\}^*\}$ 是 CFL，但无法被任何 DPDA 识别（没有分隔符时确定性机器无法确定中点位置）。
- 若给下推自动机增加第二个栈（two-stack PDA），它与下一章的[图灵机](./turing)在计算能力上等价（用左栈存读写头左侧内容、右栈存当前格及右侧内容，具体细节在介绍图灵机纸带后对照理解）。
:::

::: tip 本章回听定位（2026-11-14 朋辈辅学 · 54:07）
- `03:16` CFG 与解析树 · `08:08` **PDA** · `10:29` **构造与 CFG/PDA 等价证明** · `22:13` **CFL 性质和泵引理** · `33:49` 判断语言是否为 CFL（另见 `2026-10-24` 前瞻 `18:41` CFG 和 PDA）。
:::

<SectionPractice section="cfl" />
