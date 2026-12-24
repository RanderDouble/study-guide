# 考前一张纸速查表

::: info 使用方式
本页浓缩第 1–5 章在 20 分钟纸质客观题小测中最常直接出题的**四大总表**与**秒杀口诀**，建议考前 10 分钟完整扫一遍。
:::

## 表 1：四大语言类封闭性总矩阵

> **一句话记住**：正则和递归**全封闭**；CFL 丢了**交与补**（但保留**交正则**）；R.E. 只丢了**补**（随之丢了差与对称差）。

| 运算 | 正则语言（RL） | 上下文无关（CFL） | 递归语言（REC） | 递归可枚举（R.E.） |
| :--- | :---: | :---: | :---: | :---: |
| 并 $L_1 \cup L_2$ | ✅ | ✅ | ✅ | ✅ |
| 连接 $L_1 L_2$ | ✅ | ✅ | ✅ | ✅ |
| 克林星号 $L^*$ | ✅ | ✅ | ✅ | ✅ |
| 逆序 $L^R$ | ✅ | ✅ | ✅ | ✅ |
| **交 $L_1 \cap L_2$** | ✅ | **❌** | ✅ | ✅ |
| **补 $\overline{L}$** | ✅ | **❌** | ✅ | **❌** |
| **差 $L_1 - L_2$** | ✅ | **❌**（仅 $L - R$ 封闭） | ✅ | **❌** |
| **对称差 $L_1 \oplus L_2$** | ✅ | **❌** | ✅ | **❌** |
| 与正则语言求交 $L \cap R$ | ✅ | ✅ | ✅ | ✅ |
| 无穷并 $\bigcup_{i=1}^\infty L_i$ | **❌** | **❌** | **❌** | **❌**（注：仅可计算索引的 R.E. 无穷并才 R.E.） |
| 取任意子集 $A \subseteq L$ | **❌** | **❌** | **❌** | **❌** |

## 表 2：计算模型等价与不等价速查

> **一句话记住**：FA 和 TM 都不怕非确定性，**唯有 PDA 怕确定性**；多带/双向带/双栈 PDA 全部等价于标准 TM，唯有**不能左移的 TM 退化回正则**。

| 模型对比 | 能力关系 | 关键原因 |
| :--- | :---: | :--- |
| DFA vs NFA vs $\varepsilon$-NFA vs 正则表达式 | **完全等价（RL）** | 子集构造（至多 $2^{|K|}$ 态）、GFA 删节点 |
| **DPDA vs NPDA** | **DPDA $\subsetneq$ NPDA** | 偶回文 $\{ww^R\}$ 需非确定性猜中点 |
| NPDA vs CFG | **完全等价（CFL）** | 模拟最左推导 / Simple PDA 三元组非终结符 |
| 单带 DTM vs $k$-带 TM vs 双向带 vs 多头 vs 二维带 vs RAM | **完全等价（R.E. / REC）** | 单带多轨模拟，代价 $O(t(|x|+t))$（慢但能力不变） |
| **双栈 PDA vs 标准 TM** | **完全等价** | 左栈存头左侧纸带、右栈存右侧纸带 |
| **单向（不可左移）TM vs DFA** | **完全等价（RL）** | 无法回头读取写下的信息，退化为有限状态 |
| DTM vs NTM | **完全等价** | 3-带 DTM 按 **BFS**（非 DFS！）枚举计算树 |
| 无限制文法 vs TM 半判定 | **完全等价（R.E.）** | 2-带 NTM 模拟推导 / TM 转移严格反向构造文法 |
| 原始递归函数（PR）vs $\mu$-递归函数 | **PR $\subsetneq$ $\mu$-递归 $\equiv$ 递归函数** | 对角线函数 / Ackermann 函数可计算但非 PR |
| Turing 可枚举 vs 字典序可枚举 | **可枚举 $\equiv$ R.E.；字典序 $\equiv$ REC** | 交错模拟（Dovetailing）vs 超过 $w$ 即可停机拒绝 |

## 表 3：高频语言归属速查（看到直接秒判）

| 语言 | 准确分类 | 秒判理由 |
| :--- | :--- | :--- |
| $\{w \in \{0,1\}^* : \#_{01}(w) = \#_{10}(w)\}$ | **正则（RL）** | 等价于首末字符相同（含空串与单字符） |
| $\{w v w^R : w \in \{a,b\}^+,\ v \in \{a,b\}^*\}$ | **正则（RL）** | 存在性条件只需取 $|w|=1$，即首末字符相同 |
| $\{1^k y : y \in \{0,1\}^*,\ \#_1(y) \ge k,\ k\ge 1\}$ | **正则（RL）** | 只需取 $k=1$，即 $1(0\cup 1)^*1(0\cup 1)^*$ |
| $\{a^i b^j c^k : i+j+k \equiv 0 \pmod{2026}\}$ | **正则（RL）** | 模 2026 有限余数环即可计数 |
| $\{a^n b^n : n\ge 0\}$、$\{w : \#_a(w)=\#_b(w)\}$、$\{ww^R\}$ | **CFL 但非 RL** | 需无界栈配对一次；正则泵引理或交 $a^*b^*$ 反证 |
| $\{x\#y : x,y\in\{0,1\}^*,\ x \neq y\}$ | **CFL 但非 RL** | 拆成“长度不等”$\cup$“某位不同”，单栈可非确定核对 |
| $\{a^i b^j c^k : i=j \text{ or } j=k\}$ | **CFL 但非 RL** | 两个 CFL 的并集 |
| $\{a^n b^n c^n\}$、$\{ww\}$、$\{a^i b^j c^k : j=\max(i,k)\}$、$\{a^p : p\text{ 素数}\}$ | **REC 但非 CFL** | CFL 泵引理反证（单栈无法同时匹配三段或正向复制） |
| $\{\langle D\rangle : D\text{ 是 DFA 且 } \langle D\rangle \notin L(D)\}$ | **REC 但非 RL** | 对角化证非 RL；TM 直接模拟 DFA 必停机故 REC |
| $\{\langle M\rangle : M\text{ 从空输入访问超过 }100\text{ 格}\}$ | **REC** | 100 格内格局总数有限，鸽巢原理有限步必判定 |
| $\{\langle M\rangle : \exists w,\ M\text{ 在 }1000\text{ 步内停机}\}$ | **REC** | 1000 步最多读前 1000 格，有限枚举必判定 |
| $H$、$H_1$、$H_e$、$\text{SOME}_{\text{TM}}$、$\{\langle M_1,M_2\rangle : L(M_1)\cap L(M_2)\neq\emptyset\}$、$\{\langle M,A\rangle : L(M)\cap L(A)\neq\emptyset\}$ | **R.E. 但非 REC** | 交错模拟找一个正例即停机；$H \le L$ 证非 REC |
| $\overline{H}$、$\overline{H_1}$、$\text{EMPTY}_{\text{TM}}$、$\text{ALL}_{\text{CFG}}$、$\text{EQ}_{\text{CFG}}$、$\{\langle G_1,G_2\rangle : L(G_1)\cap L(G_2)=\emptyset\}$ | **co-R.E. 但非 R.E.** | 补集是 R.E. 但本身非 REC |
| $\text{ALL}_{\text{TM}}$、$\text{EQ}_{\text{TM}}$、$\text{FIN}_{\text{TM}}$、$\text{INF}_{\text{TM}}$、$\text{REG}_{\text{TM}}$、$\text{CFL}_{\text{TM}}$、$\text{REC}_{\text{TM}}$ | **非 R.E. 且非 co-R.E.** | $\overline{H} \le L$ 且 $\overline{H} \le \overline{L}$ |

## 表 4：可数性一句话速查

- **可数无穷**：$\mathbb{N}$、$\mathbb{Z}$、$\mathbb{Q}$、$\Sigma^*$（$|\Sigma|\ge 1$）、所有 DFA / NFA / CFG / PDA / TM、所有 RL / CFL / REC / R.E. 语言、所有原始递归函数、所有 $\mu$-递归函数。
- **不可数**：$\mathbb{R}$、$2^{\mathbb{N}}$、$\{0,1\}^\omega$、$2^{\Sigma^*}$（$|\Sigma|\ge 1$）、所有数值函数 $\mathbb{N}^k \to \mathbb{N}$、所有非正则/非 CFL/非 REC/非 R.E. 语言的集合（不可数减去可数仍不可数！）。
