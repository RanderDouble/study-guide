# 语言、有限自动机与正则表达式

## 1. 语言与字符串基础

- **符号集（字母表）** $\Sigma$：有限符号集合。
- **字符串（String）** $w$：$\Sigma$ 中符号的有限序列；长度为 0 的唯一串是**空串** $e$（也记作 $\varepsilon$）。
  - $\Sigma^*$：所有有限长串；$\Sigma^+$：所有非空串；$\Sigma^n$：长度为 $n$ 的串。
  - 串运算：连接 $w_1 w_2$（$w_1 \circ w_2$）、反转 $w^R$、重复 $w^k$、长度 $|w|$。例如对 $w=\texttt{ab}$，有 $w^R=\texttt{ba}$、$w^2=\texttt{abab}$、$|w|=2$。
- **语言（Language）** $L \subseteq \Sigma^*$：
  - 空语言 $\emptyset$（0 个元素），含空串语言 $\{e\}$（1 个元素）。
  - 语言运算：并 $L_1 \cup L_2$、交 $L_1 \cap L_2$、差 $L_1 - L_2$、连接 $L_1 L_2 = \{w_1 w_2 : w_1 \in L_1, w_2 \in L_2\}$、克林星号 $L^* = \bigcup_{i=0}^\infty L^i$（含 $L^0 = \{e\}$）、正闭包 $L^+ = L L^*$。

例如 $L=\{ab\}$ 时，$L^*$ 包含空串、`ab`、`abab` 等串。$L^+$ 要求至少拼接一次，因此在这个例子中不含空串。

注意 $L^+=\bigcup_{i\ge1}L^i$ 要求至少选一次，选到的串仍可能是空串。若 $L=\{\varepsilon,a\}$，则 $L^+=L^*=a^*$。只有当 $\varepsilon\notin L$ 时，才能直接从 $L^*$ 中删去空串得到 $L^+$。

## 2. 有限自动机（DFA、DFA 最小化、NFA 与子集构造） {#dfa、nfa-与余数自动机模型}

### 2.1 真题引入：模 3 余 1 自动机与 DFA 五元组（Quiz 1 第 2 题）

> Design a 3-state DFA ($q_0, q_1, q_2$) that reads binary strings from most-significant bit to least-significant bit (leading `0`s allowed, empty string excluded) and accepts all strings whose integer value is congruent to $1 \pmod 3$. Which statement must hold?
>
> - **A.** The initial state is also an accepting state.
> - **B.** For any fixed input symbol, no two distinct states transition to the same state.
> - **C.** From any state, reading `00` and reading `11` lead to different states.

#### 看图解题并认识 DFA 五元组与配置

确定性有限自动机（DFA）每次读一个字符，只能按当前状态和读到的字符走一条边。这里不用记住整个数，只需记住它除以 3 的余数。图中的三个圆分别表示余数 0、1、2。

<div class="dia"><svg viewBox="0 0 560 150" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-mod3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="42" y1="86" x2="86" y2="86" class="arrow" marker-end="url(#arr-mod3)"/>
  <circle cx="112" cy="86" r="24" class="node"/><text x="112" y="91" text-anchor="middle" font-size="13" font-weight="bold">q0</text>
  <path d="M 98 65 C 86 28, 138 28, 126 65" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="112" y="29" text-anchor="middle" font-size="11.5">0</text>
  <path d="M 134 76 Q 196 52, 256 76" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="196" y="56" text-anchor="middle" font-size="11.5">1</text>
  <path d="M 256 96 Q 196 120, 134 96" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="196" y="122" text-anchor="middle" font-size="11.5">1</text>
  <circle cx="280" cy="86" r="24" class="node hl"/><circle cx="280" cy="86" r="19" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="280" y="91" text-anchor="middle" font-size="13" font-weight="bold">q1</text>
  <path d="M 302 76 Q 364 52, 424 76" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="364" y="56" text-anchor="middle" font-size="11.5">0</text>
  <path d="M 424 96 Q 364 120, 302 96" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="364" y="122" text-anchor="middle" font-size="11.5">0</text>
  <circle cx="448" cy="86" r="24" class="node"/><text x="448" y="91" text-anchor="middle" font-size="13" font-weight="bold">q2</text>
  <path d="M 434 65 C 422 28, 474 28, 462 65" fill="none" class="arrow" marker-end="url(#arr-mod3)"/>
  <text x="448" y="29" text-anchor="middle" font-size="11.5">1</text>
  <text x="280" y="142" text-anchor="middle" font-size="11" class="atxt">试跑二进制 100（=4，余 1）：q0 ─1→ q1 ─0→ q2 ─0→ q1（双圈，接受！）</text>
</svg></div>

构造步骤如下：
1. 设 3 个状态 $q_0, q_1, q_2$，分别代表当前已读二进制前缀模 3 的余数 0、1、2。
2. 末尾添读一位 $b \in \{0,1\}$ 时，原数值 $r$ 变为 $2r + b$，因此转移规则为 $\delta(q_r, b) = q_{(2r+b)\bmod 3}$。
3. 设初态为 $q_0$、接受态为 $F = \{q_1\}$（双圈标出）。因为 $q_0 \notin F$，长度为 0 的空串 $e$ 自动被排除。

逐项验证三个选项（答案选 **B**）：
- **A 错**：初态 $q_0 \notin F$，不接受空串。
- **B 对**：读 `0` 时 $(q_0,q_1,q_2)\mapsto(q_0,q_2,q_1)$，读 `1` 时 $(q_0,q_1,q_2)\mapsto(q_1,q_0,q_2)$，均为一对一映射。
- **C 错**：读 `00` 得 $4r \equiv r \pmod 3$，读 `11` 得 $4r + 3 \equiv r \pmod 3$，都会回到原状态。

#### 怎样把图写成五元组

教材用 **DFA 五元组 $M = (K, \Sigma, \delta, s, F)$** 表示上述 5 个分量：

| 符号 | 含义 | 对照上面的模 3 余 1 DFA |
| :--- | :--- | :--- |
| $K$ | 有限状态集合 | $\{q_0, q_1, q_2\}$（分别记余数 0, 1, 2） |
| $\Sigma$ | 输入字母表 | $\{0, 1\}$ |
| $s$ | 起始状态（$s\in K$） | $q_0$（无来源箭头指向初态） |
| $F$ | 接受状态集合（$F\subseteq K$） | $\{q_1\}$（双圈标出） |
| $\delta$ | 转移函数 $\delta: K\times\Sigma\to K$ | 每个状态对每个输入字符有且仅有 1 条出边 |

- **配置（Configuration）**：记作 $(q, w)$，第一项是当前状态 $q$，第二项是尚未读取的剩余串 $w$。
  - 例如读入 `100` 的转移过程为 $(q_0, 100) \vdash_M (q_1, 00) \vdash_M (q_2, 0) \vdash_M (q_1, e)$。
  - 剩余串变为 $e$ 且停在 $q_1 \in F$，故接受该串。特别地，空串 $e \in L(M) \iff s \in F$。

#### 另一道题：怎样让已经出现的 `bbb` 无法补救？

要接受所有不含 `bbb` 的串，用 $q_0,q_1,q_2$ 记录末尾连续 `b` 的个数。读到 `a` 就回到 $q_0$。第三个连续的 `b` 出现时，禁用的子串已经出现，后面再接什么都不能消掉它。于是转入非接受态 $q_3$，读 `a` 或 `b` 都留在这里。这样的状态称为吸收死状态。

### 2.2 DFA 最小化与 Myhill–Nerode 等价类（朋辈 2.3 核心）

不同人画出的识别同一个语言的 DFA，状态数可能不同。什么情况下两个前缀对应的状态可以合并？看一个直观例子：对语言 $L = (ab \cup ba)^*$，读完前缀 `ab` 和读完前缀 `ba` 之后，后面不管再拼接任何后缀 $z$，整个串属不属于 $L$ 的结果永远一致——这样的两个前缀就属于同一个等价类，不需要用两个不同状态分别记录。

**Myhill–Nerode 等价关系（equivalence relation）** 把上述规律写成精确定义：
$$x \approx_L y \iff \forall z \in \Sigma^*,\ (xz \in L \iff yz \in L).$$
**定理**：任意正则语言都存在**唯一（同构意义下）的最小 DFA**，其状态数恰好等于 $\approx_L$ 的等价类个数。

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
- $[aa] = L(aa \cup bb)\Sigma^*$（死状态）：**从开头每两位一组**，有一组内部相同。例如 `abba` 分成 `ab` 和 `ba`，中间虽有 `bb`，依然接受。

**怎样证明恰好四类？** 四种情况已经覆盖所有前缀。空后缀能把 $[e]$ 与其他三类分开。接 `b` 只有 $[a]$ 能补完一对，接 `a` 只有 $[b]$ 能补完一对，死状态接什么都不行。因而没有两类可以再合并。画图时把类作状态，转移写成 $\delta([x],c)=[xc]$。

**完整细分演练（期末答卷格式）**：给定 5 状态 DFA（初态 $A$、唯一接受态 $D$；下面括号内依次写读 `0` 与读 `1` 的下一状态：$A\to(B,C)$、$B\to(B,D)$、$C\to(C,D)$、$D\to(D,D)$、$E\to(E,E)$）：

1. **去不可达态**：从 $A$ 出发仅可达 $\{A, B, C, D\}$，先删去不可达状态 $E$。
2. **逐轮按落组细分**：

| 轮次 | 当前划分 $\Pi_i$ | 组内各状态 `(读 0 落组, 读 1 落组)` | 是否细分 |
| :--- | :--- | :--- | :--- |
| $\Pi_0$ | $G_1=\{A,B,C\},\ G_2=\{D\}$ | $A\to(G_1, G_1)$；$B\to(G_1, G_2)$；$C\to(G_1, G_2)$ | $A$ 读 `1` 落 $G_1$，与 $B,C$ 不同组 $\Rightarrow$ 拆开 |
| $\Pi_1$ | $\{A\},\ \{B,C\},\ \{D\}$ | $\{B,C\}$ 内 $B,C$ 读 `0` 均落 $\{B,C\}$、读 `1` 均落 $\{D\}$ | 全部一致，划分稳定 |

3. **写出最小商自动机（3 状态）**（把每个最终等价类合成 1 个状态、沿用原转移关系得到的新 DFA）：初态 $[A]$、接受态 $[D]$；转移为 $[A]\xrightarrow{0,1}[BC]$，$[BC]\xrightarrow{0}[BC]$、$[BC]\xrightarrow{1}[D]$，$[D]\xrightarrow{0,1}[D]$。空串区分 $[D]$ 与其余两组，`1` 区分 $[A]$ 与 $[BC]$，三态确为最简。

### 2.3 NFA 与子集构造法（NFA → DFA） {#闭包与子集构造法-nfa-→-dfa}

#### 真题引入 · $\varepsilon$-NFA 转完整 DFA（Quiz 1 第 12 题）

> Convert the following $\varepsilon$-NFA over $\Sigma = \{0, 1\}$ (initial state $q_0$, accepting state $q_2$) into an equivalent complete DFA using subset construction. Find the initial state and the number of accepting states of the reachable complete DFA.

<div class="dia"><svg viewBox="0 0 560 215" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-q12" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="40" y1="88" x2="84" y2="88" class="arrow" marker-end="url(#arr-q12)"/>
  <circle cx="110" cy="88" r="22" class="node"/><text x="110" y="93" text-anchor="middle" font-size="13" font-weight="bold">q0</text>
  <line x1="132" y1="88" x2="254" y2="88" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="193" y="79" text-anchor="middle" font-size="12">ε</text>
  <circle cx="280" cy="88" r="22" class="node"/><text x="280" y="93" text-anchor="middle" font-size="13" font-weight="bold">q1</text>
  <path d="M 300 76 Q 365 44, 428 76" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="365" y="54" text-anchor="middle" font-size="12">ε</text>
  <path d="M 428 100 Q 365 130, 300 100" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="365" y="126" text-anchor="middle" font-size="12">ε</text>
  <circle cx="450" cy="88" r="22" class="node hl"/><circle cx="450" cy="88" r="17" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="450" y="93" text-anchor="middle" font-size="13" font-weight="bold">q2</text>
  <path d="M 436 70 Q 280 -8, 124 70" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="280" y="24" text-anchor="middle" font-size="12">1</text>
  <circle cx="280" cy="182" r="22" class="node"/><text x="280" y="187" text-anchor="middle" font-size="13" font-weight="bold">q3</text>
  <path d="M 124 106 Q 186 158, 256 178" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="168" y="166" text-anchor="middle" font-size="12">1</text>
  <path d="M 268 108 Q 246 135, 268 162" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="242" y="140" text-anchor="middle" font-size="12">0</text>
  <path d="M 292 162 Q 314 135, 292 108" fill="none" class="arrow" marker-end="url(#arr-q12)"/>
  <text x="318" y="140" text-anchor="middle" font-size="12">0</text>
</svg></div>

**NFA（非确定性有限自动机）** 定义为五元组 $M = (K, \Sigma, \Delta, s, F)$。与 DFA 的唯一差别在于将转移函数 $\delta$ 放宽为转移关系 $\Delta \subseteq K \times (\Sigma \cup \{e\}) \times K$：
- 同一状态读同一字符可以有 0 条、1 条或多条出边，也可以不读字符直接沿 $\varepsilon$-边跳转。
- 只要**存在至少一条路径**能在读完 $w$ 后停在 $F$ 中，就接受 $w$。

用 **子集构造法（Subset Construction）** 把 NFA 转为完整 DFA——将 NFA 当前可能同时处于的一组状态合并为 DFA 的一个状态：
1. **计算 $\varepsilon$-闭包 $E(q)$**（从 $q$ 出发只走零条或多条 $\varepsilon$-边可达的状态集，必含 $q$ 自身）：
   - $E(q_0) = \{q_0, q_1, q_2\}$，$E(q_1) = E(q_2) = \{q_1, q_2\}$，$E(q_3) = \{q_3\}$。
2. **确定新初态**：$s' = E(q_0) = \{q_0, q_1, q_2\}$（含原终态 $q_2$，故为接受态 #1）。
3. **BFS 展开可达状态**：对每个子集 $Q$ 和字符 $a$，计算 $\delta'(Q, a) = \bigcup\{E(p) : \exists q\in Q,\ (q,a,p)\in\Delta\}$；仅当目标为空集时才新增死状态 $\emptyset$：
   - $\{q_0,q_1,q_2\}$：读 `0` $\to \{q_3\}$；读 `1` $\to E(\{q_3,q_0\}) = \{q_0,q_1,q_2,q_3\}$（接受态 #2）。
   - $\{q_3\}$：读 `0` $\to \{q_1,q_2\}$（接受态 #3）；读 `1` $\to \emptyset$（缺失转移，补死状态 $\emptyset$）。
   - $\{q_0,q_1,q_2,q_3\}$：读 `0` $\to \{q_1,q_2,q_3\}$（接受态 #4）；读 `1` $\to \{q_0,q_1,q_2,q_3\}$。
   - $\{q_1,q_2\}$、$\{q_1,q_2,q_3\}$ 与 $\emptyset$ 展开均不产生新状态。
4. **结论**：共 6 个可达状态，初态为 $\{q_0,q_1,q_2\}$。只要子集含原接受态 $q_2$ 就接受，符合条件的有 **4 个**。

#### 把第 12 题写成期末要求的完整转移表 {#subset-table}

25–26 期末回忆提到逐状态求闭包、列表和画图，但没有附当年的原图。这里用**第一次小测第 12 题的图**练习这三个步骤。用数字串简记集合，例如 `012` 代表 $\{q_0,q_1,q_2\}$。

| 新状态 | 原状态集合 | 一条可达输入 | 读 0 | 读 1 | 接受 |
| --- | --- | --- | --- | --- | --- |
| A（初态） | `012` | $\varepsilon$ | B | C | 是 |
| B | `3` | `0` | D | F | 否 |
| C | `0123` | `1` | E | C | 是 |
| D | `12` | `00` | B | A | 是 |
| E | `123` | `10` | E | A | 是 |
| F | $\emptyset$ | `01` | F | F | 否 |

例如 $E$ 读 `1`，只有 $q_2$ 能沿 `1` 到 $q_0$，再走空边得到 `012`，所以填 $A$。每行两列都已有去向，初态为 $A$，终态集为 $\{A,C,D,E\}$。下图把每一行画成两条边，节点内写“终”的四个状态在卷面画双圈。

```mermaid
flowchart LR
    Start["起点"] --> A["A 终"]
    A -->|0| B["B"]
    A -->|1| C["C 终"]
    B -->|0| D["D 终"]
    B -->|1| F["F 空集"]
    C -->|0| E["E 终"]
    C -->|1| C
    D -->|0| B
    D -->|1| A
    E -->|0| E
    E -->|1| A
    F -->|"0 或 1"| F
```

验算 `001`，路线为 $A,B,D,A$，接受。`01` 落入 $F$ 后永远无法接受。若问幂集大小，四状态有 $2^4=16$ 个候选子集。若问可达的完整 DFA，这里只有 6 行。第一次小测第 11 题按完整幂集计数，第 12 题按可达状态计数，答题时写清采用的口径。

#### 换一台三状态 NFA 再练一次

这次只有一条空边 $q_0\to q_1$。先猜空串能否被接受，再逐步展开，看为什么这次只产生 3 个可达子集。

<Walkthrough title="子集构造四步演练：带 ε-边的 NFA 转完整 DFA" :steps="[
  '从 q0 沿空边能到 q1，不能到 q2。因此 E(q0)={q0,q1}，E(q1)={q1}，E(q2)={q2}。',
  '定初态：DFA 初态为 E(q0) = {q0, q1}。因不含原终态 q2，不是接受态。',
  '展开 {q0, q1}：读 0 → 仅 q0 走到 q0 → E(q0)={q0,q1}（自环）；读 1 → 仅 q1 走到 q2 → E(q2)={q2}（含 q2，为接受态）。',
  '展开 {q2} 与死状态 ∅：{q2} 读 0 → {q2}，读 1 → 无出边进入 ∅；∅ 对 0、1 全自环。共 3 个可达状态。'
]">
<div class="dia"><svg viewBox="0 0 560 218" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-reg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-">
    <rect x="16" y="8" width="528" height="32" rx="6" class="box"/>
    <text x="280" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">原 NFA 条件（常驻）：s=q0, F={q2}；边 (q0,ε,q1), (q0,0,q0), (q1,1,q2), (q2,0,q2)</text>
  </g>
  <g data-show="1-" data-hl="1">
    <rect x="16" y="72" width="144" height="44" rx="8" class="box"/>
    <text x="88" y="91" text-anchor="middle" font-size="12" font-weight="bold">E(q0) = {q0, q1}</text>
    <text x="88" y="107" text-anchor="middle" font-size="11">E(q1)={q1}, E(q2)={q2}</text>
  </g>
  <g data-show="2-" data-hl="2">
    <rect x="190" y="72" width="95" height="44" rx="8" class="node"/>
    <text x="237" y="99" text-anchor="middle" font-size="13" font-weight="bold">{q0, q1}</text>
    <line x1="164" y1="94" x2="188" y2="94" class="arrow" marker-end="url(#arr-reg)"/>
  </g>
  <g data-show="3-" data-hl="3">
    <path d="M 220 72 C 210 44, 265 44, 255 72" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="237" y="54" text-anchor="middle" font-size="11">0</text>
    <line x1="285" y1="94" x2="345" y2="94" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="315" y="86" text-anchor="middle" font-size="11">1</text>
    <rect x="348" y="72" width="76" height="44" rx="8" class="node hl"/>
    <rect x="352" y="76" width="68" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="386" y="99" text-anchor="middle" font-size="13" font-weight="bold">{q2}</text>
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
    <text x="280" y="195" text-anchor="middle" font-size="11.5">仅当某状态读某字符无出边时才补死状态 ∅，且 ∅ 对全部字符自环。</text>
  </g>
</svg></div>
</Walkthrough>

::: details 延伸 · 为什么 NFA 求补前要先确定化？
假设读完 `a` 有两条路径，一条停在接受态，一条停在非接受态。原机器接受 `a`。交换两类状态后，第二条路径仍能接受 `a`，这就没有得到补集。

先做子集构造，缺转移时补死状态，使每个输入都只有唯一的终点。再交换接受态和非接受态，每个串的答案才会翻转。
:::

## 3. 正则表达式、互转构造与闭包性质 {#正则表达式、gfa-删节点法与语义等价}

### 真题引入 · 正则表达式语义等价与最短区分串（Quiz 1 第 5、19 题）

> Answer the following two questions:
>
> 1. Does the string `ba` belong to the language denoted by the regular expression `(a*b*)*`?
> 2. Let $r = (a \cup bb)^*$ and $s = a^*(ba^*ba^*)^*$. Find the shortest string that distinguishes $L(r)$ from $L(s)$.

**先读懂正则表达式（Regular Expression, RE）的三种基本运算**：
- **连接（concatenation）** $r_1 r_2$（可写作 $r_1 \circ r_2$）：把 $r_1$ 的串与 $r_2$ 的串先后拼接，如 `ab` 只表示串 `ab`；
- **并（union）** $r_1 \cup r_2$：二选一，如 `a ∪ bb` 表示集合 `{"a", "bb"}`；
- **克林星号（Kleene star）** $r^*$：把 $r$ 重复拼接 **0 次或任意多次**（0 次得到空串 $e$），如 `a*` 表示 `{e, a, aa, aaa, ...}`。
- **运算优先级**：星号 $*$ 最高，其次连接 $\circ$，并 $\cup$ 最低（例如 `a ∪ bb` 是 `a` 或 `bb`，不是 `(a ∪ b)b`）。

用这三条规则逐题求解：
- **第 1 题，属于。** `(a*b*)*` 外层星号允许重复若干轮，每轮里 `a*` 和 `b*` 都可以取 0 次。第 1 轮取 0 个 `a` 和 1 个 `b` 得 `b`，第 2 轮取 1 个 `a` 和 0 个 `b` 得 `a`，拼起来就是 `ba`。
- **第 2 题，最短区分串是 `bab`（长度 3）。** $r = (a\cup bb)^*$ 要求每次出现 `b` 都必须成对相邻；$s = a^*(ba^*ba^*)^*$ 只要求 `b` 的总数为偶数，两个 `b` 中间可以夹任意个 `a`。长度 $\le 2$ 时，两者都只接受空串、`a`、`aa` 和 `bb`；长度为 3 时，`bab` 有 2 个不相邻的 `b`，只有 $s$ 接受。

### 3.1 Thompson 构造（RE → NFA，朋辈 3.2）

**Thompson 构造**把任意正则表达式按语法结构自底向上拼成等价 NFA：
- **基础构件**：空语言 $\emptyset$（1 个非接受态）、空串 $e$（1 个接受态）、单字符 $a$（初态经边 `a` 连到唯一接受态）。
- **复合规则**（给定已造好的 NFA $M_1, M_2$）：
  - **并 $L(M_1) \cup L(M_2)$**：新建初态 $s$，加两条空边 $(s, e, s_1)$、$(s, e, s_2)$，$F = F_1 \cup F_2$；
  - **连接 $L(M_1) \circ L(M_2)$**：把 $F_1$ 中每个状态加空边连到 $s_2$，新终态 $F = F_2$；
  - **星号 $L(M_1)^*$**：把 $F_1$ 中每个状态加空边回连 $s_1$，**并且必须新建初态 $s$（加入 $F$）再连 $(s, e, s_1)$**。
    - **为什么星号构造要新建初态？** 例如原机从 $s_1$ 读 `a` 自环、读 `b` 去唯一终态，语言是 $a^*b$。如果直接把 $s_1$ 改成终态，就会误接受 `a`，但 $(a^*b)^*$ 的每个非空串都必须以 `b` 结尾。

#### 第一次小测第 9 题 · 从正则表达式画 NFA

> Over $\Sigma = \{0, 1\}$, construct an NFA that accepts the language of the regular expression $(0(01)^*\cup 11)^*1$.

<div class="dia"><svg viewBox="0 0 340 194" style="max-width:380px" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="reg-q1-9-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1.2 L9,5 L0,8.8 z" fill="currentColor"/></marker></defs>
  <line x1="40" y1="82" x2="62.5" y2="82" stroke="currentColor" stroke-width="1.5" marker-end="url(#reg-q1-9-arr)"/>
  <circle cx="80" cy="82" r="16" class="node"/><text x="80" y="86.5" text-anchor="middle" font-size="13">q0</text>
  <circle cx="185" cy="82" r="16" class="node"/><text x="185" y="86.5" text-anchor="middle" font-size="13">q1</text>
  <circle cx="290" cy="82" r="16" class="node"/><text x="290" y="86.5" text-anchor="middle" font-size="13">q2</text>
  <circle cx="80" cy="166" r="16" class="node"/><text x="80" y="170.5" text-anchor="middle" font-size="13">q3</text>
  <circle cx="290" cy="166" r="16" class="node hl"/><circle cx="290" cy="166" r="12.4" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="290" y="170.5" text-anchor="middle" font-size="13">q4</text>
  <path d="M96,82 L167.5,82" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="132" y="75" text-anchor="middle" font-size="12">0</text>
  <path d="M177,68 Q132,44 88,68" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="132" y="52" text-anchor="middle" font-size="12">ε</text>
  <path d="M201,82 L272.5,82" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="237" y="75" text-anchor="middle" font-size="12">0</text>
  <path d="M80,98 L80,148.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="71" y="127" text-anchor="middle" font-size="12">1</text>
  <path d="M94,89 L274,159" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="185" y="116" text-anchor="middle" font-size="12">1</text>
  <path d="M66,157 Q34,124 66,91" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="40" y="127" text-anchor="middle" font-size="12">1</text>
  <path d="M282,68 Q237,40 193,68" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#reg-q1-9-arr)"/><text x="237" y="48" text-anchor="middle" font-size="12">1</text>
</svg></div>

- **按结构读图**：把 $q_0$ 当作外层星号 `(...)*` 的分块起点——上路 `q0 —0→ q1` 接环 `q1 —0→ q2 —1→ q1` 再沿 `ε` 回 $q_0$，对应块 `0(01)*`；下路 `q0 —1→ q3 —1→ q0` 对应块 `11`；最后斜边 `q0 —1→ q4` 读末尾的 `1` 进入唯一接受态 $q_4$。
- **三个短串核对**：`1` 直接走 `q0 → q4` 接受；`11` 走完 `q0 → q3 → q0` 还没到终态，拒绝；`0011` 拆成 `0(01)`（`q0 → q1 → q2 → q1 → q0`）接末尾 `1`（`q0 → q4`）接受。

### 3.2 GFA 状态消除法（NFA → RE，朋辈 3.3）

**什么是广义 NFA（GFA，Generalized NFA）？** 与普通 NFA 相比，GFA 每条有向边上的标签不再限于单个字符或空串 $e$，而是可以是**任意正则表达式**；沿着标有表达式 $r$ 的边走，相当于一次读完一个属于 $L(r)$ 的子串。

**怎样把 NFA 变成 GFA 并逐点消除得到正则表达式？** 先将原 NFA 规范化：新建唯一初态 $s_G$（无入边）连 $e$ 到原初态，新建唯一终态 $f_G$（无出边）由原所有接受态连 $e$ 指向它。然后逐个删除中间节点 $q$：对每对入点 $p$ 和出点 $r$，若存在边 $(p, a_1, q)$ 与 $(q, a_2, r)$，则把“绕道 $q$ 再到 $r$”的所有路径合并进直达边 $p \to r$：
$$R_{pr}^{\text{new}} = R_{pr} \cup a_1 (a_3)^* a_2 \quad (\text{其中 } a_3 \text{ 为 } q \text{ 的自环，无自环时直接并 } a_1 a_2).$$
（课本动态规划写法 $R(i,j,k) = R(i,j,k-1) \cup R(i,k,k-1)R(k,k,k-1)^*R(k,j,k-1)$ 表达的是同一条规则：$R(i,j,k)$ 表示从状态 $i$ 到状态 $j$、只允许经过编号 $\le k$ 的中间状态时的路径正则表达式。）

#### 第一次小测第 8 题 · 一步一步消掉三点 {#eliminate-example}

给定 4 状态 DFA，初态与唯一终态均为 $q_0$，转移表如下：

| 状态 | 读 `0` 去向 | 读 `1` 去向 |
| :---: | :---: | :---: |
| $q_0$（初/终态） | $q_1$ | $q_0$ |
| $q_1$ | $q_2$ | $q_3$ |
| $q_2$ | $q_1$ | $q_0$ |
| $q_3$ | $q_3$ | $q_2$ |

按 $q_3 \to q_2 \to q_1$ 的顺序逐点消除，求出从 $q_0$ 出发回到 $q_0$ 的全部路径正则表达式：

1. 删 $q_3$。$q_1$ 到 $q_2$ 可以直接读 `0`，也可以读 `1` 进入 $q_3$，绕零次或多次 `0`，再读 `1` 出来。并成 $B=0\cup10^*1$。
2. 删 $q_2$。从 $q_1$ 经 $B$ 到 $q_2$ 后，读 `0` 回 $q_1$ 形成自环 $B0$，读 `1` 则回 $q_0$，边标为 $B1$。
3. 删 $q_1$。从 $q_0$ 直接读 `1` 就回来，或先读 `0`，循环 $B0$ 任意次，再用 $B1$ 回来。完整串可以由零次或多次这样的回路组成，故答案是 $(1\cup0(B0)^*B1)^*$。

取 `001`，中间 $B$ 取 `0`，走一次长回路。取空串，外层星号取零次。漏掉外层星号会漏收空串和连续两次回路。

### 3.3 正则表达式语义对比（Quiz 1 经典题）

- **$(ab)^*a = a(ba)^*$**：都表示以 $a$ 开头结尾、$a, b$ 严格交替的串，**等价**；
- **$r = (b \cup ab)^*aa(b \cup ba)^*$ vs $s = (a \cup b)^*aa(a \cup b)^*$**：$r$ 恰含一次 `aa`（不含 `aaa`），$s$ 至少含一次 `aa`，最短区分串为 **`aaa`**（长 3）。

### 3.4 正则语言的完整闭包性质（朋辈 3.4） {#正则语言的封闭性与证明正则-非正则}

设 $A, B$ 为正则语言，则下列结果**全部保证是正则语言**：
- **基本与布尔运算**：$A \cup B$、$A \circ B$、$A^*$、补集 $\overline{A}$、逆序 $A^R$、交集 $A \cap B = \overline{\overline{A} \cup \overline{B}}$、差集 $A - B = A \cap \overline{B}$；
- **同态与逆同态（Homomorphism / Inverse Homomorphism）**：给定字符替换映射 $h: \Sigma \to \Gamma^*$（把每个字符替换成固定字符串再拼接，例如 $h(a)=\texttt{01},\ h(b)=\texttt{1}$ 时 $h(\texttt{ab})=\texttt{011}$），则正向像 $h(A) = \{h(w) : w \in A\}$ 与原像 $h^{-1}(A) = \{w : h(w) \in A\}$ **均是正则语言**。
- **非封闭边界**：**无限次并/交**（如 $\bigcup_{n\ge 0}\{a^n b^n\}$）和**取任意子集**均不保正则！

## 4. 正则泵引理与判定实战

### 真题引入 · 哪些语言能用有限自动机识别？（23–25 期末 & Quiz 1 第 16 题）

> Answer Questions 1–2 and prove Question 3:
>
> 1. Is $L_1 = \{w \in \{0, 1\}^* : w\text{ contains an equal number of occurrences of }01\text{ and }10\}$ a regular language?
> 2. If a language satisfies all conditions of the Regular Pumping Lemma (defined in Section 4.1 below), must it be regular?
> 3. **Proof (24–25 Final)**: Prove that $L_2 = \{uv : u, v \in a^+b^+,\ \lvert u\rvert = 3\lvert v\rvert\}$ is not regular.

先读懂题干符号：$a^+b^+$ 表示“至少 1 个 `a` 后面紧跟至少 1 个 `b`”，因此 $L_2$ 中的串由两段 $a^+b^+$ 拼接而成，且前段总长度 $\lvert u\rvert$ 恰好是后段总长度 $\lvert v\rvert$ 的 3 倍（例如 `aaab` 拼 `ab` 得 `aaabab`，$\lvert u\rvert=4$ 不满足；`aaaaab` 拼 `ab` 得 `aaaaabab`，$\lvert u\rvert=6 = 3\times 2$ 满足）。

**第 1 问，正则。** 每次从 `0` 切换到 `1` 后，要再次发生同样的切换，必须先从 `1` 回到 `0`。因此两种切换交替出现。只要记住首字符和当前字符，读到结尾时检查两者是否相同即可。空串单独接受。

第 2 问要判断“有限自动机绕环带来的必要条件”能否反过来充当充分条件，第 3 问要用该条件给出反证。先看这个条件（正则泵引理）是什么、从何而来。

### 4.1 正则泵引理（精确量词与逆否变形）

- **正向表述（量词铁序 $\exists p\ \forall w\ \exists xyz\ \forall i$）**：若 $L$ 正则，则存在只依赖语言 $L$ 的常数**泵长度 $p \ge 1$**（本质上可取为等价 DFA 的状态数），使得 $\forall w \in L\ (|w| \ge p)$，$\exists x,y,z$ 使 $w=xyz,\ |xy|\le p,\ |y|\ge 1$，满足 $\forall i \ge 0,\ xy^i z \in L$。
- **反证变形（做题直接套）**：若 $\forall p \ge 1$，你能构造一个 $w \in L\ (|w| \ge p)$，使得对**所有**合法切分 $w=xyz\ (|xy|\le p,\ |y|\ge 1)$，都**存在**某个 $i \ge 0$ 使 $xy^i z \notin L$，则 $L$ **非正则**！
- **鸽巢原理证明**：取 $p = |K|$（DFA 状态数）。读前 $p$ 个字符共经过 $p+1$ 个状态，必有某状态 $q_s$ 重复出现，两次访问之间的子串就是 $y$（满足 $|y|\ge 1$ 且 $|xy|\le p$）。

#### 第 2 问：能重复一段，就一定正则吗？

不一定。考虑 $L=\{c\,a^n b^n:n\ge0\}\cup a^*b^*\cup cc\,c^*a^*b^*$。它只在开头恰有一个 `c` 时要求两段等长。

- 取泵长度 $p=2$。开头有一个 `c` 时，重复或删去它都会解除等长限制。开头有两个以上时，取前两个 `c` 中的适当一段，避免删后恰剩一个。具体地，恰有两个时删两个，至少三个时删一个。
- 没有 `c` 时重复首字符即可。因此它满足泵引理。
- 但与正则语言 $ca^*b^*$ 取交只剩 $\{c\,a^n b^n\}$。若这仍正则，从读完 `c` 的状态开始就能用有限自动机识别等长的两段，矛盾。

#### 第 3 问：先用交集把结构压简单，再用泵引理反证

直接对 $L_2$ 选串时，每段里 `a` 和 `b` 的个数都在变化，讨论起来很繁琐。利用“正则语言对交集封闭”，先和正则语言 $R = a^+ b a^+ b$ 取交，把两段里的 `b` 都固定成恰好 1 个：

1. 令 $L' = L_2 \cap R = \{a^i b a^j b : i+1 = 3(j+1)\}$（切勿错交 $a^*b^*$，否则交集为空集推不出矛盾）；若 $L_2$ 正则，则 $L'$ 也必正则，因此只需证 $L'$ 非正则；
2. 反设 $L'$ 正则且泵长度为 $p$，选串 $w = a^{3p+2} b a^p b \in L'$（满足 $3p+2+1 = 3(p+1)$ 且 $\lvert w\rvert\ge p$）；
3. 由 $\lvert xy\rvert\le p$，前 $p$ 个字符全是 `a`，故 $y = a^k\ (k\ge 1)$；取 $i=2$ 得 $xy^2z = a^{3p+2+k} b a^p b$，左侧增加 $k\ge 1$ 而右侧不变，破坏 $i+1=3(j+1)$，矛盾！

#### 24–25 期末回忆第 2(b) 题 · 去掉分段格式后结论翻转

仍要求 $\lvert u\rvert=3\lvert v\rvert$，但 $u,v$ 可以是任意二进制字母表上的串。若能切分，总长必为 $4\lvert v\rvert$。反过来，任意长 $4t$ 的串都能取前 $3t$ 位作 $u$、末 $t$ 位作 $v$，包括 $t=0$。因此只需四个余数状态，初态和唯一终态都是 0，每读一个字符从 $r$ 走到 $(r+1)\bmod 4$。上一问限制了每段的字符顺序，无法任意选切点。

### 25–26 期末回忆 · 0 和 1 的个数互质吗？ {#coprime}

这道题要求判断满足 $\gcd(\#_0(w),\#_1(w))=1$ 的串组成的语言是否正则（其中 $\#_0(w), \#_1(w)$ 分别表示串 $w$ 中 `0` 和 `1` 的个数，$\gcd=1$ 表示两数最大公因数为 1，即互质）。上一题的模数固定，这里可能要区分任意大的素数。

取每个素数 $p$ 对应的前缀 $0^p$。任取两个不同素数 $p,q$，接同一个后缀 $1^p$。第一串的计数是 $(p,p)$，最大公因数为 $p>1$，第二串的计数是 $(q,p)$，最大公因数为 1。比如 `000111` 不合格，`00000111` 合格。两个前缀若到达同一状态，接同一后缀就不可能给出不同答案，说明任意两个不同素数对应的前缀 $0^p, 0^q$ 都属于不同的 Myhill–Nerode 等价类。素数有无穷多个，任何有限状态机都装不下无穷多个等价类，所以该语言非正则。

### 4.2 朋辈 3 大判定例题 + 课堂存在性陷阱

| 目标语言 | 结论 | 核心技巧 |
| :--- | :---: | :--- |
| **朋辈例 1**：$\{a^i b^j c^k : i + j \not\equiv k \pmod 3\}$ | **正则** | 把 $i,j,k$ 按模 3 余数 $(t_1, t_2, t_3)$ 分成有限种组合，写成有限个正则语言 $L_{1,t_1} L_{2,t_2} L_{3,t_3}$ 的并！ |
| **朋辈例 2**：二进制表示能被 3 整除的自然数 | **正则** | 余数自动机（读 0 乘 2、读 1 乘 2 加 1 均模 3；若禁前导 0 只需多设 1 个单独处理 `"0"` 的分支） |
| **朋辈例 3**：$\{w \in \{a,b\}^* : w \neq w^R\}$（非回文串） | **非正则** | 先用补集封闭性取补得回文串 $L' = \{w : w = w^R\}$，再选 $w = a^p b a^p$ 泵 $i=0$ 导出矛盾！ |
| **课堂陷阱 1**：$\{w \in \{0,1\}^* : \#_{01}(w) = \#_{10}(w)\}$ | **正则！** | `01` 与 `10` 必然交替出现，数量相等 $\iff$ 串长 $\le 1$ 或首末字符相同！ |
| **课堂陷阱 2**：$\{wvw^R : w \in \{a,b\}^+,\ v \in \{a,b\}^*\}$ | **正则！** | 存在性切分可退化为 $\lvert w\rvert =1$，等价于 $a(a\cup b)^*a \cup b(a\cup b)^*b$（首末字符相同）！ |
| **课堂陷阱 3**：$\{1^k y : y \in \{0,1\}^*,\ \#_1(y) \ge k,\ k\ge 1\}$ | **正则！** | 存在性 $k$ 可直接取 $k=1$，即 $1(0\cup 1)^*1(0\cup 1)^*$。 |

::: details 变式 · 把“至少有 k 个 1”改成“至多有 k 个 1”会怎样？
只考虑形如 $1^m0\,1^n$ 的串。前缀最多取 $m$ 个 `1`，剩下的 `1` 至少有 $n$ 个，所以存在合适的切法当且仅当 $m\ge n$。

若原语言正则，与 $1^+0\,1^*$ 取交后也应正则。取泵长度 $p$ 和串 $1^p0\,1^p$，删去开头非空的一段 `1` 就会变成 $m<n$，矛盾。这个变式因此不正则。
:::

::: tip 本章回听定位（2026-11-07 朋辈辅学 · 52:55）
- `01:03` 正则语言和 DFA · `04:52` DFA 最小化 · `12:58` NFA 和子集构造 · `19:43` 正则表达式与自动机互转 · `32:33` **正则性与泵引理**（另见 `2026-10-24` 前瞻 `09:21` 有限自动机）。
:::

<SectionPractice section="regular" />
