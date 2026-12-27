# 图灵机理论基础与可计算函数

## 1. 确定性图灵机（DTM）与经典组合机 {#标准图灵机、格局与组合机追踪}

### 真题引入 1 · 读图题（Quiz 2 第 14 题）

> 纸带输入为 `0w`，其中 $w$ 是正整数 $x$ 的二进制表示（左右两侧均为无限空格 $\sqcup$）。读写头最初停在最左端的 `0` 上、状态为 $q_0$。当下方图灵机运行到停机状态 $h$ 时，纸带上表示的数值是多少？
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

- **纸带**：一排连续的格子，左端固定有左端标记 $\triangleright$，向右无限延伸。未写入字符的格子默认是空格 $\sqcup$。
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

**补充：为什么题干要在 $w$ 前面多补一个 `0`？** 以 $x = 3$（二进制 `11`）为例，加 1 的结果是 `100`（比原串多 1 位）：
- 在 `q1` 状态向左进位时，两位 `1` 沿自环 `1 → 0, L` 依次变成 `0`，读写头继续向左移一格。
- 因为输入前面预留了 `0`（输入为 `011`），读写头正好读到这个 `0`，触发边 `0 → 1, L` 将它改成 `1`，纸带变为 `100`（十进制 $4$），随后进入 `q2` 正常停机。
- 如果没有这个前导 `0`，读写头在 `q1` 越过最高位后会直接读到左侧空格 `⊔`，而图中 `q1` 对 `⊔` 没有出边，机器无法完成进位。

#### 教材中的形式化定义：五元组与配置

教材用五元组 $M = (K, \Sigma, \delta, s, H)$ 定义确定性图灵机（DTM），5 个分量分别对应：

| 符号 | 含义 | 对照上面的二进制加一机 |
| :--- | :--- | :--- |
| $K$ | 有限状态集合 | $\{q_0, q_1, q_2, h\}$ |
| $\Sigma$ | 纸带符号集合 | 包含输入符号 `0, 1`，以及**左端标记 $\triangleright$** 和**空格 $\sqcup$** |
| $s$ | 起始状态（$s \in K$） | $q_0$ |
| $H$ | 停机状态集合（$H \subseteq K$） | $\{h\}$，进入 $H$ 后立刻停止运行 |
| $\delta$ | 状态转移函数 | 写作 $\delta: (K - H)\times\Sigma \to K \times (\{\leftarrow,\rightarrow\}\cup(\Sigma - \{\triangleright\}))$：<br>① 定义域是 $K - H$：进入停机态 $H$ 后不再有下一步转移。<br>② 动作集合 $\{\leftarrow,\rightarrow\} \cup (\Sigma - \{\triangleright\})$：由“左/右移一格”和“改写为除 $\triangleright$ 外的符号（不动）”取并集组成，每步二选一；减去 $\{\triangleright\}$ 是因为左端标记只能留在最左端。<br>③ 边界规定 $\delta(q,\triangleright)=(p,\rightarrow)$：最左端 $\triangleright$ 左边没有格子，读到它时既不能改写也不能左移，只能右移一格。 |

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
- **两者等价与步数影响**：多读这一遍不改变计算结果，且总步数至多变为原来的 2 倍，不影响可计算性与 $O(\cdot)/\Theta(\cdot)$ 渐近时间复杂度。做题时读图题按题干图例执行，五元组定义与理论证明题按“一步只写或只移”理解。

- **配置（Configuration）**：用一行记号同时记录“当前状态、纸带内容、读写头位置”。
  - 下划线写法：$(q_0, \triangleright\sqcup\underline{0}101)$，下划线标出读写头当前所在格。
  - 逗号写法：$(q_0, \triangleright\sqcup 0, 101)$，逗号前最后一个字符是读写头当前所在格。
- **标准初始配置**：$(s, \triangleright\underline{\sqcup}w)$。含义为初始处于状态 $s$，纸带从左端标记 $\triangleright$ 起空一格 $\sqcup$ 再放输入 $w$，读写头初始停在该空格 $\sqcup$ 上（若题干另行指定起始位置，按题干执行）。

#### 一图看懂：图灵机和之前的 DFA、PDA 到底差在哪？

<div class="dia"><svg viewBox="0 0 760 296" xmlns="http://www.w3.org/2000/svg">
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
  <text x="542" y="162" font-size="11" font-weight="bold">• 停机：可能死循环（可回头）</text>
  <text x="542" y="185" font-size="11">• 确定性：DTM = NTM（等价）</text>
  <text x="542" y="208" font-size="11" font-weight="bold">• 边界：✓ aⁿbⁿcⁿ  ✗ 停机 H</text>
  <rect x="12" y="244" width="736" height="40" rx="8" class="box"/>
  <text x="196" y="268" text-anchor="middle" font-size="11.5" font-weight="bold">推论 1：给 PDA 加第 2 个栈 = 图灵机（左右栈拼出纸带）</text>
  <line x1="380" y1="252" x2="380" y2="276" stroke="currentColor" stroke-opacity="0.25"/>
  <text x="564" y="268" text-anchor="middle" font-size="11.5" font-weight="bold">推论 2：图灵机禁止左移 = 退化回 DFA（写下再也读不到）</text>
</svg></div>

- **为什么 DFA 认不了 $a^n b^n$**：状态个数是固定的，读完任意大的 $n$ 个 `a` 记不住具体有几个。
- **为什么 PDA 认得了 $a^n b^n$ 却认不了 $a^n b^n c^n$**：读 `a` 全压栈、读 `b` 逐个弹栈刚好比完前两段；但比完 `b` 时栈已经空了，再也记不住后面要有多少个 `c`。
- **为什么图灵机能认 $a^n b^n c^n$ 却会死循环**：读写头可以在纸带上反复来回划掉一对 `a, b, c`，但能“回头走”也就意味着可能永远在纸带上来回转不进入停机态 $H$。

### 真题引入 2 · 状态图路径 vs 必停机（Quiz 2 第 13 题）

> 刚看懂图灵机状态图，做一道极容易掉坑的多选题：设 $M$ 是一台初态不在停机状态集 $H$ 中的确定性图灵机，“路径”指 $M$ 状态图中有向边组成的序列。下列哪些说法一定成立？
>
> - **A.** 若从初态没有任何路径到达 $H$，则 $M$ 对所有输入都不停机；
> - **B.** 若从初态存在路径到达 $H$，则至少存在某个输入使 $M$ 停机；
> - **C.** 若状态图不含任何有向环（含自环），则 $M$ 对所有输入必停机；
> - **D.** 若每个状态都有路径通向 $H$，则 $M$ 对所有输入必停机。

<div class="dia"><svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-q13" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="264" height="139" rx="8" class="box"/>
  <text x="140" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">B 的反例：有路去 h，但条件矛盾走不到</text>
  <line x1="20" y1="88" x2="40" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <circle cx="60" cy="88" r="18" class="node"/><text x="60" y="92" text-anchor="middle" font-size="12" font-weight="bold">q0</text>
  <line x1="78" y1="88" x2="122" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="100" y="79" text-anchor="middle" font-size="10">任意→1,S</text>
  <circle cx="142" cy="88" r="18" class="node"/><text x="142" y="92" text-anchor="middle" font-size="12" font-weight="bold">q1</text>
  <line x1="160" y1="88" x2="206" y2="88" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="183" y="79" text-anchor="middle" font-size="10">0→0,S</text>
  <circle cx="228" cy="88" r="18" class="node hl"/><circle cx="228" cy="88" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="228" y="92" text-anchor="middle" font-size="12" font-weight="bold">h</text>
  <text x="140" y="132" text-anchor="middle" font-size="10.5" class="atxt">到 q1 时当前格已被改成 1，永远触发不了 0→0</text>
  <rect x="288" y="8" width="264" height="139" rx="8" class="box"/>
  <text x="420" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">D 的反例：每态都有路去 h，仍可死循环</text>
  <line x1="308" y1="92" x2="336" y2="92" class="arrow" marker-end="url(#arr-q13)"/>
  <circle cx="358" cy="92" r="18" class="node"/><text x="358" y="96" text-anchor="middle" font-size="12" font-weight="bold">q0</text>
  <path d="M 347 76 C 336 44, 380 44, 369 76" fill="none" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="358" y="47" text-anchor="middle" font-size="10">0→0, S</text>
  <line x1="376" y1="92" x2="462" y2="92" class="arrow" marker-end="url(#arr-q13)"/>
  <text x="419" y="83" text-anchor="middle" font-size="10">1→1, S</text>
  <circle cx="484" cy="92" r="18" class="node hl"/><circle cx="484" cy="92" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/>
  <text x="484" y="96" text-anchor="middle" font-size="12" font-weight="bold">h</text>
  <text x="420" y="132" text-anchor="middle" font-size="10.5" class="atxt">输入开头是 0 时一直在 q0 原地死循环</text>
</svg></div>

**逐项辨析（答案：A、C）**：
1. **A 对**：图上压根连不到 $H$，实际运行绝不可能进入 $H$（注意：这台不停机的机器仍半判定空语言 $\emptyset$）。
2. **B 错（见上左图）**：状态图有边连通不代表纸带条件能同时满足——例如把当前格改成 `1` 原地不动后，下一条边要求读 `0`，任何输入都走不通这条路。
3. **C 对**：状态数有限且无任何环，每走一步进入新状态，有限步后必然停机。
4. **D 错（见上右图）**：每个状态都有路去 $H$，不妨碍机器遇 `0` 时卡死在 `q0` 的自环里。

> 对应练习：页底第 2 题与 [第二次小测原卷](./quiz2) 第 13、14、19 题（停机路径 / 二进制加 1 / $X^k a$ 翻倍机读图）。

### 1.2 基本组合机与 Copy / Shift（朋辈 1.2）

构造较复杂的图灵机时，先定义几种基础子机，再按顺序用箭头连接。前一台子机停机后，根据当前格字符决定进入哪一台子机。

| 记号 | 动作定义 | 对 `▷ ⊔ a̲ b ⊔` 执行后的结果 |
| :--- | :--- | :--- |
| $M_a$（简记 $a$） | 当前格写入 `a`；若位于左端标记 $\triangleright$，先右移一格再写入 | 当前格变为 `a`，读写头不移动 |
| $L$ / $R$ | 左移一格（位于 $\triangleright$ 时不动）/ 右移一格 | $R$ 后变为 `▷ ⊔ a b̲ ⊔` |
| $L_\sqcup$ / $R_\sqcup$ | 向左/右**至少移一格**，停在第一个空格 $\sqcup$ 上 | $R_\sqcup$ 后停在 `▷ ⊔ a b ⊔̲` |
| $L_{\bar\sqcup}$ / $R_{\bar\sqcup}$ | 向左/右**至少移一格**，停在第一个非空字符上 | 在右侧空格执行 $L_{\bar\sqcup}$ 停在 `b` |

**Copy 复制机 $C$**（将 `⊔ab⊔̲` 变为 `⊔ab⊔ab⊔̲`，中间隔一格空格）：
1. 执行 $L_\sqcup$ 回到最左空格，再执行 $R$ 指向 `a`。
2. 记住当前字符 `a`，并把该格暂改为空格 $\sqcup$ 作为位置标记（纸带变为 `⊔ ⊔̲ b ⊔ ⊔`）。
3. 执行 $R_\sqcup^2$ 跨过两道空格，在副本末尾写入 `a`（纸带变为 `⊔ ⊔ b ⊔ a̲ ⊔`）。
4. 执行 $L_\sqcup^2$ 跨回两道空格，找回刚才暂擦的位置并恢复 `a`（纸带变为 `⊔ a̲ b ⊔ a ⊔`）。
5. 执行 $R$ 处理下一个字符 `b`；遇空格说明复制完成，最后执行 $R_\sqcup$ 停在副本右侧空格。

**Shift 右移机 $S_\to$**（将 `⊔ab⊔̲` 整体右移一格变为 `⊔⊔ab⊔̲`）：
1. 必须**从右向左搬移**：如果先将 `a` 写到右邻格，会覆盖尚未搬移的 `b`。
2. 从右侧空格出发，每轮执行 $L$ 读左邻字符（先读 `b`），再 $R$ 写到右邻格，再 $L$ 回到原格。
3. 继续向左依次搬移 `a`；到达左端空格后，把旧首字符位置擦成空格，最后执行 $R_\sqcup$ 停在新串右侧空格。

## 2. 无限制文法、REC vs R.E. 与经典 $a^n b^n c^n$ 排错 {#判定-recursive-与半判定-r-e-的核心边界}

### 真题引入 · 判定 vs 半判定与交错模拟（Quiz 2 第 16 题）

> 图灵机 $M$ 恰好在语言 $L \subseteq \{0,1\}^*$ 的所有串上停机（即 $M$ 半判定 $L$）。令 $c(n) = \lvert\{w \in L : \lvert w\rvert = n\}\rvert$ 表示 $L$ 中长度为 $n$ 的串的个数。以下两个推论哪些恒成立？
>
> 1. 若 $L$ 可判定（REC），则 $c(n)$ 可计算；
> 2. 若 $c(n)$ 可计算，则 $L$ 可判定（REC）。

#### 从这道题搞懂判定（REC）与半判定（R.E.）的核心区别

- **半判定（R.E. / Recursively Enumerable）**：对属于 $L$ 的串，机器一定在有限步内停机接受；但对**不属于 $L$ 的串**，机器可能拒收，也可能**永远死循环不停机**。
- **判定（REC / Recursive / Decidable）**：无论输入属不属于 $L$，机器都在有限步内停机，明确进入接受态 $y$ 或拒绝态 $n$。

**解题流程（两条均成立）**：
1. **推论 1 成立**：已知 $L$ 有总停机判定器。输入 $n$ 后，逐一将 $\{0,1\}^n$ 中的全部 $2^n$ 个串交给判定器运行，统计回答“接受”的个数，即为 $c(n)$。
2. **推论 2 成立（交错模拟 / Dovetailing）**：
   - 给定待测串 $x$，先计算长度 $n = \lvert x\rvert$ 与目标个数 $k = c(n)$；若 $k = 0$，直接拒收。
   - 列出 $\{0,1\}^n$ 的全部 $2^n$ 个串。不能依次等待单个串跑完，否则遇到非成员串会死循环卡死。
   - 改为**交错模拟**：第 1 轮把所有 $2^n$ 个串在 $M$ 上各运行 1 步，第 2 轮各运行 2 步，依此类推。
   - 一旦凑满 $k$ 个停机接受的串，说明长度为 $n$ 的所有成员已全部找到。检查 $x$ 是否在其中即可停机输出答案。

#### REC 与 R.E. 完整对比表

| 维度 | 递归语言（REC / Decidable） | 递归可枚举语言（R.E. / Semidecidable） |
| :--- | :--- | :--- |
| 停机行为 | $w\in L \to y$，$w\notin L \to n$（**总停机**） | $w\in L \to$ 接受，$w\notin L \to$ 拒绝或**死循环 $\uparrow$** |
| 封闭运算 | $\cup, \cap, \cdot, *, \text{补}, \text{差}, \oplus$ 全封闭 | $\cup, \cap, \cdot, *$ 封闭；**补、差、$\oplus$ 不封闭**（$L\in\text{REC}\iff L,\overline{L}\in\text{R.E.}$） |
| 合并多台机器 | 判定器可顺序组合、可反转 $y/n$ | 并集必须**交错模拟**；**交集可串行**；绝不可互换接受/拒绝态求补 |

> 对应练习：[第二次小测原卷](./quiz2) 第 16、17 题（$c(n)$ 交错模拟与 REC / R.E. 构造辨析）。

### 2.1 例 4.2.1 判定 $a^n b^n c^n$ 经典排错 & 无限制文法（朋辈 1.3）

::: warning 朋辈例 4.2.1 经典排错：判定 $a^n b^n c^n$ 为什么初版会误接受 `abcabc`？
- **初版错误思路**：每轮从左扫一个 `a` 改成 `d`、扫一个 `b` 改成 `d`、扫一个 `c` 改成 `d`，然后立刻 $L_\sqcup$ 回到最左开启下一轮。对 **`abcabc`**，第一轮划掉前三个 `abc` 后没检查后面就回去了，第二轮又划掉后三个 `abc`，结果错误接受！
- **修正方法**：每轮划掉一个 `c` 后**不能马上回头**，必须继续向右扫描检查剩余部分只能含 `c` 和 `d`（一旦遇到 `a` 或 `b` 立刻进拒绝态 `n`），扫到右端 $\sqcup$ 后才 $L_\sqcup$ 回到最左！（对应页底第 8 题。）
:::

- **无限制文法（Unrestricted Grammar）**：由四元组 $G = (V, \Sigma, R, S)$ 定义。
  - $V$ 为全部符号集，$\Sigma \subseteq V$ 为终结符集，$S \in V - \Sigma$ 为起始符，$R$ 为产生式集。
  - 每条规则 $\alpha \to \beta$ 允许左部 $\alpha$ 为任意含至少一个非终结符的字符串，右部 $\beta$ 可以为空串 $e$。
- **等价定理**：语言 $L$ 可由无限制文法生成 $\iff L$ 是 **R.E. 语言**（对应页底第 1 题）。
- **例 4.6.2（生成 $\{a^n b^n c^n : n\ge 1\}$ 三步走）**：
  1. 生成等量大写串：$S \to ABCS \mid T_c$；
  2. 冒泡调序：$CA \to AC,\ BA \to AB,\ CB \to BC$（把所有 $A$ 排前、$B$ 排中、$C$ 排后）；
  3. 标志位从右向左转小写：$CT_c \to T_c c \mid T_b c$，$BT_b \to T_b b \mid T_a b$，$AT_a \to T_a a$，$T_a \to e$。

## 3. 数值函数、原始递归完整积木库与 $\mu$-递归 {#无限制文法、原始递归函数与-递归函数}

### 真题引入 · 原始递归构造与 $\mu$-递归边界（24–25 / 25–26 期末回忆）

> 完成以下两题：
>
> 1. **证明题**：证明 $f(m,n) = \lfloor m^{1/n}\rfloor$（$n \ge 1$；$n=0$ 时取 $0$）是原始递归函数（PR）。
> 2. **判断题**：任何能被图灵机对所有输入停机计算的自然数函数，都是原始递归函数吗？

#### 从这两题进入原始递归（PR）积木体系

**原始递归函数（Primitive Recursive, PR）** 由**三类基本函数**和**两种构造运算**有限次组合得到：
- **三类基本函数**：零函数 $\text{zero}_k(\vec{x})=0$、投影函数 $\text{id}_{k,j}(\vec{x})=x_j$、后继函数 $\text{succ}(n)=n+1$。
- **两种构造运算**：**复合**（函数嵌套调用）与**原始递归**（给定初值 $f(\vec{x},0)=g(\vec{x})$ 和递推 $f(\vec{x},m+1)=h(\vec{x},m,f(\vec{x},m))$）。
- **核心特点**：原始递归的迭代次数 $m$ 在运行前已确定，因此所有 PR 函数必然对一切输入停机。

考试证明某函数是 PR 时，不需要从零搭起，可以直接组合下面**完整积木库**（均已证为 PR）：

| 类别 | 可直接调用的 PR 积木 |
| :--- | :--- |
| **算术** | `plus`, `mult`, `exp`（幂 $x^n$）, `fact`；前驱 `pred(0)=0, pred(n+1)=n`；截断减法 `m ∼ n = max(m−n, 0)`；`min(m,n) = m ∼ (m∼n)`；`max(m,n) = m + (n∼m)`；`\|m−n\| = (m∼n) + (n∼m)` |
| **谓词与分段** | `iszero(0)=1, iszero(n+1)=0`；`sgn(n) = 1 ∼ iszero(n)`；`ge(m,n) = iszero(n∼m)`；`eq(m,n) = ge(m,n)·ge(n,m)`；逻辑 `¬p = 1∼p`、`p∧q = p·q`、`p∨q = sgn(p+q)`；**分段** `f(x) = p(x)g(x) + (1∼p(x))h(x)` |
| **除法与取位** | 余数 `rem(m,n)`、整数商 `div(m,n)`；$p$ 进制从右第 $k$ 位 `digit(k,n,p) = div(rem(n, pᵏ), pᵏ∼¹)` |
| **有界求和/积/最小化** | 有界求和 $\sum_{i=0}^{B(\vec{x})} f(\vec{x},i)$、有界求积、有界量词；**有界最小化** $\mu x \le B\,[P(x)]$（在上界 $B$ 内找使条件 $P$ 成立的最小自然数 $x$）；整除 `divides(d,n)`、**素数判断** `prime(n)` |

**回到真题 1（证明 $\lfloor m^{1/n}\rfloor$ 是 PR）**：
1. 先用 `exp`（对 $n$ 做原始递归：$\text{exp}(x,0)=1,\ \text{exp}(x,n+1)=\text{mult}(\text{exp}(x,n), x)$）搭出 $x^n$；
2. 用截断减法和 `sgn` 搭出谓词 $P(x,m,n) \equiv [(x+1)^n > m]$（即 $\text{sgn}(\text{exp}(x+1, n) \sim m) = 1$）；
3. 套用**有界最小化** $g(m,n) = \mu x \le m\,[P(x,m,n)]$：因为 $\lfloor m^{1/n}\rfloor \le m$，在 $0 \dots m$ 内找到的第一个满足 $(x+1)^n > m$ 的 $x$ 恰好就是 $\lfloor m^{1/n}\rfloor$；最后用分段谓词 `iszero(n)` 在 $n=0$ 时置 $0$，全程仅使用 PR 封闭运算，证毕！

#### 回到真题 2：为什么引入 $\mu$-递归，且 PR 严格弱于全可计算？

- **最小化算子（无界搜索）**：$f(\vec{x}) = \mu m[g(\vec{x}, m) = 1]$，表示寻找满足条件的最小自然数 $m$，不预设搜索上界。若对所有 $\vec{x}$ 都存在这样的 $m$，称 $g$ **可最小化**。
- **$\mu$-递归函数**：在 PR 基础上加入对可最小化函数的最小化运算。它与**图灵机全可计算函数（REC）完全等价**。
- **真题 2 答案：错。**
  1. 每个一元 PR 函数的定义式都是有限字符串，因此全部一元 PR 函数只有**可数个**，可排成 $f_0, f_1, f_2, \dots$。
  2. 定义对角线函数 $g(n) = f_n(n) + 1$。该函数可由图灵机全计算（属于 $\mu$-递归），但与每个 $f_k$ 在输入 $k$ 处都不同，因此不属于 PR（另一经典反例是 Ackermann 函数）。
  3. 数量边界：所有数值函数 $\mathbb{N}\to\mathbb{N}$ 不可数，而 $\mu$-递归函数只有可数个。

> 对应练习：页底第 3、4 题 + [专题刷题页 · 三带 UTM 与原始递归分步题](./practice#sg-turing)。

## 4. 图灵机扩展、RAM、NTM 与课堂高频辨析 {#图灵机扩展、ntm-与多带模拟时间代价}

### 真题引入 · 扩展模型等价性与时间代价（Quiz 2 第 18、20 题 & 25–26 回忆）

> 判断以下关于图灵机变形模型的说法：
>
> 1. 多带图灵机、双向无限带图灵机、单带多读写头图灵机在**计算能力**上都与标准单带图灵机等价；
> 2. 计算能力等价意味着两台机器的**运行时间**也相同；
> 3. 如果限制图灵机读写头永远不能向左移动，它还能识别所有递归语言吗？

**结论**：
1. **第 1 句对**：多带、双向带、多头等扩展模型与单带图灵机计算能力等价。
2. **第 2 句错**：计算能力等价不代表时间等价。2 带图灵机运行 $t$ 步，单带模拟代价为 $O(t(\lvert x\rvert+t))$（例如 $t=n^2,\ \lvert x\rvert\le n^3$ 时为 $\Theta(n^5)$）。
3. **第 3 句错**：读写头不能左移时，写入的符号无法回头重读，模型退化为只读单向扫描的**正则语言**。

| 扩展模型 | 模拟回标准单带 TM 的核心构造 | 关键考法 |
| :--- | :--- | :--- |
| **$k$-带 TM** | 单带划成 **$2k$ 条轨道**（$k$ 条存内容 + $k$ 条 0/1 标读写头位置） | 单带模拟时间代价 **$O(t(\lvert x\rvert + t))$**（Quiz 2 Q20：输入 $\le n^3, t=n^2 \Rightarrow \Theta(n^5)$；头限前 $n$ 格 $\Rightarrow \Theta(n^3)$） |
| **三带通用图灵机（UTM）**（24–25 期末） | 带 1 模拟目标机 $M$ 的纸带编码并标头位；带 2 存 $M$ 的转移表编码 `"M"`；带 3 存 $M$ 当前状态编码 | 单步循环：读带 1 格符与带 3 状态 $\to$ 查带 2 转移表 $\to$ 更新带 1/带 3；分离程序与硬件 |
| **双向无限带** | 从原点对折，等价于 **2-带 TM** | 能力等价 |
| **$k$-读写头单带** | 划成 **$k+1$ 条轨道**（1 条数据 + $k$ 条头标记） | 能力等价 |
| **二维纸带** | 从左上角沿**反对角线编号**映射到一维带 | 能力等价 |
| **随机访问机（RAM）**（朋辈 1.5） | $k$ 个寄存器 + 指令序列 $\Pi$，用 **$k+3$ 带 TM** 模拟（带 1 输入输出、带 2 存内存对 $(i, E(a_i))$、带 3..$k+2$ 存 $k$ 寄存器、带 $k+3$ 临时寄存器） | 证明现代冯·诺依曼计算机的能力上限就是图灵机 |
| **非确定性 TM（NTM）**（朋辈 1.6） | **3-带 DTM + 迭代加深 / BFS**（带 1 存原输入、带 2 模拟带、带 3 决策地址带；**绝不能用 DFS**，防死循环分支卡死） | 区分三种任务：半判定（存一停机）、判定（**全停**且存一接受）、算函数（**全停且输出一致**） |

> 对应练习：页底第 5、6、7 题、[第二次小测原卷](./quiz2) 第 18、20 题 + [专题刷题页 · 三带 UTM 与原始递归分步题](./practice#sg-turing)。

::: tip 本章回听定位（2026-11-28 朋辈辅学 · 1:05:05）
- `01:05` 图灵机定义 · `05:15` 操作实例（Copy/Shift 等） · `10:02` 无限制文法 · `14:41` 判定、半判定与递归语言 · `18:18` 构造判定器 · `23:24` 原始递归函数 · `34:15` $\mu$-递归函数 · `40:16` 多带机等价性 · `45:36` 其他模型的等价模拟（另见 `2026-10-24` 前瞻 `25:35` 可计算性、`36:21` 等价模型与函数）。
:::

<SectionPractice section="turing" />
