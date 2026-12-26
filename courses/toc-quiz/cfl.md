# 上下文无关语言与下推自动机

::: info 本章核心清单（朋辈第 2 讲主线 + 课堂补充）
1. 熟练读写 **CFG（上下文无关文法）** 与 **CNF（乔姆斯基范式）**，掌握解析树、最左/最右推导、**歧义性（Ambiguity）** 及课堂 `precedes` / `similarity` 关系。
2. 牢记本课 **PDA（下推自动机）** 的定义与**终态 + 空栈**接受条件，看懂 **NPDA 强于 DPDA**、**双栈 PDA = 图灵机** 以及 **CFG ↔ Simple PDA 互转构造**。
3. 熟记 CFL 闭包性质（含同态/逆同态、**交正则封闭**、**交与补不封闭**），记住 $\overline{\{a^n b^n c^n\}}$ 反而是 CFL！
4. 辨析 **CFL 泵引理的强版（$|vxy|\le p$）与课本弱版（为何弱版证不了 $ww$）**，掌握朋辈 3 大经典判定题与 Quiz 2 运算律。
:::

::: tip 本章回听定位（2026-11-14 朋辈辅学 · 54:07）
- `03:16` CFG 与解析树 · `08:08` **PDA** · `10:29` **构造与 CFG/PDA 等价证明** · `22:13` **CFL 性质和泵引理** · `33:49` 判断语言是否为 CFL（另见 `2026-10-24` 前瞻 `18:41` CFG 和 PDA）。
:::

## 1. 上下文无关文法（CFG）、CNF 与歧义性 {#cfg、语法树、推导偏序与二义性}

> **一句话记住**：CFG 每条规则左边只能是**单个非终结符**；同一棵解析树唯一对应一个最左推导和一个最右推导；若同一串有**两棵不同解析树**，文法就有歧义。

- **CFG 四元组** $G = (V, \Sigma, R, S)$：$V$ 为总符号集，$\Sigma \subseteq V$ 为终结符，$S \in V-\Sigma$ 为起始符，$R \subseteq (V-\Sigma) \times V^*$ 为有限产生式集。
- **Chomsky Normal Form（CNF，乔姆斯基范式）**：每条产生式都规范成 $A \to BC$（两个非终结符）或 $A \to a$（单个终结符）或 $S \to e$。任何不含（或处理掉）空串的 CFG 都能转为等价 CNF，它是证明 **CFL 泵引理强版**与 **CYK 成员判定算法** 的关键脚手架！
- **解析树（Parse Tree）与歧义性（Ambiguity）**：
  - **朋辈经典例**：$E \to E + E \mid E * E \mid a$ 生成 $a + a * a$ 时存在两棵不同解析树——分别对应 $a + (a * a)$ 和 $(a + a) * a$，因此该文法是**歧义文法**。
  - **Quiz 2 第 4 题**：$S \to aSb \mid aSbb \mid e$ 最短具有两棵不同解析树的串是 **`aabbb`**（长度 5）。
- **【课堂补充】推导偏序 `precedes` 与等价关系 `similarity`**：
  - 若推导 $D$ 与 $D'$ 只在相邻两步交换了两个互不干扰非终结符的展开顺序，且 $D$ 先展开更靠左的那个，则 $D\ \text{precedes}\ D'$。其自反传递闭包是**偏序**：同一解析树内**最小元是最左推导，最大元是最右推导**。
  - `precedes` 的自反对称传递闭包是**等价关系 `similarity`**；两个推导相似 $\iff$ 它们对应**同一棵解析树**（因此“有两个不同推导”不等于歧义，必须有两个不同**最左推导**才叫歧义！）。

## 2. 下推自动机（PDA）与 CFG ↔ PDA 互转 {#下推自动机-pda-与空栈-终态接受}

> **一句话记住**：PDA = NFA + 1 个后进先出（LIFO）栈；本课接受串必须同时满足**读完输入 + 处于终态 $F$ + 栈为空**；**DPDA $\subsetneq$ NPDA = CFG $\subsetneq$ 双栈 PDA = TM**！

### 2.1 PDA 定义与朋辈经典追踪（Example 3.3.3）

**PDA** 是六元组 $M = (K, \Sigma, \Gamma, \Delta, s, F)$，其中 $\Gamma$ 为栈字母表。转移 $((q_1, a, x), (q_2, y))$ 表示：在状态 $q_1$ 读入 $a$（或 $e$）、弹出栈顶串 $x$、将 $y$ 压入栈顶（$y$ 左端成为新栈顶），并转入 $q_2$。接受条件：$(s, w, e) \vdash_M^* (f, e, e)$ 且 $f \in F$。

**朋辈 Example 3.3.3（识别 $L = \{w \in \{a,b\}^* : C_a(w) = C_b(w)\}$）核心技巧**：
- 先用 $(s, e, e) \to (q, c)$ 压入一个**栈底标记 $c$**；
- 之后栈里永远只存“当前多出来的那种字符”：读到 `a` 时若栈顶是 `b` 就抵消弹出，否则压入 `a`；读到 `b` 时若栈顶是 `a` 就抵消弹出，否则压入 `b`；
- 读完输入时如果栈顶正好露出栈底标记 $c$，走 $(q, e, c) \to (f, e)$ 清空栈并进入终态 $f$ 接受！

<Walkthrough title="PDA 追踪演练：用栈识别中心回文串 wcwᴿ（输入 abcba）" :steps="[
  '初始格局：(q0, abcba, ε)。前半段在 q0 中每读一个 a/b 就原样压入栈顶。',
  '读完 ab：先 (a, ε/a) 再 (b, ε/b)，格局变为 (q0, cba, ba)（b 在栈顶，a 在栈底）。',
  '读中心分隔符 c：走转移 (c, ε/ε) 切换到弹栈比对状态 q1，格局变为 (q1, ba, ba)。',
  '后半段弹栈匹配：依次走 (b, b/ε) 和 (a, a/ε)，最终到达 (q1, ε, ε)。输入耗尽、处于终态 q1 且栈为空 → 接受！'
]">
<div class="dia"><svg viewBox="0 0 560 175" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-pda" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-" data-hl="1">
    <circle cx="95" cy="82" r="28" class="node"/>
    <text x="95" y="87" text-anchor="middle" font-size="14" font-weight="bold">q0</text>
    <line x1="30" y1="82" x2="65" y2="82" class="arrow" marker-end="url(#arr-pda)"/>
  </g>
  <g data-show="2-" data-hl="2">
    <path d="M 78 57 C 60 15, 130 15, 112 57" fill="none" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="95" y="18" text-anchor="middle" font-size="11">a, ε/a ; b, ε/b</text>
    <rect x="330" y="20" width="210" height="44" rx="6" class="box"/>
    <text x="435" y="39" text-anchor="middle" font-size="12">读完 ab 后栈顶→栈底：[ b | a ]</text>
    <text x="435" y="55" text-anchor="middle" font-size="11">剩余输入：cba</text>
  </g>
  <g data-show="3-" data-hl="3">
    <line x1="123" y1="82" x2="215" y2="82" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="169" y="72" text-anchor="middle" font-size="11">c, ε/ε</text>
    <circle cx="245" cy="82" r="28" class="node hl"/>
    <circle cx="245" cy="82" r="23" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="245" y="87" text-anchor="middle" font-size="14" font-weight="bold">q1</text>
  </g>
  <g data-show="4-" data-hl="4">
    <path d="M 228 57 C 210 15, 280 15, 262 57" fill="none" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="245" y="18" text-anchor="middle" font-size="11">a, a/ε ; b, b/ε</text>
    <rect x="330" y="78" width="210" height="44" rx="6" class="node hl"/>
    <text x="435" y="97" text-anchor="middle" font-size="12">依次弹出 b、a → 栈空 [ ]</text>
    <text x="435" y="113" text-anchor="middle" font-size="11">格局 (q1, ε, ε) 满足终态+空栈！</text>
  </g>
  <g data-show="1-">
    <rect x="16" y="135" width="524" height="30" rx="6" class="box"/>
    <text x="278" y="154" text-anchor="middle" font-size="12">注意：不确定性对 PDA 是本质增强！DPDA 不能识别无中心符的 wwᴿ，而 NPDA 可以；双栈 PDA = TM。</text>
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

> **一句话记住**：CFL 对**并、连接、星号、逆序、同态、逆同态、与正则求交**封闭，对**交集、补集、$R - L$、对称差**不封闭；证明 $ww$ 非 CFL 必须用带 $|vxy|\le p$ 的强版泵引理！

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

> **一句话记住**：判定“是不是 CFL”，正面先想**拆并集 / 交正则 / 画栈抵消**，反面选长串配 **$|vxy|\le p$ 泵引理**。

1. **朋辈例 1**：$L = \{w \in \{a,b\}^* : C_a(w) \neq C_b(w),\ \text{不含子串 } abaa\}$ → **是 CFL**！
   - 拆成 $L = L' \cap \overline{R}$，其中 $R$ 是含子串 `abaa` 的正则语言，$\overline{R}$ 仍正则；$L' = \{C_a \neq C_b\}$ 既可画单栈 PDA（同例 3.3.3 抵消后只要栈不空就能跳终态清空接受），也可写 CFG（用 $E \to aEb \mid bEa \mid EE \mid e$ 生成等量段，中间插至少 1 个多余的 $a$ 或 $b$）。
2. **朋辈例 2**：$L = \{a^i b^j c^i d^j : i,j \ge 0\}$ → **不是 CFL**！
   - 选 $w = a^p b^p c^p d^p$，因 $|vxy|\le p$ 最多跨相邻两种字符（绝不能同时动 $a$ 和 $c$，也不能同时动 $b$ 和 $d$），取 $i=0$ 立刻破坏配对！
3. **朋辈例 3**：$L = \{a^m b^n c^k d^l : m + n = k + l\}$ → **是 CFL（三种优雅解法）**！
   - **法一（交正则秒杀）**：$L = \{w_1 w_2 : w_1 \in \{a,b\}^*,\ w_2 \in \{c,d\}^*,\ |w_1|=|w_2|\} \cap a^*b^*c^*d^*$；
   - **法二（四态 CFG）**：从外向内剥洋葱，$S_{ad} \to aS_{ad}d \mid S_{ac} \mid S_{bd}$，过渡到 $S_{ac} \to aS_{ac}c \mid S_{bc}$、$S_{bd} \to bS_{bd}d \mid S_{bc}$，底层 $S_{bc} \to bS_{bc}c \mid e$；
   - **法三（线性 PDA）**：`a, b` 阶段统统压入 `a`，`c, d` 阶段统统弹出 `a`，最后弹栈底 `Z`！
4. **Quiz 2 必背辨析（第 9、10、11 题）**：
   - **$L_1 = \{x\#y : x=y\}$ 非 CFL，但 $L_2 = \{x\#y : x\neq y\}$ 是 CFL！**（拆成 $|x|\neq |y|$ 与“非确定猜第 $k$ 位不同”的并集。）
   - **$L = \{a^i b^j c^k : i=j \text{ or } j=k\}$ 是 CFL**（并集），但 **$j=\max(i,k)$ 非 CFL**（选 $a^p b^p c^p$ 泵）。
   - **设 $K$ 非 CFL、$R$ 正则**：由 $K = ((K\cup R)-R) \cup (K\cap R)$ 立刻推出“$K\cup R$ 是 CFL $\implies K\cap R$ 必非 CFL”，且“$K\cup R$ 与 $K-R$ 同为 CFL 或同非 CFL”。

<SectionPractice section="cfl" />
