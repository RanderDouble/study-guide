# 集合关系与可数性

::: info 本章核心清单
1. 准确判断二元关系的**自反、对称、非对称、反对称、传递**性质，并区分**等价关系**与**偏序/全序**。
2. 掌握**等价类**与集合**划分（Partition）**的一一对应，以及关系的**自反传递闭包**（后续推导 $\vdash^*$ 的数学地基）。
3. 熟练判断集合是**有限、可数无穷（Countably Infinite）还是不可数（Uncountable）**，看懂**对角线论证（Diagonalization）**的反转核心。
4. 辨析字符、空串 $e$（或 $\varepsilon$）、空语言 $\emptyset$ 与含空串语言 $\{e\}$ 之间的致命差异。
:::

## 二元关系的性质、等价关系与偏序

> **一句话记住**：对称与非对称**不互补**（可同真也可同假）；等价关系把集合切成互不相交的“簇”，偏序把集合排成有方向无环的“层级”。

为什么计算理论第一章先讲集合与关系？因为后面 DFA 的多步推导 $\vdash_M^*$、CFG 推导的 `precedes` 偏序与 `similarity` 等价关系、归约关系 $\le$，全部建立在二元关系（Binary Relation，集合 $A \times A$ 的子集）的定义之上。

设 $R \subseteq A \times A$ 是集合 $A$ 上的二元关系，五种核心性质对照如下（注意教材中常把**反对称 Antisymmetric**写作“若 $(a,b)\in R$ 且 $(b,a)\in R$ 则 $a=b$”，而**非对称 Asymmetric**要求只要 $(a,b)\in R$ 就绝不能有 $(b,a)\in R$，从而连自环 $(a,a)$ 都不允许）：

| 性质 | 形式化条件 | 图论直觉（顶点为 $A$，有向边为 $R$） | 易错边界 |
| :--- | :--- | :--- | :--- |
| **自反（Reflexive）** | $\forall a\in A,\ (a,a)\in R$ | **每个**顶点都有自环 | 哪怕少一个顶点没有自环就不自反 |
| **对称（Symmetric）** | $(a,b)\in R \implies (b,a)\in R$ | 只要有单向边就必须有反向边 | **不要求自反**；空关系 $\emptyset$ 自动对称 |
| **反对称（Antisymmetric）** | $(a,b)\in R \land (b,a)\in R \implies a=b$ | **不同顶点之间**不能有双向边（允许自环） | 恒等关系 $\{(a,a)\}$ 同时对称且反对称 |
| **非对称（Asymmetric）** | $(a,b)\in R \implies (b,a)\notin R$ | 既无双向边，也**无自环** | 空关系 $\emptyset$ 同时对称且非对称 |
| **传递（Transitive）** | $(a,b)\in R \land (b,c)\in R \implies (a,c)\in R$ | 两步能走到就必有一条直达边 | 若不存在可衔接的两条边，则空真满足 |

将上述性质组合，得到两个贯穿全书的结构：
1. **等价关系（Equivalence Relation）** = **自反 + 对称 + 传递**。每个元素 $a$ 的**等价类** $[a] = \{b \in A : (a,b)\in R\}$ 把整个集合 $A$ 切成互不相交且并集为 $A$ 的若干块，即一个**划分（Partition）**。
2. **偏序（Partial Order）** = **自反 + 反对称 + 传递**（注：课堂口语有时把允许自环的 antisymmetric 称为“非对称”，做题时紧扣“不同元素间无双向边、允许自环”）。例如实数上的 $\le$、集合包含 $\subseteq$、正整数整除关系，以及第 3 章推导的 `precedes` 关系与第 5 章的归约 $\le$（严格说是预序，模等价后为偏序）。若任意两个元素都可比较，则称为**全序（Total Order）**。

::: danger 高频陷阱：空关系与恒等关系
- **“对称与非对称互为否定”？错！** 设 $A=\{1,2\}$，关系 $R=\{(1,2),(2,1),(1,1)\}$ 既对称也不非对称；关系 $R=\{(1,2),(2,1),(1,3)\}$ 既不对称也不反对称；空关系 $R=\emptyset$ 既对称又非对称又反对称又传递（只要 $A\neq\emptyset$ 它就不自反）。
- **极大元（Maximal）不等于最大元（Greatest）**：在偏序中，没有任何元素严格大于它就是极大元（可以有多个，彼此不可比）；只有当它大于等于**所有**元素时才是最大元。
:::

## 闭包（Closure）与字符串、语言的基本边界

> **一句话记住**：$\emptyset$（零个串）和 $\{e\}$（含一个空串）完全不同；哪怕字母表 $\Sigma=\emptyset$，上面依然存在非空语言 $\{e\}$！

为了把“一步转移 $\vdash_M$”扩展成“零步或多步转移 $\vdash_M^*$”，我们需要**闭包（Closure）**的概念：包含原关系 $R$ 且满足某性质（如自反、对称、传递）的**最小**关系。
- **自反传递闭包（Reflexive Transitive Closure）** $R^*$：加入所有 $(a,a)$ 并补齐所有有限步可达对 $(a,c)$。例如 NFA 里的 $\varepsilon$-闭包 $E(q)$ 本质上就是沿 $\varepsilon$-转移的自反传递闭包。
- **自反对称传递闭包**：把偏序变成等价关系的标准手段（第 3 章中 `similarity` 正是 `precedes` 的自反对称传递闭包）。

再看形式语言（Formal Language）中最常考的符号边界：
- **字母表（Alphabet）** $\Sigma$：有限符号集合（允许 $\Sigma=\emptyset$）。
- **字符串（String）**：$\Sigma$ 中符号的有限序列。长度为 $0$ 的唯一字符串叫**空串（Empty String）**，课本记作 $e$（很多题目也记作 $\varepsilon$）。
- **$\Sigma^*$**：$\Sigma$ 上所有有限长度字符串构成的集合。注意：当 $\Sigma = \emptyset$ 时，$\Sigma^* = \{e\}$，所以存在非空语言 $L = \{e\} \subseteq \Sigma^*$！（这是 2023–2024 期末判断题原题！）
- **语言（Language）**：$\Sigma^*$ 的任意子集 $L \subseteq \Sigma^*$。
- **Kleene Star（克林星号）** $L^* = \bigcup_{i=0}^\infty L^i$，其中 $L^0 = \{e\}$。特别地，**$\emptyset^* = \{e\}$**，而不是 $\emptyset$！

| 表达式 | 结果 | 常见误判 |
| :--- | :--- | :--- |
| $L \cdot \emptyset$ | $\emptyset$ | 误以为等于 $L$（连接空集得空集，像乘以 $0$） |
| $L \cdot \{e\}$ | $L$ | 把 $\{e\}$ 和 $\emptyset$ 混为一谈（$\{e\}$ 才是连接单位元，像乘以 $1$） |
| $\emptyset^*$ | $\{e\}$ | 误以为 $\emptyset^* = \emptyset$（$i=0$ 贡献了 $\{e\}$） |
| $\{e\}^*$ | $\{e\}$ | 重复拼接空串仍只有空串 |
| $\Sigma=\emptyset$ 时的语言个数 | $2$ 个（$\emptyset$ 与 $\{e\}$） | 误以为 $\Sigma=\emptyset$ 时不存在非空语言 |

## 可数无穷、不可数无穷与对角线方法

> **一句话记住**：凡是能用**有限长度字符串**唯一编码的对象集合都是**可数**的；凡是等价于**无限 0/1 序列**或**无穷集幂集**的集合都是**不可数**的。

为什么“可数性”在计算理论里如此核心？因为整门课最震撼的结论——**“绝大多数语言根本不可能被任何图灵机识别”**——靠的正是对比两个无穷的大小：图灵机（程序）的数量是**可数无穷**，而语言（问题）的数量是**不可数无穷**！

1. **等势（Equinumerous）**：两个集合之间存在**双射（Bijection，既单射又满射）**，则基数相等。
2. **可数（Countable）**：有限集，或者与自然数集 $\mathbb{N}=\{0,1,2,\dots\}$ 等势（可数无穷，能按第 1、第 2、第 3……排成一列）。
   - **重要判定工具**：可数集的子集仍可数；有限个（乃至可数个）可数集的并仍可数；$\mathbb{N}\times\mathbb{N}$、有理数 $\mathbb{Q}$、任意有限字母表 $\Sigma$ 上的 $\Sigma^*$（按长度递增、同长按字典序排列）均**可数**。
   - **核心推论**：任何能写成有限长文本的对象集合（所有 DFA、所有正则表达式、所有 CFG、所有图灵机、所有递归语言、所有 R.E. 语言、所有原始递归函数、所有 $\mu$-递归函数）全部是**可数无穷**！
3. **不可数（Uncountable）**：无法与 $\mathbb{N}$ 建立双射（严格大于 $|\mathbb{N}|$）。
   - **康托尔定理（Cantor's Theorem）**：对任意集合 $A$，$|A| < |2^A|$（幂集基数严格大于原集合）。
   - **经典不可数集**：实数集 $\mathbb{R}$、区间 $[0,1]$、自然数幂集 $2^{\mathbb{N}}$、所有无限 0/1 序列 $\{0,1\}^\omega$、所有数值函数 $\mathbb{N}\to\mathbb{N}$、字母表非空（$|\Sigma|\ge 1$）时的**所有语言集合** $2^{\Sigma^*}$！

::: tip 必考真题模型：对角线构造（Diagonalization）
给出一列函数 $f_0, f_1, f_2, \dots : \mathbb{N}\to\mathbb{N}$，如何构造一个与每一个 $f_n$ 都不同的函数 $g$？
- **正确做法（对角线反转）**：令 $g(n) = f_n(n) + 1$。对任意 $k$，$g(k) = f_k(k) + 1 \neq f_k(k)$，故 $g \neq f_k$（Quiz 1 第 17 题原题）。
- **错误干扰项**：$g(n) = f_0(n)+1$ 只保证与 $f_0$ 不同；$g(n) = \max_{0\le i\le n} f_i(n)$ 可能在所有位置恰好等于某条最大的 $f_k$（例如 $f_0$ 恒大于其他函数时 $g=f_0$）。
- **前缀封闭语言集合为何不可数（Quiz 1 第 1 题）**：若 $L \subseteq \{0,1\}^*$ 对每个长度 $n\ge 0$ 恰含一个串且前缀封闭，那么 $L$ 其实就是一条无限长的 0/1 路径（从 $e$ 开始每步追加一个 `0` 或 `1`），与 $\{0,1\}^\omega$（即 $2^{\mathbb{N}}$）一一对应，因此**不可数**！
:::

<div class="dia"><svg viewBox="0 0 680 176" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-fd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="12" y="58" width="166" height="60" rx="10" class="node hl"/>
  <text x="95" y="84" text-anchor="middle" font-size="12.5" font-weight="bold">判断集合 S 可数性</text>
  <text x="95" y="103" text-anchor="middle" font-size="11">能否有限串唯一编码？</text>
  <path d="M178,74 C210,74 210,42 242,42" class="arrow" marker-end="url(#arr-fd)"/>
  <text x="208" y="42" text-anchor="middle" font-size="11" class="atxt">能</text>
  <path d="M178,102 C210,102 210,132 242,132" class="arrow" marker-end="url(#arr-fd)"/>
  <text x="208" y="138" text-anchor="middle" font-size="11" class="wtxt">否</text>
  <rect x="244" y="14" width="422" height="58" rx="8" class="node"/>
  <text x="260" y="38" font-size="12.5" font-weight="bold">可数（Countable）</text>
  <text x="260" y="58" font-size="11" class="small">Σ* · DFA / CFG / TM · RL / CFL / REC / R.E. 语言 · 原始递归与 μ-递归函数</text>
  <rect x="244" y="96" width="422" height="66" rx="8" class="node wn"/>
  <text x="260" y="120" font-size="12.5" font-weight="bold">不可数（Uncountable）— 等价于无限序列或无穷集幂集</text>
  <text x="260" y="140" font-size="11">2^(Σ*) (|Σ|≥1) · 所有数值函数 ℕ→ℕ · 实数 ℝ · 前缀封闭单链语言族</text>
  <text x="260" y="155" font-size="10.5" class="small">以及“不可数减去可数”：所有非正则 / 非 CFL / 非 REC / 非 R.E. 语言集合</text>
</svg></div>

::: danger 高频陷阱：$|\Sigma|=1$ 时的语言集合也是不可数的！
很多同学误以为“只有 $|\Sigma|\ge 2$ 时所有语言才不可数”。其实只要 $|\Sigma|\ge 1$（例如 $\Sigma=\{a\}$），$\Sigma^* = \{e, a, aa, aaa, \dots\}$ 就已经是**可数无穷集**，于是其幂集 $2^{\Sigma^*}$ 与 $2^{\mathbb{N}}$ 等势，依然是**不可数**的！只有当 $\Sigma=\emptyset$ 时，$\Sigma^*=\{e\}$ 是有限集，语言集合才只有 2 个元素（有限）。
:::

<SectionPractice section="foundations" />
