# 有限自动机与正则语言

::: info 本章核心清单
1. 熟练区分 **DFA（确定性有限自动机）** 与 **NFA（非确定性有限自动机）** 的转移定义，掌握**模 $k$ 余数自动机**的设计与列表验证法。
2. 零失误完成 **$\varepsilon$-闭包 $E(q)$** 计算、**NFA 转 DFA（子集构造法 Subset Construction）**、以及 **FA 转正则表达式（GFA 删节点法）**。
3. 掌握正则语言的**全部封闭运算**（并、连接、星号、补、交、差、逆序），以及利用封闭性反证非正则的套路。
4. 精确记住**正则泵引理（Pumping Lemma）的量词顺序**与构造反例串的技巧，识破“存在性写法”的伪非正则陷阱。
:::

## DFA、NFA 与余数自动机模型

> **一句话记住**：DFA 每步“每个状态 × 每个字符”恰有一条唯一出边；NFA 允许空移动（$\varepsilon$-move）、多条出边或零条出边，但二者表达能力**完全等价**。

**有限自动机（Finite Automaton, FA）**是计算理论中最基础的“只有有限内存（即有限个状态）”的识别器。它没有外部栈或纸带，只能靠当前所处的状态来记住“之前读过的信息摘要”。

- **DFA（Deterministic Finite Automaton）**五元组 $M = (K, \Sigma, \delta, s, F)$：
  - $K$：有限状态集；$\Sigma$：输入字母表；$s \in K$：起始状态；$F \subseteq K$：接受状态集。
  - **转移函数** $\delta: K \times \Sigma \to K$（每个状态对每个输入字符**必须有且仅有 1 条**出边）。
  - **格局（Configuration）** $(q, w) \in K \times \Sigma^*$：当前在状态 $q$，还剩字符串 $w$ 未读。空串 $e$ 被 DFA 接受 $\iff s \in F$。
- **NFA（Nondeterministic Finite Automaton）**五元组 $M = (K, \Sigma, \Delta, s, F)$：
  - 转移从函数变成了**转移关系** $\Delta \subseteq K \times (\Sigma \cup \{e\}) \times K$，允许不耗字符的**空移动（$e$-move / $\varepsilon$-move）**、允许一个字符走向多个状态、也允许缺失出边（该分支直接死亡）。
  - **接受条件**：**只要存在至少一条路径**把 $w$ 读完并停在某个 $q \in F$，就接受 $w$；**拒绝条件**是**所有路径**都无法在读完 $w$ 时停在 $F$。

### 经典考题：二进制模 $k$ 余数自动机（Quiz 1 第 2 题）

设计一个从高位到低位读取二进制串、接受“非空且数值模 3 余 1”的最小 DFA。为什么只需 3 个状态？因为只需要记住“目前为止读过的数值模 3 的余数”$q_0, q_1, q_2$（若空串不被接受且允许前导 0，需注意初态若为 $q_0$，则 $q_0$ 不能是接受态；本题接受余 1 即 $F=\{q_1\}$，自然自动排除了空串和全 0 串！）。

读入下一位 $b \in \{0,1\}$ 时，新余数满足 $r_{\text{new}} = (2r + b) \bmod 3$：

| 当前状态（余数） | 读 `0` 后（$2r \bmod 3$） | 读 `1` 后（$(2r+1) \bmod 3$） |
| :--- | :--- | :--- |
| $q_0$（初态） | $q_0$ | $q_1$ |
| $q_1$（接受态） | $q_2$ | $q_0$ |
| $q_2$ | $q_1$ | $q_2$ |

观察该表可立刻得出 Quiz 1 第 2 题的所有性质：
- 对任意固定符号 `0` 或 `1`，列中三个下一状态互不相同（因为 $\gcd(2,3)=1$，乘 2 在模 3 下是双射），故没有两个不同状态在同字符下转到同一状态；
- 从任意状态读 `00`：余数变为 $4r \equiv r \pmod 3$（回到原状态）；读 `11`：余数变为 $4r + 3 \equiv r \pmod 3$（**也回到原状态**！）。

```mermaid
stateDiagram-v2
  [*] --> q0
  q0 --> q0 : 0
  q0 --> q1 : 1
  q1 --> q2 : 0
  q1 --> q0 : 1
  q2 --> q1 : 0
  q2 --> q2 : 1
  state "q1 (接受态)" as q1
```

## $\varepsilon$-闭包与子集构造法（NFA → DFA）

> **一句话记住**：DFA 的每个状态就是 NFA 此时“可能同时身处的状态子集”；求初态先算 $E(s)$，每走一步字符 $a$ 后**千万别忘再套一次 $E(\cdot)$**！

为什么 NFA 不能超过 DFA？因为 NFA 只有 $|K|$ 个状态，它在任何时刻可能同时处于的状态集合只是 $K$ 的一个子集，而子集总数至多 $2^{|K|}$ 个（有限！）。把每个子集当成 DFA 的一个“超级状态”，就得到了**子集构造法（Subset Construction）**。

核心公式（Lewis & Papadimitriou 课本记法）：
1. **$\varepsilon$-闭包** $E(q) = \{p \in K : (q, e) \vdash_M^* (p, e)\}$：从 $q$ 出发**只走 0 步或多步空移动**能到达的所有状态（**一定包含 $q$ 自身**！）。对集合 $S$，$E(S) = \bigcup_{q \in S} E(q)$。
2. **新初态**：$s' = E(s)$。
3. **新转移函数**：对任意子集 $Q \subseteq K$ 和输入符号 $a \in \Sigma$：
   $$\delta'(Q, a) = \bigcup \{ E(p) : \exists q \in Q,\ (q, a, p) \in \Delta \}$$
   （口诀：**先在集合里找能走 $a$ 边到的点，再对结果取 $\varepsilon$-闭包**；若无出边则转到**空集死状态** $\emptyset$，且 $\delta'(\emptyset, a) = \emptyset$。）
4. **新接受态**：$F' = \{ Q \in K' : Q \cap F \neq \emptyset \}$（只要子集里**包含至少一个**原 NFA 接受态，整个子集就是 DFA 接受态）。

<Walkthrough title="子集构造四步演练：带 ε-边的 NFA 转完整 DFA" :steps="[
  '原 NFA：s=q0，F={q2}，转移有 (q0,ε,q1)、(q0,0,q0)、(q1,1,q2)、(q2,0,q2)。先算每个点的 ε-闭包：E(q0)={q0,q1}，E(q1)={q1}，E(q2)={q2}。',
  '步骤 1（定初态）：DFA 初态为 E(q0) = {q0, q1}。因不含 q2，不是接受态。',
  '步骤 2（展开 {q0, q1}）：读 0 → 仅 q0 走到 q0 → E(q0)={q0,q1}（自环）；读 1 → 仅 q1 走到 q2 → E(q2)={q2}（新状态，含 q2 为接受态）。',
  '步骤 3（展开 {q2} 与死状态 ∅）：{q2} 读 0 → {q2}，读 1 → 无出边进入 ∅；∅ 对 0、1 均自环。共 3 个可达状态，完整 DFA 构造完毕。'
]">
<div class="dia"><svg viewBox="0 0 560 190" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-reg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <text x="16" y="22" class="atxt" font-size="13" font-weight="bold">NFA → DFA 可达状态演化</text>
  <g data-show="1-" data-hl="1">
    <rect x="16" y="38" width="140" height="44" rx="8" class="box"/>
    <text x="86" y="57" text-anchor="middle" font-size="12" font-weight="bold">E(q0) = {q0, q1}</text>
    <text x="86" y="73" text-anchor="middle" font-size="11">E(q1)={q1}, E(q2)={q2}</text>
  </g>
  <g data-show="2-" data-hl="2">
    <rect x="190" y="38" width="95" height="44" rx="8" class="node"/>
    <text x="237" y="65" text-anchor="middle" font-size="13" font-weight="bold">{q0, q1}</text>
    <line x1="164" y1="60" x2="188" y2="60" class="arrow" marker-end="url(#arr-reg)"/>
  </g>
  <g data-show="3-" data-hl="3">
    <path d="M 220 38 C 210 10, 265 10, 255 38" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="237" y="14" text-anchor="middle" font-size="11">0</text>
    <line x1="285" y1="60" x2="345" y2="60" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="315" y="52" text-anchor="middle" font-size="11">1</text>
    <rect x="348" y="38" width="76" height="44" rx="8" class="hl"/>
    <rect x="352" y="42" width="68" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text x="386" y="65" text-anchor="middle" font-size="13" font-weight="bold">{q2}</text>
  </g>
  <g data-show="4-" data-hl="4">
    <path d="M 370 38 C 360 10, 412 10, 402 38" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="386" y="14" text-anchor="middle" font-size="11">0</text>
    <line x1="424" y1="60" x2="474" y2="60" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="449" y="52" text-anchor="middle" font-size="11">1</text>
    <rect x="476" y="38" width="64" height="44" rx="8" class="wn"/>
    <text x="508" y="65" text-anchor="middle" font-size="13" font-weight="bold">∅</text>
    <path d="M 494 82 C 484 114, 532 114, 522 82" fill="none" class="arrow" marker-end="url(#arr-reg)"/>
    <text x="508" y="122" text-anchor="middle" font-size="11">0, 1</text>
  </g>
  <g data-show="1-">
    <rect x="16" y="138" width="524" height="38" rx="6" class="box"/>
    <text x="278" y="161" text-anchor="middle" font-size="12">Quiz 1 第 11–12 题速解技巧：只从 E(s) BFS 展开可达子集，记得算上可能出现的空集状态 ∅！</text>
  </g>
</svg></div>
</Walkthrough>

::: danger 高频陷阱：子集构造中的两大失分点
1. **漏算空集死状态 $\emptyset$**：题目问“complete DFA（完整 DFA）有多少个可达状态”时，只要某个可达子集对某个字符没有出边，就会产生 $\emptyset$ 这个新状态，一定要计入总数！
2. **补集构造不能直接在 NFA 上反转接受态**：求 $\overline{L(M)}$ 必须先转成**完整 DFA**（包含死状态 $\emptyset$），再把 $F$ 换成 $K \setminus F$。若直接在 NFA 上把 $F$ 和 $K\setminus F$ 互换，一个串可能同时有一条路进 $F$、另一条路进 $K\setminus F$，导致原 NFA 和反转 NFA 都接受它！
:::

## 正则表达式、GFA 删节点法与语义等价

> **一句话记住**：正则表达式用“$\emptyset, e, a$”三块积木和“$\cup$、连接、$*$”三种胶水搭出全部正则语言；FA 转正则表达式靠 **GFA 删节点法**，表达式判等价靠**翻译自然语言 + 找最短区分串**。

### GFA（广义有限自动机）删节点法（Quiz 1 第 8 题）

要把任意 DFA/NFA 转为正则表达式，先做两步规范化得到 **GFA（Generalized Finite Automaton）**：
1. 新建唯一初态 $s_{\text{new}}$ 连一条 $e$ 边到原初态（保证**没有边进入新初态**）；
2. 新建唯一终态 $f_{\text{new}}$，由原所有接受态各连一条 $e$ 边指向它（保证**没有边离开新终态**）。

然后逐个删除除 $s_{\text{new}}, f_{\text{new}}$ 外的中间节点 $q_{\text{rip}}$：对每一对入边起点 $q_i$ 和出边终点 $q_j$，把原来直接边 $R_{ij}$ 更新为：
$$R_{ij}^{\text{new}} = R_{ij} \cup R_{i,\text{rip}} (R_{\text{rip},\text{rip}})^* R_{\text{rip},j}$$
（直觉：要么不经过被删点走老路 $R_{ij}$，要么先走到被删点、在其自环上绕 0 次或多次、再走到 $q_j$。）

### 正则表达式语义与高频等价坑（Quiz 1 第 5、6、19、20 题）

- **$(a^*b^*)^*$ 包含 $ba$ 吗？包含！** 外层星号允许拼两次：第一次取 $a^0 b^1 = b$，第二次取 $a^1 b^0 = a$，拼得 $ba$。实际上 $(a^*b^*)^* = (a \cup b)^*$！
- **$(ab)^*a$ 与 $a(ba)^*$ 等价吗？等价！** 两者都表示以 $a$ 开头、以 $a$ 结尾且 $a, b$ 严格交替的串。
- **对比 $r = (a \cup bb)^*$ 与 $s = a^*(ba^*ba^*)^*$（Quiz 1 第 19 题）**：$r$ 要求所有 $b$ 必须**成对相邻**；$s$ 只要求 $b$ 的**总数是偶数**（允许被 $a$ 隔开）。最短区分串是 `bab`（长度 **3**，属于 $s$ 不属于 $r$）。
- **对比 $r = (b \cup ab)^*aa(b \cup ba)^*$ 与 $s = (a \cup b)^*aa(a \cup b)^*$（Quiz 1 第 20 题）**：$s$ 是“至少含一个 `aa` 子串”；$r$ 左半部分不允许出现 `aa`、右半部分也不允许出现 `aa`，即“**恰好**只出现一次 `aa`”（且不能有 `aaa`）。最短区分串是 `aaa`（长度 **3**，属于 $s$ 不属于 $r$；注意 `aa` 两者都含！）。

## 正则语言的封闭性与证明正则 / 非正则

> **一句话记住**：正则语言对**并、连接、星号、补、交、差、逆序**全部封闭；但对**无穷并**和**取任意子集**不封闭！

| 证明目标 | 三大武器 | 实战要点 |
| :--- | :--- | :--- |
| **证明 $L$ 是正则语言** | 1. 构造 DFA / NFA<br>2. 写出正则表达式<br>3. 用已知正则语言经**有限次**封闭运算合成 | **警惕“存在性伪非正则”陷阱**：如 $L = \{w v w^R : w \in \{a,b\}^+,\ v \in \{a,b\}^*\}$，只需取 $|w|=1$（首尾字符相同），即 $a(a\cup b)^*a \cup b(a\cup b)^*b$，是**正则**的！同理 $\{1^k y : y \text{ 含至少 } k \text{ 个 } 1,\ k\ge 1\} = 1(0\cup 1)^*1(0\cup 1)^*$ 也是**正则**的！ |
| **证明 $L$ 非正则** | 1. **正则泵引理**反证<br>2. **封闭性反推**：假设 $L$ 正则，与某个简单正则语言取交或取补，推出 $\{a^n b^n\}$ 正则而矛盾 | 例如证 $E = \{w : \#_a(w)=\#_b(w)\}$ 非正则：直接泵较繁琐，取交 $E \cap a^*b^* = \{a^n b^n\}$ 一步秒杀！又如证 $F = \{w : \#_a(w)\neq \#_b(w)\}$ 非正则：对其取补即得 $E$！ |

### 正则泵引理（Pumping Lemma for Regular Languages）精确表述

若 $L$ 是正则语言，则：
$$\exists p \ge 1,\quad \forall w \in L\ (|w| \ge p),\quad \exists x,y,z\ (w = xyz,\ |xy| \le p,\ |y| \ge 1),\quad \forall i \ge 0,\ xy^i z \in L.$$

**量词顺序口诀（Quiz 1 第 16 题）**：**存在 $p$ → 任意长串 $w$ → 存在切分 $xyz$ → 任意重复次数 $i$**（$\exists p\ \forall w\ \exists xyz\ \forall i$）。
- 切分 $xyz$ 可以依赖于 $w$，但**绝不能依赖于 $i$**（同一切分必须对所有 $i \ge 0$ 同时成立）；
- $p$ 只能依赖于语言 $L$，**绝不能依赖于 $w$**；
- 泵引理只是正则语言的**必要条件，不是充分条件**！（某些非正则语言也可能满足泵引理，所以**绝对不能**用泵引理去证明一个语言是正则的！）

### 经典泵引理反证模板（以“奇数长且正中为 $a$”为例，Quiz 1 第 18 题）

1. **反设**：设 $L$ 正则，则存在泵长度 $p \ge 1$。
2. **选串**：令 $w = b^p a b^p$。显然 $w \in L$ 且 $|w| = 2p+1 \ge p$。
3. **锁定 $y$**：任意满足 $|xy|\le p$ 且 $|y|\ge 1$ 的切分 $w=xyz$，由于前 $p$ 个字符全是 $b$，必有 $y = b^k$（$1 \le k \le p$）。
4. **取 $i$ 导出矛盾**：取 $i=0$（或 $i=2$），得 $xy^0 z = b^{p-k} a b^p$。左边 $b$ 少于右边，若长度仍为奇数则正中字符已变为 $b$（若为偶数直接不在 $L$ 中），故 $xy^0 z \notin L$，矛盾！

::: danger 高频陷阱：别忘了“含子串 01 与 10 数量相等”其实是正则语言！
2025–2026 期末回忆题：$L_1 = \{w \in \{0,1\}^* : \#_{01}(w) = \#_{10}(w)\}$。直觉以为要无限计数？错！每从 `0` 切到 `1` 产生一个 `01`，再切回 `0` 产生一个 `10`——两者数量相等**当且仅当首字符等于末字符**（再加上空串和单字符串），只需要 5 个状态的 DFA 就能识别，是**正则语言**！
:::

<SectionPractice section="regular" />
