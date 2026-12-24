# 图灵机与可计算函数

::: info 本章核心清单
1. 熟练读懂**标准单带图灵机**的格局、左端边界 $\triangleright$ 约束与**组合图灵机**记号（$R, L, R_\sqcup, L_\sqcup, R_{\bar\sqcup}, L_{\bar\sqcup}$）。
2. 彻底分清**判定（Decide / 递归语言 REC）**与**半判定（Semidecide / 递归可枚举语言 R.E.）**的定义、封闭性差异以及 $L, \overline{L}$ 均 R.E. $\iff L$ 递归定理。
3. 掌握**多带、双向带、多头、二维带、非确定性图灵机（NTM）**与标准图灵机的**能力等价性**、**BFS 模拟**原理，以及多带模拟的**时间代价** $O(t(|x|+t))$。
4. 理解**无限制文法（Unrestricted Grammar）$\equiv$ R.E.**、**原始递归函数（PR）$\subsetneq$ 递归函数 $\equiv \mu$-递归函数**的层次关系与经典构造。
:::

## 标准图灵机、格局与组合机追踪

> **一句话记住**：图灵机就是“DFA + 一条可读可写、能左右移动、右侧无限延伸的纸带”；读图追踪时盯紧**起始读写头位置、状态转移、写符号与移动方向**。

**标准确定性图灵机（DTM）**是五元组 $M = (K, \Sigma, \delta, s, H)$：
- 字母表 $\Sigma$ 包含两个特殊符号：**左端标记 $\triangleright$**（不能被覆盖，读到 $\triangleright$ 必须右移，防止头掉出左边界）与**空白符 $\sqcup$**。输入字母表 $\Sigma_0 = \Sigma - \{\triangleright, \sqcup\}$。
- 转移函数 $\delta : (K - H) \times \Sigma \to K \times (\{\leftarrow, \rightarrow\} \cup (\Sigma - \{\triangleright\}))$。进入**停机状态集 $H \subseteq K$** 后立刻停止（不再有任何出边）。
- **初始格局**：对输入 $w \in \Sigma_0^*$，固定为 $(s, \triangleright \underline{\sqcup} w)$（读写头指在 $w$ 左侧第一个空白格上；注：部分小测题如 Quiz 2 第 14、19 题会在题干中显式指明读写头初始在最左输入符号上，一切以题干为准！）。

### 常用基本机与组合图灵机（Combined TM）

考试画大型图灵机时使用简记模块（箭头上标符号表示“模块停机后读写头正指着该符号时走哪条分支”）：
- $a$（即 $M_a$）：在当前格写入符号 $a$ 并停机；
- $L, R$：读写头左移 / 右移一格；
- $R_\sqcup, L_\sqcup$：向**右/左至少移动一格**，直到停在第一个空白格 $\sqcup$；
- $R_{\bar\sqcup}, L_{\bar\sqcup}$：向**右/左至少移动一格**，直到停在第一个非空白符号上。

<Walkthrough title="图灵机读图实战：二进制加一进位机（Quiz 2 第 14 题）" :steps="[
  '输入纸带：0w（w 为正整数 x 的二进制，例如 x=5 即 0101），读写头从最左 0 启动，状态 q0。',
  '阶段 1（q0 向右扫到末尾）：遇 0 或 1 均保持不变向右移，直到读到右侧空白 ⊔，左移一步进入 q1（此时指向最低位 1）。',
  '阶段 2（q1 从低位向左进位）：遇 1 就改成 0 并继续左移（连续进位）；遇到第一个 0 时，把它改成 1 并左移进入 q2（进位结束！0101 变为 0110）。',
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
    <circle cx="510" cy="115" r="24" class="hl"/><text x="510" y="120" text-anchor="middle" font-size="13" font-weight="bold">h</text>
  </g>
</svg></div>
</Walkthrough>

::: danger 高频陷阱：图灵机状态图路径 ≠ 能到达 / 能停机（Quiz 2 第 13 题）
设 $M$ 是初态非停机态的图灵机，只看它的有向状态转移图：
- **接受态从初态完全不可达 $\implies L(M) = \emptyset$**：**正确！** 连图上的路径都没有，自然不可能被任何输入走到。
- **状态图无任何有向环（含自环）$\implies$ 所有输入必然停机**：**正确！** 每走一步必须进入一个从未去过的新状态，至多 $|K|-1$ 步必达停机态。
- **存在从初态到接受态的路径 $\implies$ 至少接受一个串**：**错误！** 图上有路但可能受纸带内容矛盾限制（比如第一步必须写 `1`、第二步要求读 `0`）而永远走不通。
- **每个状态都有路通往停机态 $\implies$ 每个输入都停机**：**错误！** 机器可能在某条环路上一直打转，永远不拐进通向停机态的岔路。
:::

## 判定（Recursive）与半判定（R.E.）的核心边界

> **一句话记住**：判定器对**所有输入必停机**（给 `y` 或 `n`）；半判定器只保证成员停机接受，非成员可能死循环——因此 **R.E. 对补不封闭**，且合并两台半判定器必须**交错并行（Dovetailing）**！

| 性质 | 递归语言（Recursive / Decidable） | 递归可枚举语言（R.E. / Semidecidable） |
| :--- | :--- | :--- |
| 成员 $w \in L$ | 停机于 $y$ | 停机并接受（教材常简化为停机于 $h$） |
| 非成员 $w \notin L$ | **停机**于 $n$ | 停机拒绝 **或永不停机（$\uparrow$）** |
| 封闭运算 | $\cup, \cap, \cdot, *, \text{补}, \text{差}, \oplus$ **全封闭** | $\cup, \cap, \cdot, *$ 封闭；**补、差、对称差 $\oplus$ 不封闭** |
| 关键桥梁定理 | **$L$ 是递归语言 $\iff L$ 与 $\overline{L}$ 都是 R.E. 语言**（逆否：$L$ 非递归且 $L$ 是 R.E. $\implies \overline{L}$ 非 R.E.！） | 任何图灵机 $M$ 都必然半判定某个语言 $L(M)$（哪怕 $L(M)=\emptyset$） |

### 判定与半判定的 4 个经典构造辨析（Quiz 2 第 16、17 题）

1. **从 $L$ 的判定器构造 $L^*$ 的判定器**：**可行！** 对长度为 $n$ 的输入 $w$，将其切分为子串的方案数有限（$2^{n-1}$ 种），逐一调用 $L$ 的判定器检查每一段即可，必然停机。
2. **把 $L$ 的半判定器接受/拒绝态互换去半判定 $\overline{L}$**：**错误！** 对原本死循环的非成员 $w \notin L$，互换终态后它依然死循环，无法接受 $w$！
3. **串行跑 $M_1$（半判定 $L_1$）不接受再跑 $M_2$（半判定 $L_2$）去半判定 $L_1 \cup L_2$**：**错误！** 若 $w \in L_2 - L_1$ 且 $M_1(w)$ 死循环，则永远轮不到运行 $M_2$！正确做法是**交错运行**（各走一步轮流推进）。
4. **已知 $L$ 半可判定且“长度为 $n$ 的成员个数 $c(n)$ 可计算” $\implies L$ 可判定（Quiz 2 第 16 题）**：**正确！** 对输入 $w$（长 $n$），先算出 $c(n)$，再对所有 $2^n$ 个长度为 $n$ 的串**交错模拟** $L$ 的半判定器；一旦累计有恰 $c(n)$ 个串停机接受，剩下的串绝不可能再停机，立刻停机判定 $w \in L$ 或 $w \notin L$！

## 图灵机扩展、NTM 与多带模拟时间代价

> **一句话记住**：多带、双向无限带、多读写头、二维纸带、随机访问机（RAM）乃至**非确定性图灵机（NTM）**，全部与标准单带 DTM **计算能力完全等价**，但**运行速度不等价**！

- **单带模拟 $k$-带 TM**：把单带划分为 $2k$ 条轨道（$k$ 条存内容，$k$ 条用标记记录读写头位置）。若 $k$-带 TM 在输入 $x$ 上用 $t$ 步停机，单带模拟每一步需来回扫描所有已访问格子（长度至多 $|x|+t$），总时间代价为：
  $$T_{\text{1-tape}} = O\big(t \cdot (|x| + t)\big)$$
  - **Quiz 2 第 20 题实算**：设 2-带 TM 运行至多 $n^2$ 步。① 若输入长 $\le n^3$ 且头自由移动：单步扫过全输入与已访格 $\Theta(n^3)$，总计 $n^2 \cdot n^3 = \Theta(n^5)$；② 若输入长 $n$ 且头始终停在前 $n$ 格内：单步只扫 $\Theta(n)$，总计 $n^2 \cdot n = \Theta(n^3)$！（注意：状态数 $k$ 对单步扫描长度的渐近阶无影响，故不是 $\Theta(kn^5)$。）
- **单带确定性模拟 NTM（必须用 BFS / 迭代加深，绝不能用 DFS！）**：
  - NTM 的接受条件是“**存在一条分支**停机接受”；判定条件是“**所有分支必停机**且存在接受分支”；计算函数要求“**所有分支必停机且输出一致**”。
  - 用 3-带 DTM 模拟 NTM：带 1 只读存原始输入 $w$；带 2 为模拟带；带 3 为地址带，按长度递增字典序枚举分支选择序列（**BFS 广度优先**）。若改用 DFS，一旦踩进某条永不停机的死循环分支，就永远找不到另一条能接受的有限分支！
- **指针不能左移的图灵机 = 正则语言！**（2025–2026 期末回忆判断题）：读写头只能一直往右走，写下的东西再也读不到，退化为只靠有限状态工作的有限自动机，故只能识别**正则语言**！

## 无限制文法、原始递归函数与 $\mu$-递归函数

> **一句话记住**：无限制文法 $\equiv$ R.E. 语言；**原始递归函数 $\subsetneq$ 递归（图灵可计算）函数 $\equiv \mu$-递归函数**，别把“primitive recursive”和“recursive”混为一谈！

### 无限制文法（Unrestricted / General Grammar）

规则左部放宽为**任意至少含一个非终结符的串**（$u \to v$，其中 $u$ 含非终结符）。
- **等价定理**：语言 $L$ 可由无限制文法生成 $\iff L$ 是 **R.E. 语言**（能被图灵机半判定）。
  - 文法 $\to$ TM：用 2-带 NTM，带 1 存 $w$，带 2 从 $S$ 出发非确定套用规则并随时比对带 1。
  - TM $\to$ 文法：令 TM 接受时清空纸带，然后把每条转移**严格反向**写成文法规则（“机器正着吃 $w$ 变空，文法倒着从终止格局长出 $w$”）。

### 数值函数的两层结构（12 月 1 日课堂重点 + 期末必考）

| 函数族 | 构造积木与算子 | 与图灵机的关系 | 集合大小 |
| :--- | :--- | :--- | :--- |
| **原始递归函数（Primitive Recursive, PR）** | **基础函数**（零函数 $zero_k$、投影/恒等函数 $id_{k,j}$、后继函数 $succ$）+ **复合（Composition）** + **原始递归（Primitive Recursion，固定次数循环）** | 必全定义（总停机），但**真包含于**图灵可计算函数（反例：对角线构造出的函数、Ackermann 函数） | 可数无穷 |
| **$\mu$-递归函数（$\mu$-Recursive）** | 在 PR 之上再加**无界最小化（Minimization $\mu y[g(\vec{x},y)=0]$，前提是 $g$ 可最小化，即对每个 $\vec{x}$ 都存在满足条件的 $y$）** | **与图灵可计算的全函数（Recursive Functions）完全等价！** | 可数无穷 |
| **所有数值函数** $\mathbb{N}^k \to \mathbb{N}$ | 无限制映射 | 绝大多数**不可计算** | **不可数** |

::: tip 期末常考 PR 构造工具箱（证明函数是原始递归的积木）
在证明像 $f(x,y) = \lfloor x/2 \rfloor\ (\text{if } x \equiv 0 \bmod y)$ 或 $f(m,n) = \lfloor m^{1/n} \rfloor$ 是原始递归函数时，可直接组合以下已被证明是 PR 的构件：
- 算术：加、乘、幂、截断减法 $x \dot{-} y = \max(0, x-y)$、商 $\text{div}(x,y)$、余数 $\text{rem}(x,y)$；
- 谓词（返回 0/1）：$\text{iszero}(x)$、$x=y$、$x\le y$、整除 $y \mid x$、质数 $\text{prime}(x)$、布尔运算 $\land, \lor, \neg$；
- **分段定义（Definition by Cases）**：若条件谓词与各分支函数都是 PR，则分段函数 $f(\vec{x}) = g_1(\vec{x})\cdot P(\vec{x}) + g_2(\vec{x})\cdot \neg P(\vec{x})$ 仍是 PR！
- **有界求和、有界连乘、有界量词与有界最小化**（上界本身是 PR 函数，例如求 $\lfloor m^{1/n}\rfloor$ 只需在 $0 \le t \le m$ 的有限范围内找最大满足 $t^n \le m$ 的 $t$！）：**有界**最小化不跳出 PR，只有**无界** $\mu$ 才跨出 PR！
:::

<SectionPractice section="turing" />
