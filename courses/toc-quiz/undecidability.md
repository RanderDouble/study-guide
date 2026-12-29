# 判定问题、归约与复杂性概览

## 1. 把图灵机当成输入：有界检测、通用图灵机与停机问题 {#church–turing-论题与通用图灵机-utm}

### 真题引入 · 给定图灵机编码，能否判定它访问超过 100 个不同的纸带格？（Quiz 2 第 15 题）

> Given the encoding $\langle M\rangle$ of an arbitrary Turing machine $M$, does there exist a decider (an always-halting Turing machine) that determines whether $M$ visits more than 100 tape cells when run on the empty input?
>
> - **A.** Yes, it is decidable for every $M$.
> - **B.** No, it is undecidable.
> - **C.** It is only semidecidable (R.E. but not REC).
> - **D.** It is decidable only if $M$ is guaranteed to halt.

#### 题干中的关键概念

1. **图灵机编码（Turing machine encoding）$\langle M\rangle$**：按固定格式把一台图灵机 $M$ 的全部状态和转移规则（transition rule）写成一条有限字符串。编码本身是普通字符串，因此另一台图灵机可以把 $\langle M\rangle$ 当作输入读进纸带，按其中的规则逐步模拟（simulate）$M$ 的运行。
2. **空输入（empty input）与初始配置**：按第 4 章约定，纸带从第 1 格的左端标记（left-end marker）$\triangleright$ 向右无限延伸；空输入下，初始配置（initial configuration）为 $(s, \triangleright\underline{\sqcup})$，读写头位于第 2 格的空格上，其右侧全为空格 $\sqcup$。
3. **判定器（decider）与可判定语言（decidable language, REC）**：判定器是对**任意输入**都在有限步内停机（halt）并给出“接受（accept）”或“拒绝（reject）”结果的图灵机；存在判定器的语言称为可判定语言，记作 $\text{REC}$。
4. **半判定器（semidecider）与可半判定语言（semidecidable / recursively enumerable language, R.E.）**：按本课 Lewis 教材标准（停机式），半判定只看是否停机且要求**双向充要条件** $w \in L \iff M \text{ halts on } w$（属于 $L$ 必停机，不属于 $L$ 必永不停机；若采用 Sipser 等教材或部分复习题的等价 $y/n$ 约定，则要求属于 $L$ 进 $y$，不属于 $L$ 进 $n$ 或永不停机、绝不进 $y$，将 $n$ 改为死循环即可互转）。存在半判定器的语言类记作 $\text{R.E.}$（有 $\text{REC} \subseteq \text{R.E.}$）。选项 C 中的“only semidecidable”特指 $\text{R.E.} \setminus \text{REC}$。

#### 纸带格计数约定与判定器流程

读写头从第 2 格出发，每次只能左右移动一格，且无法越过第 1 格的 $\triangleright$ 向左移动。因此任意时刻 $M$ 已访问过的不同格子必组成包含第 2 格的连续区间 $[L, R]$，其中 $L \in \{1, 2\}$：
- 若 $M$ 从未向左访问第 1 格（$L = 2$），则已访问的不同格数为 $R - 1$，当读写头到达第 102 格时首次访问超过 100 个不同格子；
- 若 $M$ 访问过第 1 格（$L = 1$），则已访问的不同格数为 $R$，当读写头到达第 101 格时首次访问超过 100 个不同格子。

在两种情形下，只要已访问的不同格数 $R - L + 1$ 尚未超过 100，读写头必然停留在第 1 格至第 101 格之间，且第 1 格始终保持 $\triangleright$（不可改写）。因此判定器只需逐步模拟 $M$，同时维护区间 $[L, R]$，并记录 $M$ 每一步的完整配置 `(当前状态, 读写头格号, 第 2 至第 101 格的符号内容)`。

<div class="dia"><svg viewBox="0 0 656 184" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-u1-100" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="640" height="168" rx="8" class="box"/>
  <text x="328" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">判定器运行流程：逐步模拟 M，维护已访问区间 [L, R] 与历史配置</text>
  <rect x="20" y="72" width="76" height="44" rx="7" class="node"/>
  <text x="58" y="91" text-anchor="middle" font-size="11.5" font-weight="bold">输入 ⟨M⟩</text>
  <text x="58" y="106" text-anchor="middle" font-size="10">空输入启动</text>
  <line x1="96" y1="94" x2="124" y2="94" class="arrow" marker-end="url(#arr-u1-100)"/>
  <rect x="126" y="62" width="194" height="64" rx="8" class="node hl"/>
  <text x="223" y="83" text-anchor="middle" font-size="11.5" font-weight="bold">判定器（逐步模拟 M）</text>
  <text x="223" y="100" text-anchor="middle" font-size="10">更新 [L, R]，记录每步配置：</text>
  <text x="223" y="115" text-anchor="middle" font-size="10">(状态, 头位, 第 2–101 格内容)</text>
  <path d="M 320 78 L 362 56" fill="none" class="arrow" marker-end="url(#arr-u1-100)"/>
  <path d="M 320 94 L 362 94" fill="none" class="arrow" marker-end="url(#arr-u1-100)"/>
  <path d="M 320 110 L 362 132" fill="none" class="arrow" marker-end="url(#arr-u1-100)"/>
  <rect x="364" y="40" width="272" height="30" rx="6" class="node hl"/>
  <text x="500" y="59" text-anchor="middle" font-size="10.5" font-weight="bold">① R − L + 1 &gt; 100 → 停机接受</text>
  <rect x="364" y="79" width="272" height="30" rx="6" class="node"/>
  <text x="500" y="98" text-anchor="middle" font-size="10.5">② M 先停机（且格数 ≤ 100）→ 停机拒绝</text>
  <rect x="364" y="118" width="272" height="30" rx="6" class="node wn"/>
  <text x="500" y="137" text-anchor="middle" font-size="10.5" font-weight="bold">③ 同一配置第二次出现 → 永不扩界，拒绝</text>
  <text x="328" y="166" text-anchor="middle" font-size="10" class="atxt">确定性图灵机在同一配置下必执行相同转移，进入周期循环后不会再访问任何新格子</text>
</svg></div>

#### 极小样例：先看一次真实的循环配置与有限计数

设一台小型确定性图灵机 $M_{\text{tiny}}$ 的状态集为 $K = \{q_0, q_1\}$（初态 $q_0$），纸带字母表为 $\Sigma = \{\triangleright, 0, \sqcup\}$（包含左端标记 $\triangleright$），转移规则为 $\delta(q_0, \sqcup) = (q_1, 0)$ 与 $\delta(q_1, 0) = (q_0, \sqcup)$。在空输入下，它的连续 3 个配置为：

$$C_0 = (q_0, \triangleright\underline{\sqcup}) \;\vdash\; C_1 = (q_1, \triangleright\underline{0}) \;\vdash\; C_2 = (q_0, \triangleright\underline{\sqcup}) = C_0.$$

- 从 $C_0$ 到 $C_1$，读写头位置相同（都在第 2 格），但状态和格内符号不同，因此仅凭头位相同或仅凭状态相同都不能判定进入循环。
- 到达 $C_2$ 时，状态（$q_0$）、头位（第 2 格）与纸带内容（$\triangleright\sqcup$）全部与 $C_0$ 相同，同一配置**第二次出现**。因为确定性图灵机（DTM）的转移函数唯一，后续每一步只会重复 $C_0 \to C_1 \to C_0$，已访问格子集合始终是 $\{2\}$，绝不会访问新格子。
- 若把上限缩小为“至多访问 2 个不同格子”，读写头必停留在第 1、2、3 格（3 个位置），第 1 格固定为 $\triangleright$，第 2、3 格各有 $|\Sigma - \{\triangleright\}| = 2$ 种可写符号，不同配置总数至多为 $N = 2 \times 3 \times 2^2 = 24$ 种。运行 24 步共产生 $C_0, C_1, \dots, C_{24}$ 共 25 个配置；由鸽巢原理，若既未访问第 3 个不同格子也未停机，至迟走完第 24 步就会出现某个配置的第二次出现。

#### 一般性证明（100 格上限）

1. 设 $M$ 有 $|K|$ 个状态、$|\Sigma|$ 种纸带符号（含 $\triangleright$，因此可写符号共 $|\Sigma| - 1$ 种）。只要 $M$ 访问过的不同格数不超过 100，读写头必位于第 1 至第 101 格之间，第 1 格固定为 $\triangleright$，第 2 至第 101 格共 100 个可写格。因此可能出现的不同配置总数至多为
   $$N = |K| \cdot 101 \cdot (|\Sigma| - 1)^{100}.$$
2. 对给定的图灵机 $M$，$|K|$ 与 $|\Sigma|$ 均有限，故 $N$ 是一个有限常数。
3. 判定器最多模拟 $N$ 步，共产生 $C_0, C_1, \dots, C_N$ 共 $N + 1$ 个配置。若前 $N$ 步内既未出现 $R - L + 1 > 100$，也未见 $M$ 停机，则由**鸽巢原理（pigeonhole principle）**，必存在 $0 \le t_1 < t_2 \le N$ 使 $C_{t_1} = C_{t_2}$。由确定性可知，对一切 $k \ge 0$ 有 $C_{t_2 + k} = C_{t_1 + k}$，此后 $M$ 只会重复访问第 $t_1$ 步至第 $t_2 - 1$ 步已经访问过的格子，总访问格数永远不会超过 100，判定器直接停机拒绝。

因此无论原机器 $M$ 自身是否停机，该判定器都保证在有限步内停机并给出正确结论，**答案选 A**。

- **同源推广（Quiz 3 第 3 题，线性有界空间 LBA 思想）**：若确定性单带图灵机 $M$ 对每个输入 $w$ 至多扫描 $|w| + 3$ 个不同纸带格，则其停机语言 $L = \{w : M \text{ halts on } w\}$ **必可判定（REC）**——固定 $w$ 后完整配置总数有限，边模拟边判重即可停机判定。但需注意三点辨析：① $L$ **不一定正则**（仅用输入区与相邻空白格即可识别 $\{0^n 1^n\}$）；② $M$ **不一定总停机**（有限格内可来回死循环）；③ 停机步数**不一定 $\le |w| + 3$**（最坏可达配置总数级，呈指数规模）。

### 图灵机编码 $\langle M\rangle$ 与三带通用图灵机（UTM）

#### 1. 标准编码 $\text{“}M\text{”}$ 的完整约定与解码实例

要让另一台图灵机仅凭编码串就能唯一还原 $M$ 并启动模拟，标准编码必须同时约定**初态、停机态、保留符号、转移规则**以及**机器编码与输入编码的分界方式**：

- **状态编码**：用字母 `q` 接等长二进制串（位数 $i = \max(1, \lceil \log_2 |K|\rceil)$）。约定全 `0` 码（如 `q0`、`q00`）表示**初态 $s$**；未出现在任何转移规则第一分量的状态即为**停机态**（对判定机 $H = \{y, n\}$，约定字典序更小的停机态编码为接受态 $y$，较大的为拒绝态 $n$）。
- **符号与移动编码**：用字母 `a` 接等长二进制串（位数 $j = \lceil \log_2(|\Sigma| + 2)\rceil$），统一编码全部纸带符号（含 $\triangleright, \sqcup$）以及两个移动方向 $\leftarrow, \rightarrow$。固定保留前 4 个二进制码依次表示 $\triangleright, \sqcup, \leftarrow, \rightarrow$，其余码表示数据符号。
- **转移规则与整机编码 $\text{“}M\text{”}$**：每条规则 $\delta(q, \sigma) = (p, \tau)$ 写成四元组编码 `code(q)code(σ)code(p)code(τ)`，将全部有限条规则按字典序首尾拼接为一条有限字符串 $\text{“}M\text{”}$（记作 $\langle M\rangle$，它是一个单个字符串，不是语言）。
- **输入编码 $\text{“}w\text{”}$ 与分界**：将输入串 $w = \sigma_1 \cdots \sigma_m$ 逐字符按上述 `a`-编码拼成 $\text{“}w\text{”}$。因为 $\text{“}M\text{”}$ 以 `q` 开头且由若干 `q...a...q...a...` 四元组构成，而 $\text{“}w\text{”}$ 全部由 `a`-编码构成，扫描到最后一个四元组结束后的首个 `a` 即可唯一确定 $\text{“}M\text{”}$ 与 $\text{“}w\text{”}$ 的分界。

**完整编码与反向解读样例**：设图灵机 $M_0$ 有状态集 $K = \{q_0, q_1\}$（$i = 1$：初态 $s = q_0 \mapsto \texttt{q0}$，停机态 $h = q_1 \mapsto \texttt{q1}$），纸带字母表 $\Sigma = \{\triangleright, \sqcup, 0\}$，连同左右移动共 5 个对象，需 $j = 3$ 位二进制码：
$$\triangleright \mapsto \texttt{a000},\quad \sqcup \mapsto \texttt{a001},\quad \leftarrow \mapsto \texttt{a010},\quad \rightarrow \mapsto \texttt{a011},\quad 0 \mapsto \texttt{a100}.$$
设 $M_0$ 的全部转移规则为：
1. $\delta(q_0, \triangleright) = (q_0, \rightarrow)$ $\mapsto$ `q0a000q0a011`；
2. $\delta(q_0, \sqcup) = (q_0, \rightarrow)$ $\mapsto$ `q0a001q0a011`；
3. $\delta(q_0, 0) = (q_1, \sqcup)$ $\mapsto$ `q0a100q1a001`。

按字典序拼接得 $\text{“}M_0\text{”} = \texttt{q0a000q0a011q0a001q0a011q0a100q1a001}$；输入串 $w = 0$ 编为 $\text{“}w\text{”} = \texttt{a100}$。反向解读时，读取首个 `q` 段长度可知 $i = 1$、首个 `a` 段长度可知 $j = 3$，从而把 $\text{“}M_0\text{”}$ 唯一切分为上述 3 条四元组，并由约定识别出初态 `q0`、停机态 `q1`（未作第一分量出现）及保留符号含义。

#### 2. 三带通用图灵机（UTM）的装载与单步运行

**通用图灵机（Universal Turing Machine, UTM）** 是一台固定硬件的 3-带图灵机，它与标准单带图灵机计算能力等价（单带机可用 6 条轨道模拟 3 条带及其 3 个读写头位置）。3-带图灵机的转移函数签名为：
$$\delta : (K - H) \times \Sigma^3 \to K \times ((\Sigma - \{\triangleright\}) \cup \{\leftarrow, \rightarrow, -\})^3,$$
其中输入分量 $\Sigma^3$ 表示 3 个读写头当前同时扫到的 3 个符号，输出分量指定下一状态以及每条带各自的动作（写入非 $\triangleright$ 符号、左移 $\leftarrow$、右移 $\rightarrow$，或原地不动 `-`）。

24–25 学年期末第 5 题考查了 UTM 在**刚收到输入**与**装载完成**两个时刻的三条纸带内容。下图先给出两个时刻的整体分工，再用上面的 $M_0$ 与输入 $w = 0$ 展示执行第 1 条模拟转移前后的具体纸带（下划线标出读写头当前位置）：

<div class="dia"><svg viewBox="0 0 692 322" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-u1-utm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="278" height="146" rx="8" class="box"/>
  <text x="147" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">时刻 ①：刚收到输入（尚未装载）</text>
  <text x="22" y="57" font-size="10.5" font-weight="bold">带 1</text>
  <rect x="54" y="40" width="220" height="26" rx="5" class="node hl"/>
  <text x="164" y="57" text-anchor="middle" font-size="10.5" font-weight="bold">▷ ⊔ "M" "w" ⊔ …（头在首 ⊔）</text>
  <text x="22" y="93" font-size="10.5" font-weight="bold">带 2</text>
  <rect x="54" y="76" width="220" height="26" rx="5" class="cell"/>
  <text x="164" y="93" text-anchor="middle" font-size="10.5">▷ ⊔ …（全空）</text>
  <text x="22" y="129" font-size="10.5" font-weight="bold">带 3</text>
  <rect x="54" y="112" width="220" height="26" rx="5" class="cell"/>
  <text x="164" y="129" text-anchor="middle" font-size="10.5">▷ ⊔ …（全空）</text>
  <line x1="288" y1="81" x2="336" y2="81" class="arrow" marker-end="url(#arr-u1-utm)"/>
  <text x="312" y="72" text-anchor="middle" font-size="10" font-weight="bold">装载</text>
  <rect x="338" y="8" width="346" height="146" rx="8" class="box"/>
  <text x="511" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">时刻 ②：装载完成（进入模拟循环）</text>
  <text x="352" y="57" font-size="10.5" font-weight="bold">带 1</text>
  <rect x="384" y="40" width="288" height="26" rx="5" class="node"/>
  <text x="528" y="57" text-anchor="middle" font-size="10.5">工作带：左移后的 "w"（带 1 头即原机头）</text>
  <text x="352" y="93" font-size="10.5" font-weight="bold">带 2</text>
  <rect x="384" y="76" width="288" height="26" rx="5" class="node hl"/>
  <text x="528" y="93" text-anchor="middle" font-size="10.5" font-weight="bold">程序带（只读）：复制来的 "M"</text>
  <text x="352" y="129" font-size="10.5" font-weight="bold">带 3</text>
  <rect x="384" y="112" width="288" height="26" rx="5" class="node"/>
  <text x="528" y="129" text-anchor="middle" font-size="10.5">状态带：当前状态（初始写入初态码 q0…0）</text>
  <rect x="8" y="168" width="676" height="146" rx="8" class="box"/>
  <text x="346" y="187" text-anchor="middle" font-size="11" font-weight="bold">实跑样例：UTM 模拟上例 M<tspan dy="3" font-size="8">0</tspan><tspan dy="-3"> 在输入 w = 0 上的单步转移（δ(q</tspan><tspan dy="3" font-size="8">0</tspan><tspan dy="-3">, ⊔) = (q</tspan><tspan dy="3" font-size="8">0</tspan><tspan dy="-3">, →) 后读到 0）</tspan></text>
  <rect x="20" y="200" width="286" height="84" rx="6" class="node"/>
  <text x="32" y="220" font-size="10.5" font-weight="bold">执行前（查到 q0a100 → q1a001）</text>
  <text x="32" y="239" font-size="10">带 1：▷ a001 <tspan text-decoration="underline" font-weight="bold">a100</tspan> a001 …（头在 0）</text>
  <text x="32" y="257" font-size="10">带 2：▷ … <tspan text-decoration="underline" font-weight="bold">q0a100q1a001</tspan>（匹配规则）</text>
  <text x="32" y="275" font-size="10">带 3：▷ <tspan text-decoration="underline" font-weight="bold">q0</tspan>（当前状态）</text>
  <line x1="308" y1="242" x2="378" y2="242" class="arrow" marker-end="url(#arr-u1-utm)"/>
  <text x="343" y="233" text-anchor="middle" font-size="9" font-weight="bold">更新带 1+3</text>
  <rect x="380" y="200" width="292" height="84" rx="6" class="node hl"/>
  <text x="392" y="220" font-size="10.5" font-weight="bold">执行后（下一轮查无 q1 规则 → 停机）</text>
  <text x="392" y="239" font-size="10">带 1：▷ a001 <tspan text-decoration="underline" font-weight="bold">a001</tspan> a001 …（0 改写为 ⊔）</text>
  <text x="392" y="257" font-size="10">带 2：▷ "M<tspan dy="2" font-size="7.5">0</tspan><tspan dy="-2">"（程序带只读不变）</tspan></text>
  <text x="392" y="275" font-size="10">带 3：▷ <tspan text-decoration="underline" font-weight="bold">q1</tspan>（更新为停机态）</text>
  <text x="346" y="303" text-anchor="middle" font-size="10" class="atxt">单步循环：读带 1 当前符号编码与带 3 状态编码 → 在带 2 查匹配四元组 → 按后两项更新带 1 与带 3</text>
</svg></div>

UTM 证明一台固定硬件的图灵机只需读入不同的程序编码 $\text{“}M\text{”}$，就能完成任意图灵机的计算，实现了程序与硬件机器的分离。

### 去掉 100 格空间限制：停机问题（Halting Problem）为何不可判定？

#### 本章编码语言的统一论域约定

为避免后续补集与归约中重复讨论非法编码，本章统一采用以下论域约定：
- 所有编码语言均为编码字母表上全部有限字符串 $\Sigma_{\text{enc}}^*$ 的子集；
- 若输入串不符合图灵机（或机器对、DFA、CFG）编码的语法格式，则该串**不属于**对应编码语言 $L$，因此自动属于其补集 $\overline{L}$；
- 编码语法合法性可在有限步内判定。因此任意判定器收到非法编码时直接停机拒绝（进 $n$）；半判定器收到非法编码时绝不接受（教材停机式约定下直接死循环，$y/n$ 约定下进拒绝态 $n$ 或死循环）；任意映射归约函数 $f$ 收到非法编码时，输出一个固定且已知不属于目标语言 $B$ 的字符串（例如固定非法串）。后文均沿用此约定，不再逐题重述。

#### 定义与半判定性

去掉 100 格空间限制后，定义**停机问题（Halting Problem）**：
$$H = \{\langle M, w\rangle : M \text{ is a TM and } M \text{ halts on } w\}.$$

1. **$H$ 可半判定（$H \in \text{R.E.}$）**：构造半判定器 $S_H$，收到 $\langle M, w\rangle$ 后调用 UTM 模拟 $M(w)$。注意区分两台机器的职责：UTM 本身保留 $M(w)$ 的原始结果（接受、拒绝或不停机）；半判定器 $S_H$ 在外层监控模拟，只要被模拟的 $M(w)$ 进入**任意停机态**（无论接受还是拒绝），$S_H$ 立刻停机接受；若 $M(w)$ 永不停机，$S_H$ 也永不停机。
2. **$H$ 不可判定（$H \notin \text{REC}$）**：去掉空间上限后，配置总数变为无穷多，鸽巢原理不再适用。下面用反证法与**对角线构造（diagonalization）** 证明不存在判定 $H$ 的总停机判定器 $H_{\text{dec}}$。

#### 对角线反证构造

假设存在判定 $H$ 的总停机判定器 $H_{\text{dec}}$。我们的构造目标是：造出一台图灵机 $D$，使得对任意图灵机 $M$，**$D(\langle M\rangle)$ 停机当且仅当 $M(\langle M\rangle)$ 不停机**。

<div class="dia"><svg viewBox="0 0 644 178" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-u1-diag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="628" height="162" rx="8" class="box"/>
  <text x="322" y="26" text-anchor="middle" font-size="11.5" font-weight="bold">反证构造：利用假设存在的判定器 H<tspan dy="3" font-size="8.5">dec</tspan><tspan dy="-3"> 构造图灵机 D</tspan></text>
  <rect x="18" y="70" width="70" height="40" rx="7" class="node"/>
  <text x="53" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">输入 ⟨M⟩</text>
  <line x1="88" y1="90" x2="112" y2="90" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <rect x="114" y="38" width="508" height="104" rx="8" fill="none" stroke="currentColor" stroke-dasharray="5 3" stroke-opacity="0.55"/>
  <text x="126" y="53" font-size="10.5" font-weight="bold" class="atxt">图灵机 D 的内部步骤</text>
  <rect x="126" y="70" width="112" height="40" rx="7" class="node"/>
  <text x="182" y="87" text-anchor="middle" font-size="10.5" font-weight="bold">复制为成对输入</text>
  <text x="182" y="102" text-anchor="middle" font-size="10.5">⟨M, ⟨M⟩⟩</text>
  <line x1="238" y1="90" x2="262" y2="90" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <rect x="264" y="64" width="136" height="52" rx="8" class="node hl"/>
  <text x="332" y="84" text-anchor="middle" font-size="11" font-weight="bold">假设判定器 H<tspan dy="3" font-size="8">dec</tspan></text>
  <text x="332" y="101" text-anchor="middle" font-size="10">判 M(⟨M⟩) 是否停机</text>
  <path d="M 400 78 L 474 64" fill="none" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <text x="436" y="58" text-anchor="middle" font-size="9.5" font-weight="bold">回答「停机」</text>
  <rect x="476" y="48" width="136" height="32" rx="6" class="node wn"/>
  <text x="544" y="68" text-anchor="middle" font-size="10.5" font-weight="bold">进入死循环（不停机）</text>
  <path d="M 400 102 L 474 116" fill="none" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <text x="436" y="128" text-anchor="middle" font-size="9.5" font-weight="bold">回答「不停」</text>
  <rect x="476" y="100" width="136" height="32" rx="6" class="node"/>
  <text x="544" y="120" text-anchor="middle" font-size="10.5" font-weight="bold">立刻停机</text>
  <text x="322" y="160" text-anchor="middle" font-size="10.5" font-weight="bold" class="wtxt">将 D 自身的编码 ⟨D⟩ 作为输入交给 D，检查 D(⟨D⟩) 的实际运行结果</text>
</svg></div>

- **为何构造查询对 $\langle M, \langle M\rangle\rangle$**：$H_{\text{dec}}$ 接收二元输入 $\langle M, w\rangle$。$D$ 调用第 4 章的复制机将输入 $\langle M\rangle$ 复制一份，令 $w = \langle M\rangle$，再交给 $H_{\text{dec}}$ 查询 $M(\langle M\rangle)$ 是否停机。这样在代入 $M = D$ 时，内部查询的对象 $D(\langle D\rangle)$ 与外部正在运行的 $D(\langle D\rangle)$ 指向同一次计算（若内部改查固定串如 `01`，代入 $\langle D\rangle$ 后外部运行 $D(\langle D\rangle)$、内部查询 $D(\texttt{01})$，两者无关，无法导出矛盾）。
- **为何 $D$ 必存在编码 $\langle D\rangle$**：$D$ 仅由复制机、假设存在的 $H_{\text{dec}}$ 与一个 1 状态死循环分支按组合机规则构成，构造过程不依赖预先知道 $\langle D\rangle$。只要假设 $H_{\text{dec}}$ 是合法图灵机，$D$ 就是合法图灵机，因而必有编码 $\langle D\rangle$。

将 $\langle D\rangle$ 输入 $D$。对任何确定性图灵机与给定输入，运行结果只有“停机”或“永不停机”两种可能，两者必居其一，但两种情形都直接否定自身前提：

| 前提（$D(\langle D\rangle)$ 的实际行为） | $H_{\text{dec}}(\langle D, \langle D\rangle\rangle)$ 的必然输出 | $D$ 随后执行的分支 | 导出的结论 |
| :--- | :--- | :--- | :--- |
| **情形 ①：实际停机** | 接受（回答停机） | 进入上方死循环分支 | $D(\langle D\rangle)$ **永不停机**，与情形 ① 矛盾 |
| **情形 ②：实际永不停机** | 拒绝（回答不停机） | 进入下方停机分支 | $D(\langle D\rangle)$ **停机**，与情形 ② 矛盾 |

两种仅有的情形全部推出矛盾，因此“存在判定器 $H_{\text{dec}}$”的假设不成立，故 **$H \in \text{R.E.} \setminus \text{REC}$**。

#### 自停机问题 $H_1$ 与补集 $\overline{H}, \overline{H_1}$ 的分类

- **自停机问题（self-halting problem）$H_1 = \{\langle M\rangle : M \text{ halts on } \langle M\rangle\}$ 属于 $\text{R.E.} \setminus \text{REC}$**：
  - **证 $H_1 \in \text{R.E.}$**：给定合法编码 $\langle M\rangle$，复制得到 $\langle M, \langle M\rangle\rangle$，调用 UTM 模拟 $M(\langle M\rangle)$，一旦停机即接受。
  - **证 $H_1 \notin \text{REC}$**（独立反证，不能仅因 $H_1$ 是 $H$ 的特例就直接断言）：假设存在判定 $H_1$ 的总停机判定器 $H_{1,\text{dec}}$。直接构造图灵机 $D_1$：收到输入 $\langle M\rangle$ 后运行 $H_{1,\text{dec}}(\langle M\rangle)$；若 $H_{1,\text{dec}}$ 接受则进入死循环，若拒绝则立刻停机。将 $\langle D_1\rangle$ 输入 $D_1$，$D_1(\langle D_1\rangle)$ 停机当且仅当它不停机，矛盾。故 $H_1 \notin \text{REC}$。
- **补集 $H_d = \overline{H_1}$ 与 $\overline{H}$ 均属于 $\text{co-R.E.} \setminus \text{R.E.}$**：
  - 由第 4 章的双半判定器定理（若 $L \in \text{R.E.}$ 且 $\overline{L} \in \text{R.E.}$，则 $L \in \text{REC}$），因为 $H, H_1 \in \text{R.E.}$ 但 $H, H_1 \notin \text{REC}$，立得 $\overline{H} \notin \text{R.E.}$ 且 $\overline{H_1} \notin \text{R.E.}$。它们的补集属于 $\text{R.E.}$，因此都位于 **co-R.E. 非 R.E.** 区域。

::: details 背景 · Church–Turing 论题（Church–Turing Thesis）讨论什么？
它主张：凡是直观上能用“有效算法”计算的函数，都能由图灵机计算。因为“有效算法”不是数学形式定义，所以它是一条论题而非定理；上面的停机问题不可判定证明只依赖图灵机的严格定义，不依赖该论题。
:::

### 语言可判定性基础维恩图（REC / R.E. / co-R.E.） {#停机问题与-rec-r-e-co-r-e-维恩图}

目前已经证明的语言分类构成下图四块区域；第 2–5 节完成更多归约与复杂性证明后，文末将给出包含全部考点的完整维恩图。

<div class="dia"><svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="584" height="234" rx="12" class="box"/>
  <text x="24" y="34" font-size="12.5" font-weight="bold">所有语言 2<tspan dy="-5" font-size="9">Σ</tspan><tspan dy="-3" font-size="8">*</tspan><tspan dy="8">（不可数）</tspan></text>
  <ellipse cx="220" cy="134" rx="164" ry="74" class="node" fill-opacity="0.22" stroke-width="1.8"/>
  <ellipse cx="380" cy="134" rx="164" ry="74" class="node" fill-opacity="0.14" stroke-dasharray="6 3" stroke-width="1.8"/>
  <text x="130" y="98" text-anchor="middle" font-size="13" font-weight="bold">R.E.（可半判定）</text>
  <text x="130" y="130" text-anchor="middle" font-size="12">H, H<tspan dy="3" font-size="8.5">1</tspan></text>
  <text x="130" y="156" text-anchor="middle" font-size="10.5" class="atxt">R.E. \ REC</text>
  <text x="470" y="98" text-anchor="middle" font-size="13" font-weight="bold">co-R.E.（补可半判定）</text>
  <text x="470" y="130" text-anchor="middle" font-size="12">H̄, H̄<tspan dy="3" font-size="8.5">1</tspan></text>
  <text x="470" y="156" text-anchor="middle" font-size="10.5" class="atxt">co-R.E. \ R.E.</text>
  <text x="300" y="96" text-anchor="middle" font-size="13" font-weight="bold">REC（可判定）</text>
  <rect x="244" y="108" width="112" height="62" rx="8" class="node" stroke-width="1.4"/>
  <text x="300" y="132" text-anchor="middle" font-size="11">RL ⊂ CFL</text>
  <text x="300" y="154" text-anchor="middle" font-size="10.5">100 格有界问题</text>
  <text x="300" y="226" text-anchor="middle" font-size="10.5" font-weight="bold">外部区域：既非 R.E. 也非 co-R.E.（第 2–4 节证明代表语言）</text>
</svg></div>

- **中间交集 $\text{REC} = \text{R.E.} \cap \text{co-R.E.}$**：原语言与补集都可半判定，等价于存在总停机判定器；已学正则语言（RL）、上下文无关语言（CFL）与本节的 100 格有界访问问题均属于此类。
- **左侧 $\text{R.E.} \setminus \text{REC}$**：可半判定但不可判定，如 $H, H_1$。
- **右侧 $\text{co-R.E.} \setminus \text{R.E.}$**：补集可半判定、自身不可半判定，如 $\overline{H}, \overline{H_1}$。
- **两椭圆之外**：原语言与补集都不可半判定（双非，neither R.E. nor co-R.E.），例如下文第 2 节证明的全停机问题。

## 2. 映射归约与停机问题变体 {#映射归约-mapping-reduction-与方向铁律}

### 真题引入 · 如何判断两台图灵机是否存在共同接受的字符串？（24–25 / 25–26 期末大题）

> Without using Rice's Theorem (see Section 3 below), prove that $L = \{\langle M_1, M_2\rangle : M_1, M_2\text{ are TMs and } L(M_1)\cap L(M_2)\neq\emptyset\}$ is recursively enumerable (R.E. / semidecidable) but not recursive (not REC / undecidable).

#### 题干解读

- $\langle M_1, M_2\rangle$ 表示两台图灵机的编码对（encoded pair）。
- $L(M_1) \cap L(M_2) \neq \emptyset$ 询问：是否存在至少一个字符串 $x$，同时被 $M_1$ 和 $M_2$ 接受（accept）。
- 本题要求证明两点：① $L$ 存在半判定器（$L \in \text{R.E.}$）；② $L$ 不存在总停机判定器（$L \notin \text{REC}$）。

#### 映射归约（Mapping Reduction）的作用、图示与形式定义

第 1 节用对角线法证明了停机问题 $H$ 不可判定（undecidable），$\overline{H}$ 不可半判定（not semidecidable）。如果每遇到新问题 $B$ 都重新做对角线构造，过程非常繁琐。**映射归约（mapping reduction）** 的目的是：把已知不可判定或不可半判定的旧问题 $A$ 转换成新问题 $B$，从而直接推出 $B$ 的不可判定性或不可半判定性。

先看一个极小转换示例：设 $A_{\text{even}} = \{w \in \{0,1\}^* : |w| \text{ is even}\}$，$B = \{\texttt{a}\}$。定义转换函数 $f$：若字符串长度 $|w|$ 为偶数则输出 `a`，若 $|w|$ 为奇数则输出 `b`。例如 `01` 含 2 个字符（长度 $|01| = 2$ 为偶数，不是看二进制数值），故 $f(\texttt{01}) = \texttt{a} \in B$；`0` 含 1 个字符（长度 $|0| = 1$ 为奇数），故 $f(\texttt{0}) = \texttt{b} \notin B$。这样判断任意 $w$ 是否属于 $A_{\text{even}}$，只需先算出 $f(w)$，再检查 $f(w)$ 是否属于 $B$。下图展示这一拼接结构：

<div class="dia"><svg viewBox="0 0 620 140" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-mr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="34" width="94" height="58" rx="8" class="node"/>
  <text x="55" y="58" text-anchor="middle" font-size="11.5" font-weight="bold">问题 A 输入</text>
  <text x="55" y="77" text-anchor="middle" font-size="12">x</text>
  <line x1="102" y1="63" x2="136" y2="63" class="arrow" marker-end="url(#arr-mr)"/>
  <rect x="138" y="10" width="356" height="106" rx="10" class="box"/>
  <text x="316" y="29" text-anchor="middle" font-size="11" font-weight="bold">串联转换函数与 B 的判定器，构成 A 的判定器</text>
  <rect x="154" y="42" width="132" height="54" rx="7" class="node hl"/>
  <text x="220" y="64" text-anchor="middle" font-size="11.5" font-weight="bold">全可计算函数 f</text>
  <text x="220" y="82" text-anchor="middle" font-size="10">总停机，算出 f(x)</text>
  <line x1="286" y1="69" x2="334" y2="69" class="arrow" marker-end="url(#arr-mr)"/>
  <text x="310" y="60" text-anchor="middle" font-size="10.5">f(x)</text>
  <rect x="336" y="42" width="142" height="54" rx="7" class="node"/>
  <text x="407" y="64" text-anchor="middle" font-size="11.5" font-weight="bold">假设判定器 D<tspan dy="3" font-size="8.5">B</tspan></text>
  <text x="407" y="82" text-anchor="middle" font-size="10">判断 f(x) ∈ B ?</text>
  <line x1="478" y1="69" x2="516" y2="69" class="arrow" marker-end="url(#arr-mr)"/>
  <rect x="518" y="34" width="94" height="58" rx="8" class="node wn"/>
  <text x="565" y="58" text-anchor="middle" font-size="11.5" font-weight="bold">直接输出</text>
  <text x="565" y="77" text-anchor="middle" font-size="10.5">x ∈ A 的答案</text>
  <text x="316" y="132" text-anchor="middle" font-size="10.5" class="atxt">因 x ∈ A ⇔ f(x) ∈ B，若右边 B 可判定，则左边 A 也可判定</text>
</svg></div>

**形式定义（Mapping Reduction）**：若存在一个**全可计算函数（total computable function / recursive function）** $f : \Sigma^* \to \Sigma^*$——即存在一台图灵机 $T_f$，对每个输入 $x \in \Sigma^*$ 都在有限步内停机并在纸带上输出 $f(x)$——且对所有 $x \in \Sigma^*$ 满足
$$x \in A \iff f(x) \in B,$$
则称 $A$ 可映射归约到 $B$，记作 **$A \le B$**（教材与复习课件常将 $f$ 记作 $\tau$，归约写作 **$A \le_\tau B$**，机器编码对写作 `"M""w"`）。
- **为何用“$\le$”而不是“$=$”**：$x \in A \iff f(x) \in B$ 保证的是**单个输入转换前后的真假一致**；而 $A \le B$ 比较的是**计算难度排序**（“$A$ 不比 $B$ 更难”）。转换函数 $f$ 只要求把 $A$ 单向映入 $B$，不要求可逆或满射（例如极简单的可判定语言 $\{\texttt{a}\}$ 可以归约到停机问题 $H$，但反之不成立）。

**反证推演（由 $A \le B$ 传递不可判定性与不可半判定性）**：
1. **不可判定性的传递（$B \in \text{REC} \implies A \in \text{REC}$，逆否命题 contrapositive 为 $A \notin \text{REC} \implies B \notin \text{REC}$）**：
   - 反设 $B$ 可判定，设 $D_B$ 是判定 $B$ 的总停机判定器；
   - 按上图构造机器 $D_A$：收到输入 $x$ 后，先运行总停机图灵机 $T_f$ 算出 $f(x)$，再运行 $D_B(f(x))$ 并输出其结果；
   - 因为 $T_f$ 与 $D_B$ 对所有输入都总停机，所以 $D_A$ 对所有输入都总停机；又因 $x \in A \iff f(x) \in B$，$D_A$ 准确判定 $A$；
   - 若已知 $A \notin \text{REC}$，则与上一步矛盾，故必有 $B \notin \text{REC}$。
2. **不可半判定性的传递（$B \in \text{R.E.} \implies A \in \text{R.E.}$，逆否命题为 $A \notin \text{R.E.} \implies B \notin \text{R.E.}$）**：
   - 反设 $B$ 可半判定，设 $S_B$ 是半判定 $B$ 的图灵机；
   - 构造机器 $S_A$：收到输入 $x$ 后，先运行总停机的 $T_f$ 算出 $f(x)$，再运行 $S_B(f(x))$：
     - 若 $x \in A$，则 $f(x) \in B$，$S_B(f(x))$ 必在有限步内停机接受，故 $S_A$ 接受 $x$；
     - 若 $x \notin A$，则 $f(x) \notin B$，$S_B(f(x))$ 或停机拒绝或永不停机，但绝不接受，故 $S_A$ 不接受 $x$；
   - 于是 $S_A$ 半判定 $A$。若已知 $A \notin \text{R.E.}$，产生矛盾，故必有 $B \notin \text{R.E.}$。
3. **归约保补**：因为 $x \in A \iff f(x) \in B$ 与 $x \notin A \iff f(x) \notin B$ 逻辑等价，同一个全可计算函数 $f$ 同时证明 **$A \le B \iff \overline{A} \le \overline{B}$**。

归约方向要求：证目标语言 $B \notin \text{REC}$ 时，把已知非 REC 的语言（如 $H$）放在左边构造 $A \le B$；证 $B \notin \text{R.E.}$ 时，把已知非 R.E. 的语言（如 $\overline{H}$）放在左边构造 $A \le B$。
- **高频推论（Quiz 3 第 4 题）**：若已知 $L \in \text{R.E.}$ 且 $L \le_m \overline{H}$，则由归约保补得 $\overline{L} \le_m H$；因 $H \in \text{R.E.}$ 立即推出 $\overline{L} \in \text{R.E.}$，结合 $L \in \text{R.E.}$ 由双半判定定理得 **$L$ 必可判定（$L \in \text{REC}$）**（注意 $L$ 可以是无穷语言，例如取 $L = \Sigma^*$ 将所有串映到同一个永不停机的固定实例）。

#### 回到真题：完整证明 $L \in \text{R.E.} \setminus \text{REC}$

##### 第 1 步：证明 $L \in \text{R.E.}$（无限组交错模拟 / dovetailing）

将 $\Sigma^*$ 按**先长度递增、同长按字典序（shortlex order）** 排列为 $x_1, x_2, x_3, \dots$。构造半判定器 $S_L$：给定合法输入 $\langle M_1, M_2\rangle$，按轮次 $t = 1, 2, 3, \dots$ 循环；第 $t$ 轮对前 $t$ 个串 $x_1, \dots, x_t$ 分别模拟 $M_1$ 和 $M_2$ 各至多 $t$ 步。只要发现某个串同时被 $M_1$ 和 $M_2$ 接受，立刻停机接受。

- **正确性保证**：每一轮只做 $2t$ 次有限步模拟，因此不会卡在某一个不终结的串上。若 $L(M_1) \cap L(M_2) \neq \emptyset$，必存在某个共同接受串 $x_i$，设 $M_1$ 在 $s_1$ 步内接受 $x_i$、$M_2$ 在 $s_2$ 步内接受 $x_i$；到第 $t = \max(i, s_1, s_2)$ 轮时，$x_i$ 位于前 $t$ 个串内且模拟步数上限 $t \ge \max(s_1, s_2)$，$S_L$ 必然发现并停机接受。若交集为空，$S_L$ 永不接受。后文对无限输入集的交错半判定均沿用此结论。

##### 第 2 步：证明 $H \le L$（构造全可计算转换函数 $f$）

令 $A = H$、$B = L$。需要构造全可计算函数 $f$，将输入 $\langle M, w\rangle$ 转换为两台新图灵机的编码对 $\langle M_1, M_2\rangle$。

**转换阶段具体做什么（以具体输入 $\langle M, \texttt{01}\rangle$ 为例）**：务必分清**两台机器的两个阶段**——转换机器 $T_f$ 当前只负责**按模板拼接出新机器 $M_1$ 的源码文本 $\langle M_1\rangle$**（绝不执行 $M_1$，也绝不执行 $M(\texttt{01})$）；下面四段是写进 $M_1$ 代码里的规则（描述将来运行 $M_1(x)$ 时的动作）：
1. 擦除 $M_1$ 纸带上的外部输入 $x$；
2. 利用有限个专用状态，在空白纸带上逐格写入常量串 `01`；
3. 把读写头移回初始位置，转入按 $\langle M\rangle$ 复制出来的转移规则，开始模拟 $M(\texttt{01})$；
4. 把 $\langle M\rangle$ 中的所有停机态统一改连到 $M_1$ 的接受态 $y$。

就像把一段含死循环的代码写进文件保存只需要有限时间，整个生成过程只做有限次字符串复制与改写，**转换机器 $T_f$ 在生成 $\langle M_1\rangle$ 时绝不实际模拟 $M(w)$**，因此 $f$ 对一切输入必然在有限步内停机。同时 $T_f$ 固定输出常量机 $M_2$（对所有输入直接接受，即 $L(M_2) = \Sigma^*$）。后文把上述构造简称为“把 $M$ 的编码和 $w$ 固定在辅助机的程序中”。

<div class="dia"><svg viewBox="0 0 628 144" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="38" width="96" height="62" rx="8" class="node"/>
  <text x="56" y="62" text-anchor="middle" font-size="11.5" font-weight="bold">H 的输入</text>
  <text x="56" y="81" text-anchor="middle" font-size="11.5">⟨M, w⟩</text>
  <line x1="104" y1="69" x2="144" y2="69" class="arrow" marker-end="url(#arr-red)"/>
  <text x="124" y="59" text-anchor="middle" font-size="10.5">转换 f</text>
  <rect x="146" y="12" width="272" height="120" rx="10" class="box"/>
  <text x="282" y="32" text-anchor="middle" font-size="11" font-weight="bold">输出 ⟨M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">, M</tspan><tspan dy="3" font-size="8">2</tspan><tspan dy="-3">⟩（固定 L(M</tspan><tspan dy="3" font-size="8">2</tspan><tspan dy="-3">) = Σ</tspan><tspan dy="-4" font-size="8">*</tspan><tspan dy="4">）</tspan></text>
  <rect x="162" y="44" width="240" height="34" rx="6" class="node hl"/>
  <text x="282" y="65" text-anchor="middle" font-size="10.5">M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">(x)：① 擦除 x，运行固定的 M(w)</tspan></text>
  <rect x="162" y="86" width="240" height="32" rx="6" class="node"/>
  <text x="282" y="106" text-anchor="middle" font-size="10.5">② 若 M(w) 停机 → 接受 x</text>
  <line x1="418" y1="50" x2="454" y2="40" class="arrow" marker-end="url(#arr-red)"/>
  <line x1="418" y1="90" x2="454" y2="100" class="arrow" marker-end="url(#arr-red)"/>
  <rect x="456" y="14" width="164" height="48" rx="8" class="node"/>
  <text x="538" y="34" text-anchor="middle" font-size="11" font-weight="bold">若 M(w) 停机</text>
  <text x="538" y="52" text-anchor="middle" font-size="10.5">L(M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">) = Σ</tspan><tspan dy="-4" font-size="8">*</tspan><tspan dy="4">（交集非空）</tspan></text>
  <rect x="456" y="76" width="164" height="48" rx="8" class="node wn"/>
  <text x="538" y="96" text-anchor="middle" font-size="11" font-weight="bold">若 M(w) 不停机</text>
  <text x="538" y="114" text-anchor="middle" font-size="10.5">L(M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">) = ∅（交集为空）</tspan></text>
</svg></div>

##### 第 3 步：双向等价验证与结论

- **正向**：若 $\langle M, w\rangle \in H$（$M(w)$ 停机），则无论 $M_1$ 收到什么输入串 $x$，它都能完成 $M(w)$ 的模拟并接受 $x$，于是 $L(M_1) = \Sigma^*$，从而 $L(M_1) \cap L(M_2) = \Sigma^* \neq \emptyset$，即 $\langle M_1, M_2\rangle \in L$。
- **反向**：若 $\langle M, w\rangle \notin H$（$M(w)$ 不停机），则无论 $M_1$ 收到什么输入串 $x$，它都永不停机，于是 $L(M_1) = \emptyset$，交集为空，即 $\langle M_1, M_2\rangle \notin L$。
- **结论**：$f$ 全可计算且满足 $\langle M, w\rangle \in H \iff \langle M_1, M_2\rangle \in L$，故 $H \le L$。因 $H \notin \text{REC}$，推得 $L \notin \text{REC}$。

::: details 常见误区与延伸变式（英文题干与解析）
- **为何 $M_1$ 忽略自身输入 $x$ 而非运行 $M(x)$？** $x$ 是定义 $L(M_1)$ 所需的输入参数，$w$ 是原停机问题给定的固定串。归约要求 $L(M_1) \cap L(M_2) \neq \emptyset$ 的真假**仅取决于 $M(w)$ 是否停机**。若改成运行 $M(x)$，则 $L(M_1) \neq \emptyset$ 只表示“存在某个串使 $M$ 停机”，与“$M$ 在给定串 $w$ 上停机”不等价（例如 $M$ 在 `0` 上停机但在 $w = \texttt{1}$ 上不停机时两侧答案相反）。
- **变式 1（DFA 限制）**：
  > Suppose $M_2$ is required to be a DFA: prove that $L' = \{\langle M_1, D\rangle : M_1 \text{ is a TM},\ D \text{ is a DFA, and } L(M_1) \cap L(D) \neq \emptyset\}$ is still undecidable.

  把上证中的常量机 $M_2$ 换为 1 状态、对所有字符自环且唯一状态为接受态的 DFA $D$（$L(D) = \Sigma^*$），其余证明完全不变。
- **变式 2（可判定语言之间的归约）**：
  > Prove that $A = \{a^n b^n c^n : n \ge 0\}$ is mapping-reducible to $B = \{a\}$.

  一般映射归约 $A \le B$ 不限制转换函数 $f$ 的运行时间。由于 $A \in \text{REC}$，可构造全可计算函数 $f(w)$：先运行 $A$ 的判定器判断 $w$ 是否属于 $A$，若接受则输出 `a`（属于 $B$），若拒绝则输出 `b`（不属于 $B$）。若要传递多项式时间可判定性，需使用第 5 节的多项式时间归约（polynomial-time reduction）$\le_P$。
:::

### 停机问题三大变体（$A_1, A_2, A_3$）与有界步数辨析

#### 对比练习：限制步数与只限制输入长度的区别

> Determine the exact classification (REC / R.E. but not REC / co-R.E. but not R.E. / neither) of the following two languages and justify both answers:
>
> 1. $L_{\text{step}} = \{\langle M\rangle : M \text{ halts within } 1000 \text{ steps on some input } w \in \Sigma^*\}$;
> 2. $L_{\text{len}} = \{\langle M\rangle : M \text{ halts on some input } w \in \Sigma^* \text{ with } |w| \le 100\}$.

1. **$L_{\text{step}} \in \text{REC}$（可判定）**：从初始配置 $(s, \triangleright\underline{\sqcup}w)$ 启动后，运行 1000 步最多执行 1000 次转移，读写头最多向右移动 1000 格，因此绝不会读取输入串的第 1001 个及之后的字符。对任何长度大于 1000 的输入串 $w$，取其长度为 1000 的前缀 $u$，机器在 $w$ 与 $u$ 上前 1000 步读到的符号序列完全一致，因而在 1000 步内停机与否也完全一致。因此判定器只需枚举全部有限个长度 $\le 1000$ 的完整输入串（包含空串 $e$ 及所有长度不足 1000 的串），对每个串模拟 $M$ 至多 1000 步；任一停机则接受，全未停机则拒绝。
2. **$L_{\text{len}} \in \text{R.E.} \setminus \text{REC}$**：虽然长度 $\le 100$ 的候选输入只有有限个，但未限制运行步数上限。
   - **证 $L_{\text{len}} \in \text{R.E.}$**：对全部有限个长度 $\le 100$ 的串做交错模拟，任一停机即接受。
   - **证 $L_{\text{len}} \notin \text{REC}$（构造 $H \le L_{\text{len}}$）**：给定 $\langle M, w\rangle$，转换函数构造辅助机 $M'(u)$：擦除 $u$，运行固定的 $M(w)$。若 $M(w)$ 停机，则 $M'$ 在空串 $e$（$|e| = 0 \le 100$）上停机，故 $\langle M'\rangle \in L_{\text{len}}$；若 $M(w)$ 不停机，则 $M'$ 在一切输入上均不停机，故 $\langle M'\rangle \notin L_{\text{len}}$。因 $H \notin \text{REC}$，推得 $L_{\text{len}} \notin \text{REC}$。

#### 停机问题三大标准变体

| 变体语言 | 准确分类 | 半判定与归约思路 |
| :--- | :---: | :--- |
| **$A_1 = H_e = \{\langle M\rangle : M \text{ halts on } e\}$**（空串停机） | **R.E. 非 REC** | **证 R.E.**：模拟 $M(e)$，停机则接受。<br>**证非 REC（$H \le H_e$）**：转换函数构造 $M'(u)$ 忽略 $u$ 运行固定的 $M(w)$。$M(w)$ 停机 $\iff M'(e)$ 停机 $\iff \langle M'\rangle \in H_e$。 |
| **$A_2 = \text{SOME}_{\text{TM}} = \{\langle M\rangle : \exists w,\ M \text{ halts on } w\}$**（存在停机） | **R.E. 非 REC** | **证 R.E.**：对 $\Sigma^*$ 全部字符串交错模拟，任一停机即接受。<br>**证非 REC（$H \le \text{SOME}_{\text{TM}}$）**：同上构造 $M'(u)$ 忽略 $u$ 运行固定的 $M(w)$。$M(w)$ 停机 $\implies M'$ 对一切输入停机；$M(w)$ 不停机 $\implies M'$ 对任何输入都不停机。 |
| **$A_3 = \text{TOT}_{\text{TM}} = \{\langle M\rangle : \forall u,\ M \text{ halts on } u\}$**（全停机 / totality） | **既非 R.E. 也非 co-R.E.** | 下文分两侧完整证明：先证 $\overline{H} \le \text{TOT}_{\text{TM}}$，再证 $H \le \text{TOT}_{\text{TM}}$（等价于 $\overline{H} \le \overline{\text{TOT}_{\text{TM}}}$）。 |

#### 完整证明 $A_3 = \text{TOT}_{\text{TM}}$ 既非 R.E. 也非 co-R.E.

1. **证明 $\text{TOT}_{\text{TM}} \notin \text{R.E.}$（构造 $\overline{H} \le \text{TOT}_{\text{TM}}$，按输入长度 $|u|$ 截断步数）**：
   - **转换函数 $f$**：给定 $\langle M, w\rangle$，输出辅助机 $M'$ 的编码（$f$ 只生成 $M'$ 的规则，必停机）。
   - **辅助机 $M'(u)$ 的行为**：测出输入串长度 $|u|$，模拟固定的 $M(w)$ **至多 $|u|$ 步**：
     - 若 $M(w)$ 在 $|u|$ 步内停机，$M'$ 必须进入**无限循环（不停机）**（注意：此处不能改成停机拒绝，因为停机拒绝仍算停机，会使 $\langle M'\rangle$ 错误地属于 $\text{TOT}_{\text{TM}}$）；
     - 若 $M(w)$ 在 $|u|$ 步内未停机，$M'$ 立刻停机。
   - **双向验证**：
     - 若 $\langle M, w\rangle \in \overline{H}$（$M(w)$ 永不停机），则对任意输入 $u$，$M(w)$ 在 $|u|$ 步内都不会停机，故 $M'$ 对所有输入 $u$ 都停机，即 $\langle M'\rangle \in \text{TOT}_{\text{TM}}$；
     - 若 $\langle M, w\rangle \notin \overline{H}$（$M(w)$ 在第 $k$ 步停机），则对任意长度 $|u| \ge k$ 的输入 $u$，$M'$ 都会在第 $k$ 步发现停机并进入死循环，故 $\langle M'\rangle \notin \text{TOT}_{\text{TM}}$。
   - 因 $\overline{H} \notin \text{R.E.}$ 且 $\overline{H} \le \text{TOT}_{\text{TM}}$，得 $\text{TOT}_{\text{TM}} \notin \text{R.E.}$。

2. **证明 $\text{TOT}_{\text{TM}} \notin \text{co-R.E.}$（构造 $H \le \text{TOT}_{\text{TM}}$）**：
   - **目标**：$\text{TOT}_{\text{TM}} \in \text{co-R.E.} \iff \overline{\text{TOT}_{\text{TM}}} \in \text{R.E.}$。只需证 $\overline{H} \le \overline{\text{TOT}_{\text{TM}}}$；由归约保补，等价于构造 $H \le \text{TOT}_{\text{TM}}$。
   - **转换函数与辅助机 $M''(u)$**：给定 $\langle M, w\rangle$，构造 $M''(u)$ 擦除 $u$ 并直接模拟固定的 $M(w)$。
   - **双向验证**：若 $\langle M, w\rangle \in H$（$M(w)$ 停机），则 $M''$ 对所有输入 $u$ 停机（$\langle M''\rangle \in \text{TOT}_{\text{TM}}$）；若 $\langle M, w\rangle \notin H$（$M(w)$ 不停机），则 $M''$ 对所有输入 $u$ 不停机（$\langle M''\rangle \notin \text{TOT}_{\text{TM}}$）。
   - 由此得 $H \le \text{TOT}_{\text{TM}}$，即 $\overline{H} \le \overline{\text{TOT}_{\text{TM}}}$。因 $\overline{H} \notin \text{R.E.}$，故 $\overline{\text{TOT}_{\text{TM}}} \notin \text{R.E.}$，即 $\text{TOT}_{\text{TM}} \notin \text{co-R.E.}$。

::: danger 经典排错：证 $\overline{H} \le \text{TOT}_{\text{TM}}$ 时，为何不能写 `if M halts on w: loop else: halt`？
截断写法每次只模拟有限的 $|u|$ 步，判断条件本身必然在有限步内结束。若直接写 `if M halts on w: loop else: halt`，因为没有判定 $M(w)$ 是否停机的子程序，$M'$ 只能亲自模拟 $M(w)$；当 $M(w)$ 确实永不停机时，$M'$ 会一直停留在 `if` 条件模拟中，永远无法进入 `else: halt`，结果对所有输入都不停机，无法建立 $\overline{H} \le \text{TOT}_{\text{TM}}$。
:::

### 归约证明的 4 种常用构造模式（不借助通用定理时选用）

完成一道归约证明通常需要依次写清四项：① 说明转换函数 $f$ 只生成辅助机编码、不实际模拟 $M(w)$，故 $f$ 是全可计算函数；② 写出辅助机 $M'(x)$ 收到输入 $x$ 后的执行规则；③ 分别核对 $M(w)$ 停机与不停机两种情形下，新机器是否满足目标性质（停机行为或接受语言 $L(M')$）；④ 引用 $H \notin \text{REC}$ 或 $\overline{H} \notin \text{R.E.}$ 得出结论。

| 构造模式 | 适用目标问题示例 | 辅助机 $M'(x)$ 的运行规则 | $M(w)$ 停机与不停机时的结果 |
| :--- | :--- | :--- | :--- |
| **① 忽略输入法** | $\lvert L(M)\rvert < \infty$、$L(M_1)\cap L(M_2)\neq\emptyset$、$\lvert L(M)\rvert \le 3$、$\lvert L(M)\rvert \ge 3$ | 擦除 $x$，运行固定的 $M(w)$；若 $M(w)$ 停机则接受 $x$ | 停机 $\Rightarrow L(M') = \Sigma^*$（无穷）；不停机 $\Rightarrow L(M') = \emptyset$（基数为 0）。例如对 $\lvert L(M)\rvert \le 3$，空集满足而 $\Sigma^*$ 不满足，得 $\overline{H} \le L$；对 $\lvert L(M)\rvert \ge 3$，得 $H \le L$ |
| **② 按 $\lvert x\rvert$ 截断步数法** | $\text{TOT}_{\text{TM}}$、$\text{ALL}_{\text{TM}}$、$\lvert L(M)\rvert = \infty$、包含所有偶长度串 $\{x : \lvert x\rvert\text{ is even}\}$ | 模拟固定的 $M(w)$ 至多 $\lvert x\rvert$ 步。**目标为全停机 $\text{TOT}_{\text{TM}}$**：步内停机则无限循环，步内未停机则停机。<br>**目标为接受语言性质**：步内停机则停机拒绝，步内未停机则停机接受 | 第 $k$ 步停机 $\Rightarrow$ 对全停机问题，所有 $\lvert x\rvert \ge k$ 不停机；对接受语言问题，仅接受 $\lvert x\rvert < k$ 的有限个串。<br>永不停机 $\Rightarrow$ 对所有 $x$ 停机（或接受全部 $\Sigma^*$），均得 $\overline{H} \le B$ |
| **③ 分输入域拼装法** | $\lvert L(M)\rvert$ 为素数、$L(M)$ 与 $\overline{L(M)}$ 均无穷、$R_{\text{TM}}$ | 对部分输入直接决定，对其余输入先模拟 $M(w)$ 再决定（具体构造见下表后展开） | 停机与不停机分别产生两个选定的固定语言，一个满足性质、一个不满足性质，建立 $\overline{H} \le B$ 或 $H \le B$ |
| **④ 固定多余机器法** | $e \in L(M_1) - L(M_2)$、$L(M_1) = L(M_2) \cup L(M_3)$ | 把除一台外的其余机器固定为常量机，剩下的一台按模式 ① 或 ② 构造（具体构造见下表后展开） | 把多机关系退化为单机性质 |

**模式 ③ 与模式 ④ 的具体构造样例**（设字母表为 $\Sigma = \{0, 1\}$）：
- **基数为素数（$\overline{H} \le \{\langle M\rangle : |L(M)|\text{ is prime}\}$）**：选取 4 个互异二进制串 $\texttt{0}, \texttt{1}, \texttt{00}, \texttt{01}$。构造 $M'(x)$：若 $x \in \{\texttt{0}, \texttt{1}\}$ 则直接接受；若 $x \in \{\texttt{00}, \texttt{01}\}$ 则运行固定的 $M(w)$，停机后接受；其余串直接拒绝。若 $M(w)$ 不停机，则 $L(M') = \{\texttt{0}, \texttt{1}\}$（基数 2，素数）；若 $M(w)$ 停机，则 $L(M') = \{\texttt{0}, \texttt{1}, \texttt{00}, \texttt{01}\}$（基数 4，合数）。
- **$L(M)$ 与 $\overline{L(M)}$ 均无穷（$\overline{H} \le B$）**：构造 $M'(x)$：若 $|x|$ 为奇数则直接接受；若 $|x|$ 为偶数则运行固定的 $M(w)$，停机后接受。若 $M(w)$ 不停机，则 $L(M')$ 为所有奇长串（补集为所有偶长串，双无穷）；若 $M(w)$ 停机，则 $L(M') = \Sigma^*$（补集为空）。
- **双机差集 $B_1 = \{\langle M_1, M_2\rangle : e \in L(M_1) - L(M_2)\}$（$H \le B_1$）**：固定 $M_2$ 对一切输入拒绝（$L(M_2) = \emptyset$）；构造 $M_1(x)$ 忽略 $x$、运行固定的 $M(w)$，停机后接受。则 $M(w)$ 停机 $\iff L(M_1) = \Sigma^* \iff e \in L(M_1) - \emptyset$。
- **三机并集 $B_2 = \{\langle M_1, M_2, M_3\rangle : L(M_1) = L(M_2) \cup L(M_3)\}$（$H \le B_2$）**：固定 $M_2$ 接受 $\emptyset$、固定 $M_3$ 接受 $\Sigma^*$（故 $L(M_2) \cup L(M_3) = \Sigma^*$）；构造 $M_1(x)$ 忽略 $x$、运行固定的 $M(w)$，停机后接受。则 $M(w)$ 停机 $\iff L(M_1) = \Sigma^* \iff \langle M_1, M_2, M_3\rangle \in B_2$（同理将 $M_1$ 改为模式 ② 的截断构造可得 $\overline{H} \le B_2$，证得 $B_2$ 既非 R.E. 也非 co-R.E.）。

### 复习课件官方归约证明精选（Slides 14–25）

#### 1. 归约性质与高频真假判断（Slides 14, 16, 18）

> Determine whether each of the following statements is **True** or **False** (using mapping reduction $A \le_\tau B$):
>
> 1. If $A \le_\tau B$, $B \in \text{R.E.}$, and $A = \overline{B}$, then both $A$ and $B$ are recursive (REC).
> 2. Let $L \in \text{R.E.}$ and $L \le_\tau \overline{H}$; then $L$ is recursive (REC).
> 3. Let $H_e = \{\langle M\rangle : M \text{ halts on } e\}$. If $H_e \le_\tau \overline{L}$, then $L$ is R.E. but not REC.
> 4. Compare $L_{\ge 2024} = \{\langle M\rangle : M \text{ halts on at least } 2024 \text{ inputs}\}$ vs. $L_{=2018} = \{\langle M\rangle : \lvert L(M)\rvert = 2018\}$.

1. **True**：$A \le_\tau B$ 且 $B \in \text{R.E.} \implies A \in \text{R.E.}$；又 $A = \overline{B}$，故 $B$ 与 $\overline{B}$ 皆在 R.E. 中 $\implies B \in \text{REC}$ 且 $A = \overline{B} \in \text{REC}$。
2. **True**：由归约保补，$L \le_\tau \overline{H} \iff \overline{L} \le_\tau H$；已知 $H \in \text{R.E.}$，故 $\overline{L} \in \text{R.E.}$；结合 $L \in \text{R.E.}$ 得 $L \in \text{REC}$。
3. **False**：由归约保补，$H_e \le_\tau \overline{L} \iff \overline{H_e} \le_\tau L$；因 $\overline{H_e} \notin \text{R.E.}$，推得 $L \notin \text{R.E.}$。
4. **$L_{\ge 2024} \in \text{R.E.} \setminus \text{REC}$，而 $L_{=2018} \notin \text{R.E.}$**：前者可用交错模拟凑齐 2024 个停机输入即接受（$H \le_\tau L_{\ge 2024}$ 证非 REC）；后者见下方 $L_{2024}$ 的 $\overline{H} \le_\tau L_{2024}$ 构造。

#### 2. 五道标准归约证明模板（Slides 19–25）

> Prove the exact classification of each language below by mapping reduction (without using Rice's Theorem):
>
> 1. $T = \{\langle M_1, M_2\rangle : M_1, M_2 \text{ are TMs and both halt on } \texttt{ab}\}$ — prove $T \in \text{R.E.} \setminus \text{REC}$.
> 2. $L_{\cup} = \{\langle M_1, M_2\rangle : M_1, M_2 \text{ are TMs and } e \in L(M_1) \cup L(M_2)\}$ — prove $L_{\cup} \in \text{R.E.} \setminus \text{REC}$.
> 3. $L_{2024} = \{\langle M\rangle : M \text{ is a TM and } \lvert L(M)\rvert = 2024\}$ — prove $L_{2024} \notin \text{R.E.}$ (and contrast with $\lvert L(M)\rvert > 2024$ and $\lvert L(M)\rvert < 2024$).
> 4. $\text{EQ}_{\text{TM}} = \{\langle M_1, M_2\rangle : L(M_1) = L(M_2)\}$ and $\text{NEQ}_{\text{TM}} = \{\langle M_1, M_2\rangle : L(M_1) \neq L(M_2)\}$ — prove **both** are not R.E. (hence $\text{EQ}_{\text{TM}}$ is neither R.E. nor co-R.E.).

1. **$T \in \text{R.E.} \setminus \text{REC}$（Slide 19）**：
   - **R.E.**：交错（或顺序）模拟 $M_1(\texttt{ab})$ 与 $M_2(\texttt{ab})$，当两台机器均停机时接受。
   - **Not REC（$H_e \le_\tau T$）**：给定 $\langle M\rangle$，令 $f(\langle M\rangle) = \langle M', M'\rangle$，其中 $M'(x)$ 的规则为：① 若 $x \neq \texttt{ab}$，直接拒绝；② 否则模拟固定的 $M(e)$，若停机则接受。核对：$\langle M\rangle \in H_e \iff M(e) \text{ halts} \iff M'(\texttt{ab}) \text{ halts} \iff \langle M', M'\rangle \in T$。因 $H_e \notin \text{REC}$，故 $T \notin \text{REC}$。
2. **$L_{\cup} \in \text{R.E.} \setminus \text{REC}$（Slide 20）**：
   - **R.E.**：交错模拟 $M_1(e)$ 与 $M_2(e)$，任一接受即停机接受。
   - **Not REC（$H \le_\tau L_{\cup}$）**：令 $f(\langle M, w\rangle) = \langle M', M'\rangle$，其中 $M'(x)$ 擦除 $x$、模拟固定的 $M(w)$，停机则接受。若 $\langle M, w\rangle \in H$，则 $L(M') = \Sigma^*$，$e \in L(M') \cup L(M')$；若 $\langle M, w\rangle \notin H$，则 $L(M') = \emptyset$，$e \notin L(M') \cup L(M')$。（同理可证 $e \in L(M_1) \cap L(M_2)$；对 $e \in L(M_1) - L(M_2)$ 固定 $L(M_2) = \emptyset$ 即可。）
3. **$L_{2024} \notin \text{R.E.}$（Slide 23，固定常数集拼装）**：
   - **Not R.E.（$\overline{H} \le_\tau L_{2024}$）**：预先固定任意一个含恰 2024 个互异字符串的集合 $A$（$\lvert A\rvert = 2024$）。给定 $\langle M, w\rangle$，构造 $M'(x)$：① 若 $x \in A$，直接接受；② 否则擦除 $x$，模拟固定的 $M(w)$，若 $M(w)$ 停机则接受。
   - 核对：若 $\langle M, w\rangle \in \overline{H}$（$M(w)$ 不停机），则 $L(M') = A$，$\lvert L(M')\rvert = 2024 \implies \langle M'\rangle \in L_{2024}$；若 $\langle M, w\rangle \notin \overline{H}$（$M(w)$ 停机），则 $L(M') = \Sigma^*$（无穷）$\implies \langle M'\rangle \notin L_{2024}$。因 $\overline{H} \notin \text{R.E.}$，故 $L_{2024} \notin \text{R.E.}$。
   - **对比变式**：$\{\langle M\rangle : \lvert L(M)\rvert > 2024\}$ 是 **R.E. 非 REC**（交错模拟找到 2025 个接受串即接受，模式 ① 得 $H \le_\tau L$）；$\{\langle M\rangle : \lvert L(M)\rvert < 2024\}$ 是 **Not R.E.**（模式 ① 中 $\emptyset$ 满足而 $\Sigma^*$ 不满足，得 $\overline{H} \le_\tau L$）。
4. **$\text{EQ}_{\text{TM}} \notin \text{R.E.}$ 且 $\text{NEQ}_{\text{TM}} \notin \text{R.E.}$（Slides 24–25，极简固定单机双证）**：
   - 令 $M_2(x)$ 擦除 $x$、模拟固定的 $M(w)$，停机则接受（$M(w)$ 不停机得 $L(M_2) = \emptyset$，停机得 $L(M_2) = \Sigma^*$）。
   - **证 $\text{EQ}_{\text{TM}} \notin \text{R.E.}$（$\overline{H} \le_\tau \text{EQ}_{\text{TM}}$）**：固定常量机 $M_1$ 拒绝所有输入（$L(M_1) = \emptyset$），令 $f(\langle M, w\rangle) = \langle M_1, M_2\rangle$。则 $\langle M, w\rangle \in \overline{H} \iff L(M_2) = \emptyset = L(M_1) \iff \langle M_1, M_2\rangle \in \text{EQ}_{\text{TM}}$。
   - **证 $\text{NEQ}_{\text{TM}} \notin \text{R.E.}$（$\overline{H} \le_\tau \text{NEQ}_{\text{TM}}$）**：改把常量机 $M_1$ 固定为接受所有输入（$L(M_1) = \Sigma^*$），令 $g(\langle M, w\rangle) = \langle M_1, M_2\rangle$。则 $\langle M, w\rangle \in \overline{H} \iff L(M_2) = \emptyset \neq \Sigma^* = L(M_1) \iff \langle M_1, M_2\rangle \in \text{NEQ}_{\text{TM}}$。
   - 因 $\text{EQ}_{\text{TM}}$ 与其补集（有效编码上即 $\text{NEQ}_{\text{TM}}$）均不属于 R.E.，故 $\text{EQ}_{\text{TM}}$ **既非 R.E. 也非 co-R.E.**。

::: details 延伸 · 三道历年概念判断题完整推导（含英文原题）
1. **24–25 期末判断题**：
   > Determine whether $D_{\text{DFA}} = \{\langle D\rangle : D\text{ is a DFA and }\langle D\rangle \notin L(D)\}$ is decidable (REC) and whether it is regular. Justify both answers.

   - **可判定（REC）**：构造判定器，先检查输入串是否为合法 DFA 编码（非法则直接拒绝）；合法时在输入 $\langle D\rangle$ 上模拟 $D$。因 DFA 读完有限输入必然停机，若 $D$ 拒绝则判定器接受，若 $D$ 接受则判定器拒绝。
   - **非正则（对角线反证）**：假设存在 DFA $D^*$ 识别 $D_{\text{DFA}}$，即 $L(D^*) = D_{\text{DFA}}$。将 $D^*$ 自身的合法编码 $\langle D^*\rangle$ 输入 $D^*$，由定义得 $\langle D^*\rangle \in D_{\text{DFA}} \iff \langle D^*\rangle \notin L(D^*) = D_{\text{DFA}}$，矛盾。
2. **23–24 期末判断题**：
   > Prove that if $A \le \overline{A}$ and $A \in \text{R.E.}$, then $A \in \text{REC}$.

   由归约保补得 $\overline{A} \le A$；已知 $A \in \text{R.E.}$，而 R.E. 沿归约向左传递，故 $\overline{A} \in \text{R.E.}$；$A$ 与 $\overline{A}$ 同时属于 R.E.，故 $A \in \text{REC}$。
3. **24–25 期末判断题**：
   > Prove that if $A, B \in \text{R.E.}$, $\overline{A \cup B} \in \text{REC}$, and $A \cap B = \emptyset$, then both $A$ and $B$ are in $\text{REC}$.

   因为 $A \cap B = \emptyset$，有集合恒等式 $\overline{B} = \overline{A \cup B} \cup A$；已知 $\overline{A \cup B} \in \text{REC} \subseteq \text{R.E.}$ 且 $A \in \text{R.E.}$，R.E. 对并封闭，故 $\overline{B} \in \text{R.E.}$；由 $B, \overline{B} \in \text{R.E.}$ 得 $B \in \text{REC}$（对称可得 $A \in \text{REC}$）。
:::

## 3. 图灵机性质的通用判据：Rice 定理与 Rice–Shapiro 定理 {#可枚举性、rice-定理与判定问题全景}

### 真题引入 · 哪些关于图灵机的性质能用定理直接判断？（23–25 期末 & 12/22 课堂）

> Determine whether each of the following three statements is True or False:
>
> 1. $L_1 = \{\langle M\rangle : M\text{ has at most }10\text{ states}\}$ is a nontrivial property, so Rice's Theorem proves it is undecidable.
> 2. $L_2 = \{\langle M\rangle : M\text{ is the unique Turing machine that semidecides } L(M)\}$ is undecidable.
> 3. If a semantic property of Turing machines is monotone and has finite witnesses, then its index set must be recursively enumerable (R.E.).

#### 语法性质、语义性质、单调性与有限见证

1. **语法性质（syntactic property）与语义性质（semantic property）**：
   - **语法性质**：依赖图灵机编码或内部结构的性质。两台接受相同语言的图灵机可能一台满足、另一台不满足。例如“状态数 $\le 10$”：给 5 状态的图灵机添加 20 个不可达状态后，$L(M)$ 不变，但状态数变为 25。
   - **语义性质**：只依赖图灵机接受的语言 $L(M)$，不依赖具体实现。只要 $L(M_1) = L(M_2)$，两台机器必然同真同假。例如“$L(M) = \emptyset$”、“$L(M)$ 是正则语言”、“$\texttt{01} \in L(M)$”。
2. **平凡性质（trivial property）与非平凡性质（nontrivial property）**：
   - 设 $\mathcal{C} \subseteq \text{R.E.}$ 是 R.E. 语言的一个子族，其对应的**索引集（index set）** 定义为 $I_{\mathcal{C}} = \{\langle M\rangle : L(M) \in \mathcal{C}\}$。
   - 若 $\mathcal{C} = \text{R.E.}$（所有 R.E. 语言都满足）或 $\mathcal{C} = \emptyset$（没有任何 R.E. 语言满足），称 $\mathcal{C}$ 为平凡性质；否则（至少存在一个 $L_1 \in \mathcal{C}$ 和一个 $L_2 \in \text{R.E.} \setminus \mathcal{C}$）称为非平凡性质。
3. **单调性（monotonicity）与有限见证（finite witness）**：
   - **单调性**：对任意 $L, L' \in \text{R.E.}$，若 $L \in \mathcal{C}$ 且 $L \subseteq L'$，则必有 $L' \in \mathcal{C}$。例如“$|L| \ge 3$”满足单调性；“$|L| \le 3$”不满足单调性（取恰有 3 个串的集合 $\{\texttt{0}, \texttt{1}, \texttt{00}\}$，再并入 `01` 后基数变为 4，不再满足）。
   - **有限见证**：对任意 $L \in \text{R.E.}$，若 $L \in \mathcal{C}$，则存在有限子集 $F \subseteq L$ 使 $F \in \mathcal{C}$（这是一个**必要条件**）。例如“$|L| \ge 3$”中任意 3 个互异成员组成的集合都是有限见证；而“$L$ 无穷”没有任何有限子集满足它。
   - **两者合用才构成充要条件**：单靠有限见证不能由 $F \in \mathcal{C}$ 反推 $L \in \mathcal{C}$（例如“$|L| \le 3$”满足有限见证——任何满足该性质的语言都包含空集 $\emptyset$ 且 $|\emptyset| \le 3$——但不能由 $\emptyset \subseteq \Sigma^*$ 推出 $|\Sigma^*| \le 3$）。只有同时满足单调性与有限见证，才成立充要条件：
     $$\forall L \in \text{R.E.},\quad L \in \mathcal{C} \iff \exists \text{ finite } F \subseteq L \text{ such that } F \in \mathcal{C}.$$

#### 三道判断题分析与两大定理证明

**1. Rice 定理（判定非 REC，不判定非 R.E.）**
- **定理陈述**：若 $\mathcal{C} \subseteq \text{R.E.}$ 是非平凡语义性质，则索引集 $I_{\mathcal{C}} = \{\langle M\rangle : L(M) \in \mathcal{C}\}$ 不可判定（$I_{\mathcal{C}} \notin \text{REC}$）。
- **证明（4 步归约）**：
  1. 不妨设 $\emptyset \notin \mathcal{C}$（若 $\emptyset \in \mathcal{C}$，则 $\emptyset \notin \overline{\mathcal{C}} = \text{R.E.} \setminus \mathcal{C}$；先证 $I_{\overline{\mathcal{C}}} \notin \text{REC}$，再因合法编码集合属于 REC 且 REC 对补封闭，若 $I_{\mathcal{C}} \in \text{REC}$ 则 $I_{\overline{\mathcal{C}}}$ 亦在 REC 中，矛盾）。
  2. 因 $\mathcal{C}$ 非空，必存在某个 $L_0 \in \mathcal{C}$，设半判定 $L_0$ 的图灵机为 $M_0$。
  3. 定义全可计算转换函数 $f$：收到合法输入 $\langle M, w\rangle$ 后，生成辅助机 $M'$ 的编码（$f$ 不实际模拟 $M(w)$，必停机）。辅助机 $M'$ 收到输入 $x$ 后，先**保存 $x$**，再运行固定的 $M(w)$；若 $M(w)$ 停机，则取出保存的 $x$ 并运行 $M_0(x)$，完整保留 $M_0(x)$ 的接受、拒绝或永不停机行为。
  4. 双向验证：若 $\langle M, w\rangle \in H$（$M(w)$ 停机），则 $M'(x)$ 接受 $x$ 当且仅当 $M_0(x)$ 接受 $x$，故 $L(M') = L(M_0) = L_0 \in \mathcal{C}$；若 $\langle M, w\rangle \notin H$（$M(w)$ 不停机），则 $M'$ 对一切 $x$ 都不停机，故 $L(M') = \emptyset \notin \mathcal{C}$。由此得 $H \le I_{\mathcal{C}}$，因 $H \notin \text{REC}$，故 $I_{\mathcal{C}} \notin \text{REC}$。
- **对照题干第 1、2 句**：
  - **第 1 句为假（False）**：状态数 $\le 10$ 是语法性质，读取编码 $\langle M\rangle$ 直接统计状态个数即可在有限步内判定（$L_1 \in \text{REC}$），Rice 定理不适用。
  - **第 2 句为假（False）**：给任意图灵机添加不可达状态即可得到接受同一语言的另一台不同机器，不存在“唯一”的半判定器，故 $L_2 = \emptyset$（平凡空集，恒拒绝即可判定，$L_2 \in \text{REC}$）。

#### 复习课件 Rice 定理标准作答模板（Slide 26）

> Let $M_0$ be a fixed Turing machine that halts on all inputs, and let $L = \{\langle M\rangle : M \text{ is a TM and } \langle M_0\rangle \in L(M)\}$. Prove that $L$ is R.E. but not recursive (using Rice's Theorem).

1. **Prove $L \in \text{R.E.}$**：Construct a semidecider that simulates $M$ on the fixed input string $\langle M_0\rangle$ via UTM; if $M$ accepts $\langle M_0\rangle$, halt and accept.
2. **Prove $L \notin \text{REC}$ by Rice's Theorem（规范 5 步写法）**：
   - Define the language class $\mathcal{C} = \{L' \in \text{R.E.} : \langle M_0\rangle \in L'\}$, so $L = \{\langle M\rangle : L(M) \in \mathcal{C}\}$ is a semantic property;
   - By definition, $\mathcal{C} \subseteq \text{R.E.}$;
   - Since $\Sigma^* \in \text{R.E.}$ and $\langle M_0\rangle \in \Sigma^*$, we have $\Sigma^* \in \mathcal{C}$, so $\mathcal{C} \neq \emptyset$;
   - Since $\emptyset \in \text{R.E.}$ and $\langle M_0\rangle \notin \emptyset$, we have $\emptyset \notin \mathcal{C}$, so $\mathcal{C} \neq \text{R.E.}$;
   - Therefore $\mathcal{C}$ is a nontrivial property of R.E. languages; by Rice's Theorem, $L \notin \text{REC}$.

**2. Rice–Shapiro 定理（语义索引集属于 R.E. 的精确充要条件）**
- **直观解释（仅帮助理解，并非严格证明）**：若只通过模拟输入机器 $M$ 来半判定语义性质，在任何有限步内至多只能看到 $M$ 接受了有限个串 $F \subseteq L(M)$，无法得知后续是否还会接受新串。因此凭 $F$ 停机接受，需要保证任何包含 $F$ 的超集仍满足性质，且能有效识别哪些有限集 $F$ 构成合法见证。（严格证明不能直接由“有限观察”推出，因为半判定器可以读取并分析编码 $\langle M\rangle$ 本身。）
- **定理陈述**：设 $\mathcal{C} \subseteq \text{R.E.}$ 为语义性质。索引集 $I_{\mathcal{C}} = \{\langle M\rangle : L(M) \in \mathcal{C}\}$ 属于 $\text{R.E.}$，**当且仅当**同时满足：
  1. **单调性与有限见证**：对任意 $L \in \text{R.E.}$，$L \in \mathcal{C} \iff \exists \text{ finite } F \subseteq L \text{ such that } F \in \mathcal{C}$；
  2. **有限见证族可有效枚举（effectively enumerable）**：满足 $\mathcal{C}$ 的有限语言编码集合 $\mathcal{F}_{\mathcal{C}} = \{\langle F\rangle : F \text{ is finite and } F \in \mathcal{C}\}$ 属于 $\text{R.E.}$。
- **两方向关键论证**：
  - **条件 ② 的必要性（$I_{\mathcal{C}} \in \text{R.E.} \implies \mathcal{F}_{\mathcal{C}} \in \text{R.E.}$）**：给定任意有限串集编码 $\langle F\rangle$，可由全可计算函数构造一台仅接受 $F$ 中所有串的图灵机 $M_F$（逐个比对查表）。于是 $\langle F\rangle \in \mathcal{F}_{\mathcal{C}} \iff L(M_F) = F \in \mathcal{C} \iff \langle M_F\rangle \in I_{\mathcal{C}}$，得 $\mathcal{F}_{\mathcal{C}} \le I_{\mathcal{C}}$。因 $I_{\mathcal{C}} \in \text{R.E.}$，必有 $\mathcal{F}_{\mathcal{C}} \in \text{R.E.}$。
  - **充分性（① + ② $\implies I_{\mathcal{C}} \in \text{R.E.}$）**：构造半判定器，用交错模拟枚举 $\mathcal{F}_{\mathcal{C}}$ 中的各个有限集 $F_1, F_2, \dots$，同时交错模拟 $M$ 在各 $F_i$ 所含全部串上的运行；只要发现某个 $F_i \in \mathcal{F}_{\mathcal{C}}$ 的所有串均被 $M$ 接受，立刻停机接受。
- **对照题干第 3 句**：**第 3 句为假（False）**，因为它漏掉了条件 ②。构造反例 $\mathcal{C} = \{L \in \text{R.E.} : L \cap \overline{H} \neq \emptyset\}$：
  - $\mathcal{C}$ 显然满足单调性（超集与 $\overline{H}$ 的交集仍非空）与有限见证（若 $w \in L \cap \overline{H}$，则单元素有限集 $\{w\} \subseteq L$ 属于 $\mathcal{C}$）；
  - 构造全可计算映射 $w \mapsto \langle \{w\}\rangle$（将字符串 $w$ 编为单元素有限集 $\{w\}$ 的编码）。有
    $$w \in \overline{H} \iff \{w\} \in \mathcal{C} \iff \langle \{w\}\rangle \in \mathcal{F}_{\mathcal{C}},$$
    故 $\overline{H} \le \mathcal{F}_{\mathcal{C}}$。由 $\overline{H} \notin \text{R.E.}$ 推得 $\mathcal{F}_{\mathcal{C}} \notin \text{R.E.}$，按条件 ② 的必要性即知 $I_{\mathcal{C}} \notin \text{R.E.}$。

::: details 常见语义性质的 Rice–Shapiro 判定对照
- **“$\lvert L(M)\rvert \ge 3$”（至少接受 3 个互异字符串）**：满足单调性与有限见证（任意 3 个互异串构成的集合）；枚举所有有限串集编码并筛出元素数 $\ge 3$ 者即得 $\mathcal{F}_{\mathcal{C}} \in \text{R.E.}$ $\implies$ **R.E. 非 REC**。
- **“$\lvert L(M)\rvert \le 3$”**：不单调（如 $\{\texttt{0}, \texttt{1}, \texttt{00}\} \subseteq \{\texttt{0}, \texttt{1}, \texttt{00}, \texttt{01}\}$） $\implies$ **非 R.E.**。
- **“$L(M)$ 无穷”**：单调但无有限见证（没有任何有限子集是无穷的） $\implies$ **非 R.E.**。
- **“$L(M) = \emptyset$”、“$L(M)$ 有限”、“$L(M)$ 正则”**：均不单调，分别有反例 $\emptyset \subseteq \{\texttt{0}\}$、$\emptyset \subseteq \Sigma^*$、$\emptyset \subseteq \{0^n 1^n : n \ge 0\}$ $\implies$ **均非 R.E.**。
:::

### 图灵机性质的分类步骤

<div class="dia"><svg viewBox="0 0 808 292" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-ud" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="14" y="108" width="144" height="68" rx="10" class="node hl"/>
  <text x="86" y="135" text-anchor="middle" font-size="12.5" font-weight="bold">判断语言分类</text>
  <text x="86" y="155" text-anchor="middle" font-size="11">{⟨M⟩ : P(M)}</text>
  <path d="M158,124 C188,124 188,46 218,46" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M158,142 L218,142" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M158,160 C188,160 188,230 218,230" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="220" y="16" width="222" height="60" rx="8" class="node"/>
  <text x="331" y="39" text-anchor="middle" font-size="11.5" font-weight="bold">① 有限编码特征或有界配置？</text>
  <text x="331" y="58" text-anchor="middle" font-size="10.5" class="small">|K|≤10 · |⟨M⟩|&lt;1000 · ≤k步 · ≤100格</text>
  <line x1="442" y1="46" x2="480" y2="46" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="482" y="16" width="312" height="60" rx="8" class="node hl"/>
  <text x="638" y="39" text-anchor="middle" font-size="11.5" font-weight="bold">Rice 不适用 → 查有限检查 / 鸽巢原理</text>
  <text x="638" y="58" text-anchor="middle" font-size="10.5">若仅查语法或配置有界，则可构造判定器证 REC</text>
  <rect x="220" y="112" width="222" height="60" rx="8" class="node"/>
  <text x="331" y="135" text-anchor="middle" font-size="11.5" font-weight="bold">② 语义性质且恒真或恒假？</text>
  <text x="331" y="154" text-anchor="middle" font-size="10" class="small">L 可数 · 唯一 TM · ∀x (x∈L ∨ x∉L)</text>
  <line x1="442" y1="142" x2="480" y2="142" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="482" y="112" width="312" height="60" rx="8" class="node hl"/>
  <text x="638" y="135" text-anchor="middle" font-size="11.5" font-weight="bold">平凡性质 → REC（全部合法编码或 ∅）</text>
  <text x="638" y="154" text-anchor="middle" font-size="10.5">先核对是否存在正例与反例，避免误套 Rice</text>
  <rect x="220" y="198" width="222" height="64" rx="8" class="node wn"/>
  <text x="331" y="222" text-anchor="middle" font-size="11.5" font-weight="bold">③ 非平凡语义性质（Rice 定理）</text>
  <text x="331" y="242" text-anchor="middle" font-size="10">确定 Not REC → 查 Rice–Shapiro</text>
  <path d="M442,216 C462,216 462,206 480,206" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M442,242 C462,242 462,258 480,258" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="482" y="184" width="312" height="44" rx="7" class="box"/>
  <text x="638" y="202" text-anchor="middle" font-size="10.5" font-weight="bold">单调 + 有限见证 + 见证可枚举 → R.E. 非 REC</text>
  <text x="638" y="219" text-anchor="middle" font-size="10" class="small">交错模拟证 R.E.，H ≤ L 证非 REC</text>
  <rect x="482" y="236" width="312" height="44" rx="7" class="box"/>
  <text x="638" y="254" text-anchor="middle" font-size="10.5" font-weight="bold">缺上述任一条件 → Not R.E.</text>
  <text x="638" y="271" text-anchor="middle" font-size="10" class="small">改用归约证明时，另构造并验证转换函数（如 H̄ ≤ L）</text>
</svg></div>

## 4. 正则语言、CFG 与图灵机的判定问题全景（朋辈 2.4–2.6）

### 预备结论：接受问题 $A_{\text{TM}}$ 与 CFG 的三个可判定算法

#### 1. 接受问题 $A_{\text{TM}}$ 的分类（先证后用）

定义图灵机的**接受问题 / 成员性问题（acceptance / membership problem）**：
$$A_{\text{TM}} = \{\langle M, w\rangle : M \text{ is a TM and } M \text{ accepts } w\}.$$
注意与停机问题 $H$ 的区别：若 $M(w)$ 停机拒绝，则 $\langle M, w\rangle \in H$ 但 $\langle M, w\rangle \notin A_{\text{TM}}$。
- **证 $A_{\text{TM}} \in \text{R.E.}$**：用 UTM 模拟 $M(w)$，当且仅当被模拟机停在接受态 $y$ 时接受。
- **证 $A_{\text{TM}} \notin \text{REC}$（构造 $H \le A_{\text{TM}}$）**：给定 $\langle M, w\rangle$，转换函数构造辅助机 $M'$（忽略自身输入，运行固定的 $M(w)$，一旦 $M(w)$ 进入任意停机态——无论接受还是拒绝——$M'$ 均停在接受态），并输出 $\langle M', e\rangle$。则 $\langle M, w\rangle \in H \iff M(w) \text{ halts} \iff M' \text{ accepts } e \iff \langle M', e\rangle \in A_{\text{TM}}$。因 $H \notin \text{REC}$，推得 $A_{\text{TM}} \notin \text{REC}$。
- **推论**：由双半判定器定理，$\overline{A_{\text{TM}}} \notin \text{R.E.}$。

#### 2. CFG 的三个可判定问题算法（$A_{\text{CFG}}, E_{\text{CFG}}, \text{FIN}_{\text{CFG}}$）

- **$A_{\text{CFG}}$（成员性，判定 $w \in L(G)$）**：按[第 3 章](./cfl#cfl-泵引理-pumping-theorem-for-cfl)算法，先将 $G$ 转为乔姆斯基范式 CNF（Chomsky Normal Form：规则形如 $A \to BC$ 或 $A \to a$，并允许可选空串规则 $S_0 \to e$，其中新起始符 $S_0$ 不出现在任何产生式右侧）。
  - 若 $w = e$，直接检查规则集是否含 $S_0 \to e$；
  - 若 $|w| = n \ge 1$，任何推出 $w$ 的 CNF 语法树都有 $n$ 个终结符叶节点，对应 $n - 1$ 次二分支产生式 $A \to BC$（每次使符号数加 1）与 $n$ 次单字符产生式 $A \to a$，总步数恰好为 $2n - 1$。枚举全部有限条长度为 $2n - 1$ 的推导检查能否推出 $w$，必在有限步内停机。
- **$E_{\text{CFG}}$（空性 / emptiness，判定 $L(G) = \emptyset$）**：自底向上标记“能推出终结串的符号”：初始标记所有终结符与 $e$；每轮检查所有产生式 $A \to X_1 \cdots X_k$，若右侧全部符号已标记且 $A$ 未标记，则标记 $A$；重复直至某轮不再有新非终结符被标记。因非终结符集合 $V$ 有限，循环至多执行 $|V|$ 轮必停机。最终 $L(G) = \emptyset$ 当且仅当起始符 $S$ 未被标记（被标记等价于 $L(G) \neq \emptyset$）。
- **$\text{FIN}_{\text{CFG}}$（有限性 / finiteness，判定 $|L(G)| < \infty$）**：先将 $G$ 转为 CNF，并**先删除无用符号**（包括不能推出任何终结串的符号和从 $S_0$ 不可达的符号；若不先删除，死循环符号如 $B \to BB$ 会造成误判）。对剩余非终结符画有向依赖图（每条 $A \to BC$ 连边 $A \to B$ 与 $A \to C$）。
  - 若依赖图含环 $A \Rightarrow^+ u A v$，因每个二分产生式 $X \to YZ$ 在清理后的 CNF 中都会引入一个可推出非空终结串的兄弟非终结符，故 $|uv| \ge 1$；反复绕环可推出任意长的串，$L(G)$ 无穷；
  - 若依赖图无环，则任意推导树高度不超过剩余非终结符个数 $|V'|$，推出串长度有上界 $2^{|V'| - 1}$，故 $L(G)$ 有限。

#### 3. 复习课件重点证明（Slide 17）· FA 包含性 $L(M_1) \subseteq L(M_2)$ 的可判定性

> Is the language $L_{\subseteq\text{FA}} = \{\langle M_1, M_2\rangle : M_1 \text{ and } M_2 \text{ are finite automata and } L(M_1) \subseteq L(M_2)\}$ decidable? Prove your judgement.

**Proof（转化为 FA Emptiness Problem，PPT 标准证明题）**：
1. **Judgement**：**Yes, it is decidable (REC).**
2. **Set equivalence**：For any two languages $L_1, L_2 \subseteq \Sigma^*$,
   $$L_1 \subseteq L_2 \iff L_1 \cap (\Sigma^* - L_2) = \emptyset.$$
3. **Construct the decider**：
   - Given valid FA encodings $\langle M_1, M_2\rangle$, convert $M_1, M_2$ to complete DFAs if necessary; flip accepting/non-accepting states of $M_2$ to get a DFA for $\overline{L_2} = \Sigma^* - L_2$; take the product DFA $M_{\text{diff}}$ recognizing $L_1 \cap \overline{L_2}$.
   - Reduce to the **FA Emptiness Problem** on $M_{\text{diff}}$:
     1. Run BFS or DFS from the start state of $M_{\text{diff}}$ and delete all states (and incident transitions) unreachable from the start state;
     2. Check whether any accepting state remains in $M_{\text{diff}}$: if **no** accepting state remains, then $L(M_{\text{diff}}) = \emptyset \implies L(M_1) \subseteq L(M_2)$ (accept); otherwise reject.
- **复习课件总结**：Finite Automata 的三大基础判定问题 **Emptiness（空性）、Finiteness（有限性）、Equivalence（等价性）** 以及 **Containment（包含性 $L_1 \subseteq L_2$）** 全部可判定（REC）。

### 真题引入 · 不同机器模型的判定问题分类（24–25 / 25–26 期末）

> Classify all five languages listed below precisely (REC / R.E. but not REC / co-R.E. but not R.E. / neither R.E. nor co-R.E.), and prove that $R_{\text{TM}}$ is neither R.E. nor co-R.E.:
>
> 1. $L_1 = \{\langle D\rangle : D\text{ is a DFA and }\lvert L(D)\rvert = 2025\}$;
> 2. $L_2 = \{\langle G\rangle : G\text{ is a CFG and } L(G) = \Sigma^*\}$;
> 3. $\text{TOT}_{\text{TM}}$ (total halting, $A_3$) and $\text{ALL}_{\text{TM}} = \{\langle M\rangle : L(M) = \Sigma^*\}$;
> 4. $R_{\text{TM}} = \{\langle M\rangle : M\text{ is a TM and } L(M)\text{ is regular}\}$.

#### 逐项分类与完整证明

1. **$L_1 \in \text{REC}$（可判定）**：
   - 删去从初态 $q_0$ 不可达的状态，以及永远无法到达任何接受态的状态。
   - **若初态 $q_0$ 被删去**，说明 $L(D) = \emptyset$，接受串数为 $0 \neq 2025$，直接拒绝。
   - 否则检查剩余状态图是否有向成环：有环说明存在从初态经环到达接受态的路径，绕环任意多次即得无穷多个串（$|L(D)| = \infty \neq 2025$），直接拒绝。
   - 若无环，按逆拓扑序递推计算每个保留状态 $q$ 出发的接受后缀总数 $c(q)$：
     $$c(q) = \mathbf{1}_{q \in F} + \sum_{\substack{a \in \Sigma \\ \delta(q, a)\text{ 保留}}} c(\delta(q, a)),$$
     其中 $\mathbf{1}_{q \in F}$ 在 $q \in F$ 时取 1（计入空后缀 $e$），否则取 0；不同字符 $a$ 指向同一后继时分别累加。最后检查 $c(q_0) = 2025$ 是否成立。
   - **2 状态小例**：设 $\Sigma = \{0, 1\}$，$q_0, q_1 \in F$，唯一保留转移为 $\delta(q_0, 0) = q_1$ 与 $\delta(q_0, 1) = q_1$。先算末端 $c(q_1) = 1$（空后缀 $e$），再算 $c(q_0) = 1 + c(q_1) + c(q_1) = 3$，恰好对应接受串 $e, 0, 1$。

2. **$L_2 = \text{ALL}_{\text{CFG}}$（全集性 / universality）属于 $\text{co-R.E.} \setminus \text{R.E.}$**：
   - **证 $\text{ALL}_{\text{CFG}} \in \text{co-R.E.}$**：补集询问是否存在 $w \notin L(G)$。按 shortlex 顺序枚举全部字符串 $w \in \Sigma^*$，逐个调用上文可判定的 $A_{\text{CFG}}$ 算法检查 $w \in L(G)$；一旦发现某个串不被生成，立刻停机接受。
   - **证 $\text{ALL}_{\text{CFG}} \notin \text{R.E.}$（计算历史归约 / computation history reduction，$\overline{A_{\text{TM}}} \le \text{ALL}_{\text{CFG}}$）**：
     - **历史编码格式与奇偶规则**：取字母表 $\Gamma_H = K \cup \Sigma \cup \{\#\}$。将图灵机 $M$ 的单步配置写成字符串 $u q v$（当前状态符 $q$ 紧插在读写头所指格左侧）。定义 $M(w)$ 的**合法接受计算历史（accepting computation history）** 为串
       $$\# C_1 \# C_2^R \# C_3 \# C_4^R \# \cdots \# \widetilde{C_k} \#,$$
       其中奇数项 $C_1, C_3, \dots$ 正序书写，偶数项 $C_2^R, C_4^R, \dots$ 倒序书写（故 $k$ 为奇数时末项 $\widetilde{C_k} = C_k$，$k$ 为偶数时末项 $\widetilde{C_k} = C_k^R$），满足 $C_1$ 为 $M(w)$ 的初始配置、$C_k$ 含接受态 $y$，且每对相邻配置满足 $C_i \vdash_M C_{i+1}$。
     - **为何偶数项倒写（具体 1 步配对样例）**：设 $C_1 = \triangleright q_0 0 1$，经规则 $\delta(q_0, 0) = (q_1, \rightarrow)$ 变为 $C_2 = \triangleright 0 q_1 1$，倒写为 $C_2^R = 1 q_1 0 \triangleright$。单栈 PDA 扫描 $C_1$ 时依次压栈，读到 `#` 后逐字符弹栈比对 $C_2^R$：除读写头附近的有限局部窗口（此处 $q_0 0$ 对应倒序的 $q_1 0$）按 $\delta$ 校验外，窗口外所有字符（如 `1` 与 `▷`）出栈顺序恰好与 $C_2^R$ 一一匹配。偶数 $i$ 对应的相邻对 $(C_i^R, C_{i+1})$ 同样逆序配对。
     - **构造生成全部“不合法串”的 CFG $G$**：对任意串 $x \in \Gamma_H^*$，只要它**不是**合法接受计算历史，必属于以下 4 类之一：
       1. **格式错误**：不以 `#` 开头/结尾、存在连续 `##`、某块内不含状态符或含多于一个状态符等（正则语言，可由 CFG 生成）；
       2. **初配置错误**：第一块 $C_1$ 不等于 $M(w)$ 的初始配置（正则语言）；
       3. **末配置错误**：最后一块不含接受态 $y$（正则语言）；
       4. **某步转移非法**：存在某个奇数 $i$ 使 $(C_i, C_{i+1}^R)$ 违反 $\delta$，或存在某个偶数 $i$ 使 $(C_i^R, C_{i+1})$ 违反 $\delta$（要么窗口外某位置字符不一致，要么读写头局部窗口不符合 $\delta$）。

       非确定 PDA 只需猜中 4 类错误之一（对第 4 类猜中出错的相邻对位置），用单个栈核对那一对即可接受。因为 CFL 对有限并封闭，4 类错误串的并集是 CFL，存在全可计算函数从 $\langle M, w\rangle$ 构造对应的 CFG $G$。
     - **双向验证与结论**：$M$ 不接受 $w$ $\iff$ 不存在合法接受计算历史 $\iff$ 全部 $\Gamma_H^*$ 中的串都是不合法串 $\iff L(G) = \Gamma_H^*$。由此得 $\overline{A_{\text{TM}}} \le \text{ALL}_{\text{CFG}}$；因 $\overline{A_{\text{TM}}} \notin \text{R.E.}$，推得 $\text{ALL}_{\text{CFG}} \notin \text{R.E.}$。

3. **$\text{TOT}_{\text{TM}}$ 与 $\text{ALL}_{\text{TM}}$ 均既非 R.E. 也非 co-R.E.**：
   - $\text{TOT}_{\text{TM}}$ 已在第 2 节完整证毕。
   - **证 $\text{ALL}_{\text{TM}} \notin \text{R.E.}$（$\overline{H} \le \text{ALL}_{\text{TM}}$）**：给定 $\langle M, w\rangle$，构造 $M'(u)$ 模拟固定的 $M(w)$ 至多 $|u|$ 步；若 $M(w)$ 在 $|u|$ 步内以任意方式停机（接受或拒绝），$M'$ 停机拒绝；若未停机，$M'$ 停机接受。若 $M(w)$ 永不停机，则 $L(M') = \Sigma^*$；若 $M(w)$ 在第 $k$ 步停机，则所有 $|u| \ge k$ 均被拒绝，$L(M') \neq \Sigma^*$。
   - **证 $\text{ALL}_{\text{TM}} \notin \text{co-R.E.}$（$H \le \text{ALL}_{\text{TM}}$）**：给定 $\langle M, w\rangle$，构造 $M''(u)$ 擦除 $u$、模拟固定的 $M(w)$，一旦 $M(w)$ 以任意方式停机，$M''$ 接受 $u$。则 $M(w)$ 停机 $\iff L(M'') = \Sigma^*$，等价于 $\overline{H} \le \overline{\text{ALL}_{\text{TM}}}$。

4. **完整证明 $R_{\text{TM}}$ 既非 R.E. 也非 co-R.E.**：
   固定非正则但可判定的语言 $K = \{0^n 1^n : n \ge 0\}$，同时利用 $\emptyset$ 与 $\Sigma^*$ 均为正则语言。
   - **证 $R_{\text{TM}} \notin \text{R.E.}$（构造 $\overline{H} \le R_{\text{TM}}$）**：给定 $\langle M, w\rangle$，转换函数构造辅助机 $M'$。$M'(x)$ 先保存 $x$ 并模拟固定的 $M(w)$；若 $M(w)$ 停机，再判定 $x \in K$，是则接受、否则拒绝。
     - 若 $\langle M, w\rangle \in \overline{H}$（$M(w)$ 永不停机），则 $M'$ 对所有输入不停机，$L(M') = \emptyset$（正则），故 $\langle M'\rangle \in R_{\text{TM}}$；
     - 若 $\langle M, w\rangle \notin \overline{H}$（$M(w)$ 停机），则 $L(M') = K$（非正则），故 $\langle M'\rangle \notin R_{\text{TM}}$。
     由 $\overline{H} \notin \text{R.E.}$ 得 $R_{\text{TM}} \notin \text{R.E.}$。
   - **证 $R_{\text{TM}} \notin \text{co-R.E.}$（构造 $H \le R_{\text{TM}}$）**：给定 $\langle M, w\rangle$，转换函数构造辅助机 $M''$。$M''(x)$ 先判定 $x \in K$，若是则立刻接受；若否，则模拟固定的 $M(w)$，等 $M(w)$ 停机后接受 $x$。
     - 若 $\langle M, w\rangle \in H$（$M(w)$ 停机），无论 $x$ 是否属于 $K$ 均被接受，$L(M'') = \Sigma^*$（正则），故 $\langle M''\rangle \in R_{\text{TM}}$；
     - 若 $\langle M, w\rangle \notin H$（$M(w)$ 不停机），仅 $K$ 中的串在第一步被接受，其余全不停机，$L(M'') = K$（非正则），故 $\langle M''\rangle \notin R_{\text{TM}}$。
     由 $H \le R_{\text{TM}}$ 经归约保补得 $\overline{H} \le \overline{R_{\text{TM}}}$，故 $\overline{R_{\text{TM}}} \notin \text{R.E.}$，即 $R_{\text{TM}} \notin \text{co-R.E.}$。

### 按机器模型查判定问题分类

| 问题类型 | DFA / NFA / REX（**全可判定**） | CFG / PDA（**三可三不可**） | 图灵机 / 无限制文法 |
| :--- | :--- | :--- | :--- |
| **成员性** $w \in L$ | $A_{\text{DFA}}, A_{\text{NFA}}, A_{\text{REX}}$ → **REC**（NFA/REX 先转 DFA，再模拟运行） | $A_{\text{CFG}}, A_{\text{PDA}}$ → **REC**（PDA 先转 CFG，转 CNF 查 $2n - 1$ 步） | $A_{\text{TM}}$ / 无限制文法成员性 → **R.E. 非 REC**（模拟证 R.E.，$H \le A_{\text{TM}}$ 证非 REC） |
| **空性** $L = \emptyset$ | $E_{\text{DFA}}$ → **REC**（初态出发 BFS/DFS 查能否到接受态） | $E_{\text{CFG}}, E_{\text{PDA}}$ → **REC**（自底向上标记可生成终结串的符号） | $\text{EMPTY}_{\text{TM}}$ → **co-R.E. 非 R.E.**（补集为 $\text{NONEMPTY}_{\text{TM}} = \{\langle M\rangle : L(M) \neq \emptyset\} \in \text{R.E.}$，Rice 定理或 $H \le \text{NONEMPTY}_{\text{TM}}$ 证非 REC） |
| **有限性** $\lvert L\rvert < \infty$ | $\text{FIN}_{\text{DFA}}$ → **REC**（查初态至接受态路径上有无环） | $\text{FIN}_{\text{CFG}}$ → **REC**（转 CNF 去无用符后查依赖图有无环） | $\text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}$ → **双非**（模式 ① 证 $\overline{H} \le \text{FIN}_{\text{TM}}$ 与 $H \le \text{INF}_{\text{TM}}$，模式 ② 证 $H \le \text{FIN}_{\text{TM}}$ 与 $\overline{H} \le \text{INF}_{\text{TM}}$） |
| **全集性 / 全停机** | $\text{ALL}_{\text{DFA}}$ → **REC**（DFA 终态非终态互换取补，再判空） | $\text{ALL}_{\text{CFG}}$（$L = \Sigma^*$）→ **co-R.E. 非 R.E.**（枚举漏串证 co-R.E.，$\overline{A_{\text{TM}}} \le \text{ALL}_{\text{CFG}}$ 证非 R.E.） | $\text{ALL}_{\text{TM}}$ 与 $\text{TOT}_{\text{TM}}$ 均 **双非**（上文双侧归约已证） |
| **包含性（containment）** $L_1 \subseteq L_2$ | $L_{\subseteq\text{FA}}$ → **REC**（$L_1 \cap \overline{L_2} = \emptyset$ 转 FA 判空） | $L(G_1) \subseteq L(G_2)$ → **co-R.E. 非 R.E.**（令 $G_1 = G_{\Sigma^*}$ 得 $\text{ALL}_{\text{CFG}} \le L_{\subseteq\text{CFG}}$） | $L(M_1) \subseteq L(M_2)$ → **双非**（固定 $M_1$ 接受 $\Sigma^*$ 得 $\text{ALL}_{\text{TM}} \le L_{\subseteq\text{TM}}$） |
| **等价性（equivalence）** $L_1 = L_2$ | $\text{EQ}_{\text{DFA}}$ → **REC**（构造对称差 symmetric difference $(L_1 - L_2) \cup (L_2 - L_1)$ 的 DFA 再判空） | $\text{EQ}_{\text{CFG}}$ → **co-R.E. 非 R.E.**（枚举串用 $A_{\text{CFG}}$ 找差异串证 co-R.E.；配全集文法 $G_{\Sigma^*}$ 得 $\text{ALL}_{\text{CFG}} \le \text{EQ}_{\text{CFG}}$ 证非 R.E.） | $\text{EQ}_{\text{TM}}$ → **双非**（上文已用固定 $\emptyset$ / $\Sigma^*$ 常量机直接证完 $\text{EQ}_{\text{TM}}, \text{NEQ}_{\text{TM}} \notin \text{R.E.}$） |
| **交集空性** $L_1 \cap L_2 = \emptyset$ | $E_{\cap\text{DFA}}$ → **REC**（乘积构造交集 DFA 再判空） | $E_{\cap\text{CFG}}$ → **co-R.E. 非 R.E.**（枚举串用 $A_{\text{CFG}}$ 查共同成员证 co-R.E.；将合法计算历史拆成奇步正确 $G_1$ 与偶步正确 $G_2$ 的交集，得 $\overline{A_{\text{TM}}} \le E_{\cap\text{CFG}}$ 证非 R.E.） | $L(M_1) \cap L(M_2) = \emptyset$ → **co-R.E. 非 R.E.**（补集即第 2 节已证的 R.E. 非 REC 真题） |
| **语言类归属** | 正则语言自身恒正则/CFL/REC | CFG 是否正则（$\{\langle G\rangle : L(G) \text{ regular}\}$）→ **不可判定**（与 $\text{ALL}_{\text{CFG}}$ 类似归约） | $R_{\text{TM}}, \text{CF}_{\text{TM}}, \text{REC}_{\text{TM}}$ → **双非**（将上文 $R_{\text{TM}}$ 双侧构造中的 $K$ 分别换成 $\{0^n 1^n 2^n : n \ge 0\}$ 或 $H$ 即证完 $\text{CF}_{\text{TM}}$ 与 $\text{REC}_{\text{TM}}$） |

## 5. 【课堂与前瞻补充】可枚举性与计算复杂性概览

### 可枚举性（Enumerability）与枚举器

#### 小例引入 · 如何从输出流中判断 `01` 是否在语言里？

> Two Turing machines print strings of their languages onto an output tape separated by `#`:
>
> - **Machine A (arbitrary order)**: `11 # 0 # 101 # 00 # ...`
> - **Machine B (strictly increasing shortlex order)**: `e # 0 # 1 # 00 # 10 # ...`
>
> For each machine, explain whether you can always decide in finite time if `01` belongs to its language.

- **对 Machine A**：若 `01` 在语言中，只需等待它被打印出来即可接受；但若 `01` 不在语言中，由于输出没有顺序约束，机器可能永远在后面输出其他串，我们无法在有限步内断定 `01` 以后不会出现（只能**半判定**）。
- **对 Machine B**：由于按先长度递增、同长按字典序（shortlex order）严格递增输出，一旦机器打印出排在 `01` 后面的串 `10`，就确定 `01` 已被跳过且绝不会再出现，可以立刻停机拒绝（可**判定**）。

#### 枚举器定义与两条等价定理

**枚举器（enumerator）** 是一台带工作带与一条专用只写输出带的图灵机：从空输入启动，按规则在输出带上依次打印字符串（用分隔符隔开），它输出的所有字符串构成其枚举的语言 $L$。枚举器允许重复打印同一串；当 $L = \emptyset$ 时不打印任何串；当 $L$ 有限时，可在打印完所有成员后停机或一直运行而不输出新串；当 $L$ 无穷时永不停机。

1. **普通可枚举（Turing-enumerable） $\iff$ R.E. 语言**：
   - **枚举器 $\implies$ 半判定器**：因输出带只写不可回读，半判定器在模拟枚举器的同时，把枚举器每写入输出带的一个字符同步记录到自己的**工作带**缓冲区；每当枚举器写出分隔符时，在工作带上核对当前缓冲串是否等于 $w$，相等即停机接受，不等则清空缓冲区继续模拟。
   - **半判定器 $\implies$ 枚举器**：按 shortlex 顺序用交错模拟轮流推进半判定器在 $\Sigma^*$ 各串上的运行，每发现一个被接受的串即打印到输出带上。
2. **严格递增可枚举（按 shortlex 顺序严格递增输出） $\iff$ REC 语言**：
   - **严格递增枚举器 $\implies$ 判定器（按 $L$ 有限与无穷分情形证明存在性）**：
     - **情形 1（$L$ 有限）**：任意有限语言本身可判定——直接把 $L$ 的有限个成员写入判定器的有限状态表中逐一比对即可（注意：此处不是运行枚举器等待它结束，因为一般无法判定枚举器是否已经打印完最后一个串）；
     - **情形 2（$L$ 无穷）**：模拟严格递增枚举器并在工作带缓冲每个输出串。由于 shortlex 顺序下排在 $w$ 之前的串只有有限个，而 $L$ 有无穷多个成员，枚举器必在有限步内输出 $w$（接受）或输出严格大于 $w$ 的串（拒绝）。
   - **判定器 $\implies$ 严格递增枚举器**：按 shortlex 顺序依次生成 $\Sigma^*$ 中的每个串，交给总停机的判定器检查，接受则打印，拒绝则跳过。

::: details 延伸 · 为何任意无穷的 R.E. 语言必含无穷的可判定子集？
取该无穷 R.E. 语言的无序枚举器，保留并输出它打印的第 1 个串；此后只保留并输出在 shortlex 顺序下严格大于上一个保留串的字符串。因为每个串之前只有有限个串，而原语言有无穷多个不同成员，因此总能等到下一个更大的串。这样得到一个严格递增枚举器，其输出的无穷子集必然是 REC（可判定）语言。
:::

### 计算复杂性概览（$P$、$NP$ 与 $NP$-完全）

#### 小例引入 · 验证答案与寻找答案的效率差距

> Consider the Boolean formula $\varphi = (x_1 \lor \neg x_2) \land (x_2 \lor x_3)$.
>
> 1. Verify whether the assignment $(x_1, x_2, x_3) = (0, 0, 1)$ satisfies $\varphi$.
> 2. If a formula has $n$ variables, compare evaluating one given assignment against testing all possible truth assignments.

将 $(x_1, x_2, x_3) = (0, 0, 1)$ 代入 $\varphi$：第一子句 $0 \lor \neg 0 = 1$，第二子句 $0 \lor 1 = 1$，合取结果为真，只需线性扫一遍公式即可完成验证。但若要从头穷举 $n$ 个变量的全部真值赋值，组合数为 $2^n$：当 $n = 10$ 时 $n^2 = 100$ 而 $2^n = 1024$；当 $n = 30$ 时 $n^2 = 900$ 而 $2^{30} > 10^9$。**计算复杂性（computational complexity）** 研究的正是可判定问题随输入长度 $n$ 增长时的时间开销。

#### 核心定义与包含关系

- **多项式时间（polynomial time）**：若存在常数 $c, k > 0$，使图灵机对**所有**长度为 $n$ 的输入，最坏情况下的运行步数至多为 $c n^k + c$（记作 $O(n^k)$），则称该机器在多项式时间内运行。
- **语言类 $P$**：能被确定性图灵机（DTM）在多项式时间内判定的全部语言。$P$ 对补、并、交、连接等运算封闭：例如对 $A, B \in P$（分别由时间 $O(n^{k_1}), O(n^{k_2})$ 的判定器 $D_A, D_B$ 判定），判定 $w \in AB$ 只需枚举长度 $|w| = n$ 的全部 $n + 1$ 个切分位置 $w = uv$，分别运行 $D_A(u)$ 与 $D_B(v)$，总时间至多 $(n + 1) \cdot O(n^{k_1} + n^{k_2}) = O(n^{\max(k_1, k_2) + 1})$，仍为多项式时间。
- **语言类 $NP$**：等价地有两条标准定义：
  1. **非确定性多项式时间定义**：能被非确定性图灵机（NTM）在多项式时间内判定的语言（要求对长度为 $n$ 的输入，NTM 的**所有计算分支**均在 $O(n^k)$ 步内停机）；
  2. **多项式时间验证器（verifier）定义**：存在确定性多项式时间判定器 $V$ 与多项式 $p$，使得对所有输入串 $x$ 满足双向充要条件
     $$x \in L \iff \exists c \in \Sigma^*,\ |c| \le p(|x|) \land V(x, c) = \text{accept},$$
     其中 $c$ 称为**证书（certificate）**。注意双向要求缺一不可：每个成员必须至少有一份可通过验证的短证书（如上面的 $\varphi$ 有满足赋值 $(0, 0, 1)$），每个非成员则绝不能有任何可通过验证的短证书（如不可满足公式 $x_1 \land \neg x_1$ 对所有赋值都使 $V$ 拒绝）。
- **包含关系 $P \subseteq NP \subseteq \text{REC}$**：每台确定性图灵机都是分支数为 1 的 NTM，故 $P \subseteq NP$；对任意 $L \in NP$，确定性判定器可穷举全部有限个长度 $\le p(|x|)$ 的证书 $c$ 并逐一运行 $V(x, c)$，必在有限步内停机，故 $NP \subseteq \text{REC}$。$P = NP$ 是否成立仍是未解问题；且 $A, B \in NP \implies AB \in NP$（NTM 非确定猜出切分位置后分别运行两台多项式时间 NTM）。
- **多项式时间归约（polynomial-time reduction）$A \le_P B$**：与第 2 节一般映射归约同样满足 $x \in A \iff f(x) \in B$，但额外要求转换函数 $f$ 可由确定性图灵机在**多项式时间内**算出。由此得 $B \in P \implies A \in P$（逆否：$A \notin P \implies B \notin P$）。
- **$NP$-完全（$NP$-complete, NPC）**：语言 $C \in \text{NPC}$ 当且仅当：① $C \in NP$；② 对所有 $A \in NP$ 均有 $A \le_P C$（称为 $NP$-hard）。证明新问题 $B \in \text{NPC}$ 时，只需证明 $B \in NP$，并选一个已知 NPC 问题 $A$ 构造 $A \le_P B$（多项式的复合仍为多项式，故 $X \le_P A$ 与 $A \le_P B$ 复合即得 $X \le_P B$）。

#### 三个经典 NPC 问题与完整归约样例

- **SAT（Boolean Satisfiability）**：
  > Given a Boolean formula $\varphi$ in conjunctive normal form, determine whether there exists a truth assignment to its variables that makes $\varphi$ evaluate to true.
- **Clique（团问题）**：
  > Given an undirected graph $G = (V, E)$ and an integer $k \ge 1$, determine whether $G$ contains a subset of $k$ vertices that are pairwise adjacent.
- **Vertex Cover（顶点覆盖）**：
  > Given an undirected graph $G = (V, E)$ and an integer $k \ge 0$, determine whether there exists a subset $U \subseteq V$ of at most $k$ vertices such that every edge in $E$ has at least one endpoint in $U$.

**完整多项式时间归约样例（$\text{Clique} \le_P \text{Vertex Cover}$）**：
1. **证 $\text{Vertex Cover} \in NP$**：证书为顶点子集 $U \subseteq V$（$|U| \le k$）。验证器逐条检查 $E$ 中的每条边是否至少有一个端点在 $U$ 中，耗时关于图规模多项式。
2. **构造转换函数 $f(\langle G, k\rangle) = \langle \overline{G}, |V| - k\rangle$**：其中 $\overline{G} = (V, \overline{E})$ 是 $G$ 的补图（两顶点在 $\overline{G}$ 中有边当且仅当它们在 $G$ 中无边）。枚举全部 $\binom{|V|}{2}$ 对顶点并翻转边的有无，耗时 $O(|V|^2)$，属于多项式时间。
3. **小图核对与双向等价证明**：
   - 取 4 顶点图 $G$：$V = \{1, 2, 3, 4\}$，$E = \{12, 13, 23, 34\}$，$k = 3$。其补图 $\overline{G}$ 的边集为 $\overline{E} = \{14, 24\}$，目标参数 $k' = 4 - 3 = 1$。在 $G$ 中 $S = \{1, 2, 3\}$ 是 3-团；在 $\overline{G}$ 中其补集 $V \setminus S = \{4\}$ 恰好覆盖所有边 $\{14, 24\}$。
   - **一般双向证明**：$S \subseteq V$（$|S| = k$）是 $G$ 中的 $k$-团 $\iff$ $S$ 中任意两点在 $G$ 中都有边 $\iff$ $S$ 中任意两点在 $\overline{G}$ 中都无边 $\iff$ $\overline{G}$ 的每条边至少有一个端点落在 $U = V \setminus S$ 中 $\iff$ $U = V \setminus S$（大小 $|V| - k$）是 $\overline{G}$ 的顶点覆盖。

#### 第三次小测第 19–20 题 · $P / NP / \text{NPC}$ 高频变形判定技巧（假设 $P \neq NP$）

- **参数锁死为常数 $\implies \in P$**：判断图 $G$ 是否含大小固定为 $4$ 的团（`4-Clique`）只需枚举 $\binom{n}{4} = O(n^4)$ 个四元组检查 6 条边，属于 **$P$**；只有 $k$ 作为输入参数时 `k-Clique` 才为 NPC。
- **把已知 NPC 问题包装进单元素 / 公共解 $\implies \notin P$**：若“判断指定顶点 $v$ 是否属于某个 $k$-团”在 $P$ 中，对全部 $n$ 个顶点逐一调用一次就能在多项式时间内解 `k-Clique`；若“判断 3-CNF 公式 $F, H$ 是否有公共满足赋值”在 $P$ 中，令 $H = F$ 就解了 `3-SAT`，均与 $P \neq NP$ 矛盾。
- **给证书就能多项式验 $\implies \in NP$**：`Independent Set`（验 $k$ 点两两无边）、“恰有一半变量取真使 $F$ 满足”（验赋值满足 $F$ 且计数为半）均属于 **$NP$**；若赋值已在输入中给定，仅检验它是否满足 $F$ 属于 **$P$**（在 $P \neq NP$ 下绝非 NPC）。
- **“至少两个不同满足赋值”（`2-Solutions-3SAT`）$\in \text{NPC}$**：本身在 $NP$（证书为两组不同满足赋值）；从 `3-SAT` 多项式归约时引入 3 个新变量 $x, y, z$ 构造 $F' = F \land (x \lor y \lor z)$——若 $F$ 有解则新子句有 7 种真值赋值产生至少 2 个不同解，若 $F$ 无解则 $F'$ 亦无解。

### 全章分类总览维恩图

综合第 1–5 节已经定义并证明的全部代表语言，所有语言 $2^{\Sigma^*}$ 的四区分类如下：

<div class="dia"><svg viewBox="0 0 604 294" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="588" height="278" rx="12" class="box"/>
  <text x="24" y="34" font-size="12.5" font-weight="bold">所有语言 2<tspan dy="-5" font-size="9">Σ</tspan><tspan dy="-3" font-size="8">*</tspan><tspan dy="8">（不可数）</tspan></text>
  <ellipse cx="222" cy="148" rx="164" ry="86" class="node" fill-opacity="0.22" stroke-width="1.8"/>
  <ellipse cx="382" cy="148" rx="164" ry="86" class="node" fill-opacity="0.14" stroke-dasharray="6 3" stroke-width="1.8"/>
  <text x="140" y="96" text-anchor="middle" font-size="13" font-weight="bold">R.E.（可半判定）</text>
  <text x="140" y="122" text-anchor="middle" font-size="11.5">H, H<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">, H</tspan><tspan dy="3" font-size="8">e</tspan><tspan dy="-3">, A</tspan><tspan dy="3" font-size="8">TM</tspan></text>
  <text x="140" y="145" text-anchor="middle" font-size="10">SOME<tspan dy="3" font-size="7.5">TM</tspan><tspan dy="-3">, NONEMPTY</tspan><tspan dy="3" font-size="7.5">TM</tspan></text>
  <text x="140" y="168" text-anchor="middle" font-size="10.5">L(M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">) ∩ L(M</tspan><tspan dy="3" font-size="8">2</tspan><tspan dy="-3">) ≠ ∅</tspan></text>
  <text x="472" y="96" text-anchor="middle" font-size="13" font-weight="bold">co-R.E.（补可半判定）</text>
  <text x="472" y="122" text-anchor="middle" font-size="11.5">H̄, H̄<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">, H̄</tspan><tspan dy="3" font-size="8">e</tspan><tspan dy="-3">, Ā</tspan><tspan dy="3" font-size="8">TM</tspan></text>
  <text x="472" y="145" text-anchor="middle" font-size="11">EMPTY<tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">, E</tspan><tspan dy="3" font-size="8">∩CFG</tspan></text>
  <text x="472" y="168" text-anchor="middle" font-size="11">ALL<tspan dy="3" font-size="8">CFG</tspan><tspan dy="-3">, EQ</tspan><tspan dy="3" font-size="8">CFG</tspan></text>
  <text x="302" y="96" text-anchor="middle" font-size="13" font-weight="bold">REC（可判定）</text>
  <rect x="244" y="108" width="116" height="86" rx="8" class="node" stroke-width="1.4"/>
  <text x="302" y="128" text-anchor="middle" font-size="11" font-weight="bold">P ⊆ NP ⊆ REC</text>
  <text x="302" y="147" text-anchor="middle" font-size="11">RL ⊂ CFL</text>
  <text x="302" y="166" text-anchor="middle" font-size="11">A<tspan dy="3" font-size="8">DFA</tspan><tspan dy="-3">, E</tspan><tspan dy="3" font-size="8">DFA</tspan></text>
  <text x="302" y="185" text-anchor="middle" font-size="11">A<tspan dy="3" font-size="8">CFG</tspan><tspan dy="-3">, E</tspan><tspan dy="3" font-size="8">CFG</tspan></text>
  <text x="302" y="264" text-anchor="middle" font-size="11" font-weight="bold">双非：TOT<tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">(A</tspan><tspan dy="3" font-size="8">3</tspan><tspan dy="-3">)、ALL</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、EQ</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、FIN</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、R</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、CF</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、REC</tspan><tspan dy="3" font-size="8">TM</tspan></text>
</svg></div>

::: tip 本章回听定位（2026-12-12 朋辈辅学 · 1:29:42，主讲可判定性）
- **证明题优先回听**：`03:45` **归约方向** · `10:16` **可数性与停机问题** · `14:06` **对角线证明** · `23:58` **归约例题**。
- **全章完整时间点**：`00:08` 图灵机编码 · `03:45` 归约方向 · `10:16` 可数性与停机问题 · `14:06` 对角线证明 · `23:58` 归约例题 · `45:41` **Rice 定理与半判定性** · `1:07:26` 正则语言和上下文无关语言的判定问题（另见 `2026-10-24` 前瞻 `40:01` 不可判定性与归约、`48:25` 复杂性概览）。
:::

<SectionPractice section="undecidability" />
