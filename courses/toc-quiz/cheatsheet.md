# 考前一张纸速查表

::: info 使用方式
本页浓缩朋辈辅学四讲 + 郑乾课堂在 20 分钟纸质客观题小测中最常直接出题的**五大总表**，考前 10 分钟完整扫一遍即可稳住基本盘。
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
| 与正则语言求交 $L \cap R$ | ✅ | ✅ | ✅ | ✅ |
| 无穷并 $\bigcup_{i=1}^\infty L_i$ / 取任意子集 | **❌** | **❌** | **❌** | **❌** |

## 表 2：计算模型等价与不等价速查

> **一句话记住**：FA 和 TM 都不怕非确定性，**唯有 PDA 怕确定性**；多带/双向带/RAM/双栈 PDA 全等价于标准 TM，唯有**不能左移的 TM 退化回正则**。

| 模型对比 | 能力关系 | 关键原因（朋辈 + 课堂要点） |
| :--- | :---: | :--- |
| DFA vs 最小 DFA vs NFA vs RE | **完全等价（RL）** | 子集构造（指数）、Thompson 构造（多项式）、GFA 删节点、Myhill–Nerode 最小化唯一 |
| **DPDA vs NPDA** | **DPDA $\subsetneq$ NPDA** | 偶回文 $\{ww^R\}$ 需非确定性猜中点 |
| NPDA vs CFG（含 CNF） | **完全等价（CFL）** | 2 态最左推导 / Simple PDA 三元组 $\langle q,A,r\rangle$ |
| 单带 DTM vs $k$-带 vs 双向带 vs 多头 vs 二维带 vs **RAM** | **完全等价（R.E. / REC）** | $2k$ 轨模拟代价 $O(t(\lvert x\rvert +t))$；RAM 用 $k+3$ 带模拟 |
| **双栈 PDA vs 标准 TM** | **完全等价** | 左栈存头左侧纸带、右栈存右侧纸带 |
| **单向（不可左移）TM vs DFA** | **完全等价（RL）** | 写下内容无法回头再读，退化为有限状态机 |
| DTM vs NTM | **完全等价** | 3-带 DTM 按 **BFS / 迭代加深**（非 DFS！）枚举分支 |
| 无限制文法 vs TM 半判定 | **完全等价（R.E.）** | 2-带 NTM 模拟推导 / TM 转移严格反向构造文法 |
| 原始递归（PR）vs $\mu$-递归 | **PR $\subsetneq$ $\mu$-递归 $\equiv$ 全可计算** | 仅有限次循环 vs 无界 $\mu$；对角线函数 / Ackermann 非 PR |
| Turing 可枚举 vs 字典序可枚举 | **可枚举 $\equiv$ R.E.；字典序 $\equiv$ REC** | 交错模拟 vs 超过 $w$ 立刻停机拒绝 |

## 表 3：三大自动机 / 文法判定问题总表

| 问题 | DFA / 正则 | CFG / PDA | 图灵机 / 无限制文法 |
| :--- | :---: | :---: | :---: |
| 成员性 $w\in L$ | **REC** | **REC** | **R.E. 非 REC** |
| 空性 $L=\emptyset$ | **REC** | **REC** | **co-R.E. 非 R.E.** |
| 有限性 $\lvert L\rvert <\infty$ | **REC** | **REC** | **双非**（既非 R.E. 也非 co-R.E.） |
| 全集性 $L=\Sigma^*$ / 全停机 | **REC**（$\text{ALL}_{\text{DFA}}$） | **co-R.E. 非 R.E.**（$\text{ALL}_{\text{CFG}}$） | **双非**（$\text{ALL}_{\text{TM}}$ 全接受 / $\text{TOT}_{\text{TM}}$ 全停机） |
| 等价性 $L_1=L_2$ | **REC** | **co-R.E. 非 R.E.** | **双非** |
| 交集空性 $L_1\cap L_2=\emptyset$ | **REC** | **co-R.E. 非 R.E.** | **co-R.E. 非 R.E.** |

## 表 4：高频语言归属速查（看到直接秒判） {#表-3-高频语言归属速查-看到直接秒判}

| 语言 | 准确分类 | 秒判理由 |
| :--- | :---: | :--- |
| $\{w \in \{0,1\}^* : \#_{01}(w) = \#_{10}(w)\}$、$\{wvw^R : w\in\{a,b\}^+\}$、$\{1^k y : \#_1(y)\ge k\}$ | **RL** | 首末相同 / $\lvert w\rvert =1$ / $k=1$ 存在性退化 |
| $\{a^i b^j c^k : i+j \not\equiv k \pmod 3\}$、二进制模 3 余数 | **RL** | 有限余数并集 / 模 3 状态机 |
| $\{a^n b^n\}$、$\{ww^R\}$、$\{x\#y : x\neq y\}$、$\overline{\{a^n b^n c^n\}}$、$\{a^m b^n c^k d^l : m+n=k+l\}$ | **CFL 非 RL** | 单栈可配对/拆并集/交正则 |
| $\{a^n b^n c^n\}$、$\{ww\}$、$\{a^i b^j c^i d^j\}$、$\{a^i b^j c^k : j=\max(i,k)\}$、$\{a^p : p\text{ 素数}\}$ | **REC 非 CFL** | 强版 CFL 泵引理（$\lvert vxy\rvert \le p$） |
| $\{\langle D\rangle : \langle D\rangle\notin L(D)\}$、$\{\langle M\rangle : \text{空输入访超 }100\text{ 格}\}$、$\{\langle M\rangle : \exists w\text{ 于 }1000\text{ 步停}\}$ | **REC** | TM 模拟 DFA / 鸽巢有限格局 / 有限步枚举 |
| $H, H_1, H_e, \text{SOME}_{\text{TM}}, \{\langle M\rangle : \lvert L(M)\rvert \ge 3\}, \{\langle M_1,M_2\rangle : L_1\cap L_2\neq\emptyset\}$ | **R.E. 非 REC** | 单调有限见证且见证族可有效枚举；$H\le L$ |
| $\overline{H}, \overline{H_1}, \text{EMPTY}_{\text{TM}}, \{\langle M\rangle : \lvert L(M)\rvert \le 3\}, \text{ALL}_{\text{CFG}}, \text{EQ}_{\text{CFG}}$ | **co-R.E. 非 R.E.** | 补集 R.E. 但自身非 REC |
| $\text{TOT}_{\text{TM}}\ (A_3\text{ 全停机}), \text{ALL}_{\text{TM}}\ (L=\Sigma^*), \text{EQ}_{\text{TM}}, \text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}, R_{\text{TM}}, \text{CF}_{\text{TM}}, \text{REC}_{\text{TM}}$ | **双非** | $\overline{H}\le L$ 且 $\overline{H}\le\overline{L}$ |

## 表 5：可数性与复杂性速查 {#表-4-可数性一句话速查}

- **可数无穷**：$\Sigma^*$、所有 DFA/CFG/TM、所有 RL/CFL/REC/R.E. 语言、所有 PR 与 $\mu$-递归函数。
- **不可数**：$2^{\Sigma^*}$（$|\Sigma|\ge 1$）、$\mathbb{R}$、所有数值函数 $\mathbb{N}\to\mathbb{N}$、所有非 RL/非 CFL/非 REC/非 R.E. 语言集合。
- **复杂性**：$P \subseteq NP \subseteq \text{REC}$（$NP$ 是**非确定性**多项式，绝不是非多项式！）；$A,B\in P\Rightarrow AB,\overline{A}\in P$；$A,B\in NP\Rightarrow AB\in NP$；NPC 代表：SAT、极大团、顶点覆盖。
