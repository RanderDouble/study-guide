# 上下文无关语言与下推自动机

## 1. 上下文无关文法（CFG）、CNF 与歧义性 {#cfg、语法树、推导偏序与二义性}

### 真题引入 · 歧义文法与两棵解析树（Quiz 2 第 4 题）

> For the context-free grammar (CFG) $S \to aSb \mid aSbb \mid e$, find the shortest string that has two distinct parse trees (i.e., witnesses ambiguity).

#### 先读懂题干里的文法记号

- **非终结符（nonterminal）与终结符（terminal）**：大写字母（如 $S$）是待替换的占位符，称为非终结符；小写字母（如 `a, b`）是最终留在结果串里的字符，称为终结符。
- **产生式（production）与 `|`**：“$S \to aSb \mid aSbb \mid e$”表示起始符 $S$ 可以按三条规则之一替换：换成 `aSb`、换成 `aSbb`，或者换成空串 $e$（即消去 $S$）。
- **解析树（parse tree）与歧义（ambiguity）**：以起始符 $S$ 为根，每次把某个非终结符替换成规则右侧的符号并挂成子节点，直到所有叶节点都是终结符或 $e$，从左到右把叶节点拼起来就是生成的串。如果**同一个串**能画出**两棵形状不同的解析树**，这个文法就有歧义。

下图把串 `aabbb` 的两种不同替换方式并排画成两棵解析树（先看第一层各自生成了几个 `b`）：

<div class="dia"><svg viewBox="0 0 560 198" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="8" width="262" height="182" rx="8" class="box"/>
  <text x="141" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">解析树 1：外层 S→aSb，内层 S→aSbb</text>
  <circle cx="141" cy="54" r="13" class="node"/><text x="141" y="58" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <line x1="130" y1="64" x2="72" y2="96" class="arrow"/><line x1="141" y1="67" x2="141" y2="94" class="arrow"/><line x1="152" y1="64" x2="210" y2="96" class="arrow"/>
  <text x="66" y="110" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <circle cx="141" cy="108" r="13" class="node hl"/><text x="141" y="112" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <text x="216" y="110" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <line x1="131" y1="118" x2="96" y2="152" class="arrow"/><line x1="139" y1="121" x2="128" y2="152" class="arrow"/><line x1="146" y1="121" x2="158" y2="152" class="arrow"/><line x1="152" y1="117" x2="188" y2="152" class="arrow"/>
  <text x="92" y="168" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <text x="128" y="168" text-anchor="middle" font-size="12" class="atxt">e</text>
  <text x="160" y="168" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <text x="190" y="168" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <rect x="288" y="8" width="262" height="182" rx="8" class="box"/>
  <text x="419" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">解析树 2：外层 S→aSbb，内层 S→aSb</text>
  <circle cx="419" cy="54" r="13" class="node"/><text x="419" y="58" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <line x1="408" y1="64" x2="344" y2="96" class="arrow"/><line x1="416" y1="67" x2="394" y2="94" class="arrow"/><line x1="424" y1="67" x2="454" y2="96" class="arrow"/><line x1="430" y1="63" x2="494" y2="96" class="arrow"/>
  <text x="338" y="110" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <circle cx="394" cy="108" r="13" class="node hl"/><text x="394" y="112" text-anchor="middle" font-size="12" font-weight="bold">S</text>
  <text x="458" y="110" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <text x="498" y="110" text-anchor="middle" font-size="13" font-weight="bold">b</text>
  <line x1="384" y1="118" x2="360" y2="152" class="arrow"/><line x1="394" y1="121" x2="394" y2="152" class="arrow"/><line x1="404" y1="118" x2="428" y2="152" class="arrow"/>
  <text x="358" y="168" text-anchor="middle" font-size="13" font-weight="bold">a</text>
  <text x="394" y="168" text-anchor="middle" font-size="12" class="atxt">e</text>
  <text x="430" y="168" text-anchor="middle" font-size="13" font-weight="bold">b</text>
</svg></div>

**最短串是 `aabbb`。** 每用一次 $aSb$ 或 $aSbb$ 都会生成一个 `a`，所以 `a` 的数量恰好等于递归展开的次数。

1. 不展开或只展开一次，只可能得到空串、`ab` 或 `abb`，生成方式都唯一。
2. 展开两次时，长度为 4 的 `aabb` 只能两次都用 $aSb$。想让两次展开有不同的顺序，必须两条规则各用一次，得到两个 `a` 和三个 `b`。
3. 左图先用 $aSb$，右图先用 $aSbb$（按每层右边 `b` 的个数读图）。两棵树都读出 `aabbb`。三次以上至少产生 6 个字符，不可能更短。

### 怎样区分两棵树和同一棵树的两种展开顺序？

上下文无关文法（CFG）写成 $G=(V,\Sigma,R,S)$。$V$ 是全部符号，$\Sigma$ 是最后能出现在串里的终结符，$R$ 是规则，$S$ 是起始符。每条规则左边只有一个非终结符，所以它左右还有什么符号，不影响这一步能否替换。

例如 $S\to AB,\ A\to a,\ B\to b$。先换 $A$ 得到 $aB$，先换 $B$ 得到 $Ab$。两条路线最终都是 `ab`，而且树上的父子关系完全相同。判断歧义时，可以固定每次都展开最左边的非终结符，再检查能不能得到两种不同的最左推导。

换成 $E\to E+E\mid E*E\mid a$，串 `a+a*a` 既能以加法为根，也能以乘法为根。这才对应两棵树。

::: details 课堂术语 · precedes 与 similarity
- 若推导 $D$ 与 $D'$ 只在相邻两步交换了两个互不干扰非终结符的展开顺序，且 $D$ 先展开更靠左的那个，则 $D\ \text{precedes}\ D'$。其自反传递闭包是**偏序**：同一解析树内**最小元是最左推导，最大元是最右推导**。
- `precedes` 的自反对称传递闭包是**等价关系 `similarity`**；两个推导相似 $\iff$ 它们对应**同一棵解析树**（因此“有两个不同推导”不等于歧义，必须有两个不同**最左推导**才叫歧义！）。
:::

## 2. 下推自动机（PDA）与 CFG ↔ PDA 互转 {#下推自动机-pda-与空栈-终态接受}

### 真题引入 · 为什么一个栈能认 $x \neq y$ 却认不了 $x = y$？（Quiz 2 第 9 题）

> Let $x, y \in \{0, 1\}^*$ be binary strings separated by `#`. Which of the following two languages can be accepted by a pushdown automaton (PDA)?
>
> 1. $L_1 = \{x\#y : x = y\}$
> 2. $L_2 = \{x\#y : x \neq y\}$

**只有 $L_2$ 能用一个栈识别。** 栈先取出最后放进去的字符。例如依次压入 `0`、`1`，弹出顺序就是 `1`、`0`。直接逐字弹栈会比较倒序的串。

要证明两个串**不同**，只需要找到一处差异。机器可以选择下面任一路线，只要有一条成功就接受。

1. **比长度。** 每读一个 $x$ 的字符就压入一个标记，每读一个 $y$ 的字符就弹出一个。标记先用完或者最后有剩余，都说明长度不同。
2. **比某一位。** 读 $x$ 时猜一个位置，把它之前的字符个数记在栈里，把这一位的值记在状态中。越过 `#` 后逐个弹出标记，弹完再读的就是 $y$ 的同一位。比如 `010#000`，猜第 2 位就会跳过一个字符，再比较 `1` 和 `0`。

要证明两个串**相同**，一处相等远远不够。下面给出不能用单栈识别 $L_1$ 的证明，读过本章第 3 节的泵引理后再看。

::: details 证明 · 为什么单栈不能识别同序复制？
假设 $L_1$ 是上下文无关语言，取泵长度 $p$ 和串 $0^p1^p\#0^p1^p$。被重复的两段都在同一个长度至多为 $p$ 的窗口里。

若删掉这两段连 `#` 也删掉了，格式就不成立。若只改一侧，两串长度不同。若两侧都改，窗口只能碰到左边末尾的 `1` 和右边开头的 `0`，删去后两边的 `0` 个数不同。每种切法都无法保持相等，矛盾。
:::

### 2.1 PDA 定义与朋辈经典追踪（Example 3.3.3）

**PDA（下推自动机）** 定义为六元组 $M = (K, \Sigma, \Gamma, \Delta, s, F)$，由 NFA 增加一个**栈**与栈符号表 $\Gamma$ 构成：
- **转移规则 $((q_1, a, x), (q_2, y))$**（图上常简写为 `a, x / y`）：在状态 $q_1$ 读入输入字符 $a$（$e$ 表示不读输入），弹出栈顶串 $x$，压入串 $y$（$y$ 左端为新栈顶），切至状态 $q_2$。
- **接受条件**：从初始配置 $(s, w, e)$ 到达 $(f, e, e)$，即同时满足**输入读完、处于终态 $f\in F$、栈为空**。

**朋辈 Example 3.3.3（识别 $L = \{w \in \{a,b\}^* : C_a(w) = C_b(w)\}$，其中 $C_a(w), C_b(w)$ 分别表示串 $w$ 中 `a` 和 `b` 的个数）核心技巧**：
- 先用 $((s, e, e), (q, c))$ 压入一个**栈底标记 $c$**；
- 之后栈里永远只存“当前多出来的那种字符”：读到 `a` 时若栈顶是 `b` 就抵消弹出，否则压入 `a`；读到 `b` 时若栈顶是 `a` 就抵消弹出，否则压入 `b`；
- 读完输入时如果栈顶正好露出栈底标记 $c$，走 $((q, e, c), (f, e))$ 清空栈并进入终态 $f$ 接受。例如输入 `abba` 时，栈内容依次为 `[c] → [a c] → [c] → [b c] → [c] → []`（左端为栈顶），最终终态且栈空接受。

<Walkthrough title="PDA 追踪演练：用栈识别中心回文串 wcwᴿ（输入 abcba）" :steps="[
  '初始格局：(q0, abcba, ε)。对照左侧常驻 PDA 转移图，前半段在 q0 中每读一个 a/b 就原样压栈。',
  '读完 ab：先走 (a, ε/a) 再走 (b, ε/b)，格局变为 (q0, cba, ba)（b 在栈顶，a 在栈底）。',
  '读中心分隔符 c：沿边 (c, ε/ε) 切换到弹栈状态 q1，格局变为 (q1, ba, ba)。',
  '后半段弹栈匹配：依次走 (b, b/ε) 与 (a, a/ε) 到达 (q1, ε, ε)。输入耗尽、处于终态 q1 且栈为空 → 接受。'
]">
<div class="dia"><svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-pda" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-">
    <line x1="30" y1="82" x2="65" y2="82" class="arrow" marker-end="url(#arr-pda)"/>
    <line x1="123" y1="82" x2="215" y2="82" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="169" y="72" text-anchor="middle" font-size="11">c, ε/ε</text>
  </g>
  <g data-show="1-" data-hl="1">
    <circle cx="95" cy="82" r="28" class="node"/>
    <text x="95" y="87" text-anchor="middle" font-size="14" font-weight="bold">q0</text>
    <path d="M 78 57 C 60 15, 130 15, 112 57" fill="none" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="95" y="18" text-anchor="middle" font-size="11">a, ε/a ; b, ε/b</text>
  </g>
  <g data-show="1-" data-hl="3">
    <circle cx="245" cy="82" r="28" class="node hl"/>
    <circle cx="245" cy="82" r="23" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="245" y="87" text-anchor="middle" font-size="14" font-weight="bold">q1</text>
    <path d="M 228 57 C 210 15, 280 15, 262 57" fill="none" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="245" y="18" text-anchor="middle" font-size="11">a, a/ε ; b, b/ε</text>
  </g>
  <g data-show="1-1">
    <rect x="330" y="20" width="210" height="44" rx="6" class="box"/>
    <text x="435" y="39" text-anchor="middle" font-size="12">初始空栈：[ ]</text>
    <text x="435" y="55" text-anchor="middle" font-size="11">剩余输入：abcba</text>
  </g>
  <g data-show="2-3" data-hl="2">
    <rect x="330" y="20" width="210" height="44" rx="6" class="box"/>
    <text x="435" y="39" text-anchor="middle" font-size="12">读完 ab 后栈顶→栈底：[ b | a ]</text>
    <text x="435" y="55" text-anchor="middle" font-size="11">剩余输入：cba（读 c 后剩 ba）</text>
  </g>
  <g data-show="4-" data-hl="4">
    <rect x="330" y="78" width="210" height="44" rx="6" class="node hl"/>
    <text x="435" y="97" text-anchor="middle" font-size="12">依次弹出 b、a → 栈空 [ ]</text>
    <text x="435" y="113" text-anchor="middle" font-size="11">格局 (q1, ε, ε) 满足终态+空栈</text>
  </g>
  <g data-show="1-">
    <rect x="16" y="135" width="524" height="30" rx="6" class="box"/>
    <text x="278" y="154" text-anchor="middle" font-size="12">输入串 abcba · 边标签含义：读入字符, 弹出栈顶 / 压入栈顶</text>
  </g>
</svg></div>
</Walkthrough>

### 2.2 CFG → PDA 与 PDA → Simple PDA → CFG（朋辈 2.2–2.3）

1. **CFG → 2 状态 PDA**（$K=\{s, f\}, F=\{f\}, \Gamma=V$，核心思路：把尚未匹配完的推导句型存在栈里，栈顶是非终结符就按产生式展开，栈顶是终结符就与输入字符逐个抵消，模拟最左推导）：
   - 初始压入起始符：$((s, e, e), (f, S))$；
   - 对每条产生式 $(A, \alpha) \in R$：加 $((f, e, A), (f, \alpha))$（不读输入，把栈顶非终结符 $A$ 展开为 $\alpha$）；
   - 对每个终结符 $a \in \Sigma$：加 $((f, a, a), (f, e))$（读入输入字符 $a$，与栈顶 $a$ 抵消弹出）。
2. **PDA → Simple PDA → CFG**：
   - **什么是 Simple PDA（简单下推自动机）**：一种格式统一的特化 PDA——在栈底放专用底符 $Z$，且除初态压入 $Z$ 外，每条转移都满足**恰好弹出 1 个符号（$\beta \in \Gamma$）、压入至多 2 个符号（$|\gamma| \le 2$）**。
   - **怎样把任意 PDA 改写成 Simple PDA**：弹出多于 1 个或压入多于 2 个符号的规则，拆成多步连续转移并补充中间状态；不弹栈的规则（$\beta=e$，如直接压 `X`），改为对每个可能的栈顶符号 $A \in \Gamma\cup\{Z\}$ 先弹 $A$ 再压 `XA`（栈顶净效果不变）。
   - **怎样把 Simple PDA 转成 CFG**：引入三元组非终结符 $\langle q, A, r\rangle$（从状态 $q$ 栈顶为 $A$ 开始，直到把这枚 $A$ 彻底弹出并落到状态 $r$ 所读的全部输入串）。当一条转移压入两个符号 $C_1 C_2$ 时，必须先把上面的 $C_1$ 彻底弹出到达某个中间状态 $p'$，再从 $p'$ 出发把下面的 $C_2$ 彻底弹出到达 $p$，因此需要枚举所有中间状态 $p'$：
     - $S \to \langle s, Z, f\rangle$；$\langle q, e, q\rangle \to e$；
     - 转移 $((q, a, B), (r, C))$（$C \in \Gamma \cup \{e\}$）$\implies \langle q, B, p\rangle \to a\langle r, C, p\rangle$（枚举所有 $p$）；
     - 转移 $((q, a, B), (r, C_1 C_2))$ $\implies \langle q, B, p\rangle \to a\langle r, C_1, p'\rangle\langle p', C_2, p\rangle$（枚举所有 $p, p'$）。

## 3. CFL 闭包性质与强/弱两版泵引理 {#cfl-封闭性、非封闭性与经典判定技巧}

### 真题引入 · 逻辑“或”与 `max` 约束的区别（Quiz 2 第 11 题）

> Determine which of the following two languages is a context-free language (CFL):
>
> 1. $L_1 = \{a^i b^j c^k : i = j \text{ or } j = k\}$
> 2. $L_2 = \{a^i b^j c^k : j = \max(i, k)\}$

先读懂记号：$a^i b^j c^k$ 表示先出现 $i$ 个 `a`、再出现 $j$ 个 `b`、最后出现 $k$ 个 `c`（$i,j,k\ge 0$）。$L_1$ 只要求 `b` 的个数和左右两边**任意一边**相等即可；$L_2$ 则要求 `b` 的个数必须等于左右两边个数中**较大的那一个**。

先看 $L_1$。一台下推自动机可以非确定地任选一条路：要么比较 `a` 和 `b` 的数量、忽略 `c`；要么跳过 `a`、比较 `b` 和 `c` 的数量。只要有一条路线成功就接受，这正是条件中的“或”。

$L_2$ 的条件同时绑住了三段。例如 `abbccc` 中 $i=1,j=2,k=3$，$\max(1,3)=3 \ne 2$，不合法；单栈弹出 `b` 抵消 `a` 后无法再留一份完整的 `b` 去和 `c` 比较。要严格证明**没有任何**单栈机器能识别 $L_2$，需要下面的泵引理。

### 3.1 CFL 闭包性质与两大经典反例（朋辈 3.1）

- **所有正则语言都是 CFL**（从 DFA 转移 $(p, a, q)$ 直接写规则 $P \to aQ$，或视作空栈 PDA）。
- **封闭**：$A \cup B$、$A \circ B$、$A^*$、$A^R$、同态 $h(A)$、逆同态 $h^{-1}(A)$、以及 **$L \cap R$（CFL 交正则）** 和 **$L - R = L \cap \overline{R}$**。
- **不封闭**：
  - **交集（Theorem 3.5.4）**：$L_1 = \{a^n b^n c^m\}$ 与 $L_2 = \{a^m b^n c^n\}$ 皆为 CFL，但 $L_1 \cap L_2 = \{a^n b^n c^n\} \notin \text{CFL}$！
  - **补集（Problem 3.5.14）**：$\{a^n b^n c^n\}$ 非 CFL，但它的**补集居然是 CFL**！因为 $\overline{\{a^n b^n c^n\}} = (\Sigma^* - a^*b^*c^*) \cup \{a^i b^j c^k : i\neq j\} \cup \{a^i b^j c^k : j\neq k\}$，是 1 个正则语言与 2 个 CFL 的并！
  - **子集不保 CFL、也未必含无穷正则子语言（23–24、24–25 判断题）**：① 令 $L_1=\emptyset, L_3=\Sigma^*$，则任意非 CFL 都是 $L_3 - L_1$ 的子集；② 并非每个 CFL 都含无穷正则子语言——既可直接举有限 CFL（如 $\emptyset$），即使要求无穷 CFL，$\{a^n b^n : n\ge 0\}$ 的任何无穷子集也全是非正则的（可由 Myhill–Nerode 区分前缀 $a^i$ 立刻看出）。

### 3.2 CFL 泵引理：CNF 转换、强版 vs 课本弱版（朋辈 3.2 独家洞见！） {#cfl-泵引理-pumping-theorem-for-cfl}

乔姆斯基范式（CNF）把所有产生式规范成 $A\to BC$（$B,C$ 非起始符）或 $A\to a$，仅在语言含空串时额外允许 $S_0\to e$。在 CNF 中，任何长度为 $n\ge 1$ 的串都恰好经过 $2n-1$ 步推导；一棵二叉树要生成很长的串，就必须有很深的分支。

**把任意 CFG 转为 CNF 的 4 步流程**：
1. **引入新起始符**：加 $S_0 \to S$，确保起始符不再出现在产生式右侧；
2. **消去 $\varepsilon$-产生式（除 $S_0 \to e$）**：先找出所有可推出空串的可空非终结符；对每条含可空符的规则，枚举其是否省略该符并加入新规则，再删去非起始符的 $A \to e$；
3. **消去单位产生式 $A \to B$**：若存在 $A \Rightarrow^* B$ 且有非单位规则 $B \to \alpha$，直接添入 $A \to \alpha$，随后删去所有 $A \to B$；
4. **规范化右部长度**：把长度 $\ge 2$ 规则中的终结符 $a$ 换成新非终结符 $T_a$（配 $T_a \to a$），再把右部长 $\ge 3$ 的规则 $A \to X_1 X_2 \cdots X_k$ 链式拆成 $A \to X_1 Y_1,\ Y_1 \to X_2 Y_2,\ \dots$。

在足够深的分支上，同一个非终结符 $Q$ 会出现两次。把两次之间的推导写成 $Q\Rightarrow^*vQy$，内层再推出 $x$，于是从 $Q$ 出发可跳过重复得 $Q \Rightarrow^* x$，也可重复 $i$ 次得 $Q \Rightarrow^* v^i Q y^i \Rightarrow^* v^i x y^i$，所以 $v$ 和 $y$ 必须同步删去或同步重复。

- **强版（基于 CNF，取 $p = 2^{|V-\Sigma|+1}$，带 $|vxy|\le p$）**：
  $$\exists p \ge 1,\ \forall w \in L\ (|w| \ge p),\ \exists uvxyz=w:\ |vy| \ge 1,\ \mathbf{|vxy| \le p},\ \forall i \ge 0,\ uv^i xy^i z \in L.$$
- **课本弱版（取 $\phi(G)^{|V-\Sigma|}$，其中 $\phi(G)$ 为所有产生式右部的最大长度，未限制 $|vxy|$ 上界）的局限**：
  - 用强版可以轻松证 $\{a^n b^n c^n\}$（选 $a^p b^p c^p$）与 $\{ww : w \in \{a,b\}^*\}$（选 $a^p b^p a^p b^p$）非 CFL；
  - **但课本弱版无法直接证 $\{ww\}$ 非 CFL！** 因为如果不限制 $|vxy|$ 长度，对任何 $w'=ww$ 都能把 $v$ 放在前半、$y$ 放在后半完全对称的位置（令 $u=x, v=y, z=e$），导致 $uv^i xy^i z = (uv^i)(uv^i)$ 永远留在 $\{ww\}$ 里，泵不出矛盾！

#### 回到第 11 题：怎样让中间一段不再等于两边的最大值？

假设 $L_2$ 是上下文无关语言。取 $w=a^p b^p c^p$，三段一样长，满足题设。由于 $|vxy|\le p$，这个窗口不可能同时碰到 `a` 和 `c`，所以至少有一侧始终保持 $p$ 个字符。

- 若 $v,y$ 中有 `b`，删掉它们。中间少于 $p$ 个，左右至少有一侧仍为 $p$ 个。
- 若 $v,y$ 中没有 `b`，重复一次。中间还是 $p$ 个，两侧之一却超过 $p$ 个。

两种情况都破坏 $j=\max(i,k)$，所以**只有 $L_1$ 是上下文无关语言**。

## 4. CFL 判定实战（朋辈 3 大例题 + Quiz 2 经典题）

### 真题引入 · 回文与多重不等式 CFG 构造（23–26 期末大题）

> Construct a context-free grammar (CFG) generating $L = \{w w^R a^n b^m c^k : w\in\{a,b\}^*,\ n > m \text{ or } m = k\}$ (where $w^R$ denotes the reversal of $w$).

**三步拆解**：
1. **按拼接切段**：前后两段互不干扰，令 $S \to WX$，其中 $W \to aWa \mid bWb \mid e$ 专管偶长度回文段 $ww^R$；
2. **按 `或` 拆两条分支**：$X \to X_1 \mid X_2$：
   - $X_1$（$n > m$，$k$ 自由）：$X_1 \to A_1 C$，$A_1 \to aA_1b \mid aA_1 \mid a$（末尾 `a` 强制至少多 1 个 `a`），$C \to cC \mid e$；
   - $X_2$（$m = k$，$n$ 自由）：$X_2 \to A B_2$，$A \to aA \mid e$，$B_2 \to bB_2c \mid e$；
3. **核对边界**：检查空串、$n=1, m=0$ 均合法且不漏出 $n=m$ 且 $m\neq k$ 的非法串。

### 23–24 与 24–25 期末大题 · 奇偶约束 CFG 与整题 PDA 构造

#### 1. 23–24 期末第 4 题：奇偶与严格不等式同时约束的 CFG

> Construct a CFG generating $L = \{ww^R c a^n b^m : w\in\{a,b\}^*,\ n > m,\ n\text{ is even},\ m\text{ is odd}\}$.

**拆解方法（先保底满足奇偶和 $n>m$，再每次增 2 保持奇偶）**：
- $S \to R c T$，$R \to aRa \mid bRb \mid e$（负责偶回文 $ww^R$）。
- 最小的合法 $(n, m)$ 是 $m = 1$（奇数）、$n = 2$（大于 1 的最小偶数），因此先用 $T \to aaUb$ 锁住最低配额 `aab`；
- 剩余增量 $(n-2, m-1)$ 两个数均为非负偶数且前者 $\ge$ 后者，只需用 $U \to aaUbb \mid aaU \mid e$ 每次同步加 `aa...bb` 或单独加 `aa` 即可精确覆盖全部合法串。

#### 2. 24–25 期末第 3 题：同一语言同时构造 CFG 与 PDA

> Over $\Sigma = \{a, b, c\}$, let $L_3 = \{a^m b^n c x y^R : x,y\in\{a,b\}^*,\ n\le m\le 3n,\ \lvert x\rvert=\lvert y\rvert\text{ is odd},\ x\text{ and }y\text{ differ only in their first symbol}\}$. Construct both a CFG generating $L_3$ and a PDA accepting $L_3$.

**先翻译结构**：设 $x = d_1 u$、$y = d_2 u$（$d_1\ne d_2$，且 $\lvert u\rvert = 2k$ 为偶数），则 $x y^R = d_1 u u^R d_2$——**外层首尾两字母相异，内层 $u u^R$ 是每半段长度为偶数的偶回文**。

- **(a) CFG 构造**：
  - 切段：$S \to T c V$。
  - $a^m b^n\ (n\le m\le 3n)$：每个 `b` 配 1、2 或 3 个 `a`，即 $T \to aaaTb \mid aaTb \mid aTb \mid e$。
  - $d_1 u u^R d_2$（$\lvert u\rvert$ 为偶数）：外层定相异首尾 $V \to aRb \mid bRa$；内层用两个状态交替记奇偶长度：$R \to aPa \mid bPb \mid e$（偶数层，可停），$P \to aRa \mid bRb$（奇数层，必须再套一层回到偶数）。
- **(b) PDA 构造（终态且空栈接受）**：引入栈底标记 $Z$ 确保前段清空后再进入 `c`，再用 $q_{\text{even}} / q_{\text{odd}}$ 两状态控制 $\lvert u\rvert$ 为偶数：

<div class="dia"><svg viewBox="0 0 650 170" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-pda24" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="8" y1="90" x2="24" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <circle cx="42" cy="90" r="16" class="node"/><text x="42" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">s</text>
  <line x1="58" y1="90" x2="102" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="80" y="82" text-anchor="middle" font-size="9.5">ε,ε/Z</text>
  <circle cx="120" cy="90" r="16" class="node"/><text x="120" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">q0</text>
  <path d="M 110 76 C 102 46, 138 46, 130 76" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="120" y="47" text-anchor="middle" font-size="9.5">a, ε/A</text>
  <line x1="136" y1="90" x2="180" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="158" y="82" text-anchor="middle" font-size="9.5">ε,ε/ε</text>
  <circle cx="198" cy="90" r="16" class="node"/><text x="198" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">q1</text>
  <path d="M 188 76 C 180 46, 216 46, 208 76" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="198" y="21" text-anchor="middle" font-size="9">b, A/ε</text>
  <text x="198" y="33" text-anchor="middle" font-size="9">b, AA/ε</text>
  <text x="198" y="45" text-anchor="middle" font-size="9">b, AAA/ε</text>
  <line x1="214" y1="90" x2="258" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="236" y="82" text-anchor="middle" font-size="9.5">c,Z/Z</text>
  <circle cx="276" cy="90" r="16" class="node"/><text x="276" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">q2</text>
  <line x1="292" y1="90" x2="356" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="324" y="70" text-anchor="middle" font-size="9">a,Z/bZ</text>
  <text x="324" y="82" text-anchor="middle" font-size="9">b,Z/aZ</text>
  <circle cx="378" cy="90" r="20" class="node hl"/><text x="378" y="94" text-anchor="middle" font-size="10.5" font-weight="bold">q_ev</text>
  <path d="M 366 107 Q 354 132, 366 144" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <path d="M 392 144 Q 404 132, 390 107" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <circle cx="379" cy="148" r="17" class="node"/><text x="379" y="152" text-anchor="middle" font-size="10" font-weight="bold">q_od</text>
  <text x="348" y="135" text-anchor="end" font-size="9">a,ε/a ; b,ε/b</text>
  <text x="410" y="135" text-anchor="start" font-size="9">a,ε/a ; b,ε/b</text>
  <line x1="398" y1="90" x2="466" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="432" y="82" text-anchor="middle" font-size="9.5">ε,ε/ε</text>
  <circle cx="490" cy="90" r="22" class="node"/><text x="490" y="94" text-anchor="middle" font-size="10.5" font-weight="bold">q_pop</text>
  <path d="M 480 69 C 470 38, 510 38, 500 69" fill="none" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="490" y="32" text-anchor="middle" font-size="9.5">a,a/ε ; b,b/ε</text>
  <line x1="512" y1="90" x2="572" y2="90" class="arrow" marker-end="url(#arr-pda24)"/>
  <text x="542" y="82" text-anchor="middle" font-size="9.5">ε,Z/ε</text>
  <circle cx="592" cy="90" r="18" class="node hl"/><circle cx="592" cy="90" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="592" y="94" text-anchor="middle" font-size="12" font-weight="bold">f</text>
</svg></div>

- 关键机制：① `q1` 遇 `c` 必须栈顶露出 `Z` 才过，保证 $a^m$ 与 $b^n$ 精确抵消；② `q2` 读首字符 `a` 时把**相反字符 `b`** 压在 `Z` 之上（读 `b` 则压 `a`），供末尾 `d2` 在 `u^R` 全弹空后精确核对；③ 只允许从偶数态 `q_ev` 非确定进入 `q_pop`，锁死 $\lvert u\rvert$ 为偶数、从而 $\lvert x\rvert=\lvert y\rvert$ 为奇数。

::: details 证明题补丁 · 如何双向证明 $L(G) = L$？（以 $C_a(w)=C_b(w)$ 为例）
已知 $G: S \to aB \mid bA,\ A \to a \mid aS \mid BAA,\ B \to b \mid bS \mid ABB$，证明 $L(G) = L_{\text{eq}} = \{w \in \{a,b\}^+ : C_a(w) = C_b(w)\}$：
1. **证 $L(G) \subseteq L_{\text{eq}}$（推导不变量）**：定义权重 $f'(S)=0,\ f'(a)=f'(A)=1,\ f'(b)=f'(B)=-1$，串权重为各符号权重之和。检查全部产生式，每条规则左右两端权重严格相等，故任意推导保持权重不变。由 $S \Rightarrow^* w$ 得 $C_a(w)-C_b(w) = f'(w) = f'(S) = 0$。
2. **证 $L_{\text{eq}} \subseteq L(G)$（对串长 $\lvert w\rvert$ 强归纳）**：同时归纳三个命题（令 $f(w)=C_a(w)-C_b(w)$）：$f(w)=0\Rightarrow S\Rightarrow^* w$，$f(w)=1\Rightarrow A\Rightarrow^* w$，$f(w)=-1\Rightarrow B\Rightarrow^* w$。长度 $\le 2$ 逐一核对；对长度 $k+1$ 按首字符分类——最难分支是 $f(w)=1$ 且 $w=bw'$（此时 $f(w')=2$）：因为每多读一个字符，前缀差值从 $0$ 每次只加 $1$ 或减 $1$ 走到 $2$，中途不可能跳过 $1$，所以必存在前缀切分 $w'=u_1 u_2$ 使 $f(u_1)=f(u_2)=1$，于是 $A \Rightarrow BAA \Rightarrow bAA \Rightarrow^* b u_1 u_2 = w$。
:::

### 三道独立练习：怎样选择证明方法？

1. **朋辈例 1**：$L = \{w \in \{a,b\}^* : C_a(w) \neq C_b(w),\ \text{不含子串 } abaa\}$ → **是 CFL**！
   - 拆成 $L = L' \cap \overline{R}$，其中 $R$ 是含子串 `abaa` 的正则语言，$\overline{R}$ 仍正则；$L' = \{C_a \neq C_b\}$ 既可画单栈 PDA（同例 3.3.3 抵消后只要栈不空就能跳终态清空接受），也可写 CFG（用 $E \to aEb \mid bEa \mid EE \mid e$ 生成等量段，中间插至少 1 个多余的 $a$ 或 $b$）。
2. **朋辈例 2**：$L = \{a^i b^j c^i d^j : i,j \ge 0\}$ → **不是 CFL**！
   - 选 $w = a^p b^p c^p d^p$，因 $|vxy|\le p$ 最多跨相邻两种字符（绝不能同时动 $a$ 和 $c$，也不能同时动 $b$ 和 $d$），取 $i=0$ 立刻破坏配对！
3. **朋辈例 3**：$L = \{a^m b^n c^k d^l : m + n = k + l\}$ → **是 CFL（三种优雅解法）**！
   - **法一（交正则秒杀）**：$L = \{w_1 w_2 : w_1 \in \{a,b\}^*,\ w_2 \in \{c,d\}^*,\ |w_1|=|w_2|\} \cap a^*b^*c^*d^*$；
   - **法二（四态 CFG）**：从两端向中间成对生成，$S_{ad} \to aS_{ad}d \mid S_{ac} \mid S_{bd}$，过渡到 $S_{ac} \to aS_{ac}c \mid S_{bc}$、$S_{bd} \to bS_{bd}d \mid S_{bc}$，底层 $S_{bc} \to bS_{bc}c \mid e$；
   - **法三（线性 PDA）**：`a, b` 阶段统统压入 `a`，`c, d` 阶段统统弹出 `a`，最后弹栈底 `Z`！

### 正则语言与非 CFL 做并、差、交运算

> Let $K$ be a non-CFL and $R$ be a regular language. If $K \cup R$ is a CFL, determine whether $K - R$ and $K \cap R$ can be context-free languages.

把 $K$ 按是否落在 $R$ 内分成两块，得到 $K=(K-R)\cup(K\cap R)$。

若 $K\cup R$ 是上下文无关语言，由于 CFL 减去正则语言仍为 CFL，从 $K\cup R$ 减去 $R$ 即得 $K-R \in \text{CFL}$。此时如果 $K\cap R$ 也是上下文无关语言，两块取并（CFL 对并封闭）就会推出 $K$ 也是 CFL，与题设矛盾。因此 $K\cap R$ 必定**不是**上下文无关语言。

反过来，只要 $K-R$ 是上下文无关语言，再并回正则语言 $R$ 就得到 $K\cup R$ 也是 CFL。这说明 $K-R$ 与 $K\cup R$ 的分类总是一致。

::: details 模型比较 · 多一个栈能做什么？
确定性下推自动机（DPDA）在每一步至多有一种选择，非确定性下推自动机（NPDA）可以尝试多条路线。后者恰好能识别 CFG 生成的语言。按语言类比较，有限自动机、DPDA、NPDA 的识别能力依次严格增强。

再给机器一个栈，可以用左栈存读写头左边的内容，右栈存当前格及右边的内容。把一个字符从右栈移到左栈就模拟了右移，反向操作模拟左移。由此可以模拟[图灵机](./turing)的纸带。
:::

::: tip 本章回听定位（2026-11-14 朋辈辅学 · 54:07）
- `03:16` CFG 与解析树 · `08:08` **PDA** · `10:29` **构造与 CFG/PDA 等价证明** · `22:13` **CFL 性质和泵引理** · `33:49` 判断语言是否为 CFL（另见 `2026-10-24` 前瞻 `18:41` CFG 和 PDA）。
:::

<SectionPractice section="cfl" />
