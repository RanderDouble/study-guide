# 图灵机理论基础与可计算函数

## 1. 确定性图灵机（DTM）与经典组合机 {#标准图灵机、格局与组合机追踪}

读图时先确定读写头的位置。每走一条边，都要更新当前状态、纸带上的符号和读写头的位置。下一步能走哪条边，取决于更新后的结果。

### 真题引入 1 · 读图题（Quiz 2 第 14 题）

> The initial tape content is `0w`, where $w$ is the binary representation of a positive integer $x$ (surrounded by blank symbols $\sqcup$ on both sides). The head starts on the leftmost `0` in initial state $q_0$. When the Turing machine below halts in state $h$, what integer is represented on the tape?
>
> - **A.** $x - 1$
> - **B.** $2x$
> - **C.** $x + 1$
> - **D.** $2x + 1$

<div class="dia"><svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-q14" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="18" y1="96" x2="48" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <circle cx="72" cy="96" r="22" class="node"/><text x="72" y="101" text-anchor="middle" font-size="13" font-weight="bold">q0</text>
  <path d="M 58 76 C 46 38, 98 38, 86 76" fill="none" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="72" y="22" text-anchor="middle" font-size="11">0 → 0, R</text>
  <text x="72" y="36" text-anchor="middle" font-size="11">1 → 1, R</text>
  <line x1="94" y1="96" x2="188" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="141" y="86" text-anchor="middle" font-size="11">⊔ → ⊔, L</text>
  <circle cx="212" cy="96" r="22" class="node"/><text x="212" y="101" text-anchor="middle" font-size="13" font-weight="bold">q1</text>
  <path d="M 198 76 C 186 38, 238 38, 226 76" fill="none" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="212" y="34" text-anchor="middle" font-size="11">1 → 0, L</text>
  <line x1="234" y1="96" x2="328" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="281" y="86" text-anchor="middle" font-size="11">0 → 1, L</text>
  <circle cx="352" cy="96" r="22" class="node"/><text x="352" y="101" text-anchor="middle" font-size="13" font-weight="bold">q2</text>
  <path d="M 338 76 C 326 38, 378 38, 366 76" fill="none" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="352" y="22" text-anchor="middle" font-size="11">0 → 0, L</text>
  <text x="352" y="36" text-anchor="middle" font-size="11">1 → 1, L</text>
  <line x1="374" y1="96" x2="468" y2="96" class="arrow" marker-end="url(#arr-q14)"/>
  <text x="421" y="86" text-anchor="middle" font-size="11">⊔ → ⊔, S</text>
  <circle cx="492" cy="96" r="22" class="node hl"/><circle cx="492" cy="96" r="17" fill="none" stroke="currentColor" stroke-width="1.3"/>
  <text x="492" y="101" text-anchor="middle" font-size="13" font-weight="bold">h</text>
  <text x="280" y="142" text-anchor="middle" font-size="11" class="atxt">边标签含义：读 → 写, 移动方向（⊔：空格，L：左移，R：右移，S：停原地，h：停机）</text>
</svg></div>

#### 看懂这道图：图灵机由什么组成、怎么运行？

<div class="dia"><svg viewBox="0 0 560 148" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-tm-arch" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="28" y="20" width="46" height="38" class="cell"/><text x="51" y="44" text-anchor="middle" font-size="15" font-weight="bold">▷</text>
  <rect x="74" y="20" width="46" height="38" class="cell"/><text x="97" y="44" text-anchor="middle" font-size="14">⊔</text>
  <rect x="120" y="20" width="46" height="38" class="cell hl"/><text x="143" y="44" text-anchor="middle" font-size="14" font-weight="bold">0</text>
  <rect x="166" y="20" width="46" height="38" class="cell"/><text x="189" y="44" text-anchor="middle" font-size="14">1</text>
  <rect x="212" y="20" width="46" height="38" class="cell"/><text x="235" y="44" text-anchor="middle" font-size="14">0</text>
  <rect x="258" y="20" width="46" height="38" class="cell"/><text x="281" y="44" text-anchor="middle" font-size="14">1</text>
  <text x="322" y="44" font-size="14" class="atxt">⊔ ……（向右无限空格）</text>
  <text x="51" y="13" text-anchor="middle" font-size="10" class="atxt">左端标记</text>
  <line x1="143" y1="86" x2="143" y2="62" class="arrow" marker-end="url(#arr-tm-arch)"/>
  <rect x="76" y="88" width="134" height="44" rx="8" class="node"/>
  <text x="143" y="108" text-anchor="middle" font-size="12" font-weight="bold">读写头 + 控制器</text>
  <text x="143" y="124" text-anchor="middle" font-size="11">当前状态 q0</text>
  <rect x="230" y="84" width="320" height="50" rx="8" class="box"/>
  <text x="242" y="104" font-size="11" font-weight="bold">每步只做一次查表：</text>
  <text x="242" y="122" font-size="10.5">(状态 q, 读 a) → (新状态 p, 改写或左/右移)</text>
</svg></div>

图灵机由三部分组成：**纸带**、**读写头**和**状态转移规则**。

- **纸带**由一排格子组成，每格放一个符号。本题在输入 `0w` 的两边都留有空格 $\sqcup$。
- **读写头**：每次指向纸带上的某一个格子。它可以读取当前格字符、改写当前格字符，或者向左/向右移动一格。
- **状态转移规则**：根据“当前状态”和“当前格字符”，唯一确定下一状态和读写头动作（即上面的状态图）。

#### 样例演示与一般性证明

<Walkthrough title="纸带 + 转移规则图联动演示（以 x = 5 即 ⊔ 0 1 0 1 ⊔ 为例）" :steps="[
  '（初始格局，状态 q0）：读写头停在最左 0 上。查下方状态图：q0 读 0 走自环 0→0, R，读 1 走自环 1→1, R（都不改字、只右移）。',
  '（q0 扫到右侧 ⊔）：连续右移 4 格越过 0101 后，读写头落到右侧空格 ⊔。此时触发边 ⊔→⊔, L：不改字、左移一格，进入状态 q1。',
  '（进入 q1，指着最低位 1）：现在状态为 q1，读写头停在最右端的 1 上。查下方状态图：q1 读 1 走自环 1→0, L。',
  '（执行 1→0, L，仍在 q1）：最低位 1 已改写成 0（纸带变为 0100），读写头左移一格指着倒数第二位 0，状态保持 q1。查图：q1 读 0 走边 0→1, L。',
  '（执行 0→1, L，切到 q2）：倒数第二位 0 已改写成 1（纸带变为 0110），读写头左移一格指着第二位 1，状态切到 q2。查图：q2 读 1 或 0 均不改字左移。',
  '（q2 回到左侧 ⊔ 并停机）：在 q2 连续左移越过 1 和 0，到达左侧空格 ⊔，触发边 ⊔→⊔, S：停在原地并进入停机态 h。样例 x = 5 得到 0110 = 6（符合 x + 1，已排除 A/B/D；一般性证明见下方）。'
]">
<div class="dia"><svg viewBox="0 0 560 244" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-tm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <g data-show="1-">
    <text x="16" y="34" font-size="11.5" font-weight="bold">纸带</text>
    <rect x="52" y="12" width="42" height="32" class="cell"/><text x="73" y="33" text-anchor="middle" font-size="13">⊔</text>
    <rect x="94" y="12" width="42" height="32" class="cell"/><text x="115" y="33" text-anchor="middle" font-size="13">0</text>
    <rect x="136" y="12" width="42" height="32" class="cell"/><text x="157" y="33" text-anchor="middle" font-size="13">1</text>
    <rect x="178" y="12" width="42" height="32" class="cell"/><text x="199" y="33" text-anchor="middle" font-size="13" data-show="1-4">0</text><text x="199" y="33" text-anchor="middle" font-size="13" font-weight="bold" data-show="5-">1</text>
    <rect x="220" y="12" width="42" height="32" class="cell"/><text x="241" y="33" text-anchor="middle" font-size="13" data-show="1-3">1</text><text x="241" y="33" text-anchor="middle" font-size="13" font-weight="bold" data-show="4-">0</text>
    <rect x="262" y="12" width="42" height="32" class="cell"/><text x="283" y="33" text-anchor="middle" font-size="13">⊔</text>
    <text x="322" y="25" font-size="11.5" class="atxt">样例输入 0101 (x = 5)</text>
    <text x="322" y="42" font-size="11.5" class="atxt">停机结果 0110 (= 6)</text>
  </g>
  <g data-show="1"><line x1="115" y1="68" x2="115" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="115" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q0)</text></g>
  <g data-show="2"><line x1="283" y1="68" x2="283" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="283" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q0 撞 ⊔)</text></g>
  <g data-show="3"><line x1="241" y1="68" x2="241" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="241" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q1 读 1)</text></g>
  <g data-show="4"><line x1="199" y1="68" x2="199" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="199" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q1 读 0)</text></g>
  <g data-show="5"><line x1="157" y1="68" x2="157" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="157" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (q2)</text></g>
  <g data-show="6"><line x1="73" y1="68" x2="73" y2="48" class="arrow" marker-end="url(#arr-tm)"/><text x="73" y="80" text-anchor="middle" font-size="10.5" font-weight="bold">读写头 (h 停机)</text></g>
  <line x1="16" y1="92" x2="544" y2="92" stroke="currentColor" stroke-opacity="0.18"/>
  <g data-show="1-">
    <text x="16" y="112" font-size="11" class="atxt">完整转移规则图（当前激活状态金色高亮）：</text>
    <line x1="20" y1="190" x2="52" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <line x1="100" y1="190" x2="196" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="148" y="180" text-anchor="middle" font-size="10.5">⊔ → ⊔, L</text>
    <line x1="244" y1="190" x2="340" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="292" y="180" text-anchor="middle" font-size="10.5">0 → 1, L</text>
    <line x1="388" y1="190" x2="474" y2="190" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="431" y="180" text-anchor="middle" font-size="10.5">⊔ → ⊔, S</text>
    <circle cx="78" cy="190" r="22" class="node" data-hl="1-2"/><text x="78" y="195" text-anchor="middle" font-size="13" font-weight="bold">q0</text>
    <path d="M 65 170 C 53 136, 103 136, 91 170" fill="none" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="78" y="138" text-anchor="middle" font-size="10">0→0,R / 1→1,R</text>
    <circle cx="222" cy="190" r="22" class="node" data-hl="3-4"/><text x="222" y="195" text-anchor="middle" font-size="13" font-weight="bold">q1</text>
    <path d="M 209 170 C 197 136, 247 136, 235 170" fill="none" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="222" y="138" text-anchor="middle" font-size="10">1→0, L</text>
    <circle cx="366" cy="190" r="22" class="node" data-hl="5"/><text x="366" y="195" text-anchor="middle" font-size="13" font-weight="bold">q2</text>
    <path d="M 353 170 C 341 136, 391 136, 379 170" fill="none" class="arrow" marker-end="url(#arr-tm)"/>
    <text x="366" y="138" text-anchor="middle" font-size="10">0→0,L / 1→1,L</text>
    <circle cx="502" cy="190" r="22" class="node" data-hl="6"/><circle cx="502" cy="190" r="17" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="502" y="195" text-anchor="middle" font-size="13" font-weight="bold">h</text>
  </g>
  <text x="280" y="232" text-anchor="middle" font-size="10.5" class="atxt">边标签：读 → 写, 移动方向（⊔ 空格，L 左移，R 右移，S 原地，h 停机）</text>
</svg></div>
</Walkthrough>

**为什么对任意正整数 $x$ 都一定是 $x + 1$？（一般性证明）**

上面的 $x = 5$ 演示能帮你在选择题中迅速排除 A（$4$）、B（$10$）、D（$11$）；要确认对**任意正整数 $x$** 都成立，看清二进制加 1 的通用规则与本机三个状态的一一对应即可：

- **二进制加 1 的通用规则**：从最低位向左扫描，将末尾连续的一串 `1`（可能 0 个或多个）全部改写成 `0`，遇到**第一个 `0`** 时将其改写成 `1`，更高位全部不变。
- **$q_0$ 定位最低位**：无论 $w$ 多长、各位是什么，遇 `0/1` 均不改字右移，遇右侧 `⊔` 退回一格，必然精准停在最低位。
- **$q_1$ 执行通用进位**：末尾若有连续 $k$ 个 `1`（$k \ge 0$），沿自环 `1 → 0, L` 全部翻为 `0` 并左移；随后遇到第一个 `0`（因为最左预留了前导 `0`，即使 $w$ 全是 `1` 也必能遇到该 `0`），沿边 `0 → 1, L` 翻为 `1` 并退出进位进入 $q_2$。
- **$q_2$ 保持高位不变**：不改写剩余任何高位数字，一路左移到左侧 `⊔` 停机。

因此对任意正整数 $x$，停机时纸带表示的数值严格等于 $x + 1$，答案选 **C**。

#### 边界例子：输入全是 `1` 时，进位写在哪里？

取 $x=3$，二进制是 `11`。加一得到 `100`，需要多一位。按题意在左边预留一格 `0`，从 `011` 开始追踪。
- 在 `q1` 状态向左进位时，两位 `1` 沿自环 `1 → 0, L` 依次变成 `0`，读写头继续向左移一格。
- 因为输入前面预留了 `0`（输入为 `011`），读写头正好读到这个 `0`，触发边 `0 → 1, L` 将它改成 `1`，纸带变为 `100`（十进制 $4$），随后进入 `q2` 正常停机。
- 如果没有这个前导 `0`，读写头在 `q1` 越过最高位后会直接读到左侧空格 `⊔`，而图中 `q1` 对 `⊔` 没有出边，机器无法完成进位。

### 从读图到教材的五元组

上题按边上的标记执行，一步可以同时改写和移动。教材把这两个动作拆开，还在纸带最左边放一个不能覆盖的标记 $\triangleright$。下表用上题的状态名说明各个分量，表后再把一条边拆成教材的写法。

教材把确定性图灵机写成 $M = (K, \Sigma, \delta, s, H)$。

| 符号 | 含义 | 对照上面的二进制加一机 |
| :--- | :--- | :--- |
| $K$ | 有限状态集合 | $\{q_0, q_1, q_2, h\}$ |
| $\Sigma$ | 纸带符号集合 | 包含输入符号 `0, 1`，以及**左端标记 $\triangleright$** 和**空格 $\sqcup$** |
| $s$ | 起始状态（$s \in K$） | $q_0$ |
| $H$ | 停机状态集合（$H \subseteq K$） | 本题只有 $h$，停下后看纸带上的数 |
| $\delta$ | 状态转移函数 | 给定非停机状态和当前符号，确定下一状态和一个动作 |

$$
\delta:(K-H)\times\Sigma\longrightarrow K\times
\big((\Sigma-\{\triangleright\})\cup\{\leftarrow,\rightarrow\}\big).
$$

左边的输入是一对值，例如 $(q_1,1)$。右边也有两个位置。第一项写下一状态，第二项只能选**写一个符号且不动**或**移动一格且不改字**。每个非停机状态对每种带符号都要有定义。左端标记不能写，在其上只能右移，即 $\delta(q,\triangleright)=(p,\rightarrow)$，下一状态 $p$ 由机器指定。

**$H$ 和接受态有什么关系？** 需要判断属于或不属于时，常设 $H=\{y,n\}$。进入 $y$ 停机接受，进入 $n$ 停机拒绝（接受必停机，停机不一定接受）。加一机只需要交付结果，取 $H=\{h\}$，此处 $h$ 表示计算完成。组合机还会把子机的停机当成下一段的入口。

**两种状态图写法对照（以例题中 `q1` 的 `1 → 0, L` 为例）**：

<div class="dia"><svg viewBox="0 0 560 132" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-not" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="236" height="116" rx="8" class="box"/>
  <text x="126" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">合并写法（小测/常见图 · 1 步）</text>
  <circle cx="126" cy="89" r="19" class="node"/><text x="126" y="94" text-anchor="middle" font-size="12.5" font-weight="bold">q1</text>
  <path d="M 115 71 C 103 44, 149 44, 137 71" fill="none" class="arrow" marker-end="url(#arr-not)"/>
  <text x="126" y="45" text-anchor="middle" font-size="11">1 → 0, L</text>
  <text x="126" y="118" text-anchor="middle" font-size="10" class="atxt">同一步内改写为 0 并左移一格</text>
  <text x="262" y="72" text-anchor="middle" font-size="16" font-weight="bold">≡</text>
  <rect x="280" y="8" width="272" height="116" rx="8" class="box"/>
  <text x="416" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">教材基础定义（写与移拆开 · 2 步）</text>
  <circle cx="336" cy="76" r="20" class="node"/><text x="336" y="81" text-anchor="middle" font-size="12.5" font-weight="bold">q1</text>
  <circle cx="496" cy="76" r="20" class="node hl"/><text x="496" y="81" text-anchor="middle" font-size="12.5" font-weight="bold">q1'</text>
  <path d="M 355 68 Q 416 42, 476 68" fill="none" class="arrow" marker-end="url(#arr-not)"/>
  <text x="416" y="50" text-anchor="middle" font-size="10.5">① δ(q1, 1) = (q1', 0)</text>
  <path d="M 476 84 Q 416 110, 355 84" fill="none" class="arrow" marker-end="url(#arr-not)"/>
  <text x="416" y="110" text-anchor="middle" font-size="10.5">② δ(q1', 0) = (q1, ←)</text>
</svg></div>

- **为什么第 ② 步括号里写 `0`（多读一次改后的格子）**：第 ① 步只把当前格从 `1` 改成 `0`、读写头原地不动并切入过渡状态 `q1'`；因此第 ② 步开始时，读写头脚下读到的正是刚写完的 `0`。因函数签名 $\delta(q, a)$ 必须填入当前格字符，所以第 ② 步写作 $\delta(q_1', 0) = (q_1, \leftarrow)$，再执行左移并回到 `q1`。
- **有状态变化与不改字的情形**：若原边跳向新状态（如 `q1` 经 `0 → 1, L` 到 `q2`），同样插过渡态 `q12` 拆为 $\delta(q_1, 0)=(q_{12}, 1)$ 与 $\delta(q_{12}, 1)=(q_2, \leftarrow)$；若原边不改字（如 `0 → 0, R`），则无需拆步，直接 1 步写成 $\delta(q_0, 0)=(q_0, \rightarrow)$。

#### 如何记录某一步的配置

- **配置（Configuration）**：用一行记号同时记录“当前状态、纸带内容、读写头位置”。
  - 下划线写法：$(q_0, \triangleright\sqcup\underline{0}101)$，下划线标出读写头当前所在格。
  - 逗号写法：$(q_0, \triangleright\sqcup 0, 101)$，逗号前最后一个字符是读写头当前所在格。
- **标准初始配置**：$(s, \triangleright\underline{\sqcup}w)$。含义为初始处于状态 $s$，纸带从左端标记 $\triangleright$ 起空一格 $\sqcup$ 再放输入 $w$，读写头初始停在该空格 $\sqcup$ 上（若题干另行指定起始位置，按题干执行）。

### 比较三种机器能记住什么

考虑一串连续的 `a`，后面跟着同样多的 `b`。读完 `a` 以后，机器靠什么记住数量？下图按有限状态、栈和纸带分别展示。

<div class="dia"><svg viewBox="0 0 760 242" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-cmp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="12" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="121" y="35" text-anchor="middle" font-size="13" font-weight="bold">有限自动机（DFA / NFA）</text>
  <rect x="49" y="50" width="36" height="28" class="cell"/><text x="67" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="85" y="50" width="36" height="28" class="cell hl"/><text x="103" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="121" y="50" width="36" height="28" class="cell"/><text x="139" y="69" text-anchor="middle" font-size="12">b</text>
  <rect x="157" y="50" width="36" height="28" class="cell"/><text x="175" y="69" text-anchor="middle" font-size="12">a</text>
  <line x1="80" y1="90" x2="162" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="121" y="106" text-anchor="middle" font-size="10.5" class="atxt">单向只读（不能回头/改写）</text>
  <line x1="24" y1="118" x2="218" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="24" y="139" font-size="11">• 存储：仅有限状态，无外存</text>
  <text x="24" y="162" font-size="11">• 停机：读完必停，不死循环</text>
  <text x="24" y="185" font-size="11">• 确定性：DFA = NFA（等价）</text>
  <text x="24" y="208" font-size="11" font-weight="bold">• 边界：✓ 模3余数  ✗ aⁿbⁿ</text>
  <line x1="234" y1="120" x2="266" y2="120" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="250" y="109" text-anchor="middle" font-size="10.5" font-weight="bold">+1 栈</text>
  <rect x="271" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="380" y="35" text-anchor="middle" font-size="13" font-weight="bold">下推自动机（DPDA / NPDA）</text>
  <rect x="284" y="52" width="32" height="26" class="cell"/><text x="300" y="70" text-anchor="middle" font-size="12">a</text>
  <rect x="316" y="52" width="32" height="26" class="cell hl"/><text x="332" y="70" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="348" y="52" width="32" height="26" class="cell"/><text x="364" y="70" text-anchor="middle" font-size="12">b</text>
  <line x1="298" y1="90" x2="366" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="332" y="106" text-anchor="middle" font-size="10.5" class="atxt">输入单向只读</text>
  <path d="M 412 56 L 412 104 L 468 104 L 468 56" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <rect x="418" y="64" width="44" height="17" class="cell hl"/><text x="440" y="77" text-anchor="middle" font-size="10.5">栈顶 a</text>
  <rect x="418" y="83" width="44" height="17" class="cell"/><text x="440" y="96" text-anchor="middle" font-size="10.5">栈底 a</text>
  <text x="440" y="50" text-anchor="middle" font-size="9.5" class="atxt">只看栈顶</text>
  <line x1="283" y1="118" x2="477" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="283" y="139" font-size="11">• 存储：状态 + 1 个无限栈</text>
  <text x="283" y="162" font-size="11">• 接受：读完 + 终态 + 栈空</text>
  <text x="283" y="185" font-size="11" font-weight="bold">• 确定性：DPDA ⊊ NPDA</text>
  <text x="283" y="208" font-size="11" font-weight="bold">• 边界：✓ aⁿbⁿ, wwᴿ  ✗ aⁿbⁿcⁿ</text>
  <line x1="493" y1="120" x2="525" y2="120" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="509" y="109" text-anchor="middle" font-size="10.5" font-weight="bold">改写</text>
  <text x="509" y="136" text-anchor="middle" font-size="10.5" font-weight="bold">回头</text>
  <rect x="530" y="12" width="218" height="218" rx="10" class="node hl"/>
  <text x="639" y="35" text-anchor="middle" font-size="13" font-weight="bold">图灵机（DTM / NTM）</text>
  <rect x="549" y="50" width="36" height="28" class="cell"/><text x="567" y="69" text-anchor="middle" font-size="12">▷</text>
  <rect x="585" y="50" width="36" height="28" class="cell"/><text x="603" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="621" y="50" width="36" height="28" class="cell hl"/><text x="639" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="657" y="50" width="36" height="28" class="cell"/><text x="675" y="69" text-anchor="middle" font-size="12">c</text>
  <rect x="693" y="50" width="36" height="28" class="cell"/><text x="711" y="69" text-anchor="middle" font-size="12">⊔</text>
  <line x1="628" y1="90" x2="588" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <line x1="650" y1="90" x2="690" y2="90" class="arrow" marker-end="url(#arr-cmp)"/>
  <text x="639" y="106" text-anchor="middle" font-size="10.5" class="atxt">可读可改写、可左右反复走</text>
  <line x1="542" y1="118" x2="736" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="542" y="139" font-size="11">• 存储：无限长可读写纸带</text>
  <text x="542" y="162" font-size="11" font-weight="bold">• 停机：可能重复同一配置</text>
  <text x="542" y="185" font-size="11">• 读写头：能重读改写后的符号</text>
  <text x="542" y="208" font-size="11" font-weight="bold">• 例子：逐轮核对 aⁿbⁿcⁿ</text>
</svg></div>

- **有限自动机（DFA）** 只有有限个状态。总有两个不同长度的 `a` 串停在同一状态。给它们接上同一段 `b`，机器给出相同答案，但只有一个串能恰好配对。
- **下推自动机（PDA）** 每读一个 `a` 就压入一个标记，每读一个 `b` 就弹出一个。读完时恰好清空，说明两段等长。若还要核对第三段 `c`，这种做法已经用光了标记。三段等长超出单栈的能力，证明用到[上下文无关语言的泵引理](./cfl#cfl-泵引理-pumping-theorem-for-cfl)。
- **图灵机**能回到纸带上已经读过的地方。检查三段的顺序后，每轮各划掉一个 `a`、`b`、`c`。只要每轮都减少未划掉的字符，就能保证这套算法结束。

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
  <circle cx="60" cy="88" r="18" class="node"/><text x="60" y="92" text-anchor="middle" font-size="12" font-weight="bold">q0</text>
  <line x1="78" y1="88" x2="122" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="100" y="62" text-anchor="middle" font-size="10">任意 → 1, S</text>
  <circle cx="142" cy="88" r="18" class="node"/><text x="142" y="92" text-anchor="middle" font-size="12" font-weight="bold">q1</text>
  <line x1="160" y1="88" x2="206" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="183" y="62" text-anchor="middle" font-size="10">0 → 0, S</text>
  <circle cx="228" cy="88" r="18" class="node hl"/><circle cx="228" cy="88" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="228" y="92" text-anchor="middle" font-size="12" font-weight="bold">h</text>
  <text x="140" y="132" text-anchor="middle" font-size="10.5" class="atxt">到 q1 时读到 1，去 h 却要读到 0</text>
  <rect x="288" y="8" width="264" height="139" rx="8" class="box"/>
  <text x="420" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">D 的反例：输入 0 会一直走自环</text>
  <line x1="308" y1="92" x2="336" y2="92" class="arrow" marker-end="url(#arr-q13)"/>
  <circle cx="358" cy="92" r="18" class="node"/><text x="358" y="96" text-anchor="middle" font-size="12" font-weight="bold">q0</text>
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

## 1.2 基本组合机与 Copy / Shift（朋辈 1.2） {#basic-machines}

### 基础子机是什么、具体怎么实现？

**基础子机（Basic Turing Machine）** 是只执行**一个动作**（把当前格改成某个字符、左移一格、或右移一格）就立刻停机的 **2 状态普通图灵机**。在图灵机模型里，把状态集合与每个纸带字符对应的转移规则写全，就是这台机器的完整实现。

下图以字母表 $\Sigma=\{\triangleright, 0, 1, \sqcup\}$ 分别画出**写入机 $M_1$**（把当前格改成 `1` 后停机）和**左移机 $L$**（向左移一格不改字后停机）的 2 状态完整状态图：

<div class="dia"><svg viewBox="0 0 600 156" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-basic" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="284" height="140" rx="8" class="box"/>
  <text x="150" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">写入机 M1（写 1 不动后停机）</text>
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
  <text x="450" y="135" text-anchor="middle" font-size="10" class="atxt">右移机 R 与擦除机 M⊔ 结构相同，只换动作</text>
</svg></div>

按同一字母表 $\Sigma=\{\triangleright, 0, 1, \sqcup\}$ 展开，**写入机 $M_1$** 与 **左移机 $L$** 的完整转移表如下（每台只有 $K=\{s, h\},\ H=\{h\}$ 两个状态）：

| 子机 | 读 `0` | 读 `1` | 读 `⊔` | 读 `▷`（边界规则） |
| :--- | :--- | :--- | :--- | :--- |
| 写入机 $M_1$ | $(h,\ 1)$（写 `1` 不动） | $(h,\ 1)$（写 `1` 不动） | $(h,\ 1)$（写 `1` 不动） | $(s,\ \rightarrow)$（右移留 $s$） |
| 左移机 $L$ | $(h,\ \leftarrow)$（左移不改字） | $(h,\ \leftarrow)$（左移不改字） | $(h,\ \leftarrow)$（左移不改字） | $(s,\ \rightarrow)$（右移留 $s$） |

右移机 $R$ 和擦除机 $M_\sqcup$ 实现完全相同，只需把前三列的动作分别换成 $\rightarrow$ 和写 $\sqcup$。

把上面四类具体表统一成一般形式化定义：令 $B=\Sigma-\{\triangleright\}$ 为可写符号集（含空格 $\sqcup$）。对任意固定动作 $d\in B\cup\{\leftarrow,\rightarrow\}$，基础子机写作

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

- **关于左端标记 $\triangleright$**：$\delta_d(s,\triangleright)=(s,\rightarrow)$ 保证不覆盖左端标记；若希望 $R$ 在 $\triangleright$ 上也只走一格即停，也可写成 $\delta_R(s,\triangleright)=(h,\rightarrow)$。下文每个子机均从可写格出发。

### 怎样把基础子机拼成组合机（Combined Machine）？

如果每次写复杂图灵机都要逐个状态、逐条转移边去画，图会很快变得难以阅读。**组合机（Combined Machine）** 就是把已经造好的小图灵机当成方框模块，用箭头连成流程图：执行到哪个方框，就运行那台子机直到它停机；停机时保留当前的纸带内容和读写头位置，再沿箭头进入下一台子机。

组合机只有 **3 种拼法**，下图横向对比这三种结构：

<div class="dia"><svg viewBox="0 0 640 166" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-comb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="200" height="150" rx="8" class="box"/>
  <text x="108" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">① 顺序串联（如 R M1）</text>
  <line x1="18" y1="86" x2="38" y2="86" class="arrow" marker-end="url(#arr-comb)"/>
  <rect x="40" y="68" width="44" height="36" rx="7" class="node"/><text x="62" y="91" text-anchor="middle" font-size="12.5" font-weight="bold">R</text>
  <line x1="84" y1="86" x2="126" y2="86" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="105" y="77" text-anchor="middle" font-size="9.5" class="atxt">无条件</text>
  <rect x="128" y="68" width="48" height="36" rx="7" class="node hl"/><text x="152" y="91" text-anchor="middle" font-size="12.5" font-weight="bold">M1</text>
  <text x="108" y="130" text-anchor="middle" font-size="10" class="atxt">先跑完 R，保留纸带与头位</text>
  <text x="108" y="145" text-anchor="middle" font-size="10" class="atxt">再紧接着运行 M1</text>
  <rect x="220" y="8" width="200" height="150" rx="8" class="box"/>
  <text x="320" y="28" text-anchor="middle" font-size="11.5" font-weight="bold">② 按当前字符分支</text>
  <line x1="228" y1="86" x2="244" y2="86" class="arrow" marker-end="url(#arr-comb)"/>
  <rect x="246" y="68" width="46" height="36" rx="7" class="node"/><text x="269" y="91" text-anchor="middle" font-size="12" font-weight="bold">M1</text>
  <path d="M 292 78 L 348 58" fill="none" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="316" y="59" text-anchor="middle" font-size="11" font-weight="bold">0</text>
  <rect x="350" y="42" width="52" height="30" rx="7" class="node hl"/><text x="376" y="62" text-anchor="middle" font-size="12" font-weight="bold">M2</text>
  <path d="M 292 94 L 348 110" fill="none" class="arrow" marker-end="url(#arr-comb)"/>
  <text x="316" y="114" text-anchor="middle" font-size="11" font-weight="bold">1</text>
  <rect x="350" y="94" width="52" height="30" rx="7" class="node"/><text x="376" y="114" text-anchor="middle" font-size="12" font-weight="bold">M3</text>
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
  <text x="532" y="145" text-anchor="middle" font-size="10" class="atxt">遇 ⊔ 退出停机（即下文 R⊔）</text>
</svg></div>

1. **顺序串联 $M_1 M_2$**（无标签箭头，简写直接并排）：先完整跑完 $M_1$，从 $M_1$ 停机时的纸带与头位直接开始跑 $M_2$。连续写 $k$ 次同一子机可简写为上标（如 $R^2$ 表示 $RR$）。
   - **例 1（$R\,M_1$）**：从 $\sqcup\underline{a}b\sqcup$ 出发，先执行 $R$ 到 $\sqcup a\underline{b}\sqcup$，再执行 $M_1$ 把当前格改写成 `1`，停在 $\sqcup a\underline{1}\sqcup$。
   - **例 2（$R\,c\,L$）**：从 $\sqcup\underline{a}b\sqcup$ 出发，先右移得 $\sqcup a\underline{b}\sqcup$，再把当前格改写成 `c` 得 $\sqcup a\underline{c}\sqcup$，最后左移回原位，停在 $\sqcup\underline{a}c\sqcup$。
2. **按当前格字符分支**（带字符标签的箭头）：$M_1$ 停机后，检查读写头此刻所在格的字符。如果是 `0` 就沿标 `0` 的箭头进 $M_2$，如果是 `1` 就沿标 `1` 的箭头进 $M_3$；多个符号走同一分支可用条件简写（如 `a ≠ ⊔` 表示所有非空字符）。**选路动作本身不改写字符，也不移动读写头。**
3. **循环**（带标签的箭头指回前面的方框）：在分支的基础上把箭头连回先前的模块，只要满足条件就重复执行同一段子机，直到遇到退出条件沿另一条箭头离开（或没有出边即停机）。

#### 为什么这种组合图合法？——把组合机展开还原为普通图灵机

组合机并不是比标准图灵机更强的新机器，只是**模块化简写**：任意组合机图都可以按固定规则机械展开成一台标准图灵机。下图展示把上面 ① 中的 $R\,M_1$ 展开为一台 3 状态普通图灵机的结果：

<div class="dia"><svg viewBox="0 0 560 144" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-exp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="10" y="8" width="540" height="128" rx="8" class="box"/>
  <text x="280" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">顺序组合机 R M1 展开为 3 状态普通图灵机</text>
  <line x1="34" y1="88" x2="67" y2="88" class="arrow" marker-end="url(#arr-exp)"/>
  <circle cx="88" cy="88" r="19" class="node"/><text x="88" y="93" text-anchor="middle" font-size="12" font-weight="bold">s1</text>
  <path d="M 76 71 C 64 49, 112 49, 100 71" fill="none" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="88" y="45" text-anchor="middle" font-size="9.5">▷ → ▷, R</text>
  <line x1="107" y1="88" x2="257" y2="88" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="182" y="78" text-anchor="middle" font-size="10">0, 1, ⊔ → 不改, R</text>
  <circle cx="278" cy="88" r="19" class="node hl"/><text x="278" y="93" text-anchor="middle" font-size="12" font-weight="bold">q</text>
  <path d="M 266 71 C 254 49, 302 49, 290 71" fill="none" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="278" y="45" text-anchor="middle" font-size="9.5">▷ → ▷, R</text>
  <line x1="297" y1="88" x2="447" y2="88" class="arrow" marker-end="url(#arr-exp)"/>
  <text x="372" y="78" text-anchor="middle" font-size="10">0, 1, ⊔ → 1, S</text>
  <circle cx="468" cy="88" r="19" class="node hl"/><circle cx="468" cy="88" r="15" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="468" y="93" text-anchor="middle" font-size="12" font-weight="bold">h2</text>
  <text x="278" y="124" text-anchor="middle" font-size="10" class="atxt">中间态 q = 合并 R 的出口 h1 与 M1 的入口 s2</text>
</svg></div>

展开还原只需要 3 条规则：
1. **状态重命名**：给各子机的状态编不同名字（如 $R$ 用 $\{s_1, h_1\}$，$M_1$ 用 $\{s_2, h_2\}$），避免冲突。
2. **顺序串联 $M_1 M_2$**：取消前一台出口 $h_1$ 的停机身份，把 $h_1$ 与后一台入口 $s_2$ **合并为同一个普通状态 $q$**（如上图）。前一台刚走到原出口，下一步自动按后一台入口规则继续执行。
3. **条件分支与循环**：同样取消 $h_1$ 的停机身份，让 $h_1$ 按当前格字符直接借用目标子机入口的第一步规则——例如 `0` 去 $M_2$、`1` 去 $M_3$，就令 $\delta(h_1, 0)=\delta_{M_2}(s_2, 0)$、$\delta(h_1, 1)=\delta_{M_3}(s_3, 1)$；循环时目标子机就是前面的 $M_1$ 自己。这样选路本身既不消耗字符，也不额外移动读写头。

### 扫描机（$R_\sqcup, L_\sqcup, R_{\overline{\sqcup}}, L_{\overline{\sqcup}}$）是什么、怎么实现？

**扫描机（Scanning / Searching Machine）** 是由基础移动扩展出的复合子机：它从当前格出发，持续向左或向右移动，直到读写头落到指定的目标字符上才停机。四个常用记号的符号拆解与功能如下：

- **$R_\sqcup$（向右找空格机）**：`R` 表示向右移，下标 $\sqcup$ 表示目标是空格。功能为**先向右移一格，再继续向右移，直到停在右侧第一个空格 $\sqcup$ 上**。
- **$L_\sqcup$（向左找空格机）**：`L` 表示向左移，下标 $\sqcup$ 表示目标是空格。功能为**先向左移一格，再继续向左移，直到停在左侧第一个空格 $\sqcup$ 上**。
- **$R_{\overline{\sqcup}}$（向右找非空格机）**：`R` 向右移，下标 $\overline{\sqcup}$（空格上加横线表示“非空格”）。功能为**先向右移一格，再继续向右移，直到停在右侧第一个非空字符上**。
- **$L_{\overline{\sqcup}}$（向左找非空格机）**：`L` 向左移，下标 $\overline{\sqcup}$ 表示非空格。功能为**先向左移一格，再继续向左移，直到停在左侧第一个非空字符上**。

以上一节图 ③ 为例，$R_\sqcup$ 的定义是：先执行一次 $R$（右移一格），再检查当前格；非空就循环继续 $R$，读到 $\sqcup$ 停机。读写头常停在分隔空格上（如 $\underline{\sqcup}ab\sqcup$），这样约定可直接离开当前空格、停在右侧下一个空格，连续写 $R_\sqcup^2$ 也能顺次跨过两个空格。

把图 ③ 按上一节规则展开，即得 **$R_\sqcup$ 的 3 状态普通图灵机实现**（$K=\{s,q,h\}$，初态 $s$ 对应先走一格，状态 $q$ 负责检查当前格，停机态 $H=\{h\}$）：

| 当前状态 | 读 $\triangleright$ | 读 $\sqcup$ | 读任意非空字符 $c\in B-\{\sqcup\}$ |
| :--- | :--- | :--- | :--- |
| $s$（强制先走一格） | $(q,\rightarrow)$ | $(q,\rightarrow)$ | $(q,\rightarrow)$ |
| $q$（检查是否为空格） | $(q,\rightarrow)$ | $(h,\sqcup)$（写回空格并停机） | $(q,\rightarrow)$（继续右移） |

试跑 $\underline{\sqcup}ab\sqcup$：在 $s$ 读 $\sqcup$ 强制右移到 `a` 进入 $q$；在 $q$ 越过 `a` 和 `b` 落到右侧空格 $\sqcup$，写回 $\sqcup$ 并进入停机态 $h$（**共右移 3 格，执行 4 次转移**；最后一次写回 $\sqcup$ 是为了停在原地不越界）。

- 其余三台扫描机只需把 $s$ 与 $q$ 的移动方向换成 $\leftarrow$，或把停机条件换成读非空字符 $c$ 写回 $c$ 停机；调用前须确认目标方向确实存在目标字符（例如右侧全空时调用 $R_{\overline{\sqcup}}$ 会一直右移不停机）。
- **上标表示重复次数**：$R^2$ 表示连续调用 2 次 $R$（右移两格）；$R_\sqcup^2$ 表示连续调用 2 次 $R_\sqcup$（向右跨过两个空格）。在 $\underline{\sqcup}ab\sqcup c\sqcup$ 上，$R^2$ 停在 `b`，$R_\sqcup^2$ 停在 `c` 右侧的空格。

### 复制机 C（Copy Machine）：把纸带上的串原样复制一份 {#copy-shift}

**复制机（Copy Machine，记作 $C$）做什么？** 给定纸带上一段不含空格和左端标记的字符串 $w$（例如 `ab`），在它右侧隔一个空格原样写出第二份完全相同的 $w$（变成 `ab ⊔ ab`）。约定初始读写头停在原串右侧第一个空格上、右边为无限空格，也就是把 $\sqcup w\underline{\sqcup}$ 变成 $\sqcup w\sqcup w\underline{\sqcup}$。

**为什么不能一口气搬完？** 图灵机只有有限个状态，背不下任意长度的整段 $w$，只能每次记住 1 个字符搬到右边。为了搬完后能准确找回原串的当前位置，每轮先把刚读到的字符临时擦成空格 $\sqcup$ 作记号，写完副本后再退回这个临时空位把原字符写回来。

先看课本与考卷使用的**组合机记号图**（图中 $a$ 代表任意非空字符，分支 $a\ne\sqcup$ 表示对每个可写非空符号各引出一条同名子路）：

<div class="dia"><svg viewBox="0 0 560 128" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-copy" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="16" y1="68" x2="46" y2="68" class="arrow" marker-end="url(#arr-copy)"/>
  <rect x="48" y="50" width="46" height="36" rx="7" class="node"/><text x="71" y="73" text-anchor="middle" font-size="13" font-weight="bold">L⊔</text>
  <line x1="94" y1="68" x2="128" y2="68" class="arrow" marker-end="url(#arr-copy)"/>
  <rect x="130" y="50" width="42" height="36" rx="7" class="node hl"/><text x="151" y="73" text-anchor="middle" font-size="13" font-weight="bold">R</text>
  <line x1="172" y1="68" x2="246" y2="68" class="arrow" marker-end="url(#arr-copy)"/>
  <text x="209" y="60" text-anchor="middle" font-size="11">a ≠ ⊔</text>
  <rect x="248" y="50" width="178" height="36" rx="7" class="node"/><text x="337" y="73" text-anchor="middle" font-size="12.5" font-weight="bold">M⊔ R⊔² Ma L⊔² Ma</text>
  <path d="M 426 68 L 452 68 L 452 20 L 151 20 L 151 48" fill="none" class="arrow" marker-end="url(#arr-copy)"/>
  <text x="302" y="14" text-anchor="middle" font-size="10.5" class="atxt">恢复原格后回 R，准备读下一个字符</text>
  <path d="M 151 86 L 151 108 L 246 108" fill="none" class="arrow" marker-end="url(#arr-copy)"/>
  <text x="196" y="102" text-anchor="middle" font-size="11">⊔</text>
  <rect x="248" y="92" width="52" height="30" rx="7" class="node hl"/><text x="274" y="111" text-anchor="middle" font-size="12.5" font-weight="bold">R⊔</text>
  <text x="418" y="111" text-anchor="middle" font-size="10.5" class="atxt">退出分支：移到副本右侧空格停机</text>
</svg></div>

每个非空分支都执行 $M_\sqcup\,R_\sqcup^2\,M_a\,L_\sqcup^2\,M_a$（擦空留记号 $\to$ 越过分隔格和已写副本到末尾 $\to$ 写入副本 `a` $\to$ 退回分隔格再退回暂擦格 $\to$ 恢复原字符 `a`）。用 `ab` 看两轮，表中保留分隔空格和需要用到的尾部空格。

| 操作完成后 | 纸带 | 为什么停在这里 |
| --- | --- | --- |
| $L_\sqcup R$ | $\sqcup\underline{a}b\sqcup\sqcup$ | 对准原串第一个字符 |
| 记住 `a` 并擦空 | $\sqcup\underline{\sqcup}b\sqcup\sqcup$ | 留下回程要找的空位 |
| 第一次 $R_\sqcup$ | $\sqcup\sqcup b\underline{\sqcup}\sqcup$ | 原串与副本的分隔格 |
| 第二次 $R_\sqcup$，写 `a` | $\sqcup\sqcup b\sqcup\underline{a}\sqcup$ | 副本原本为空 |
| $L_\sqcup^2$，写回 `a` | $\sqcup\underline{a}b\sqcup a\sqcup$ | 先遇分隔格，再遇暂擦格 |
| $R$，记住 `b` 并擦空 | $\sqcup a\underline{\sqcup}\sqcup a\sqcup$ | 暂擦格紧邻分隔格 |
| $R_\sqcup^2$，写 `b` | $\sqcup a\sqcup\sqcup a\underline{b}\sqcup$ | 越过分隔格和已复制的 `a` |
| $L_\sqcup^2$，恢复 `b` | $\sqcup a\underline{b}\sqcup ab\sqcup$ | 原串恢复完整 |
| $R$ 读到空格，再做 $R_\sqcup$ | $\sqcup ab\sqcup ab\underline{\sqcup}$ | 停在副本右边 |

**写证明时**，设已处理前 $i$ 个字符。每轮结束，原串完整，分隔格右侧恰有长度 $i$ 的原串前缀，头在刚恢复的字符上。下一轮只在副本末尾追加一个字符并恢复原位，故该性质保持。做完 $\lvert w\rvert$ 轮就遇到分隔格。空串直接走退出分支。若初始头已经在左空格，省掉开头的 $L_\sqcup$。

### 移位机（Shift Machine，$S_\rightarrow$ 与 $S_\leftarrow$）：把整段串左右平移一格

**移位机（Shift Machine）做什么？** 把纸带上一整段不含空格的字符串 $w$ 整体向右或向左挪动一格，常用两台机器：
- **右移机 $S_\rightarrow$**：把整段 $w$ 整体向右挪一格，在串前面腾出一个空格（从 $\sqcup w\underline{\sqcup}$ 变为 $\sqcup\sqcup w\underline{\sqcup}$）。
- **左移机 $S_\leftarrow$**：把整段 $w$ 整体向左挪一格，覆盖掉串前面原有的一个**可写空格**（不能覆盖左端标记 $\triangleright$；从 $\sqcup w\underline{\sqcup}$ 变为 $w\underline{\sqcup}\sqcup$）。

**为什么两台机器必须从相反方向开始搬？** 右移时必须从最右端字符搬起（若先向右搬最左的 `a`，会直接覆盖还没读的 `b`）；左移时必须从最左端字符搬起（若先向左搬最右的 `b`，会直接覆盖还没搬走的 `a`）。下面以 $\sqcup ab\underline{\sqcup}$ 为起点对比两者实现：

| 机器 | 每轮组合动作 | 用 `ab` 验算（从 $\sqcup ab\underline{\sqcup}$ 出发） |
| :--- | :--- | :--- |
| $S_\rightarrow$（右移一格） | 每轮先 $L$。若读到非空字符 $a$，执行 $R\,M_a\,L$ 搬到右邻格再回原位继续；遇左侧空格则执行 $R\,M_\sqcup\,R_\sqcup$ 擦掉旧首格并回到尾空格 | 先搬 `b` 得 $\sqcup a\underline{b}b\sqcup$，再搬 `a` 得 $\sqcup\underline{a}ab\sqcup$；遇左空格后擦旧首格，停在 $\sqcup\sqcup ab\underline{\sqcup}$ |
| $S_\leftarrow$（左移一格） | 先用 $L_\sqcup$ 移到左空格。每轮先 $R$，若读到非空字符 $a$，执行 $M_\sqcup\,L\,M_a\,R$ 擦原格、写左格再回到刚擦空的位置；遇右端空格时用 $L$ 回到新尾空格 | 先搬 `a` 得 $a\underline{\sqcup}b\sqcup$，再搬 `b` 得 $ab\underline{\sqcup}\sqcup$；遇右空格后退回停在 $ab\underline{\sqcup}\sqcup$ |

每轮只改写已经读过的区域，未处理部分始终完整；当 $w=\varepsilon$（空串）时，两台机器都会直接走退出分支，不搬运任何字符。

**组合应用示例**：先对 $\sqcup ab\underline{\sqcup}$ 运行复制机 $C$ 得到 $\sqcup ab\sqcup ab\underline{\sqcup}$，再仅对第二份 `ab` 运行左移机 $S_\leftarrow$ 消掉两份之间的分隔空格，就得到紧挨在一起的 $\sqcup abab\underline{\sqcup}$（即 $ww$）。

### 23–24 期末回忆第 1(f) 题 · 这台机器到底复制了吗？ {#copy-exam}

初始为 $\underline{\sqcup}w\sqcup$。先做 $R$，读到非空 $a$ 就做 $M_\sqcup R_\sqcup M_\sqcup L_\sqcup M_a$，然后回到 $R$。读到空格结束。先独立写出 `ab` 的终态，注意右移扫描的次数和紧随其后的写入符号。

::: details 展开逐格推导与一般证明
1. $\underline{\sqcup}ab\sqcup$ 做 $R$ 后指向 `a`。记住并擦掉它，得到 $\sqcup\underline{\sqcup}b\sqcup$。只找一次右空格，停在 $\sqcup\sqcup b\underline{\sqcup}$。写入空格不改变任何内容。
2. 左找一次空格，回到刚擦掉的位置，恢复 `a`。现在是 $\sqcup\underline{a}b\sqcup$。下一轮同理得到 $\sqcup a\underline{b}\sqcup$。最后一次 $R$ 读到空格，停在 $\sqcup ab\underline{\sqcup}$。
3. 每次回到 $R$ 前纸带都恢复原样，头比上轮右移一格。因此第 $\lvert w\rvert+1$ 次执行 $R$ 时停在右端空格。**纸带内容不变，只有头位改变**。Copy 必须再找一次右空格并把数据字符写到副本区，这里两件事都没有做。
4. **追问：如果仅把中间的 $M_\sqcup$ 改成 $M_a$（即 $M_\sqcup R_\sqcup M_a L_\sqcup M_a$），能变成复制机吗？** 不能。只找一次右空格时，副本紧贴原串末尾写入（无分隔空格）：对 `ab` 先变成 $\sqcup\underline{a}ba\sqcup$，再变成 $\sqcup a\underline{b}ab\sqcup$；下一轮执行 $R$ 不会遇到空格，而是直接踩进刚写出的副本 `a` 继续向后复制，形成 $w \to ww \to www \to \cdots$ **永不停机**（仅空串 $w=\varepsilon$ 停机）。因此复制机必须留出分隔空格并用 $R_\sqcup^2 / L_\sqcup^2$。
:::

### 第二次小测第 19 题 · 怎样从状态图读出倍增？

> The Turing machine below starts in state $q_0$ with the head on the leftmost symbol of input $X^k a$ (surrounded by blanks $\sqcup$). When it halts in state $h$, the tape contains exactly $32$ copies of `a` (and blanks elsewhere). Find the integer $k$.

<div class="dia"><svg viewBox="0 0 415 308" style="max-width:440px" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="tm-q2-19-arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,1.2 L9,5 L0,8.8 z" fill="currentColor"/></marker></defs>
  <line x1="39" y1="112" x2="61.5" y2="112" stroke="currentColor" stroke-width="1.5" marker-end="url(#tm-q2-19-arr)"/>
  <circle cx="80" cy="112" r="17" class="node"/><text x="80" y="116.5" text-anchor="middle" font-size="13">q0</text>
  <circle cx="225" cy="112" r="17" class="node"/><text x="225" y="116.5" text-anchor="middle" font-size="13">q1</text>
  <circle cx="80" cy="222" r="17" class="node hl"/><circle cx="80" cy="222" r="13.4" fill="none" stroke="currentColor" stroke-width="1.3"/><text x="80" y="226.5" text-anchor="middle" font-size="13">h</text>
  <circle cx="225" cy="222" r="17" class="node"/><text x="225" y="226.5" text-anchor="middle" font-size="13">q2</text>
  <circle cx="350" cy="222" r="17" class="node"/><text x="350" y="226.5" text-anchor="middle" font-size="13">q3</text>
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

跟踪一轮，分别数剩余的 `X` 和右侧数据字符：

1. $q_0$ 擦掉一个 `X`（`X → ⊔, R`），$q_1$ 向右扫到末尾空格，途中把上一轮的 `b` 恢复成 `a`。
2. 遇右空格后进 $q_2$ 从右往左扫：每看到一个 `a` 就改为 `b` 并进 $q_3$；$q_3$ 向右越过所有 `b`，在尾部空格补写一个 `b` 并返回 $q_2$。两个新 `b` 都不会再被当成本轮的 `a`。
3. 扫回左空格后沿 `⊔ → ⊔, R` 回到 $q_0$。每轮结束后未擦的 `X` 少一个，数据长度翻倍：例 `XXa` 先剩 `Xbb`，再剩 `bbbb`，没有 `X` 时 $q_0$ 把 `b` 全部改回 `a` 并停机。由 $N_0=1,\ N_{i+1}=2N_i$ 得 $N_k=2^k=32$，所以 $k=5$。

## 2. 无限制文法、REC vs R.E. 与经典 $a^n b^n c^n$ 排错 {#判定-recursive-与半判定-r-e-的核心边界}

### 判定和半判定各要求机器做到什么？

给定一个语言 $L$，我们想知道输入串 $w$ 是否属于它。图灵机运行一个输入时，可能停机接受、停机拒绝，也可能永远不停机（死循环）。“判定”和“半判定”对机器结果的要求如下：

| 输入 | 判定 $L$（判定器 / Decider） | 半判定 $L$（半判定器 / Semidecider） |
| :--- | :--- | :--- |
| $w\in L$ | 必须有限步停机并回答“接受” | 必须有限步停机并回答“接受” |
| $w\notin L$ | 必须有限步停机并回答“拒绝” | 可以停机回答“拒绝”，也可以一直运行不停机，但绝不能接受 |

- **递归语言（REC，又称可判定语言）**：存在一台**总停机判定器**的语言——无论输入在不在 $L$ 里，机器都必须在有限步内停机给出明确答复。
- **递归可枚举语言（R.E.，又称可半判定语言）**：存在一台**半判定器**的语言。
  - 教材与考题对半判定器有两种等价写法：① **按停机定义**（只设停机态 $h$：属于 $L$ 就停机，不属于 $L$ 就一直循环不停机）；② **按接受态定义**（设接受态 $y$ 与拒绝态 $n$：属于 $L$ 进 $y$，不属于 $L$ 进 $n$ 或不停机）。这两种写法能识别的语言类完全相同，都是 R.E. 语言。

例如语言 $\{1\}$：输入恰为 `1` 时停机接受、其余输入都死循环，这是一台半判定器；把其余输入改为立即停机拒绝，就得到了一台判定器。

### 真题引入 · 已知长度计数函数能否把半判定升级为判定？（Quiz 2 第 16 题）

> A Turing machine $M$ halts on an input $w \in \{0, 1\}^*$ if and only if $w \in L$. Let $c(n)$ denote the number of strings of length $n$ in $L$. Determine whether each of the following implications holds:
>
> 1. If $L$ is decidable (recursive, REC), then $c(n)$ is computable.
> 2. If $c(n)$ is computable, then $L$ is decidable (recursive, REC).

#### 先读懂题干里的四个关键概念

1. **“$M$ 恰好在 $L$ 的成员上停机”**：对任意输入串 $w$，如果 $w\in L$，$M$ 一定在有限步内停机；如果 $w\notin L$，$M$ 永远不会停机（死循环）。这说明 $M$ 本身已经是 $L$ 的一台**半判定器**（采用“停机即属于 $L$”的约定），题目已默认 $L$ 是 R.E. 语言。
2. **$\{0,1\}^n$ 与 $c(n)$**：$\{0,1\}^n$ 表示所有长度为 $n$ 的二进制串，一共只有有限个（$2^n$ 个，例如 $n=2$ 时就是 `00`、`01`、`10`、`11`）。$c(n)$ 就是这 $2^n$ 个串中**属于 $L$ 的个数**（一个在 $0$ 到 $2^n$ 之间的自然数）。
3. **“函数 $c(n)$ 可计算（Computable）”**：存在一台**对每个自然数 $n$ 都会停机**的图灵机，输入 $n$ 后一定能在有限步内算出准确的整数 $c(n)$ 并停机输出。
4. **题目真正要问什么**：已知手头有一台半判定器 $M$（对成员会停机，对非成员会死循环）。第 1 问：如果 $L$ 还能被判定（连非成员也能停机拒绝），能否算出每个长度有多少个成员？第 2 问：反过来，如果已知一个能算出每个长度成员个数 $c(n)$ 的机器，能否借助 $M$ 造出一台对任意输入 $x$ 都总停机的**判定器**？

#### 推论 1：若 $L$ 可判定，则 $c(n)$ 可计算（成立）

因为 $L$ 可判定，手头有一台**总停机判定器** $D$（输任何串都能在有限步内回答“接受”或“拒绝”）。

计算 $c(n)$ 的算法只需 3 步：
1. 输入自然数 $n$，按顺序生成 $\{0,1\}^n$ 的全部 $2^n$ 个二进制串。
2. 把这 $2^n$ 个串依次交给判定器 $D$ 运行。因为 $D$ 对每个串都必然在有限步内停机，不会在任何串上卡死。
3. 统计 $D$ 回答“接受”的总次数并输出，这个数就是 $c(n)$。

全部 $2^n$ 次模拟都在有限步内结束，因此 $c(n)$ 可计算。

#### 推论 2：若 $c(n)$ 可计算，则 $L$ 可判定（成立）

现在手头只有两样工具：能算出 $c(n)$ 的机器，以及半判定器 $M$（对成员停机，对非成员**永远不停机**）。我们要判断给定串 $x$ 是否属于 $L$。

**为什么不能把 $2^n$ 个串挨个交给 $M$ 跑完？** 拿 $n=2$、待测串 $x=$ `01` 举例：先算出 $c(2)=2$，知道 `00`、`01`、`10`、`11` 里**恰好有 2 个成员**。如果你依次先跑完 `00`、再跑完 `01`：万一 `01` 不是成员，$M$ 运行 `01` 时就会**永远死循环**，程序卡死在 `01` 上，永远轮不到跑后面的 `10` 和 `11`，也就永远无法回答“拒绝 `01`”。

**解决办法：交错模拟（Dovetailing）**。不要等一个串跑到停机再换下一个，而是把 $2^n$ 个串并排管理（分别记录每个串当前的图灵机**配置**——即当前状态、纸带内容与读写头位置），**轮流让每个还没停机的串各只往前走 1 步**：第 1 轮全部走第 1 步，第 2 轮还没停的走第 2 步，第 3 轮走第 3 步……

下图演示 $n=2$、已知 $c(2)=2$、待测串 $x=$ `01` 时的交错模拟过程：

<div class="dia"><svg viewBox="0 0 640 224" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-dove" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="624" height="208" rx="8" class="box"/>
  <text x="320" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">交错模拟（Dovetailing）示例：n = 2、已知 c(2) = 2，判断 x = 01</text>
  <text x="56" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">候选串</text>
  <text x="163" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">第 1 轮（各走 1 步）</text>
  <text x="309" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">第 2 轮（各走 1 步）</text>
  <text x="455" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">第 3 轮（各走 1 步）</text>
  <text x="572" y="49" text-anchor="middle" font-size="10.5" font-weight="bold">当前结论</text>
  <line x1="20" y1="57" x2="620" y2="57" stroke="currentColor" stroke-opacity="0.2" stroke-width="1"/>
  <rect x="24" y="65" width="64" height="26" rx="5" class="node"/><text x="56" y="82" text-anchor="middle" font-size="11.5" font-weight="bold">00</text>
  <rect x="108" y="65" width="110" height="26" rx="5" class="box"/><text x="163" y="82" text-anchor="middle" font-size="10">走第 1 步（运行）</text>
  <line x1="220" y1="78" x2="250" y2="78" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="254" y="65" width="110" height="26" rx="5" class="node hl"/><text x="309" y="82" text-anchor="middle" font-size="10" font-weight="bold">第 2 步停机 ✓</text>
  <line x1="366" y1="78" x2="396" y2="78" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="400" y="65" width="110" height="26" rx="5" class="ghost"/><text x="455" y="82" text-anchor="middle" font-size="10">已停（跳过）</text>
  <text x="572" y="82" text-anchor="middle" font-size="10.5" font-weight="bold" class="atxt">成员（1/2）</text>
  <rect x="24" y="97" width="64" height="26" rx="5" class="node wn"/><text x="56" y="114" text-anchor="middle" font-size="11.5" font-weight="bold">01</text>
  <rect x="108" y="97" width="110" height="26" rx="5" class="box"/><text x="163" y="114" text-anchor="middle" font-size="10">走第 1 步（运行）</text>
  <line x1="220" y1="110" x2="250" y2="110" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="254" y="97" width="110" height="26" rx="5" class="box"/><text x="309" y="114" text-anchor="middle" font-size="10">走第 2 步（运行）</text>
  <line x1="366" y1="110" x2="396" y2="110" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="400" y="97" width="110" height="26" rx="5" class="box"/><text x="455" y="114" text-anchor="middle" font-size="10">走第 3 步（运行）</text>
  <text x="572" y="114" text-anchor="middle" font-size="10.5" font-weight="bold" class="wtxt">未停 → 拒绝</text>
  <rect x="24" y="129" width="64" height="26" rx="5" class="node"/><text x="56" y="146" text-anchor="middle" font-size="11.5" font-weight="bold">10</text>
  <rect x="108" y="129" width="110" height="26" rx="5" class="box"/><text x="163" y="146" text-anchor="middle" font-size="10">走第 1 步（运行）</text>
  <line x1="220" y1="142" x2="250" y2="142" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="254" y="129" width="110" height="26" rx="5" class="box"/><text x="309" y="146" text-anchor="middle" font-size="10">走第 2 步（运行）</text>
  <line x1="366" y1="142" x2="396" y2="142" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="400" y="129" width="110" height="26" rx="5" class="box"/><text x="455" y="146" text-anchor="middle" font-size="10">走第 3 步（运行）</text>
  <text x="572" y="146" text-anchor="middle" font-size="10">未停（非成员）</text>
  <rect x="24" y="161" width="64" height="26" rx="5" class="node"/><text x="56" y="178" text-anchor="middle" font-size="11.5" font-weight="bold">11</text>
  <rect x="108" y="161" width="110" height="26" rx="5" class="box"/><text x="163" y="178" text-anchor="middle" font-size="10">走第 1 步（运行）</text>
  <line x1="220" y1="174" x2="250" y2="174" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="254" y="161" width="110" height="26" rx="5" class="box"/><text x="309" y="178" text-anchor="middle" font-size="10">走第 2 步（运行）</text>
  <line x1="366" y1="174" x2="396" y2="174" class="arrow" marker-end="url(#arr-dove)"/>
  <rect x="400" y="161" width="110" height="26" rx="5" class="node hl"/><text x="455" y="178" text-anchor="middle" font-size="10" font-weight="bold">第 3 步停机 ✓</text>
  <text x="572" y="178" text-anchor="middle" font-size="10.5" font-weight="bold" class="atxt">成员（2/2 满）</text>
  <text x="320" y="205" text-anchor="middle" font-size="10" class="atxt">凑满 k = 2 个停机串（00、11）立即终止模拟；01 不在其中，确定拒绝</text>
</svg></div>

**一般情形的完整判定算法（对任意输入 $x$ 必停机）**：
1. 测出 $x$ 的长度 $n = \lvert x\rvert$，调用计算 $c(n)$ 的机器得到目标成员数 $k = c(n)$（这一步必在有限步停机）。若 $k = 0$，说明长度为 $n$ 没有成员，直接停机拒绝 $x$。
2. 列出 $\{0,1\}^n$ 的全部 $2^n$ 个串，用**交错模拟**让 $M$ 在这些串上按轮推进（每轮每个未停机的串只走 1 步；已经停机的串记录一次后不再推进）。
3. **为什么一定会在有限步内凑满 $k$ 个？** 长度为 $n$ 的串中恰好有 $k$ 个成员，题设保证 $M$ 在这 $k$ 个成员上各自都会在有限步内停机（设步数分别为 $t_1, t_2, \dots, t_k$）。取最大步数 $T = \max(t_1, \dots, t_k)$，交错模拟最多跑到第 $T$ 轮，这 $k$ 个成员就全部停机了，不会被其余死循环的非成员拖住。
4. 一旦停机计数达到 $k$，立刻停止全部模拟并检查 $x$ 是否在这 $k$ 个停机串里：在就停机接受，不在就停机拒绝。无论 $x$ 属不属于 $L$，整台机器都在有限步内停机并给出正确答案，因此 $L$ 可判定（REC）。

**结论：推论 1 与推论 2 都成立。**

### 独立例题：对所有输入都不停机，能识别什么语言？ {#empty-language}

> Suppose a Turing machine loops forever on every input. Does it semidecide any language?

先写出它接受的所有串，记作 $L(M)=\{w:M\text{ 接受 }w\}$。输入 `0`、`1` 或空串 $\varepsilon$，它都不接受。题设保证其他输入也一样，所以这个集合里一个串都没有，即 $L(M)=\emptyset$。

把 $L=\emptyset$ 代回定义，逐项检查。

- **成员必须被接受。** 空语言没有成员，找不到一个本该被接受却没被接受的串。
- **非成员不能被接受。** 所有输入都是非成员，机器对它们都一直运行，符合要求。

所以这台机器**能半判定空语言**。它不能判定空语言，因为连输入 `0` 都等不到拒绝的答复。换一台对所有输入立即拒绝的机器，就能判定空语言。注意题目问的是机器接受哪些串，即使一个串都没有，这个集合也有明确的值（$\emptyset$）。

### 两台机器怎样一起识别一个语言？

对并集，只要一台接受就能回答“是”。如果先等第一台跑完，它可能永远不结束，第二台就没有机会接受。轮流各走一步可以避免这种情况。对交集，两台都必须接受，可以等第一台接受后再运行第二台。

| 维度 | 递归语言（REC / Decidable） | 递归可枚举语言（R.E. / Semidecidable） |
| :--- | :--- | :--- |
| 停机行为 | $w\in L \to y$，$w\notin L \to n$（**总停机**） | $w\in L \to$ 接受，$w\notin L \to$ 拒绝或**死循环 $\uparrow$** |
| 封闭运算 | 并、交、连接、星号、补、差、对称差都封闭 | 并、交、连接、星号封闭，补、差、对称差不封闭 |
| 合并多台机器 | 判定器可顺序组合，取补时交换接受和拒绝 | 并集可交错模拟，交集可串行；取补既不能直接交换接受和拒绝，也无其他通用构造 |

**为什么 R.E. 对补集不封闭？** 单靠“交换接受和拒绝无法改变死循环”只能说明这种直接改法行不通（正如 NFA 不能直接交换终态，但正则语言对补依然封闭）。严格证明需要结合“双半判定 $\implies$ 可判定”与反例：
1. 若 R.E. 对补集封闭，则对每个 $L \in \text{R.E.}$ 都有 $\overline{L} \in \text{R.E.}$；把两台半判定器做交错模拟就得到 $L$ 的总停机判定器，从而推出 $\text{R.E.} = \text{REC}$。
2. 下一章（[判定问题第 1 节](./undecidability#church–turing-论题与通用图灵机-utm)）用对角线法证明停机问题 $H = \{\langle M, w\rangle : M\text{ 在 }w\text{ 上停机}\}$ 满足 $H \in \text{R.E.}$ 但 $H \notin \text{REC}$。
3. 因此 $\overline{H} \notin \text{R.E.}$，即存在 $H \in \text{R.E.}$ 而其补集不在 R.E. 中（取 $L_1=\Sigma^*$ 即得 $L_1 - H = \overline{H}$、$L_1 \oplus H = \overline{H}$，故差与对称差同样不封闭）。$\overline{H}$ 属于**补可半判定类（co-R.E.）**；更外层的语言版图见[下一章维恩图](./undecidability#停机问题与-rec-r-e-co-r-e-维恩图)。

::: details 为什么一个语言和它的补集都能半判定，就能判定原语言？
把同一个输入交给两台半判定器，一台识别 $L$，另一台识别 $\overline L$。轮流各走一步，直到其中一台接受。每个串恰属于一边，所以一定等得到。前者接受就回答“是”，后者接受就回答“否”。

反过来，若有 $L$ 的判定器，交换接受、拒绝就能判定补集。两边自然都能半判定。
:::

### 2.1 判定 $a^n b^n c^n$ 的图灵机设计与经典排错（例 4.2.1）

> **Design Task**: Construct a **decider** (always-halting Turing machine) for $L = \{a^n b^n c^n : n \ge 0\}$ over input alphabet $\{a, b, c\}$, starting from configuration $\triangleright\underline{\sqcup}w\sqcup$. It must halt in accept state $y$ if $w \in L$, and in reject state $n$ if $w \notin L$.

#### 完整构造思路（用辅助标记 `d` 逐轮配对）

在纸带字母表中加入辅助标记 `d`（用来把已经配对成功的 `a`、`b`、`c` 划掉，同时保留占位，不破坏纸带两端空格边界）。每轮配对执行以下 4 步：

1. **找本轮第一个未划掉的 `a`**：从左端空格 $\sqcup$ 向右扫描，跳过已划掉的 `d`：
   - 若直接遇到右端空格 $\sqcup$（全串只剩 `d`，或原输入就是空串 $\varepsilon$），停机**接受（$y$）**；
   - 若先遇到 `b` 或 `c`（说明 `a` 已用完但还有剩余 `b` 或 `c`，或顺序错乱），停机**拒绝（$n$）**；
   - 若遇到 `a`，把该格改写成 `d`，进入第 2 步。
2. **向右找第一个 `b`**：继续向右跳过剩余的 `a` 和 `d`；遇到 `b` 就改写成 `d` 进入第 3 步；若先遇到 `c` 或 $\sqcup$（缺少匹配的 `b`），立即**拒绝（$n$）**。
3. **向右找第一个 `c`**：继续向右跳过剩余的 `b` 和 `d`；遇到 `c` 就改写成 `d` 进入第 4 步；若先遇到 `a` 或 $\sqcup$（顺序错乱或缺少匹配的 `c`），立即**拒绝（$n$）**。
4. **扫尾检查后再回左端**：划掉 `c` 后继续向右扫到右端空格 $\sqcup$，检查剩余部分**只能含 `c` 和 `d`**（一旦遇到 `a` 或 `b` 立即**拒绝 $n$**）；确认合法到达右端 $\sqcup$ 后，用 $L_\sqcup$ 回到左端空格，开启下一轮。

以合法串 `aabbcc` 为例，逐轮变化如下（每轮结束头回到最左空格）：

| 轮次 | 本轮结束后纸带 | 说明 |
| :--- | :--- | :--- |
| 初始 | $\triangleright\underline{\sqcup}aabbcc\sqcup$ | 等待配对 |
| 第 1 轮后 | $\triangleright\underline{\sqcup}dadbdc\sqcup$ | 划掉首 `a`、首 `b`、首 `c`，扫尾见剩余 `c` 合法，回左端 |
| 第 2 轮后 | $\triangleright\underline{\sqcup}dddddd\sqcup$ | 划掉次 `a`、次 `b`、次 `c`，扫尾直达 $\sqcup$，回左端 |
| 第 3 轮检查 | $\triangleright\sqcup dddddd\underline{\sqcup}$ | 从左向右只见 `d` 直达右端 $\sqcup$ $\to$ 停机接受 $y$ |

#### 经典排错：为什么第 4 步不能省（划掉 `c` 就立刻 $L_\sqcup$ 回头会怎样）？

如果省掉第 4 步的扫尾检查，划掉 `c` 后立刻调用 $L_\sqcup$ 回到最左端，机器就会把非法串 **`abcabc`** 错误地当成合法串接受：

| 版本 | 输入 `abcabc` 第 1 轮后 | 第 2 轮后 | 最终结果 |
| :--- | :--- | :--- | :--- |
| **错误版**（划 `c` 立刻 $L_\sqcup$） | $\triangleright\underline{\sqcup}dddabc\sqcup$（没检查后半段就回头了） | $\triangleright\underline{\sqcup}dddddd\sqcup$（又把后半段 `abc` 当成一轮划完） | 全是 `d` $\to$ **误接受 $y$** |
| **修正版**（第 4 步扫尾检查） | 划掉第 3 格 `c` 得 $ddd\underline{a}bc$，继续右扫立刻撞见后面的 `a` | — | 第 1 轮直接**拒绝 $n$** |

### 从检查一个串到生成一个串：无限制文法（Unrestricted Grammar）

上面的图灵机拿到一个输入串，检查它是否属于语言；**文法（grammar）** 则从起始符 $S$ 出发，用产生式规则把语言里的串生成出来。前面第 3 章的上下文无关文法（CFG）每条规则左部只能放单个非终结符，无法同时协调 `a`、`b`、`c` 三段数量；**无限制文法（unrestricted grammar）** 放宽了规则左部的限制，允许同时改写或交换相邻的多个符号：

- **定义**：四元组 $G = (V, \Sigma, R, S)$，其中 $V$ 为全部符号集，$\Sigma \subseteq V$ 为终结符集，$S \in V - \Sigma$ 为起始符，$R$ 为产生式集。每条规则 $\alpha \to \beta$ 允许左部 $\alpha$ 为任意含**至少一个非终结符**的字符串，右部 $\beta$ 可以为空串 $e$。
- **等价定理**：语言 $L$ 可由无限制文法生成 $\iff L$ 是 **R.E. 语言（recursively enumerable）**。

#### 例 4.6.2 · 用无限制文法生成 $\{a^n b^n c^n : n \ge 1\}$

构造分成 3 组规则，先生成等量的大写占位符 `A, B, C`，再用相邻交换排好顺序，最后让一个游标符号从右向左把大写依次变成终结符小写 `c, b, a`（如果直接允许 $A\to a,\ B\to b,\ C\to c$，可能在还没排好序时就提前变小写，导致产出 `abcabc`）：

1. **生成等量大写符号并放右端游标 $T_c$**：$S \to ABCS \mid ABCT_c$（保证 $n \ge 1$）。
2. **相邻冒泡调序**（只交换错序的相邻大写符号）：$CA \to AC,\quad BA \to AB,\quad CB \to BC$。
3. **游标从右向左逐段转为小写**：
   - $CT_c \to T_c c \mid T_b c$（把右端的 `C` 变 `c`，遇最左 `C` 时切游标为 $T_b$）；
   - $BT_b \to T_b b \mid T_a b$（把中段的 `B` 变 `b`，遇最左 `B` 时切游标为 $T_a$）；
   - $AT_a \to T_a a$，$T_a \to e$（把左端的 `A` 全变 `a`，游标移到最左端消去；若中间还夹着未排好的符号，游标无法越过，该分支永远产不出纯终结串）。

**样例推导（生成 `aabbcc`，$n = 2$）**：
$$
\begin{aligned}
S &\Rightarrow ABCS \Rightarrow ABCABCT_c \\
  &\Rightarrow ABACBC T_c \Rightarrow AABBCC T_c \quad(\text{反复用 } CA\to AC,\ BA\to AB,\ CB\to BC) \\
  &\Rightarrow AABBC T_c c \Rightarrow AABB T_b cc \Rightarrow AAB T_b bcc \Rightarrow AA T_a bbcc \Rightarrow A T_a abbcc \Rightarrow T_a aabbcc \Rightarrow aabbcc.
\end{aligned}
$$

### 23–24 期末大题 · 从图灵机 $M$ 反向构造等价无限制文法 $G$ {#tm-to-grammar}

> Let $M = (K, \Sigma, \delta, s, \{h\})$ be a standard Turing machine such that whenever $M$ halts, its halting configuration is always $(h, \triangleright\underline{\sqcup})$. Describe how to construct an unrestricted grammar $G$ such that $L(G) = L(M)$.

**核心思路：反向模拟（Backward Computation）**。图灵机从输入串 $w$ 出发走到停机配置 $(h, \triangleright\underline{\sqcup})$；无限制文法倒过来，从唯一的停机配置出发，逆着 $M$ 的每条转移规则一步步倒推回初始配置 $(s, \triangleright\underline{\sqcup}w)$，最后擦掉边界标记留下 $w$。

**第一步：把配置编码成文法句型。** 引入右边界符 $\triangleleft$，将图灵机配置 $(q, \triangleright w_1 \underline{a} u_1)$ 写成串 $\triangleright w_1 a q u_1 \triangleleft$——**状态符号 $q$ 紧贴在读写头当前格字符 $a$ 的右侧**。
- 停机配置 $(h, \triangleright\underline{\sqcup})$ 对应句型 $\triangleright\sqcup h\triangleleft$。
- 初始配置 $(s, \triangleright\underline{\sqcup}w)$ 对应句型 $\triangleright\sqcup s w\triangleleft$。

**第二步：按 4 组规则构造 $G = (V, \Sigma_0, R, S)$**（其中 $V = \{S, \triangleleft\} \cup \Sigma \cup K$）：

| 阶段 | $M$ 的正向转移 | 反向文法产生式（加进 $R$） | 为什么这样写 |
| :--- | :--- | :--- | :--- |
| ① 起步（从停机态倒推） | — | $S \to \triangleright\sqcup h\triangleleft$ | 生成唯一停机配置 |
| ② 改写动作 | $\delta(q, a) = (p, b)$ | $bp \to aq$ | 正向把 `aq` 改成 `bp`，反向换回 `aq` |
| ③ 左移动作 | $\delta(q, a) = (p, \leftarrow)$ | $bpa \to baq$（$\forall b\in\Sigma$）；若 $a=\sqcup$，另加 $bp\triangleleft \to b\sqcup q\triangleleft$ | 正向读写头从 `a` 左移到左邻格 `b`（若原尾格是空格还会收掉尾空格）；反向把状态退回 `a` 右侧 |
| ④ 右移动作 | $\delta(q, a) = (p, \rightarrow)$ | $abp \to aqb$（$\forall b\in\Sigma$）；另加 $a\sqcup p\triangleleft \to aq\triangleleft$ | 正向读写头从 `a` 右移到右邻格 `b`（若原在尾端则新露出一格空格）；反向退回 `a` 右侧 |
| ⑤ 清理收尾 | — | $\triangleright\sqcup s \to e,\quad \triangleleft \to e$ | 倒推回初始配置 $\triangleright\sqcup s w\triangleleft$ 后删去边界与初态，仅剩终结串 $w$ |

**2 步样例验算**：设 $M$ 仅接受 `a`，运行轨迹为 $(s,\triangleright\underline{\sqcup}a)\xrightarrow{\delta(s,\sqcup)=(q_1,\rightarrow)}(q_1,\triangleright\sqcup\underline{a})\xrightarrow{\delta(q_1,a)=(q_2,\sqcup)}(q_2,\triangleright\sqcup\underline{\sqcup})\xrightarrow{\delta(q_2,\sqcup)=(h,\leftarrow)}(h,\triangleright\underline{\sqcup})$。
文法反向推导恰好一步不差地还原出 `a`：
$$S \Rightarrow \triangleright\sqcup h\triangleleft \Rightarrow \triangleright\sqcup\sqcup q_2\triangleleft \Rightarrow \triangleright\sqcup a q_1\triangleleft \Rightarrow \triangleright\sqcup s a\triangleleft \Rightarrow a.$$

## 3. 数值函数、原始递归与 $\mu$-递归 {#无限制文法、原始递归函数与-递归函数}

### 24–25 期末回忆第 4(a) 题 · 用基础子机计算分段函数 {#parity-machine}

给定两个自然数 $x,y$，同奇偶时输出 $8x$，异奇偶时输出 $4x+1$。回忆卷允许使用基础子机，给出 `▷⊔x;y`。以下按 11 月 17 日课堂的二进制表示推导，输入无多余前导零，零写 `0`。约定从左空格开始，结果靠左存放，头停在结果右侧空格。若要求停在左空格，末尾再接 $L_\sqcup$。

**先想要记多少信息。** 判断奇偶只看最低位，记住一位只需两种状态。在二进制里，末尾补 `000` 相当于左移 3 位（即乘 $2^3 = 8$），末尾补 `01` 相当于左移 2 位再加 1（即 $4x+1$）。所以只需保留 $x$，擦掉分号和 $y$，再按奇偶在末尾补相应后缀。下图给出 24–25 期末该题的组合机主干（其中 $u \in \{0, 1\}$ 表示记录的 $y$ 最低位，$\bar u = 1 - u$ 表示与之相反的位）：

<div class="dia"><svg viewBox="0 0 600 162" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-par" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <line x1="10" y1="56" x2="34" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <rect x="36" y="40" width="52" height="32" rx="6" class="node"/><text x="62" y="61" text-anchor="middle" font-size="12" font-weight="bold">R⊔ L</text>
  <line x1="88" y1="56" x2="150" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <text x="119" y="47" text-anchor="middle" font-size="10.5">记末位 u</text>
  <rect x="152" y="40" width="60" height="32" rx="6" class="node hl"/><text x="182" y="61" text-anchor="middle" font-size="12" font-weight="bold">M⊔ L</text>
  <path d="M 168 40 C 158 12, 206 12, 196 40" fill="none" class="arrow" marker-end="url(#arr-par)"/>
  <text x="182" y="15" text-anchor="middle" font-size="10">0, 1（清 y）</text>
  <line x1="212" y1="56" x2="258" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <text x="235" y="47" text-anchor="middle" font-size="11">;</text>
  <rect x="260" y="40" width="60" height="32" rx="6" class="node"/><text x="290" y="61" text-anchor="middle" font-size="12" font-weight="bold">M⊔ L</text>
  <line x1="320" y1="56" x2="416" y2="56" class="arrow" marker-end="url(#arr-par)"/>
  <text x="368" y="47" text-anchor="middle" font-size="10.5">u（同奇偶）</text>
  <rect x="418" y="40" width="168" height="32" rx="6" class="node hl"/><text x="502" y="61" text-anchor="middle" font-size="11.5" font-weight="bold">R M0 R M0 R M0 R</text>
  <path d="M 290 72 L 290 120 L 416 120" fill="none" class="arrow" marker-end="url(#arr-par)"/>
  <text x="356" y="111" text-anchor="middle" font-size="10.5">ū（异奇偶）</text>
  <rect x="418" y="104" width="168" height="32" rx="6" class="node"/><text x="502" y="125" text-anchor="middle" font-size="11.5" font-weight="bold">R M0 R M1 R</text>
  <text x="300" y="153" text-anchor="middle" font-size="10" class="atxt">注：上图中读到 u∈{0,1} 后实为两条对称分支；若 x=0（左邻格为 ⊔）则单独保留 0 或改写 1</text>
</svg></div>

| 阶段 | 组合动作与分支 | 输入 `101;10` 时 |
| --- | --- | --- |
| 读 $y$ 末位 | $R_\sqcup L$，按 `0`、`1` 进入两个状态之一 | $\triangleright\sqcup 101;1\underline{0}\sqcup$，记住偶 |
| 清除 $y$ | 在这两个状态中分别循环，读数字就 $M_\sqcup L$。遇分号也做一次 $M_\sqcup L$，退出循环 | $\triangleright\sqcup 10\underline{1}\sqcup$，仍记得偶 |
| 比较 $x$ 末位 | 现在读 `1`，与记住的 `0` 不同。用 $R$ 到首个可写空格 | $\triangleright\sqcup 101\underline{\sqcup}$，选异奇偶分支 |
| 写答案 | 同奇偶用 $M_0 R M_0 R M_0 R$，异奇偶用 $M_0 R M_1 R$ | $\triangleright\sqcup 10101\underline{\sqcup}$，即 $21$ |

再试 `101;11`，同为奇数，输出 `101000`，即 $40$。**零的规范表示**要单独检查。在 $x$ 末位为 `0` 时先 $L$ 看一格再 $R$ 回来，若看到左空格就知道 $x=0$。此时同奇偶保留 `0`，异奇偶改写为 `1`，再 $R$ 停机。其余输入才补后缀。每次循环都消去 $y$ 的一位，所以一定停机。

### 原始递归构造与 $\mu$-递归边界（25–26 开方题回忆、24–25 判断题）

> Answer the following two questions:
>
> 1. **Proof**: Prove that $f(m, n) = \lfloor m^{1/n}\rfloor$ (the integer $n$-th root of $m$, with $f(m, 0) = 0$) is primitive recursive (PR).
> 2. **True / False**: Is every total Turing-computable function $f : \mathbb{N} \to \mathbb{N}$ primitive recursive?

#### 怎样判断一个构造是否属于原始递归？

**原始递归函数（Primitive Recursive, PR）** 由**三类基本函数**和**两种构造运算**有限次组合得到：
- **三类基本函数**：
  - 零函数 $\text{zero}_k(\vec{x})=0$（无论输入哪 $k$ 个自然数都输出 $0$）；
  - 投影函数 $\text{id}_{k,j}(\vec{x})=x_j$（从 $k$ 个输入中取出第 $j$ 个，如 $\text{id}_{3,2}(7,5,9)=5$）；
  - 后继函数 $\text{succ}(n)=n+1$（加 1，如 $\text{succ}(4)=5$）。
- **两种构造运算**：
  - **复合（composition）**：把已造好的函数互相嵌套调用；
  - **原始递归（primitive recursion）**：用固定次数的递推定义新函数——给定初值 $f(\vec{x},0)=g(\vec{x})$ 和递推步 $f(\vec{x},m+1)=h(\vec{x},m,f(\vec{x},m))$（下面加法例子中 $g(x)=x$，递推步把上一步结果加 1，即 $h(x,t,r)=\text{succ}(r)$）。
- **核心特点**：原始递归的迭代次数 $m$ 在运行前已确定，因此所有 PR 函数必然对一切输入停机（total computable）。

#### 回到 24–25 第 4(b) 题，怎样证明同一个函数是原始递归的？

先从定义造加法和乘法。$\operatorname{add}(x,0)=x$，$\operatorname{add}(x,t+1)=\operatorname{succ}(\operatorname{add}(x,t))$。再令 $\operatorname{mul}(x,0)=0$，$\operatorname{mul}(x,t+1)=\operatorname{add}(\operatorname{mul}(x,t),x)$。固定常数由零连续取后继得到。

令 $Z(0)=1,Z(t+1)=0$，这就是判零函数。令 $b(0)=0,\ b(t+1)=Z(b(t))$，输出交替为 $0,1,0,1,\ldots$。因此 $b(x)$ 表示奇偶位。用乘法表示“且”，加法合并互斥情况，可写

$$
E(x,y)=b(x)b(y)+Z(b(x))Z(b(y)),\qquad
f(x,y)=E(x,y)\cdot 8x+Z(E(x,y))\cdot(4x+1).
$$

$E$ 只在同奇偶时为 1。所有辅助函数都由基本函数、复合和原始递归得到，所以 $f$ 是原始递归函数。只写上一问的图灵机只能证明可计算，尚未证明这个更强的结论。

#### 第 1 题：把开方改写成有界搜索

以 $\lfloor\sqrt{10}\rfloor$ 为例。依次试 $x=0,1,2,3$，计算 $(x+1)^2$ 得到 $1,4,9,16$。第一次超过 $10$ 时，$x=3$ 就是答案。一般情形只要搜索到 $m$，这给出了预先确定的上界。
1. 先用幂函数 `exp`（对 $n$ 做原始递归：$\text{exp}(x,0)=1,\ \text{exp}(x,n+1)=\text{mult}(\text{exp}(x,n), x)$）搭出 $x^n$；
2. 借助两个已证原始递归的算术函数——**截断减法** $a \sim b = \max(a - b, 0)$（不够减时归零）与**符号函数** $\text{sgn}(t)$（$t=0$ 输出 $0$，$t\ge 1$ 输出 $1$）——搭出布尔谓词 $P(x,m,n) \equiv [(x+1)^n > m]$，即 $\text{sgn}(\text{exp}(x+1, n) \sim m) = 1$；
3. 套用**有界最小化** $\mu x \le m\,[P(x,m,n)]$（含义：在有限区间 $0, 1, \dots, m$ 内从小到大搜索，返回第一个使条件 $P$ 为真的最小自然数 $x$；因上界 $m$ 预先给定，该运算保持原始递归性）。由于 $\lfloor m^{1/n}\rfloor \le m$，找到的第一个满足 $(x+1)^n > m$ 的 $x$ 恰好就是 $\lfloor m^{1/n}\rfloor$；最后用判零函数 `iszero(n)` 在 $n=0$ 时置 $0$，证毕。

#### 第 2 题：每个能算完的函数都是原始递归函数吗？

**不一定。** 要找一个能算完、却不属于原始递归的函数，可以利用原始递归函数都有有限构造式这一点。

1. 按长度枚举所有构造式，检查语法并保留一元原始递归函数，得到一张能用程序列出的表 $f_0,f_1,\dots$。
2. 给定 $n$，找到第 $n$ 个构造式，照它算出 $f_n(n)$，再加一。因为每个原始递归函数都会停机，所以 $g(n)=f_n(n)+1$ 总能算完。
3. 对任意 $k$，有 $g(k)\ne f_k(k)$。因此 $g$ 不在这张表内，不能是原始递归函数。

### 有界搜索与无界搜索（$\mu$-递归函数）

开方题事先知道答案不会超过 $m$，可以在固定区间 $0, 1, \dots, m$ 内搜索，这叫有界最小化，仍在原始递归函数内。

如果只知道解存在、却没有预先给出的上界，就需要从 $0$ 起逐个尝试 $m = 0, 1, 2, \dots$，返回第一个满足条件 $g(\vec{x}, m) = 1$ 的自然数 $m$。这种不设上界的搜索称为**无界最小化（unbounded minimalization）**，记作 $\mu m[g(\vec{x}, m) = 1]$。如果对某个输入根本不存在这样的 $m$，搜索就会永不停机。

- **$\mu$-递归函数（$\mu$-recursive function）**：在**三类基本函数 + 复合 + 原始递归**的基础上，再加入**无界最小化 $\mu$** 有限次构造得到的函数类。
- **与图灵机的等价性**：本课讨论全函数（对所有输入都有定义）时，要求每次调用 $\mu$ 对任意输入都能找到解。全体全 $\mu$-递归函数恰好等于“图灵机对所有输入都能停机算出的数值函数”，而原始递归函数只是它的真子集。

::: details 查表用 · 常见的原始递归函数与构造
| 类别 | 可直接调用的 PR 积木 |
| :--- | :--- |
| **算术** | `plus`, `mult`, `exp`（幂 $x^n$）, `fact`；前驱 `pred(0)=0, pred(n+1)=n`；截断减法 `m ∼ n = max(m−n, 0)`；`min(m,n) = m ∼ (m∼n)`；`max(m,n) = m + (n∼m)`；`\|m−n\| = (m∼n) + (n∼m)` |
| **谓词与分段** | `iszero(0)=1, iszero(n+1)=0`；`sgn(n) = 1 ∼ iszero(n)`；`ge(m,n) = iszero(n∼m)`；`eq(m,n) = ge(m,n)·ge(n,m)`；逻辑 `¬p = 1∼p`、`p∧q = p·q`、`p∨q = sgn(p+q)`；**分段** `f(x) = p(x)g(x) + (1∼p(x))h(x)` |
| **除法与取位** | 余数 `rem(m,n)`、整数商 `div(m,n)`；$p$ 进制从右第 $k$ 位 `digit(k,n,p) = div(rem(n, pᵏ), pᵏ∼¹)` |
| **有界求和/积/最小化** | 有界求和 $\sum_{i=0}^{B(\vec{x})} f(\vec{x},i)$、有界求积、有界量词；**有界最小化** $\mu x \le B\,[P(x)]$（在上界 $B$ 内找使条件 $P$ 成立的最小自然数 $x$）；整除 `divides(d,n)`、**素数判断** `prime(n)` |
:::

## 4. 图灵机扩展、RAM、NTM 与课堂高频辨析 {#图灵机扩展、ntm-与多带模拟时间代价}

### 真题引入 · 扩展模型等价性与时间代价（Quiz 2 第 18、20 题 & 25–26 回忆）

> Evaluate the following three statements about Turing machine variants:
>
> 1. Multi-tape TMs, two-way infinite-tape TMs, and multi-head single-tape TMs are all equivalent in **computational power** to standard single-tape TMs.
> 2. Equivalence in computational power implies that their **running times** are also the same.
> 3. If a Turing machine's head is never allowed to move left (write-once / right-only head), can it still decide every recursive language?

**第 1 句成立。** 单带机可以在同一格中记录多条带对应位置的符号，用额外标记指出各个读写头。来回扫描就能读出它们看到的符号，再更新纸带和标记。双向带可以从原点对折成两条轨道，多头只需多记几个位置。

**第 2 句不成立。** 多带机一步就能读到各个头下的符号，单带机可能要扫遍整个使用区。如下面 2 带图灵机模拟例题所示，原机跑满 $n^2$ 步、每步扫描 $\Theta(n^3)$ 格时，单带模拟器耗时升至 $\Theta(n^5)$；若扫描范围限在前 $n$ 格，最坏耗时为 $\Theta(n^3)$。

**第 3 问的答案是不能。** 一旦向右移动，机器再也读不到刚离开的格子。停留在同一格时，状态和当前符号只有有限种组合，重复一次就会无限循环。因此每格的处理结果可以写成一张有限的转移表，识别能力与有限自动机相同。

### 第二次小测第 20 题 · 每一步到底要扫多远？

> A 2-tape Turing machine $M$ (with at most $k$ states, $k \ge 6$ constant) halts within at most $n^2$ steps. A single-tape simulator $M'$ simulates $M$ via the track method, scanning the entire currently visited region (including the full input) for each step of $M$. Find the worst-case running time of $M'$ in each case:
> - **(I)** Input length $\le n^3$, and both heads move freely;
> - **(II)** Input length $= n$, and both heads always stay within the first $n$ cells.

**计算公式**：设输入长 $m$，原机运行 $t$ 步，第 $i$ 步扫描的区域长 $s_i$。初始化加每轮来回扫描的总时间为 $\Theta\bigl(m + \sum_{i=1}^{t} s_i\bigr)$（状态数 $k$ 为机器常数，不随输入规模 $n$ 增长，计入 $\Theta$ 的常数因子）。

- **情形 (I)**：最坏取 $m = n^3,\ t = n^2$。因为单步最多向外多走 1 格，第 $i$ 步扫描宽度满足 $n^3 \le s_i \le n^3 + O(n^2) = \Theta(n^3)$。$n^2$ 轮累加得 $\Theta(n^3 + n^2 \cdot n^3) = \mathbf{\Theta(n^5)}$（直接背 $t^2 = n^4$ 会漏掉每轮必须扫过长为 $n^3$ 的原输入）。
- **情形 (II)**：已知 $m = n$，且两个头都不出前 $n$ 格，故每步 $s_i = \Theta(n)$。跑满 $t = n^2$ 步得 $\Theta(n + n^2 \cdot n) = \mathbf{\Theta(n^3)}$。
- 拿 $n=10$ 直观核对：两问都是至多跑 100 轮，但情形 (I) 每轮要扫约 1000 格，情形 (II) 每轮只扫 10 格。

### 扩展模型是什么、怎么模拟回标准单带 TM？

下表先说明每种扩展模型本身的硬件结构与运行方式，再说明如何用标准单带图灵机等价模拟它。

| 扩展模型 | 模型结构（是什么、怎么工作） | 如何模拟回标准单带 TM | 关键考法 |
| :--- | :--- | :--- | :--- |
| **$k$-带 TM** | 拥有 $k$ 条独立纸带与 $k$ 个读写头；单步同时读取 $k$ 个头下的符号，各自改写并独立移动 | 单带划成 $2k$ 条**轨道**（把单带每格符号扩充为 $2k$ 元组）：$k$ 条存各带字符，另 $k$ 条用 `0/1` 标各带头位 | 模拟 $t\ge1$ 步，每轮至多扫 $O(\lvert x\rvert+t)$ 格，总计 $O(t(\lvert x\rvert+t))$ |
| **三带通用图灵机（UTM）**（24–25 期末） | 一台固定硬件的 3-带 TM，把待运行机器的编码 `"M"` 与输入 `"w"` 一并当作输入，按 `"M"` 的规则逐步模拟 $M(w)$ | **刚收到输入时**：带 1 放 `"M""w"`，带 2、3 均为空；<br>**装载完成开始模拟时**：带 1 存左移后的 `"w"`（含头位标记）、带 2 存只读程序 `"M"`、带 3 存当前状态（初始为 `"s"`） | 单步循环：读带 1 符号与带 3 状态 $\to$ 查带 2 转移表 $\to$ 更新带 1、3；意义：分离程序与硬件机器 |
| **双向无限带** | 纸带没有左端标记 $\triangleright$，向左与向右均可无限延伸 | 从原点对折成上下两段，等价于 **2-带 TM** | 能力等价 |
| **$k$-读写头单带** | 只有 1 条纸带，但装有 $k$ 个可独立移动和改写的读写头 | 划成 **$k+1$ 条轨道**（1 条数据 + $k$ 条头标记） | 能力等价 |
| **二维纸带** | 纸带是向右下无限延伸的二维方格网格，读写头可上、下、左、右移动 | 从左上角沿**反对角线编号**映射到一维带 | 能力等价 |
| **随机访问机（RAM）**（朋辈 1.5） | 由带编号的有限指令序列 $\Pi$、$k$ 个寄存器和按地址随机读写的无限内存组成（抽象版现代计算机） | 用 **$k+3$ 带 TM** 模拟（带 1 输入输出、带 2 存内存对 $(i, E(a_i))$、带 3..$k+2$ 存 $k$ 寄存器、带 $k+3$ 临时寄存器） | 证明现代冯·诺依曼计算机的能力上限就是图灵机 |
| **非确定性 TM（NTM）**（朋辈 1.6） | 同一 `(状态, 当前格字符)` 允许有多条可选转移，运行展开为一棵多分支计算树 | **3-带 DTM + 广度优先枚举（BFS / 迭代加深）**：带 1 存原输入、带 2 作模拟带、带 3 存分支选择序列（按长度递增试 `1, 2, …, 11, 12, …`，每次从带 1 重拷输入到带 2 重跑；**绝不能用 DFS**，防死循环分支卡死） | 区分三种任务：半判定（存一停机）、判定（**全停**且存一接受）、算函数（**全停且输出一致**） |

::: tip 本章回听定位（2026-11-28 朋辈辅学 · 1:05:05）
- `01:05` 图灵机定义 · `05:15` 操作实例（Copy/Shift 等） · `10:02` 无限制文法 · `14:41` 判定、半判定与递归语言 · `18:18` 构造判定器 · `23:24` 原始递归函数 · `34:15` $\mu$-递归函数 · `40:16` 多带机等价性 · `45:36` 其他模型的等价模拟（另见 `2026-10-24` 前瞻 `25:35` 可计算性、`36:21` 等价模型与函数）。
:::

<SectionPractice section="turing" />
