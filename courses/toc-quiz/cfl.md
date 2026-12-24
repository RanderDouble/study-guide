# 上下文无关文法与下推自动机

::: info 本章核心清单
1. 熟练读写 **CFG（上下文无关文法）**，掌握由语言写 CFG、由 CFG 翻译回自然语言、判断**二义性（Ambiguity）**的技巧。
2. 理解**语法树（Parse Tree）**、**最左/最右推导**、`precedes` 偏序与 `similarity` 等价关系的一一对应。
3. 牢记本课 **PDA（下推自动机）**的接受条件（**终态 + 空栈**）以及 CFG ↔ PDA（含 Simple PDA）互转思路。
4. 掌握 CFL 的**封闭性与非封闭性**（对 $\cup, \cdot, *$ 以及**与正则语言求交**封闭；对 $\cap$、补、$R-L$ **不封闭**）与 **CFL 泵引理**。
:::

## CFG、语法树、推导偏序与二义性

> **一句话记住**：一棵语法树恰好唯一对应一个最左推导和一个最右推导；如果同一个字符串能画出**两棵不同形状的语法树**（或两个不同最左推导），这个文法就是**二义（Ambiguous）**的。

为什么有限自动机搞不定 $\{a^n b^n\}$ 和嵌套括号？因为它们需要记住任意深度的配对关系。**上下文无关文法（Context-Free Grammar, CFG）**用四元组 $G = (V, \Sigma, R, S)$ 解决这个问题：
- $V$：总符号表；$\Sigma \subseteq V$：终结符（Terminal，最终出现在句子里的字符）；$V - \Sigma$：非终结符（Nonterminal，待展开的变量）；$S \in V - \Sigma$：起始符。
- 规则集 $R \subseteq (V - \Sigma) \times V^*$：**每条规则左侧只能是单个非终结符**（这就是“上下文无关”的含义——不管左右邻居是谁，这个非终结符都能独立替换）。

### 推导间的 `precedes` 与 `similarity`（11 月 3 日、11 月 10 日课堂重点）

同一个语法树可以按不同顺序展开分支，产生多个推导序列：
- **`precedes`（先于）**：若推导 $D$ 和 $D'$ 仅在相邻两步交换了两个独立非终结符的展开顺序，且 $D$ 先展开更靠左的那个，则称 $D$ precedes $D'$。它的自反传递闭包构成一个**偏序关系**：其中**最小元是最左推导（Leftmost Derivation）**，**最大元是最右推导（Rightmost Derivation）**。
- **`similarity`（相似）**：`precedes` 的**自反、对称、传递闭包**构成**等价关系**。两个推导相似 $\iff$ 它们对应**同一棵语法树**！
- **二义性（Ambiguity）**：只要存在某个 $w \in L(G)$ 有两棵不同的语法树（等价于有两个不同的最左推导），$G$ 就是二义的。例如 Quiz 2 第 4 题：$S \to aSb \mid aSbb \mid e$，最短具有两棵不同语法树的串是 **`aabbb`**（长度 **5**）：既可以先用 $aSb$ 再用 $aSbb$，也可以先用 $aSbb$ 再用 $aSb$！

### 经典 CFG 设计套路（拆分与嵌套）

1. **加法型数量约束**（Quiz 2 第 1 题）：$L = \{a^i b^j c^k : j = i + k\}$。把 $b^j$ 拆成 $b^i$ 和 $b^k$ 两段分别配对：
   $$S \to AB,\quad A \to aAb \mid e,\quad B \to bBc \mid e$$
2. **不等式约束**：如 $L = \{a^m b^n : n \le m \le 3n\}$，每生一个 $b$ 时同时生 1、2 或 3 个 $a$：
   $$T \to aTb \mid aaTb \mid aaaTb \mid e$$
3. **非对称 / 区分串**（Quiz 2 第 2 题）：$G_1: S \to SS \mid aSb \mid bSa \mid e$ 生成所有 $\#_a(w)=\#_b(w)$ 的串；$G_2: S \to aSb \mid bSa \mid e$ 每次只对称往外包一对异号字符，要求首尾对应位置必不同。最短属于 $G_1$ 但不属于 $G_2$ 的串是 `abba` 或 `baab`（长度 **4**；长度 2 的 `ab`、`ba` 两者都能生）。

## 下推自动机（PDA）与空栈+终态接受

> **一句话记住**：PDA = NFA + 一个无界后进先出（LIFO）栈；在本课 Lewis & Papadimitriou 体系中，接受一个串必须同时满足**读完输入 + 处于终态 $F$ + 栈已清空**！

**下推自动机（Pushdown Automaton, PDA）**定义为六元组 $M = (K, \Sigma, \Gamma, \Delta, s, F)$，其中 $\Gamma$ 是**栈字母表（Stack Alphabet）**，转移关系 $\Delta \subseteq (K \times (\Sigma \cup \{e\}) \times \Gamma^*) \times (K \times \Gamma^*)$。
- 一条转移 $((p, a, \beta), (q, \gamma))$ 记作边标 **$a,\ \beta / \gamma$**：在状态 $p$ 读入字符 $a$（若为 $e$ 则不读输入）、弹出栈顶串 $\beta$、压入串 $\gamma$（$\gamma$ 最左字符在新栈顶），并转到状态 $q$。
- **格局（Configuration）** $(q, w, \alpha) \in K \times \Sigma^* \times \Gamma^*$：当前状态 $q$、剩余输入 $w$、当前栈内容 $\alpha$（左端是栈顶）。
- **接受条件**：$(s, w, e) \vdash_M^* (f, e, e)$ 且 $f \in F$。

<Walkthrough title="PDA 追踪演练：用栈识别回文串 wcwᴿ（输入 abcba）" :steps="[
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
    <circle cx="245" cy="82" r="28" class="hl"/>
    <circle cx="245" cy="82" r="23" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="245" y="87" text-anchor="middle" font-size="14" font-weight="bold">q1</text>
  </g>
  <g data-show="4-" data-hl="4">
    <path d="M 228 57 C 210 15, 280 15, 262 57" fill="none" class="arrow" marker-end="url(#arr-pda)"/>
    <text x="245" y="18" text-anchor="middle" font-size="11">a, a/ε ; b, b/ε</text>
    <rect x="330" y="78" width="210" height="44" rx="6" class="hl"/>
    <text x="435" y="97" text-anchor="middle" font-size="12">依次弹出 b、a → 栈空 [ ]</text>
    <text x="435" y="113" text-anchor="middle" font-size="11">格局 (q1, ε, ε) 满足终态+空栈！</text>
  </g>
  <g data-show="1-">
    <rect x="16" y="135" width="524" height="30" rx="6" class="box"/>
    <text x="278" y="154" text-anchor="middle" font-size="12">注意：不确定性对 PDA 是本质增强！DPDA 不能识别无中心标记的偶回文 wwᴿ，而 NPDA 可以。</text>
  </g>
</svg></div>
</Walkthrough>

### CFG 与 PDA 的等价构造（核心思想）

- **CFG → PDA（模拟最左推导）**：只需两个状态 $s \to f$。先由 $(s, e, e) \to (f, S)$ 把起始符压栈；随后在 $f$ 上做两类自环：
  1. 栈顶是非终结符 $A$：对每条规则 $A \to \alpha$，不耗输入弹出 $A$ 压入 $\alpha$，即 $(e,\ A/\alpha)$；
  2. 栈顶是终结符 $a$：读入 $a$ 并弹出 $a$ 消掉，即 $(a,\ a/e)$。
- **PDA → CFG（先转 Simple PDA）**：先把任意 PDA 规范化为 **Simple PDA**（引入栈底标记 $Z$，且除初态外每条转移满足“弹 1 个符号、压入 $\le 2$ 个符号”），再构造非终结符 $\langle q, A, p\rangle$，表示“从状态 $q$ 压入 $A$ 开始，直到把这枚 $A$ 弹出并落到状态 $p$ 为止，中间消耗的全部输入串”。

::: danger 高频陷阱：PDA 的“一个栈 vs 两个栈”与“确定 vs 非确定”
- **单栈 NPDA ≠ DPDA**：与 DFA = NFA 不同，**非确定性下推自动机（NPDA）严格强于确定性下推自动机（DPDA）**！例如偶回文 $\{ww^R\}$ 和 $\{a^i b^j c^k : i=j \text{ 或 } j=k\}$ 只能被 NPDA 识别，无法被 DPDA 识别。
- **双栈 PDA = 图灵机**（2025–2026 期末回忆判断题）：两个栈一个存读写头左侧纸带、一个存右侧纸带，读写头左移/右移就等价于两个栈之间互相弹压，因此**双栈 PDA 与标准图灵机完全等价**！
:::

## CFL 封闭性、非封闭性与经典判定技巧

> **一句话记住**：CFL 只对**并、连接、星号、逆序、与正则求交**封闭；对**交、补、$R-L$** 全部不封闭！

| 运算 | CFL 是否封闭？ | 考场必背理由 / 反例 |
| :--- | :--- | :--- |
| $L_1 \cup L_2$ | **封闭** | 新起始符 $S \to S_1 \mid S_2$（注意：$L_1=\{a^i b^j c^k : i=j \text{ or } j=k\}$ 是两个 CFL 的并，故是 CFL！） |
| $L_1 L_2$、$L_1^*$ | **封闭** | $S \to S_1 S_2$；$S \to S_1 S \mid e$ |
| $L_1 \cap R$（$R$ 正则） | **封闭** | 乘积自动机：PDA 状态与 DFA 状态做笛卡尔积 $(q_{\text{PDA}}, q_{\text{DFA}})$，沿用 PDA 单个栈即可 |
| $L_1 - R$（$R$ 正则） | **封闭** | $L_1 - R = L_1 \cap \overline{R}$，而 $\overline{R}$ 仍正则 |
| **$L_1 \cap L_2$** | **不封闭** | $\{a^n b^n c^m\} \cap \{a^m b^n c^n\} = \{a^n b^n c^n\}$ 非 CFL |
| **$\overline{L_1}$ 与 $R - L_1$** | **不封闭** | 若对补封闭，结合对并封闭和德摩根律就会推出对交封闭，矛盾！取 $R = \Sigma^*$ 即得 $R - L_1 = \overline{L_1}$ |
| **$L_1 \oplus L_2$（对称差）** | **不封闭** | 取 $L_2 = \Sigma^*$ 则 $L_1 \oplus \Sigma^* = \overline{L_1}$ |

### 必考烧脑辨析：Quiz 2 第 9 题 & 第 10 题

1. **$L_1 = \{x\#y : x=y\}$ 与 $L_2 = \{x\#y : x\neq y\}$ 谁是 CFL？（Quiz 2 第 9 题）**
   - $L_1$ 是经典复制语言，**不是 CFL**（栈是后进先出，比较顺序反了）。
   - **$L_2$ 是 CFL！** 为什么？只需把 $x\neq y$ 拆成两种情况取**并集**：① $|x|\neq |y|$（前半压栈、后半弹栈，不空或提前空就接受）；② $|x|=|y|$ 但存在第 $k$ 位不同（非确定性猜第 $k$ 位并记下字符 $a$，用栈数出 $k-1$ 步到 `#` 后再往右数 $k-1$ 步，检查该位是不是 $\neq a$！）。这正好再次印证“CFL 对补不封闭”——$\overline{L_1}$ 去掉格式错串后就是 $L_2$，它是 CFL 而 $L_1$ 不是！
2. **设 $K$ 非 CFL、$R$ 正则，若 $K \cup R$ 是 CFL，则 $K \cap R$ 必非 CFL！（Quiz 2 第 10 题）**
   - 证明极短：利用集合恒等式 $K = (K - R) \cup (K \cap R)$。因为 $K - R = (K \cup R) - R$，若 $K \cup R$ 是 CFL，则 $K - R$ 是 CFL（CFL 减正则仍 CFL）；此时若 $K \cap R$ 也是 CFL，两者取并就会推出 $K$ 是 CFL，矛盾！故 $K \cap R$ **必非 CFL**！
   - 反过来，如果只知 $K \cap R$ 非 CFL，能推出 $K \cup R$ 非 CFL 吗？**不能！** 取 $R = \Sigma^*$，则 $K \cap \Sigma^* = K$ 非 CFL，但 $K \cup \Sigma^* = \Sigma^*$ 是正则语言（当然是 CFL）！

## CFL 泵引理（Pumping Theorem for CFL）

> **一句话记住**：CFL 泵引理是“**两头一起泵**”——把长串切成五段 $uvxyz$，中间三段总长 $|vxy|\le p$，两头 $v,y$ 不同时为空（$|vy|\ge 1$），同步重复 $uv^i x y^i z \in L$。

设 $L$ 是 CFL，则存在泵长度 $p \ge 1$，对任意 $w \in L$ 且 $|w| \ge p$，存在切分 $w = uvxyz$ 满足：
1. $|vy| \ge 1$（$v$ 和 $y$ 至少有一个非空）；
2. $|vxy| \le p$（最关键限制！限定了 $v,y$ 最多只能跨过相邻的两种字符区）；
3. $\forall i \ge 0,\ u v^i x y^i z \in L$。

**三类必背非 CFL 经典反例**：
- $\{a^n b^n c^n : n \ge 0\}$：选 $w = a^p b^p c^p$。因为 $|vxy|\le p$，子串 $vxy$ 最多只能覆盖 $a,b$ 或 $b,c$ 两种字符，绝不可能同时包含 $a,b,c$！泵 $i=2$ 时三种字符数量必失衡，矛盾。
- $\{a^i b^j c^k : j = \max(i,k)\}$（Quiz 2 第 11 题）：选 $w = a^p b^p c^p$，同理 $vxy$ 不能同时含 $a,b,c$，分情形泵 $i=0$ 或 $i=2$ 均破坏 $j=\max(i,k)$。
- $\{ww : w \in \{a,b\}^*\}$：选 $w = a^p b^p a^p b^p$，利用 $|vxy|\le p$ 讨论 $vxy$ 落在前半、跨中界、或后半，泵一次即破坏前后相同。

<SectionPractice section="cfl" />
