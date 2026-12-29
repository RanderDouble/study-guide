# 集合关系与可数性（Foundations: Sets, Relations & Countability）

## 二元关系的性质、等价关系与偏序（Binary Relations）

### 真题引入 · 空关系满足哪几条性质？（9/20 课堂）

> Let $A = \{1, 2\}$, and let $R = \emptyset$ be the empty relation on $A$. Which of the following properties does $R$ satisfy? (Select all that apply.)
>
> - **A.** Reflexive（自反）
> - **B.** Symmetric（对称）
> - **C.** Antisymmetric（反对称）
> - **D.** Asymmetric（非对称）
> - **E.** Transitive（传递）

#### 基本记号与二元关系（Binary Relation）

先明确集合与逻辑的常用记号：
- **属于与不属于**：$x \in A$ 表示元素 $x$ 属于集合（set）$A$；$x \notin A$ 表示 $x$ 不属于 $A$。
- **子集（subset）**：$X \subseteq Y$ 表示 $X$ 中的每个元素都在 $Y$ 中。
- **笛卡尔积（Cartesian product）** $A \times A$：从 $A$ 中依次选两个元素（允许重复）组成**有序对（ordered pair）** $(a, b)$，全部有序对构成 $A \times A$。对 $A = \{1, 2\}$，有
  $$A \times A = \{(1, 1),\ (1, 2),\ (2, 1),\ (2, 2)\}.$$
- **二元关系（binary relation）** $R$：从 $A \times A$ 中选出的一个子集（$R \subseteq A \times A$）。**空关系（empty relation）** $R = \emptyset$ 表示一个有序对也没有选出来。
- **常用逻辑记号**：$\forall a \in A$ 读作“对集合 $A$ 中的任意元素 $a$”；$\land$ 读作“并且（and）”；$P \implies Q$ 读作“如果 $P$ 成立，那么 $Q$ 成立”（蕴含，implication）。

画关系图时，把 $A$ 的每个元素画成一个**顶点（vertex）**；只要 $(a, b) \in R$，就画一条从 $a$ 指向 $b$ 的**有向边（directed edge）**；当 $(a, a) \in R$ 时，这条指向自身的边称为**自环（self-loop）**。下图左侧给出 $A=\{1,2,3\}$ 上的一个示例关系，右侧给出本题的空关系：

<div class="dia"><svg viewBox="0 0 560 126" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-rel" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="326" height="110" rx="8" class="box"/>
  <text x="171" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">示例图：R = {(1,1), (1,2), (2,1), (2,3)}</text>
  <circle cx="62" cy="76" r="16" class="node"/><text x="62" y="80" text-anchor="middle" font-size="12" font-weight="bold">1</text>
  <path d="M 52 62 C 42 36, 82 36, 72 62" fill="none" class="arrow" marker-end="url(#arr-rel)"/>
  <text x="62" y="38" text-anchor="middle" font-size="9.5" class="atxt">自环</text>
  <path d="M 78 69 Q 124 54, 168 69" fill="none" class="arrow" marker-end="url(#arr-rel)"/>
  <path d="M 168 83 Q 124 98, 78 83" fill="none" class="arrow" marker-end="url(#arr-rel)"/>
  <text x="123" y="109" text-anchor="middle" font-size="9.5" class="atxt">双向边</text>
  <circle cx="184" cy="76" r="16" class="node"/><text x="184" y="80" text-anchor="middle" font-size="12" font-weight="bold">2</text>
  <line x1="200" y1="76" x2="270" y2="76" class="arrow" marker-end="url(#arr-rel)"/>
  <text x="235" y="68" text-anchor="middle" font-size="9.5" class="atxt">单向边</text>
  <circle cx="288" cy="76" r="16" class="node"/><text x="288" y="80" text-anchor="middle" font-size="12" font-weight="bold">3</text>
  <rect x="348" y="8" width="204" height="110" rx="8" class="box"/>
  <text x="450" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">本题：A = {1,2}, R = ∅</text>
  <circle cx="406" cy="76" r="16" class="node hl"/><text x="406" y="80" text-anchor="middle" font-size="12" font-weight="bold">1</text>
  <circle cx="494" cy="76" r="16" class="node hl"/><text x="494" y="80" text-anchor="middle" font-size="12" font-weight="bold">2</text>
  <text x="450" y="109" text-anchor="middle" font-size="9.5" class="atxt">两个顶点，一条边也没有</text>
</svg></div>

#### 二元关系的五种性质

下表中所有变量 $a, b, c$ 均取自集合 $A$：

| 性质 | 形式化条件 | 关系图特征 | 常见边界 |
| :--- | :--- | :--- | :--- |
| **自反（Reflexive）** | $\forall a\in A,\ (a,a)\in R$ | **每个**顶点都有自环 | 只要有一个顶点缺少自环，就不自反 |
| **对称（Symmetric）** | $\forall a,b\in A,\ (a,b)\in R \implies (b,a)\in R$ | 每条边都必须有对应的反向边 | 不要求自反；空关系 $\emptyset$ 满足对称 |
| **反对称（Antisymmetric）** | $\forall a,b\in A,\ (a,b)\in R \land (b,a)\in R \implies a=b$ | 任意两个**不同**顶点之间不能同时有双向边（允许自环） | 恒等关系 $I_A = \{(a,a) : a \in A\}$ 同时满足对称与反对称 |
| **非对称（Asymmetric）** | $\forall a,b\in A,\ (a,b)\in R \implies (b,a)\notin R$ | 既无双向边，也无任何自环 | 空关系 $\emptyset$ 同时满足对称与非对称 |
| **传递（Transitive）** | $\forall a,b,c\in A,\ (a,b)\in R \land (b,c)\in R \implies (a,c)\in R$ | 存在 $a\to b$ 且 $b\to c$ 时必有直达边 $a\to c$ | 若不存在可衔接的两条边，此时传递性因空真而成立 |

回到本题（$A = \{1, 2\},\ R = \emptyset$），逐项核对：
- **A（自反）不成立**：自反要求对所有 $a \in A$ 都有 $(a, a) \in R$，但 $(1, 1) \notin R$。
- **B、C、D、E 四条都成立**：这四条都是“如果前提 $P$ 成立，那么结论 $Q$ 成立”的蕴含式（implication）。要推翻一条蕴含式，必须找到一个反例同时使**前提为真且结论为假**。空关系没有任何有序对，四条蕴含式的前提永远无法成立，因此不存在反例。逻辑上，这种因前提永不成立而自动为真的情形称为**空真（vacuous truth）**。

**答案**：选 **B、C、D、E**。

#### 等价关系（Equivalence Relation）与偏序（Partial Order）

1. **等价关系（equivalence relation）** = **自反 + 对称 + 传递**。
   - 对每个元素 $a \in A$，其**等价类（equivalence class）** 定义为 $[a] = \{b \in A : (a, b) \in R\}$。
   - 例如在 $A = \{1, 2, 3\}$ 上定义“两数同奇偶”关系 $R = \{(1,1),(2,2),(3,3),(1,3),(3,1)\}$：算得 $[1] = [3] = \{1, 3\}$、$[2] = \{2\}$。可以看到不同元素可以拥有同一个等价类。
   - 任意两个等价类要么完全相同，要么互不相交；**所有互不相同的等价类合在一起**，构成集合 $A$ 的一个**划分（partition）**（各块非空、两两不相交且并集等于 $A$）。
2. **偏序（partial order）** = **自反 + 反对称 + 传递**，例如集合包含关系 $\subseteq$。
   - 若两个元素 $a, b \in A$ 满足 $(a, b) \in R$ 或 $(b, a) \in R$，称它们**可比较（comparable）**。若 $A$ 中任意两个元素都可比较，该偏序称为**全序（total order）**。

::: details 辨析 · 恒等关系、对称/非对称、极大元与最大元
- **恒等关系（identity relation）** $I_A = \{(a, a) : a \in A\}$（对 $A=\{1,2\}$ 即 $\{(1,1),(2,2)\}$）：每个顶点恰有一个自环且没有其他边，既对称又反对称；当 $A$ 非空时，因为含有自环，不满足非对称。
- **对称与非对称互不为否定**：空关系同时满足两者；在 $\{1,2,3\}$ 上取 $R = \{(1,2),(2,1),(1,3)\}$，因缺少 $(3,1)$ 不对称，因含有 $(1,2)$ 与 $(2,1)$ 也不满足非对称。
- **极大元（maximal element）与最大元（greatest element）**：设偏序记作 $\preceq$，称 $y$ 严格大于 $x$（$x \prec y$）指 $x \preceq y$ 且 $x \neq y$。元素 $m$ 是**极大元**，指不存在元素 $y$ 满足 $m \prec y$；元素 $g$ 是**最大元**，指对所有元素 $x$ 都有 $x \preceq g$。例如在 $\{\{1\}, \{2\}\}$ 上按包含关系 $\subseteq$ 比较（严格大于即真包含 $\subsetneq$）：$\{1\}$ 和 $\{2\}$ 都没有真包含它们的集合，所以两者都是极大元；但 $\{1\} \not\subseteq \{2\}$ 且 $\{2\} \not\subseteq \{1\}$，因此没有最大元。
:::

### 关系的闭包（Closure of a Relation）

> Let $A = \{1, 2, 3\}$ and $R = \{(1, 2), (2, 3)\}$. Find the reflexive transitive closure $R^*$ of $R$. Then consider $R' = \{(1, 2), (3, 2)\}$ on $A$, and find the smallest equivalence relation containing $R'$.

给定集合 $A$ 上的关系 $R$，包含 $R$ 且满足某条性质的**最小**关系称为 $R$ 关于该性质的**闭包（closure）**。先画 $R = \{(1, 2), (2, 3)\}$ 与 $R' = \{(1, 2), (3, 2)\}$ 的关系图：

<div class="dia"><svg viewBox="0 0 560 108" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-clo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="264" height="92" rx="8" class="box"/>
  <text x="140" y="26" text-anchor="middle" font-size="11" font-weight="bold">链状关系 R = {(1,2), (2,3)}</text>
  <circle cx="52" cy="64" r="15" class="node"/><text x="52" y="68" text-anchor="middle" font-size="12" font-weight="bold">1</text>
  <line x1="67" y1="64" x2="123" y2="64" class="arrow" marker-end="url(#arr-clo)"/>
  <circle cx="140" cy="64" r="15" class="node"/><text x="140" y="68" text-anchor="middle" font-size="12" font-weight="bold">2</text>
  <line x1="155" y1="64" x2="211" y2="64" class="arrow" marker-end="url(#arr-clo)"/>
  <circle cx="228" cy="64" r="15" class="node"/><text x="228" y="68" text-anchor="middle" font-size="12" font-weight="bold">3</text>
  <rect x="288" y="8" width="264" height="92" rx="8" class="box"/>
  <text x="420" y="26" text-anchor="middle" font-size="11" font-weight="bold">分叉关系 R' = {(1,2), (3,2)}</text>
  <circle cx="332" cy="64" r="15" class="node"/><text x="332" y="68" text-anchor="middle" font-size="12" font-weight="bold">1</text>
  <line x1="347" y1="64" x2="403" y2="64" class="arrow" marker-end="url(#arr-clo)"/>
  <circle cx="420" cy="64" r="15" class="node hl"/><text x="420" y="68" text-anchor="middle" font-size="12" font-weight="bold">2</text>
  <line x1="493" y1="64" x2="437" y2="64" class="arrow" marker-end="url(#arr-clo)"/>
  <circle cx="508" cy="64" r="15" class="node"/><text x="508" y="68" text-anchor="middle" font-size="12" font-weight="bold">3</text>
</svg></div>

1. **自反传递闭包（reflexive transitive closure）$R^*$**：由所有“从起点经过 $0$ 步或多步沿着 $R$ 的边能到达终点”的有序对组成。
   - 对左图 $R$：$0$ 步可达给出自环 $(1,1),(2,2),(3,3)$；$1$ 步可达给出原边 $(1,2),(2,3)$；$2$ 步可达给出 $(1,3)$。因此
     $$R^* = \{(1,1),(2,2),(3,3),(1,2),(2,3),(1,3)\}.$$
2. **自反对称传递闭包（等价闭包 / equivalence closure）$(R' \cup (R')^{-1})^*$**：
   - 先定义**逆关系（inverse relation）** $(R')^{-1} = \{(b, a) : (a, b) \in R'\}$（把每条边反向）。
   - **正确顺序：必须先补齐反向边得到 $R' \cup (R')^{-1}$，再求自反传递闭包**。对右图 $R' = \{(1,2),(3,2)\}$，先补反向边得 $\{(1,2),(2,1),(3,2),(2,3)\}$，此时 $1 \to 2 \to 3$ 与 $3 \to 2 \to 1$ 连通，再取自反传递闭包得到全关系 $A \times A$（包含 $(1,3)$ 与 $(3,1)$）。
   - **为什么不能先求 $(R')^*$ 再补一次反向边？** 对 $R' = \{(1,2),(3,2)\}$，先求 $(R')^*$ 只补了三个自环（因为原本没有可衔接的两步路径）；随后仅补一次反向边，会得到 $(1,2)$ 与 $(2,3)$，却**缺少 $(1,3)$**，结果不满足传递性！

## 字符串、语言与 Kleene 星号的边界（Strings, Languages & Kleene Star）

### 真题引入 · 空字母表上的语言与 $\emptyset^*$（23–24 期末）

> Let the alphabet be $\Sigma = \emptyset$ (containing no symbols). Answer the following two questions:
>
> 1. How many distinct languages can be defined over $\Sigma$?
> 2. Is $\emptyset^*$ equal to $\emptyset$ or $\{e\}$?

#### 从字母表到语言幂与 Kleene 星号（Kleene Star）

上一节的“闭包”作用于集合上的二元关系；在形式语言中，**Kleene 星号（Kleene star）** 作用于字母表或语言，定义如下：
- **字母表（alphabet）$\Sigma$**：有限个符号组成的集合。
- **字符串（string）**：从 $\Sigma$ 中选取有限个符号排成的序列。选取 $0$ 个符号得到唯一的**空串（empty string）** $e$（也记作 $\varepsilon$）。
- **连接（concatenation）** 与**语言幂（language power）** $L^i$：
  - 两个语言 $A, B$ 的连接定义为 $A \cdot B = \{uv : u \in A,\ v \in B\}$（从 $A$ 选一个串接在前面，从 $B$ 选一个串接在后面）。
  - $L^i$ 表示从语言 $L$ 中依次选取恰好 $i$ 个串拼在一起；特别约定 $L^0 = \{e\}$。例如当 $L = \{a\}$ 时，$L^0 = \{e\}$、$L^1 = \{a\}$、$L^2 = \{aa\}$。
  - **Kleene 星号（Kleene star）**：$L^* = \bigcup_{i=0}^{\infty} L^i$，表示从 $L$ 中选 $0$ 个或任意有限个串连接而成的所有串。类似地，$\Sigma^i$ 是长度为 $i$ 的所有串，$\Sigma^* = \bigcup_{i=0}^{\infty} \Sigma^i$ 是 $\Sigma$ 上的全部有限串。
- **语言（language）**：$\Sigma^*$ 的任意一个子集（$L \subseteq \Sigma^*$）。

回到本题（$\Sigma = \emptyset$）：
1. 字母表没有字符，长度为 $i \ge 1$ 的串都不存在（$\Sigma^i = \emptyset$），只剩下长度为 $0$ 的空串，因此 $\Sigma^* = \Sigma^0 = \{e\}$。语言是 $\Sigma^*$ 的子集：可以一个串都不取（$\emptyset$），也可以取走 $e$（$\{e\}$），一共恰好 **$2$ 个语言**。
2. 按定义 $\emptyset^* = \emptyset^0 \cup \emptyset^1 \cup \emptyset^2 \cup \cdots$。当 $i = 0$ 时 $\emptyset^0 = \{e\}$；当 $i \ge 1$ 时没有可选字符故 $\emptyset^i = \emptyset$。因此 **$\emptyset^* = \{e\}$**。

#### 连接与重复的常见边界

- 若右语言为空（$B = \emptyset$），右边选不出任何串，无法拼出任何结果，因此 $A \cdot \emptyset = \emptyset$。
- 若右语言**只含空串**（即 $B = \{e\}$），每个左边的串都只能与 $e$ 连接，因此 $A \cdot \{e\} = A$（注意：如果 $B$ 除了 $e$ 还含其他串，例如 $A = \{a\},\ B = \{e, b\}$，则 $AB = \{a, ab\} \neq A$）。

| 表达式 | 结果 | 易混点 |
| :--- | :--- | :--- |
| $L \cdot \emptyset$ | $\emptyset$ | 易误认为等于 $L$（右侧空集无可选串） |
| $L \cdot \{e\}$ | $L$ | 仅当右侧恰为单元素集 $\{e\}$ 时拼接后不变 |
| $\emptyset^*$ | $\{e\}$ | $i = 0$ 项给出 $\emptyset^0 = \{e\}$ |
| $\{e\}^*$ | $\{e\}$ | 重复拼接空串仍只得到空串 |
| $\Sigma = \emptyset$ 时的语言个数 | $2$ 个（$\emptyset$ 与 $\{e\}$） | $\Sigma^* = \{e\}$ 非空，故有 $2^1 = 2$ 个子集 |

## 可数无穷、不可数无穷与对角线方法（Countability & Diagonalization）

### 真题引入 · 怎样构造一个与表中每个函数都不同的函数？（Quiz 1 第 17 题）

> Let $\mathbb{N} = \{0, 1, 2, \dots\}$, and let $f_0, f_1, f_2, \dots$ be any enumeration of functions $f_i : \mathbb{N} \to \mathbb{N}$. Which of the following definitions guarantees a function $g : \mathbb{N} \to \mathbb{N}$ distinct from every $f_n$ in the list?
>
> - **A.** $g(n) = f_n(n) + 1$
> - **B.** $g(n) = f_0(n) + 1$
> - **C.** $g(n) = \max_{0 \le i \le n} f_i(n)$

#### 读懂 $f_n(n)$ 与 4×4 对角线示例

在 $f_n(n)$ 中，下标 $n$ 指**列表中的第 $n$ 个函数（行号）**，括号里的 $n$ 指**喂给这个函数的自然数输入（列号）**。例如 $f_2(2)$ 表示“第 2 行函数在输入 $2$ 处的输出值”。

两个函数只要在**某一个**输入上的输出不同，就不是同一个函数。把前 4 个函数 $f_0, f_1, f_2, f_3$ 在输入 $0, 1, 2, 3$ 上的取值排成二维表，沿主对角线取出 $f_0(0), f_1(1), f_2(2), f_3(3)$ 并各自加 $1$，定义新函数 $g$：

| 函数 | 输入 $0$ | 输入 $1$ | 输入 $2$ | 输入 $3$ |
| :--- | :---: | :---: | :---: | :---: |
| $f_0$ | **$f_0(0)=2$** | $5$ | $0$ | $1$ |
| $f_1$ | $4$ | **$f_1(1)=0$** | $3$ | $7$ |
| $f_2$ | $1$ | $1$ | **$f_2(2)=6$** | $2$ |
| $f_3$ | $9$ | $2$ | $4$ | **$f_3(3)=3$** |
| **新函数 $g(n)=f_n(n)+1$** | **$g(0)=3 \neq f_0(0)=2$** | **$g(1)=1 \neq f_1(1)=0$** | **$g(2)=7 \neq f_2(2)=6$** | **$g(3)=4 \neq f_3(3)=3$** |

- **一般性证明（选 A）**：对每个 $n \in \mathbb{N}$，定义 $g(n) = f_n(n) + 1$。反设 $g$ 出现在列表中，设它是第 $k$ 行，即 $g = f_k$。把输入 $n = k$ 代入等式两侧，得到 $f_k(k) = g(k) = f_k(k) + 1$，产生矛盾。因此 $g$ 不同于列表中的每一个函数。
- **排除 B、C**：选项 **B** 只保证在每个输入上与 $f_0$ 不同（若 $f_0$ 恒为 $0$、$f_1$ 恒为 $1$，则 B 恰好等于 $f_1$）；选项 **C** 在所有函数都恒为 $0$ 时恰好等于 $f_0$。

**答案**：选 **A**。这种沿列表主对角线逐项取反构造新对象的方法称为**对角线方法（diagonalization）**。

### 可数性（Countability）的判定依据与两种证明路线

#### 基础定义：单射、满射、双射与基数

设 $f : X \to Y$ 是从集合 $X$ 到集合 $Y$ 的函数：
- **单射（injection / one-to-one）**：不同输入必对应不同输出（$x_1 \neq x_2 \implies f(x_1) \neq f(x_2)$）。例如 $\{1, 2\} \to \{a, b, c\}$ 满足 $1\mapsto a,\ 2\mapsto b$ 是单射。
- **满射（surjection / onto）**：$Y$ 中每个元素都至少被一个输入映到。例如 $\{1, 2, 3\} \to \{a, b\}$ 满足 $1\mapsto a,\ 2\mapsto b,\ 3\mapsto b$ 是满射。
- **双射（bijection）**：既是单射又是满射（一一对应）。若两个集合之间存在双射，称它们**等势（equinumerous）**，即具有相同的**基数（cardinality）** $|X| = |Y|$。
- **可数（countable）**：有限集，或者与自然数集 $\mathbb{N} = \{0, 1, 2, \dots\}$ 等势（可数无穷，countably infinite，能按第 0、第 1、第 2……排成一列）。不能排成一列的无穷集称为**不可数（uncountable）**。
- **幂集（power set）$2^A$**：集合 $A$ 的全部子集组成的集合。**康托尔定理（Cantor's theorem）** 指出，对任意集合 $A$，都有 $|A| < |2^A|$（幂集的基数严格大于原集合）。

#### 两个最常用的可数构造工具

1. **长度优先字典序（shortlex order）枚举 $\Sigma^*$**：对任意有限字母表 $\Sigma$（如 $\{0, 1\}$），先按串长度从短到长排列，相同长度再按字典序排列：$e,\ 0,\ 1,\ 00,\ 01,\ 10,\ 11,\ 000,\ \dots$。每个有限串都有唯一编号，因此 $\Sigma^*$ 必可数。
2. **自然数对 $\mathbb{N} \times \mathbb{N}$ 的对角线枚举与可数并**：按两坐标之和 $i + j = 0, 1, 2, \dots$ 分组列出 $(0,0),\ (0,1),(1,0),\ (0,2),(1,1),(2,0),\ \dots$，从而 $\mathbb{N} \times \mathbb{N}$ 可数。同理，可数集的子集仍可数，可数个可数集的并也仍可数（把第 $i$ 个集合的第 $j$ 个元素放在位置 $(i, j)$ 上即可按对角线排成一列）。

下图总结证明一个集合“可数”或“不可数”的两条标准路线：

<div class="dia"><svg viewBox="0 0 712 182" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-fd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="12" y="60" width="166" height="62" rx="10" class="node hl"/>
  <text x="95" y="86" text-anchor="middle" font-size="12.5" font-weight="bold">证明集合 S 的可数性</text>
  <text x="95" y="106" text-anchor="middle" font-size="11">选定证明方向</text>
  <path d="M178,76 C210,76 210,44 242,44" class="arrow" marker-end="url(#arr-fd)"/>
  <text x="208" y="42" text-anchor="middle" font-size="10.5" class="atxt">证可数</text>
  <path d="M178,106 C210,106 210,136 242,136" class="arrow" marker-end="url(#arr-fd)"/>
  <text x="208" y="142" text-anchor="middle" font-size="10.5" class="wtxt">证不可数</text>
  <rect x="244" y="12" width="456" height="68" rx="8" class="node"/>
  <text x="260" y="34" font-size="12" font-weight="bold">可数（Countable）— 构造到 ℕ 或固定有限字母表 Σ<tspan dy="-4" font-size="8.5">*</tspan><tspan dy="4"> 的单射</tspan></text>
  <text x="260" y="53" font-size="10.5">方法：直接编号，或为每个对象选定唯一有限编码（如最短合法描述）</text>
  <text x="260" y="70" font-size="10.5" class="small">例子：ℕ、ℚ、ℕ×ℕ、Σ<tspan dy="-3.5" font-size="8">*</tspan><tspan dy="3.5">，以及后续章节用有限串描述的自动机、文法与图灵机</tspan></text>
  <rect x="244" y="96" width="456" height="74" rx="8" class="node wn"/>
  <text x="260" y="118" font-size="12" font-weight="bold">不可数（Uncountable）— 对角线法或归约到已知不可数集</text>
  <text x="260" y="137" font-size="10.5">常见例子：2<tspan dy="-4" font-size="8.5">ℕ</tspan><tspan dy="4">、无限二进制序列 {0,1}</tspan><tspan dy="-4" font-size="8.5">ω</tspan><tspan dy="4">、实数 ℝ、函数 ℕ→ℕ</tspan></text>
  <text x="260" y="156" font-size="10.5" class="small">以及当 |Σ| ≥ 1 时的全体语言集合 2<tspan dy="-4" font-size="8.5">Σ</tspan><tspan dy="-3" font-size="6.5">*</tspan><tspan dy="7">（与 2</tspan><tspan dy="-4" font-size="8.5">ℕ</tspan><tspan dy="4"> 等势）</tspan></text>
</svg></div>

#### 可数与不可数的标准证明步骤

先统一固定一个**非空有限字母表 $\Sigma$**（即 $|\Sigma| \ge 1$，任取其中一符号 $a \in \Sigma$；空字母表已在上节算得只有 2 个语言）。

1. **证明集合 $S$ 可数无穷（countably infinite）**：
   - **上界（至多可数 / at most countable）**：证明每个元素都能用某个固定有限字母表上的有限串来描述（encoding）。全部合法有限描述是可数集 $\Gamma^*$ 的子集，因此可数。即使同一个对象可能有多种不同描述，每条合法描述也只对应唯一一个对象（或为每个对象只保留 length-lexicographical / shortlex 顺序下最早的那一条描述，建立从 $S$ 到 $\Gamma^*$ 的单射），故 $S$ 至多可数。
   - **下界（无穷多）**：给出 $S$ 中的一个无穷子集（例如对非空 $\Sigma$ 上所有语言中的单串语言族 $\{a^n\}$（$n \ge 0$），或对数值函数中的常函数族 $c_n(x) = n$，或后续章节中具有 $1, 2, 3, \dots$ 个不同状态数的机器），故 $S$ 至少可数无穷。上下界合并即证 $S$ 可数无穷。

2. **证明全体语言集合 $2^{\Sigma^*}$（$|\Sigma| \ge 1$）不可数（对角线法）**：
   - 先用 3×3 小表直观展示如何构造列表之外的语言 $D$：按 shortlex 顺序把 $\Sigma^*$ 排成 $w_0, w_1, w_2, \dots$，假设所有语言排成 $L_0, L_1, L_2, \dots$，规定 $w_i \in D \iff w_i \notin L_i$（反转主对角线的成员关系）：

   | 语言 | $w_0$ | $w_1$ | $w_2$ |
   | :--- | :---: | :---: | :---: |
   | $L_0$ | **在 $L_0$ 中（✓）** | ✗ | ✓ |
   | $L_1$ | ✓ | **不在 $L_1$ 中（✗）** | ✗ |
   | $L_2$ | ✗ | ✓ | **在 $L_2$ 中（✓）** |
   | **新语言 $D$** | **✗（与 $L_0$ 在 $w_0$ 处不同）** | **✓（与 $L_1$ 在 $w_1$ 处不同）** | **✗（与 $L_2$ 在 $w_2$ 处不同）** |

   - **一般性反证（proof by contradiction）**：
     1. 反设 $2^{\Sigma^*}$ 可数，则可列出全部语言 $L_0, L_1, L_2, \dots$；因 $|\Sigma| \ge 1$，将 $\Sigma^*$ 按 shortlex 顺序列为 $w_0, w_1, w_2, \dots$。
     2. 构造对角语言 $D = \{w_i \in \Sigma^* : w_i \notin L_i\}$。
     3. 若 $D$ 出现在列表中，则存在下标 $k$ 使 $D = L_k$。按 $D$ 的定义，对第 $k$ 个串有 $w_k \in D \iff w_k \notin L_k$；把 $L_k = D$ 代入右侧，得 $w_k \in D \iff w_k \notin D$，矛盾。因此 $2^{\Sigma^*}$ 不可数。

### 延伸真题 · 前缀封闭单链语言族（Quiz 1 第 1 题）

> Let $\Sigma = \{0, 1\}$. Consider the family $\mathcal{F}$ of all languages $L \subseteq \Sigma^*$ satisfying both conditions:
>
> 1. For every length $n \ge 0$, $L$ contains **exactly one** string of length $n$;
> 2. $L$ is **prefix-closed**: whenever $w \in L$, every prefix of $w$ is also in $L$.
>
> Is $\mathcal{F}$ countable or uncountable?

先明确两个术语：**前缀（prefix）** 指从字符串开头截取的任意连续前段（包括空串 $e$ 和串本身）；**前缀封闭（prefix-closed）** 指只要串 $w$ 在语言 $L$ 中，$w$ 的所有前缀都必须在 $L$ 中。记 $\{0, 1\}^\omega$ 为所有无限长 0/1 序列的集合（上标 $\omega$ 表示与自然数等长的无限序列）。

**结论：$\mathcal{F}$ 不可数。** 在 $\mathcal{F}$ 与无限二进制序列集合 $\{0, 1\}^\omega$ 之间建立双射（两个方向逐一核对）：
1. **从语言到无限序列**：取任意 $L \in \mathcal{F}$，按长度 $n = 0, 1, 2, \dots$ 唯一取出串 $w_0, w_1, w_2, \dots$（其中 $w_0 = e$）。因为 $L$ 前缀封闭，$w_{n+1}$ 去掉末位字符得到的长为 $n$ 的前缀也必须在 $L$ 中，而 $L$ 中长为 $n$ 的串唯一，所以该前缀必为 $w_n$。因此每个 $w_{n+1}$ 都是在 $w_n$ 末尾追加 1 位 $b_{n+1} \in \{0, 1\}$ 得到，从而唯一确定一条无限 0/1 序列 $b_1 b_2 b_3 \cdots \in \{0, 1\}^\omega$。
2. **从无限序列到语言**：反过来，给定任意无限序列 $b_1 b_2 b_3 \cdots \in \{0, 1\}^\omega$，取它的全部有限前缀 $L = \{e,\ b_1,\ b_1 b_2,\ b_1 b_2 b_3,\ \dots\}$。这个集合在每个长度 $n \ge 0$ 恰有 1 个串且天然前缀封闭，因此属于 $\mathcal{F}$，且不同序列给出不同语言。
3. **归约到 $2^{\mathbb{N}}$**：把每条无限序列 $b_1 b_2 b_3 \cdots$ 映到集合 $\{i \ge 1 : b_i = 1\} \subseteq \mathbb{N} \setminus \{0\}$，即得 $\{0, 1\}^\omega$ 与无穷集幂集的双射，故 $\mathcal{F}$ 不可数。

::: danger 单字母表 $|\Sigma| = 1$ 时全体语言集合依然不可数
即使字母表只有一个字符（如 $\Sigma = \{a\}$），$\Sigma^* = \{e, a, aa, aaa, \dots\}$ 已经是可数无穷集（与 $\mathbb{N}$ 等势）。因此全体语言集合 $2^{\Sigma^*}$ 与 $2^{\mathbb{N}}$ 等势，同样是**不可数**的。只有当 $\Sigma = \emptyset$ 时，$\Sigma^* = \{e\}$ 是有限集，$2^{\Sigma^*}$ 才只有 $2$ 个元素。
:::

### 贯穿全书的三种证明方法（Three Proof Techniques · 复习课件 Slide 3）

总复习课件把 Ch 1 的证明训练概括为 **Three Proof Techniques**，后续第 2–5 章几乎全部大题都直接复用这三种方法：

1. **Direct Proof / Constructive Proof（直接证明 / 构造法）**：按定义直接构造出满足要求的数学对象（如构造双射证等势、构造 DFA/NFA/CFG/PDA/TM 证语言归属、构造 DFA $M'$ 证右商 $L_1 / L_2$ 封闭）。
2. **Proof by Contradiction & Diagonalization（反证法与对角线法）**：假设待证命题的反面成立，推出逻辑矛盾（如利用泵引理证非正则/非 CFL、利用对角线构造 $g(n) = f_n(n) + 1$ 证不可数与停机问题 $H \notin \text{REC}$、利用映射归约 $A \le_\tau B$ 传递不可判定性）。
3. **Mathematical Induction（数学归纳法）**：对自然数、串长 $|w|$ 或推导步数分 Base Case（基例）与 Inductive Step（归纳步）递推验证（如证明 DFA 转移不变式、CFG 正确性、CNF $2n-1$ 步推导长度与原始递归函数正确性）。

<SectionPractice section="foundations" />
