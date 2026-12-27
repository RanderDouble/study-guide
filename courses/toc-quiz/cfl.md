# 上下文无关语言与下推自动机

## 1. 上下文无关文法（CFG）、CNF 与歧义性 {#cfg、语法树、推导偏序与二义性}

### 真题引入 · 歧义文法与两棵解析树（Quiz 2 第 4 题）

> 对于上下文无关文法 $S \to aSb \mid aSbb \mid e$，求出具有两棵不同解析树（即存在歧义）的最短字符串。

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

- **题干中的概念**：
  - **上下文无关文法（CFG）** 定义为四元组 $G = (V, \Sigma, R, S)$：$V$ 为全部符号集，$\Sigma \subseteq V$ 为终结符集，$V - \Sigma$ 为非终结符集，$S$ 为起始符，$R$ 为产生式集。
  - 每条产生式的左部只能是**单个非终结符**。
  - **歧义（Ambiguity）**：同一个字符串存在两棵不同的解析树（等价于有两个不同的最左推导）。
- **解题**：
  1. 规则 $aSb$ 每次生成 1 个 `a` 与 1 个 `b`，规则 $aSbb$ 每次生成 1 个 `a` 与 2 个 `b`。
  2. 两种规则各用一次，共生成 2 个 `a` 和 3 个 `b`，即串 **`aabbb`**（长度 5）。
  3. 先用 $aSb$ 再用 $aSbb$，与先用 $aSbb$ 再用 $aSb$，得到上方两棵不同解析树；长度 $\le 4$ 的串拆法唯一，故最短歧义串是 `aabbb`（对应页底第 1 题与 [第二次小测原卷](./quiz2) 第 1–4 题）。

- **Chomsky Normal Form（CNF，乔姆斯基范式）**：每条产生式都规范成 $A \to BC$（两个非终结符）或 $A \to a$（单个终结符）或 $S \to e$，是证明强版 CFL 泵引理与 CYK 成员判定算法的脚手架。
- **另一歧义经典例（朋辈）**：$E \to E + E \mid E * E \mid a$ 生成 $a + a * a$ 对应 $a+(a*a)$ 和 $(a+a)*a$ 两棵解析树。
- **【课堂补充】推导偏序 `precedes` 与等价关系 `similarity`**：
  - 若推导 $D$ 与 $D'$ 只在相邻两步交换了两个互不干扰非终结符的展开顺序，且 $D$ 先展开更靠左的那个，则 $D\ \text{precedes}\ D'$。其自反传递闭包是**偏序**：同一解析树内**最小元是最左推导，最大元是最右推导**。
  - `precedes` 的自反对称传递闭包是**等价关系 `similarity`**；两个推导相似 $\iff$ 它们对应**同一棵解析树**（因此“有两个不同推导”不等于歧义，必须有两个不同**最左推导**才叫歧义！）。

## 2. 下推自动机（PDA）与 CFG ↔ PDA 互转 {#下推自动机-pda-与空栈-终态接受}

### 真题引入 · 为什么一个栈能认 $x \neq y$ 却认不了 $x = y$？（Quiz 2 第 9 题）

> 两个二进制串 $x, y \in \{0,1\}^*$ 用 `#` 隔开。能否用下推自动机（PDA）识别以下两个语言？
>
> 1. $L_1 = \{x\#y : x = y\}$
> 2. $L_2 = \{x\#y : x \neq y\}$

**结论**：$L_1$ 不是 CFL，$L_2$ 是 CFL。
- **为什么 $L_1$ 不行**：栈是后进先出（LIFO）结构，压栈再弹出会使字符倒序（适合回文 $wcw^R$）。正序比对整串 $x = y$ 需要先进先出结构，单栈 PDA 无法完成。
- **为什么 $L_2$ 可以**：$x \neq y$ 拆为两种情况的并集——要么 $\lvert x\rvert \neq \lvert y\rvert$，要么存在第 $m$ 位在 $x$ 和 $y$ 中字符不同。非确定性 PDA 只需用栈记下偏移量 $m$ 即可跨 `#` 核对那一位。（对应页底第 2 题与 [第二次小测原卷](./quiz2) 第 5–9、12 题。）

### 2.1 PDA 定义与朋辈经典追踪（Example 3.3.3）

**PDA（下推自动机）** 定义为六元组 $M = (K, \Sigma, \Gamma, \Delta, s, F)$，由 NFA 增加一个**栈**与栈符号表 $\Gamma$ 构成：
- **转移规则 $((q_1, a, x), (q_2, y))$**（图上常简写为 `a, x / y`）：在状态 $q_1$ 读入输入字符 $a$（$e$ 表示不读输入），弹出栈顶串 $x$，压入串 $y$（$y$ 左端为新栈顶），切至状态 $q_2$。
- **接受条件**：从初始配置 $(s, w, e)$ 到达 $(f, e, e)$，即同时满足**输入读完、处于终态 $f\in F$、栈为空**。
- **能力阶梯**：**DFA < DPDA $\subsetneq$ NPDA = CFG $\subsetneq$ 双栈 PDA = TM**。

**朋辈 Example 3.3.3（识别 $L = \{w \in \{a,b\}^* : C_a(w) = C_b(w)\}$）核心技巧**：
- 先用 $(s, e, e) \to (q, c)$ 压入一个**栈底标记 $c$**；
- 之后栈里永远只存“当前多出来的那种字符”：读到 `a` 时若栈顶是 `b` 就抵消弹出，否则压入 `a`；读到 `b` 时若栈顶是 `a` 就抵消弹出，否则压入 `b`；
- 读完输入时如果栈顶正好露出栈底标记 $c$，走 $(q, e, c) \to (f, e)$ 清空栈并进入终态 $f$ 接受！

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

1. **CFG → 2 状态 PDA**（$K=\{s, f\}, F=\{f\}, \Gamma=V$，模拟最左推导）：
   - 初始压入起始符：$((s, e, e), (f, S))$；
   - 对每条产生式 $(A, \alpha) \in R$：加 $((f, e, A), (f, \alpha))$（栈顶非终结符展开）；
   - 对每个终结符 $a \in \Sigma$：加 $((f, a, a), (f, e))$（栈顶终结符与输入抵消）。
2. **PDA → Simple PDA → CFG**：
   - 先规范化为 **Simple PDA**（引入栈底符 $Z$，除初态外所有转移满足**弹 1 个符号 $\beta \in \Gamma$、压 $\le 2$ 个符号 $|\gamma| \le 2$**：弹出长串拆多步、压入长串拆多步、$\beta=e$ 改为对每个栈符号 $A$ 弹 $A$ 再压 $\gamma A$）；
   - 再引入三元组非终结符 $\langle q, A, r\rangle$（从状态 $q$ 栈顶为 $A$ 开始，直到把这枚 $A$ 彻底弹出并落到状态 $r$ 所读的全部输入串）：
     - $S \to \langle s, Z, f\rangle$；$\langle q, e, q\rangle \to e$；
     - 转移 $((q, a, B), (r, C))$（$C \in \Gamma \cup \{e\}$）$\implies \langle q, B, p\rangle \to a\langle r, C, p\rangle$（枚举所有 $p$）；
     - 转移 $((q, a, B), (r, C_1 C_2))$ $\implies \langle q, B, p\rangle \to a\langle r, C_1, p'\rangle\langle p', C_2, p\rangle$（枚举所有 $p, p'$）。

## 3. CFL 闭包性质与强/弱两版泵引理 {#cfl-封闭性、非封闭性与经典判定技巧}

### 真题引入 · `or` 并集 vs `max` 约束（Quiz 2 第 11 题）

> 判断以下两个语言哪个是上下文无关语言（CFL）：
>
> 1. $L_1 = \{a^i b^j c^k : i = j \text{ 或 } j = k\}$
> 2. $L_2 = \{a^i b^j c^k : j = \max(i, k)\}$

**答案：只有 $L_1$ 是 CFL！** $L_1$ 是“$i=j$（$c$ 自由）”与“$j=k$（$a$ 自由）”两个 CFL 的**并集**，由 CFL 对并封闭必为 CFL；$L_2$ 同时用 `max` 锁死三段数量，选 $a^p b^p c^p$ 套下面的强版泵引理即可导矛盾（对应页底第 3、4、5、6 题与 [第二次小测原卷](./quiz2) 第 10、11 题）。

### 3.1 CFL 闭包性质与两大经典反例（朋辈 3.1）

- **所有正则语言都是 CFL**（从 DFA 转移 $(p, a, q)$ 直接写规则 $P \to aQ$，或视作空栈 PDA）。
- **封闭**：$A \cup B$、$A \circ B$、$A^*$、$A^R$、同态 $h(A)$、逆同态 $h^{-1}(A)$、以及**$L \cap R$（CFL 交正则）**和 **$L - R = L \cap \overline{R}$**。
- **不封闭**：
  - **交集（Theorem 3.5.4）**：$L_1 = \{a^n b^n c^m\}$ 与 $L_2 = \{a^m b^n c^n\}$ 皆为 CFL，但 $L_1 \cap L_2 = \{a^n b^n c^n\} \notin \text{CFL}$！
  - **补集（Problem 3.5.14）**：$\{a^n b^n c^n\}$ 非 CFL，但它的**补集居然是 CFL**！因为 $\overline{\{a^n b^n c^n\}} = (\Sigma^* - a^*b^*c^*) \cup \{a^i b^j c^k : i\neq j\} \cup \{a^i b^j c^k : j\neq k\}$，是 1 个正则语言与 2 个 CFL 的并！

### 3.2 CFL 泵引理：强版（CNF）vs 课本弱版（朋辈 3.2 独家洞见！） {#cfl-泵引理-pumping-theorem-for-cfl}

**几何直观**：当串足够长时，解析树某条根到叶路径上必出现重复非终结符 $Q$，于是 $Q$ 子树左右两侧的 $v$ 和 $y$ 可以同步重复 $0, 1, 2, \dots$ 次！

- **强版（基于 CNF，取 $p = 2^{|V-\Sigma|+1}$，带 $|vxy|\le p$）**：
  $$\exists p \ge 1,\ \forall w \in L\ (|w| \ge p),\ \exists uvxyz=w:\ |vy| \ge 1,\ \mathbf{|vxy| \le p},\ \forall i \ge 0,\ uv^i xy^i z \in L.$$
- **课本弱版（$\phi(G)^{|V-\Sigma|}$，未限制 $|vxy|$ 上界）的局限**：
  - 用强版可以轻松证 $\{a^n b^n c^n\}$（选 $a^p b^p c^p$）与 $\{ww : w \in \{a,b\}^*\}$（选 $a^p b^p a^p b^p$）非 CFL；
  - **但课本弱版无法直接证 $\{ww\}$ 非 CFL！** 因为如果不限制 $|vxy|$ 长度，对任何 $w'=ww$ 都能把 $v$ 放在前半、$y$ 放在后半完全对称的位置（令 $u=x, v=y, z=e$），导致 $uv^i xy^i z = (uv^i)(uv^i)$ 永远留在 $\{ww\}$ 里，泵不出矛盾！

## 4. CFL 判定实战（朋辈 3 大例题 + Quiz 2 经典题）

### 真题引入 · 回文与多重不等式 CFG 构造（23–26 期末大题）

> 构造上下文无关文法（CFG），生成语言 $L = \{w w^R a^n b^m c^k : w\in\{a,b\}^*,\ n > m \text{ 或 } m = k\}$（其中 $w^R$ 表示将 $w$ 倒序书写）。

**三步拆解**：
1. **按拼接切段**：前后两段互不干扰，令 $S \to WX$，其中 $W \to aWa \mid bWb \mid e$ 专管偶长度回文段 $ww^R$；
2. **按 `或` 拆两条分支**：$X \to X_1 \mid X_2$：
   - $X_1$（$n > m$，$k$ 自由）：$X_1 \to A_1 C$，$A_1 \to aA_1b \mid aA_1 \mid a$（末尾 `a` 强制至少多 1 个 `a`），$C \to cC \mid e$；
   - $X_2$（$m = k$，$n$ 自由）：$X_2 \to A B_2$，$A \to aA \mid e$，$B_2 \to bB_2c \mid e$；
3. **核对边界**：检查空串、$n=1, m=0$ 均合法且不漏出 $n=m$ 且 $m\neq k$ 的非法串（分步演练见 [专题刷题页 · 回文与多重不等式 CFG 分步题](./practice#sg-cfl)）。

1. **朋辈例 1**：$L = \{w \in \{a,b\}^* : C_a(w) \neq C_b(w),\ \text{不含子串 } abaa\}$ → **是 CFL**！
   - 拆成 $L = L' \cap \overline{R}$，其中 $R$ 是含子串 `abaa` 的正则语言，$\overline{R}$ 仍正则；$L' = \{C_a \neq C_b\}$ 既可画单栈 PDA（同例 3.3.3 抵消后只要栈不空就能跳终态清空接受），也可写 CFG（用 $E \to aEb \mid bEa \mid EE \mid e$ 生成等量段，中间插至少 1 个多余的 $a$ 或 $b$）。
2. **朋辈例 2**：$L = \{a^i b^j c^i d^j : i,j \ge 0\}$ → **不是 CFL**！
   - 选 $w = a^p b^p c^p d^p$，因 $|vxy|\le p$ 最多跨相邻两种字符（绝不能同时动 $a$ 和 $c$，也不能同时动 $b$ 和 $d$），取 $i=0$ 立刻破坏配对！
3. **朋辈例 3**：$L = \{a^m b^n c^k d^l : m + n = k + l\}$ → **是 CFL（三种优雅解法）**！
   - **法一（交正则秒杀）**：$L = \{w_1 w_2 : w_1 \in \{a,b\}^*,\ w_2 \in \{c,d\}^*,\ |w_1|=|w_2|\} \cap a^*b^*c^*d^*$；
   - **法二（四态 CFG）**：从两端向中间成对生成，$S_{ad} \to aS_{ad}d \mid S_{ac} \mid S_{bd}$，过渡到 $S_{ac} \to aS_{ac}c \mid S_{bc}$、$S_{bd} \to bS_{bd}d \mid S_{bc}$，底层 $S_{bc} \to bS_{bc}c \mid e$；
   - **法三（线性 PDA）**：`a, b` 阶段统统压入 `a`，`c, d` 阶段统统弹出 `a`，最后弹栈底 `Z`！
4. **Quiz 2 必背辨析（第 9、10、11 题）**：
   - **$L_1 = \{x\#y : x=y\}$ 非 CFL，但 $L_2 = \{x\#y : x\neq y\}$ 是 CFL！**（拆成 $|x|\neq |y|$ 与“非确定猜第 $k$ 位不同”的并集。）
   - **$L = \{a^i b^j c^k : i=j \text{ or } j=k\}$ 是 CFL**（并集），但 **$j=\max(i,k)$ 非 CFL**（选 $a^p b^p c^p$ 泵）。
   - **设 $K$ 非 CFL、$R$ 正则**：由 $K = ((K\cup R)-R) \cup (K\cap R)$ 立刻推出“$K\cup R$ 是 CFL $\implies K\cap R$ 必非 CFL”，且“$K\cup R$ 与 $K-R$ 同为 CFL 或同非 CFL”。

::: tip 本章回听定位（2026-11-14 朋辈辅学 · 54:07）
- `03:16` CFG 与解析树 · `08:08` **PDA** · `10:29` **构造与 CFG/PDA 等价证明** · `22:13` **CFL 性质和泵引理** · `33:49` 判断语言是否为 CFL（另见 `2026-10-24` 前瞻 `18:41` CFG 和 PDA）。
:::

<SectionPractice section="cfl" />
