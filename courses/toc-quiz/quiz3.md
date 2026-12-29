# 第三次小测原卷与讲评

本页按 2026 秋冬第三次小测（期末综合卷）原卷顺序编排全部 **22 题**（第 1–4 题单选、第 5–15 题判断、第 16–21 题多选、第 22 题填空），覆盖 Ch 1–Ch 5 全书核心考点：CFG/PDA 等价、CFL 封闭性、线性有界空间 TM、映射归约、泵引理量词与平方语言、Rice 定理平凡与非平凡边界、FA 转正则与语言恒等式、NTM 逐层模拟的时空复杂度、右线性文法以及 $P / NP / \text{NPC}$ 变形归约。每题解析均区分 **【官方评讲结论】** 与 **【补充解释】**。

<SectionPractice section="quiz3" :defaultOpen="true" />

## 第三次小测逐题考点与结论索引 {#quiz3-index}

| 题号 | 题型 | 核心考点 | 官方评讲结论 |
| :--- | :---: | :--- | :--- |
| [第 1 题](#q1) | 单选 | 带底标 `Z` 且每 `a` 压双 `X` 的 PDA 转等价 CFG | `S → aSbSbS \| ε`（原卷 D） |
| [第 2 题](#q2) | 单选 | CFL 与正则语言经德摩根律化简后的封闭性 | $\overline{\overline{A}\cup R} = A\cap \overline{R}$（原卷 C） |
| [第 3 题](#q3) | 单选 | 仅访问至多 $\lvert w\rvert + 3$ 格的单带 DTM 性质（LBA 思想） | $L$ 可判定（原卷 B） |
| [第 4 题](#q4) | 单选 | 若 $L \in \text{R.E.}$ 且 $L \le_m \overline{H}$ 的必然推论 | $L$ 必可判定（原卷 A） |
| [第 5 题](#q5) | 判断 | 正则泵引理将 $\exists xyz$ 误改为 $\forall xyz$ | False（仅保证存在拆分） |
| [第 6 题](#q6) | 判断 | 正则泵引理量词交换 $\forall i\,\exists xyz$ 是否成立 | True（$\exists u\,\forall v \implies \forall v\,\exists u$） |
| [第 7 题](#q7) | 判断 | $S\to SS\mid T,\ T\to aTb\mid E,\ E\to ab$ 对 `abab` 最左/最右推导解析树 | False（对应同一棵解析树） |
| [第 8 题](#q8) | 判断 | 标准 2 状态 CFG $\to$ PDA 构造中 $S\to aSb$ 的压栈顺序 | True（不读输入，反序压入使 `a` 在栈顶） |
| [第 9 题](#q9) | 判断 | $\{a^{n^2} : n \ge 0\}$ 是否存在 CFG | False（由 CFL 泵引理 $p^2 < p^2+\lvert vy\rvert < (p+1)^2$） |
| [第 10 题](#q10) | 判断 | $\{\text{"}M\text{"} \mid M \text{ never accepts } 0\}$ 是否 R.E. | False（补集为 R.E. 非 REC，双半判定矛盾） |
| [第 11 题](#q11) | 判断 | $\{\text{"}M\text{"} : L(M) \text{ is uncountable}\}$ 是否可判定 | True（空集 $\emptyset$，平凡性质） |
| [第 12 题](#q12) | 判断 | $\{\text{"}M\text{"} : \lvert L(M)\rvert \ge 3\}$ 是否 R.E. 非 REC | True（交错模拟证 R.E.，Rice 证非 REC） |
| [第 13 题](#q13) | 判断 | $\{\text{"}M\text{"} : L(M) \text{ is context-free}\}$ 是否不可判定 | True（$\emptyset$ vs $\{a^nb^nc^n\}$，Rice 定理） |
| [第 14 题](#q14) | 判断 | “由 Rice 定理得 $\{\text{"}M\text{"} : L(M) \text{ is semidecidable}\}$ 不可判定” | False（平凡性质，对所有合法 TM 恒真） |
| [第 15 题](#q15) | 判断 | $\{\text{"}M\text{"} : M \text{ computes } f(n)=n^2\}$ 是否可判定 | False（从停机问题 $H$ 归约） |
| [第 16 题](#q16) | 多选 | 3 状态自动机等价正则表达式（多选） | A、D（`(0 ∪ 10)*11` 与 `(0*10)*0*11`） |
| [第 17 题](#q17) | 多选 | 任意语言 $A, B$ 恒成立的正则运算恒等式 | B、D（`(AB)*A = A(BA)*` 与 `(A ∪ B)* = (A*B*)*`） |
| [第 18 题](#q18) | 多选 | $L_1=\{N_{01}>N_{10}\}$ 与 $L_2=\{N_0>N_1\}$ 正则性判断 | A、D（$L_1=0(0\cup 1)^*1$ 正则，$L_2$ 非正则） |
| [第 19 题](#q19) | 多选 | 假设 $P\ne NP$，团问题（Clique）与点覆盖/独立集变形 | A、C、D（固定 $k=4\in P$，IS $\in NP$，VC $\in \text{NPC}$） |
| [第 20 题](#q20) | 多选 | 假设 $P\ne NP$，3-SAT 变体（双解、公共解、半真赋值） | B、D（加新子句 $F\land(x\lor y\lor z)$ 证 2-SAT-Solutions NPC） |
| [第 21 题](#q21) | 多选 | 3-带 DTM $D$ 与 1-带 DTM $S$ 逐层模拟 NTM 的时空复杂度 | B、D（$D$ 时间 $O(t\cdot 2^t)$ 空间 $O(t)$，$S$ 时间 $O(t^2\cdot 2^t)$） |
| [第 22 题](#q22) | 填空 | 补全不含子串 `aab` 的右线性文法 | `abS, aT` |
