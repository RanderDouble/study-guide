# 高频客观题陷阱清单

::: info 本章核心清单
汇总 2026 秋冬朋辈辅学强调的易错点、本学期 Quiz 1–3 官方评讲、总复习课件以及 23–26 年回忆卷中最容易让人 1 分钟选反的 **28 条高频陷阱**。
:::

## 朋辈第 1 讲 & 课本第 1–2 章陷阱（基础、FA 与正则） {#第-1–2-章陷阱-集合、可数性与正则语言}

> **一句话记住**：盯紧**空字母表**、**量词顺序**、**Thompson 星号新初态**、**存在性简并**和**NFA 取补**。

1. **陷阱 1：“若 $\Sigma = \emptyset$，则 $\Sigma$ 上不存在非空语言。”**
   - **错（False）**。$\Sigma^* = \{e\}$，$L = \{e\}$ 是非空语言；且 $\emptyset^* = \{e\} \neq \emptyset$。
2. **陷阱 2：“对称关系与非对称关系互为补概念。”**
   - **错（False）**。空关系既对称又非对称；既含双向边又含单向边的关系两者皆不满足。
3. **陷阱 3：“无穷多个正则语言的并，或正则语言的任意子集，仍一定是正则语言。”**
   - **错（False）**。$\bigcup_{n\ge 0}\{a^n b^n\}$ 非正则；$\Sigma^*$ 的子集包含所有非正则甚至非 R.E. 语言。
4. **陷阱 4：“满足正则泵引理的语言一定是正则语言。”**
   - **错（False）**。泵引理只是**必要条件**而非充分条件，只能反证非正则。
5. **陷阱 5：“把 NFA 的接受态与非接受态互换，就得到补语言的 NFA。”**
   - **错（False）**。必须先用子集构造转为**完整 DFA**（含死状态 $\emptyset$），再互换 $F$ 与 $K-F$。
6. **陷阱 6：“Thompson 构造 $L(M)^*$ 时，只需把原初态标成接受态并从终态连空边回原初态即可。”**
   - **错（False）**。如果原初态有其他入边，中途绕回原初态会导致错误接受，**必须新建初态 $s$**！
7. **陷阱 7：“$\{wvw^R : w\in\{a,b\}^+,\ v\in\{a,b\}^*\}$ 和 $\{u u^R v : u,v\in\{a,b\}^+\}$ 性质相同；或者 $L_1 \circ L_2$ 正则 $\implies L_1$ 或 $L_2$ 必正则。”**
   - **全错（False）**。$\{wvw^R : w\in\{a,b\}^+,\ v\in\{a,b\}^*\} = a(a\cup b)^*a \cup b(a\cup b)^*b$ 是**正则语言**；但 $\{u u^R v : u,v\in\{a,b\}^+\}$ **非正则**（注意若改为 $\{a,b\}^*$ 则取 $u=e$ 退化为 $\{a,b\}^*$ 又变正则）。此外，取非正则 $L$ 令 $L_1 = L\cup\{e\},\ L_2 = \overline{L}\cup\{e\}$，两者均非正则但 $L_1 \circ L_2 = \Sigma^*$ 正则。
8. **陷阱 8（总复习课件 Slide 42）：“$\{w : w \text{ is a regular expression for } \{a^n b^m : n+m \le 2024\}\}$ 是有限语言。”**
   - **错（False）**。题目问的是**正则表达式字符串**的集合，而非语言本身的大小。若 $r$ 是一个合法正则表达式，则 $r,\ r\cup r,\ r\cup r\cup r, \dots$ 均等价且互异，集合是**无穷**的。

## 朋辈第 2 讲陷阱（CFG、PDA 与 CFL） {#第-3-章陷阱-cfg-与-pda}

> **一句话记住**：盯紧**强弱两版泵引理**、**CFL 补集与子集**、**DPDA≠NPDA**和**双栈 PDA = TM**。

8. **陷阱 8：“课本不带 $|vxy|\le p$ 上界的弱版 CFL 泵引理，同样可以直接证明 $\{ww\}$ 非 CFL。”**
   - **错（False）**。朋辈讲义特别点出：没有 $|vxy|\le p$ 时，总能把 $v,y$ 分别放在前后两半的对称位置使 $uv^ixy^iz \in \{ww\}$ 永远成立；必须用 CNF 推导出的**强版 $|vxy|\le p$**！
9. **陷阱 9：“文法对某个串存在两个不同的推导序列，就一定是歧义（ambiguous）文法。”**
   - **错（False）**。同一棵解析树的不同展开顺序（相似推导）不算歧义；必须有**两棵不同解析树**（或两个不同**最左推导**）。
10. **陷阱 10：“设 $L_1$ 正则、$L_3$ 是 CFL，则 $L_3 - L_1$ 的任意子集 $L_2$ 必为 CFL。”**
    - **错（False）**。$L_3 - L_1$ 本身是 CFL，但任意子集不受约束（如 $\Sigma^* - \emptyset$ 包含 $\{a^n b^n c^n\}$）。
11. **陷阱 11：“对任意 CFL $A$，总存在无穷正则子语言 $B \subseteq A$。”**
    - **错（False）**。$A$ 可能是有限语言（如 $\emptyset$），不含任何无穷子集。
12. **陷阱 12：“$\{a^m b^n c^p : m=n \text{ or } n=p \text{ or } p=m\}$ 和 $\overline{\{a^n b^n c^n\}}$ 都不是 CFL。”**
    - **错（False）**。两者都可拆成有限个 CFL（及正则语言）的**并集**，因此**都是 CFL**！
13. **陷阱 13：“DPDA 与 NPDA 等价；双栈 PDA 也与单栈 PDA 等价。”**
    - **全错（False）**。**DPDA $\subsetneq$ NPDA**（偶回文 $\{ww^R\}$ 区分）；**双栈 PDA = 图灵机**，严格强于单栈 PDA！
14. **陷阱 14：“$\{x\#y : x=y\}$ 与 $\{x\#y : x\neq y\}$ 都不是 CFL。”**
    - **错（False）**。$x=y$ 非 CFL，但 **$x\neq y$ 是 CFL**！

## 朋辈第 3–4 讲陷阱（图灵机、函数、判定问题与复杂性） {#第-4–5-章陷阱-图灵机、函数与不可判定性}

> **一句话记住**：盯紧**路径≠停机**、**原始递归≠递归**、**归约写法与方向**、**Rice 边界**、**鸽巢有界**与 **NP 含义**。

15. **陷阱 15：“图灵机状态图中每个状态都有路通往停机态 $\implies$ 对所有输入必停机。”**
    - **错（False）**。输入可能一直在环上打转；只有状态图 **无任何有向环（含自环）** 才保证必停机。
16. **陷阱 16：“任何图灵可计算的全函数都是原始递归函数。”**
    - **错（False）**。图灵可计算全函数 $\equiv$ **$\mu$-递归函数**，原始递归函数只是它的真子集（对角线函数、Ackermann 函数非 PR）。
17. **陷阱 17：“判定 $a^n b^n c^n$ 时每轮划掉一个 $a,b,c$ 立刻回左端即可正确判定。”**
    - **错（False）**。朋辈例 4.2.1 纠错：这样会错误接受 `abcabc`，划完 $c$ 后必须继续扫到右端检查不再出现 $a$ 或 $b$！
18. **陷阱 18：“复杂的递归语言（如 $\{a^n b^n c^n\}$）不可能映射归约到最简单的正则语言 $\{a\}$。”**
    - **错（False）**。朋辈 1.2 节思考题：只要 $A$ 递归，令 $f(w)$ 在 $w\in A$ 时输出 `a`、否则输出 `b`，它就是合法的可计算归约 $A \le \{a\}$！
19. **陷阱 19：“归约证明 $\overline{H} \le \text{TOT}_{\text{TM}}$（朋辈 $A_3$，对所有输入停机；注意与全接受 $\text{ALL}_{\text{TM}}$ 区分）时，可以构造 $M'(u)$ 为 `if M halts on w: loop else: halt`。”**
    - **错（False）**。朋辈 1.6 节排错：判 $M(w)$ 是否停机本身不可判定，$M(w)$ 不停机时永远进不了 `else`！必须改为**有界步数截断** `if M halts on w in u steps`。
20. **陷阱 20：“若 $A \le \overline{A}$，则 $A$ 可能是 R.E. 但非 REC 的语言；若 $L_1, L_2$ 是 R.E.，则 $L_1 \oplus L_2$ 也是 R.E.。”**
    - **全错（False）**。$A\le\overline{A} \iff \overline{A}\le A$，若 $A$ 是 R.E. 则 $\overline{A}$ 也 R.E. $\implies A$ 必 REC！且 $H \oplus \Sigma^* = \overline{H}$ 非 R.E.。
21. **陷阱 21：“用 Rice 定理可直接证明 $\{ \langle M\rangle : L(M)\text{ 有限}\}$ 非 R.E.；访问超 100 格问题也不可判定。”**
    - **全错（False）**。Rice 定理**只能证非 REC，不能证非 R.E.**（Rice–Shapiro 判 R.E. 须同时满足单调有限见证 **且** 有限见证族可有效枚举，正式证非 R.E. 从 $\overline{H}$ 归约）；限制在 100 格内由**鸽巢原理**是 **REC**！
22. **陷阱 22：“NP 表示非多项式（Non-polynomial）时间问题，包含停机问题等不可判定问题。”**
    - **错（False）**。NP 是 **Nondeterministic Polynomial（非确定性多项式）**，且 $P \subseteq NP \subseteq \text{REC}$，所有 NP 问题全部可判定！
23. **陷阱 23（总复习课件 Slide 30）：“若存在图灵机 $M$ 对每个 $x \in L$ 都停机，则 $L$ 可判定（decidable）或至少可半判定（semidecidable）。”**
    - **错（False）**。半判定必须是**双向充要条件**（Lewis 教材停机式：$x \in L \iff M \text{ halts on } x$，即 $x \notin L$ 时必不停机）。一台对**所有** $x \in \Sigma^*$ 都一步立刻停机的图灵机满足单向“对每个 $x \in L$ 都停机”，却不能区分任何 $x \in L$ 与 $x \notin L$（对不可半判定语言也成立）。
24. **陷阱 24（总复习课件 Slide 18 & 23）：“$\{\langle M\rangle : \lvert L(M)\rvert = 2024\}$ 是 R.E. 非 REC；若 $H_e \le_\tau \overline{L}$，则 $L$ 是 R.E. 非 REC。”**
    - **全错（False）**。$\lvert L(M)\rvert = 2024$ 满足 $\overline{H} \le_\tau L_{2024}$，**不是 R.E.**（只有 $\lvert L(M)\rvert > 2024$ 或 $\ge 3$ 才是 R.E. 非 REC）；由 $H_e \le_\tau \overline{L}$ 得 $\overline{H_e} \le_\tau L$，因 $\overline{H_e} \notin \text{R.E.}$，故 $L$ **不是 R.E.**。
25. **陷阱 25（Quiz 3 第 6 题）：“正则泵引理把 $\exists xyz\ \forall i$ 换成 $\forall i\ \exists xyz$ 之后变成假命题。”**
    - **错（False，原命题为 True！）**。一阶逻辑中 $(\exists u\ \forall v\ P(u,v)) \implies (\forall v\ \exists u\ P(u,v))$ 恒成立；同一个对所有 $i$ 都管用的切分 $xyz$ 对任意单个 $i$ 当然也管用（只有把 $\exists xyz$ 改成 $\forall xyz$ 才是 False，见 Quiz 3 第 5 题）。
26. **陷阱 26（Quiz 3 第 4 & 11 & 14 题）：“若 $L \in \text{R.E.}$ 且 $L \le_m \overline{H}$，则 $L$ 可以是 R.E. 非 REC（或必须有限）；$\{\text{"}M\text{"} : L(M)\text{ is uncountable}\}$ 与 $\{\text{"}M\text{"} : L(M)\text{ is semidecidable}\}$ 由 Rice 定理不可判定。”**
    - **全错（False）**。$L \le_m \overline{H} \iff \overline{L} \le_m H \implies \overline{L} \in \text{R.E.}$，结合 $L \in \text{R.E.}$ 必得 $L \in \text{REC}$（且可无穷，如 $L = \Sigma^*$）；后两者分别是空集 $\emptyset$ 与全部合法 TM 编码，均为**平凡性质**，直接可判定！
27. **陷阱 27（Quiz 3 第 3 & 21 题）：“空间限在 $\lvert w\rvert + 3$ 格的 TM 必停机（或步数 $\le \lvert w\rvert + 3$）；1-带 DTM $S$ 模拟 3-带逐层模拟 NTM 的 $D$（$O(t\cdot 2^t)$ 步）耗时 $O(t^2 \cdot 4^t)$。”**
    - **全错（False）**。$\lvert w\rvert + 3$ 格只保证其停机语言**可判定（REC）**，但仍可死循环、走指数步或识别非正则 $\{0^n 1^n\}$；3-带机 $D$ 反复复用空间仅占 **$O(t)$ 格**，故单带机 $S$ 每步只扫 $O(t)$ 格，总时间为 **$O(t^2 \cdot 2^t)$** 而非平方成 $O(t^2 \cdot 4^t)$！
28. **陷阱 28（Quiz 3 第 19–20 题）：“假设 $P \neq NP$，判图是否含 4-团是 NPC；检验给定赋值是否满足 3-CNF 是 NPC。”**
    - **全错（False）**。$k = 4$ 为常数时暴力枚举 $\binom{n}{4} = O(n^4)$ 属于 **$P$**；检验给定赋值也属于 **$P$**（在 $P \neq NP$ 下均不可能是 NPC）。相反，“$F$ 是否至少有 2 个不同满足赋值”通过 $F' = F \land (x \lor y \lor z)$ 归约是 **NPC**。
