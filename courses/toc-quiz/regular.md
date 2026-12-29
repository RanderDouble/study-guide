# 语言、有限自动机与正则表达式

## 1. 语言与字符串运算

> Let $\Sigma = \{a, b\}$ and $L = \{a, b\}$. Compute $L^2$, $L^*$, and $L^+$. Then let $L' = \{e, a\}$, and determine whether $(L')^+$ equals $(L')^*$.

先用本题区分**串运算**与**语言运算**（运算对象不同）：
- **字母表（alphabet）$\Sigma$** 与 **字符串（string）$w$**：$\Sigma$ 是有限符号集；$w$ 是 $\Sigma$ 中符号的有限序列；长度为 $0$ 的唯一串是**空串（empty string）** $e$（也记作 $\varepsilon$）。
- **串运算（作用于单个串）**：
  - **连接（concatenation）** $w_1 w_2$（写作 $w_1 \circ w_2$）、**反转（reversal）** $w^R$、**重复** $w^k$（把同一个串连写 $k$ 次）、**长度（length）** $|w|$。
  - 例如对 $w = \texttt{ab}$，有 $w^R = \texttt{ba}$、$w^2 = \texttt{abab}$、$|w| = 2$。
- **语言运算（作用于串的集合 $L \subseteq \Sigma^*$）**：
  - 区分空语言 $\emptyset$（$0$ 个元素）与**只含空串的语言** $\{e\}$（$1$ 个元素）。在语言运算中，为了简洁，常把单元素语言 $\{w\}$ 简写成 $w$（例如用 $a^*$ 表示 $\{a\}^*$）。
  - **布尔与连接运算**：并（union）$L_1 \cup L_2$、交（intersection）$L_1 \cap L_2$、差（difference）$L_1 - L_2$、连接 $L_1 L_2 = \{w_1 w_2 : w_1 \in L_1,\ w_2 \in L_2\}$。
  - **语言幂（language power）$L^i$**：从 $L$ 中依次选 $i$ 个串拼接（允许选不同串），规定 $L^0 = \{e\}$。
  - **Kleene 星号（Kleene star）** $L^* = \bigcup_{i=0}^{\infty} L^i$（选 $0$ 个或任意有限个串拼接）；**正闭包（positive closure）** $L^+ = \bigcup_{i=1}^{\infty} L^i = L L^*$（至少选 $1$ 个串拼接）。

回到本题：
1. 对 $L = \{a, b\}$：$L^2$ 依次从 $L$ 中各选一个串拼接，得 $L^2 = \{aa, ab, ba, bb\}$（注意不同于只重复同一串的 $\{aa, bb\}$）；$L^* = \Sigma^*$（含空串 $e$）；$L^+ = \Sigma^+ = \Sigma^* - \{e\}$（不含空串）。
2. 对 $L' = \{e, a\}$：虽然 $L^+$ 要求至少从 $L'$ 中选 $1$ 个串，但选到的串本身可以是空串 $e \in L'$，因此 $(L')^+ = (L')^* = \{a\}^*$。只有当 $e \notin L$ 时，才满足 $L^+ = L^* - \{e\}$。

## 2. 有限自动机：DFA、最小化与 NFA {#dfa、nfa-与余数自动机模型}

### 2.1 二进制数模 3 余 1 与 DFA 五元组（Quiz 1 第 2 题）

> Design a 3-state DFA ($q_0, q_1, q_2$) that reads binary strings from most-significant bit to least-significant bit (leading `0`s allowed) and accepts **exactly** the nonempty binary strings whose numerical value is congruent to $1 \pmod 3$. Which statement must hold?
>
> - **A.** The initial state is also an accepting state.
> - **B.** For any fixed input symbol, no two distinct states transition to the same state.
> - **C.** From any state, reading `00` and reading `11` lead to different states.

#### 看图解题与余数更新证明

**确定性有限自动机（deterministic finite automaton, DFA）** 每次读入一个输入字符，根据当前状态和读到的字符，沿着唯一对应的有向边转到下一状态。要判断二进制数除以 3 的余数，不需要记住整个数，只需要用三个状态 $q_0, q_1, q_2$ 分别记录“当前已读前缀对应的自然数除以 3 的余数（0、1、2）”。

<div class="dia"><svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-mod3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="42" y1="86" x2="86" y2="86" class="arrow" marker-end="url(#arr-mod3)"/>
  <circle cx="112" cy="86" r="24" class="node"/><text x="112" y="91" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">0</tspan></text>
  <path d="M 98 65 C 86 28, 138 28, 126 65" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="112" y="29" text-anchor="middle" font-size="11.5">0</text>
  <path d="M 134 76 Q 196 52, 256 76" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="196" y="56" text-anchor="middle" font-size="11.5">1</text>
  <path d="M 256 96 Q 196 120, 134 96" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="196" y="122" text-anchor="middle" font-size="11.5">1</text>
  <circle cx="280" cy="86" r="24" class="node hl"/><circle cx="280" cy="86" r="19" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="280" y="91" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">1</tspan></text>
  <path d="M 302 76 Q 364 52, 424 76" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="364" y="56" text-anchor="middle" font-size="11.5">0</text>
  <path d="M 424 96 Q 364 120, 302 96" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="364" y="122" text-anchor="middle" font-size="11.5">0</text>
  <circle cx="448" cy="86" r="24" class="node"/><text x="448" y="91" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">2</tspan></text>
  <path d="M 434 65 C 422 28, 474 28, 462 65" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="448" y="29" text-anchor="middle" font-size="11.5">1</text>
  <text x="280" y="142" text-anchor="middle" font-size="11" class="atxt">试跑二进制 100（= 4，余 1）：q<tspan dy="2.5" font-size="8">0</tspan><tspan dy="-2.5"> ─1→ q</tspan><tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5"> ─0→ q</tspan><tspan dy="2.5" font-size="8">2</tspan><tspan dy="-2.5"> ─0→ q</tspan><tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">（双圈，接受）</tspan></text>
</svg></div>

1. **为什么只记余数就够？** 设已读二进制前缀的数值为 $N = 3k + r$（其中 $r \in \{0, 1, 2\}$ 是余数）。末尾追加一位 $b \in \{0, 1\}$ 后，新数值为
   $$2N + b = 6k + 2r + b \equiv 2r + b \pmod 3.$$
   可见新余数只取决于旧余数 $r$ 和新位 $b$，与商 $k$ 无关。因此转移规则为 $\delta(q_r, b) = q_{(2r + b)\bmod 3}$。
2. **初态与接受态**：初态（initial state）设为 $q_0$，接受态（accepting state）集合设为 $F = \{q_1\}$（双圈标出）。因为 $q_0 \notin F$，空串 $e$ 自动被拒绝（reject），恰满足“只接受非空串”。

逐项核对三个选项（**答案选 B**）：
- **A 错**：初态 $q_0 \notin F$，空串不被接受。
- **B 对**：由于题目要求恰好识别该语言且只有 3 个状态，三个状态必分别对应余数 0、1、2。读 `0` 时 $(q_0, q_1, q_2) \mapsto (q_0, q_2, q_1)$，读 `1` 时 $(q_0, q_1, q_2) \mapsto (q_1, q_0, q_2)$，都是双射，没有两个不同状态转到同一状态。
- **C 错**：从余数 $r$ 连续代入两次转移公式：读 `00` 得 $2(2r + 0) + 0 = 4r \equiv r \pmod 3$；读 `11` 得 $2(2r + 1) + 1 = 4r + 3 \equiv r \pmod 3$，两者都会回到原状态 $q_r$。

#### DFA 五元组、配置转移与正则语言定义

教材用五元组 $M = (K, \Sigma, \delta, s, F)$ 严格定义 DFA：

| 符号 | 含义 | 对照上面的模 3 余 1 DFA |
| :--- | :--- | :--- |
| $K$ | 有限状态集合（finite set of states） | $\{q_0, q_1, q_2\}$ |
| $\Sigma$ | 输入字母表（input alphabet） | $\{0, 1\}$ |
| $s$ | 起始状态（initial state，$s \in K$） | $q_0$ |
| $F$ | 接受状态集合（accepting states，$F \subseteq K$） | $\{q_1\}$ |
| $\delta$ | 转移函数（transition function）$\delta : K \times \Sigma \to K$ | 每个状态对每个输入字符有且仅有 $1$ 条出边 |

- **配置（configuration）与转移关系**：配置记作 $(q, w)$，表示当前处于状态 $q$、尚未读取的剩余串为 $w$。
  - **一步转移** $\vdash_M$：$(q, aw) \vdash_M (\delta(q, a), w)$（消耗首字符 $a$ 并切到下一状态）。
  - **零步或多步转移** $\vdash_M^*$：一步转移关系 $\vdash_M$ 的自反传递闭包（见[第 1 章](./foundations)）。
- **接受（accept）、拒绝（reject）与识别的语言（recognized language）**：
  - 若存在 $f \in F$ 使 $(s, w) \vdash_M^* (f, e)$，称 $M$ **接受** $w$；否则停在非接受态，称 $M$ **拒绝** $w$。
  - $M$ 识别的语言定义为
    $$L(M) = \{w \in \Sigma^* : \exists f \in F,\ (s, w) \vdash_M^* (f, e)\}.$$
  - 特别地，空串 $e \in L(M) \iff s \in F$。
- **正则语言（regular language）**：如果存在一台 DFA $M$ 使得 $L = L(M)$，称语言 $L$ 是正则语言。

#### 吸收死状态（Sink State）示例：禁止出现子串 `bbb`

> Over $\Sigma = \{a, b\}$, construct a DFA recognizing the language $L = \{w \in \{a, b\}^* : w\text{ does not contain }\texttt{bbb}\text{ as a substring}\}$.

用 $q_0, q_1, q_2$ 记录当前末尾连续 `b` 的个数（0、1、2 个），均为接受态；一旦连续读到第 3 个 `b`，就进入非接受态 $q_3$，此后无论再读 `a` 还是 `b` 都留在 $q_3$（这种一旦进入就再也无法离开的非接受态称为**死状态 / sink state**）。完整转移表如下（初态 $q_0$，接受态 $F = \{q_0, q_1, q_2\}$）：

| 状态 | 含义 | 读 `a` | 读 `b` | 是否接受 |
| :---: | :--- | :---: | :---: | :---: |
| $q_0$ | 末尾有 0 个连续 `b`（初态） | $q_0$ | $q_1$ | 是 |
| $q_1$ | 末尾有 1 个连续 `b` | $q_0$ | $q_2$ | 是 |
| $q_2$ | 末尾有 2 个连续 `b` | $q_0$ | $q_3$ | 是 |
| $q_3$ | 已出现 `bbb`（死状态） | $q_3$ | $q_3$ | 否 |

验算两个串：`bba` 走 $q_0 \xrightarrow{b} q_1 \xrightarrow{b} q_2 \xrightarrow{a} q_0 \in F$（接受）；`bbba` 走 $q_0 \xrightarrow{b} q_1 \xrightarrow{b} q_2 \xrightarrow{b} q_3 \xrightarrow{a} q_3 \notin F$（进入死状态后任意后缀都无法使输入被接受，拒绝）。

### 2.2 合并无法区分的状态：Myhill–Nerode 与 DFA 最小化

#### 两个前缀何时可以合并成一个状态？

考虑语言 $L = (ab \cup ba)^*$（把串从头按每两位切分，每组必须是 `ab` 或 `ba`）。比较三个前缀 `ab`、`ba` 和 `a`：
- 对任意后缀 $z$，因为 `ab` 和 `ba` 都已经完成整组配对，所以 `ab` 接 $z$ 属于 $L$ 当且仅当 `ba` 接 $z$ 属于 $L$；
- 但对后缀 $z = \texttt{b}$，`a` 接 `b` 得 `ab` $\in L$，而 `ab` 接 `b` 得 `abb` $\notin L$。我们称后缀 `b` **区分（distinguish）** 了 `a` 与 `ab`（`b` 是它们的**区分后缀 / distinguishing suffix**）。

**Myhill–Nerode 等价关系（equivalence relation）** $\approx_L$ 把上述性质写成正式定义：
$$x \approx_L y \iff \forall z \in \Sigma^*,\ (xz \in L \iff yz \in L).$$

**为什么最小 DFA 的状态数恰好等于 $\approx_L$ 的等价类个数？** 分两个方向说明：
1. **下界（任何 DFA 至少需要这么多状态）**：在任意识别 $L$ 的 DFA 中，如果两个前缀 $x, y$ 从初态出发到达**同一个状态 $q$**，那么从 $q$ 继续读取任意相同后缀 $z$ 必然落到同一终点状态，因此 $xz \in L \iff yz \in L$，即 $x \approx_L y$。逆否命题说明：若 $x \not\approx_L y$（属于不同等价类），它们在任何识别 $L$ 的 DFA 中都**必须到达不同状态**。
2. **上界（恰用等价类个数就能造出 DFA）**：当 $\approx_L$ 只有有限个等价类时，把每个等价类 $[x]$ 当作一个状态，令初态为 $[e]$，接受态为 $\{[x] : x \in L\}$，转移定义为 $\delta([x], c) = [xc]$。该转移与代表元选择无关（若 $x \approx_L y$，则对任意 $z$ 有 $xcz \in L \iff ycz \in L$，故 $xc \approx_L yc$）。由此得到唯一（在状态重命名即**同构 / isomorphism** 意义下）的最小 DFA。

#### 经典应用：用 Myhill–Nerode 列出 $L = (ab \cup ba)^*$ 的 4 个等价类

把任意前缀按从左到右每两位一组划分，恰好有 4 种互不相交、覆盖全部 $\{a, b\}^*$ 的情形：
- $[e] = L$（已全部配对完成，例如 `e`、`ab`、`abba`）：后续能接的合法后缀集合为 $L$；
- $[a] = La$（前面配对完成，末尾多出一个 `a`）：后续必须先接一个 `b` 补完该组，合法后缀集合为 $bL$；
- $[b] = Lb$（前面配对完成，末尾多出一个 `b`）：后续必须先接一个 `a` 补完该组，合法后缀集合为 $aL$；
- $[aa] = L(aa \cup bb)\Sigma^*$（某一组出现非法配对 `aa` 或 `bb`）：无论后面接什么都不属于 $L$，合法后缀集合为 $\emptyset$。

同一类内所有前缀拥有完全相同的合法后缀集合，因此类内任意两串等价；而任意两类的合法后缀集合不同（空串 $e$ 区分 $[e]$ 与其余三类，`b` 区分 $[a]$ 与 $[b], [aa]$，`a` 区分 $[b]$ 与 $[aa]$），故不能再合并，最小 DFA 恰好有 **4 个状态**。

顺带可得一个重要推论：**语言 $L_{\text{eq}} = \{a^n b^n : n \ge 0\}$ 不是正则语言**。对任意两个不同的自然数 $i \neq j$，前缀 $a^i$ 与 $a^j$ 在后缀 $b^i$ 下有 $a^i b^i \in L_{\text{eq}}$ 而 $a^j b^i \notin L_{\text{eq}}$，因此 $a^0, a^1, a^2, \dots$ 属于无穷多个两两不同的 Myhill–Nerode 等价类，任何有限状态数的 DFA 都无法识别它。

#### 划分细分法（Partition Refinement）：把任意 DFA 化简到最小

1. **删除不可达状态（unreachable states）**：从初态出发做图搜索，只保留可达状态（不可达状态不影响语言）。
2. **初始化分**：取 $F$ 与 $K \setminus F$ 中**非空**的集合作为初始分组 $\Pi_0$（若 $F = \emptyset$ 或 $F = K$，初始只有 1 个组；空后缀 $e$ 直接区分接受态与非接受态）。
3. **逐轮细分**：检查同一组内的两个状态 $p, q$。如果存在字符 $a \in \Sigma$ 使后继状态 $\delta(p, a)$ 与 $\delta(q, a)$ 落在**不同组**，说明这两个后继可被某后缀 $z$ 区分，那么 $p$ 与 $q$ 就可被后缀 $az$ 区分，必须拆入不同组。
4. **构造商自动机（quotient automaton）**：当划分不再变化时，把每个最终等价类合成 1 个状态，转移沿用原组内状态的后继所在组。

> Minimize the following 5-state DFA over $\Sigma = \{0, 1\}$ with initial state $A$ and accepting state $F = \{D\}$.

| 状态 | 读 `0` | 读 `1` | 是否接受 |
| :---: | :---: | :---: | :---: |
| $A$（初态） | $B$ | $C$ | 否 |
| $B$ | $B$ | $D$ | 否 |
| $C$ | $C$ | $D$ | 否 |
| $D$ | $D$ | $D$ | 是 |
| $E$ | $E$ | $E$ | 否 |

1. **去不可达态**：从 $A$ 出发仅可达 $\{A, B, C, D\}$，删去不可达状态 $E$。
2. **逐轮按后继状态所在组细分**：

| 轮次 | 当前划分 $\Pi_i$ | 组内各状态 `(读 0 后继所在组, 读 1 后继所在组)` | 细分结果 |
| :--- | :--- | :--- | :--- |
| $\Pi_0$ | $G_1 = \{A, B, C\},\ G_2 = \{D\}$ | $A \to (G_1, G_1)$；$B \to (G_1, G_2)$；$C \to (G_1, G_2)$ | $A$ 读 `1` 的后继在 $G_1$，与 $B, C$ 读 `1` 的后继所在组不同 $\implies$ 拆开 |
| $\Pi_1$ | $\{A\},\ \{B, C\},\ \{D\}$ | $\{B, C\}$ 内 $B, C$ 读 `0` 后继均在 $\{B, C\}$、读 `1` 后继均在 $\{D\}$ | 全部一致，划分稳定 |

3. **写出 3 状态最小商自动机**：状态为 $[A] = \{A\}$（初态）、$[B] = [C] = \{B, C\}$、$[D] = \{D\}$（接受态）；转移为 $[A] \xrightarrow{0,1} [B]$，$[B] \xrightarrow{0} [B]$、$[B] \xrightarrow{1} [D]$，$[D] \xrightarrow{0,1} [D]$。空串区分 $[D]$ 与其余两组，`1` 区分 $[A]$ 与 $[B]$，三状态为最简。

### 2.3 非确定性有限自动机（NFA）与子集构造法 {#闭包与子集构造法-nfa-→-dfa}

> Convert the following $\varepsilon$-NFA over $\Sigma = \{0, 1\}$ (initial state $q_0$, accepting state $q_2$) into an equivalent complete DFA using subset construction. Find the initial state and the number of accepting states of the reachable complete DFA.

<div class="dia"><svg viewBox="0 0 560 215" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-q12" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="40" y1="88" x2="84" y2="88" class="arrow" marker-end="url(#arr-q12)"/>
  <circle cx="110" cy="88" r="22" class="node"/><text x="110" y="93" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">0</tspan></text>
  <line x1="132" y1="88" x2="254" y2="88" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="193" y="79" text-anchor="middle" font-size="12">ε</text>
  <circle cx="280" cy="88" r="22" class="node"/><text x="280" y="93" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">1</tspan></text>
  <path d="M 300 76 Q 365 44, 428 76" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="365" y="54" text-anchor="middle" font-size="12">ε</text>
  <path d="M 428 100 Q 365 130, 300 100" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="365" y="126" text-anchor="middle" font-size="12">ε</text>
  <circle cx="450" cy="88" r="22" class="node hl"/><circle cx="450" cy="88" r="17" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="450" y="93" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">2</tspan></text>
  <path d="M 436 70 Q 280 -8, 124 70" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="280" y="24" text-anchor="middle" font-size="12">1</text>
  <circle cx="280" cy="182" r="22" class="node"/><text x="280" y="187" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">3</tspan></text>
  <path d="M 124 106 Q 186 158, 256 178" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="168" y="166" text-anchor="middle" font-size="12">1</text>
  <path d="M 268 108 Q 246 135, 268 162" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="242" y="140" text-anchor="middle" font-size="12">0</text>
  <path d="M 292 162 Q 314 135, 292 108" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="318" y="140" text-anchor="middle" font-size="12">0</text>
</svg></div>

#### NFA 如何运行，以及为什么需要子集构造（Subset Construction）

**非确定性有限自动机（nondeterministic finite automaton, NFA）** 定义为五元组 $M = (K, \Sigma, \Delta, s, F)$。与 DFA 相比，转移不再要求“唯一出边”，而是任意**转移关系** $\Delta \subseteq K \times (\Sigma \cup \{e\}) \times K$：同一状态读同一字符可以有 0 条、1 条或多条出边，也可以不读字符直接沿 $\varepsilon$-边跳转。只要**存在至少一条路径**在读完输入 $w$ 后停在 $F$ 中，就接受 $w$。

先在上图追踪两个极短输入：
- **输入空串 $e$**：从 $q_0$ 出发还没读字符，就可以沿 $\varepsilon$-边停在 $q_0$，或走到 $q_1$，或再走到 $q_2$。可能处于的状态集合为 $\{q_0, q_1, q_2\}$，因为其中包含接受态 $q_2$，所以接受空串 $e$。
- **输入单个 `1`**：从 $\{q_0, q_1, q_2\}$ 出发读 `1`，$q_0$ 可走到 $q_3$，$q_2$ 可走到 $q_0$（再沿 $\varepsilon$-边可达 $q_1, q_2$），$q_1$ 无 `1`-出边。可能处于的状态集合变为 $\{q_0, q_1, q_2, q_3\}$。

**子集构造法（subset construction / determinization）** 的核心思想：用 DFA 的**一个状态**同时记录 NFA 此刻可能处于的**整个状态集合 $S \subseteq K$**。定义三个基本运算：
1. **单状态与集合的 $\varepsilon$-闭包（$\varepsilon$-closure）**：$E(q)$ 是从 $q$ 出发只走零条或多条 $\varepsilon$-边可达的状态集（必含 $q$ 自身）；对任意状态集合 $S \subseteq K$，定义 $E(S) = \bigcup_{q \in S} E(q)$。
2. **整组状态的字符后继**：$\operatorname{move}(S, a) = \{p \in K : \exists q \in S,\ (q, a, p) \in \Delta\}$。新 DFA 的转移函数为 $\delta'(S, a) = E(\operatorname{move}(S, a))$。只有当集合 $S$ 中**所有状态**都没有字符 $a$ 的出边时，目标才为空集 $\emptyset$（此时引入死状态 $\emptyset$ 以满足**完整性 / complete**：每个保留状态对每个字符都有唯一出边）。
3. **新初态与新接受态**：新初态为 $s' = E(q_0)$；凡是包含至少一个原接受态的子集（$S \cap F \neq \emptyset$）均为新接受态。

按发现顺序用**广度优先搜索（BFS）** 展开所有**可达（reachable）** 子集，求解本题：
- 先算各单状态 $\varepsilon$-闭包：$E(q_0) = \{q_0, q_1, q_2\}$，$E(q_1) = E(q_2) = \{q_1, q_2\}$，$E(q_3) = \{q_3\}$。
- 新初态为 $S_A = E(q_0) = \{q_0, q_1, q_2\}$（含 $q_2$，接受）。用数字串简记集合（如 `012` 代表 $\{q_0, q_1, q_2\}$），完整可达转移表与状态图如下（为避免与闭包 $E(\cdot)$ 和接受态集 $F$ 混淆，新状态记作 $S_A \dots S_E$ 与 $\emptyset$）：

```mermaid
flowchart LR
    Start["起点"] --> SA["S_A（终）"]
    SA -->|0| SB["S_B"]
    SA -->|1| SC["S_C（终）"]
    SB -->|0| SD["S_D（终）"]
    SB -->|1| Dead["∅（死状态）"]
    SC -->|0| SE["S_E（终）"]
    SC -->|1| SC
    SD -->|0| SB
    SD -->|1| SA
    SE -->|0| SE
    SE -->|1| SA
    Dead -->|"0 或 1"| Dead
```

| 新状态 | 原状态集合 | 一条可达输入 | 读 `0` | 读 `1` | 含 $q_2$（接受） |
| :---: | :---: | :---: | :---: | :---: | :---: |
| $S_A$（初态） | `012` | $e$ | $S_B$ | $S_C$ | 是 |
| $S_B$ | `3` | `0` | $S_D$ | $\emptyset$ | 否 |
| $S_C$ | `0123` | `1` | $S_E$ | $S_C$ | 是 |
| $S_D$ | `12` | `00` | $S_B$ | $S_A$ | 是 |
| $S_E$ | `123` | `10` | $S_E$ | $S_A$ | 是 |
| $\emptyset$ | $\emptyset$ | `01` | $\emptyset$ | $\emptyset$ | 否 |

例如 $S_E = \{q_1, q_2, q_3\}$ 读 `1`：只有 $q_2$ 有 `1`-出边到 $q_0$，再取 $E(\{q_0\}) = \{q_0, q_1, q_2\} = S_A$。**结论**：可达完整 DFA 共 $6$ 个状态，初态为 $\{q_0, q_1, q_2\}$，接受态有 **$4$ 个**（$S_A, S_C, S_D, S_E$）。

- **说明（第 11 题与第 12 题的区别）**：3 状态 NFA 的候选子集有 $2^3 = 8$ 个，第一次小测第 11 题中这 8 个候选子集恰好全部可达；本题（第 12 题）4 状态 NFA 有 $2^4 = 16$ 个候选子集，其中只有 6 个可达。

#### 三状态 NFA 逐步演练

> Given the NFA over $\Sigma = \{0, 1\}$ with $s = q_0$, $F = \{q_2\}$, and transitions $(q_0, \varepsilon, q_1)$, $(q_0, 0, q_0)$, $(q_1, 1, q_2)$, $(q_2, 0, q_2)$, determine whether it accepts the empty string and construct its reachable complete DFA.

<Walkthrough title="子集构造四步演练：带 ε-边的 NFA 转完整 DFA" :steps="[
  '求各单状态 ε-闭包：从 q₀ 沿空边能到 q₁，不能到 q₂，故 E(q₀)={q₀,q₁}，E(q₁)={q₁}，E(q₂)={q₂}。',
  '定初态：DFA 初态为 E(q₀) = {q₀, q₁}。因不含原终态 q₂，不是接受态（故原机拒绝空串）。',
  '展开 {q₀, q₁}：读 0 → move={q₀} → E({q₀})={q₀,q₁}（自环）；读 1 → move={q₂} → E({q₂})={q₂}（含 q₂，接受态）。',
  '展开 {q₂} 与死状态 ∅：{q₂} 读 0 → {q₂}，读 1 → 集合内无状态有 1-出边，转入死状态 ∅；∅ 对 0、1 均自环。共 3 个可达状态。'
]">
<div class="dia"><svg viewBox="0 0 560 218" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-reg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-">
    <rect x="16" y="8" width="528" height="32" rx="6" class="box"/>
    <text x="280" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">原 NFA：s=q<tspan dy="2.5" font-size="8.5">0</tspan><tspan dy="-2.5">, F={q</tspan><tspan dy="2.5" font-size="8.5">2</tspan><tspan dy="-2.5">}；边 (q</tspan><tspan dy="2.5" font-size="8.5">0</tspan><tspan dy="-2.5">,ε,q</tspan><tspan dy="2.5" font-size="8.5">1</tspan><tspan dy="-2.5">), (q</tspan><tspan dy="2.5" font-size="8.5">0</tspan><tspan dy="-2.5">,0,q</tspan><tspan dy="2.5" font-size="8.5">0</tspan><tspan dy="-2.5">), (q</tspan><tspan dy="2.5" font-size="8.5">1</tspan><tspan dy="-2.5">,1,q</tspan><tspan dy="2.5" font-size="8.5">2</tspan><tspan dy="-2.5">), (q</tspan><tspan dy="2.5" font-size="8.5">2</tspan><tspan dy="-2.5">,0,q</tspan><tspan dy="2.5" font-size="8.5">2</tspan><tspan dy="-2.5">)</tspan></text>
  </g>
  <g data-show="1-" data-hl="1">
    <rect x="16" y="72" width="144" height="44" rx="8" class="box"/>
    <text x="88" y="91" text-anchor="middle" font-size="12" font-weight="bold">E(q<tspan dy="2.5" font-size="8.5">0</tspan><tspan dy="-2.5">) = {q</tspan><tspan dy="2.5" font-size="8.5">0</tspan><tspan dy="-2.5">, q</tspan><tspan dy="2.5" font-size="8.5">1</tspan><tspan dy="-2.5">}</tspan></text>
    <text x="88" y="107" text-anchor="middle" font-size="11">E(q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">)={q</tspan><tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">}, E(q</tspan><tspan dy="2.5" font-size="8">2</tspan><tspan dy="-2.5">)={q</tspan><tspan dy="2.5" font-size="8">2</tspan><tspan dy="-2.5">}</tspan></text>
  </g>
  <g data-show="2-" data-hl="2">
    <rect x="190" y="72" width="95" height="44" rx="8" class="node"/>
    <text x="237" y="99" text-anchor="middle" font-size="13" font-weight="bold">{q<tspan dy="3" font-size="9">0</tspan><tspan dy="-3">, q</tspan><tspan dy="3" font-size="9">1</tspan><tspan dy="-3">}</tspan></text>
    <line x1="164" y1="94" x2="188" y2="94" class="arrow" marker-end="url(#arr-reg)"/>
  </g>
  <g data-show="3-" data-hl="3">
    <path d="M 220 72 C 210 44, 265 44, 255 72" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="237" y="54" text-anchor="middle" font-size="11">0</text>
    <line x1="285" y1="94" x2="345" y2="94" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="315" y="86" text-anchor="middle" font-size="11">1</text>
    <rect x="348" y="72" width="76" height="44" rx="8" class="node hl"/>
    <rect x="352" y="76" width="68" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="386" y="99" text-anchor="middle" font-size="13" font-weight="bold">{q<tspan dy="3" font-size="9">2</tspan><tspan dy="-3">}</tspan></text>
  </g>
  <g data-show="4-" data-hl="4">
    <path d="M 370 72 C 360 44, 412 44, 402 72" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="386" y="54" text-anchor="middle" font-size="11">0</text>
    <line x1="424" y1="94" x2="474" y2="94" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="449" y="86" text-anchor="middle" font-size="11">1</text>
    <rect x="476" y="72" width="64" height="44" rx="8" class="node wn"/>
    <text x="508" y="99" text-anchor="middle" font-size="13" font-weight="bold">∅</text>
    <path d="M 494 116 C 484 148, 532 148, 522 116" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="508" y="156" text-anchor="middle" font-size="11">0, 1</text>
  </g>
  <g data-show="1-">
    <rect x="16" y="176" width="528" height="30" rx="6" class="box"/>
    <text x="280" y="195" text-anchor="middle" font-size="11.5">只有当子集内所有状态对字符 a 都无出边时，目标才为空集 ∅（对全部字符自环）</text>
  </g>
</svg></div>
</Walkthrough>

::: details 补语言（Complement）的正确构造与 NFA 直接翻转为何失效
固定字母表 $\Sigma$，语言 $L$ 的**补（complement）** 定义为 $\overline{L} = \Sigma^* \setminus L$。给出一台 NFA $N$，构造识别 $\overline{L(N)}$ 的完整步骤是：
1. 先用子集构造法将 $N$ 确定化，并补齐缺失转移（必要时加死状态 $\emptyset$），得到完整 DFA $D = (K', \Sigma, \delta', s', F')$；
2. 把 $D$ 的接受态与非接受态互换，得到 $D' = (K', \Sigma, \delta', s', K' \setminus F')$。因为完整 DFA 对每个输入串只有唯一一条运行路径，终点落入 $F'$ 与落入 $K' \setminus F'$ 严格互斥，故 $L(D') = \overline{L(N)}$。

**不能直接交换 NFA 的接受态与非接受态**：假设 NFA 读完 `a` 有两条路径，一条停在接受态、一条停在非接受态。原 NFA 接受 `a`；直接交换后，原来的非接受路径变成了接受路径，结果依然接受 `a`，并非补语言。
:::

## 3. 正则表达式、互转构造与闭包性质 {#正则表达式、gfa-删节点法与语义等价}

### 真题引入 · 正则表达式语义等价与最短区分串（改编自 Quiz 1 第 5、19 题）

> Answer the following two questions over $\Sigma = \{a, b\}$:
>
> 1. Does the string `ba` belong to the language denoted by `(a*b*)*`?
> 2. Let $r = (a \cup bb)^*$ and $s = a^*(ba^*ba^*)^*$. Find the shortest string distinguishing $L(r)$ from $L(s)$ (and its length).

**正则表达式（regular expression, RE）** 是一条有限字符串记号 $r$，它所表示的语言记作 $L(r)$；当 $L(r) = L(s)$ 时，称两个正则表达式**等价（equivalent）**。三种基本运算与优先级如下：
- **原子表达式**：$\emptyset$ 表示空语言，$e$ 表示 $\{e\}$，单字符 $a \in \Sigma$ 表示 $\{a\}$。
- **连接（concatenation）** $r_1 r_2$（$L(r_1 r_2) = L(r_1) L(r_2)$）；**并（union）** $r_1 \cup r_2$（$L(r_1 \cup r_2) = L(r_1) \cup L(r_2)$）；**Kleene 星号** $r^*$（$L(r^*) = L(r)^*$）。
- **运算优先级**：星号 $*$ 最高，其次连接，并 $\cup$ 最低（例如 `a ∪ bb` 是 `a` 或 `bb`，不是 `(a ∪ b)b`）。
- 区分 $L(r)$ 与 $L(s)$ 的串（distinguishing string）指**恰好属于其中一个语言、不属于另一个语言**的串。

逐题求解：
1. **属于**：`(a*b*)*` 外层星号允许拼接任意轮，每轮中 `a*` 和 `b*` 都可取 0 次。第 1 轮取 `b`（0 个 `a`、1 个 `b`），第 2 轮取 `a`（1 个 `a`、0 个 `b`），拼接即得 `ba`。
2. **最短区分串为 `bab`（长度为 3）**：$L(r)$ 要求 `b` 每次出现都必须相邻成对；$L(s)$ 只要求 `b` 的总数为偶数，两个 `b` 之间可以夹任意个 `a`。检查所有长度 $\le 2$ 的串：$L(r)$ 与 $L(s)$ 都恰接受 `e, a, aa, bb`；长度为 3 时，`bab` $\in L(s)$ 且 `bab` $\notin L(r)$。

### 3.1 Thompson 构造（RE → NFA）

**Thompson 构造**按正则表达式的语法结构自底向上拼出等价 NFA（每次组合前对子机器状态重命名，保证状态集互不相交）：
- **基础构件**：
  - $\emptyset$：1 个非接受初态（$F = \emptyset$）；
  - $e$：1 个既是初态又是接受态的状态；
  - 单字符 $a$：初态 $s$ 经边 `a` 连到唯一接受态 $f$。
- **复合规则**（给定子 NFA $M_1 = (K_1, \Sigma, \Delta_1, s_1, F_1)$ 与 $M_2 = (K_2, \Sigma, \Delta_2, s_2, F_2)$）：
  - **并 $L(M_1) \cup L(M_2)$**：新建初态 $s$，加空边 $(s, e, s_1)$、$(s, e, s_2)$，新接受态 $F = F_1 \cup F_2$。
  - **连接 $L(M_1) L(M_2)$**：保留原初态 $s_1$，从 $F_1$ 中每个状态加空边连到 $s_2$，取消 $F_1$ 的接受态身份，令新接受态 $F = F_2$。
  - **星号 $L(M_1)^*$**：在这一通用构造中，新建接受初态 $s$，加空边 $(s, e, s_1)$，并从 $F_1$ 中每个状态加空边回连 $s_1$，令新接受态 $F = F_1 \cup \{s\}$。

**小例子实作：按 Thompson 规则构造 $(a \cup b)^*$**：
1. 造单字符机 $M_a$（$p_1 \xrightarrow{a} p_2$）与 $M_b$（$p_3 \xrightarrow{b} p_4$）；
2. 做并运算：加新初态 $p_0$ 与空边 $p_0 \xrightarrow{e} p_1$、$p_0 \xrightarrow{e} p_3$，接受态 $\{p_2, p_4\}$；
3. 做星号运算：加新接受初态 $s$，加空边 $s \xrightarrow{e} p_0$，并从 $p_2, p_4$ 各加空边回连 $p_0$，接受态 $\{s, p_2, p_4\}$。验算 `ab`：$s \xrightarrow{e} p_0 \xrightarrow{e} p_1 \xrightarrow{a} p_2 \xrightarrow{e} p_0 \xrightarrow{e} p_3 \xrightarrow{b} p_4$（接受）。
- **为什么通用星号构造不直接把原初态 $s_1$ 设为接受态？** 反例：若 $M_1$ 在 $s_1$ 读 `a` 自环、读 `b` 去唯一终态（$L(M_1) = a^*b$），直接把 $s_1$ 改成接受态就会误接受 `a`，但 $(a^*b)^*$ 的任何非空串都必须以 `b` 结尾。

#### 紧凑等价 NFA 构造示例（改编自 Quiz 1 第 9 题四图选一）

> Over $\Sigma = \{0, 1\}$, construct an NFA that recognizes $L((0(01)^* \cup 11)^* 1)$.

下图是在等价化简后得到的 5 状态紧凑 NFA（省去了多余空边）：

<div class="dia"><svg viewBox="0 0 340 194" style="max-width:380px" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="reg-q1-9-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1.2 L9,5 L0,8.8 z" fill="currentColor"/></marker></defs>
  <line x1="40" y1="82" x2="62.5" y2="82" stroke="currentColor" stroke-width="1.5" marker-end="url(#reg-q1-9-arr)"/>
  <circle cx="80" cy="82" r="16" class="node"/><text x="80" y="86.5" text-anchor="middle" font-size="13">q<tspan dy="3" font-size="9">0</tspan></text>
  <circle cx="185" cy="82" r="16" class="node"/><text x="185" y="86.5" text-anchor="middle" font-size="13">q<tspan dy="3" font-size="9">1</tspan></text>
  <circle cx="290" cy="82" r="16" class="node"/><text x="290" y="86.5" text-anchor="middle" font-size="13">q<tspan dy="3" font-size="9">2</tspan></text>
  <circle cx="80" cy="166" r="16" class="node"/><text x="80" y="170.5" text-anchor="middle" font-size="13">q<tspan dy="3" font-size="9">3</tspan></text>
  <circle cx="290" cy="166" r="16" class="node hl"/><circle cx="290" cy="166" r="12.4" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="290" y="170.5" text-anchor="middle" font-size="13">q<tspan dy="3" font-size="9">4</tspan></text>
  <path d="M96,82 L167.5,82" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="132" y="75" text-anchor="middle" font-size="12">0</text>
  <path d="M177,68 Q132,44 88,68" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="132" y="52" text-anchor="middle" font-size="12">ε</text>
  <path d="M201,82 L272.5,82" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="237" y="75" text-anchor="middle" font-size="12">0</text>
  <path d="M80,98 L80,148.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="71" y="127" text-anchor="middle" font-size="12">1</text>
  <path d="M94,89 L274,159" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="185" y="116" text-anchor="middle" font-size="12">1</text>
  <path d="M66,157 Q34,124 66,91" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="40" y="127" text-anchor="middle" font-size="12">1</text>
  <path d="M282,68 Q237,40 193,68" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="237" y="48" text-anchor="middle" font-size="12">1</text>
</svg></div>

- **按结构读图**：把 $q_0$ 作为外层星号 `(...)*` 的分块起点——上方支路 `q₀ —0→ q₁` 接环 `q₁ —0→ q₂ —1→ q₁` 再经 `ε` 回 $q_0$，恰好生成 `0(01)*`；下方支路 `q₀ —1→ q₃ —1→ q₀` 生成 `11`；斜边 `q₀ —1→ q₄` 读末尾的 `1` 进入唯一接受态 $q_4$。
- **短串核对（注意判定 NFA 拒绝必须检查全部路径）**：
  - `1`：走 $q_0 \xrightarrow{1} q_4 \in F$，接受；
  - `11`：读第一个 `1` 后可达状态集为 $\{q_3, q_4\}$；读第二个 `1` 时，$q_4$ 无 `1`-出边，$q_3$ 回到 $q_0$，最终可达集合为 $\{q_0\}$（不含 $q_4$），所有路径都未停在终态，因此拒绝；
  - `0011`：拆成 `0(01)`（$q_0 \xrightarrow{0} q_1 \xrightarrow{0} q_2 \xrightarrow{1} q_1 \xrightarrow{\varepsilon} q_0$）接 `1`（$q_0 \xrightarrow{1} q_4$），接受。

### 3.2 广义 NFA 与状态消除法（NFA → RE）

**广义 NFA（generalized NFA，教材简称 GFA，也写作 GNFA）** 允许每条有向边标上**任意正则表达式 $r$**：沿该边走一步，相当于一次性读完一个属于 $L(r)$ 的子串。例如，若 $p \xrightarrow{a \cup b} q \xrightarrow{c^*} r$，则输入 `acc` 可沿第一步读 `a`、第二步读 `cc` 从 $p$ 到达 $r$。

**状态消除法（state elimination）完整步骤**：
1. **初始化为规范 GFA**：新建唯一初态 $s_G$（无入边）连空边 $e$ 到原初态，新建唯一终态 $f_G$（无出边）由原所有接受态连空边 $e$ 指向它；若同一对状态 $(p, r)$ 之间有多条平行边，把它们的标签取并合并为一条边；若无边，视其标签为 $\emptyset$。
2. **逐个消除中间状态 $q$**：对每一对满足 $p \neq q,\ r \neq q$ 的状态 $(p, r)$，把“经由 $q$ 绕道到 $r$”的路径并入直达边 $p \to r$：
   $$R_{pr}^{\text{new}} = R_{pr} \cup R_{pq} (R_{qq})^* R_{qr}.$$
   （当 $q$ 无自环时 $R_{qq} = \emptyset$，由第 1 章知 $\emptyset^* = \{e\}$，因此退化为 $R_{pr} \cup R_{pq} R_{qr}$。）
3. **读取答案**：所有中间状态删完后，图上只剩唯一一条边 $s_G \to f_G$，其标签即为等价正则表达式。
   - **与课本动态规划写法的对应**：设状态编号为 $1, \dots, n$，记 $R(i, j, k)$ 为从状态 $i$ 到状态 $j$、只允许经过编号 $\le k$ 的中间状态的路径表达式。初值 $R(i, j, 0)$ 为从 $i$ 到 $j$ 的直接边标签之并（当 $i = j$ 时再并入空串 $e$）；递推式 $R(i, j, k) = R(i, j, k-1) \cup R(i, k, k-1) R(k, k, k-1)^* R(k, j, k-1)$ 与上面消去 $q = k$ 的公式完全对应。

#### 状态消除完整例题（改编自 Quiz 1 第 8 题） {#eliminate-example}

> Consider the 4-state DFA over $\Sigma = \{0, 1\}$ with initial state $q_0$ and unique accepting state $F = \{q_0\}$ given by the transition table below. Find an equivalent regular expression by state elimination.

| 状态 | 读 `0` | 读 `1` |
| :---: | :---: | :---: |
| $q_0$（初/终态） | $q_1$ | $q_0$ |
| $q_1$ | $q_2$ | $q_3$ |
| $q_2$ | $q_1$ | $q_0$ |
| $q_3$ | $q_3$ | $q_2$ |

先加新初态 $s_G \xrightarrow{e} q_0$ 与新终态 $q_0 \xrightarrow{e} f_G$，然后按 $q_3 \to q_2 \to q_1 \to q_0$ 的顺序依次消点：
1. **消 $q_3$**：$q_1$ 到 $q_2$ 原有边 `0`，经 $q_3$ 绕道得 $10^*1$，合并为 $B = 0 \cup 10^*1$。
2. **消 $q_2$**：$q_1$ 经 $B$ 到 $q_2$ 后，读 `0` 回 $q_1$ 形成自环 $B0$，读 `1` 去 $q_0$ 得边 $B1$。
3. **消 $q_1$**：$q_0$ 原有自环 `1`，经 $q_1$ 绕回 $q_0$ 得 $0(B0)^*B1$，因此 $q_0$ 的总自环为 $T = 1 \cup 0(B0)^*B1$。
4. **消 $q_0$**：套用公式 $R_{s_G f_G} = e T^* e = T^*$，即得答案 $(1 \cup 0(B0)^*B1)^*$（因为原机仅一个初/终态 $q_0$，最后一步直接对 $q_0$ 的总自环加星号即得同一结果）。验算：`001` 取一次回路（$B$ 取 `0`）；空串 $e$ 取外层星号 $0$ 次。

### 3.3 正则表达式语义等价与最短区分串练习

> Answer the following two questions over $\Sigma = \{a, b\}$:
>
> 1. Show that $(ab)^*a$ and $a(ba)^*$ denote the same language.
> 2. Let $r = (b \cup ab)^*aa(b \cup ba)^*$ and $s = (a \cup b)^*aa(a \cup b)^*$. Find the shortest string distinguishing $L(r)$ and $L(s)$.

1. **等价证明**：对任意 $n \ge 0$，$(ab)^n a = \underbrace{ab\cdots ab}_{n\text{ 次}}a = a\underbrace{ba\cdots ba}_{n\text{ 次}} = a(ba)^n$，两者生成的全部串逐项相同。
2. **最短区分串为 `aaa`（长度 3）**：在 $L(r)$ 中，中间固定出现一次 `aa`，左侧由 `b` 和 `ab` 拼成（每个 `a` 右边必紧跟 `b`），右侧由 `b` 和 `ba` 拼成（每个 `a` 左边必紧跟 `b`），因此 $L(r)$ 中的串恰好出现一次 `aa`（不含 `aaa`）；$L(s)$ 中的串至少出现一次 `aa`。长度 $\le 2$ 时，两个语言都只包含唯一串 `aa`；长度为 3 时，`aaa` $\in L(s) \setminus L(r)$。

### 3.4 模型等价与正则语言的闭包性质（Closure Properties） {#正则语言的封闭性与证明正则-非正则}

前面 2.3、3.1、3.2 三节建立了 **DFA $\equiv$ NFA $\equiv$ 正则表达式 $\equiv$ 右线性文法（Right-Linear Grammar）**（四者识别/生成的语言类完全相同，都是正则语言；右线性文法的每条产生式形如 $A \to wB$ 或 $A \to w$，例如 Quiz 3 第 22 题中不含子串 `aab` 的语言 $(b \cup ab)^*a^*$ 对应右线性文法 $S \to bS \mid abS \mid T,\ T \to aT \mid \varepsilon$）。固定字母表 $\Sigma$，设 $A, B \subseteq \Sigma^*$ 为正则语言：

**保持正则性的运算（全部封闭）**：
- **并 $A \cup B$、连接 $A \circ B$、星号 $A^*$**：由正则表达式的定义（或 Thompson 构造）直接成立。
- **补集 $\overline{A} = \Sigma^* \setminus A$**：由完整 DFA 交换接受态与非接受态直接构造。
- **交集 $A \cap B$ 与差集 $A - B$**：既可用德摩根律 $A \cap B = \overline{\overline{A} \cup \overline{B}}$、$A - B = A \cap \overline{B}$，也可直接用**乘积自动机**（设 $D_1, D_2$ 分别为 $A, B$ 的 DFA，取状态集 $K_1 \times K_2$，同步转移 $\delta((p, q), c) = (\delta_1(p, c), \delta_2(q, c))$，交集接受态为 $F_1 \times F_2$）。
- **逆序 $A^R$**：把 $A$ 的 DFA 所有边反向，新建初态连空边到原所有接受态，原初态改为唯一接受态，得等价 NFA。
- **同态（homomorphism）与逆同态（inverse homomorphism）**：给定字符替换映射 $h : \Sigma \to \Gamma^*$，按 $h(e) = e$、$h(a_1 \cdots a_n) = h(a_1)\cdots h(a_n)$ 扩展到所有串（例如 $h(a) = \texttt{01},\ h(b) = \texttt{1}$ 时 $h(\texttt{ab}) = \texttt{011}$）。
  - 若 $A \subseteq \Sigma^*$ 正则，把 $A$ 的正则表达式中每个字符 $c$ 替换成串 $h(c)$，即证正向像 $h(A) = \{h(w) : w \in A\}$ 正则。
  - 若 $B \subseteq \Gamma^*$ 正则（设其 DFA 为 $D_B$），构造新 DFA 在读字符 $a \in \Sigma$ 时直接按 $D_B$ 连续走完串 $h(a)$ 的终点状态，即证原像 $h^{-1}(B) = \{w \in \Sigma^* : h(w) \in B\}$ 正则。

**不保持正则性的运算（非封闭边界）**：
- **无限次并**：由第 2.2 节已证 $L_{\text{eq}} = \{a^n b^n : n \ge 0\}$ 非正则，但它可写成可数无穷多个正则单元素语言的并 $\bigcup_{n \ge 0} \{a^n b^n\}$。
- **无限次交**：由德摩根律 $\overline{L_{\text{eq}}} = \bigcap_{n \ge 0} \overline{\{a^n b^n\}}$，每个 $\overline{\{a^n b^n\}}$ 正则，但无限交结果 $\overline{L_{\text{eq}}}$ 非正则（否则再取补得 $L_{\text{eq}}$ 正则，矛盾）。
- **取任意子集**：正则语言 $\{a, b\}^*$ 包含非正则子集 $L_{\text{eq}}$。

#### 复习课件重点证明 · Right Quotient（右商 $L_1 / L_2$）、Prefix 与 Suffix 封闭性（Slides 46–47）

> 1. If $L_1$ is a regular language and $L_2$ is **any** language, which of the following languages may **not** be regular?
>    - **(1)** $L_1 / L_2 = \{w \in \Sigma^* : \exists x \in L_2,\ wx \in L_1\}$ (the **right quotient** of $L_1$ by $L_2$)
>    - **(2)** $L_1 \cap L_2$
>    - **(3)** $\text{Pref}(L_1) = \{w \in \Sigma^* : \exists x \in L_1,\ \exists y \in \Sigma^*,\ x = wy\}$ (the set of all prefixes of $L_1$)
>    - **(4)** $\text{Suf}(L_1) = \{w \in \Sigma^* : \exists x \in L_1,\ \exists y \in \Sigma^*,\ x = yw\}$ (the set of all suffixes of $L_1$)
> 2. Prove by automaton construction that $L_1 / L_2$ is regular whenever $L_1$ is regular (in particular when both $L_1, L_2$ are regular).

**Answer to (1)**: Only **(2) $L_1 \cap L_2$** may fail to be regular（取 $L_1 = \Sigma^*$、$L_2$ 为任意非正则语言，则 $L_1 \cap L_2 = L_2$ 非正则）。而 **(1) $L_1 / L_2$、(3) $\text{Pref}(L_1)$、(4) $\text{Suf}(L_1)$** 必然是正则语言！

**Formal Construction Proof for Right Quotient $L_1 / L_2$（PPT 标准证明题模板）**：
1. **Assume**: Since $L_1$ is regular, there exists a DFA $M_1 = (K_1, \Sigma, \delta_1, s_1, F_1)$ such that $L(M_1) = L_1$.
2. **Construct $M' = (K', \Sigma, \delta', s', F')$**:
   - Keep the states, alphabet, start state, and transition function identical: $K' = K_1,\ s' = s_1,\ \delta' = \delta_1$;
   - Redefine the accepting states as the set of states from which some string in $L_2$ leads to an accepting state of $M_1$:
     $$F' = \{p \in K_1 : \exists x \in L_2,\ \exists q \in F_1,\ (p, x) \vdash_{M_1}^* (q, e)\}.$$
3. **Verify $L(M') = L_1 / L_2$**:
   $$w \in L(M') \iff \exists p \in F',\ (s_1, w) \vdash_{M_1}^* (p, e) \iff \exists x \in L_2,\ \exists q \in F_1,\ (s_1, wx) \vdash_{M_1}^* (q, e) \iff \exists x \in L_2,\ wx \in L_1 \iff w \in L_1 / L_2.$$
   - **关键理解**：只要 $K_1$ 有限，子集 $F' \subseteq K_1$ 就一定存在，因此即使 $L_2$ 是任意（甚至不可判定）语言，DFA $M'$ 在数学上依然**存在**，故 $L_1 / L_2$ 必为正则语言！若进一步要求**有效构造出** $M'$（当 $L_2$ 也是正则语言时），对每个状态 $p \in K_1$，记以 $p$ 为初态的 DFA 为 $M_{1,p}$，只需判定正则交集 $L(M_{1,p}) \cap L_2 \neq \emptyset$（可判定）即可算出 $F'$。
- **$\text{Pref}(L_1)$ 与 $\text{Suf}(L_1)$ 的构造同理**：
  - $\text{Pref}(L_1) = L_1 / \Sigma^*$，即把所有能到达 $F_1$ 的状态全部标为新接受态 $F'$；
  - $\text{Suf}(L_1)$ 构造 NFA：保留 $M_1$，新建初态 $s'$ 向 $M_1$ 中所有从 $s_1$ 可达的状态各连一条 $\varepsilon$-边（相当于先跳过任意前缀 $y$，再从该状态起读完后缀 $w$ 到 $F_1$）。

## 4. 正则泵引理与正则性判定（Pumping Lemma & Regularity Proofs）

### 4.1 正则泵引理（Regular Pumping Lemma）的来源、量词顺序与反证法

> Choose the correct quantifier order for the Regular Pumping Lemma: if $L$ is a regular language, which statement must hold?
>
> - **A.** $\forall p \ge 1,\ \exists w \in L\ (|w| \ge p),\ \forall xyz = w \dots$
> - **B.** $\exists p \ge 1,\ \forall w \in L\ (|w| \ge p),\ \exists x, y, z\ (w = xyz,\ |xy| \le p,\ |y| \ge 1),\ \forall i \ge 0,\ xy^i z \in L$
> - **C.** $\exists p \ge 1,\ \exists w \in L\ (|w| \ge p),\ \forall x, y, z\ (w = xyz,\ |xy| \le p,\ |y| \ge 1),\ \forall i \ge 0,\ xy^i z \in L$

#### 先看泵引理从何而来（鸽巢原理 + 环路重复）

设 $L$ 是正则语言，由一台有 $p = |K|$ 个状态的 DFA $M$ 识别。任取 $L$ 中一个长度 $|w| \ge p$ 的串 $w = a_1 a_2 \cdots a_n$：
1. 读入前 $p$ 个字符 $a_1, \dots, a_p$ 时，机器共依次经过 $p + 1$ 个状态（从初态 $q^{(0)}$ 到 $q^{(p)}$）。
2. 由**鸽巢原理（pigeonhole principle）**，状态总数只有 $p$ 个，因此这 $p + 1$ 个状态中必然存在某两个时刻 $0 \le r < t \le p$ 落在同一个状态 $q^{(r)} = q^{(t)} = q_s$。
3. 把 $w$ 切成三段（decomposition）：$x = a_1 \cdots a_r$（从初态走到 $q_s$），$y = a_{r+1} \cdots a_t$（从 $q_s$ 绕环回到 $q_s$），$z = a_{t+1} \cdots a_n$（从 $q_s$ 走到接受态 $f \in F$）。于是自动满足 $|xy| = t \le p$ 且 $|y| = t - r \ge 1$。
4. 因为读 $y$ 恰好从 $q_s$ 回到 $q_s$，把 $y$ 删掉（$i = 0$）或连续重复 $i$ 次（$i \ge 1$），机器读完 $x y^i$ 仍停在 $q_s$，再读 $z$ 仍停在接受态 $f \in F$。因此对所有 $i \ge 0$ 都有 $x y^i z \in L$。

**答案选 B**。量词顺序严格为 **$\exists p\ \forall w\ \exists xyz\ \forall i$**。

**反证法（proof by contradiction）如何把每个量词逐层取反**：
要证 $L$ **非正则**，只需推翻上述必要条件（把 $\exists$ 换 $\forall$、$\forall$ 换 $\exists$）：
- 对**任意**给定的泵长度（pumping length）$p \ge 1$（由对手定），
- 我们**构造一个**串 $w \in L$ 且 $|w| \ge p$，
- 使得对**所有**满足 $w = xyz,\ |xy| \le p,\ |y| \ge 1$ 的合法切分，
- 都**存在**至少一个整数 $i \ge 0$，使 $xy^i z \notin L$。

#### 延伸辨析 · 满足泵引理就一定是正则语言吗？

> If a language $L$ satisfies all conditions of the Regular Pumping Lemma, must $L$ be regular? (Justify with a counterexample.)

**不一定**（泵引理是正则语言的**必要条件 / necessary condition**，不是**充分条件 / sufficient condition**）。反例取
$$L = \{c a^n b^n : n \ge 0\} \cup a^* b^* \cup c c c^* a^* b^*.$$
1. **证明 $L$ 满足泵引理（固定 $p = 2$）**：对任意 $w \in L$ 且 $|w| \ge 2$，分 4 种开头情形给出固定的切分 $(x, y, z)$ 并核对全部 $i \ge 0$：
   - **不含 `c`（$w \in a^* b^*$）**：取 $x = e$、$y$ 为首字符、$z$ 为剩余部分。无论 $i = 0$（删首字符）、$i = 1$（原串）还是 $i \ge 2$（重复首字符），结果仍在 $a^* b^* \subseteq L$ 中。
   - **恰有 1 个开头 `c`（$w = c a^n b^n$）**：取 $x = e,\ y = c,\ z = a^n b^n$（$|xy| = 1 \le 2$）。$i = 0$ 得 $a^n b^n \in a^* b^* \subseteq L$；$i = 1$ 得原串 $\in L$；$i \ge 2$ 得 $c^i a^n b^n \in ccc^* a^* b^* \subseteq L$。
   - **恰有 2 个开头 `c`（$w = cc a^n b^m$）**：取 $x = e,\ y = cc,\ z = a^n b^m$（$|xy| = 2 \le 2$）。$i = 0$ 得 $a^n b^m \in a^* b^* \subseteq L$；$i \ge 1$ 得 $c^{2i} a^n b^m \in ccc^* a^* b^* \subseteq L$（不会掉成 1 个 `c`）。
   - **至少 3 个开头 `c`（$w = c^k a^n b^m,\ k \ge 3$）**：取 $x = e,\ y = c,\ z = c^{k-1} a^n b^m$（$|xy| = 1 \le 2$）。对任意 $i \ge 0$，开头 `c` 的个数 $k - 1 + i \ge 2$，仍在 $ccc^* a^* b^* \subseteq L$ 中。
2. **证明 $L$ 非正则**：反设 $L$ 正则。由第 3.4 节正则语言对交集封闭，得 $L' = L \cap c a^* b^* = \{c a^n b^n : n \ge 0\}$ 也正则；用同态映射 $h(c) = e,\ h(a) = a,\ h(b) = b$ 消去开头 `c`，推出 $h(L') = \{a^n b^n : n \ge 0\}$ 正则，与第 2.2 节已证结论矛盾。

#### 高频量词辨析（Quiz 3 第 5–6 题）

标准正则泵引理的量词顺序是 **$\exists p \in \mathbb{Z}^+\ \forall w \in L\ (\lvert w\rvert \ge p)\ \exists xyz = w\ (\lvert xy\rvert \le p,\ y \neq \varepsilon)\ \forall i \in \mathbb{N},\ xy^i z \in L$**。考试常改动后两段量词：
- **把 $\exists xyz$ 错改为 $\forall xyz$（Quiz 3 第 5 题）$\longrightarrow$ False**：泵引理只保证存在至少一种可泵切分，不要求所有切分都可泵（反例 $L = 01^*$、$w = 01^p$，切 $x = \varepsilon, y = 0$ 后泵 $i = 2$ 得 $001^p \notin L$）。
- **把 $\exists xyz\ \forall i$ 调换为 $\forall i\ \exists xyz$（Quiz 3 第 6 题）$\longrightarrow$ True**：因为一阶逻辑中 $(\exists u\ \forall v\ P(u, v)) \implies (\forall v\ \exists u\ P(u, v))$ 恒成立！同一套对所有 $i$ 都管用的切分 $xyz$，对每个单独指定的 $i$ 当然也管用（命题变弱了而非变强，因此仍为真命题，切勿因为看着不像标准写法就误选 False）。

### 4.2 期末典型真题与反证实战

#### 例 1（24–25 期末）· 交集固定结构后用泵引理反证

> Prove that $L_2 = \{uv : u, v \in a^+ b^+,\ \lvert u\rvert = 3\lvert v\rvert\}$ is not a regular language.

先读懂集合定义：$a^+ b^+$ 表示“至少 1 个 `a` 紧跟至少 1 个 `b`”。串由两段 $a^+ b^+$ 拼接而成，且前段总长度 $\lvert u\rvert$ 恰好是后段总长度 $\lvert v\rvert$ 的 3 倍（例如 `aaaaab` 拼 `ab` 得 `aaaaabab`，满足 $\lvert u\rvert = 6 = 3 \times 2$）。

1. **用交集固定两段中 `b` 的个数**：反设 $L_2$ 正则。取正则语言 $R = a^+ b a^+ b$，由交集封闭性知
   $$L' = L_2 \cap R = \{a^m b a^n b : m, n \ge 1,\ m + 1 = 3(n + 1)\}$$
   也必为正则语言。
2. **选串（令第二段 `a` 取 $p$ 个）**：设 $L'$ 的泵长度为 $p \ge 1$。为了保证前 $p$ 个字符全部落在第一段 `a` 中，取 $n = p$，由 $m + 1 = 3(p + 1)$ 解得 $m = 3p + 2$，于是选取
   $$w = a^{3p + 2} b a^p b \in L' \qquad (|w| = 4p + 4 \ge p).$$
3. **对所有合法切分导出矛盾**：任取满足 $w = xyz,\ |xy| \le p,\ |y| \ge 1$ 的切分。因为 $w$ 的前 $3p + 2 > p$ 个字符全是 `a`，所以 $y = a^k$（$1 \le k \le p$）。取重复次数 $i = 2$，得
   $$xy^2 z = a^{3p + 2 + k} b a^p b.$$
   左侧第一段长度为 $(3p + 2 + k) + 1 = 3(p + 1) + k > 3(p + 1)$，不再等于第二段长度的 3 倍，故 $xy^2 z \notin L'$，矛盾。因此 $L'$ 与 $L_2$ 均非正则。
   - 附注：此处不能与 $a^* b^*$ 取交，因为 $L_2$ 中每个串都有两段 `b`，与 $a^* b^*$ 的交集为空集 $\emptyset$（正则），推不出矛盾。

#### 例 2（24–25 期末第 2(b) 题）· 去掉分段格式后变为正则

> Let $\Sigma = \{0, 1\}$. Is the language $L = \{uv : u, v \in \Sigma^*,\ \lvert u\rvert = 3\lvert v\rvert\}$ regular? Justify your answer.

**正则。** 若串 $w$ 能拆成 $w = uv$ 且 $|u| = 3|v|$，则总长 $|w| = 4|v|$ 必是 4 的倍数；反过来，任何长度为 $4t$（$t \ge 0$）的二进制串，都可取前 $3t$ 位作 $u$、后 $t$ 位作 $v$。因此 $L = \{w \in \{0, 1\}^* : |w| \equiv 0 \pmod 4\}$，只需 4 个余数状态（初态与唯一终态均为 $q_0$，每读一个字符从 $q_r$ 转到 $q_{(r+1)\bmod 4}$）即可识别。

#### 例 3（25–26 期末）· `0` 和 `1` 的个数互质（Coprime）

> Let $\Sigma = \{0, 1\}$, and let $L = \{w \in \Sigma^+ : \gcd(\#_0(w), \#_1(w)) = 1\}$, where $\#_0(w)$ and $\#_1(w)$ denote the numbers of `0`s and `1`s in $w$, and $\gcd$ is the greatest common divisor. Is $L$ regular?

**非正则（Myhill–Nerode 等价类证明）**。
- 先用两个具体素数看清思路：取 $p = 3,\ q = 5$，比较前缀 `000` 与 `00000` 后接同一后缀 `111`。`000111` 含 3 个 `0`、3 个 `1`，$\gcd(3, 3) = 3 \neq 1$（不属于 $L$）；`00000111` 含 5 个 `0`、3 个 `1`，$\gcd(5, 3) = 1$（属于 $L$）。
- **一般证明**：对任意两个不同的素数 $p \neq q$，取前缀 $0^p, 0^q$ 与共同后缀 $1^p$。则 $0^p 1^p$ 的计数为 $(p, p)$，$\gcd(p, p) = p > 1$，故 $0^p 1^p \notin L$；而 $0^q 1^p$ 的计数为 $(q, p)$，两不同素数互质得 $\gcd(q, p) = 1$，故 $0^q 1^p \in L$。因此不同素数对应的前缀 $0^p$ 属于两两不同的 Myhill–Nerode 等价类。因为素数有无穷多个，任何只有有限个状态的 DFA 都无法区分无穷多个等价类，故 $L$ 非正则。

#### 例 4 · 子串 `01` 与 `10` 出现次数相等（Quiz 1 经典题）

> Let $L_1 = \{w \in \{0, 1\}^* : w\text{ contains an equal number of contiguous occurrences of }\texttt{01}\text{ and }\texttt{10}\}$. Is $L_1$ regular?

**正则。** 把 `01` 看作“从 `0` 切换到 `1`”，把 `10` 看作“从 `1` 切换到 `0`”。每次切换都会改变当前字符，因此两种切换必然严格交替出现：
- 试看两例：`00110` 经历 `0→1` 再 `1→0`（各 1 次，共 2 次切换，首尾同为 `0`）；`0011` 只经历 `0→1`（1 次切换，首字符 `0` 与末字符 `1` 不同）。
- 两种切换次数相等 $\iff$ 总切换次数为偶数 $\iff$ 空串或首末字符相同。等价正则表达式为 $e \cup 0 \cup 1 \cup 0(0 \cup 1)^*0 \cup 1(0 \cup 1)^*1$，因此正则。

#### 例 5 · 模 3 余数之和与二进制整除（朋辈经典例）

> Over the corresponding alphabets, show that both languages below are regular:
>
> 1. $L_a = \{a^i b^j c^k : i + j \not\equiv k \pmod 3\}$ over $\{a, b, c\}$;
> 2. $L_b = \{w \in \{0, 1\}^+ : w\text{ is the binary representation of a natural number divisible by 3, with no leading }\texttt{0}\text{ except }\texttt{0}\text{ itself}\}$.

1. **证明 $L_a$ 正则**：对 $t \in \{0, 1, 2\}$，定义三个基本正则语言 $A_t = a^t(aaa)^*$、$B_t = b^t(bbb)^*$、$C_t = c^t(ccc)^*$（分别表示字符个数模 3 余 $t$）。则
   $$L_a = \bigcup_{\substack{t_1, t_2, t_3 \in \{0, 1, 2\} \\ (t_1 + t_2)\bmod 3 \neq t_3}} A_{t_1} B_{t_2} C_{t_3}.$$
   这是有限个（$18$ 个）正则语言的并，由正则语言对连接和有限并封闭知 $L_a$ 正则。
2. **证明 $L_b$ 正则**：在 2.1 节模 3 余数 DFA 基础上处理空串和前导零：
   - 设非接受初态 $q_{\text{start}}$（排除空串）；
   - 从 $q_{\text{start}}$ 读 `0` 转入接受态 $q_{\text{zero}}$（只接受单独的 `0`），$q_{\text{zero}}$ 再读 `0` 或 `1` 都转入拒绝死状态 $q_{\text{dead}}$（禁止前导零）；
   - 从 $q_{\text{start}}$ 读 `1` 转入余数状态 $q_1$，之后在 $\{q_0, q_1, q_2\}$ 中按 2.1 节规则 $\delta(q_r, b) = q_{(2r+b)\bmod 3}$ 转移，接受态设为 $\{q_{\text{zero}}, q_0\}$。

#### 例 6 · 非回文串（Non-palindromes）与存在性切分

> Determine whether each language below is regular:
>
> 1. $L_{\text{np}} = \{w \in \{a, b\}^* : w \neq w^R\}$ (non-palindromes);
> 2. $L_{\text{wrap}} = \{w v w^R : w \in \{a, b\}^+,\ v \in \{a, b\}^*\}$;
> 3. $L_{\ge} = \{1^k y : y \in \{0, 1\}^*,\ \#_1(y) \ge k,\ k \ge 1\}$ vs $L_{\le} = \{1^k y : y \in \{0, 1\}^*,\ \#_1(y) \le k,\ k \ge 1\}$.

1. **$L_{\text{np}}$ 非正则**：反设 $L_{\text{np}}$ 正则，由补集封闭性知回文语言 $L_{\text{pal}} = \overline{L_{\text{np}}} = \{w : w = w^R\}$ 也正则。设泵长度为 $p$，选 $w = a^p b a^p \in L_{\text{pal}}$。任取合法切分 $w = xyz$（$|xy| \le p,\ |y| \ge 1$），则 $y = a^k$（$1 \le k \le p$）。取 $i = 0$ 得 $xz = a^{p-k} b a^p$，唯一字符 `b` 两侧的 `a` 个数不等，故 $xz \notin L_{\text{pal}}$，矛盾。
2. **$L_{\text{wrap}}$ 正则**：因为 $w \in \{a, b\}^+$ 要求 $|w| \ge 1$，任何属于 $L_{\text{wrap}}$ 的串都满足**长度至少为 2 且首末字符相同**。反过来，任何长度 $\ge 2$ 且首末字符相同的串，都可取首字符作 $w$（长 1，故 $w^R = w$）、取去掉首尾后的中间部分作 $v$。因此 $L_{\text{wrap}} = L(a(a \cup b)^*a \cup b(a \cup b)^*b)$，正则。
3. **$L_{\ge}$ 正则，而 $L_{\le}$ 非正则**：
   - **证 $L_{\ge}$ 正则**：若存在某个 $k \ge 1$ 满足 $w = 1^k y$ 且 $\#_1(y) \ge k$，则 $w$ 以 `1` 开头且去掉首位的剩余串至少含 $k + (k-1) \ge 1$ 个 `1`，于是直接取 $k = 1$ 也满足条件；反之以 `1` 开头且其余部分至少含 1 个 `1` 的串取 $k = 1$ 即落入 $L_{\ge}$。故 $L_{\ge} = L(1(0 \cup 1)^*1(0 \cup 1)^*)$，正则。
   - **证 $L_{\le}$ 非正则**：反设 $L_{\le}$ 正则，则 $L' = L_{\le} \cap 1^+ 0 1^*$ 也正则。对形如 $1^m 0 1^n$（$m \ge 1,\ n \ge 0$）的串，开头连续 `1` 的长度最多取 $k = m$（此时剩余 $y = 01^n$ 恰含 $n$ 个 `1`），因此存在合法 $k \ge 1$ 使 $\#_1(y) \le k$ 当且仅当 $m \ge n$（充分性直接取 $k = m$），即 $L' = \{1^m 0 1^n : m \ge n \ge 0,\ m \ge 1\}$。设泵长度为 $p$，选 $w = 1^p 0 1^p \in L'$，任取合法切分必有 $y = 1^k$（$1 \le k \le p$），取 $i = 0$ 得 $1^{p-k} 0 1^p \notin L'$，矛盾。

#### 例 7（总复习课件 Slides 42–44 & 50）· 高频封闭性判断与复杂奇偶正则表达式

> Determine whether each statement (1)–(4) is True or False, and write a regular expression for (5):
>
> 1. $\{w : w \text{ is a regular expression for } \{a^n b^m : n + m \le 2024\}\}$ is a finite language.
> 2. If $A \subseteq B \subseteq C$ and both $A$ and $C$ are regular, then $B$ is regular.
> 3. If $A$ is non-regular and both $B$ and $A \cap B$ are regular, then $A \cup B$ is non-regular.
> 4. If $L_1 \circ L_2$ is regular, then either $L_1$ or $L_2$ is regular.
> 5. Write a regular expression for $L_2 = \{a^m b^n c^p : m, n, p \ge 0,\ m \not\equiv (n + p) \pmod 2\}$.

1. **False**：题干集合的元素是**正则表达式字符串** $w$，不是语言 $\{a^n b^m : n+m\le 2024\}$ 本身。只要 $r$ 是一条合法正则表达式，则 $r,\ r\cup r,\ r\cup r\cup r,\ \dots$ 都是表示同一语言的互异字符串，集合是**无穷**的。
2. **False**：取 $A = \emptyset,\ C = \Sigma^*$，$B$ 可为任意非正则语言（如 $\{a^n b^n\}$）。
3. **True**：反设 $A \cup B$ 正则。利用集合恒等式
   $$A = \bigl(\overline{B} \cap (A \cup B)\bigr) \cup (A \cap B).$$
   因为 $B,\ A\cup B,\ A\cap B$ 均正则，而正则语言对补、交、并封闭，推出 $A$ 正则，与已知矛盾。
4. **False**：任取一个非正则语言 $L$，其补集 $\overline{L}$ 也非正则。令 $L_1 = L \cup \{e\}$、$L_2 = \overline{L} \cup \{e\}$（增加有限集 $\{e\}$ 不改变非正则性，否则减 $\{e\}$ 仍正则）。由于任意串 $w \in \Sigma^*$ 要么在 $L$ 中（写作 $w \cdot e \in L_1 L_2$），要么在 $\overline{L}$ 中（写作 $e \cdot w \in L_1 L_2$），故 $L_1 \circ L_2 = \Sigma^*$（正则），但 $L_1, L_2$ 均非正则。
5. **Regular Expression for $L_2$**：$m \not\equiv n + p \pmod 2$ 等价于 $m$ 与 $n + p$ 奇偶相反，拆成 4 种奇偶组合取并：
   $$(aa)^*\bigl((bb)^*b(cc)^* \cup (bb)^*(cc)^*c\bigr) \;\cup\; (aa)^*a\bigl((bb)^*b(cc)^*c \cup (bb)^*(cc)^*\bigr).$$
   - 前半段对应 $m$ 偶、$n+p$ 奇（即 $(n\text{ 奇}, p\text{ 偶})$ 或 $(n\text{ 偶}, p\text{ 奇})$）；
   - 后半段对应 $m$ 奇、$n+p$ 偶（即 $(n\text{ 奇}, p\text{ 奇})$ 或 $(n\text{ 偶}, p\text{ 偶})$）。

#### 例 8（总复习课件 Slides 48–49）· 泵引理高级选串技巧（$p!$、素数 $q$、$p^2$ 与 $\{u u^R v\}$）

> Prove that each of the following four languages is **not** regular:
>
> 1. $L_1 = \{a^m b^n : m, n \ge 0 \text{ and } m \neq n\}$ (direct Pumping Lemma proof without complement);
> 2. $L_2 = \{a^n : n \text{ is prime}\}$;
> 3. $L_3 = \{a^{n^2} : n \ge 0\}$;
> 4. $L_4 = \{u u^R v : u, v \in \{a, b\}^+\}$ (contrast with $\{u u^R v : u, v \in \{a, b\}^*\}$).

1. **$L_1 = \{a^m b^n : m \neq n\}$（阶乘选串 $p!$）**：反设正则，设泵长度为 $p \ge 1$。选 $w = a^p b^{p! + p} \in L_1$。任取合法切分 $w = xyz$（$|xy| \le p,\ |y| \ge 1$），则 $y = a^k$（$1 \le k \le p$）。因为 $1 \le k \le p$，必有 $k \mid p!$，故 $i = \frac{p!}{k} + 1$ 是正整数；泵后得
   $$x y^i z = a^{p + (i-1)k} b^{p! + p} = a^{p! + p} b^{p! + p} \notin L_1,$$
   矛盾。
2. **$L_2 = \{a^n : n \text{ is prime}\}$**：反设正则，设泵长度为 $p \ge 1$。由素数无穷多，取一个素数 $q \ge p$，令 $w = a^q \in L_2$。任取合法切分，得 $y = a^k$（$1 \le k \le p$）。取 $i = q + 1$，得
   $$x y^{q+1} z = a^{q + qk} = a^{q(k+1)}.$$
   因为 $q \ge 2$ 且 $k + 1 \ge 2$，$q(k+1)$ 是合数（composite），故 $x y^{q+1} z \notin L_2$，矛盾。
3. **$L_3 = \{a^{n^2} : n \ge 0\}$**：反设正则，设泵长度为 $p \ge 1$。选 $w = a^{p^2} \in L_3$。任取合法切分，得 $y = a^k$（$1 \le k \le p$）。取 $i = 2$，得 $x y^2 z = a^{p^2 + k}$。因
   $$p^2 < p^2 + k \le p^2 + p < p^2 + 2p + 1 = (p + 1)^2,$$
   $p^2 + k$ 严格夹在相邻两个完全平方数之间，不是平方数，故 $x y^2 z \notin L_3$，矛盾。
4. **$L_4 = \{u u^R v : u, v \in \{a, b\}^+\}$（交集化简 + 分情况泵）**：
   - **先对比边界**：若把 $\{a, b\}^+$ 改成 $\{a, b\}^*$，可令 $u = e$，于是 $\{u u^R v : u, v \in \{a, b\}^*\} = \{a, b\}^*$（正则）。但在 $L_4$ 中 $u, v$ 必须**非空**！
   - **Step 1（Intersect with regular mask）**：反设 $L_4$ 正则，则 $L' = L_4 \cap (ab)^+(ba)^+$ 也正则。核对 $L'$ 的精确形式：对串 $s = (ab)^n (ba)^m$（$n, m \ge 1$），因为 $s$ 中不含子串 `aa` 且只含一处 `bb`（在 $(ab)^n$ 与 $(ba)^m$ 交界处），任何非空前缀 $u$ 若要使 $u u^R$ 成为 $s$ 的前缀，只能取 $u = (ab)^n$、$u^R = (ba)^n$，此时剩余的非空后缀 $v = (ba)^{m-n}$ 要求 $m - n \ge 1$，即
     $$L' = \{(ab)^n (ba)^m : m > n \ge 1\}.$$
   - **Step 2（Choose $w$）**：设 $L'$ 的泵长度为 $p \ge 1$，取 $w = (ab)^p (ba)^{p+1} \in L'$。
   - **Step 3（Case analysis on $y$ within prefix $(ab)^p$）**：因 $|xy| \le p < 2p$ 且 $|y| \ge 1$，$y$ 全部落在前段 $(ab)^p$ 中，且只可能有以下 4 种形态（$k \ge 1$）：
     - **Case (i) $y = (ab)^k$ 或 $y = b(ab)^{k-1}a$**（每重复一次增加 $k$ 组 `ab`）：取 $i = 3$，得 $xy^3 z = (ab)^{p + 2k} (ba)^{p+1}$。因 $p + 2k \ge p + 2 > p + 1$，破坏 $m > n$，故 $xy^3 z \notin L'$。
     - **Case (ii) $y = b(ab)^{k-1}$**（以 `b` 开头且以 `b` 结尾，故 $x = (ab)^r a$，$r \ge 0$）：取 $i = 0$ 删去 $y$，拼接处 $x$ 末位的 `a` 与 $z$ 首位的 `a` 相撞产生子串 `aa`，故 $xz \notin (ab)^+(ba)^+$，从而 $xz \notin L'$。
     - **Case (iii) $y = (ab)^{k-1}a$**（以 `a` 开头且以 `a` 结尾，故 $x = (ab)^r$，$r \ge 0$）：取 $i = 0$ 删去 $y$，拼接处要么以 `b` 开头（$r = 0$），要么 `b` 与 `b` 相撞产生 `bb`（且后面紧跟 `ab` 或第二个 `bb`），均不在 $(ab)^+(ba)^+$ 中，故 $xz \notin L'$。
   - 所有合法切分均导出矛盾，因此 $L'$ 与 $L_4$ 均非正则。

::: tip 本章回听定位（2026-11-07 朋辈辅学 · 52:55）
- `01:03` 正则语言和 DFA · `04:52` DFA 最小化 · `12:58` NFA 和子集构造 · `19:43` 正则表达式与自动机互转 · `32:33` **正则性与泵引理**（另见 `2026-10-24` 前瞻 `09:21` 有限自动机）。
:::

<SectionPractice section="regular" />
