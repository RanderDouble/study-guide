# 不可判定性与归约

::: info 本章核心清单
1. 理解 **Church–Turing 论题**（论题而非定理）、**图灵机编码**与**三带通用图灵机（UTM）**的分工及意义。
2. 牢记 **REC / R.E. / co-R.E. / 非 R.E. 非 co-R.E.** 维恩图，以及停机问题 $H$、$H_1$、$\overline{H_1}$ 与 $P, NP$ 的准确落点。
3. 零失误掌握**映射归约 $A \le B$ 的方向**、四条传递推论、补集性质 $A \le B \iff \overline{A} \le \overline{B}$，以及**无 Rice 定理时的标准归约构造**。
4. 辨析 **Turing-可枚举 vs 字典序可枚举**、**Rice 定理的适用与禁区**（只能证不可判定，不能证非 R.E.；不适用于语法/步数/空间性质），以及 DFA / CFG / TM 判定问题总表。
:::

## Church–Turing 论题与通用图灵机（UTM）

> **一句话记住**：Church–Turing 论题是“直觉算法 $\equiv$ 图灵机”的**信念/论题（不可证明、只能证伪）**；UTM 通过“把程序当数据编码”实现了“一台硬件跑任意软件”。

1. **Church–Turing 论题**：凡是直观上“能由确定性有效过程在有限步内计算”的东西，都能被图灵机计算。因为“直观有效计算”不是形式化数学公理，所以它**不是定理**，不能被形式化证明。
2. **图灵机的编码（Encoding）** `"M"`（也写作 $\langle M \rangle$）：把任意图灵机的状态编成 `q`+定长二进制、符号编成 `a`+定长二进制，把转移函数写成按字典序排列的四元组 $(q,a,p,b)$ 字符串。因此**所有图灵机集合可数**，进而 **R.E. 语言可数**，而所有语言不可数 $\implies$ 必存在非 R.E. 语言。
3. **三带通用图灵机（Universal Turing Machine, UTM）**（2024–2025 期末大题原题）：
   - **初始内容**：带 1 放输入 `"M""w"`；带 2 为空；带 3 放起始状态编码 `"s"`（注：也有讲法在初始化后把 `"M"` 复制到带 2，带 1 只留并左移 `"w"`）。
   - **运行分工**：带 1 模拟 $M$ 的纸带内容；带 2 存 $M$ 的转移表 `"M"` 供每步查阅；带 3 记录 $M$ 当前所处状态。
   - **核心意义**：实现了**程序与机器的分离**（存储程序思想的理论源头），同时直接证明了停机语言 $H$ 是 **R.E.** 的（$U$ 本身就是 $H$ 的半判定器！）。

## 停机问题与 REC / R.E. / co-R.E. 维恩图

> **一句话记住**：$H$ 和 $H_1$ 落在 **R.E. 但非 REC**；$\overline{H}$ 和 $\overline{H_1}$ 落在 **co-R.E. 但非 R.E.**；$\text{EQ}_{\text{TM}}$、$R_{\text{TM}}$ 等问题甚至**既非 R.E. 也非 co-R.E.**！

三个核心停机语言：
- $H = \{\text{“}M\text{”}\text{“}w\text{”} : M \text{ 在输入 } w \text{ 上停机}\}$ —— **R.E. 但非 REC**。
- $H_1 = \{\text{“}M\text{”} : M \text{ 在自身编码 “}M\text{” 上停机}\}$ —— **R.E. 但非 REC**。
- $\overline{H_1} = H_d = \{\text{“}M\text{”} : M \text{ 在 “}M\text{” 上不停机}\}$ —— **co-R.E. 但非 R.E.**（反证：若 $M^*$ 半判定 $\overline{H_1}$，将 `"M*"` 代入自身立刻产生“停机 $\iff$ 不停机”的理发师悖论！）。

下面这张维恩图在 2023–2024 期末考和 2025–12–29 总复习中被郑乾老师重点框出，请直接记住每个区域放什么：

<div class="dia"><svg viewBox="0 0 560 286" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="544" height="270" rx="12" class="box"/>
  <text x="24" y="32" font-size="12" font-weight="bold">所有语言 2^(Σ*)（不可数）</text>
  <ellipse cx="206" cy="144" rx="152" ry="86" class="node" fill-opacity="0.22" stroke-width="1.8"/>
  <ellipse cx="354" cy="144" rx="152" ry="86" class="node" fill-opacity="0.14" stroke-dasharray="6 3" stroke-width="1.8"/>
  <text x="122" y="96" text-anchor="middle" font-size="13" font-weight="bold">R.E.（可半判定）</text>
  <text x="122" y="124" text-anchor="middle" font-size="12">H, H₁, H_e</text>
  <text x="122" y="144" text-anchor="middle" font-size="11">SOME_TM</text>
  <text x="122" y="164" text-anchor="middle" font-size="11">L(M₁) ∩ L(M₂) ≠ ∅</text>
  <text x="438" y="96" text-anchor="middle" font-size="13" font-weight="bold">co-R.E.（补可半判定）</text>
  <text x="438" y="124" text-anchor="middle" font-size="12">H̄, H̄₁, H̄_e</text>
  <text x="438" y="144" text-anchor="middle" font-size="11">EMPTY_TM</text>
  <text x="438" y="164" text-anchor="middle" font-size="11">ALL_CFG, EQ_CFG</text>
  <text x="280" y="96" text-anchor="middle" font-size="13" font-weight="bold">REC（可判定）</text>
  <rect x="228" y="108" width="104" height="82" rx="8" class="node" stroke-width="1.4"/>
  <text x="280" y="128" text-anchor="middle" font-size="11" font-weight="bold">P ⊆ NP ⊆ REC</text>
  <text x="280" y="147" text-anchor="middle" font-size="11">RL ⊂ CFL</text>
  <text x="280" y="165" text-anchor="middle" font-size="11">A_DFA, E_DFA</text>
  <text x="280" y="182" text-anchor="middle" font-size="11">A_CFG, E_CFG</text>
  <text x="280" y="256" text-anchor="middle" font-size="11.5" font-weight="bold">既非 R.E. 也非 co-R.E.：ALL_TM、EQ_TM、FIN_TM、REG_TM、CFL_TM、REC_TM</text>
</svg></div>

## 映射归约（Mapping Reduction）与方向铁律

> **一句话记住**：$A \le B$ 读作“**$A$ 不比 $B$ 难**（$B$ 至少和 $A$ 一样难）”；证未知问题 $B$ 难，永远把**已知难题放在左边**（$H \le B$ 证非 REC，$\overline{H} \le B$ 证非 R.E.）！

**映射归约定义**：称语言 $A$ 可归约到 $B$（记为 $A \le B$），当且仅当存在一个**总停机的可计算函数（递归函数）** $\tau : \Sigma^* \to \Sigma^*$，使得对所有 $x \in \Sigma^*$ 满足双向等价：
$$x \in A \iff \tau(x) \in B.$$

| 已知条件 | 推出结论 | 考场实战用途 |
| :--- | :--- | :--- |
| $A \le B$ 且 $B$ 是 **REC** | $A$ 是 **REC** | 证明 $A$ 可判定（把未知归约到简单已知可判定题） |
| $A \le B$ 且 $B$ 是 **R.E.** | $A$ 是 **R.E.** | 证明 $A$ 可半判定 |
| $A \le B$ 且 $A$ **非 REC** | $B$ **非 REC** | **最常用**：取 $H \le B$ 证明 $B$ 不可判定 |
| $A \le B$ 且 $A$ **非 R.E.** | $B$ **非 R.E.** | **杀手锏**：取 $\overline{H} \le B$ 证明 $B$ 连半判定都不行 |
| **$A \le B$** | **$\overline{A} \le \overline{B}$** | 郑乾老师 2025-12-29 复习课强调的超实用性质！特别地，若 $A \le \overline{A}$ 且 $A$ 是 R.E.，则 $\overline{A}$ 也是 R.E.，从而 $A$ **必为 REC**！（2023–2024 期末判断题原题） |

### 归约构造的三大经典套路（不准用 Rice 定理时必用！）

设归约输入为 $\langle M, w \rangle$，输出一个新图灵机的编码 $\langle M' \rangle$（注意：$\tau$ 只负责**输出 $M'$ 的代码文本**，绝不在计算 $\tau$ 时真的运行 $M(w)$，因此 $\tau$ 必在有限步内停机！）：

1. **套路一：擦输入跑 $M(w)$**（最万能！适用于 $H_e$、$\text{SOME}_{\text{TM}}$、$\text{EMPTY}_{\text{TM}}$、$\text{FIN}_{\text{TM}}$、$|L(M)|\le 3$ 等）
   - 构造 $M'(x)$：擦掉输入 $x$，在纸带上写入 $w$，运行 $M(w)$。
   - 若 $M(w)$ 停机 $\implies M'$ 对**所有**输入停机，$L(M') = \Sigma^*$（非空、无穷、包含所有特定串）；
   - 若 $M(w)$ 不停机 $\implies M'$ 对**任何**输入都不停机，$L(M') = \emptyset$（空、有限、长度为 0）。
   - 检查方向：若 $L(M')=\Sigma^*$ 对应 $B$（如 $|L|\ge 3$、非空），则得 $H \le B$（证非 REC，再另用交错模拟证 R.E.）；若 $L(M')=\emptyset$ 对应 $B$（如 $|L|\le 3$、有限、空集），则得 **$\overline{H} \le B$**（直接证 **非 R.E.**！）。
2. **套路二：先跑 $M(w)$ 再识别特定语言 $L_0$**（适用于 $L(M)$ 是否正则、是否 CFL、是否含某特定串）
   - 例：证 $R_{\text{TM}} = \{\langle M\rangle : L(M) \text{ 是正则语言}\}$ **非 R.E.**（2025–2026 期末回忆题）：
   - 构造 $M'(x)$：先模拟 $M(w)$；若 $M(w)$ 停机，则检查 $x$ 是否属于 $\{0^n 1^n\}$（是则停机接受，否则死循环）。
   - 若 $\langle M, w\rangle \in H$（$M$ 停）$\implies L(M') = \{0^n 1^n\}$（**非正则**，$\langle M'\rangle \notin R_{\text{TM}}$）；
   - 若 $\langle M, w\rangle \in \overline{H}$（$M$ 不停）$\implies L(M') = \emptyset$（**正则**，$\langle M'\rangle \in R_{\text{TM}}$）。
   - 于是 $\overline{H} \le R_{\text{TM}} \implies R_{\text{TM}}$ **非 R.E.**！
3. **套路三：步数截断 $|x|$ 步**（适用于 $L(M)$ 是否**无穷**、是否接受**所有输入** $\text{ALL}_{\text{TM}}$、是否接受所有回文串）
   - 例：证 $\text{INF}_{\text{TM}} = \{\langle M\rangle : L(M) \text{ 无穷}\}$ **非 R.E.**：
   - 构造 $M'(x)$：模拟 $M(w)$ 至多 $|x|$ 步；若在 $|x|$ 步内停机，则 $M'$ 进入死循环；若未停机，则 $M'$ 立刻停机接受！
   - 若 $M(w)$ 在第 $k$ 步停机 $\implies M'$ 只接受 $|x| < k$ 的有限个串（$L(M')$ 有限）；
   - 若 $M(w)$ 永不停机 $\implies M'$ 接受全部输入 $L(M') = \Sigma^*$（$L(M')$ 无穷！）。
   - 于是 $\overline{H} \le \text{INF}_{\text{TM}} \implies \text{INF}_{\text{TM}}$ **非 R.E.**！

::: danger 高频陷阱：别在 $\tau$ 里运行 $M(w)$！
写归约证明时，如果写成“若 $M(w)$ 停机，则令 $\tau(\langle M,w\rangle) = \langle M_{\text{all}}\rangle$，否则令 $\tau(\langle M,w\rangle) = \langle M_\emptyset\rangle$”，这是**零分错误**！因为 $\tau$ 必须是一个**总停机的可计算函数**，它根本无法提前判定 $M(w)$ 停不停机；正确做法是把“运行 $M(w)$ 的代码”**嵌进被输出的 $M'$ 内部**！
:::

## 可枚举性、Rice 定理与判定问题全景

> **一句话记住**：**无序枚举 $\equiv$ R.E.，字典序枚举 $\equiv$ REC**；Rice 定理**只能秒判“非 REC（不可判定）”**，**绝不能用来证明“非 R.E.”**，也不适用于语法/步数/有限空间性质！

### 图灵可枚举性等价定理

- **Turing-Enumerable（图灵可枚举）** $\iff$ **R.E.**：允许重复、允许无序。由半判定器造枚举器必须用 **Dovetailing（交错模拟）**——第 $i$ 轮对前 $i$ 个串各模拟 $i$ 步，谁停机就输出谁。
- **Lexicographically Enumerable（按字典序严格递增枚举）** $\iff$ **Recursive（递归）**：
  - 为什么字典序递增就变成可判定了？① 若 $L$ 有限，直接查表；② 若 $L$ 无穷，对输入 $w$，开动字典序枚举器不断吐出字符串：一旦吐出 $w$ 就接受；一旦吐出字典序**严格大于 $w$** 的串，说明 $w$ 永远不会再出现了，立刻停机拒绝！

### Rice 定理（莱斯定理）使用决策树

设 $\mathcal{S}$ 是一类 R.E. 语言的集合，索引集 $\mathcal{F}(\mathcal{S}) = \{\langle M\rangle : L(M) \in \mathcal{S}\}$。若满足：
1. **语义性质（Semantic / Extensional）**：只与语言 $L(M)$ 有关，与 $M$ 的写法无关（即 $L(M_1)=L(M_2) \implies \langle M_1\rangle \in \mathcal{F}(\mathcal{S}) \iff \langle M_2\rangle \in \mathcal{F}(\mathcal{S})$）；
2. **非平凡（Nontrivial）**：既不是空集，也不是所有 R.E. 语言的全集（即存在某个 $L_1 \in \mathcal{S}$ 和某个 $L_2 \notin \mathcal{S}$）；

则 $\mathcal{F}(\mathcal{S})$ 一定是**不可判定的（Not Recursive）**！

```mermaid
flowchart TD
  A["题目问 L = {⟨M⟩ : 条件 P(M)} 的分类"] --> B{"P(M) 是语法/资源限制还是语言语义？"}
  B -- "语法或有界资源（如 |K|≤10、|⟨M⟩|<1000、1000步内停、只用≤100格）" --> C["⚠️ Rice 定理不适用！通常可判定（REC），用有限枚举或鸽巢原理"]
  B -- "语言语义性质（只依赖 L(M)）" --> D{"是否平凡（恒真或恒假）？"}
  D -- "平凡（如 L(M)可数、存在等价TM、L(M)不可数）" --> E["⚠️ Rice 定理不适用！恒真=Σ*，恒假=∅，均是 REC"]
  D -- "非平凡语义性质" --> F["✅ Rice 定理保证：必为不可判定 (Not REC)"]
  F --> G{"进一步判断：是 R.E. 还是 Not R.E.？"}
  G -- "有限个正例就能确认（如非空、|L|≥3、含串w）" --> H["R.E. 但非 REC（交错模拟证 R.E.，H≤L 证非 REC）"]
  G -- "需穷尽无穷多输入或否定存在（如空集、有限、无穷、正则、全集）" --> I["Not R.E.（构造 H̄≤L 证明）"]
```

::: danger 高频陷阱：有界步数 & 有界空间是可判定的（REC）！
- **$\{\langle M, x, k\rangle : M \text{ 在 } k \text{ 步内停机}\}$**：**REC！** 直接模拟 $k$ 步即可。
- **$\{\langle M\rangle : M \text{ 在空输入上访问超过 } 100 \text{ 个纸带格}\}$**（Quiz 2 第 15 题）：**REC！** 若 $M$ 始终不出前 100 格，可能的总格局数至多 $|K| \cdot |\Sigma|^{100} \cdot 100 = \alpha$ 个（有限！）。由**鸽巢原理**，运行超过 $\alpha$ 步仍未越界也未停机，必已陷入死循环，绝不可能再越界！故只需模拟至多 $\alpha+1$ 步即可判定！
- **$\{\langle M\rangle : \exists w,\ M \text{ 在 } 1000 \text{ 步内停机}\}$**：**REC！** 运行 1000 步最多只能读到输入前 1000 个字符，只需枚举所有长度 $\le 1000$ 的串各跑 1000 步！
- **反例对比**：$\{\langle M\rangle : \exists w\ (|w|\le 100),\ M \text{ 在 } w \text{ 上停机}\}$ 是 **R.E. 但非 REC**！因为输入虽然短，但运行**步数没有上界**！
:::

### 三大自动机 / 文法判定问题终极对照表

| 问题 | DFA / 正则 | CFG / PDA | 图灵机 / 无限制文法 |
| :--- | :--- | :--- | :--- |
| **成员性**（$w \in L(M)$？） | **REC**（直接模拟） | **REC**（CYK / CNF 有限步推导） | **R.E. 但非 REC**（等价于停机问题） |
| **空性**（$L(M) = \emptyset$？） | **REC**（图可达性 BFS） | **REC**（标记可产生终结串的非终结符） | **co-R.E. 但非 R.E.**（$\overline{H} \le E_{\text{TM}}$） |
| **有限性**（$|L(M)| < \infty$？） | **REC**（判起点到终态路径上是否有环） | **REC**（CNF 去无用符后判环） | **非 R.E. 且非 co-R.E.** |
| **全集性**（$L(M) = \Sigma^*$？） | **REC**（取补后判空） | **co-R.E. 但非 R.E.**（不可判定！） | **非 R.E. 且非 co-R.E.** |
| **等价性**（$L(M_1)=L(M_2)$？） | **REC**（对称差判空） | **co-R.E. 但非 R.E.**（不可判定！） | **非 R.E. 且非 co-R.E.** |
| **交集空性**（$L(M_1)\cap L(M_2)=\emptyset$？） | **REC**（乘积 DFA 判空） | **co-R.E. 但非 R.E.**（教材 5.6 节定理！） | **co-R.E. 但非 R.E.** |

<SectionPractice section="undecidability" />
