# 图灵机理论基础与可计算函数

::: info 本章核心清单（朋辈第 3 讲主线 + 课堂补充 · 考试占分大头！）
1. 熟练掌握 **DTM 五元组**、左端 $\triangleright$ 约束、基本机记号及 **Copy 机 $C$、Shift 机 $S_\to$** 两大经典组合机原理。
2. 掌握**无限制文法（例 4.6.2 $a^nb^nc^n$）**、**判定（REC）vs 半判定（R.E.）**及闭包差异，看懂 **例 4.2.1 判定 $a^nb^nc^n$ 的经典 `abcabc` 排错**。
3. 掌握数值函数完整体系：**朋辈原始递归（PR）积木库**、**无界最小化 $\mu$ 与 $\mu$-递归函数**、以及“REC $\leftrightarrow$ 全可计算 $\leftrightarrow \mu$-递归；PR 更弱”的核心等价三角。
4. 掌握图灵机所有扩展模型（**多带、双向带、多头、二维带、RAM 随机访问机、NTM**）的等价模拟方法，补齐课堂**多带模拟代价 $O(t(|x|+t))$**、**状态图停机辨析**与**单向不可左移 TM = 正则**。
:::

::: tip 本章回听定位（2026-11-28 朋辈辅学 · 1:05:05）
- `01:05` 图灵机定义 · `05:15` 操作实例（Copy/Shift 等） · `10:02` 无限制文法 · `14:41` 判定、半判定与递归语言 · `18:18` 构造判定器 · `23:24` 原始递归函数 · `34:15` $\mu$-递归函数 · `40:16` 多带机等价性 · `45:36` 其他模型的等价模拟（另见 `2026-10-24` 前瞻 `25:35` 可计算性、`36:21` 等价模型与函数）。
:::

## 1. 确定性图灵机（DTM）与经典组合机 {#标准图灵机、格局与组合机追踪}

> **一句话记住**：图灵机 = DFA + 一条可自由读写、可左右移动的无限纸带；读到左端标记 $\triangleright$ 只能右移且不能覆盖它。

- **五元组** $M = (K, \Sigma, \delta, s, H)$：$\Sigma$ 含左端标记 $\triangleright$ 和空白符 $\sqcup$；$\delta: (K - H)\times\Sigma \to K \times (\{\leftarrow, \rightarrow\} \cup (\Sigma - \{\triangleright\}))$，且 $\delta(q, \triangleright) = (p, \rightarrow)$；进入停机状态集 $H \subseteq K$ 立即停止。
- **配置与初始格局**：$(q, \triangleright w_1 \underline{a_1} u_1)$（也可写作 $(q, \triangleright w_1 a_1, u_1)$，读写头指在第二分量的最后一个字符）。对输入 $w \in \Sigma_0^*$，标准初始配置为 $(s, \triangleright\underline{\sqcup}w)$（小测若另行指定起始位置以题干为准）。
- **基本组合机记号（朋辈 1.2）**：
  - $M_a$（简记 $a$）：当前格写入 $a$（若在 $\triangleright$ 上则先右移再写）；$L, R$：左/右移一格；
  - $L_\sqcup, R_\sqcup$：向**左/右至少移一格**，停在第一个空白格 $\sqcup$；$L_{\bar\sqcup}, R_{\bar\sqcup}$：向**左/右至少移一格**，停在第一个非空符上。
- **两大必会组合机（朋辈 1.2 例题）**：
  - **Copy 机 $C$**（$\sqcup w \underline{\sqcup} \to \sqcup w \sqcup w \underline{\sqcup}$）：先 $L_\sqcup$ 回到左空格、$R$ 扫当前字符 $a$；用 $\sqcup$ 暂擦当前格作为“书签”，经 $R_\sqcup^2$ 跨过两道空格到副本末尾写 $a$，再经 $L_\sqcup^2$ 找回书签恢复 $a$，全部搬完后 $R_\sqcup$ 停在副本右空格。
  - **右移机 Shift $S_\to$**（$\sqcup w \underline{\sqcup} \to \sqcup\sqcup w \underline{\sqcup}$）：**从右往左搬**（避免覆盖未搬字符！），每步左移读字符 $a$，右移写 $a$ 再左移，撞到左端 $\sqcup$ 后把旧首字符位置擦成 $\sqcup$，再 $R_\sqcup$ 停在新串右空格。

<Walkthrough title="图灵机读图实战：二进制加一进位机（Quiz 2 第 14 题）" :steps="[
  '输入纸带：0w（w 为正整数 x 的二进制，例如 x=5 即 0101），读写头从最左 0 启动，状态 q0。',
  '阶段 1（q0 向右扫到末尾）：遇 0 或 1 保持不变向右移，直到读到右侧空白 ⊔，左移一步进入 q1（指向最低位 1）。',
  '阶段 2（q1 从低位向左进位）：遇 1 改 0 并继续左移（连续进位）；遇首个 0 时改 1 并左移进入 q2（0101 → 0110）。',
  '阶段 3（q2 回到最左停机）：一路向左跳过 0、1 不改符号，撞到左侧空白后右移停机于 h。纸带结果 0110 = 6 = x + 1！'
]">
<div class="dia"><svg viewBox="0 0 560 170" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-tm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-">
    <rect x="40" y="18" width="44" height="36" class="cell"/><text x="62" y="41" text-anchor="middle" font-size="13">⊔</text>
    <rect x="84" y="18" width="44" height="36" class="cell"/><text x="106" y="41" text-anchor="middle" font-size="13">0</text>
    <rect x="128" y="18" width="44" height="36" class="cell"/><text x="150" y="41" text-anchor="middle" font-size="13">1</text>
    <rect x="172" y="18" width="44" height="36" class="cell"/><text x="194" y="41" text-anchor="middle" font-size="13" data-show="1-2">0</text><text x="194" y="41" text-anchor="middle" font-size="13" font-weight="bold" data-show="3-">1</text>
    <rect x="216" y="18" width="44" height="36" class="cell"/><text x="238" y="41" text-anchor="middle" font-size="13" data-show="1-2">1</text><text x="238" y="41" text-anchor="middle" font-size="13" font-weight="bold" data-show="3-">0</text>
    <rect x="260" y="18" width="44" height="36" class="cell"/><text x="282" y="41" text-anchor="middle" font-size="13">⊔</text>
    <text x="320" y="34" font-size="12" class="atxt">输入 0101 (x=5)</text>
    <text x="320" y="51" font-size="12" class="atxt">输出 0110 (x+1=6)</text>
  </g>
  <g data-show="1-" data-hl="1">
    <circle cx="80" cy="115" r="24" class="node"/><text x="80" y="120" text-anchor="middle" font-size="13" font-weight="bold">q0</text>
  </g>
  <g data-show="2-" data-hl="2">
    <line x1="104" y1="115" x2="205" y2="115" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="155" y="106" text-anchor="middle" font-size="11">⊔→⊔, L</text>
    <circle cx="230" cy="115" r="24" class="node"/><text x="230" y="120" text-anchor="middle" font-size="13" font-weight="bold">q1</text>
  </g>
  <g data-show="3-" data-hl="3">
    <line x1="254" y1="115" x2="355" y2="115" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="305" y="106" text-anchor="middle" font-size="11">0→1, L</text>
    <circle cx="380" cy="115" r="24" class="node"/><text x="380" y="120" text-anchor="middle" font-size="13" font-weight="bold">q2</text>
  </g>
  <g data-show="4-" data-hl="4">
    <line x1="404" y1="115" x2="485" y2="115" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="445" y="106" text-anchor="middle" font-size="11">⊔→⊔, R</text>
    <circle cx="510" cy="115" r="24" class="node hl"/><text x="510" y="120" text-anchor="middle" font-size="13" font-weight="bold">h</text>
  </g>
</svg></div>
</Walkthrough>

## 2. 无限制文法、REC vs R.E. 与经典 $a^n b^n c^n$ 排错 {#判定-recursive-与半判定-r-e-的核心边界}

> **一句话记住**：无限制文法 $\equiv$ R.E. 语言；判定（REC）要求所有输入必停机，半判定（R.E.）允许非成员死循环——因此 **R.E. 对补不封闭**，且 **$L$ 递归 $\iff L$ 与 $\overline{L}$ 均 R.E.**！

### 2.1 无限制文法（Unrestricted Grammar，朋辈 1.3）

四元组 $G = (V, \Sigma, R, S)$，规则 $\alpha \to \beta$ 只要求**左部 $\alpha$ 至少含一个非终结符**（右部可为空串 $e$）。
- **等价定理**：语言 $L$ 可由无限制文法生成 $\iff L$ 是 **R.E. 语言**（2 带 NTM 模拟推导；反之把停机时清空纸带的 TM 转移**严格反向**写成文法规则）。
- **例 4.6.2（生成 $\{a^n b^n c^n : n\ge 1\}$ 三步走）**：
  1. 生成等量大写串：$S \to ABCS \mid T_c$；
  2. 冒泡调序：$CA \to AC,\ BA \to AB,\ CB \to BC$（把所有 $A$ 排前、$B$ 排中、$C$ 排后）；
  3. 标志位从右向左转小写：$CT_c \to T_c c \mid T_b c$，$BT_b \to T_b b \mid T_a b$，$AT_a \to T_a a$，$T_a \to e$（若提前变标志位会残余未转大写符而卡死，自动保证正确性！）。

### 2.2 判定（REC）vs 半判定（R.E.）与例 4.2.1 经典 Bug

| 维度 | 递归语言（REC / Decidable） | 递归可枚举语言（R.E. / Semidecidable） |
| :--- | :--- | :--- |
| 停机行为 | $w\in L \to y$，$w\notin L \to n$（**总停机**） | $w\in L \to$ 接受，$w\notin L \to$ 拒绝或**死循环 $\uparrow$** |
| 封闭运算 | $\cup, \cap, \cdot, *, \text{补}, \text{差}, \oplus$ 全封闭 | $\cup, \cap, \cdot, *$ 封闭；**补、差、$\oplus$ 不封闭** |
| 合并多台机器 | 判定器可顺序组合、可反转 $y/n$ | 并集必须**交错模拟**（顺序跑第一台卡死会饿死第二台）；**交集可串行**；绝不可互换接受/拒绝态求补 |

::: warning 朋辈例 4.2.1 经典排错：判定 $a^n b^n c^n$ 为什么初版会误接受 `abcabc`？
- **初版错误思路**：每轮从左扫一个 `a` 改成 `d`、扫一个 `b` 改成 `d`、扫一个 `c` 改成 `d`，然后立刻 $L_\sqcup$ 回到最左开启下一轮。——缺陷：对 **`abcabc`**，第一轮划掉前三个 `abc` 后没检查后面就回去了，第二轮又划掉后三个 `abc`，居然错误接受了！
- **修正方法**：每轮划掉一个 `c` 后**不能马上回头**，必须继续向右扫描检查剩余部分只能含 `c` 和 `d`（一旦遇到 `a` 或 `b` 立刻进拒绝态 `n`！），扫到右端 $\sqcup$ 后才 $L_\sqcup$ 回到最左！
:::

## 3. 数值函数、原始递归完整积木库与 $\mu$-递归 {#无限制文法、原始递归函数与-递归函数}

> **一句话记住**：**递归语言 $\leftrightarrow$ TM 可判定 $\leftrightarrow$ 全可计算函数（$\mu$-递归）**；**递归可数语言 $\leftrightarrow$ TM 半可判定 $\leftrightarrow$ 部分可计算函数**；而**原始递归函数（PR）真弱于 $\mu$-递归**！

### 3.1 原始递归函数（Primitive Recursive, PR，朋辈 1.4）

由三类**基本函数**——零函数 $\text{zero}_k(\vec{x})=0$、投影函数 $\text{id}_{k,j}(\vec{x})=x_j$、后继函数 $\text{succ}(n)=n+1$——经有限次**复合**与**原始递归**（$f(\vec{x},0)=g(\vec{x})$，$f(\vec{x},m+1)=h(\vec{x},m,f(\vec{x},m))$，本质是有固定次数的 `for` 循环，必总停机）构造得到。

**期末证明 PR 必备完整积木库（均已证为 PR，考试可直接组合）**：

| 类别 | 积木函数与定义公式 |
| :--- | :--- |
| **算术** | `plus`, `mult`, `exp`, `fact`；前驱 `pred(0)=0, pred(n+1)=n`；截断减法 `m ∼ n = max(m−n, 0)`；`min(m,n) = m ∼ (m∼n)`；`max(m,n) = m + (n∼m)`；`|m−n| = (m∼n) + (n∼m)` |
| **谓词与分段** | `iszero(0)=1, iszero(n+1)=0`；`sgn(n) = 1 ∼ iszero(n)`；`ge(m,n) = iszero(n∼m)`；`eq(m,n) = ge(m,n)·ge(n,m)`；逻辑 `¬p = 1∼p`、`p∧q = p·q`、`p∨q = sgn(p+q)`；**分段** `f(x) = p(x)g(x) + (1∼p(x))h(x)` |
| **除法与取位** | 余数 `rem(m,n)`、整数商 `div(m,n)`；$p$ 进制从右第 $k$ 位 `digit(k,n,p) = div(rem(n, pᵏ), pᵏ∼¹)` |
| **有界求和/积/量词** | 有界求和 $S_f(\vec{x}, B(\vec{x})) = \sum_{i=0}^{B(\vec{x})} f(\vec{x},i)$、有界求积 $P_f$；存在量词 $\text{sgn}(S_p)$、全称量词 $P_p$；整除 `divides(d,n) = sgn(d)·iszero(rem(n,d))`；约数个数 $D(n)=\sum_{d=0}^n \text{divides}(d,n)$；**素数判断** `prime(n) = ge(n,2)·eq(D(n),2)` |

### 3.2 $\mu$-递归函数与 PR $\subsetneq$ REC 证明

- **最小化算子（Minimization）**：$f(\vec{x}) = \mu m[g(\vec{x}, m) = 1]$（找满足条件的最小自然数 $m$；等价于无界 `while` 循环）。若对所有 $\vec{x}$ 总存在这样的 $m$，称 $g$ **可最小化**。
- **$\mu$-递归函数**：基本函数 + 复合 + 原始递归 + 对**可最小化**函数的最小化。它与**图灵可计算的全函数（Recursive Functions）完全等价**！
- **为什么 PR 严格弱于 $\mu$-递归？（12 月 1 日课堂重点）**：原始递归构造式都是有限串，因此全部一元 PR 函数可排成可数序列 $f_0, f_1, f_2, \dots$；用对角线定义 $g(n) = f_n(n) + 1$，则 $g$ 显然图灵可计算，但与任何 $f_k$ 都不同，故 $g$ **可计算但非原始递归**（另一著名例子是 Ackermann 函数）！

## 4. 图灵机扩展、RAM、NTM 与课堂高频辨析 {#图灵机扩展、ntm-与多带模拟时间代价}

> **一句话记住**：所有结构加强版（多带、双向带、多头、二维带、RAM、双栈 PDA、NTM）全部与标准单带 DTM **能力等价**，但速度不等价；只有**禁止左移**会退化回正则语言！

| 扩展模型 | 模拟回标准图灵机的核心构造 | 关键考法 |
| :--- | :--- | :--- |
| **$k$-带 TM** | 单带划成 **$2k$ 条轨道**（$k$ 条存内容 + $k$ 条 0/1 标读写头位置） | 单带模拟时间代价 **$O(t(\lvert x\rvert +t))$**（Quiz 2 Q20：$t=n^2,\lvert x\rvert \le n^3 \Rightarrow \Theta(n^5)$；头限前 $n$ 格 $\Rightarrow \Theta(n^3)$） |
| **双向无限带** | 从原点对折，等价于 **2-带 TM** | 能力等价 |
| **$k$-读写头单带** | 划成 **$k+1$ 条轨道**（1 条数据 + $k$ 条头标记） | 能力等价 |
| **二维纸带** | 从左上角沿**反对角线编号**映射到一维带 | 能力等价 |
| **随机访问机（RAM）**（朋辈 1.5） | $k$ 个寄存器 + 指令序列 $\Pi$，用 **$k+3$ 带 TM** 模拟（带 1 输入输出、带 2 存内存对 $(i, E(a_i))$、带 3..$k+2$ 存 $k$ 寄存器、带 $k+3$ 临时寄存器） | 证明现代冯·诺依曼计算机的能力上限就是图灵机！ |
| **非确定性 TM（NTM）**（朋辈 1.6） | **3-带 DTM + 迭代加深 / BFS**（带 1 存原输入、带 2 模拟带、带 3 决策地址带；绝不能用 DFS，防死循环分支卡死！） | 区分三种任务：半判定（存一停机）、判定（**全停**且存一接受）、算函数（**全停且输出一致**）！ |

::: danger 课堂补充 3 大客观题杀手（Quiz 2 第 13、16 题 & 25–26 回忆）
1. **状态图路径 ≠ 能到达 / 能停机**：接受态不可达 $\implies L(M)=\emptyset$（✅）；状态图无任何有向环（含自环）$\implies$ 全输入必停机（✅）；但“存在到接受态的路径”或“每个状态都有路去停机态”均**不保证**能到达或必停机（❌）！
2. **交错模拟 + 计数函数 $c(n)$（Quiz 2 第 16 题）**：已知 $L$ 是 R.E. 且长度为 $n$ 的成员数 $c(n)$ 可计算 $\implies L$ **可判定**！（枚举全部 $2^n$ 个串交错跑半判定器，凑满 $c(n)$ 个停机串立刻停机给答案！）
3. **读写头不能左移的图灵机 = 正则语言**：写下内容永远读不到，退化为有限状态机！
:::

<SectionPractice section="turing" />
