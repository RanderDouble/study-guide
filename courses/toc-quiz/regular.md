# 语言、有限自动机与正则表达式

## 1. 语言与字符串基础

- **符号集（字母表）** $\Sigma$：有限符号集合。
- **字符串（String）** $w$：$\Sigma$ 中符号的有限序列；长度为 0 的唯一串是**空串** $e$（也记作 $\varepsilon$）。
  - $\Sigma^*$：所有有限长串；$\Sigma^+$：所有非空串；$\Sigma^n$：长度为 $n$ 的串。
  - 串运算：连接 $w_1 w_2$（$w_1 \circ w_2$）、反转 $w^R$、重复 $w^k$、长度 $|w|$。
- **语言（Language）** $L \subseteq \Sigma^*$：
  - 空语言 $\emptyset$（0 个元素），含空串语言 $\{e\}$（1 个元素）。
  - 语言运算：并 $L_1 \cup L_2$、交 $L_1 \cap L_2$、差 $L_1 - L_2$、连接 $L_1 L_2 = \{w_1 w_2 : w_1 \in L_1, w_2 \in L_2\}$、克林星号 $L^* = \bigcup_{i=0}^\infty L^i$（含 $L^0 = \{e\}$）、正闭包 $L^+ = L L^*$。
- **数量直觉（伏笔）**：单个语言里的串数量至多**可数**（因为 $\Sigma^*$ 可数），但当 $|\Sigma|\ge 1$ 时，$\Sigma$ 上所有语言的集合 $2^{\Sigma^*}$ 是**不可数**的！（集合关系、等价类、偏序与可数性详见 [集合关系与可数性专题](./foundations)。）

## 2. 有限自动机（DFA、DFA 最小化、NFA 与子集构造） {#dfa、nfa-与余数自动机模型}

### 2.1 真题引入：模 3 余 1 自动机与 DFA 五元组（Quiz 1 第 2 题）

> 设计一台 3 状态 DFA（$q_0, q_1, q_2$），从高位到低位读取二进制串（允许前导 0，不含空串），识别“对应自然数模 3 余 1”的语言。下列哪项成立？
>
> - **A.** 初态本身也是接受态
> - **B.** 对任意固定输入符号，不会有两个不同状态转移到同一个状态
> - **C.** 从任意状态出发，读入 `00` 与 `11` 会回到不同的状态

#### 看图解题并认识 DFA 五元组与配置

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
- **吸收死状态例（朋辈 2.2 · 不含 `bbb`）**：状态 $q_0, q_1, q_2$ 记录末尾连续 `b` 的个数（0、1、2，均为接受态）；一旦连续读到第 3 个 `b` 就进入死状态 $q_3$（对 `a, b` 自环，非接受态）。（对应页底第 3、7 题与 [第一次小测原卷](./quiz1) 第 2、7、10 题。）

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

#### 真题引入 · $\varepsilon$-NFA 转完整 DFA（Quiz 1 第 12 题）

> 将下方 $\Sigma=\{0,1\}$ 上的 $\varepsilon$-NFA 通过子集构造法转为等价完整 DFA（无来源箭头指向初态 $q_0$，双圈为接受态 $q_2$）。求等价 DFA 的**初始状态**与**接受状态个数**。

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

用**子集构造法（Subset Construction）**把 NFA 转为完整 DFA——将 NFA 当前可能同时处于的一组状态合并为 DFA 的一个状态：
1. **计算 $\varepsilon$-闭包 $E(q)$**（从 $q$ 出发只走零条或多条 $\varepsilon$-边可达的状态集，必含 $q$ 自身）：
   - $E(q_0) = \{q_0, q_1, q_2\}$，$E(q_1) = E(q_2) = \{q_1, q_2\}$，$E(q_3) = \{q_3\}$。
2. **确定新初态**：$s' = E(q_0) = \{q_0, q_1, q_2\}$（含原终态 $q_2$，故为接受态 #1）。
3. **BFS 展开可达状态**：对每个子集 $Q$ 和字符 $a$，计算 $\delta'(Q, a) = \bigcup\{E(p) : \exists q\in Q,\ (q,a,p)\in\Delta\}$；仅当目标为空集时才新增死状态 $\emptyset$：
   - $\{q_0,q_1,q_2\}$：读 `0` $\to \{q_3\}$；读 `1` $\to E(\{q_3,q_0\}) = \{q_0,q_1,q_2,q_3\}$（接受态 #2）。
   - $\{q_3\}$：读 `0` $\to \{q_1,q_2\}$（接受态 #3）；读 `1` $\to \emptyset$（缺失转移，补死状态 $\emptyset$）。
   - $\{q_0,q_1,q_2,q_3\}$：读 `0` $\to \{q_1,q_2,q_3\}$（接受态 #4）；读 `1` $\to \{q_0,q_1,q_2,q_3\}$。
   - $\{q_1,q_2\}$、$\{q_1,q_2,q_3\}$ 与 $\emptyset$ 展开均不产生新状态。
4. **结论**：共 6 个可达状态，初态为 **$\{q_0,q_1,q_2\}$**，接受态共 **4 个**。（对应页底第 4、5、6 题、[第一次小测原卷](./quiz1) 第 3、4、9、11、12 题与 [专题刷题页 · 最小化与子集构造分步题](./practice#sg-regular)。）

<Walkthrough title="子集构造四步演练：带 ε-边的 NFA 转完整 DFA" :steps="[
  '先看上方常驻的原 NFA 条件，计算各状态 ε-闭包：E(q0)={q0,q1}，E(q1)={q1}，E(q2)={q2}。',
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

::: danger 高频陷阱：千万不能直接在 NFA 上反转接受态来求补集！
求补语言 $\overline{L(M)}$ 必须先转成**完整 DFA**（含死状态 $\emptyset$），再把 $F$ 换成 $K - F$。NFA 只要有一条路径接受就算接受，直接互换终态会导致同时有接受路径和非接受路径的串被两边同时接受！
:::

## 3. 正则表达式、互转构造与闭包性质 {#正则表达式、gfa-删节点法与语义等价}

### 真题引入 · 正则表达式语义等价与最短区分串（Quiz 1 第 5、19 题）

> 回答以下两题：
>
> 1. 字符串 `ba` 是否属于正则表达式 `(a*b*)*`？
> 2. 设 $r = (a \cup bb)^*$，$s = a^*(ba^*ba^*)^*$，求 $L(r)$ 与 $L(s)$ 之间的最短区分串。

**正则表达式（RE）** 用连接（先后拼接）、并 $\cup$（二选一）和克林星号 $*$（重复 0 次或任意多次，优先级 $* > \circ > \cup$）描述正则语言：
- 第 1 题：**属于**（`(a*b*)*` 外层星号允许第 1 轮只取 `b`、第 2 轮只取 `a`，实际等于 $(a\cup b)^*$）；
- 第 2 题：$r$ 要求 `b` 成对紧挨，$s$ 只要求 `b` 总数为偶数，长度 0、1、2 一致，长度 3 的 **`bab`** 属于 $s$ 不属于 $r$（对应页底第 2、8 题与 [第一次小测原卷](./quiz1) 第 5、6、8、13–15、19、20 题）。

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

### 真题引入 · 伪非正则辨析与“交正则 + 泵引理”反证（23–25 期末 & Quiz 1 第 16 题）

> 判断以下两问，并证明第 3 题：
>
> 1. 语言 $L_1 = \{w \in \{0,1\}^* : w\text{ 中子串 }01\text{ 与 }10\text{ 出现次数相等}\}$ 是否为正则语言？
> 2. 若一个语言满足正则泵引理的所有条件，它是否一定是正则语言？
> 3. **证明题（24–25 期末）**：证明 $L_2 = \{uv : u, v \in a^+b^+,\ \lvert u\rvert = 3\lvert v\rvert\}$ 不是正则语言。

**先解两道辨析小题，再拿第 3 题演示泵引理完整套路**：
- **第 1 问（是正则！）**：`0/1` 串里每次 `0→1` 之后必须先经 `1→0` 才能再出现 `01`，因此 `01` 与 `10` 必然交替出现，次数相等当且仅当它是**空串、单字符，或首尾字符相同**，直接用有限状态机就能识别！
- **第 2 问（不一定！）**：泵引理源于“有限状态机读超过状态数个字符必走回头路”，只是正则语言的**必要条件**而非充分条件，因此只能用来**反证非正则**（对应页底第 1 题与 [第一次小测原卷](./quiz1) 第 16、18 题）。
- **第 3 问（先交正则锁形态，再套泵引理）**：
  1. 取正则语言 $R = a^+ b a^+ b$（切勿错交 $a^*b^*$，否则交集为空集推不出矛盾），由正则对交封闭，只需证 $L' = L_2 \cap R = \{a^i b a^j b : i+1 = 3(j+1)\}$ 非正则；
  2. 反设 $L'$ 正则且泵长度为 $p$，选串 $w = a^{3p+2} b a^p b \in L'$（满足 $3p+2+1 = 3(p+1)$ 且 $\lvert w\rvert\ge p$）；
  3. 由 $\lvert xy\rvert\le p$，前 $p$ 个字符全是 `a`，故 $y = a^k\ (k\ge 1)$；取 $i=2$ 得 $xy^2z = a^{3p+2+k} b a^p b$，左侧增加 $k\ge 1$ 而右侧不变，破坏 $i+1=3(j+1)$，矛盾！（分步演练见 [专题刷题页 · 正则封闭性与泵引理分步题](./practice#sg-regular-var)。）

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

::: tip 本章回听定位（2026-11-07 朋辈辅学 · 52:55）
- `01:03` 正则语言和 DFA · `04:52` DFA 最小化 · `12:58` NFA 和子集构造 · `19:43` 正则表达式与自动机互转 · `32:33` **正则性与泵引理**（另见 `2026-10-24` 前瞻 `09:21` 有限自动机）。
:::

<SectionPractice section="regular" />
