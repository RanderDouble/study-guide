# 图灵机理论基础与可计算函数

## 1. 确定性图灵机（DTM）与经典组合机 {#标准图灵机、格局与组合机追踪}

### 真题引入 1 · 读图题（Quiz 2 第 14 题）

> The input string `0w` (where $w$ is the binary representation of a positive integer $x$) is surrounded by blank symbols $\sqcup$ on both sides of the tape. The head starts on the leftmost `0` in initial state $q_0$. When the Turing machine below halts in state $h$, what integer is represented on the tape?
>
> - **A.** $x - 1$
> - **B.** $2x$
> - **C.** $x + 1$
> - **D.** $2x + 1$

<div class="dia"><svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-q14" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="18" y1="96" x2="48" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <circle cx="72" cy="96" r="22" class="node"/><text x="72" y="101" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">0</tspan></text>
  <path d="M 58 76 C 46 38, 98 38, 86 76" fill="none" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="72" y="22" text-anchor="middle" font-size="11">0 → 0, R</text>
  <text x="72" y="36" text-anchor="middle" font-size="11">1 → 1, R</text>
  <line x1="94" y1="96" x2="188" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="141" y="86" text-anchor="middle" font-size="11">⊔ → ⊔, L</text>
  <circle cx="212" cy="96" r="22" class="node"/><text x="212" y="101" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">1</tspan></text>
  <path d="M 198 76 C 186 38, 238 38, 226 76" fill="none" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="212" y="34" text-anchor="middle" font-size="11">1 → 0, L</text>
  <line x1="234" y1="96" x2="328" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="281" y="86" text-anchor="middle" font-size="11">0 → 1, L</text>
  <circle cx="352" cy="96" r="22" class="node"/><text x="352" y="101" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">2</tspan></text>
  <path d="M 338 76 C 326 38, 378 38, 366 76" fill="none" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="352" y="22" text-anchor="middle" font-size="11">0 → 0, L</text>
  <text x="352" y="36" text-anchor="middle" font-size="11">1 → 1, L</text>
  <line x1="374" y1="96" x2="468" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="421" y="86" text-anchor="middle" font-size="11">⊔ → ⊔, S</text>
  <circle cx="492" cy="96" r="22" class="node hl"/><circle cx="492" cy="96" r="17" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="492" y="101" text-anchor="middle" font-size="13" font-weight="bold">h</text>
  <text x="280" y="142" text-anchor="middle" font-size="11" class="atxt">边标签含义：读 → 写, 移动方向（⊔ 空格，L 左移，R 右移，S 原地不动，h 停机）</text>
</svg></div>

#### 图灵机的组成与运行方式

<div class="dia"><svg viewBox="0 0 560 148" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-tm-arch" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <text x="32" y="44" font-size="14" class="atxt">……</text>
  <rect x="64" y="20" width="46" height="38" class="cell"/><text x="87" y="44" text-anchor="middle" font-size="14">⊔</text>
  <rect x="110" y="20" width="46" height="38" class="cell hl"/><text x="133" y="44" text-anchor="middle" font-size="14" font-weight="bold">0</text>
  <rect x="156" y="20" width="46" height="38" class="cell"/><text x="179" y="44" text-anchor="middle" font-size="14">1</text>
  <rect x="202" y="20" width="46" height="38" class="cell"/><text x="225" y="44" text-anchor="middle" font-size="14">0</text>
  <rect x="248" y="20" width="46" height="38" class="cell"/><text x="271" y="44" text-anchor="middle" font-size="14">1</text>
  <text x="312" y="44" font-size="14" class="atxt">⊔ ……（两侧无限空格）</text>
  <line x1="133" y1="86" x2="133" y2="62" class="arrow" marker-end="url(#arr-tm-arch)"/>
  <rect x="66" y="88" width="134" height="44" rx="8" class="node"/>
  <text x="133" y="108" text-anchor="middle" font-size="12" font-weight="bold">读写头 + 控制器</text>
  <text x="133" y="124" text-anchor="middle" font-size="11">当前状态 q<tspan dy="2.5" font-size="8">0</tspan></text>
  <rect x="220" y="84" width="330" height="50" rx="8" class="box"/>
  <text x="232" y="104" font-size="11" font-weight="bold">本题状态图每步查表（复合动作）：</text>
  <text x="232" y="122" font-size="10.5">(状态 q, 读 a) → (新状态 p, 写 b 并按 L / R / S 移动)</text>
</svg></div>

确定性图灵机（deterministic Turing machine, DTM）由三部分组成：**纸带（tape）**、**读写头（read/write head）** 和**状态转移规则（transition function）**。

- **纸带**：由一排格子组成，每格放一个符号。本题在输入 `0w` 的两侧放有无限空格 $\sqcup$。
- **读写头**：每次指向纸带上的一个格子，负责读取（read）当前格字符、改写（write）当前格字符，并向左/向右移动（move）一格或留在原地。
- **状态转移规则**：根据当前状态与当前格字符，唯一确定下一状态与读写头动作。进入停机态（halting state）$h$ 时运行停止（halt）。

#### 样例演示与一般性证明

<Walkthrough title="纸带 + 转移规则图联动演示（以 x = 5 即 ⊔ 0 1 0 1 ⊔ 为例）" :steps="[
  '步骤 0（初始，状态 q₀）：读写头指在最左 0 上。查下方状态图：q₀ 读 0 走自环 0→0, R（保持 0 不变，右移一格）。',
  '步骤 1（执行首次自环，仍在 q₀）：读写头移到第 2 格的 1 上，状态仍为 q₀。后续在 q₀ 读 1、0、1 同样按自环不改字连续右移。',
  '步骤 2（q₀ 读到右侧 ⊔）：越过 0101 后落到右侧空格 ⊔，触发边 ⊔→⊔, L：不改字、左移一格，进入状态 q₁。',
  '步骤 3（在 q₁ 读最低位 1）：读写头指在最右端 1 上。查图：q₁ 读 1 走自环 1→0, L，把该格改为 0 并左移一格。',
  '步骤 4（在 q₁ 读倒数第二位 0）：纸带已变为 0100，读写头指在倒数第二位 0 上。查图：q₁ 读 0 走边 0→1, L，改为 1 并左移切入 q₂。',
  '步骤 5（进入 q₂，保持高位不变）：纸带变为 0110，读写头指在第二位 1 上。q₂ 读 1 与 0 均不改字左移。',
  '步骤 6（q₂ 回到左侧 ⊔ 并停机）：越过高位到达左侧空格 ⊔，触发边 ⊔→⊔, S，停在原地并进入停机态 h。结果 0110 = 6 = x + 1。'
]">
<div class="dia"><svg viewBox="0 0 560 244" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-tm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-">
    <text x="16" y="34" font-size="11.5" font-weight="bold">纸带</text>
    <rect x="52" y="12" width="42" height="32" class="cell"/><text x="73" y="33" text-anchor="middle" font-size="13">⊔</text>
    <rect x="94" y="12" width="42" height="32" class="cell"/><text x="115" y="33" text-anchor="middle" font-size="13">0</text>
    <rect x="136" y="12" width="42" height="32" class="cell"/><text x="157" y="33" text-anchor="middle" font-size="13">1</text>
    <rect x="178" y="12" width="42" height="32" class="cell"/><text x="199" y="33" text-anchor="middle" font-size="13" data-show="1-5">0</text><text x="199" y="33" text-anchor="middle" font-size="13" font-weight="bold" data-show="6-">1</text>
    <rect x="220" y="12" width="42" height="32" class="cell"/><text x="241" y="33" text-anchor="middle" font-size="13" data-show="1-4">1</text><text x="241" y="33" text-anchor="middle" font-size="13" font-weight="bold" data-show="5-">0</text>
    <rect x="262" y="12" width="42" height="32" class="cell"/><text x="283" y="33" text-anchor="middle" font-size="13">⊔</text>
    <text x="322" y="25" font-size="11.5" class="atxt">样例输入 0101 (x = 5)</text>
    <text x="322" y="42" font-size="11.5" font-weight="bold" class="atxt" data-show="7-">停机结果 0110 (= 6)</text>
  </g>
  <g data-show="1"><line x1="115" y1="68" x2="115" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="115" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q<tspan dy="2.5" font-size="8">0</tspan><tspan dy="-2.5">)</tspan></text></g>
  <g data-show="2"><line x1="157" y1="68" x2="157" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="157" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q<tspan dy="2.5" font-size="8">0</tspan><tspan dy="-2.5"> 读 1)</tspan></text></g>
  <g data-show="3"><line x1="283" y1="68" x2="283" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="283" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q<tspan dy="2.5" font-size="8">0</tspan><tspan dy="-2.5"> 读到 ⊔)</tspan></text></g>
  <g data-show="4"><line x1="241" y1="68" x2="241" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="241" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5"> 读 1)</tspan></text></g>
  <g data-show="5"><line x1="199" y1="68" x2="199" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="199" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5"> 读 0)</tspan></text></g>
  <g data-show="6"><line x1="157" y1="68" x2="157" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="157" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q<tspan dy="2.5" font-size="8">2</tspan><tspan dy="-2.5">)</tspan></text></g>
  <g data-show="7"><line x1="73" y1="68" x2="73" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="73" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (h 停机)</text></g>
  <line x1="16" y1="92" x2="544" y2="92" stroke="currentColor" stroke-opacity="0.18"/>
  <g data-show="1-">
    <text x="16" y="112" font-size="11" class="atxt">完整转移规则图（当前激活状态高亮）：</text>
    <line x1="20" y1="190" x2="52" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <line x1="100" y1="190" x2="196" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="148" y="180" text-anchor="middle" font-size="10.5">⊔ → ⊔, L</text>
    <line x1="244" y1="190" x2="340" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="292" y="180" text-anchor="middle" font-size="10.5">0 → 1, L</text>
    <line x1="388" y1="190" x2="474" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="431" y="180" text-anchor="middle" font-size="10.5">⊔ → ⊔, S</text>
    <circle cx="78" cy="190" r="22" class="node" data-hl="1-3"/><text x="78" y="195" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">0</tspan></text>
    <path d="M 65 170 C 53 136, 103 136, 91 170" fill="none" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="78" y="138" text-anchor="middle" font-size="10">0→0,R / 1→1,R</text>
    <circle cx="222" cy="190" r="22" class="node" data-hl="4-5"/><text x="222" y="195" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">1</tspan></text>
    <path d="M 209 170 C 197 136, 247 136, 235 170" fill="none" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="222" y="138" text-anchor="middle" font-size="10">1→0, L</text>
    <circle cx="366" cy="190" r="22" class="node" data-hl="6"/><text x="366" y="195" text-anchor="middle" font-size="13" font-weight="bold">q<tspan dy="3" font-size="9">2</tspan></text>
    <path d="M 353 170 C 341 136, 391 136, 379 170" fill="none" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="366" y="138" text-anchor="middle" font-size="10">0→0,L / 1→1,L</text>
    <circle cx="502" cy="190" r="22" class="node" data-hl="7"/><circle cx="502" cy="190" r="17" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="502" y="195" text-anchor="middle" font-size="13" font-weight="bold">h</text>
  </g>
  <text x="280" y="232" text-anchor="middle" font-size="10.5" class="atxt">边标签：读 → 写, 移动方向（⊔ 空格，L 左移，R 右移，S 原地，h 停机）</text>
</svg></div>
</Walkthrough>

**为什么对任意正整数 $x$ 都一定是 $x + 1$？（一般性证明）**

上面的 $x = 5$ 演示能帮你在选择题中排除 A（$4$）、B（$10$）、D（$11$）；要确认对**任意正整数 $x$** 都成立，核对二进制加 1 规则与三个状态的对应关系即可：

- **二进制加 1 的通用规则**：从最低位向左扫描，将末尾连续的一串 `1`（可能 0 个或多个）全部改写成 `0`，遇到**第一个 `0`** 时将其改写成 `1`，更高位全部不变。
- **$q_0$ 定位最低位**：无论 $w$ 多长，遇 `0/1` 均不改字右移，读到右侧 $\sqcup$ 退回一格，停在最低位。
- **$q_1$ 执行通用进位**：末尾若有连续 $k$ 个 `1`（$k \ge 0$），沿自环 `1 → 0, L` 全部翻为 `0` 并左移；随后遇到第一个 `0`（因最左预留了前导 `0`，即使 $w$ 全是 `1` 也必能遇到该 `0`），沿边 `0 → 1, L` 翻为 `1` 并退出进位进入 $q_2$。
- **$q_2$ 保持高位不变**：不改写剩余高位数字，左移到左侧 $\sqcup$ 后经 `⊔ → ⊔, S` 进入停机态 $h$。

因此对任意正整数 $x$，停机时纸带表示的数值严格等于 $x + 1$，答案选 **C**。

#### 边界例子：当 $w$ 的每一位都是 `1` 时，进位写在哪里？

取 $x = 3$，$w = \texttt{11}$，完整输入是带前导零的 `011`：
- 在 $q_1$ 状态向左进位时，两位 `1` 沿自环 `1 → 0, L` 依次变成 `0`，读写头继续左移一格。
- 读写头正好读到预留的前导 `0`，触发边 `0 → 1, L` 将它改成 `1`（纸带变为 `100`，即十进制 $4$）并左移到左侧空格 $\sqcup$ 进入 $q_2$；随后在 $q_2$ 读到 $\sqcup$ 走边 `⊔ → ⊔, S` 进入停机态 $h$。
- 如果没有这个前导 `0`，读写头在 $q_1$ 越过最高位后会直接读到左侧空格 $\sqcup$，而图中 $q_1$ 对 $\sqcup$ 没有出边，机器无法完成进位。

### 从读图到教材五元组

上题按复合边执行，一步可以同时改写和移动。教材采用更基础的单动作定义（写符号与移动拆开），并在纸带最左端固定一个不能覆盖的**左端标记（left-end marker）** $\triangleright$。

教材将确定性图灵机定义为五元组 $M = (K, \Sigma, \delta, s, H)$（下表以原题状态图的 4 个状态作对照；改写成教材拆步版时还需加入过渡状态并补全未画出的转移）：

| 符号 | 含义 | 对照上面的二进制加一机 |
| :--- | :--- | :--- |
| $K$ | 有限状态集合（finite set of states） | 原图 $\{q_0, q_1, q_2, h\}$ |
| $\Sigma$ | 有限纸带符号集合（finite tape alphabet） | 包含输入字母表 $\Sigma_0 = \{0, 1\}$，以及**左端标记 $\triangleright$** 和**空格 $\sqcup$** |
| $s$ | 起始状态（initial state，$s \in K$） | $q_0$ |
| $H$ | 停机状态集合（halting states，$H \subseteq K$） | 本题只有 $h$，停机后读取纸带结果 |
| $\delta$ | 状态转移函数（transition function） | 给定非停机状态和当前格符号，唯一确定下一状态和一个动作 |

$$
\delta:(K-H)\times\Sigma\longrightarrow K\times
\big((\Sigma-\{\triangleright\})\cup\{\leftarrow,\rightarrow\}\big).
$$

左边的输入是一对值，例如 $(q_1, 1)$；右边第一项是下一状态，第二项只能选**写一个符号且不动**或**移动一格且不改字**。左端标记 $\triangleright$ 不能被覆盖，读到它时只能右移，即 $\delta(q, \triangleright) = (p, \rightarrow)$。

- **$H$、接受与 $L(M)$**：用于判定语言时，常设 $H = \{y, n\}$（进入 $y$ 停机**接受 / accept**，进入 $n$ 停机**拒绝 / reject**；接受必停机，停机不一定接受）。图灵机 $M$ 接受的所有输入串组成的集合记作 **$L(M) = \{w \in \Sigma_0^* : M \text{ accepts } w\}$**。

**两种状态图写法对照（以例题中 $q_1$ 的 `1 → 0, L` 为例）**：

<div class="dia"><svg viewBox="0 0 560 132" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-not" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="236" height="116" rx="8" class="box"/>
  <text x="126" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">合并写法（小测/常见图 · 1 步）</text>
  <circle cx="126" cy="89" r="19" class="node"/><text x="126" y="94" text-anchor="middle" font-size="12.5" font-weight="bold">q<tspan dy="3" font-size="8.5">1</tspan></text>
  <path d="M 115 71 C 103 44, 149 44, 137 71" fill="none" class="arrow" marker-end="url(#arr-not)"/>
  <text x="126" y="45" text-anchor="middle" font-size="11">1 → 0, L</text>
  <text x="126" y="118" text-anchor="middle" font-size="10" class="atxt">同一步内改写为 0 并左移一格</text>
  <text x="262" y="72" text-anchor="middle" font-size="16" font-weight="bold">≡</text>
  <rect x="280" y="8" width="272" height="116" rx="8" class="box"/>
  <text x="416" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">教材基础定义（写与移拆开 · 2 步）</text>
  <circle cx="336" cy="76" r="20" class="node"/><text x="336" y="81" text-anchor="middle" font-size="12.5" font-weight="bold">q<tspan dy="3" font-size="8.5">1</tspan></text>
  <circle cx="496" cy="76" r="20" class="node hl"/><text x="496" y="81" text-anchor="middle" font-size="12.5" font-weight="bold">q<tspan dy="3" font-size="8.5">1</tspan><tspan dy="-3">'</tspan></text>
  <path d="M 355 68 Q 416 42, 476 68" fill="none" class="arrow" marker-end="url(#arr-not)"/>
  <text x="416" y="50" text-anchor="middle" font-size="10.5">① δ(q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">, 1) = (q</tspan><tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">', 0)</tspan></text>
  <path d="M 476 84 Q 416 110, 355 84" fill="none" class="arrow" marker-end="url(#arr-not)"/>
  <text x="416" y="110" text-anchor="middle" font-size="10.5">② δ(q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">', 0) = (q</tspan><tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5">, ←)</tspan></text>
</svg></div>

- **为什么第 ② 步括号里写 `0`**：第 ① 步只把当前格从 `1` 改成 `0`、读写头不动并切入过渡状态 $q_1'$；第 ② 步开始时，当前格字符正是刚写完的 `0`，故写作 $\delta(q_1', 0) = (q_1, \leftarrow)$ 再左移回 $q_1$。
- **有状态变化与不改字的情形**：若原边跳向新状态（如 $q_1$ 经 `0 → 1, L` 到 $q_2$），插过渡态 $q_{12}$ 拆为 $\delta(q_1, 0) = (q_{12}, 1)$ 与 $\delta(q_{12}, 1) = (q_2, \leftarrow)$；若原边不改字（如 `0 → 0, R`），直接 1 步写成 $\delta(q_0, 0) = (q_0, \rightarrow)$。

#### 如何记录某一步的配置

- **配置（configuration）**：同时记录“当前状态、纸带内容、读写头位置”。
  - 下划线写法：$(q_0, \triangleright\sqcup\underline{0}101)$，下划线标出读写头当前所在格。
  - 逗号写法：$(q_0, \triangleright\sqcup 0, 101)$，逗号前最后一个字符是读写头当前所在格。
- **标准初始配置**：$(s, \triangleright\underline{\sqcup}w)$。含义为初始处于状态 $s$，纸带从左端标记 $\triangleright$ 起空一格 $\sqcup$ 再放输入 $w$，读写头初始停在该空格 $\sqcup$ 上（若题干另行指定起始位置，按题干执行）。

### 比较三种机器的存储能力

考虑输入串 `aabb`（以及加入第三段后的 `aabbcc`），对比有限自动机、下推自动机和图灵机的存储与读写能力：

<div class="dia"><svg viewBox="0 0 760 242" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-cmp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="12" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="121" y="35" text-anchor="middle" font-size="13" font-weight="bold">有限自动机（DFA / NFA）</text>
  <rect x="49" y="50" width="36" height="28" class="cell"/><text x="67" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="85" y="50" width="36" height="28" class="cell"/><text x="103" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="121" y="50" width="36" height="28" class="cell hl"/><text x="139" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="157" y="50" width="36" height="28" class="cell"/><text x="175" y="69" text-anchor="middle" font-size="12">b</text>
  <line x1="80" y1="90" x2="162" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="121" y="106" text-anchor="middle" font-size="10.5" class="atxt">单向只读（不能回头/改写）</text>
  <line x1="24" y1="118" x2="218" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="24" y="139" font-size="11">• 存储：仅有限状态，无外存</text>
  <text x="24" y="162" font-size="11">• 停机：DFA 必停，NFA 可转 DFA</text>
  <text x="24" y="185" font-size="11">• 语言类：DFA = NFA（RL）</text>
  <text x="24" y="208" font-size="11" font-weight="bold">• 边界：✓ 模3余数  ✗ aⁿbⁿ</text>
  <line x1="234" y1="120" x2="266" y2="120" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="250" y="109" text-anchor="middle" font-size="10.5" font-weight="bold">+1 栈</text>
  <rect x="271" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="380" y="35" text-anchor="middle" font-size="13" font-weight="bold">下推自动机（DPDA / NPDA）</text>
  <rect x="279" y="52" width="28" height="26" class="cell"/><text x="293" y="70" text-anchor="middle" font-size="12">a</text>
  <rect x="307" y="52" width="28" height="26" class="cell"/><text x="321" y="70" text-anchor="middle" font-size="12">a</text>
  <rect x="335" y="52" width="28" height="26" class="cell hl"/><text x="349" y="70" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="363" y="52" width="28" height="26" class="cell"/><text x="377" y="70" text-anchor="middle" font-size="12">b</text>
  <line x1="296" y1="90" x2="372" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="335" y="106" text-anchor="middle" font-size="10.5" class="atxt">输入单向只读</text>
  <path d="M 412 56 L 412 104 L 468 104 L 468 56" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <rect x="418" y="64" width="44" height="17" class="cell hl"/><text x="440" y="77" text-anchor="middle" font-size="10.5">栈顶 a</text>
  <rect x="418" y="83" width="44" height="17" class="cell"/><text x="440" y="96" text-anchor="middle" font-size="10.5">栈底 a</text>
  <text x="440" y="50" text-anchor="middle" font-size="9.5" class="atxt">只看栈顶</text>
  <line x1="283" y1="118" x2="477" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="283" y="139" font-size="11">• 存储：状态 + 1 个无限栈</text>
  <text x="283" y="162" font-size="11">• 接受：读完 + 终态 + 栈空</text>
  <text x="283" y="185" font-size="11" font-weight="bold">• 语言类：DCFL ⊊ CFL</text>
  <text x="283" y="208" font-size="11" font-weight="bold">• 边界：✓ aⁿbⁿ, wwᴿ  ✗ aⁿbⁿcⁿ</text>
  <line x1="493" y1="120" x2="525" y2="120" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="509" y="109" text-anchor="middle" font-size="10.5" font-weight="bold">改写</text>
  <text x="509" y="136" text-anchor="middle" font-size="10.5" font-weight="bold">回头</text>
  <rect x="530" y="12" width="218" height="218" rx="10" class="node hl"/>
  <text x="639" y="35" text-anchor="middle" font-size="13" font-weight="bold">图灵机（DTM / NTM）</text>
  <rect x="549" y="50" width="36" height="28" class="cell"/><text x="567" y="69" text-anchor="middle" font-size="12">▷</text>
  <rect x="585" y="50" width="36" height="28" class="cell"/><text x="603" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="621" y="50" width="36" height="28" class="cell"/><text x="639" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="657" y="50" width="36" height="28" class="cell hl"/><text x="675" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="693" y="50" width="36" height="28" class="cell"/><text x="711" y="69" text-anchor="middle" font-size="12">b</text>
  <line x1="628" y1="90" x2="588" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <line x1="650" y1="90" x2="690" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="639" y="106" text-anchor="middle" font-size="10.5" class="atxt">可读可改写、可左右反复走</text>
  <line x1="542" y1="118" x2="736" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="542" y="139" font-size="11">• 存储：无限长可读写纸带</text>
  <text x="542" y="162" font-size="11" font-weight="bold">• 停机：可能重复同一配置</text>
  <text x="542" y="185" font-size="11">• 语言类：DTM = NTM（R.E.）</text>
  <text x="542" y="208" font-size="11" font-weight="bold">• 例子：逐轮核对 aⁿbⁿcⁿ</text>
</svg></div>

- **有限自动机（DFA）** 只有有限个状态。必存在 $i < j$ 使前缀 $a^i$ 与 $a^j$ 到达同一状态；分别接上后缀 $b^i$ 后，DFA 给出相同答案，但 $a^i b^i \in \{a^n b^n\}$ 而 $a^j b^i \notin \{a^n b^n\}$，因此 DFA 无法识别 $\{a^n b^n\}$（NFA 可通过有限状态集合模拟转为等价 DFA，识别能力相同）。
- **下推自动机（PDA）** 读 `aa` 时向栈压入两个 `a`，读 `bb` 时逐个弹出；但若还要核对第三段 `c`（$a^n b^n c^n$），单栈已用光标记，严格不可识别证明见[第 3 章 CFL 泵引理](./cfl#cfl-泵引理-pumping-theorem-for-cfl)。
- **图灵机**能回到纸带上已读过的格子并改写标记，每轮划掉一个 `a`、`b`、`c`，因此能判定 $\{a^n b^n c^n\}$。

### 真题引入 2 · 状态图路径 vs 必停机（Quiz 2 第 13 题）

> Let $M$ be a deterministic Turing machine (DTM) whose initial state is not a halting state. A path means a directed sequence of edges in $M$'s state diagram. Which of the following statements must be true?
>
> - **A.** If there is no path from the initial state to an accepting state, then $L(M) = \emptyset$.
> - **B.** If there is a path from the initial state to an accepting state, then $M$ accepts at least one input.
> - **C.** If the state diagram has no directed cycle (including self-loops), then $M$ halts on every input.
> - **D.** If every state has a path to some halting state, then $M$ halts on every input.

**A、B 问能否接受，C、D 问运行会不会结束。** 接受和拒绝都会停机。把一次实际运行经过的状态依次写下来，一定能沿图上的箭头走通。反过来，画在图上的箭头只有在读到指定字符时才能走。

下图给出 B、D 的反例。两图都从第一个输入符号开始读，`S` 表示停在原格。左图的 $h$ 是接受态，未画出的分支都进入拒绝态。右图的 $h$ 是停机态，读到空格也停机。

<div class="dia"><svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-q13" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="264" height="139" rx="8" class="box"/>
  <text x="140" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">B 的反例：两条边的条件冲突</text>
  <line x1="20" y1="88" x2="40" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <circle cx="60" cy="88" r="18" class="node"/><text x="60" y="92" text-anchor="middle" font-size="12" font-weight="bold">q<tspan dy="2.5" font-size="8.5">0</tspan></text>
  <line x1="78" y1="88" x2="122" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="100" y="62" text-anchor="middle" font-size="9.5">可写符 → 1, S</text>
  <circle cx="142" cy="88" r="18" class="node"/><text x="142" y="92" text-anchor="middle" font-size="12" font-weight="bold">q<tspan dy="2.5" font-size="8.5">1</tspan></text>
  <line x1="160" y1="88" x2="206" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="183" y="62" text-anchor="middle" font-size="10">0 → 0, S</text>
  <circle cx="228" cy="88" r="18" class="node hl"/><circle cx="228" cy="88" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="228" y="92" text-anchor="middle" font-size="12" font-weight="bold">h</text>
  <text x="140" y="132" text-anchor="middle" font-size="10.5" class="atxt">到 q<tspan dy="2.5" font-size="8">1</tspan><tspan dy="-2.5"> 时读到 1，去 h 却要读到 0</tspan></text>
  <rect x="288" y="8" width="264" height="139" rx="8" class="box"/>
  <text x="420" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">D 的反例：输入 0 会一直走自环</text>
  <line x1="308" y1="92" x2="336" y2="92" class="arrow" marker-end="url(#arr-q13)"/>
  <circle cx="358" cy="92" r="18" class="node"/><text x="358" y="96" text-anchor="middle" font-size="12" font-weight="bold">q<tspan dy="2.5" font-size="8.5">0</tspan></text>
  <path d="M 347 76 C 336 44, 380 44, 369 76" fill="none" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="358" y="47" text-anchor="middle" font-size="10">0→0, S</text>
  <line x1="376" y1="92" x2="462" y2="92" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="419" y="83" text-anchor="middle" font-size="10">1→1, S</text>
  <circle cx="484" cy="92" r="18" class="node hl"/><circle cx="484" cy="92" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="484" y="96" text-anchor="middle" font-size="12" font-weight="bold">h</text>
  <text x="420" y="132" text-anchor="middle" font-size="10.5" class="atxt">每次读到的仍是 0，无法沿 1 的边停机</text>
</svg></div>

**选 A、C。**

1. **A 成立。** 如果某个串被接受，这次运行就给出了一条到接受态的路径。题设排除了所有这样的路径，所以没有一个串被接受。机器仍可能停机拒绝。
2. **B 不成立。** 左图第一步写 `1` 并停在原格，进入 $q_1$ 时只能读到 `1`。去 $h$ 的边却要求读到 `0`，所以任何输入都走不完这条路径。
3. **C 成立。** 如果不停机，有限个状态中总有一个会再次出现。从第一次到第二次经过它就形成了环，与题设矛盾。
4. **D 不成立。** 右图中输入 `0` 时，机器每步都写回 `0`、原地不动并回到 $q_0$。它有一条读 `1` 就停机的边，却永远读不到 `1`。

## 1.2 基础子机、组合机与 Copy / Shift（朋辈 1.2） {#basic-machines}

### 基础子机（Basic Turing Machine）的定义与实现

**基础子机（Basic Turing Machine）** 是 2 状态普通图灵机：从任意**可写格**（非 $\triangleright$）出发，只执行一步动作（把当前格改成某个字符、左移一格、或右移一格）就立刻停机；若从左端标记 $\triangleright$ 出发，先右移一格再执行动作（2 步）。写全状态集合与每个纸带字符对应的转移规则，就是该机器的完整实现。

下图以字母表 $\Sigma=\{\triangleright, 0, 1, \sqcup\}$ 分别画出**写入机 $M_1$**（把当前格改成 `1` 后停机）和**左移机 $L$**（向左移一格不改字后停机）的状态图：

<div class="dia"><svg viewBox="0 0 600 156" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-basic" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="284" height="140" rx="8" class="box"/>
  <text x="150" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">写入机 M<tspan dy="2.5" font-size="8.5">1</tspan><tspan dy="-2.5">（写 1 不动后停机）</tspan></text>
  <line x1="26" y1="94" x2="54" y2="94" class="arrow" marker-end="url(#arr-basic)"/>
  <circle cx="74" cy="94" r="18" class="node"/><text x="74" y="99" text-anchor="middle" font-size="12.5" font-weight="bold">s</text>
  <path d="M 63 78 C 52 50, 96 50, 85 78" fill="none" class="arrow" marker-end="url(#arr-basic)"/>
  <text x="74" y="47" text-anchor="middle" font-size="10">▷ → ▷, R</text>
  <line x1="92" y1="94" x2="204" y2="94" class="arrow" marker-end="url(#arr-basic)"/>
  <text x="148" y="75" text-anchor="middle" font-size="10">0, 1, ⊔</text>
  <text x="148" y="87" text-anchor="middle" font-size="10">→ 1, S</text>
  <circle cx="224" cy="94" r="18" class="node hl"/><circle cx="224" cy="94" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="224" y="99" text-anchor="middle" font-size="12.5" font-weight="bold">h</text>
  <text x="150" y="135" text-anchor="middle" font-size="10" class="atxt">共 2 个状态，写全 4 条转移即完成实现</text>
  <rect x="308" y="8" width="284" height="140" rx="8" class="box"/>
  <text x="450" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">左移机 L（左移不改字后停机）</text>
  <line x1="326" y1="94" x2="354" y2="94" class="arrow" marker-end="url(#arr-basic)"/>
  <circle cx="374" cy="94" r="18" class="node"/><text x="374" y="99" text-anchor="middle" font-size="12.5" font-weight="bold">s</text>
  <path d="M 363 78 C 352 50, 396 50, 385 78" fill="none" class="arrow" marker-end="url(#arr-basic)"/>
  <text x="374" y="47" text-anchor="middle" font-size="10">▷ → ▷, R</text>
  <line x1="392" y1="94" x2="504" y2="94" class="arrow" marker-end="url(#arr-basic)"/>
  <text x="448" y="75" text-anchor="middle" font-size="10">0, 1, ⊔</text>
  <text x="448" y="87" text-anchor="middle" font-size="10">→ 不改, L</text>
  <circle cx="524" cy="94" r="18" class="node hl"/><circle cx="524" cy="94" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="524" y="99" text-anchor="middle" font-size="12.5" font-weight="bold">h</text>
  <text x="450" y="135" text-anchor="middle" font-size="10" class="atxt">右移机 R 与擦除机 M<tspan dy="2.5" font-size="8">⊔</tspan><tspan dy="-2.5"> 结构相同，只换动作</tspan></text>
</svg></div>

按同一字母表 $\Sigma=\{\triangleright, 0, 1, \sqcup\}$ 展开，**写入机 $M_1$** 与 **左移机 $L$** 的完整转移表如下（每台只有 $K=\{s, h\},\ H=\{h\}$ 两个状态）：

| 子机 | 读 `0` | 读 `1` | 读 `⊔` | 读 `▷`（边界规则） |
| :--- | :--- | :--- | :--- | :--- |
| 写入机 $M_1$ | $(h,\ 1)$（写 `1` 不动） | $(h,\ 1)$（写 `1` 不动） | $(h,\ 1)$（写 `1` 不动） | $(s,\ \rightarrow)$（右移留 $s$） |
| 左移机 $L$ | $(h,\ \leftarrow)$（左移不改字） | $(h,\ \leftarrow)$（左移不改字） | $(h,\ \leftarrow)$（左移不改字） | $(s,\ \rightarrow)$（右移留 $s$） |

右移机 $R$ 和擦除机 $M_\sqcup$ 实现完全相同，只需把前三列的动作分别换成 $\rightarrow$ 和写 $\sqcup$。

把上述结构推广到任意有限纸带字母表 $\Sigma$（令可写符号集 $B = \Sigma - \{\triangleright\}$，下文演示 `ab` 时即取含 `a, b` 的纸带字母表）：对任意固定动作 $d \in B \cup \{\leftarrow, \rightarrow\}$，基础子机写作

$$
M_d=(\{s,h\},\Sigma,\delta_d,s,\{h\}),\qquad
\delta_d(s,b)=(h,d)\quad(\forall b\in B),\qquad
\delta_d(s,\triangleright)=(s,\rightarrow).
$$

以 $\sqcup\underline{a}b\sqcup$ 为起点（下划线标出读写头所在格），四类常用基础子机的简写与运行结果如下：

| 子机与简写 | 对任意普通格 $b\in B$ 的转移 | 从 $\sqcup\underline{a}b\sqcup$ 停机后的纸带 |
| :--- | :--- | :--- |
| $M_c$，简写 $c$（写字符 $c$） | $\delta_c(s,b)=(h,c)$ | $\sqcup\underline{c}b\sqcup$ |
| $M_\sqcup$，简写 $\sqcup$（擦为空格） | $\delta_\sqcup(s,b)=(h,\sqcup)$ | $\sqcup\underline{\sqcup}b\sqcup$ |
| $M_{\leftarrow}$，简写 $L$（左移一格） | $\delta_L(s,b)=(h,\leftarrow)$ | $\underline{\sqcup}ab\sqcup$ |
| $M_{\rightarrow}$，简写 $R$（右移一格） | $\delta_R(s,b)=(h,\rightarrow)$ | $\sqcup a\underline{b}\sqcup$ |

- **关于左端标记 $\triangleright$**：$\delta_d(s,\triangleright)=(s,\rightarrow)$ 保证不覆盖左端标记；若希望 $R$ 在 $\triangleright$ 上也只走一格即停，也可采用变体 $\delta_R(s,\triangleright)=(h,\rightarrow)$。下文每个子机均从可写格出发。

### 怎样把基础子机拼成组合机（Combined Machine）？

**组合机（combined machine）** 把已经造好的小图灵机当成方框模块，用箭头连成流程图：执行到哪个方框，就运行那台子机直到它停机；停机时保留当前的纸带内容和读写头位置，再沿箭头进入下一台子机。下文用 $A, B, C$ 指代任意子机，保留 $M_1$ 专指写入机。

组合机只有 **3 种拼法**，下图横向对比这三种结构：

<div class="dia"><svg viewBox="0 0 640 166" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-comb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="200" height="150" rx="8" class="box"/>
  <text x="108" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">① 顺序串联（如 R M<tspan dy="2.5" font-size="8.5">1</tspan><tspan dy="-2.5">）</tspan></text>
  <line x1="18" y1="86" x2="38" y2="86" class="arrow" marker-end="url(#arr-comb)"/>
  <rect x="40" y="68" width="44" height="36" rx="7" class="node"/><text x="62" y="91" text-anchor="middle" font-size="12.5" font-weight="bold">R</text>
  <line x1="84" y1="86" x2="126" y2="86" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="105" y="77" text-anchor="middle" font-size="9.5" class="atxt">无条件</text>
  <rect x="128" y="68" width="48" height="36" rx="7" class="node hl"/><text x="152" y="91" text-anchor="middle" font-size="12.5" font-weight="bold">M<tspan dy="2.5" font-size="8.5">1</tspan></text>
  <text x="108" y="130" text-anchor="middle" font-size="10" class="atxt">先跑完 R，保留纸带与头位</text>
  <text x="108" y="145" text-anchor="middle" font-size="10" class="atxt">再紧接着运行 M<tspan dy="2" font-size="7.5">1</tspan></text>
  <rect x="220" y="8" width="200" height="150" rx="8" class="box"/>
  <text x="320" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">② 按当前字符分支</text>
  <line x1="228" y1="86" x2="244" y2="86" class="arrow" marker-end="url(#arr-comb)"/>
  <rect x="246" y="68" width="46" height="36" rx="7" class="node"/><text x="269" y="91" text-anchor="middle" font-size="12" font-weight="bold">A</text>
  <path d="M 292 78 L 348 58" fill="none" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="316" y="59" text-anchor="middle" font-size="11" font-weight="bold">0</text>
  <rect x="350" y="42" width="52" height="30" rx="7" class="node hl"/><text x="376" y="62" text-anchor="middle" font-size="12" font-weight="bold">B</text>
  <path d="M 292 94 L 348 110" fill="none" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="316" y="114" text-anchor="middle" font-size="11" font-weight="bold">1</text>
  <rect x="350" y="94" width="52" height="30" rx="7" class="node"/><text x="376" y="114" text-anchor="middle" font-size="12" font-weight="bold">C</text>
  <text x="320" y="145" text-anchor="middle" font-size="10" class="atxt">看当前格选路，不改字、不移动</text>
  <rect x="432" y="8" width="200" height="150" rx="8" class="box"/>
  <text x="532" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">③ 循环（箭头指回前面）</text>
  <line x1="442" y1="92" x2="468" y2="92" class="arrow" marker-end="url(#arr-comb)"/>
  <rect x="470" y="74" width="48" height="36" rx="7" class="node hl"/><text x="494" y="97" text-anchor="middle" font-size="12.5" font-weight="bold">R</text>
  <path d="M 480 74 C 468 50, 520 50, 508 74" fill="none" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="494" y="47" text-anchor="middle" font-size="10">a ≠ ⊔</text>
  <line x1="518" y1="92" x2="568" y2="92" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="543" y="84" text-anchor="middle" font-size="11">⊔</text>
  <rect x="570" y="76" width="48" height="32" rx="16" class="node"/><text x="594" y="96" text-anchor="middle" font-size="11" font-weight="bold">停机</text>
  <text x="532" y="130" text-anchor="middle" font-size="10" class="atxt">非空就回 R 继续右移</text>
  <text x="532" y="145" text-anchor="middle" font-size="10" class="atxt">遇 ⊔ 退出停机（即下文 R<tspan dy="2" font-size="7.5">⊔</tspan><tspan dy="-2">）</tspan></text>
</svg></div>

1. **顺序串联 $AB$**（无标签箭头，简写直接并排）：先完整跑完 $A$，保留停机时的纸带与头位直接跑 $B$。连续写 $k$ 次同一子机可简写为上标（如 $R^2 = RR$）。
   - **例 1（$R\,M_1$）**：在含 `0, 1, a, b` 的纸带字母表上，从 $\sqcup\underline{a}b\sqcup$ 出发，先 $R$ 到 $\sqcup a\underline{b}\sqcup$，再 $M_1$ 写 `1`，停在 $\sqcup a\underline{1}\sqcup$。
   - **例 2（$R\,c\,L$）**：从 $\sqcup\underline{a}b\sqcup$ 出发，右移到 `b`、改写成 `c`、再左移回原位，停在 $\sqcup\underline{a}c\sqcup$。
2. **按当前格字符分支**（互斥字符标签箭头）：$A$ 停机后检查当前格字符——若是 `0` 进 $B$，若是 `1` 进 $C$；没有匹配出边时组合机停机。**选路本身不改写字符，也不移动读写头。**
3. **循环**：把带标签的箭头连回前面的子机，满足条件就重复执行，直到遇到退出条件沿另一条箭头离开（或无出边停机）。

#### 把组合机展开还原为普通图灵机

组合机并不是比标准图灵机更强的新机器，而是模块化简写：任意组合机图都可机械展开成一台标准图灵机。下图展示把 $R\,M_1$ 展开为 3 状态普通图灵机（覆盖全部可写符号 $b \in B$）：

<div class="dia"><svg viewBox="0 0 560 144" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-exp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="10" y="8" width="540" height="128" rx="8" class="box"/>
  <text x="280" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">顺序组合机 R M<tspan dy="2.5" font-size="8.5">1</tspan><tspan dy="-2.5"> 展开为 3 状态普通图灵机</tspan></text>
  <line x1="34" y1="88" x2="67" y2="88" class="arrow" marker-end="url(#arr-exp)"/>
  <circle cx="88" cy="88" r="19" class="node"/><text x="88" y="93" text-anchor="middle" font-size="12" font-weight="bold">s<tspan dy="2.5" font-size="8.5">1</tspan></text>
  <path d="M 76 71 C 64 49, 112 49, 100 71" fill="none" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="88" y="45" text-anchor="middle" font-size="9.5">▷ → ▷, R</text>
  <line x1="107" y1="88" x2="257" y2="88" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="182" y="78" text-anchor="middle" font-size="10">∀b ∈ B → 不改, R</text>
  <circle cx="278" cy="88" r="19" class="node hl"/><text x="278" y="93" text-anchor="middle" font-size="12" font-weight="bold">q</text>
  <path d="M 266 71 C 254 49, 302 49, 290 71" fill="none" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="278" y="45" text-anchor="middle" font-size="9.5">▷ → ▷, R</text>
  <line x1="297" y1="88" x2="447" y2="88" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="372" y="78" text-anchor="middle" font-size="10">∀b ∈ B → 1, S</text>
  <circle cx="468" cy="88" r="19" class="node hl"/><circle cx="468" cy="88" r="15" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="468" y="93" text-anchor="middle" font-size="12" font-weight="bold">h<tspan dy="2.5" font-size="8.5">2</tspan></text>
  <text x="278" y="124" text-anchor="middle" font-size="10" class="atxt">中间态 q = 合并 R 的出口 h<tspan dy="2" font-size="7.5">1</tspan><tspan dy="-2"> 与 M</tspan><tspan dy="2" font-size="7.5">1</tspan><tspan dy="-2"> 的入口 s</tspan><tspan dy="2" font-size="7.5">2</tspan></text>
</svg></div>

展开还原遵循 4 条规则：
1. **状态重命名**：给各子机的状态编互不冲突的名字（如 $R$ 用 $\{s_1, h_1\}$，$M_1$ 用 $\{s_2, h_2\}$），并统一设置整台组合机的最终停机态 $h$。
2. **顺序串联 $AB$**：取消 $A$ 的出口 $h_A$ 的停机身份，把 $h_A$ 与 $B$ 的入口 $s_B$ 合并为同一个普通状态 $q$（如上图）。
3. **条件分支与循环**：取消 $h_A$ 的停机身份，让 $h_A$ 对每个有匹配出边的可写符号直接借用目标子机入口的第一步转移——例如 `0` 去 $B$、`1` 去 $C$，就令 $\delta(h_A, 0) = \delta_B(s_B, 0)$、$\delta(h_A, 1) = \delta_C(s_C, 1)$；循环时目标子机就是前面的某个子机。左端标记 $\triangleright$ 始终保持右移规则。
4. **无匹配出边的停机分支**：对任何没有匹配出边的可写符号 $b \in B$，令 $\delta(h_A, b) = (h, b)$（写回原符号不动并进入最终停机态 $h$）。

### 扫描机（$R_\sqcup, L_\sqcup, R_{\overline{\sqcup}}, L_{\overline{\sqcup}}$）的定义与实现

**扫描机（scanning / searching machine）** 从当前格出发持续向左或向右移动，直到读写头落到目标字符上停机：
- **$R_\sqcup$（向右找空格）**：先右移一格，再继续右移，直到停在右侧第一个空格 $\sqcup$ 上。
- **$L_\sqcup$（向左找空格）**：先左移一格，再继续左移，直到停在左侧第一个空格 $\sqcup$ 上。
- **$R_{\overline{\sqcup}}$（向右找非空格）**：先右移一格，再继续右移，直到停在右侧第一个非空字符上。
- **$L_{\overline{\sqcup}}$（向左找非空格）**：先左移一格，再继续左移，直到停在左侧第一个非空字符上。

以上一节图 ③ 为例，$R_\sqcup$ 的定义是：先执行一次 $R$，再检查当前格；非空就循环继续 $R$，读到 $\sqcup$ 停机。展开即得 **$R_\sqcup$ 的 3 状态普通图灵机实现**（$K=\{s, q, h\},\ H=\{h\}$；采用 $R$ 在 $\triangleright$ 上右移一步进入 $q$ 的变体）：

| 当前状态 | 读 $\triangleright$（边界保持右移） | 读 $\sqcup$ | 读任意非空字符 $c\in B-\{\sqcup\}$ |
| :--- | :--- | :--- | :--- |
| $s$（强制先走一格） | $(q,\rightarrow)$ | $(q,\rightarrow)$ | $(q,\rightarrow)$ |
| $q$（检查是否为空格） | $(q,\rightarrow)$ | $(h,\sqcup)$（写回空格并停机） | $(q,\rightarrow)$（继续右移） |

试跑 $\underline{\sqcup}ab\sqcup$：在 $s$ 读 $\sqcup$ 右移到 `a` 进入 $q$；在 $q$ 越过 `a`、`b` 到右侧 $\sqcup$，写回 $\sqcup$ 并进入停机态 $h$（共右移 3 格，执行 4 次转移）。
- **构造其余三台扫描机时的左端边界注意**：构造左向扫描机 $L_\sqcup, L_{\overline{\sqcup}}$ 时，**只把可写符号列的移动方向换成 $\leftarrow$，必须保留 $\triangleright$ 列的右移规则**（绝不能在 $\triangleright$ 上左移）。调用前须确认目标方向存在目标字符（例如右侧全空时调用 $R_{\overline{\sqcup}}$ 会持续右移不停机；左侧无目标字符时撞回 $\triangleright$ 右移也可能循环）。
- **上标表示重复次数**：$R^2$ 表示连续两次 $R$；$R_\sqcup^2$ 表示连续两次 $R_\sqcup$。在 $\underline{\sqcup}ab\sqcup c\sqcup$ 上，$R^2$ 停在 `b`，$R_\sqcup^2$ 停在 `c` 右侧空格。

### 复制机 $C$（Copy Machine）与移位机（Shift Machine） {#copy-shift}

**复制机（copy machine，$C$）** 将纸带上不含空格和左端标记的串 $w$ 在右侧隔一个空格原样复制一份，即把 $\sqcup w\underline{\sqcup}$ 变为 $\sqcup w\sqcup w\underline{\sqcup}$。由于有限状态无法记录任意长的字符串，这里采用每次记录 $1$ 个字符、把当前原格暂擦为空格作标记的构造方法：

<div class="dia"><svg viewBox="0 0 560 128" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-copy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="16" y1="68" x2="46" y2="68" class="arrow" marker-end="url(#arr-copy)"/>
  <rect x="48" y="50" width="46" height="36" rx="7" class="node"/><text x="71" y="73" text-anchor="middle" font-size="13" font-weight="bold">L<tspan dy="2.5" font-size="9">⊔</tspan></text>
  <line x1="94" y1="68" x2="128" y2="68" class="arrow" marker-end="url(#arr-copy)"/>
  <rect x="130" y="50" width="42" height="36" rx="7" class="node hl"/><text x="151" y="73" text-anchor="middle" font-size="13" font-weight="bold">R</text>
  <line x1="172" y1="68" x2="246" y2="68" class="arrow" marker-end="url(#arr-copy)"/>
  <text x="209" y="60" text-anchor="middle" font-size="11">a ≠ ⊔</text>
  <rect x="248" y="50" width="178" height="36" rx="7" class="node"/><text x="337" y="73" text-anchor="middle" font-size="12" font-weight="bold">M<tspan dy="2.5" font-size="8.5">⊔</tspan><tspan dy="-2.5"> R</tspan><tspan dy="2.5" font-size="8.5">⊔</tspan><tspan dy="-6" font-size="8.5">2</tspan><tspan dy="3.5"> M</tspan><tspan dy="2.5" font-size="8.5">a</tspan><tspan dy="-2.5"> L</tspan><tspan dy="2.5" font-size="8.5">⊔</tspan><tspan dy="-6" font-size="8.5">2</tspan><tspan dy="3.5"> M</tspan><tspan dy="2.5" font-size="8.5">a</tspan></text>
  <path d="M 426 68 L 452 68 L 452 20 L 151 20 L 151 48" fill="none" class="arrow" marker-end="url(#arr-copy)"/>
  <text x="302" y="14" text-anchor="middle" font-size="10.5" class="atxt">恢复原格后回 R，准备读下一个字符</text>
  <path d="M 151 86 L 151 108 L 246 108" fill="none" class="arrow" marker-end="url(#arr-copy)"/>
  <text x="196" y="102" text-anchor="middle" font-size="11">⊔</text>
  <rect x="248" y="92" width="52" height="30" rx="7" class="node hl"/><text x="274" y="111" text-anchor="middle" font-size="12.5" font-weight="bold">R<tspan dy="2.5" font-size="9">⊔</tspan></text>
  <text x="418" y="111" text-anchor="middle" font-size="10.5" class="atxt">退出分支：移到副本右侧空格停机</text>
</svg></div>

每个非空分支都执行 $M_\sqcup\,R_\sqcup^2\,M_a\,L_\sqcup^2\,M_a$。以 `ab` 追踪两轮（表中保留分隔空格与尾部空格）：

| 操作完成后 | 纸带 | 位置说明 |
| --- | --- | --- |
| $L_\sqcup R$ | $\sqcup\underline{a}b\sqcup\sqcup$ | 指向原串第一个字符 |
| 记住 `a` 并擦空 | $\sqcup\underline{\sqcup}b\sqcup\sqcup$ | 留下回程要找的空位 |
| 第一次 $R_\sqcup$ | $\sqcup\sqcup b\underline{\sqcup}\sqcup$ | 原串与副本的分隔格 |
| 第二次 $R_\sqcup$，写 `a` | $\sqcup\sqcup b\sqcup\underline{a}\sqcup$ | 写入副本第 1 位 |
| $L_\sqcup^2$，写回 `a` | $\sqcup\underline{a}b\sqcup a\sqcup$ | 先遇分隔格，再遇暂擦格并恢复 `a` |
| $R$，记住 `b` 并擦空 | $\sqcup a\underline{\sqcup}\sqcup a\sqcup$ | 暂擦格紧邻分隔格 |
| $R_\sqcup^2$，写 `b` | $\sqcup a\sqcup\sqcup a\underline{b}\sqcup$ | 越过分隔格和已复制的 `a` |
| $L_\sqcup^2$，恢复 `b` | $\sqcup a\underline{b}\sqcup ab\sqcup$ | 原串恢复完整 |
| $R$ 读到空格，再做 $R_\sqcup$ | $\sqcup ab\sqcup ab\underline{\sqcup}$ | 停在副本右侧空格 |

**循环不变量证明**：设已处理前 $i$ 个字符。每轮结束后原串完整，分隔格右侧恰有长度为 $i$ 的原串前缀，读写头停在刚恢复的第 $i$ 个字符上。下一轮在副本末尾追加第 $i+1$ 个字符并恢复原位，性质保持；做满 $|w|$ 轮后遇到分隔格退出。

#### 移位机（Shift Machine，$S_\rightarrow$ 与 $S_\leftarrow$）

**移位机**将纸带上一整段不含空格的字符串 $w$ 整体向右或向左平移一格：
- **右移机 $S_\rightarrow$**（要求右侧有可用空格）：把 $\sqcup w\underline{\sqcup}$ 变为 $\sqcup\sqcup w\underline{\sqcup}$。
- **左移机 $S_\leftarrow$**（覆盖左侧一个可写空格，不能覆盖 $\triangleright$）：把 $\sqcup w\underline{\sqcup}$ 变为 $w\underline{\sqcup}\sqcup$。

先看采用原地覆写时的完整构造与 `ab` 演练（从 $\sqcup ab\underline{\sqcup}$ 出发）：

| 机器 | 每轮组合动作 | 用 `ab` 验算（从 $\sqcup ab\underline{\sqcup}$ 出发） |
| :--- | :--- | :--- |
| $S_\rightarrow$（右移一格，从右端开始） | 每轮先 $L$。若读到非空字符 $a$，执行 $R\,M_a\,L$ 写入右邻格再回原位继续；遇左侧空格则执行 $R\,M_\sqcup\,R_\sqcup$ 擦掉旧首格并回到尾空格 | 先处理 `b` 得 $\sqcup a\underline{b}b\sqcup$，再处理 `a` 得 $\sqcup\underline{a}ab\sqcup$；遇左空格擦旧首格，停在 $\sqcup\sqcup ab\underline{\sqcup}$ |
| $S_\leftarrow$（左移一格，从左端开始） | 先用 $L_\sqcup$ 移到左空格。每轮先 $R$，若读到非空字符 $a$，执行 $M_\sqcup\,L\,M_a\,R$ 擦原格、写左格再回到刚擦空的位置；遇右端空格时用 $L$ 回到新尾空格 | 先处理 `a` 得 $a\underline{\sqcup}b\sqcup$，再处理 `b` 得 $ab\underline{\sqcup}\sqcup$；遇右空格后退回停在 $ab\underline{\sqcup}\sqcup$ |

- **为何采用原地覆写时两台机器扫描方向相反**：右移若从最左端 `a` 开始写向右邻格，会直接覆盖尚未读取的 `b`；左移若从最右端 `b` 开始写向左邻格，会直接覆盖尚未读取的 `a`。空串 $w = \varepsilon$ 时两台机器均直接退出。
- **组合示例**：对 $\sqcup ab\underline{\sqcup}$ 先运行 $C$ 得 $\sqcup ab\sqcup ab\underline{\sqcup}$，再仅对第二份 `ab` 运行 $S_\leftarrow$ 消掉分隔空格，即得 $\sqcup abab\underline{\sqcup}$。

### 复习课件重点构造（Slide 32）· 判定偶回文 $L = \{w w^R : w \in \{0, 1\}^*\}$ 的组合图灵机

> Construct a combined Turing machine to decide the language $L = \{w w^R : w \in \{0, 1\}^*\}$ starting from $\triangleright\underline{\sqcup}x\sqcup$.

**Design Idea（两端同步擦除匹配）**：每轮先右移读最左未擦字符 $d \in \{0, 1\}$ 并记住它（分支到对应通路），擦掉左端后用 $R_\sqcup L$ 找到最右未擦字符；若右端也是 $d$ 则擦掉并用 $L_\sqcup$ 回到左端空格开启下一轮，否则立刻进入拒绝态 $n$。若一开始就遇空格 $\sqcup$（全串已成对擦完），进接受态 $y$。

<div class="dia"><svg viewBox="0 0 600 182" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-pal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="584" height="166" rx="8" class="box"/>
  <line x1="28" y1="68" x2="68" y2="68" class="arrow" marker-end="url(#arr-pal)"/>
  <rect x="70" y="50" width="48" height="36" rx="7" class="node hl"/>
  <text x="94" y="73" text-anchor="middle" font-size="13" font-weight="bold">R</text>
  <line x1="94" y1="86" x2="94" y2="116" class="arrow" marker-end="url(#arr-pal)"/>
  <text x="108" y="106" font-size="11" font-weight="bold">⊔</text>
  <rect x="74" y="118" width="40" height="30" rx="7" class="node hl"/>
  <text x="94" y="138" text-anchor="middle" font-size="13" font-weight="bold">y</text>
  <line x1="118" y1="68" x2="224" y2="68" class="arrow" marker-end="url(#arr-pal)"/>
  <text x="171" y="60" text-anchor="middle" font-size="11" font-weight="bold">d ∈ {0, 1}</text>
  <rect x="226" y="50" width="96" height="36" rx="7" class="node"/>
  <text x="274" y="73" text-anchor="middle" font-size="13" font-weight="bold">M<tspan dy="3" font-size="8.5">⊔</tspan><tspan dy="-3"> R</tspan><tspan dy="3" font-size="8.5">⊔</tspan><tspan dy="-3"> L</tspan></text>
  <line x1="274" y1="86" x2="274" y2="116" class="arrow" marker-end="url(#arr-pal)"/>
  <text x="292" y="106" font-size="11" font-weight="bold">≠ d</text>
  <rect x="254" y="118" width="40" height="30" rx="7" class="node wn"/>
  <text x="274" y="138" text-anchor="middle" font-size="13" font-weight="bold">n</text>
  <line x1="322" y1="68" x2="424" y2="68" class="arrow" marker-end="url(#arr-pal)"/>
  <text x="373" y="60" text-anchor="middle" font-size="11" font-weight="bold">d（匹配）</text>
  <rect x="426" y="50" width="84" height="36" rx="7" class="node"/>
  <text x="468" y="73" text-anchor="middle" font-size="13" font-weight="bold">M<tspan dy="3" font-size="8.5">⊔</tspan><tspan dy="-3"> L</tspan><tspan dy="3" font-size="8.5">⊔</tspan></text>
  <path d="M 468 50 L 468 24 L 94 24 L 94 48" fill="none" class="arrow" marker-end="url(#arr-pal)"/>
  <text x="281" y="19" text-anchor="middle" font-size="10" class="atxt">回到左端空格开启下一轮（注：d=0 与 d=1 各有一条相同分支）</text>
  <text x="300" y="166" text-anchor="middle" font-size="9.5" class="atxt">奇数长串（如 010）末轮只剩 1 位：擦掉后 R<tspan dy="2" font-size="7.5">⊔</tspan><tspan dy="-2"> L 读到 ⊔ ≠ d → 拒收 n</tspan></text>
</svg></div>

- **Trace on valid `0110`**：$\triangleright\underline{\sqcup}0110\sqcup \to$ 读左 `0` 擦空并找到右 `0` 擦空回左端得 $\triangleright\sqcup\underline{\sqcup}11\sqcup\sqcup \to$ 读左 `1` 匹配右 `1` 得 $\triangleright\sqcup\sqcup\underline{\sqcup}\sqcup\sqcup\sqcup \to$ 下轮 `R` 见 $\sqcup \to y$（accept）。
- **Trace on invalid odd-length `010`**：首轮擦掉两端 `0` 得 $\triangleright\sqcup\underline{\sqcup}1\sqcup\sqcup$；次轮 `R` 读到 `1`（$d=1$）后擦掉变 $\triangleright\sqcup\sqcup\underline{\sqcup}\sqcup\sqcup$，执行 $R_\sqcup L$ 停回到刚擦出的 $\sqcup$ 上，因 $\sqcup \neq 1$ 自动走 `≠ d` 分支进拒绝态 $n$（自动排除所有奇数长回文）。

### 23–24 期末回忆第 1(f) 题 · 辨析修改后的复制机 {#copy-exam}

> Starting from $\underline{\sqcup}w\sqcup$, a combined machine runs $R$; if the scanned symbol is a nonblank $a$, it executes $M_\sqcup R_\sqcup M_\sqcup L_\sqcup M_a$ and loops back to $R$; if it reads $\sqcup$, it halts. Determine the final tape content and head position for $w = \texttt{ab}$ and for general $w$. Furthermore, what happens if the middle $M_\sqcup$ is replaced by $M_a$?

::: details 展开逐格推导与追问分析
1. 对 $\underline{\sqcup}ab\sqcup$：$R$ 指向 `a`，擦空得 $\sqcup\underline{\sqcup}b\sqcup$；$R_\sqcup$ 停在 $\sqcup\sqcup b\underline{\sqcup}$；$M_\sqcup$ 写入空格不改变内容；$L_\sqcup$ 回到暂擦格，$M_a$ 恢复 `a` 得 $\sqcup\underline{a}b\sqcup$。下一轮同理得 $\sqcup a\underline{b}\sqcup$；最后一次 $R$ 读到右端空格停在 $\sqcup ab\underline{\sqcup}$。
2. 一般情形：每次回到 $R$ 前纸带恢复原样，头右移一格，第 $|w|+1$ 次执行 $R$ 停在右端空格。**纸带内容不变，只有读写头移到了右端空格**。
3. **把中间的 $M_\sqcup$ 改成 $M_a$（即 $M_\sqcup R_\sqcup M_a L_\sqcup M_a$）**：只找一次右空格会使副本紧贴原串末尾写入（无分隔空格）：对 `ab` 先变成 $\sqcup\underline{a}ba\sqcup$，再变成 $\sqcup a\underline{b}ab\sqcup$；下一轮 $R$ 不会遇到空格，而是进入副本区继续复制，形成 $w \to ww \to www \to \cdots$ **永不停机**（仅空串停机）。本题构造依赖分隔空格与 $R_\sqcup^2 / L_\sqcup^2$ 来区分原串与副本。
:::

### 第二次小测第 19 题 · 从状态图分析倍增机器

> The Turing machine below starts in state $q_0$ with the head on the leftmost symbol of input $X^k a$ (surrounded by blanks $\sqcup$). When it halts in state $h$, the tape contains exactly $32$ copies of `a` (and blanks elsewhere). Find the integer $k$.

<div class="dia"><svg viewBox="0 0 415 308" style="max-width:440px" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="tm-q2-19-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1.2 L9,5 L0,8.8 z" fill="currentColor"/></marker></defs>
  <line x1="39" y1="112" x2="61.5" y2="112" stroke="currentColor" stroke-width="1.5" marker-end="url(#tm-q2-19-arr)"/>
  <circle cx="80" cy="112" r="17" class="node"/><text x="80" y="116.5" text-anchor="middle" font-size="13">q<tspan dy="2.5" font-size="9">0</tspan></text>
  <circle cx="225" cy="112" r="17" class="node"/><text x="225" y="116.5" text-anchor="middle" font-size="13">q<tspan dy="2.5" font-size="9">1</tspan></text>
  <circle cx="80" cy="222" r="17" class="node hl"/><circle cx="80" cy="222" r="13.4" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="80" y="226.5" text-anchor="middle" font-size="13">h</text>
  <circle cx="225" cy="222" r="17" class="node"/><text x="225" y="226.5" text-anchor="middle" font-size="13">q<tspan dy="2.5" font-size="9">2</tspan></text>
  <circle cx="350" cy="222" r="17" class="node"/><text x="350" y="226.5" text-anchor="middle" font-size="13">q<tspan dy="2.5" font-size="9">3</tspan></text>
  <path d="M73,96.5 C56,57 104,57 87,96.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="80" y="45" text-anchor="middle" font-size="12">a → a, R</text>
  <text x="80" y="59" text-anchor="middle" font-size="12">b → a, R</text>
  <path d="M97,112 L206.5,112" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="152" y="104" text-anchor="middle" font-size="12">X → ⊔, R</text>
  <path d="M80,129 L80,203.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="48" y="171" text-anchor="middle" font-size="12">⊔ → ⊔, L</text>
  <path d="M218,96.5 C201,55 249,55 232,96.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="225" y="29" text-anchor="middle" font-size="12">X → X, R</text>
  <text x="225" y="43" text-anchor="middle" font-size="12">a → a, R</text>
  <text x="225" y="57" text-anchor="middle" font-size="12">b → a, R</text>
  <path d="M225,129 L225,203.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="256" y="171" text-anchor="middle" font-size="12">⊔ → ⊔, L</text>
  <path d="M211,212 L94,123" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="134" y="192" text-anchor="middle" font-size="12">⊔ → ⊔, R</text>
  <path d="M232,237.5 C249,275 201,275 218,237.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="225" y="285" text-anchor="middle" font-size="12">b → b, L</text>
  <text x="225" y="299" text-anchor="middle" font-size="12">X → X, L</text>
  <path d="M240,213 Q288,191 335,213" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="288" y="195" text-anchor="middle" font-size="12">a → b, R</text>
  <path d="M335,231 Q288,253 240,231" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="288" y="255" text-anchor="middle" font-size="12">⊔ → b, L</text>
  <path d="M343,206.5 C326,167 374,167 357,206.5" fill="none" stroke="currentColor" stroke-width="1.4" marker-end="url(#tm-q2-19-arr)"/>
  <text x="350" y="169" text-anchor="middle" font-size="12">b → b, R</text>
</svg></div>

先拿最短的 $k = 1$（输入 `Xa`）跑完完整一轮，再推广到一般 $k$：
1. 在 $q_0$ 读 `X` 擦成空格并右移进 $q_1$（`⊔ a ⊔`）；$q_1$ 越过 `a`（若上一轮留下了 `b` 则顺手改回 `a`），读到右端空格左移进 $q_2$。
2. 在 $q_2$ 从右向左扫描：读到 `a` 改成 `b` 并右移进 $q_3$；$q_3$ 跳过所有 `b` 到右端空格再追加一个 `b` 并左移回 $q_2$（得到 `⊔ b b ⊔`）。$q_2$ 遇到 `b` 与 `X` 都直接左移，因此刚刚写出的两个 `b` 不会被本轮重复处理；扫到左侧空格后右移回 $q_0$。
3. 设 $N_i$ 表示第 $i$ 轮（擦掉第 $i$ 个 `X`）结束后右侧数据区的字符个数：初始 $N_0 = 1$（单个 `a`）；每轮 $q_1$ 先把已有 $N_i$ 个字符全恢复成 `a`，$q_2, q_3$ 再把每个 `a` 改 `b` 并在末尾补写一个 `b`，于是 $N_{i+1} = 2 N_i$。擦完所有 $k$ 个 `X` 后，$q_0$ 把全部 $N_k = 2^k$ 个 `b` 改回 `a` 并停机。由 $2^k = 32$ 得 **$k = 5$**。

## 2. 判定（REC）、半判定（R.E.）与无限制文法 {#判定-recursive-与半判定-r-e-的核心边界}

### 判定（Decide）和半判定（Semidecide）各要求机器做到什么？

对于图灵机 $M = (K, \Sigma, \delta, s, H)$ 与输入字母表 $\Sigma_0 = \Sigma - \{\triangleright, \sqcup\}$ 上的语言 $L \subseteq \Sigma_0^*$，输入串 $w \in \Sigma_0^*$ 从配置 $(s, \triangleright\underline{\sqcup}w)$ 启动后，教材对**判定**与**半判定**的正式定义如下：

| 概念 | 停机态集合 $H$ | 对任意 $w \in \Sigma_0^*$ 的精确要求 | 对应语言类 |
| :--- | :--- | :--- | :--- |
| **判定（Decide）** | $H = \{y, n\}$ | $w \in L \implies (s, \triangleright\underline{\sqcup}w)\vdash_M^*(y, \dots)$；<br>$w \notin L \implies (s, \triangleright\underline{\sqcup}w)\vdash_M^*(n, \dots)$（对所有输入必停机） | **递归 / 可判定语言（REC / Decidable）** |
| **半判定（Semidecide，教材标准停机式）** | 任意停机态集 $H$（不区分 $y/n$，只看是否停机） | **双向充要条件**：<br>$w \in L \iff \exists h \in H,\ (s, \triangleright\underline{\sqcup}w)\vdash_M^*(h, \dots)$<br>（即 $w \in L$ 必停机，$w \notin L$ **永不停机**） | **递归可枚举 / 可半判定语言（R.E. / Semidecidable）** |

- **为什么半判定定义必须是双向充要条件（$\iff$）？** 如果只写单向“$\forall w \in L$，机器都在有限步内停机”，而漏掉“$w \notin L$ 时不得停机”，那么一台不管输入什么都一步直接停机的“废图灵机”就会满足条件并“半判定”所有语言（包括不可半判定语言），定义直接失效。
- **两种等价半判定约定的互转（Lewis 停机式 $\Longleftrightarrow$ Sipser 接受/拒绝式）**：
  - **本课 Lewis 教材约定（停机式）**：半判定只关心是否停机，不区分停机状态是 $y$ 还是 $n$，要求 $w \in L \iff M \text{ halts on } w$（即 $w \notin L$ 时**必须永不停机**）。
  - **Sipser 等教材 / 部分复习题约定（$y/n$ 接受/拒绝式）**：在 $H = \{y, n\}$ 下允许半判定器对 $w \notin L$ 停机拒绝（进 $n$）或永不停机，只要**绝不进 $y$**（即 $w \in L \iff M \text{ accepts } w$）。
  - **互相转换**：两者定义的语言类 $\text{R.E.}$ 严格等价——把 $y/n$ 约定的拒绝态 $n$ 改成死循环（移出停机态集），就得到 Lewis 停机式半判定器；把停机式的停机态 $h$ 视为接受态 $y$，就得到 Sipser $y/n$ 式半判定器。因此由一台总停机判定器 $D$ 改出 Lewis 停机式半判定器时，只需将 $D$ 的拒绝态 $n$ 改为死循环。

例如语言 $\{1\}$：输入恰为 `1` 时停机、其余输入死循环，是停机式半判定器；检查输入后相等进 $y$、不等进 $n$，是判定器。

### 真题引入 · 已知长度计数函数能否把半判定升级为判定？（Quiz 2 第 16 题改编）

> A Turing machine $M$ halts on an input $w \in \{0, 1\}^*$ if and only if $w \in L$. Let $c(n)$ denote the number of strings of length $n$ in $L$. Determine whether each of the following implications holds:
>
> 1. If $L$ is decidable (recursive, REC), then $c(n)$ is computable.
> 2. If $c(n)$ is computable, then $L$ is decidable (recursive, REC).

#### 读懂题干里的四个关键概念

1. **“$M$ 恰好在 $L$ 的成员上停机”**：对任意输入 $w$，$w \in L \implies M$ 在有限步内停机，$w \notin L \implies M$ 永不停机。这表明 $M$ 是 $L$ 的停机式半判定器（故 $L \in \text{R.E.}$）。
2. **$\{0, 1\}^n$ 与 $c(n)$**：$\{0, 1\}^n$ 只有有限个（$2^n$ 个）串；$c(n)$ 是其中属于 $L$ 的串个数（$0 \le c(n) \le 2^n$）。
3. **函数 $c(n)$ 可计算（computable）**：存在一台对每个自然数 $n$ 都总停机的图灵机，输入 $n$ 后在有限步内输出准确整数 $c(n)$。
4. **问题核心**：第 1 问由 $L$ 的判定器算 $c(n)$；第 2 问结合 $c(n)$ 与半判定器 $M$ 构造 $L$ 的总停机判定器。

#### 推论 1：若 $L$ 可判定，则 $c(n)$ 可计算（成立）

取 $L$ 的总停机判定器 $D$：输入自然数 $n$，生成 $\{0, 1\}^n$ 的全部 $2^n$ 个串，依次交给 $D$ 运行（每次必在有限步内停机），统计 $D$ 回答接受的总次数并输出。全部 $2^n$ 次模拟有限步结束，因此 $c(n)$ 可计算。

#### 推论 2：若 $c(n)$ 可计算，则 $L$ 可判定（成立）

这里采用**交错模拟（dovetailing）**：把 $\{0, 1\}^n$ 的全部 $2^n$ 个串并排管理（分别记录 $M$ 在每个输入上当前的配置），按轮推进——每轮将 $M$ 在每个尚未停机的输入上的模拟各推进一步。

下图以 $n = 2$、$c(2) = 2$、待测串 $x = \texttt{01}$ 演示交错模拟（按标准初始配置 $(s, \triangleright\underline{\sqcup}w)$，第 1–2 轮读到前导格与第 1 位，第 3 轮起可区分全部 4 个串；图中停机步数仅为示例设定）：

<div class="dia"><svg viewBox="0 0 640 226" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-dove" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="624" height="210" rx="8" class="box"/>
  <text x="320" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">交错模拟（Dovetailing）示例：n = 2、已知 c(2) = 2，判断 x = 01</text>
  <text x="54" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">候选输入</text>
  <text x="155" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">第 1–2 轮（推进）</text>
  <text x="295" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">第 3 轮（各 1 步）</text>
  <text x="435" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">第 4 轮（各 1 步）</text>
  <text x="562" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">模拟结论</text>
  <line x1="20" y1="57" x2="620" y2="57" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>
  <rect x="22" y="65" width="62" height="26" rx="5" class="node"/><text x="53" y="82" text-anchor="middle" font-size="11.5" font-weight="bold">00</text>
  <rect x="102" y="65" width="106" height="26" rx="5" class="box"/><text x="155" y="82" text-anchor="middle" font-size="10">运行中</text>
  <line x1="210" y1="78" x2="238" y2="78" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="242" y="65" width="106" height="26" rx="5" class="node hl"/><text x="295" y="82" text-anchor="middle" font-size="10" font-weight="bold">第 3 步停机 ✓</text>
  <line x1="350" y1="78" x2="378" y2="78" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="382" y="65" width="106" height="26" rx="5" class="ghost"/><text x="435" y="82" text-anchor="middle" font-size="10">已停（跳过）</text>
  <text x="562" y="82" text-anchor="middle" font-size="10" font-weight="bold" class="atxt">成员（1/2）</text>
  <rect x="22" y="97" width="62" height="26" rx="5" class="node wn"/><text x="53" y="114" text-anchor="middle" font-size="11.5" font-weight="bold">01</text>
  <rect x="102" y="97" width="106" height="26" rx="5" class="box"/><text x="155" y="114" text-anchor="middle" font-size="10">运行中</text>
  <line x1="210" y1="110" x2="238" y2="110" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="242" y="97" width="106" height="26" rx="5" class="box"/><text x="295" y="114" text-anchor="middle" font-size="10">第 3 步（运行）</text>
  <line x1="350" y1="110" x2="378" y2="110" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="382" y="97" width="106" height="26" rx="5" class="box"/><text x="435" y="114" text-anchor="middle" font-size="10">第 4 步（运行）</text>
  <text x="562" y="114" text-anchor="middle" font-size="9.5" font-weight="bold" class="wtxt">满 2 成员 → 拒绝</text>
  <rect x="22" y="129" width="62" height="26" rx="5" class="node"/><text x="53" y="146" text-anchor="middle" font-size="11.5" font-weight="bold">10</text>
  <rect x="102" y="129" width="106" height="26" rx="5" class="box"/><text x="155" y="146" text-anchor="middle" font-size="10">运行中</text>
  <line x1="210" y1="142" x2="238" y2="142" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="242" y="129" width="106" height="26" rx="5" class="box"/><text x="295" y="146" text-anchor="middle" font-size="10">第 3 步（运行）</text>
  <line x1="350" y1="142" x2="378" y2="142" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="382" y="129" width="106" height="26" rx="5" class="box"/><text x="435" y="146" text-anchor="middle" font-size="10">第 4 步（运行）</text>
  <text x="562" y="146" text-anchor="middle" font-size="10">非成员</text>
  <rect x="22" y="161" width="62" height="26" rx="5" class="node"/><text x="53" y="178" text-anchor="middle" font-size="11.5" font-weight="bold">11</text>
  <rect x="102" y="161" width="106" height="26" rx="5" class="box"/><text x="155" y="178" text-anchor="middle" font-size="10">运行中</text>
  <line x1="210" y1="174" x2="238" y2="174" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="242" y="161" width="106" height="26" rx="5" class="box"/><text x="295" y="178" text-anchor="middle" font-size="10">第 3 步（运行）</text>
  <line x1="350" y1="174" x2="378" y2="174" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="382" y="161" width="106" height="26" rx="5" class="node hl"/><text x="435" y="178" text-anchor="middle" font-size="10" font-weight="bold">第 4 步停机 ✓</text>
  <text x="562" y="178" text-anchor="middle" font-size="10" font-weight="bold" class="atxt">成员（2/2 满）</text>
  <text x="320" y="207" text-anchor="middle" font-size="10" class="atxt">已记录全部 c(2) = 2 个成员（00、11）即终止模拟；01 不在其中，因此拒绝</text>
</svg></div>

**一般情形的完整判定算法（对任意输入 $x$ 必停机）**：
1. 测出 $n = |x|$，调用计算 $c(n)$ 的机器得到目标成员数 $k = c(n)$（有限步停机）。若 $k = 0$，直接停机拒绝 $x$。
2. 列出 $\{0, 1\}^n$ 的全部 $2^n$ 个串，交错模拟 $M$ 在这些输入上的运行：每轮把 $M$ 在每个尚未停机的输入上的模拟各推进 $1$ 步；每次某次模拟停机就记录对应输入并令计数加 $1$。
3. **有限步终止保证**：这 $k$ 个成员对应的模拟各自会在有限步内停机（设步数为 $t_1, \dots, t_k$）。取 $T = \max(t_1, \dots, t_k)$，交错模拟至多执行 $T$ 轮即可全部记录，其他模拟持续运行也不影响成员的识别。
4. 计数达到 $k$ 时立即停止所有模拟，检查 $x$ 是否在已记录的 $k$ 个输入中：在就接受，不在就拒绝。因此 $L$ 可判定（REC）。
- **为何不能把 $2^n$ 个输入依次串行跑到停机？** 若先运行非成员 `01`，$M$ 在 `01` 上会永不停机，永远轮不到后面的 `10`、`11`。

**结论：推论 1 与推论 2 都成立。**

### 独立例题：对所有输入都不停机，能识别什么语言？ {#empty-language}

> Suppose a Turing machine loops forever on every input. Does it semidecide any language?

按停机式半判定定义，写出该机器停机的输入集合：$L(M) = \{w \in \Sigma_0^* : M \text{ halts on } w\}$。对任何输入它都不停机，所以 $L(M) = \emptyset$。代回充要条件 $w \in L \iff M \text{ halts on } w$ 核对：
- $w \in \emptyset$ 恒为假，$M \text{ halts on } w$ 也恒为假，双向充要条件对所有 $w \in \Sigma_0^*$ 均成立（在 $y/n$ 约定下同样满足“永不进 $y$”）。

所以该机器**能半判定空语言 $\emptyset$**，但不能判定 $\emptyset$（无法对每个输入停机进 $n$）。换一台对所有输入立即进入拒绝态 $n$ 的机器，就能判定空语言。

### REC 与 R.E. 的封闭性（Closure Properties）与双半判定定理

#### 双半判定定理：$L \in \text{REC} \iff L \in \text{R.E.}$ 且 $\overline{L} \in \text{R.E.}$

- **正向（$\implies$）**：若 $L$ 有总停机判定器 $D$，把 $D$ 的拒绝态 $n$ 改为死循环即得 $L$ 的停机式半判定器（在 $y/n$ 约定下 $D$ 本身即可）；把 $D$ 的 $y, n$ 互换得到 $\overline{L}$ 的判定器，再将新拒绝态改为死循环即得 $\overline{L}$ 的半判定器。
- **反向（$\Longleftarrow$）**：把输入 $w$ 同时交给半判定 $L$ 的机器 $M_1$ 和半判定 $\overline{L}$ 的机器 $M_2$，轮流各走一步（交错模拟）。因为每个串恰好属于 $L$ 或 $\overline{L}$ 之一，必有一台在有限步内停机（接受）：$M_1$ 停机则整机进 $y$，$M_2$ 停机则整机进 $n$，从而构成 $L$ 的总停机判定器。

#### 封闭运算对比与构造（以 $L_1, L_2$ 及输入 `ab` 为例）

| 维度 | 递归语言（REC / Decidable） | 递归可枚举语言（R.E. / Semidecidable） |
| :--- | :--- | :--- |
| 停机行为 | $w\in L \to y$，$w\notin L \to n$（总停机） | 教材停机式：$w\in L \iff$ 停机（$w\notin L \to$ 死循环）；等价 $y/n$ 式：$w\in L \to y$，$w\notin L \to n$ 或死循环 |
| 封闭运算 | 并、交、连接、星号、补、差、对称差均封闭 | 并、交、连接、星号封闭；补、差、对称差不封闭 |
| 合并方式 | 判定器可顺序组合；取补交换 $y, n$ | 并/连接/星号用交错模拟；交集可串行运行 |

- **并（union）与交（intersection）**：对 R.E. 的并 $L_1 \cup L_2$，必须对 $M_1, M_2$ 交错模拟，任一接受即接受；对交 $L_1 \cap L_2$，可先跑 $M_1$ 接受后再跑 $M_2$，两台都接受才接受。
- **连接（concatenation）$L_1 L_2$ 与星号（Kleene star）$L^*$**：
  - 长度为 $n$ 的输入串 $w$ 只有**有限种**切分：连接 $w = uv$ 有 $n + 1$ 种切分（例如 `ab` 可切为 `(e, ab), (a, b), (ab, e)`）；星号 $L^*$ 先对空串 $w = e$ 直接接受，对非空串 $w$（长 $n \ge 1$），把 $w$ 切成若干非空段 $w = u_1 \cdots u_k$ 共有 $2^{n-1}$ 种切分（例如 `ab` 只有 `(ab)` 与 `(a, b)` 两种）。
  - 若 $L_1, L_2, L \in \text{REC}$：依次检查这有限种切分即可总停机判定。
  - 若 $L_1, L_2, L \in \text{R.E.}$：对这有限种切分做**交错模拟**（对每种切分轮流推进各段的半判定模拟），只要有一种切分的所有段全部被接受，就停机接受。
- **为什么 R.E. 对补集、差集、对称差不封闭？**
  1. 若 R.E. 对补集封闭，则对任意 $L \in \text{R.E.}$ 都有 $\overline{L} \in \text{R.E.}$，由上方双半判定定理立刻推出 $\text{R.E.} = \text{REC}$。
  2. 下一章（[第 5 章第 1 节](./undecidability#church–turing-论题与通用图灵机-utm)）用对角线法证明停机问题（halting problem）$H = \{\langle M, w\rangle : M \text{ halts on } w\}$ 满足 $H \in \text{R.E.}$ 但 $H \notin \text{REC}$。
  3. 因此 $\overline{H} \notin \text{R.E.}$，证明 R.E. 对补集不封闭；令 $L_1 = \Sigma^*$，则差集 $L_1 - H = \overline{H}$ 与对称差（symmetric difference）$L_1 \oplus H = (L_1 - H) \cup (H - L_1) = \overline{H}$ 均不在 R.E. 中，故差集与对称差同样不封闭（$\overline{H}$ 属于补可半判定类 co-R.E.，详见[第 5 章](./undecidability#停机问题与-rec-r-e-co-r-e-维恩图)）。

#### 复习课件高频真假辨析（Slides 28–31）

> Determine whether each of the following statements is **True** or **False**, and give a short proof or counterexample:
>
> 1. Let $L_1, L_2 \in \text{R.E.}$ If both $L_1 \cup L_2$ and $L_1 \cap L_2$ are recursive (REC), then both $L_1$ and $L_2$ are recursive.
> 2. Let $A, B \in \text{R.E.}$ with $A \cap B = \emptyset$. If $\overline{A \cup B}$ is also R.E., then both $A$ and $B$ are decidable (REC).
> 3. If $A$ is recursive and $B \subseteq A$, then $B$ is recursive as well.
> 4. If there exists a Turing machine $M$ that halts on every $x \in L$, then $L$ is decidable.
> 5. Given languages $A, B, C$, if $A \le_\tau C$, $B \le_\tau C$, and $C \in \text{R.E.}$, then $A \cap B \in \text{R.E.}$
> 6. If $A \in \text{R.E.}$ and $B$ is regular (RL), then $A \cap B$ is recursive.

1. **True**：利用集合恒等式把 $\overline{L_1}$ 拆成两块 R.E. 的并：
   $$\overline{L_1} = \overline{L_1 \cup L_2} \;\cup\; \bigl(L_2 \cap \overline{L_1 \cap L_2}\bigr).$$
   因 $L_1 \cup L_2$ 与 $L_1 \cap L_2$ 均为 REC，它们的补集均属 REC $\subseteq$ R.E.；又已知 $L_2 \in \text{R.E.}$，而 R.E. 对交与并封闭，故 $\overline{L_1} \in \text{R.E.}$。由双半判定定理得 $L_1 \in \text{REC}$（同理 $L_2 \in \text{REC}$）。
2. **True**：因 $A \cap B = \emptyset$，有 $\overline{A} = \overline{A \cup B} \cup B$。右侧两项均属 R.E.，故 $\overline{A} \in \text{R.E.}$，结合 $A \in \text{R.E.}$ 得 $A \in \text{REC}$（同理 $B \in \text{REC}$）。
3. **False**：取 $A = \Sigma^*$（REC），$B = H$（停机问题，非 REC），满足 $B \subseteq A$ 但 $B \notin \text{REC}$。
4. **False**：一台对**全部** $x \in \Sigma^*$ 都一步直接停机的“废图灵机”，显然满足单向条件“对每个 $x \in L$ 都停机”，但它对 $x \notin L$ 也停机，既不满足判定定义，甚至连半判定的双向充要条件（$x \in L \iff M \text{ halts on } x$）也不满足（对任意不可半判定语言 $L$ 都成立）。
5. **True**：由映射归约性质（见 Ch 5），$A \le_\tau C$ 且 $C \in \text{R.E.} \implies A \in \text{R.E.}$，同理 $B \in \text{R.E.}$；R.E. 对交封闭，故 $A \cap B \in \text{R.E.}$。
6. **False**：取 $B = \Sigma^*$（正则）与 $A = H$（R.E. 非 REC），则 $A \cap B = H \notin \text{REC}$。

### 2.1 判定 $a^m b^m c^m$ 的图灵机设计与排错（例 4.2.1）

> **Design Task**: Construct a **decider** (always-halting Turing machine) for $L = \{a^m b^m c^m : m \ge 0\}$ over input alphabet $\{a, b, c\}$, starting from configuration $\triangleright\underline{\sqcup}w\sqcup$. It must halt in accept state $y$ if $w \in L$, and in reject state $n$ if $w \notin L$.

#### 完整构造（用辅助标记 `d` 逐轮配对）

在纸带字母表中加入辅助标记 `d`（划掉已配对的 `a`、`b`、`c` 并保留占位）。每轮配对执行以下 4 步：
1. **找第一个未划掉的 `a`**：从左端空格 $\sqcup$ 向右跳过 `d`。若直接遇右端空格 $\sqcup$，进接受态 $y$；若先遇 `b` 或 `c`，进拒绝态 $n$；若遇 `a`，改为 `d` 进第 2 步。
2. **找第一个未划掉的 `b`**：继续向右跳过 `a` 和 `d`。遇 `b` 改为 `d` 进第 3 步；先遇 `c` 或 $\sqcup$ 进拒绝态 $n$。
3. **找第一个未划掉的 `c`**：继续向右跳过 `b` 和 `d`。遇 `c` 改为 `d` 进第 4 步；先遇 `a` 或 $\sqcup$ 进拒绝态 $n$。
4. **扫尾检查后再回左端**：继续向右扫到右端空格 $\sqcup$，检查剩余字符**只能含 `c` 和 `d`**（遇 `a` 或 `b` 立即进拒绝态 $n$）；到达右端 $\sqcup$ 后调用 $L_\sqcup$ 回到左端空格，开启下一轮。

以合法串 `aabbcc` 追踪每轮结果：

| 轮次 | 本轮结束后纸带 | 说明 |
| :--- | :--- | :--- |
| 初始 | $\triangleright\underline{\sqcup}aabbcc\sqcup$ | 等待配对 |
| 第 1 轮后 | $\triangleright\underline{\sqcup}dadbdc\sqcup$ | 划掉首 `a`、首 `b`、首 `c`，扫尾见剩余 `c` 合法，回左端 |
| 第 2 轮后 | $\triangleright\underline{\sqcup}dddddd\sqcup$ | 划掉次 `a`、次 `b`、次 `c`，扫尾直达 $\sqcup$，回左端 |
| 第 3 轮检查 | $\triangleright\sqcup dddddd\underline{\sqcup}$ | 从左向右只见 `d` 直达右端 $\sqcup$ $\to$ 停机接受 $y$ |

**一般正确性与必停机证明**：
- **顺序正确性**：第 1 轮中第 1–3 步验证在第一个 `a` 之后有 `b`、在第一个 `b` 之后有 `c`，且中间不插乱序字符；第 4 步验证第一个 `c` 之后不再出现 `a` 或 `b`，从而保证任何进入第 2 轮的串都必属于 $a^* b^* c^*$。
- **数量正确性**：每完成一轮恰将 `a, b, c` 各划掉 1 个；第 1 步仅在全串皆为 `d`（或空串）时接受，此时三段计数必相等。若任一段先耗尽或多余，均在第 1–3 步拒绝。
- **必然停机**：每轮只扫描长度为 $|w|$ 的有限输入区，且每完成一轮减少 3 个未划字符，最多执行 $\lfloor |w|/3\rfloor + 1$ 轮必然停机。

#### 经典排错：省掉第 4 步扫尾检查会误接受 `abcabc`

| 版本 | 输入 `abcabc` 第 1 轮后 | 第 2 轮后 | 最终结果 |
| :--- | :--- | :--- | :--- |
| **错误版**（划 `c` 立刻 $L_\sqcup$） | $\triangleright\underline{\sqcup}dddabc\sqcup$（未检查后半段就回头） | $\triangleright\underline{\sqcup}dddddd\sqcup$（又划掉后半段 `abc`） | 全是 `d` $\to$ 误接受 $y$ |
| **修正版**（第 4 步扫尾检查） | 划掉第 3 格 `c` 得 $ddd\underline{a}bc$，继续右扫遇后面的 `a` | — | 第 1 轮直接拒绝 $n$ |

### 无限制文法（Unrestricted Grammar）与反向构造

**无限制文法（unrestricted grammar）** 定义为四元组 $G = (V, \Sigma, R, S)$，其中 $V$ 为全部符号集，$\Sigma \subseteq V$ 为终结符集，$S \in V - \Sigma$ 为起始符，$R$ 为产生式集。与 CFG 不同，每条规则 $\alpha \to \beta$ 允许左部 $\alpha \in V^*(V-\Sigma)V^*$ 包含多个符号（至少含一个非终结符），右部 $\beta \in V^*$ 可以为空串 $e$。

- **等价定理**：语言 $L$ 可由无限制文法生成 $\iff L \in \text{R.E.}$。正向（文法 $\implies$ TM）：图灵机用广度优先搜索模拟从 $S$ 出发的所有有限步推导，找到目标串 $w$ 即停机接受；反向（TM $\implies$ 文法）：见下文反向构造。

#### 例 4.6.2 · 用无限制文法生成 $\{a^n b^n c^n : n \ge 1\}$

> Construct an unrestricted grammar generating $L = \{a^n b^n c^n : n \ge 1\}$.

1. **生成等量大写符号并放右端游标 $T_c$**：$S \to ABCS \mid ABCT_c$。
2. **相邻冒泡调序**：$CA \to AC,\quad BA \to AB,\quad CB \to BC$。
3. **游标从右向左逐段转为终结符**：
   - $CT_c \to T_c c \mid T_b c$；
   - $BT_b \to T_b b \mid T_a b$；
   - $AT_a \to T_a a$，$T_a \to e$。

**样例推导（生成 `aabbcc`，$n = 2$）**：
$$
\begin{aligned}
S &\Rightarrow ABCS \Rightarrow ABCABCT_c \\
  &\Rightarrow ABACBC T_c \Rightarrow AABCBC T_c \Rightarrow AABBCC T_c \\
  &\Rightarrow AABBC T_c c \Rightarrow AABB T_b cc \Rightarrow AAB T_b bcc \Rightarrow AA T_a bbcc \Rightarrow A T_a abbcc \Rightarrow T_a aabbcc \Rightarrow aabbcc.
\end{aligned}
$$
- **正确性说明**：第 1 组规则保证三种字母（大写或对应小写）总数始终相等；第 2 组只交换大写符号，不改变数量；第 3 组中游标按 $T_c \to T_b \to T_a \to e$ 单向演变并依次从右向左把 `C`、`B`、`A` 变为 `c`、`b`、`a`。任何最终只剩终结符的推导必然在 `T_a` 消去前把全部大写转为小写，因此得到的终结串必为 $a^n b^n c^n$（若不引入游标而直接允许 $A \to a, B \to b, C \to c$，则会在调序前提前变小写，错误生成 `abcabc`）。

#### 复习课件重点构造（Slide 34）· 用无限制文法生成平方长度语言 $\{a^{n^2} : n \ge 1\}$

> Find an unrestricted grammar $G$ that generates $L = \{a^{n^2} : n \ge 1\}$.

**核心数学恒等式**：利用连续奇数之和等于完全平方数
$$n^2 = \sum_{i=1}^{n} (2i - 1) = 1 + 3 + 5 + \cdots + (2n - 1).$$
用非终结符 `A` 记录“上一轮刚刚新增的奇数个符号”，每开启新的一轮，把现有的每个 `A` 变成 `aA`（既把旧的 `2i-1` 个固化成终结符 `a`，又原样留下一份 `A`），再在右端额外追加 2 个 `A`（使 `A` 的数量变为下一轮奇数 `2i+1`）！

**完整 11 条产生式（边界符 `L` 左、`R` 右；左扫信使 `Y`、右扫倍增信使 `Z`、收尾清理信使 `X`）**：

| 阶段 | 产生式 | 作用（English / 中文） |
| :--- | :--- | :--- |
| ① 初始化（$n=1$） | $S \to LAYR$ | Generate the first odd block `A`（1 个 `A`，对应 $1^2 = 1$） |
| ② `Y` 左扫触发新轮 | $AY \to YA,\quad aY \to Ya,\quad LY \to LZ$ | Sweep `Y` left to `L`, converting `Y` into right-moving `Z` |
| ③ `Z` 右扫固化并加 2 | $Za \to aZ,\quad ZA \to aAZ,\quad ZR \to AAYR$ | Skip `a`; each `A` emits one `a` and keeps `A`; at `R` append `AA` and restore `Y` |
| ④ 非确定终止收尾 | $YR \to X,\quad aX \to Xa,\quad AX \to Xa,\quad LX \to e$ | Non-deterministically stop at `R`: turn remaining `A` into `a` and erase `L, X` |

**逐轮核对 $n = 1, 2, 3$**：
- **$n = 1$**：$S \Rightarrow LAYR \Rightarrow LAX \Rightarrow LXa \Rightarrow a$（$1 = 1^2$ 个 `a`）。
- **$n = 2$**：$LAYR \Rightarrow LYAR \Rightarrow LZAR \Rightarrow LaAZR \Rightarrow LaAAAYR$（含 1 个 `a` + 3 个 `A`，共 **4** 个）；此时选 $YR \to X$ 收尾得 $aaaa$（$2^2 = 4$）。
- **$n = 3$**：从 $LaAAAYR$ 继续：`Y` 左扫变 `Z` 得 $LZaAAAR$，`Z` 跳过 1 个 `a`、将 3 个 `A` 变成 `aAaAaA` 并右移至 `R` 补 2 个 `A`，得 $LaaaaAAAAAYR$（4 个 `a` + 5 个 `A` = **9** 个 $= 3^2$），收尾即得 $a^9$。

### 23–24 期末大题 · 从图灵机 $M$ 反向构造等价无限制文法 $G$ {#tm-to-grammar}

> Let $M = (K, \Sigma, \delta, s, \{h\})$ be a standard Turing machine with input alphabet $\Sigma_0 \subseteq \Sigma - \{\triangleright, \sqcup\}$ such that whenever $M$ halts, its halting configuration is always $(h, \triangleright\underline{\sqcup})$. Describe how to construct an unrestricted grammar $G$ such that $L(G) = L(M)$.

**核心思路：反向模拟（backward computation）**。从唯一的停机配置 $(h, \triangleright\underline{\sqcup})$ 出发，逆着 $M$ 的每条转移逐步倒推回初始配置 $(s, \triangleright\underline{\sqcup}w)$，再删去边界标记留下终结串 $w \in \Sigma_0^*$。

**第一步：把配置编码成句型。** 引入与 $K, \Sigma$ 互不相交的新起始符 $S$ 和右边界符 $\triangleleft$（令 $V = \{S, \triangleleft\} \cup \Sigma \cup K$，终结符集为输入字母表 $\Sigma_0$），将配置 $(q, \triangleright w_1 \underline{a} u_1)$（去掉 $u_1$ 末尾多余空格）编码为 $\triangleright w_1 a q u_1 \triangleleft$——状态 $q$ 紧贴当前格字符 $a$ 右侧（读写头在 $\triangleright$ 上时写 $\triangleright q u_1 \triangleleft$）。
- 停机配置 $(h, \triangleright\underline{\sqcup})$ 对应 $\triangleright\sqcup h\triangleleft$；初始配置 $(s, \triangleright\underline{\sqcup}w)$ 对应 $\triangleright\sqcup s w\triangleleft$。

**第二步：按 5 组规则构造 $G = (V, \Sigma_0, R, S)$**：

| 阶段 | $M$ 的正向转移 | 反向文法产生式（加入 $R$） | 对应关系 |
| :--- | :--- | :--- | :--- |
| ① 起步 | — | $S \to \triangleright\sqcup h\triangleleft$ | 生成唯一停机配置 |
| ② 改写动作 | $\delta(q, a) = (p, b)$ | $bp \to aq$ | 正向改 `aq` 为 `bp`，反向换回 `aq` |
| ③ 左移动作 | $\delta(q, a) = (p, \leftarrow)$ | $bpa \to baq$（$\forall b \in \Sigma$）；若 $a = \sqcup$，另加 $bp\triangleleft \to b\sqcup q\triangleleft$ | 反向把状态从左邻格 `b` 退回 `a` 右侧（并还原曾收掉的尾空格） |
| ④ 右移动作 | $\delta(q, a) = (p, \rightarrow)$ | $abp \to aqb$（$\forall b \in \Sigma$）；另加 $a\sqcup p\triangleleft \to aq\triangleleft$ | 反向把状态从右邻格 `b`（含新露出的尾空格）退回 `a` 右侧 |
| ⑤ 清理收尾 | — | $\triangleright\sqcup s \to e,\quad \triangleleft \to e$ | 倒推回初始配置 $\triangleright\sqcup s w\triangleleft$ 后删去边界与初态，仅剩 $w \in \Sigma_0^*$ |

**双向正确性**：$M$ 从初始配置走到停机配置的每一步正向转移，恰好对应 $G$ 的一条反向产生式，因此 $w \in L(M) \implies S \Rightarrow^* \triangleright\sqcup s w\triangleleft \Rightarrow \triangleleft \text{ 消去后得 } w$；反过来，因为 $S, K, \triangleright, \triangleleft$ 均为非终结符，任何推导出纯终结串 $w \in \Sigma_0^*$ 的推导必须恰在首尾消去 $\triangleright\sqcup s$ 与 $\triangleleft$，其中间各步逆序读出恰好构成 $M$ 在 $w$ 上停机的合法计算，故 $L(G) = L(M)$。

**完整样例验算（仅接受单字符 `a` 的机器，检查 `a` 右侧必须为空格 $\sqcup$）**：
设 $M$ 的正向转移为：
1. $\delta(s, \sqcup) = (q_1, \rightarrow)$（移到首字符）；
2. $\delta(q_1, a) = (q_2, \rightarrow)$（读到 `a` 后右移检查下一格）；
3. $\delta(q_2, \sqcup) = (q_3, \leftarrow)$（确认 `a` 右侧为空格，左移回 `a`；若是 `aa` 则读到 `a` 进入死循环，不会误停机）；
4. $\delta(q_3, a) = (q_4, \sqcup)$（把 `a` 擦成空格）；
5. $\delta(q_4, \sqcup) = (h, \leftarrow)$（左移回首个空格并停机在 $(h, \triangleright\underline{\sqcup})$）。

文法反向推导一步不漏地还原 `a`（共 8 步单步推导）：
$$
\begin{aligned}
S &\Rightarrow \triangleright\sqcup h\triangleleft \Rightarrow \triangleright\sqcup\sqcup q_4\triangleleft \Rightarrow \triangleright\sqcup a q_3\triangleleft \\
  &\Rightarrow \triangleright\sqcup a\sqcup q_2\triangleleft \Rightarrow \triangleright\sqcup a q_1\triangleleft \Rightarrow \triangleright\sqcup s a\triangleleft \Rightarrow a\triangleleft \Rightarrow a.
\end{aligned}
$$

## 3. 数值函数、原始递归与 $\mu$-递归 {#无限制文法、原始递归函数与-递归函数}

### 24–25 期末回忆第 4(a) 题 · 用基础子机计算分段函数 {#parity-machine}

> Given two natural numbers $x, y$ in binary on the tape as `▷⊔x;y` (no leading `0`s except `0` itself, head initially on the left blank `⊔`), construct a combined Turing machine that computes $f(x, y) = 8x$ if $x$ and $y$ have the same parity, and $f(x, y) = 4x + 1$ otherwise.

判断奇偶只看最低位（记一位只需 2 个状态）。二进制末尾补 `000` 等于左移 3 位（乘 $8$），补 `01` 等于左移 2 位加 1（$4x + 1$）。因此保留 $x$、擦除 `;y`、按奇偶补后缀即可：

<div class="dia"><svg viewBox="0 0 600 166" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-par" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="10" y1="56" x2="34" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <rect x="36" y="40" width="52" height="32" rx="6" class="node"/><text x="62" y="61" text-anchor="middle" font-size="12" font-weight="bold">R<tspan dy="2.5" font-size="8.5">⊔</tspan><tspan dy="-2.5"> L</tspan></text>
  <line x1="88" y1="56" x2="150" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <text x="119" y="47" text-anchor="middle" font-size="10.5">记末位 u</text>
  <rect x="152" y="40" width="60" height="32" rx="6" class="node hl"/><text x="182" y="61" text-anchor="middle" font-size="12" font-weight="bold">M<tspan dy="2.5" font-size="8.5">⊔</tspan><tspan dy="-2.5"> L</tspan></text>
  <path d="M 168 40 C 158 12, 206 12, 196 40" fill="none" class="arrow" marker-end="url(#arr-par)"/>
  <text x="182" y="15" text-anchor="middle" font-size="10">0, 1（清 y）</text>
  <line x1="212" y1="56" x2="258" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <text x="235" y="47" text-anchor="middle" font-size="11">;</text>
  <rect x="260" y="40" width="60" height="32" rx="6" class="node"/><text x="290" y="61" text-anchor="middle" font-size="12" font-weight="bold">M<tspan dy="2.5" font-size="8.5">⊔</tspan><tspan dy="-2.5"> L</tspan></text>
  <line x1="320" y1="56" x2="416" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <text x="368" y="47" text-anchor="middle" font-size="10.5">u（同奇偶）</text>
  <rect x="418" y="40" width="168" height="32" rx="6" class="node hl"/><text x="502" y="61" text-anchor="middle" font-size="11.5" font-weight="bold">R M<tspan dy="2" font-size="8">0</tspan><tspan dy="-2"> R M</tspan><tspan dy="2" font-size="8">0</tspan><tspan dy="-2"> R M</tspan><tspan dy="2" font-size="8">0</tspan><tspan dy="-2"> R</tspan></text>
  <path d="M 290 72 L 290 120 L 416 120" fill="none" class="arrow" marker-end="url(#arr-par)"/>
  <text x="356" y="111" text-anchor="middle" font-size="10.5">ū（异奇偶）</text>
  <rect x="418" y="104" width="168" height="32" rx="6" class="node"/><text x="502" y="125" text-anchor="middle" font-size="11.5" font-weight="bold">R M<tspan dy="2" font-size="8">0</tspan><tspan dy="-2"> R M</tspan><tspan dy="2" font-size="8">1</tspan><tspan dy="-2"> R</tspan></text>
  <text x="300" y="155" text-anchor="middle" font-size="9.5" class="atxt">注：仅当 x 末位为 0 且再左移一格见 ⊔（即 x=0）时走零值特判：同奇偶留 0，异奇偶改 1 再 R 停机</text>
</svg></div>

| 阶段 | 组合动作与分支 | 输入 `101;10` 时 |
| --- | --- | --- |
| 读 $y$ 末位 | $R_\sqcup L$，按 `0`、`1` 进入两个对称分支记录 $u$ | $\triangleright\sqcup 101;1\underline{0}\sqcup$，记住偶 |
| 清除 $y$ 与分号 | 循环读数字执行 $M_\sqcup L$；遇 `;` 再做一次 $M_\sqcup L$ 退出 | $\triangleright\sqcup 10\underline{1}\sqcup$，仍记得偶 |
| 比较 $x$ 末位 | 读 `1` 与记住的 `0` 不同，走异奇偶分支 | $\triangleright\sqcup 101\underline{\sqcup}$ |
| 写后缀 | 同奇偶 $R M_0 R M_0 R M_0 R$，异奇偶 $R M_0 R M_1 R$ | $\triangleright\sqcup 10101\underline{\sqcup}$（即 $21$） |

**$x = 0$ 特判**：必须在**当前位是 `0` 且左移一格看到左空格 $\sqcup$**（两个条件同时成立，避免误判 `x = 1`）时才识别出 $x = 0$，右移回该格后同奇偶保留 `0`、异奇偶改写 `1` 再 $R$ 停机（例如 `0;1` 异奇偶输出 `1`，即 $4\cdot 0 + 1 = 1$）。

### 原始递归函数（Primitive Recursive, PR）与第 4(b) 题

**原始递归函数（primitive recursive function, PR）** 由**三类基本函数**和**两种构造运算**有限次组合得到（下文用 $\vec{x} = (x_1, \dots, x_k)$ 表示 $k$ 个自然数参数）：
- **三类基本函数**：
  - 零函数 $\operatorname{zero}_k(\vec{x}) = 0$；
  - 投影函数 $\operatorname{id}_{k,j}(\vec{x}) = x_j$（取出第 $j$ 个输入，如 $\operatorname{id}_{3,2}(7, 5, 9) = 5$）；
  - 后继函数 $\operatorname{succ}(n) = n + 1$。
- **两种构造运算**：
  - **复合（composition）**：把已造好的 $m$ 个 $k$ 元函数代入一个 $m$ 元函数：$f(\vec{x}) = h(g_1(\vec{x}), \dots, g_m(\vec{x}))$；
  - **原始递归（primitive recursion）**：用最后一个参数 $m$ 控制固定迭代次数：
    $$f(\vec{x}, 0) = g(\vec{x}),\qquad f(\vec{x}, m + 1) = h(\vec{x}, m, f(\vec{x}, m)).$$
    因为迭代次数 $m$ 在调用前已确定，所有 PR 函数必为全可计算函数（total computable）。

**常用基础 PR 积木（统一命名与别名）**：
- 加法 $\operatorname{add}(x, 0) = x,\ \operatorname{add}(x, t+1) = \operatorname{succ}(\operatorname{add}(x, t))$（也记作 `plus`）；乘法 $\operatorname{mul}(x, 0) = 0,\ \operatorname{mul}(x, t+1) = \operatorname{add}(\operatorname{mul}(x, t), x)$（也记作 `mult`）；幂 $\operatorname{exp}(x, 0) = 1,\ \operatorname{exp}(x, t+1) = \operatorname{mul}(\operatorname{exp}(x, t), x)$。
- 前驱 $\operatorname{pred}(0) = 0,\ \operatorname{pred}(t+1) = t$；**截断减法（truncated subtraction）** $a \sim b = \max(a - b, 0)$ 由 $a \sim 0 = a,\ a \sim (t+1) = \operatorname{pred}(a \sim t)$ 定义。
- 判零 $Z(0) = 1,\ Z(t+1) = 0$（也记作 `iszero`）；符号函数 $\operatorname{sgn}(t) = Z(Z(t))$（$t = 0$ 返回 $0$，$t \ge 1$ 返回 $1$）。

#### 24–25 期末第 4(b) 题 · 证明上述分段函数是原始递归函数

> Prove that the function $f(x, y)$ defined in Question 4(a) above ($8x$ if $x, y$ have the same parity, and $4x + 1$ otherwise) is primitive recursive.

定义奇偶位函数 $b(0) = 0,\ b(t+1) = Z(b(t))$（依次展开得 $b(0)=0, b(1)=1, b(2)=0, b(3)=1,\dots$）。用乘法表示“且”、加法合并互斥分支：
$$E(x, y) = b(x)b(y) + Z(b(x))Z(b(y)),\qquad f(x, y) = E(x, y)\cdot 8x + Z(E(x, y))\cdot(4x + 1).$$
同奇偶时 $E(x, y) = 1$、$Z(E(x, y)) = 0$，返回 $8x$；异奇偶时相反，返回 $4x + 1$。每一步都由基本函数、复合和原始递归构成，故 $f$ 是 PR。

#### 复习课件重点证明（Slide 33）· 含合数判断的分段原始递归函数

> Prove that the following function is primitive recursive:
>
> $$
> \varphi(x) = \begin{cases}
> x \bmod 3, & \text{if } x \text{ is a composite number;} \\
> x^2 + 1, & \text{otherwise.}
> \end{cases}
> $$

**Proof（注意边界：$0$ 和 $1$ 既不是素数也不是合数）**：
1. **Define the primitive recursive predicate $\operatorname{composite}(x)$**：自然数 $x$ 是合数（composite）当且仅当 $x > 1$ 且 $x$ 不是素数（$x = 0, 1$ 走 `otherwise` 分支返回 $x^2 + 1$）。借助 PR 谓词 $\operatorname{gt}(x, 1) = \operatorname{sgn}(x \sim 1)$ 与 $\operatorname{prime}(x)$，定义
   $$\operatorname{composite}(x) = \operatorname{gt}(x, 1) \cdot \bigl(1 \sim \operatorname{prime}(x)\bigr).$$
2. **Combine the two mutually exclusive branches**：
   $$\varphi(x) = \operatorname{rem}(x, 3) \cdot \operatorname{composite}(x) + (x^2 + 1) \cdot \bigl(1 \sim \operatorname{composite}(x)\bigr).$$
3. **Verify closure**：$\operatorname{rem}(x, 3)$、$x^2 + 1 = \operatorname{succ}(\operatorname{mul}(x, x))$、$\operatorname{gt}(x, 1)$ 与 $\operatorname{prime}(x)$ 均为已知原始递归函数/谓词；加法、乘法与截断减法 $\sim$ 均为 PR。由复合封闭性即证 $\varphi(x)$ 是原始递归函数。

### 开方函数与原始递归的能力边界（25–26 回忆 & 24–25 判断题）

> Answer the following two questions:
>
> 1. **Proof**: Prove that $r(m, n) = \lfloor m^{1/n}\rfloor$ (the integer $n$-th root of $m$, with $r(m, 0) = 0$) is primitive recursive (PR).
> 2. **True / False**: Is every total Turing-computable function $g : \mathbb{N} \to \mathbb{N}$ primitive recursive?

#### 第 1 题：用有界最小化（Bounded Minimization）构造 $r(m, n)$

先给出**有界最小化**定理：若布尔谓词（predicate）$P(\vec{x}, y)$（返回 $0$ 或 $1$）与上界函数 $B(\vec{x})$ 都是 PR，则“在 $0, 1, \dots, B(\vec{x})$ 内找使 $P(\vec{x}, y) = 1$ 成立的最小 $y$，若无解则返回 $B(\vec{x}) + 1$”记作 $\mu y \le B(\vec{x})\,[P(\vec{x}, y)]$，仍为 PR（可由对 $B$ 的原始递归逐个检查 $0, \dots, B$ 构造）。

当 $n \ge 1$ 时，$r(m, n) = \lfloor m^{1/n}\rfloor$ 是满足 $x^n \le m < (x + 1)^n$ 的唯一自然数，即满足 $(x + 1)^n > m$ 的最小自然数 $x$，且必满足 $x \le m$（如 $\lfloor 10^{1/2}\rfloor = 3$ 对应 $(3+1)^2 = 16 > 10$）。
1. 构造 PR 谓词 $P(m, n, x) = \operatorname{sgn}(\operatorname{exp}(x + 1, n) \sim m)$（当且仅当 $(x + 1)^n > m$ 时返回 $1$）。
2. 定义辅助 PR 函数 $r_1(m, n) = \mu x \le m\,[P(m, n, x)]$（$n \ge 1$ 时必有解且返回 $\lfloor m^{1/n}\rfloor$；$n = 0$ 时按约定返回 $m + 1$ 而不致未定义）。
3. 用判零函数分支处理 $n = 0$：
   $$r(m, n) = Z(Z(n)) \cdot r_1(m, n).$$
   当 $n = 0$ 时 $Z(Z(0)) = 0$ 返回 $0$；当 $n \ge 1$ 时 $Z(Z(n)) = 1$ 返回 $r_1(m, n) = \lfloor m^{1/n}\rfloor$，证毕。

#### 第 2 题：并非所有全可计算函数都是原始递归函数（False）

每个一元原始递归函数都能用固定有限字母表（包含基本函数名、运算符名、括号、逗号和数字）写成一条有限长构造式。
1. 按长度优先字典序枚举该字母表上的所有有限串，用语法检查程序筛出所有合法的一元原始递归函数构造式，排成可计算的序列 $e_0, e_1, e_2, \dots$，分别对应函数 $f_0, f_1, f_2, \dots$（例如 $e_0$ 可能是 $\operatorname{zero}_1$，$e_1$ 可能是 $\operatorname{succ}$）。
2. 定义总可计算求值函数：给定自然数 $n$，先找到第 $n$ 条合法构造式 $e_n$，用统一解释程序按构造式递归算出 $f_n(n)$（因每个 PR 函数都总停机，该求值必停机），再输出 $g(n) = f_n(n) + 1$。
3. 对任意 $k \in \mathbb{N}$ 都有 $g(k) = f_k(k) + 1 \neq f_k(k)$，故 $g$ 不在列表中，不是原始递归函数。

### 无界最小化与 $\mu$-递归函数（$\mu$-Recursive Function）

若只知道解存在却没有预先上界，则从 $m = 0, 1, 2, \dots$ 逐个检验条件 $g(\vec{x}, m) = 1$，返回第一个满足条件的最小 $m$——称为**无界最小化（unbounded minimalization）**，记作 $\mu m\,[g(\vec{x}, m) = 1]$（前提是对每个前置候选值 $0, \dots, m-1$，$g$ 都有定义且返回 $0$；若无解则永不停机）。
- **$\mu$-递归函数**：由三类基本函数、复合、原始递归与无界最小化有限次构造得到的函数类。一般 $\mu$-递归函数允许为部分函数（partial function），恰好等价于图灵机可计算的部分函数；要求对所有输入都有解的全（total）$\mu$-递归函数，恰好等价于图灵机对所有输入停机计算的数值函数，原始递归函数只是其真子集。

::: details 查表用 · 常见原始递归函数与全函数边界约定
| 类别 | 常用 PR 函数（均按全函数定义，非法参数给固定返回值） |
| :--- | :--- |
| **算术** | `add`/`plus`, `mul`/`mult`, `exp`（$x^n$）, `fact`；`pred(0)=0`；截断减法 $a \sim b = \max(a-b, 0)$；$\min(a,b)=a\sim(a\sim b)$；$\max(a,b)=a+(b\sim a)$；$\lvert a-b\rvert=(a\sim b)+(b\sim a)$ |
| **谓词与分段** | `Z`/`iszero`；$\operatorname{sgn}(t)=Z(Z(t))$；$\operatorname{ge}(a,b)=Z(b\sim a)$；$\operatorname{eq}(a,b)=\operatorname{ge}(a,b)\cdot\operatorname{ge}(b,a)$；分段 $p(x)g(x)+(1\sim p(x))h(x)$ |
| **除法与取位** | 整数商 $\operatorname{div}(m,n)$ 与余数 $\operatorname{rem}(m,n)$（约定 $n=0$ 时 $\operatorname{div}(m,0)=0,\ \operatorname{rem}(m,0)=m$）；$p$ 进制从右第 $k$ 位 $\operatorname{digit}(k,n,p)=\operatorname{div}(\operatorname{rem}(n,p^k),p^{k-1})$（$p\ge 2, k\ge 1$；其余取 $0$） |
| **有界运算** | 有界求和 $\sum_{i=0}^{B(\vec{x})} f(\vec{x},i)$、有界求积、有界最小化 $\mu x\le B\,[P(x)]$（无解返回 $B+1$）；整除 `divides(d,n)`、素数判断 `prime(n)` |
:::

## 4. 图灵机扩展模型、多带模拟与时间代价 {#图灵机扩展、ntm-与多带模拟时间代价}

### 先看多带图灵机怎么工作，以及如何用单带轨道模拟

**$k$-带图灵机（$k$-tape TM）** 拥有 $k$ 条独立纸带和 $k$ 个独立读写头：每一步同时读取 $k$ 个头下的符号元组 $(a_1, \dots, a_k)$，根据当前状态一次性改写各带当前格并让每个头独立左移、右移或不动。

**如何用单带图灵机模拟 2-带图灵机（4 轨道法 / track method）？**
- 把单带纸带上的每一格扩充为 $2k = 4$ 个并排分量（4 条**轨道 / track**）：轨道 1、2 分别存原带 1、2 的字符，轨道 3、4 用 `1/0` 标记原带 1、2 的读写头是否正指在这一格。
- **模拟一步的完整过程**：假设某时刻带 1 为 `0 1`（头在 `0`）、带 2 为 `a b`（头在 `b`），单带 4 条轨道依次存 `(0, a, 1, 0)` 和 `(1, b, 0, 1)`。单带模拟器先从左端向右扫过全部已使用区，在有限状态里记下两个头标 `1` 处的符号 `(0, b)`；再从右向左扫回左端，沿途按原机转移更新两处的字符并把头标 `1` 左移或右移一格。
- 设输入长 $m$，原机运行 $t$ 步，第 $i$ 步已使用区长度为 $s_i$：模拟第 $i$ 步需来回扫 2 遍，花费 $\Theta(s_i)$ 步（符号 $O(g(n))$ 表示渐近上界，$\Theta(g(n))$ 表示上下界同阶）。

### 真题引入 · 扩展模型等价性与右向读写头限制（改编自 Quiz 2 第 18 题）

> Evaluate each of the following three statements (True or False):
>
> 1. Multi-tape TMs, two-way infinite-tape TMs, and multi-head single-tape TMs are all equivalent in **computational power** (recognize the same class of languages) to standard single-tape TMs.
> 2. Equivalence in computational power implies that the simulating single-tape TM has the same **running time** as the multi-tape TM.
> 3. If a Turing machine's head may stay in place or move one cell to the right, but **may never move left** (right-only head), then it can still decide every recursive language.

1. **第 1 句成立（True）**：多带机可用 $2k$ 条轨道单带模拟；双向无限带可从原点对折成上下两条带（等价于 2-带机）；$k$-头单带可用 $k+1$ 条轨道模拟。它们识别的语言类完全相同。
2. **第 2 句不成立（False）**：多带机一步同时读取所有头下符号，单带机每模拟一步需扫描整个已使用区，时间通常会多项式增大（见下文第 20 题）。
3. **第 3 句不成立（False）**：一旦读写头向右移出某格，就永远无法回到该格。在同一格原地停留时，由于状态数和符号数有限，要么有限步内停机或右移，要么重复同一 `(状态, 符号)` 进入死循环；越过输入进入右侧无限空格后同理，结果只取决于离开输入最右端时的状态。因此每格的行为可静态汇总为有限状态转移表，该受限模型识别的语言类恰好只是**正则语言（RL）**（正向可转等价 DFA，反向 DFA 本身就是只右移不改写的图灵机），无法判定非正则递归语言（如 $\{a^n b^n\}$）。

### 第二次小测第 20 题 · 单带模拟 2 带图灵机的最坏运行时间

> A 2-tape Turing machine $M$ (with at most $k$ states, $k \ge 6$ constant) halts within at most $n^2$ steps. A single-tape simulator $M'$ simulates $M$ via the track method, scanning the entire currently visited region (including the full input) for each step of $M$. Over all such machines and inputs, find the worst-case running time of $M'$ in each case:
> - **(I)** Input length $\le n^3$, and both heads move freely;
> - **(II)** Input length $= n$, and both heads always stay within the first $n$ cells.

初始化输入加上逐轮来回扫描的总时间为 $\Theta\bigl(m + \sum_{i=1}^{t} s_i\bigr)$（机器状态数 $k$ 是常数，来回两遍也是常数因子，均吸收进 $\Theta$）。
- **情形 (I)**：上界为 $m \le n^3,\ t \le n^2$，每步头最多外移 1 格故 $s_i \le n^3 + O(n^2) = O(n^3)$，总时间 $O(n^3 + n^2 \cdot n^3) = O(n^5)$；且存在输入长 $m = n^3$ 并运行满 $t = n^2$ 步的 2 带机使每步 $s_i \ge n^3$，达到下界 $\Omega(n^5)$，故最坏运行时间为 **$\Theta(n^5)$**（直接记 $t^2 = n^4$ 会漏掉每轮必须扫过长达 $n^3$ 的原输入）。
- **情形 (II)**：已知 $m = n$ 且两头均不出前 $n$ 格，每步扫描长度 $s_i = \Theta(n)$；上界为 $O(n + n^2 \cdot n) = O(n^3)$，跑满 $t = n^2$ 步的机器达到下界 $\Omega(n^3)$，故最坏运行时间为 **$\Theta(n^3)$**。

### 各类扩展模型的结构、单带模拟与核心语义

| 扩展模型 | 模型结构与运行方式 | 如何等价模拟回标准单带 TM | 关键边界与语义 |
| :--- | :--- | :--- | :--- |
| **$k$-带 TM** | $k$ 条独立纸带、$k$ 个独立读写头，单步同步读写移动 | 单带划 $2k$ 条轨道（$k$ 条符号 + $k$ 条头标），每步扫遍已使用区 | 模拟 $t\ge 1$ 步总计 $O(t(\lvert x\rvert+t))$ |
| **双向无限带** | 纸带无 $\triangleright$，左右两侧均无限延伸 | 从原点对折为上下两段（带 1 存非负格，带 2 存负格；跨越原点时在两带间切换），转为 2-带机再转单带 | 能力等价 |
| **$k$-读写头单带** | 1 条纸带装 $k$ 个读写头（若多头落同一格，按编号优先或约定冲突规则写入） | 划 $k+1$ 条轨道（1 条符号 + $k$ 条头标） | 能力等价 |
| **二维纸带** | 向右下无限延伸的二维网格，头可上/下/左/右移动 | 按反对角线编号映射到一维带（上下左右邻格对应确定偏移量，先算新坐标再寻址） | 能力等价 |
| **三带通用图灵机（UTM）** | 固定硬件 3-带机：带 1 工作带，带 2 存只读编码 `"M"`，带 3 存当前状态 | 先作 3-带 TM 运行（详见[第 5 章第 1 节](./undecidability#church–turing-论题与通用图灵机-utm)），再用 6-轨道单带机模拟该 3-带机 | 证明单台固定机器可模拟任意图灵机 |
| **随机访问机（RAM）** | 有限指令序列 $\Pi$、$k$ 个寄存器与按地址随机读写的内存。例：间接寻址指令从寄存器读地址 $i$，再去内存单元 $i$ 读值 $a_i$ | 用 $k+3$ 带 TM 模拟：带 1 输入输出、带 2 存内存对列表 $(i, E(a_i))$、带 $3\dots k+2$ 存 $k$ 个寄存器、带 $k+3$ 作临时带；执行间接寻址时在带 2 扫描匹配地址 $i$ 并读/写对应 $E(a_i)$，最后由多带等价性转单带 | 证明该抽象 RAM 模型与图灵机计算能力等价 |
| **非确定性 TM（NTM）** | 同一 `(状态, 符号)` 允许有多条转移，运行展开为多分支计算树（可含接受、拒绝与无限分支） | **3-带 DTM 逐层 BFS 模拟**：带 1 存原输入、带 2 作模拟带、带 3 按层枚举分支序列；每层仅保留尚未停机的有效分支前缀，重新拷贝输入执行。不能用**无深度限制的 DFS**（会被无限分支卡死） | **半判定**：存在接受分支即接受；<br>**判定**：**所有分支必停机**，有接受分支则接受，全部拒绝（当前层无可继续扩展分支且无接受）则拒绝；<br>**算函数**：所有分支必停机且输出相同 |

#### 第三次小测第 21 题 · 3-带 / 1-带 DTM 逐层模拟 NTM 的时空复杂度

> A 1-tape NTM $M$ has at most 2 choices per step, and its shortest accepting branch on $w$ takes $t$ steps ($t \ge |w| \ge 1$). A 3-tape DTM $D$ tries binary choice strings shortest first (restarting $M$ on $w$ each time), and a 1-tape DTM $S$ simulates $D$. Analyze the time and space of $D$ and the time of $S$.

1. **不受无限分支阻塞**：$D$ 按选择串长度 $0, 1, \dots, t$ 逐层枚举，每层分支数有限，必然在第 $t$ 层找到最短接受分支。
2. **3-带机 $D$ 的时间 $O(t \cdot 2^t)$ 与空间 $O(t)$**：长度 $\le t$ 的二进制选择串至多 $1 + 2 + \cdots + 2^t = O(2^t)$ 个；每次从带 1 复制 $w$ 到带 2 并模拟至多 $t$ 步花费 $O(|w| + t) = O(t)$，总时间为 **$O(t \cdot 2^t)$**。带 1 存 $w$（$O(t)$ 格）、带 2 每次擦除重用（至多 $O(t)$ 格）、带 3 只存当前长 $\le t$ 的选择串（$O(t)$ 格），因此空间仅为 **$O(t)$**（绝不是指数空间）。
3. **1-带机 $S$ 模拟 $D$ 的时间 $O(t^2 \cdot 2^t)$**：单带机 $S$ 模拟 3-带机 $D$ 的每一步只需扫描 $D$ 实际使用过的活动空间 $O(t)$ 格，乘以 $D$ 的总步数 $O(t \cdot 2^t)$，总时间为 **$O(t^2 \cdot 2^t)$**（注意不要把总步数机械平方误算成 $O(t^2 \cdot 4^t)$）。

::: tip 本章回听定位（2026-11-28 朋辈辅学 · 1:05:05）
- `01:05` 图灵机定义 · `05:15` 操作实例（Copy/Shift 等） · `10:02` 无限制文法 · `14:41` 判定、半判定与递归语言 · `18:18` 构造判定器 · `23:24` 原始递归函数 · `34:15` $\mu$-递归函数 · `40:16` 多带机等价性 · `45:36` 其他模型的等价模拟（另见 `2026-10-24` 前瞻 `25:35` 可计算性、`36:21` 等价模型与函数）。
:::

<SectionPractice section="turing" />
