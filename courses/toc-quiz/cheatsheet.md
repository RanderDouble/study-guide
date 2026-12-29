# 考前一张纸速查表

::: info 使用方式
本页面向计算理论复习与小测冲刺：前半部分保留五大速查总表（快速锁定客观题），后半部分按 **主干逻辑 → 边界条件 → 标准实现** 三段式浓缩五大高频解题与证明方法。
:::

## 表 1：四大语言类封闭性总矩阵

> **一句话记住**：正则和递归**全封闭**；CFL 丢了**交与补**（但保留**交正则、同态、逆同态**）；R.E. 只丢了**补**（随之丢了差与对称差）。

| 运算 | 正则语言（RL） | 上下文无关（CFL） | 递归语言（REC） | 递归可枚举（R.E.） |
| :--- | :---: | :---: | :---: | :---: |
| 并 $L_1 \cup L_2$ | ✅ | ✅ | ✅ | ✅ |
| 连接 $L_1 L_2$ | ✅ | ✅ | ✅ | ✅ |
| 克林星号 $L^*$ | ✅ | ✅ | ✅ | ✅ |
| 逆序 $L^R$ | ✅ | ✅ | ✅ | ✅ |
| 同态 $h(L)$ / 逆同态 $h^{-1}(L)$ | ✅ / ✅ | ✅ / ✅ | ❌（仅 $h^{-1}$ 封闭） | ✅ / ✅ |
| **交 $L_1 \cap L_2$** | ✅ | **❌** | ✅ | ✅ |
| **补 $\overline{L}$** | ✅ | **❌** | ✅ | **❌** |
| **差 $L_1 - L_2$** | ✅ | **❌**（仅 $L - R$ 封闭） | ✅ | **❌** |
| **对称差 $L_1 \oplus L_2$** | ✅ | **❌** | ✅ | **❌** |
| **Right Quotient $L_1 / L_2$**（$L_2$ 为任意语言） | ✅（改 $F'$ 构造 DFA） | — | — | — |
| **前缀 $\text{Pref}(L)$ / 后缀 $\text{Suf}(L)$** | ✅ / ✅ | ✅ / ✅ | — | ✅ / ✅ |
| 与正则语言求交 $L \cap R$ / 减正则 $L - R$ | ✅ | ✅（注意 $R - L$ ❌） | ✅ | ✅ |
| 无穷并 $\bigcup_{i=1}^\infty L_i$ / 取任意子集 | **❌** | **❌** | **❌** | **❌** |

## 表 2：计算模型等价与不等价速查

> **一句话记住**：FA 和 TM 都不怕非确定性，**唯有 PDA 怕确定性**；多带/双向带/RAM/双栈 PDA 全等价于标准 TM，唯有**不能左移的 TM 退化回正则**。

| 模型对比 | 能力关系 | 关键原因（朋辈 + 课堂要点） |
| :--- | :---: | :--- |
| DFA vs 最小 DFA vs NFA vs RE vs 右线性文法 | **完全等价（RL）** | 子集构造（指数）、Thompson 构造（多项式）、GFA 删节点、Myhill–Nerode 最小化唯一；右线性文法 $A \to wB \mid w$ 等价 FA |
| **DPDA vs NPDA** | **DPDA $\subsetneq$ NPDA** | 偶回文 $\{ww^R\}$ 需非确定性猜中点 |
| NPDA vs CFG（含 CNF） | **完全等价（CFL）** | 2 态最左推导 / Simple PDA 三元组 $\langle q,A,r\rangle$ |
| 单带 DTM vs $k$-带 vs 双向带 vs 多头 vs 二维带 vs **RAM** | **完全等价（R.E. / REC）** | $2k$ 轨模拟代价 $O(t(\lvert x\rvert +t))$；RAM 用 $k+3$ 带模拟 |
| **双栈 PDA vs 标准 TM** | **完全等价** | 左栈存头左侧纸带、右栈存右侧纸带 |
| **单向（不可左移）TM vs DFA** | **完全等价（RL）** | 写下内容无法回头再读，退化为有限状态机 |
| DTM vs NTM | **完全等价** | 3-带 DTM 按 **BFS / 迭代加深**（非 DFS！）枚举分支：最短接受 $t$ 步时 3-带耗时 $O(t\cdot 2^t)$、空间仅 $O(t)$，1-带再模拟耗时 $O(t^2\cdot 2^t)$ |
| 无限制文法 vs TM 半判定 | **完全等价（R.E.）** | 2-带 NTM 模拟推导 / TM 转移严格反向构造文法（$bp\to aq,\ bpa\to baq,\ abp\to aqb$） |
| 3-带通用图灵机（UTM） | **通用模拟（程序与硬件分离）** | 刚入时：带 1 存 `"M""w"`、带 2/3 空；装载后：带 1 工作、带 2 只读 `"M"`、带 3 存当前状态 `"s"` |
| 原始递归（PR）vs $\mu$-递归 | **PR $\subsetneq$ $\mu$-递归 $\equiv$ 全可计算** | 仅有限次循环 vs 无界 $\mu$；对角线函数 / Ackermann 非 PR |
| 图灵可枚举与有序枚举 | 无序可枚举对应 R.E.，先按长度、同长按字典序严格递增枚举对应 REC | 无穷语言等到命中或超过目标串，有限语言直接查表 |

## 表 3：三大自动机 / 文法判定问题总表

| 问题 | DFA / 正则 | CFG / PDA | 图灵机 / 无限制文法 |
| :--- | :---: | :---: | :---: |
| 成员性 $w\in L$ | **REC** | **REC** | **R.E. 非 REC** |
| 空性 $L=\emptyset$ | **REC** | **REC** | **co-R.E. 非 R.E.** |
| 有限性 $\lvert L\rvert <\infty$ | **REC** | **REC** | **双非**（既非 R.E. 也非 co-R.E.） |
| 全集性 $L=\Sigma^*$ / 全停机 | **REC**（$\text{ALL}_{\text{DFA}}$） | **co-R.E. 非 R.E.**（$\text{ALL}_{\text{CFG}}$） | **双非**（$\text{ALL}_{\text{TM}}$ 全接受 / $\text{TOT}_{\text{TM}}$ 全停机） |
| 包含性（Containment） $L_1\subseteq L_2$ | **REC**（$L_1 \cap (\Sigma^* - L_2) = \emptyset$ 转 FA 判空） | **co-R.E. 非 R.E.** | **双非** |
| 等价性（Equivalence） $L_1=L_2$ | **REC** | **co-R.E. 非 R.E.** | **双非**（$\text{EQ}_{\text{TM}}$ 与 $\text{NEQ}_{\text{TM}}$ 均非 R.E.） |
| 交集空性 $L_1\cap L_2=\emptyset$ | **REC** | **co-R.E. 非 R.E.** | **co-R.E. 非 R.E.** |

## 表 4：高频语言归属速查（看到直接秒判） {#表-3-高频语言归属速查-看到直接秒判}

| 语言 | 准确分类 | 秒判理由 |
| :--- | :---: | :--- |
| $\{w \in \{0,1\}^* : \#_{01}(w) = \#_{10}(w)\}$、$\{wvw^R : w\in\{a,b\}^+\}$、$\{1^k y : \#_1(y)\ge k\}$、$\{u u^R v : u,v\in\{a,b\}^*\}$ | **RL** | 首末相同；$a(a\cup b)^*a \cup b(a\cup b)^*b$；$k=1$ 退化；$u=e$ 得 $\Sigma^*$ |
| $\{a^m b^n : m \not\equiv n \pmod{2024}\}$、$\{a^m b^n c^p : m \not\equiv n+p \pmod 2\}$、二进制模 3 余数 | **RL** | 有限余数并集 / 有限状态机 |
| $\{a^n b^n\}$、$\{ww^R\}$、$\{xcy : \lvert x\rvert\le\lvert y\rvert\le 3\lvert x\rvert\}$、$\{a b^m c^n a^{m+2n} c\}$、$\overline{\{a^n b^n c^n\}}$ | **CFL 非 RL** | 单栈配对（1 对 1~3 或 $m+2n$）/ 拆并集 |
| $\{u u^R v : u,v\in\{a,b\}^+\}$、$\{a^n b^n c^n\}$、$\{ww\}$、$\{a^{n^2}\}$、$\{a^p : p\text{ prime}\}$ | **非 RL（后四者亦非 CFL）** | $u u^R v$ 交 $(ab)^+(ba)^+$；后四者由强版泵引理 |
| $\{\langle D\rangle : \langle D\rangle\notin L(D)\}$、$\{\langle M_1,M_2\rangle : \text{FA},\ L(M_1)\subseteq L(M_2)\}$、空输入访超 100 格、$\exists w$ 于 1000 步停 | **REC** | TM 模拟 DFA / FA 判空 / 鸽巢有限格局 / 有限步枚举 |
| $H, H_1, H_e, \text{SOME}_{\text{TM}}, \{\langle M\rangle : \lvert L(M)\rvert > 2024\}, \{\langle M_1,M_2\rangle : \text{both halt on } ab\}$ | **R.E. 非 REC** | 单调有限见证且可枚举；$H \le_\tau L$ |
| $\overline{H}, \overline{H_1}, E_{\text{TM}}, \{\langle M\rangle : \lvert L(M)\rvert \le 2024\}, \text{ALL}_{\text{CFG}}, \text{EQ}_{\text{CFG}}$ | **co-R.E. 非 R.E.** | 补集 R.E. 但自身非 REC |
| $\text{TOT}_{\text{TM}}, \text{ALL}_{\text{TM}}, \text{EQ}_{\text{TM}}, \text{NEQ}_{\text{TM}}, \text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}, L_{2024}\ (\lvert L(M)\rvert=2024), R_{\text{TM}}, \text{CF}_{\text{TM}}, \text{REC}_{\text{TM}}$ | **双非（Not R.E. & Not co-R.E.）** | $\overline{H} \le_\tau L$ 且 $\overline{H} \le_\tau \overline{L}$ |

## 表 5：可数性与复杂性速查 {#表-4-可数性一句话速查}

- **可数无穷**：$\Sigma^*$、所有 DFA/CFG/TM、所有 RL/CFL/REC/R.E. 语言、所有 PR 与 $\mu$-递归函数。
- **不可数**：$2^{\Sigma^*}$（$|\Sigma|\ge 1$）、$\mathbb{R}$、所有数值函数 $\mathbb{N}\to\mathbb{N}$、所有非 RL/非 CFL/非 REC/非 R.E. 语言集合。
- **复杂性**：$P \subseteq NP \subseteq \text{REC}$（$NP$ 是**非确定性**多项式，绝不是非多项式！）；$A,B\in P\Rightarrow AB,\overline{A}\in P$；$A,B\in NP\Rightarrow AB\in NP$；NPC 代表：SAT / 3-SAT、2-Solutions-3SAT（$F\land(x\lor y\lor z)$）、$k$-Clique（固定 $k=4\in P$）、Vertex Cover、Independent Set。

---

## 高频方法：NFA 转完整 DFA 与 DFA 最小化

### 主干逻辑

```mermaid
flowchart TD
    S1["求每个状态的 ε-闭包 E(q)"] --> S2["定 DFA 初态 s' = E(s)"]
    S2 --> S3["从 s' 按 BFS 展开 δ'(Q, a) = ⋃ E(p)"]
    S3 --> S4["标记所有满足 Q ∩ F ≠ ∅ 的子集为接受态"]
    S4 --> S5["DFA 最小化：先删不可达状态"]
    S5 --> S6["从 {K - F, F} 出发按转移落组不断细分至不动"]
```

### 边界条件

- **某个状态自身没有 ε-出边时**：$\varepsilon$-闭包仍必须包含该状态本身（判据：$q \in E(q)$ 恒成立）。
- **每走一步字符边后漏取二次闭包**：先在集合 $Q$ 中找经字符 $a$ 到达的集合 $P$，必须再对 $P$ 统一取 $E(P)$，不能直接把 $P$ 当成目标子集（判据：$\delta'(Q, a) = \bigcup_{p \in P} E(p)$）。
- **某可达子集对某字符存在缺失转移**：只在确实出现缺失转移（目标子集为空）时，才需显式引入空集死状态 $\emptyset$ 并对其所有字符加自环，数总状态数时计入 $\emptyset$；若全部可达子集对所有字符转移均非空，则**无需**添加死状态（判据：仅当 $\exists Q, a$ 使 $\delta'(Q,a)=\emptyset$ 时引入，且 $\delta'(\emptyset, a) = \emptyset$）。
- **需要构造补语言 $\overline{L(M)}$**：绝不能直接在 NFA 上互换 $F$ 与 $K - F$；必须先转为完整 DFA（仅在存在缺失转移时补齐死状态 $\emptyset$），再反转接受态（判据：$F_{\text{comp}} = K_{\text{DFA}} - F_{\text{DFA}}$）。
- **最小化开始前存在从初态走不到的孤立状态**：不先删不可达态会把它们混进等价类导致多余状态，必须先做一次从初态出发的 BFS/DFS 清理。

### 标准实现

1. **子集构造（NFA → 完整 DFA）**：
   - 预计算原 NFA 每个状态 $q \in K$ 的 $\varepsilon$-闭包 $E(q)$。
   - 初始化队列与状态表，将 $s' = E(s)$ 标为 DFA 初态。
   - 不断出队子集 $Q$，对每个 $a \in \Sigma$ 计算 $\delta'(Q, a) = \bigcup\{E(p) : q \in Q,\ (q,a,p)\in\Delta\}$；仅当某步结果为空集时才引入死状态 $\emptyset$（并对所有 $a \in \Sigma$ 加自环），新子集入队。
   - 将所有满足 $Q \cap F \neq \emptyset$ 的可达子集标为接受态 $F'$。
2. **DFA 最小化（等价类细分法）**：
   - 从初态 $s$ 搜遍全部可达状态，删除不可达状态。
   - 置初始划分 $\Pi_0 = \{K - F,\ F\}$（若某块为空则省略）。
   - 反复检查当前各等价块：若块内状态 $p, q$ 对某输入 $a \in \Sigma$ 转移到的目标落在不同块中，则将它们拆分；直到某轮不再发生任何拆分。
   - 将最终每个等价块合并为单个状态，含原初态的块作新初态，原属 $F$ 的块作新接受态。

---

## 高频方法：正则与非正则语言证明

### 主干逻辑

```mermaid
flowchart TD
    R1["先检查语言能否退化为有限或存在性简并"] --> R2["若直观仅需有限记忆：构造 DFA / NFA / RE 或有限封闭合成"]
    R1 --> R3["若需无界计数或镜像对比：先用交 / 补封闭性压成单变量形式"]
    R3 --> R4["反设正则并引入泵长度 p ≥ 1"]
    R4 --> R5["构造 |w| ≥ p 的长串，对任意 |xy| ≤ p 且 |y| ≥ 1 取 i 导出矛盾"]
```

### 边界条件

- **存在性定义可能发生简并**：看到“存在某切分使 $wvw^R$（$|w|\ge 1$）”或“$1^k y$ 且 $y$ 至少含 $k$ 个 1（$k\ge 1$）”时，先试取最小非空情形 $|w|=1$ 或 $k=1$，很多看似非正则的语言其实退化为正则语言（如 $\#_{01}(w)=\#_{10}(w)$ 等价于**空串、单字符串或首末字符相同**）。
- **取交化简时误交出空集**：例如证 $\{uv : u,v\in a^+b^+,\ |u|=3|v|\}$ 非正则时，若与 $a^*b^*$ 取交会直接得 $\emptyset$；必须选保留原结构的简单正则掩码（如 $R = a^+ b a^+ b$）。
- **量词顺序写错或误用泵引理证正则**：泵引理量词铁序为 $\exists p\ \forall w\ \exists xyz\ \forall i$（$p$ 不依赖 $w$，切分 $xyz$ 不依赖 $i$）；且它只是**必要条件**，绝不能用来证明语言正则。
- **常用高级选串技巧（复习课件 Slide 48–49）**：$a^m b^n\ (m\neq n)$ 选 $w = a^p b^{p!+p}$（泵 $i = p!/k + 1$ 变相等）；素数长度选质数 $q\ge p$ 令 $w = a^q$（泵 $i = q + 1$ 得合数 $q(k+1)$）；平方长度选 $w = a^{p^2}$（泵 $i=2$ 落入 $(p^2, (p+1)^2)$）；$\{u u^R v : u, v \in \{a,b\}^+\}$ 先与 $(ab)^+(ba)^+$ 求交再选 $w = (ab)^p(ba)^{p+1}$。
- **Thompson 构造 $L(M)^*$ 时直接复用原初态**：若原初态有入边，中途绕回会误接受非法串，必须新建初态 $s$ 加入接受态再连空边至原初态。

### 标准实现

1. **证明正则（三选一）**：
   - 有限语言直接声明有限即正则；
   - 给出显式 DFA（如模 $k$ 余数表）、NFA 或正则表达式（需说明等价性）；
   - 将目标写成已知正则语言的有限次并、交、补、连接、星号、逆序、同态或逆同态。
2. **证明非正则（标准五步反证模板）**：
   - **化简（按需）**：反设 $L$ 正则；利用正则对交/补封闭，取 $L' = L \cap R$ 或 $L' = \overline{L}$ 使其仍正则。
   - **引出泵长度**：由正则泵引理，存在常数 $p \ge 1$ 满足泵引理全部条件。
   - **选定反例串**：构造依赖于 $p$ 的具体串 $w \in L'$ 且 $|w| \ge p$（通常令前缀全为长度 $\ge p$ 的同一字符段，把 $y$ 锁死在单段内）。
   - **覆盖全部合法切分**：对任意满足 $w = xyz,\ |xy|\le p,\ |y|\ge 1$ 的切分，指出 $y$ 的必含形态（如 $y = a^k,\ 1 \le k \le p$）。
   - **选 $i$ 导矛盾**：取 $i = 0$ 或 $i = 2$，证明 $xy^i z \notin L'$，与泵引理矛盾，故 $L'$ 进而 $L$ 非正则。

---

## 高频方法：上下文无关语言构造与反证

### 主干逻辑

```mermaid
flowchart TD
    C1["分析约束：单对配对 / 并集拆解 / 交正则？"] --> C2["证 CFL：拆成并集或交正则，再写 CFG 或空栈+终态 PDA"]
    C1 --> C3["若含三段同步、正向复制或素数长度：反设 CFL"]
    C3 --> C4["采用 CNF 强版泵引理（带 |vxy| ≤ p）选长串 w"]
    C4 --> C5["利用 |vxy| ≤ p 限制跨度，对所有合法 uvxyz 取 i=0 或 2 导矛盾"]
```

### 边界条件

- **本课 PDA 接受条件缺一不可**：Lewis & Papadimitriou 体系要求**同时**满足读完输入、停在终态 $F$ 且**栈为空**；若需识别前先压栈底标记 $Z$，结束前必须显式弹出 $Z$。
- **逻辑“或”与“且 / max”截然不同**：条件为 `or`（如 $i=j \text{ or } j=k$ 或 $a^nb^nc^n$ 的补集）拆成有限个 CFL 的并集仍是 CFL；条件为 `and` 或 $j=\max(i,k)$ 同时耦合三段则非 CFL。
- **误用课本弱版泵引理证 $\{ww\}$**：不带 $|vxy|\le p$ 上界时，可将 $v, y$ 取在前后两半对称位置使 $uv^ixy^iz$ 永不离开 $\{ww\}$；证明 $\{ww\}$、$\{a^nb^nc^n\}$、$\{a^ib^jc^id^j\}$ 必须使用基于 CNF 的强版条件 $|vxy|\le p$。
- **CFL 封闭性不对称**：$L \cap R$ 与 $L - R$（$R$ 正则）必为 CFL，但 $L_1 \cap L_2$、$\overline{L}$、$R - L$ 及“$L - R$ 的任意子集”均不保 CFL。
- **混淆“不同推导”与“歧义文法”**：同一解析树的相似推导不构成歧义；必须展示两棵不同形状的解析树（或两个不同最左推导）才叫歧义。

### 标准实现

1. **构造 CFG / PDA（四步法）**：
   - 先用“或拆并集、正则约束提出来做交正则”剥离外层干扰。
   - 加法型约束（如 $j = i + k$）拆段拼接（$S \to AB$）；镜像/嵌套约束由外向内对称生成（$A \to aAb$）；不等式约束先保底配额再加自由增广非终结符。
   - 写 PDA 时先明确栈底标记 $Z$、每个阶段入栈/弹栈含义，以及结束后清空栈进终态的转移。
   - 拿最小合法串（如空串或下界串）和典型非法串各跑一遍验证无漏收、无误收。
2. **证明非 CFL（强版泵引理五步模板）**：
   - 反设 $L$ 为 CFL，由 CNF 强版泵引理存在 $p \ge 1$。
   - 选取满足 $|w| \ge p$ 的对称长串（如 $a^p b^p c^p$ 或 $a^p b^p a^p b^p$）。
   - 对任意 $w = uvxyz$（$|vy|\ge 1,\ |vxy|\le p$），由 $|vxy|\le p$ 穷举 $vxy$ 最多跨过相邻两段字符的全部情形。
   - 对每种情形分别取 $i = 0$ 或 $i = 2$，指出 $uv^ixy^iz$ 破坏字符数量或位置约束，不在 $L$ 中。
   - 全部情形均导出矛盾，故 $L$ 非 CFL。

---

## 高频方法：组合图灵机设计（扫描 / Copy / Shift）

### 主干逻辑

```mermaid
flowchart TD
    T1["明确初始与停机格局（纸带格式、分隔符、读写头起止位置）"] --> T2["选定要记住的有限信息（用状态分支记当前字符或奇偶位）"]
    T2 --> T3["用基础子机与扫描机搭出单轮循环（擦记号 → 移到目标位写入 → 回原位恢复）"]
    T3 --> T4["检查退出分支与特殊边界（空串、全 0、左端标记 ▷）"]
    T4 --> T5["拿长度为 2 的样例逐格跑通，再补循环不变式"]
```

### 边界条件

- **复制时只用一次 $R_\sqcup$（把单轮写成 $M_\sqcup R_\sqcup M_a L_\sqcup M_a$）**：新写的副本紧贴原串末尾、没有分隔空格；原串处理完后下一次 `R` 会直接踩进刚写出的副本，对任意非空串都会**无限复制且永不停机**（仅空串停机）。复制必须保留分隔空格、用 $R_\sqcup^2 / L_\sqcup^2$；若要得到紧挨的 $ww$，须先跑完 $C$ 再对副本运行 $S_\leftarrow$。
- **23–24 期末第 1(f) 题变形（$M_\sqcup R_\sqcup M_\sqcup L_\sqcup M_a$）**：只向右找一次空格且写入空格，每轮不改写副本区，最终纸带内容不变、仅读写头停到右端空格。
- **右移 $S_\rightarrow$ 与左移 $S_\leftarrow$ 的搬运方向写反**：右移必须从最右字符往左搬（先搬左端会覆盖未读字符），左移必须从最左字符往右搬（先搬右端会覆盖未搬字符）。
- **左移 $S_\leftarrow$ 紧贴左端标记 $\triangleright$**：待左移串的左侧必须至少有一个可写空格 $\sqcup$，不可覆盖 $\triangleright$。
- **扫描机目标不存在或初始头位与课本不同**：调用 $R_{\overline{\sqcup}} / L_{\overline{\sqcup}}$ 前须确认目标方向确实存在非空字符，否则不停机；若题目给的初始头位在左空格（如 $\underline{\sqcup}w\sqcup$）而非右空格（$\sqcup w\underline{\sqcup}$），Copy 与 $S_\leftarrow$ 省去开头的 $L_\sqcup$。

### 标准实现

1. **常用模块速记表（所有基础子机与扫描机均从可写格出发）**：

| 模块 | 初始格局 → 停机格局 | 核心组合写法（`a` 为非空字符） |
| :--- | :--- | :--- |
| **基础子机** | $\sqcup\underline{a}b\sqcup \to$ 写 `c` / 擦 $\sqcup$ / 左移 / 右移 | $M_c$（简写 $c$）、$M_\sqcup$（简写 $\sqcup$）、$L$、$R$；重复 $k$ 次写上标如 $R^2$ |
| **四台扫描机** | 先沿方向移 1 格，再继续移动直到目标停机 | $R_\sqcup$（右找空格）、$L_\sqcup$（左找空格）、$R_{\overline{\sqcup}}$（右找非空）、$L_{\overline{\sqcup}}$（左找非空） |
| **复制机 $C$** | $\sqcup w\underline{\sqcup} \to \sqcup w\sqcup w\underline{\sqcup}$ | 先 $L_\sqcup$，再进入循环：先 $R$；遇 `a ≠ ⊔` 执行 $M_\sqcup\,R_\sqcup^2\,M_a\,L_\sqcup^2\,M_a$ 回 $R$；遇 $\sqcup$ 执行 $R_\sqcup$ 停机 |
| **右移机 $S_\rightarrow$** | $\sqcup w\underline{\sqcup} \to \sqcup\sqcup w\underline{\sqcup}$ | 循环：先 $L$；遇 `a ≠ ⊔` 执行 $R\,M_a\,L$ 回 $L$；遇 $\sqcup$ 执行 $R\,M_\sqcup\,R_\sqcup$ 停机 |
| **左移机 $S_\leftarrow$** | $\sqcup w\underline{\sqcup} \to w\underline{\sqcup}\sqcup$ | 先 $L_\sqcup$，再进入循环：先 $R$；遇 `a ≠ ⊔` 执行 $M_\sqcup\,L\,M_a\,R$ 回 $R$；遇 $\sqcup$ 执行 $L$ 停机 |

2. **组合机还原与作答要点**：
   - 顺序串联 $M_1 M_2$ 合并 $h_1$ 与 $s_2$；分支/循环由 $h_1$ 按当前字符直接借用目标子机入口的第一步转移（不改字、不移动）。
   - 数值计算题（如 24–25 期末 `8x` / `4x+1`）注意二进制 `0` 的规范表示，单独检查是否产生前导 `0`。

---

## 高频方法：不可判定性分类与映射归约

### 主干逻辑

```mermaid
flowchart TD
    U1["先查语法或有界资源限制（状态数 / 步数 / 空间）"] --> U2["是：直接用有限枚举或鸽巢原理判 REC"]
    U1 --> U3["否：查语义性质是否恒真（Σ*）或恒假（∅）"]
    U3 --> U4["是：平凡性质必为 REC"]
    U3 --> U5["否：由 Rice 定理确定 Not REC，再用 Rice–Shapiro 预判"]
    U5 --> U6["单调有限见证且见证族可枚举：交错模拟证 R.E. + H ≤ L 证非 REC"]
    U5 --> U7["不单调 / 无有限见证 / 不可枚举：直接构造 H̄ ≤ L 证 Not R.E."]
```

### 边界条件

- **混淆全停机 $\text{TOT}_{\text{TM}}$（变体 $A_3$）与全接受 $\text{ALL}_{\text{TM}}$**：前者要求 $M$ 对所有输入停机，后者要求 $L(M)=\Sigma^*$；仅在“停机即接受”半判定约定下重合，带拒绝态时必须区分（两者均为既非 R.E. 也非 co-R.E.）。
- **把单调有限支撑误当 Rice–Shapiro 充分条件**：断定语义索引集是 R.E. 必须**同时**满足“单调有限支撑”**且**“满足条件的有限见证语言族可有效枚举”（反例：$\{L : L\cap \overline{H}\neq\emptyset\}$ 单调有有限见证但见证族不可枚举，故非 R.E.）；违背任一必要条件即可直接排除 R.E.。
- **在变换函数 $\tau$ 中直接运行 $M(w)$ 或写不可判定的 `if M halts on w`**：$\tau$ 必须总停机，只能输出新机器 $M'$ 的代码文本；构造 $\overline{H}\le \text{TOT}_{\text{TM}}$（$A_3$）或 $\text{INF}_{\text{TM}}$ 时，必须改为有界步数检查（如 `if M halts on w in u steps`）。
- **归约方向写反**：记牢 $A \le B$ 表示“$A$ 不比 $B$ 难”，且 $A \le B \iff \overline{A} \le \overline{B}$；证明目标语言 $L$ 时，把**已知难题放左边**（$H \le L$ 证 $L \notin \text{REC}$，$\overline{H} \le L$ 证 $L \notin \text{R.E.}$）。
- **有界空间 / 有界步数陷阱**：空输入是否访问超 100 格（格局总数有限，鸽巢原理）和是否存在 $w$ 于 1000 步内停机（至多看前 1000 格）均是 **REC**；但“存在 $|w|\le 100$ 使 $M(w)$ 停机”步数无界，是 **R.E. 非 REC**。

### 标准实现

1. **证明 $L$ 是 R.E. 但非 REC（先明确编码合法性约定：非法编码默认拒绝；两段缺一不可）**：
   - **证 R.E.**：按 **长度递增、同长按字典序（长度优先字典序 / shortlex）** 枚举 $\Sigma^* = \{x_1, x_2, \dots\}$（保证每个有限串都能在有限步内被排到），构造半判定机执行交错模拟（第 $t$ 轮对前 $t$ 个串各模拟 $t$ 步），一旦凑齐有限个正例见证立刻停机接受。
   - **证非 REC（禁 Rice 时）**：以已知不可判定语言 $H$（非 REC）为起点，在题干给定的接受/停机语义约定下构造总可计算映射 $\tau(\langle M, w\rangle) = \langle M'\rangle$（典型构造：$M'$ 擦掉输入 $x$、写入 $w$ 并模拟 $M(w)$），说明 $\tau$ 只做有限文本构造必停机，并逐向验证 $\langle M, w\rangle \in H \iff \tau(\langle M, w\rangle) \in L$，由 $H$ 非 REC 得 $L$ 非 REC。
2. **证明 $L$ 是 Not R.E.（一步到位）**：
   - 以已知非 R.E. 语言 $\overline{H}$ 为起点，在题干语义约定下构造总可计算映射 $\tau(\langle M, w\rangle) = \langle M'\rangle$ 使 $\overline{H} \le L$（四大常用机芯：① 擦输入跑 $M(w)$ 区分 $\emptyset$ 与 $\Sigma^*$；② 按 $\lvert x\rvert$ 截断步数区分有限与无穷/全停机；③ 分输入域拼装（如素数基数、双无穷、$R_{\text{TM}}$ 拼 $0^n1^n$）；④ 固定陪衬双机法）。
   - 说明 $\tau$ 必停机，严格核对 $\langle M, w\rangle \in \overline{H} \iff \tau(\langle M, w\rangle) \in L$ 两个方向，由 $\overline{H}$ 非 R.E. 得 $L$ 非 R.E.。
