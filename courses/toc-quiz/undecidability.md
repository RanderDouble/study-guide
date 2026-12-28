# 判定问题、归约与复杂性概览

## 1. 把图灵机当成输入：有界检测、通用图灵机与停机问题 {#church–turing-论题与通用图灵机-utm}

### 真题引入 · 给定一台图灵机的代码，能提前判断它会走超 100 格吗？（Quiz 2 第 15 题）

> Given the encoding $\langle M\rangle$ of an arbitrary Turing machine $M$, does there exist a decider (an always-halting Turing machine) that determines whether $M$ visits more than 100 tape cells when run on the empty input?
>
> - **A.** Yes, it is decidable for every $M$.
> - **B.** No, it is undecidable.
> - **C.** It is only semidecidable (R.E. but not REC).
> - **D.** It is decidable only if $M$ is guaranteed to halt.

#### 先逐项读懂题干里的四个概念

1. **图灵机编码（encoding）$\langle M\rangle$**：把一台图灵机 $M$ 的全部状态和转移规则按固定格式写成一串普通字符（例如二进制串）。因为编码本身就是普通字符串，所以**另一台图灵机可以把 $\langle M\rangle$ 当作输入读进纸带，再按里面的规则一步步模拟 $M$ 的运行**。
2. **空输入（empty input）**：纸带初始除了左端标记 $\triangleright$ 外全是空格 $\sqcup$，只让 $M$ 从初始状态开始运行。
3. **总停机的图灵机 / 可判定（decider / decidable, REC）**：无论收到哪台机器的编码 $\langle M\rangle$，这台判断机都必须在**有限步内停机**，给出明确的“是（accept）”或“否（reject）”，绝不能自己卡进死循环。
4. **只能半判定（semidecidable, R.E.）**：答案是“是”时必在有限步停机回答“是”；答案是“否”时允许一直运行不停机。

#### 怎么构造这台判断机？先看监控流程与极小样例

判断 $M$ 会不会踏入第 101 格，核心是盯住 $M$ 每一步的**配置（configuration）**——即三样东西合在一起：`(当前状态, 读写头所在格号, 已使用格子里的全部字符)`。

<div class="dia"><svg viewBox="0 0 640 182" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-u1-100" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="624" height="166" rx="8" class="box"/>
  <text x="320" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">判断机如何总停机：一步步模拟 M，并记录每步配置</text>
  <rect x="20" y="72" width="76" height="44" rx="7" class="node"/>
  <text x="58" y="91" text-anchor="middle" font-size="11.5" font-weight="bold">输入 ⟨M⟩</text>
  <text x="58" y="106" text-anchor="middle" font-size="10">空输入启动</text>
  <line x1="96" y1="94" x2="124" y2="94" class="arrow" marker-end="url(#arr-u1-100)"/>
  <rect x="126" y="64" width="184" height="60" rx="8" class="node hl"/>
  <text x="218" y="85" text-anchor="middle" font-size="11.5" font-weight="bold">模拟监控机（逐步执行 M）</text>
  <text x="218" y="102" text-anchor="middle" font-size="10">记录每步配置：</text>
  <text x="218" y="116" text-anchor="middle" font-size="10">(状态, 头位, 前 100 格内容)</text>
  <path d="M 310 78 L 354 56" fill="none" class="arrow" marker-end="url(#arr-u1-100)"/>
  <path d="M 310 94 L 354 94" fill="none" class="arrow" marker-end="url(#arr-u1-100)"/>
  <path d="M 310 110 L 354 132" fill="none" class="arrow" marker-end="url(#arr-u1-100)"/>
  <rect x="356" y="40" width="264" height="30" rx="6" class="node hl"/>
  <text x="488" y="59" text-anchor="middle" font-size="10.5" font-weight="bold">① 头踏入第 101 格 → 停机答「是」</text>
  <rect x="356" y="79" width="264" height="30" rx="6" class="node"/>
  <text x="488" y="98" text-anchor="middle" font-size="10.5">② M 在前 100 格内先停机 → 停机答「否」</text>
  <rect x="356" y="118" width="264" height="30" rx="6" class="node wn"/>
  <text x="488" y="137" text-anchor="middle" font-size="10.5" font-weight="bold">③ 配置第 2 次重复 → 必死循环，答「否」</text>
  <text x="320" y="165" text-anchor="middle" font-size="10" class="atxt">确定性图灵机在相同配置下必走相同下一步，重复一次即永不出前 100 格</text>
</svg></div>

**先看一个极小例子理解出口 ③**：把“100 格”缩小成 **2 格**，设机器只有 2 个状态 $\{q_0, q_1\}$、2 种符号 $\{0, \sqcup\}$。前 2 格里一共只有 $2$ 种状态 $\times$ $2$ 种头位 $\times$ $2^2$ 种纸带填法 $= 16$ 种不同配置。如果 $M$ 既不踏入第 3 格、也不停机，最多走 **16 步**后，第 17 步必然撞回前面出现过的某一个完整配置；而确定性图灵机（DTM）在完全相同的配置下，下一步动作完全一样，此后只会一遍遍重复刚才那段循环，**永远不可能再走出前 2 格**。

**推回本题的 100 格（一般性证明）**：
1. 设 $M$ 有 $|K|$ 个状态、$|\Sigma|$ 种纸带符号。只要读写头还没越过第 100 格，所有可能的不同配置总数至多为
   $$N = |K| \cdot 100 \cdot |\Sigma|^{100}.$$
   三个因子分别对应：当前状态（$|K|$ 种）、读写头位置（第 1–100 格共 100 种）、前 100 格的符号组合（每格 $|\Sigma|$ 种，共 $|\Sigma|^{100}$ 种）。
2. 虽然 $N$ 很大，但对一台给定的机器 $M$ 来说，$N$ 是一个**有限常数**。
3. 模拟监控机最多模拟 $N$ 步：由 **鸽巢原理（pigeonhole principle）**，走 $N$ 步共经过 $N + 1$ 个时刻的配置，若既未踏入第 101 格也未停机，必有两个不同时刻配置完全相同并进入死循环，因此出口 ①、②、③ **三者必发生其一**。

因此无论原机器 $M$ 自己停不停机，这台判断机都保证在有限步内停机并给出正确答案，**答案选 A**。

### 图灵机编码 $\langle M\rangle$ 与三带通用图灵机（UTM）

上一题用到了“把图灵机 $M$ 编码成字符串，交给另一台图灵机来模拟”。下面看具体的编码写法和专门负责模拟的通用图灵机（Universal Turing Machine, UTM）。

#### 1. 图灵机标准编码 $\text{“}M\text{”}$ 怎么写？（先看单条规则样例，再看一般规则）

把图灵机的每一条转移规则 $\delta(q, a) = (p, b)$ 写成四元组 $(q, a, p, b)$（依次为：当前状态、扫描符号、下一状态、动作）。

- **具体小例子**：设某台小机器 $M$ 只有 2 个状态 $\{q_0, q_1\}$（1 位二进制即可区分，编为 `q0`、`q1`），符号与移动共 4 种 $\{0, \sqcup, \leftarrow, \rightarrow\}$（2 位二进制即可区分，依次编为 `a00`、`a01`、`a10`、`a11`）。那么规则 $\delta(q_0, 0) = (q_1, \rightarrow)$ 编为 `q0a00q1a11`；把 $M$ 的全部有限条规则按字典序首尾拼接成一条连续字符串，即得 $M$ 的编码串 $\text{“}M\text{”}$（也常写作 $\langle M\rangle$，它只是单个字符串而非语言）。
- **一般编码规则**：
  - 状态用字母 `q` 接等长二进制串编码（位数 $i$ 满足 $2^i \ge |K|$）；
  - 纸带符号与左右移动用字母 `a` 接等长二进制串编码（位数 $j$ 满足 $2^j \ge |\Sigma| + 2$）；
  - 全部转移四元组按字典序首尾拼成一条有限字符串；未出现在第一分量的状态即为停机态（若 $H=\{y,n\}$，约定 $y$ 字典序更小）。

#### 2. 三带通用图灵机（UTM）怎么运行 $\text{“}M\text{”}$？（24–25 期末必考两个时刻）

**通用图灵机（Universal Turing Machine, UTM）** 是一台硬件固定的 3-带图灵机（3-带图灵机本身是标准图灵机的等价扩展模型，选 3-带只为分工清晰，单带机用 6 条轨道即可等价模拟）：输入任何一台图灵机的编码 $\text{“}M\text{”}$ 和输入串 $\text{“}w\text{”}$，它就能按 $\text{“}M\text{”}$ 里的规则逐步模拟 $M(w)$ 的完整运行。

<div class="dia"><svg viewBox="0 0 640 202" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-u1-utm" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="268" height="186" rx="8" class="box"/>
  <text x="142" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">时刻 ①：刚收到输入（尚未装载）</text>
  <text x="24" y="61" font-size="10.5" font-weight="bold">带 1</text>
  <rect x="58" y="44" width="202" height="28" rx="5" class="node hl"/>
  <text x="159" y="62" text-anchor="middle" font-size="11" font-weight="bold">▷ ⊔ "M" "w" ⊔ …</text>
  <text x="24" y="105" font-size="10.5" font-weight="bold">带 2</text>
  <rect x="58" y="88" width="202" height="28" rx="5" class="cell"/>
  <text x="159" y="106" text-anchor="middle" font-size="11">▷ ⊔ …（全空）</text>
  <text x="24" y="149" font-size="10.5" font-weight="bold">带 3</text>
  <rect x="58" y="132" width="202" height="28" rx="5" class="cell"/>
  <text x="159" y="150" text-anchor="middle" font-size="11">▷ ⊔ …（全空）</text>
  <text x="142" y="182" text-anchor="middle" font-size="10" class="atxt">遵循多带机约定：输入全在带 1</text>
  <line x1="278" y1="102" x2="328" y2="102" class="arrow" marker-end="url(#arr-u1-utm)"/>
  <text x="303" y="92" text-anchor="middle" font-size="10" font-weight="bold">装载</text>
  <rect x="330" y="8" width="302" height="186" rx="8" class="box"/>
  <text x="481" y="27" text-anchor="middle" font-size="11.5" font-weight="bold">时刻 ②：装载完成（进入模拟循环）</text>
  <text x="344" y="61" font-size="10.5" font-weight="bold">带 1</text>
  <rect x="378" y="44" width="240" height="28" rx="5" class="node"/>
  <text x="498" y="62" text-anchor="middle" font-size="10.5">工作带：左移后的 "w"（含头位标记）</text>
  <text x="344" y="105" font-size="10.5" font-weight="bold">带 2</text>
  <rect x="378" y="88" width="240" height="28" rx="5" class="node hl"/>
  <text x="498" y="106" text-anchor="middle" font-size="10.5" font-weight="bold">程序带（只读）：复制来的 "M"</text>
  <text x="344" y="149" font-size="10.5" font-weight="bold">带 3</text>
  <rect x="378" y="132" width="240" height="28" rx="5" class="node"/>
  <text x="498" y="150" text-anchor="middle" font-size="10.5">状态带：当前状态（初始写 "s"）</text>
  <text x="481" y="182" text-anchor="middle" font-size="10" class="atxt">单步循环：读带 1+3 → 查带 2 规则 → 更新带 1+3</text>
</svg></div>

- **两个时刻务必区分**（24–25 期末第 5 题）：刚收到输入时，只有带 1 放 `"M""w"`，带 2、带 3 均为空；装载完成后，带 1 模拟原机纸带、带 2 只读存放程序 `"M"`、带 3 记录当前状态。
- **3-带 UTM 的模型与掌握重点**：3-带图灵机与标准单带图灵机计算能力完全等价（单带机用 6 条轨道即可模拟），无需记忆底层状态图；只需掌握 3-带转移签名 $\delta:(K-H)\times\Sigma^3 \to K\times((\Sigma-\{\triangleright\})\cup\{\leftarrow,\rightarrow,-\})^3$、上述两时刻各带内容与单步高层循环（读带 1+3 $\to$ 查带 2 $\to$ 更新带 1+3，查不到以当前状态开头的规则即停机）。
- **意义**：UTM 证明不需要为每个任务重造一台新硬件，一台通用硬件读入不同程序编码即可完成任何图灵机的计算，实现了**程序与硬件机器的分离**。

### 去掉 100 格空间限制：停机问题（Halting Problem）为什么不可判定？

刚才把纸带限死在 100 格以内时，配置总数有限，监控机总能抓出死循环。现在**去掉空间限制**，问一个更根本的问题——**停机问题（Halting Problem）**：

$$H = \{\langle M, w\rangle : \text{图灵机 } M \text{ 在输入 } w \text{ 上会在有限步内停机}\}.$$

1. **$H$ 是可半判定的（$H \in \text{R.E.}$）**：直接用通用图灵机 UTM 模拟 $M(w)$。只要 $M(w)$ 在有限步内停机（哪怕 $M$ 是停机拒绝），UTM 就立刻停机接受；如果 $M(w)$ 死循环，UTM 也一直模拟不停机。
2. **$H$ 不可判定（$H \notin \text{REC}$）**：去掉空间上限后，配置总数变成无穷多，不能再靠“查重复配置”保证停机。那能不能换一种更聪明的算法，造出一台对所有 $\langle M, w\rangle$ 都总停机的**停机判定器（halting decider）** $H_{\text{dec}}$？

**答案是绝对不可能。** 下面用**反证法与对角线构造**（diagonalization）证明：假设存在一台总停机判定器 $H_{\text{dec}}$，利用它立刻可以拼出下面这台“唱反调机器” $D$：

<div class="dia"><svg viewBox="0 0 640 176" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-u1-diag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="8" width="624" height="160" rx="8" class="box"/>
  <text x="320" y="26" text-anchor="middle" font-size="11.5" font-weight="bold">反证构造：借假设存在的判定器 H<tspan dy="3" font-size="8.5">dec</tspan><tspan dy="-3"> 拼出唱反调机器 D</tspan></text>
  <rect x="18" y="70" width="70" height="40" rx="7" class="node"/>
  <text x="53" y="94" text-anchor="middle" font-size="11.5" font-weight="bold">输入 ⟨M⟩</text>
  <line x1="88" y1="90" x2="112" y2="90" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <rect x="114" y="38" width="504" height="104" rx="8" fill="none" stroke="currentColor" stroke-dasharray="5 3" stroke-opacity="0.55"/>
  <text x="126" y="53" font-size="10.5" font-weight="bold" class="atxt">新机器 D 内部步骤</text>
  <rect x="126" y="70" width="110" height="40" rx="7" class="node"/>
  <text x="181" y="87" text-anchor="middle" font-size="10.5" font-weight="bold">复制为成对输入</text>
  <text x="181" y="102" text-anchor="middle" font-size="10.5">⟨M, ⟨M⟩⟩</text>
  <line x1="236" y1="90" x2="262" y2="90" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <rect x="264" y="64" width="134" height="52" rx="8" class="node hl"/>
  <text x="331" y="84" text-anchor="middle" font-size="11" font-weight="bold">假设判定器 H<tspan dy="3" font-size="8">dec</tspan></text>
  <text x="331" y="101" text-anchor="middle" font-size="10">问：M(⟨M⟩) 会停吗？</text>
  <path d="M 398 78 L 470 64" fill="none" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <text x="432" y="58" text-anchor="middle" font-size="9.5" font-weight="bold">答「会停」</text>
  <rect x="472" y="48" width="136" height="32" rx="6" class="node wn"/>
  <text x="540" y="68" text-anchor="middle" font-size="10.5" font-weight="bold">故意死循环（不停机）</text>
  <path d="M 398 102 L 470 116" fill="none" class="arrow" marker-end="url(#arr-u1-diag)"/>
  <text x="432" y="128" text-anchor="middle" font-size="9.5" font-weight="bold">答「不停」</text>
  <rect x="472" y="100" width="136" height="32" rx="6" class="node"/>
  <text x="540" y="120" text-anchor="middle" font-size="10.5" font-weight="bold">立刻停机</text>
  <text x="320" y="160" text-anchor="middle" font-size="10.5" font-weight="bold" class="wtxt">关键一步：把 D 自己的编码 ⟨D⟩ 输入给 D，检查 D(⟨D⟩) 会怎样！</text>
</svg></div>

**构造 $D$ 的三个关键要点**：
- **复制成对输入 $\langle M, \langle M\rangle\rangle$**：$H_{\text{dec}}$ 要求成对输入 $\langle M, w\rangle$（程序与输入各一项），$D$ 调用复制机（Copy machine）将单份输入 $\langle M\rangle$ 复制成两份，左边充当被测机器 $M$，右边充当喂给 $M$ 的输入串 $w = \langle M\rangle$。
- **取 $w = \langle M\rangle$ 实现自指对齐**：如果固定取其他输入串（如 `01`），无论给 $D$ 喂 $\langle D\rangle$ 还是 `01`，实际运行的输入和内部查询的对象都对不上，无法导出矛盾；唯有令 $w = \langle M\rangle$，在输入 $\langle D\rangle$ 时两头才会精准对齐到同一个运行 $D(\langle D\rangle)$。
- **$D$ 必可构造且必有编码 $\langle D\rangle$**：$D$ 仅由复制机 $C$、假设存在的 $H_{\text{dec}}$ 与 1 状态死循环分支按组合机规则拼接而成，不依赖预先知道 $\langle D\rangle$。只要假设 $H_{\text{dec}}$ 是合法图灵机，$D$ 就是有限状态的合法图灵机，因此必然存在编码 $\langle D\rangle$。

#### 把 $\langle D\rangle$ 输入给 $D$ 自己：两种可能均直接推翻自身

对任何确定的图灵机和输入，实际运行只有两种可能——**要么在有限步内停机，要么永不停机**，两者必居其一。这里的矛盾并非“机器算不出结果”（图灵机本来允许不停机），而是无论 $D(\langle D\rangle)$ 取哪一种可能，都会立刻强迫自己走向相反结果、直接推翻前提：

| 设定的前提（$D(\langle D\rangle)$ 的实际行为） | $H_{\text{dec}}(\langle D, \langle D\rangle\rangle)$ 必须如实回答 | 按 $D$ 的规则紧接着执行 | 导出的结果 |
| :--- | :--- | :--- | :--- |
| **前提 ①：实际会停机** | 回答「会停机」 | 进入上方死循环分支 | **必不停机**，直接推翻前提 ① |
| **前提 ②：实际永不停机** | 回答「不停机」 | 进入下方停机分支 | **必停机**，直接推翻前提 ② |

具体而言：若 $D(\langle D\rangle)$ 实际会停机，总能答对的 $H_{\text{dec}}$ 必回答「会停机」，于是 $D$ 按规则转入死循环，推出 $D(\langle D\rangle)$ 必不停机；反过来，若 $D(\langle D\rangle)$ 实际永不停机，$H_{\text{dec}}$ 必回答「不停机」，于是 $D$ 按规则立刻停机，推出 $D(\langle D\rangle)$ 必停机。两条逻辑链各自封闭并直接否定自身前提。

由此排除“存在图灵机 $H_{\text{dec}}$”这一假设（存在 $H_{\text{dec}}$ $\implies$ 必能拼出并编码 $D$ $\implies$ 两种仅有可能全矛盾），结论唯一成立：**不存在**能判定停机问题 $H$ 的总停机图灵机，即 **$H \in \text{R.E.} - \text{REC}$**。

**由停机问题紧跟着推出的两个标准记号**：
- **自停机问题 $H_1 = \{\langle M\rangle : M\text{ 输入自己的编码 }\langle M\rangle\text{ 时停机}\}$**：直接就是上面 $D$ 询问的问题，同样属于 **R.E. 非 REC**。
- **其补集 $H_d = \overline{H_1} = \{\langle M\rangle : M\text{ 输入 }\langle M\rangle\text{ 时不停机}\}$**：**不属于 R.E.**（反证：若 $H_d$ 可半判定，把 $H_1$ 与 $H_d$ 的半判定器交错模拟就能判定 $H_1$，与 $H_1 \notin \text{REC}$ 矛盾）。同理，$\overline{H} \notin \text{R.E.}$，它们都落在 **co-R.E. 非 R.E.** 区域。

::: details 背景 · Church–Turing 论题（Church–Turing Thesis）讨论什么？
它主张：凡是直观上能用“有效算法”计算的函数，都能由图灵机计算。因为“有效算法”不是数学形式定义，所以它是一条论题而非定理；上面的停机问题不可判定证明只依赖图灵机的严格定义，不依赖该论题。
:::

### 必背维恩图：REC / R.E. / co-R.E. / 双非区域 {#停机问题与-rec-r-e-co-r-e-维恩图}

<div class="dia"><svg viewBox="0 0 600 290" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="584" height="274" rx="12" class="box"/>
  <text x="24" y="34" font-size="12.5" font-weight="bold">所有语言 2<tspan dy="-5" font-size="9">Σ*</tspan><tspan dy="5">（不可数）</tspan></text>
  <ellipse cx="220" cy="146" rx="164" ry="86" class="node" fill-opacity="0.22" stroke-width="1.8"/>
  <ellipse cx="380" cy="146" rx="164" ry="86" class="node" fill-opacity="0.14" stroke-dasharray="6 3" stroke-width="1.8"/>
  <text x="130" y="96" text-anchor="middle" font-size="13" font-weight="bold">R.E.（可半判定）</text>
  <text x="130" y="124" text-anchor="middle" font-size="12">H, H<tspan dy="3" font-size="8.5">1</tspan><tspan dy="-3">, H</tspan><tspan dy="3" font-size="8.5">e</tspan></text>
  <text x="130" y="146" text-anchor="middle" font-size="11.5">SOME<tspan dy="3" font-size="8">TM</tspan></text>
  <text x="130" y="168" text-anchor="middle" font-size="11">L(M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">) ∩ L(M</tspan><tspan dy="3" font-size="8">2</tspan><tspan dy="-3">) ≠ ∅</tspan></text>
  <text x="470" y="96" text-anchor="middle" font-size="13" font-weight="bold">co-R.E.（补可半判定）</text>
  <text x="470" y="124" text-anchor="middle" font-size="12">H̄, H̄<tspan dy="3" font-size="8.5">1</tspan><tspan dy="-3">, H̄</tspan><tspan dy="3" font-size="8.5">e</tspan></text>
  <text x="470" y="146" text-anchor="middle" font-size="11.5">EMPTY<tspan dy="3" font-size="8">TM</tspan></text>
  <text x="470" y="168" text-anchor="middle" font-size="11">ALL<tspan dy="3" font-size="8">CFG</tspan><tspan dy="-3">, EQ</tspan><tspan dy="3" font-size="8">CFG</tspan></text>
  <text x="300" y="96" text-anchor="middle" font-size="13" font-weight="bold">REC（可判定）</text>
  <rect x="242" y="108" width="116" height="86" rx="8" class="node" stroke-width="1.4"/>
  <text x="300" y="128" text-anchor="middle" font-size="11" font-weight="bold">P ⊆ NP ⊆ REC</text>
  <text x="300" y="147" text-anchor="middle" font-size="11">RL ⊂ CFL</text>
  <text x="300" y="166" text-anchor="middle" font-size="11">A<tspan dy="3" font-size="8">DFA</tspan><tspan dy="-3">, E</tspan><tspan dy="3" font-size="8">DFA</tspan></text>
  <text x="300" y="185" text-anchor="middle" font-size="11">A<tspan dy="3" font-size="8">CFG</tspan><tspan dy="-3">, E</tspan><tspan dy="3" font-size="8">CFG</tspan></text>
  <text x="300" y="260" text-anchor="middle" font-size="11" font-weight="bold">双非：TOT<tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">(A</tspan><tspan dy="3" font-size="8">3</tspan><tspan dy="-3">)、ALL</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、EQ</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、FIN</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、REG</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、CFL</tspan><tspan dy="3" font-size="8">TM</tspan><tspan dy="-3">、REC</tspan><tspan dy="3" font-size="8">TM</tspan></text>
</svg></div>

整张图把所有语言 $2^{\Sigma^*}$ 划分为 4 块区域，下面逐区列出图中每一个符号的含义（具体证明分布在下文第 2–5 节，这里先作总索引对照）：

#### ① 中间交集区域：REC（可判定 / decidable，同时属于 R.E. 与 co-R.E.）
- **$P \subseteq NP \subseteq \text{REC}$**：多项式时间可判定类 $P$、非确定性多项式时间可判定类 $NP$，都落在可判定语言类 REC 内（见第 5 节）。
- **$\text{RL} \subset \text{CFL}$**：所有正则语言（regular language）和上下文无关语言（context-free language）都是可判定的。
- **$A_{\text{DFA}}$ / $E_{\text{DFA}}$**：DFA 成员性问题（判断串 $w$ 是否被 DFA $D$ 接受）与 DFA 空性问题（判断 $L(D) = \emptyset$）。
- **$A_{\text{CFG}}$ / $E_{\text{CFG}}$**：CFG 成员性问题（判断串 $w$ 能否由 CFG $G$ 生成）与 CFG 空性问题（判断 $L(G) = \emptyset$）。

#### ② 左侧区域：R.E. 非 REC（可半判定但不可判定 / semidecidable but undecidable）
- **$H$**：停机问题（halting problem），$\{\langle M, w\rangle : M\text{ 在输入 }w\text{ 上停机}\}$。
- **$H_1$**：自停机问题，$\{\langle M\rangle : M\text{ 在自身编码 }\langle M\rangle\text{ 上停机}\}$。
- **$H_e$**：空串停机问题（变体 $A_1$），$\{\langle M\rangle : M\text{ 在空串 }e\text{ 上停机}\}$。
- **$\text{SOME}_{\text{TM}}$**：存在停机问题（变体 $A_2$），$\{\langle M\rangle : \text{存在至少一个输入 }w\text{ 使 }M\text{ 停机}\}$。
- **$L(M_1) \cap L(M_2) \neq \emptyset$**：判断两台图灵机是否存在共同接受的字符串。

#### ③ 右侧区域：co-R.E. 非 R.E.（补集可半判定，自身不可半判定）
- **$\overline{H},\ \overline{H_1},\ \overline{H_e}$**：分别是左侧 $H, H_1, H_e$ 的补集（例如 $\overline{H} = \{\langle M, w\rangle : M\text{ 在 }w\text{ 上永不停机}\}$）。
- **$\text{EMPTY}_{\text{TM}}$**：图灵机空语言问题，$\{\langle M\rangle : L(M) = \emptyset\}$（不接受任何串）。
- **$\text{ALL}_{\text{CFG}}$**：CFG 全集性问题，$\{\langle G\rangle : L(G) = \Sigma^*\}$（能生成全部字符串）。
- **$\text{EQ}_{\text{CFG}}$**：CFG 等价性问题，$\{\langle G_1, G_2\rangle : L(G_1) = L(G_2)\}$。

#### ④ 两个椭圆之外：双非区域（既非 R.E. 也非 co-R.E.）
- **$\text{TOT}_{\text{TM}}$（变体 $A_3$）**：全停机问题，$\{\langle M\rangle : M\text{ 对所有输入都停机}\}$。
- **$\text{ALL}_{\text{TM}}$**：全接受问题，$\{\langle M\rangle : L(M) = \Sigma^*\}$（接受所有字符串）。
- **$\text{EQ}_{\text{TM}}$**：图灵机等价性问题，$\{\langle M_1, M_2\rangle : L(M_1) = L(M_2)\}$。
- **$\text{FIN}_{\text{TM}}$**：图灵机语言有限性问题，$\{\langle M\rangle : L(M)\text{ 只含有限个串}\}$。
- **$\text{REG}_{\text{TM}}$（也写作 $R_{\text{TM}}$）、$\text{CFL}_{\text{TM}}$（$\text{CF}_{\text{TM}}$）、$\text{REC}_{\text{TM}}$**：分别判断图灵机接受的语言 $L(M)$ 是否为正则语言、上下文无关语言、可判定语言。

## 2. 映射归约 $A \le B$ 与停机三大变体 {#映射归约-mapping-reduction-与方向铁律}

### 真题引入 · 如何判断两台图灵机有没有共同接受的串？（24–25 / 25–26 期末大题）

> Without using Rice's Theorem (see Section 3 below), prove that $L = \{\langle M_1, M_2\rangle : M_1, M_2\text{ are TMs and } L(M_1)\cap L(M_2)\neq\emptyset\}$ is recursively enumerable (R.E. / semidecidable) but not recursive (not REC / undecidable).

**先读懂题干（含英文关键术语）**：
- $\langle M_1, M_2\rangle$ 表示两台图灵机（Turing machine, TM）的**编码对（encoded pair）**。
- $L(M_1)\cap L(M_2)\neq\emptyset$ 问的是：是否存在**至少一个字符串 $x$**，同时被 $M_1$ 和 $M_2$ **接受（accept）**。
- 题目要求证明两件事：① 存在**半判定器（semidecider）**，只要存在共同接受串就能在有限步内找到并停机接受（$L\in\text{R.E.}$）；② 不存在总停机**判定器（decider）**，能对所有图灵机对都在有限步内停机回答“有还是没有”（$L\notin\text{REC}$）。

#### 先搞清楚：映射归约（Mapping Reduction）到底要干什么？

第 1 节用对角线法证明了停机问题 $H$ 不可判定（undecidable）。但如果每遇到一个新问题都要从头构造一个对角线反证，会非常麻烦。

**映射归约（mapping reduction）的核心目的**：借用**已经证明不可解的旧问题 $A$**，直接推出**新问题 $B$ 也同样不可解**。

具体分两步理解：先看**转换函数 $f$ 的定义**，再看**如何用反证法（proof by contradiction）推出 $B$ 不可解**。

**第一步：定义转换函数 $f$ 与记号 $A \le B$**
构造一个 **对所有输入都必定停机（total computable）** 的转换函数 $f$（教材也记作 $\tau$），把问题 $A$ 的任意输入串 $x$ 改写成问题 $B$ 的输入串 $f(x)$，并保证两边的“是 / 否”答案完全一致：
$$x \in A \iff f(x) \in B.$$
只要存在这样的总停机转换函数 $f$，就记作 **$A \le B$**（读作“$A$ 可映射归约到 $B$”）。

**第二步：为什么有了 $f$，就能从“$A$ 不可判定”推出“$B$ 不可判定”？**（反证法 4 步推演）
1. **已知前提**：旧问题 $A$ 不可判定（不存在能判定 $A$ 的总停机图灵机），且我们已经造好了总停机转换函数 $f$（满足 $x \in A \iff f(x) \in B$）。
2. **反设（assume for contradiction）**：假设新问题 $B$ **可判定**，即存在一台总停机判定器（decider）$D_B$，能对任意输入在有限步内回答它属不属于 $B$。
3. **首尾拼接出 $A$ 的判定器**（见下图）：给定问题 $A$ 的任意输入 $x$，先运行总停机的 $f$ 算出 $f(x)$，再把 $f(x)$ 交给 $D_B$ 运行，直接把 $D_B$ 的“是 / 否”当作答案输出。
   - 因为 $f$ 总停机、$D_B$ 也总停机，整台拼接机对任意 $x$ 都必在有限步内停机；
   - 又因为 $x \in A \iff f(x) \in B$，$D_B$ 对 $f(x)$ 的回答恰好就是 $x \in A$ 的正确答案。
   - 这就造出了一台判定 $A$ 的总停机判定器，即推出 **$B \in \text{REC} \implies A \in \text{REC}$**。
4. **导出矛盾**：第 3 步造出了 $A$ 的判定器，与前提“$A$ 不可判定（$A \notin \text{REC}$）”直接矛盾。因此反设不成立，**$B$ 必然也不可判定（$B \notin \text{REC}$）**。

<div class="dia"><svg viewBox="0 0 620 140" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-mr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="34" width="94" height="58" rx="8" class="node"/>
  <text x="55" y="58" text-anchor="middle" font-size="11.5" font-weight="bold">问题 A 输入</text>
  <text x="55" y="77" text-anchor="middle" font-size="12">x</text>
  <line x1="102" y1="63" x2="136" y2="63" class="arrow" marker-end="url(#arr-mr)"/>
  <rect x="138" y="10" width="356" height="106" rx="10" class="box"/>
  <text x="316" y="29" text-anchor="middle" font-size="11" font-weight="bold">首尾相接，拼出问题 A 的判定器</text>
  <rect x="154" y="42" width="132" height="54" rx="7" class="node hl"/>
  <text x="220" y="64" text-anchor="middle" font-size="11.5" font-weight="bold">转换函数 f</text>
  <text x="220" y="82" text-anchor="middle" font-size="10">总停机，算出 f(x)</text>
  <line x1="286" y1="69" x2="334" y2="69" class="arrow" marker-end="url(#arr-mr)"/>
  <text x="310" y="60" text-anchor="middle" font-size="10.5">f(x)</text>
  <rect x="336" y="42" width="142" height="54" rx="7" class="node"/>
  <text x="407" y="64" text-anchor="middle" font-size="11.5" font-weight="bold">假设的判定器 D<tspan dy="3" font-size="8.5">B</tspan></text>
  <text x="407" y="82" text-anchor="middle" font-size="10">判断 f(x) ∈ B ?</text>
  <line x1="478" y1="69" x2="516" y2="69" class="arrow" marker-end="url(#arr-mr)"/>
  <rect x="518" y="34" width="94" height="58" rx="8" class="node wn"/>
  <text x="565" y="58" text-anchor="middle" font-size="11.5" font-weight="bold">直接输出</text>
  <text x="565" y="77" text-anchor="middle" font-size="10.5">x ∈ A 的答案</text>
  <text x="316" y="132" text-anchor="middle" font-size="10.5" class="atxt">因为 x ∈ A ⇔ f(x) ∈ B，若右边 B 能被解决，左边 A 就立刻能被解决</text>
</svg></div>

把上面第 2–4 步换成半判定器（semidecider），完全同理得到 **$B \in \text{R.E.} \implies A \in \text{R.E.}$**，取逆否命题即 **$A \notin \text{R.E.} \implies B \notin \text{R.E.}$**。

**归约方向结论（全程按 $A \le B$ 记）**：
- 要证右边 $B$ 不可判定（$B \notin \text{REC}$），左边的 $A$ 必须取一个已知非 REC 的语言；
- 要证右边 $B$ 不可半判定（$B \notin \text{R.E.}$），左边的 $A$ 必须取一个已知非 R.E. 的语言；
- 因为 $x \in A \iff f(x) \in B$ 与 $x \notin A \iff f(x) \notin B$ 完全等价，同一个转换函数 $f$ 自动满足**归约保补**：$A \le B \iff \overline{A} \le \overline{B}$。

#### 回到真题：令 $A = H,\ B = L$，构造映射归约 $H \le L$

下面先看转换函数 $f$ 如何把停机问题 $H$ 的输入 $\langle M, w\rangle$ 拼装成目标语言 $L$ 的输入 $\langle M_1, M_2\rangle$：

<div class="dia"><svg viewBox="0 0 624 144" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="38" width="96" height="62" rx="8" class="node"/>
  <text x="56" y="62" text-anchor="middle" font-size="11.5" font-weight="bold">H 的输入</text>
  <text x="56" y="81" text-anchor="middle" font-size="11.5">⟨M, w⟩</text>
  <line x1="104" y1="69" x2="144" y2="69" class="arrow" marker-end="url(#arr-red)"/>
  <text x="124" y="59" text-anchor="middle" font-size="10.5">转换 f</text>
  <rect x="146" y="12" width="268" height="120" rx="10" class="box"/>
  <text x="280" y="32" text-anchor="middle" font-size="11" font-weight="bold">输出 ⟨M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">, M</tspan><tspan dy="3" font-size="8">2</tspan><tspan dy="-3">⟩（固定 L(M</tspan><tspan dy="3" font-size="8">2</tspan><tspan dy="-3">) = Σ*）</tspan></text>
  <rect x="162" y="44" width="236" height="34" rx="6" class="node hl"/>
  <text x="280" y="65" text-anchor="middle" font-size="11">M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">(x)：① 忽略 x，运行写死的 M(w)</tspan></text>
  <rect x="162" y="86" width="236" height="32" rx="6" class="node"/>
  <text x="280" y="106" text-anchor="middle" font-size="11">② 若 M(w) 停机 → 接受 x</text>
  <line x1="414" y1="50" x2="450" y2="40" class="arrow" marker-end="url(#arr-red)"/>
  <line x1="414" y1="90" x2="450" y2="100" class="arrow" marker-end="url(#arr-red)"/>
  <rect x="452" y="14" width="164" height="48" rx="8" class="node"/>
  <text x="534" y="34" text-anchor="middle" font-size="11" font-weight="bold">若 M(w) 停机</text>
  <text x="534" y="52" text-anchor="middle" font-size="10.5">L(M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">) = Σ*（交集非空）</tspan></text>
  <rect x="452" y="76" width="164" height="48" rx="8" class="node wn"/>
  <text x="534" y="96" text-anchor="middle" font-size="11" font-weight="bold">若 M(w) 不停机</text>
  <text x="534" y="114" text-anchor="middle" font-size="10.5">L(M<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">) = ∅（交集为空）</tspan></text>
</svg></div>

**完整证明分三步**：
1. **证 $L \in \text{R.E.}$（交错半判定 / dovetailing）**：按**长度递增、同长按字典序**（shortlex）列出全部字符串 $\Sigma^* = \{x_1, x_2, \dots\}$。外层枚举步数上限 $t = 1, 2, \dots$，第 $t$ 轮对前 $t$ 个串 $x_1, \dots, x_t$ 分别模拟 $M_1, M_2$ 各至多 $t$ 步。只要存在某个串同时被两台机器接受，立刻停机接受。
2. **证 $H \le L$（造转换函数 $f$）**：给定 $\langle M, w\rangle$，转换函数 $f$ 输出一对新机器的编码 $\langle M_1, M_2\rangle$：
   - $M_1$ 把 $M$ 和 $w$ 当作常量直接 **写死（hardcode）** 在转移规则里。当 $M_1$ 收到任意外部输入 $x$ 时，忽略 $x$（例如擦掉 $x$、在纸带写上 $w$），只模拟 $M(w)$；若 $M(w)$ 停机，则接受 $x$。
   - $M_2$ 固定为接受所有字符串的图灵机（$L(M_2) = \Sigma^*$）。
   - **为什么 $M_1$ 要接收 $x$ 又忽略 $x$，而不是拿 $x$ 去跑 $M(x)$？** 因为目标语言 $L$ 问的是图灵机的接受语言 $L(M_1)$，按定义任何图灵机 $M_1$ 都必须接收任意输入串 $x$ 才能定义出 $L(M_1)$。但归约要求结果**只取决于 $M$ 在给定串 $w$ 上停不停机**。忽略 $x$ 并只跑写死的 $M(w)$，就能把 $L(M_1)$ 锁死在 $\Sigma^*$ 和 $\emptyset$ 两种极端结果之间；如果改成运行 $M(x)$，那么 $L(M_1)\neq\emptyset$ 只代表“存在某个串让 $M$ 停机”，和“$M$ 在给定串 $w$ 上停机”不等价（例如 $M$ 在 `0` 上停机但在 $w=\texttt{1}$ 上死循环时就会错判）。
3. **双向验证与 $f$ 的总停机性**：
   - **正向**：若 $\langle M, w\rangle \in H$（$M(w)$ 停机），则无论给 $M_1$ 什么输入 $x$，$M_1$ 都能跑完 $M(w)$ 并接受 $x$，于是 $L(M_1) = \Sigma^*$，交集 $L(M_1)\cap L(M_2) = \Sigma^* \neq \emptyset$，故 $\langle M_1, M_2\rangle \in L$。
   - **反向**：若 $\langle M, w\rangle \notin H$（$M(w)$ 不停机），则无论给 $M_1$ 什么输入 $x$，$M_1$ 都卡死在模拟 $M(w)$ 这一步，于是 $L(M_1) = \emptyset$，交集为空，故 $\langle M_1, M_2\rangle \notin L$。
   - **$f$ 必停机**：$f$ 只负责把 $\langle M, w\rangle$ 的编码文本拼进 $M_1$ 的模板里输出，**绝不在转换阶段实际运行 $M(w)$**，因此对所有输入都在有限步停机。
   - **结论**：因为 $H \le L$ 且 $H \notin \text{REC}$，推得 $L \notin \text{REC}$。

::: details 补充 · 归约的常见追问（DFA 变式与递归语言之间的归约）
- **若题目要求第二台机器 $M_2$ 必须是 DFA**：把 $M_2$ 固定为 1 个状态、对所有字符自环且该状态为接受态的 DFA 即可，依然满足 $L(M_2) = \Sigma^*$。
- **为什么复杂的递归语言 $A = \{a^n b^n c^n : n\ge 0\}$ 也能映射归约到极简语言 $B = \{a\}$？** 映射归约 $A \le B$ 只要求转换函数 $f$ 是**总停机可计算函数**，并不限制 $f$ 的运行时间。既然 $A$ 本身可判定，$f(w)$ 可以直接先运行 $A$ 的判定器判断 $w$ 是否属于 $A$：属于就输出串 `a`（属于 $B$），不属于就输出串 `b`（不属于 $B$）。因此映射归约只用来比较**可判定 / 可半判定性**，不能用来比较算法的时间快慢（比较时间快慢需要第 5 节的多项式归约 $\le_P$）。
:::

### 停机问题三大变体（$A_1, A_2, A_3$）与有界输入长度陷阱

#### 辨析：限制步数可判定，只限制输入长度为什么不可判定？

对比下面两个看似相似的问题：
1. **限制步数**：$L_{\text{step}} = \{\langle M\rangle : \text{存在输入 }w\text{ 使 }M\text{ 在 }1000\text{ 步内停机}\}$ $\implies$ **可判定（REC）**。因为运行 1000 步最多读取输入的前 1000 个字符，只需枚举全部有限个长度 $\le 1000$ 的前缀、每个模拟 1000 步即可在有限时间内得出确定答案。
2. **只限制输入长度**：$L_{\text{len}} = \{\langle M\rangle : \text{存在长度 }\le 100\text{ 的输入 }w\text{ 使 }M\text{ 停机}\}$ $\implies$ **R.E. 但非 REC**。
   - 候选输入虽然只有有限个，但题目**没有规定运行步数上限**。用交错模拟（dovetailing）可以半判定（只要某个短输入停机就能发现）。
   - 证非 REC（构造 $H \le L_{\text{len}}$）：给定 $\langle M, w\rangle$，造新机器 $M'$（忽略自身输入 $u$，只运行写死的 $M(w)$）。若 $M(w)$ 停机，则 $M'$ 在空串 $e$（长度 $0 \le 100$）上就停机，故 $\langle M'\rangle \in L_{\text{len}}$；若 $M(w)$ 不停机，则 $M'$ 在所有输入上都不停机，故 $\langle M'\rangle \notin L_{\text{len}}$。由此得 $H \le L_{\text{len}}$，由 $H \notin \text{REC}$ 推出 $L_{\text{len}} \notin \text{REC}$。

#### 停机问题三大标准变体与完整证明

| 变体语言 | 准确分类 | 半判定 / 归约核心思路 |
| :--- | :---: | :--- |
| **$A_1 = H_e = \{\langle M\rangle : M\text{ 在空串 }e\text{ 上停机}\}$** | **R.E. 非 REC** | **证 R.E.**：直接模拟 $M(e)$，停机则接受。<br>**证非 REC（$H \le H_e$）**：对 $\langle M, w\rangle$ 构造 $M'(u)$ 忽略 $u$ 运行 $M(w)$。$M(w)$ 停机 $\iff M'(e)$ 停机 $\iff \langle M'\rangle \in H_e$。 |
| **$A_2 = \text{SOME}_{\text{TM}} = \{\langle M\rangle : \exists w,\ M(w)\text{ 停机}\}$** | **R.E. 非 REC** | **证 R.E.**：用交错模拟，第 $t$ 轮对前 $t$ 个串 $w_1,\dots,w_t$ 各模拟 $t$ 步，任一停机即接受。<br>**证非 REC（$H \le \text{SOME}_{\text{TM}}$）**：同上构造 $M'(u)$ 忽略 $u$ 运行 $M(w)$。$M(w)$ 停 $\implies M'$ 对所有输入停机（属 $A_2$）；$M(w)$ 不停 $\implies M'$ 对任何输入都不停（不属 $A_2$）。 |
| **$A_3 = \text{TOT}_{\text{TM}} = \{\langle M\rangle : \forall u,\ M(u)\text{ 停机}\}$** | **既非 R.E. 也非 co-R.E.** | 下文分两侧完整证明：先证 $\overline{H} \le \text{TOT}_{\text{TM}}$（非 R.E.），再证 $\overline{H} \le \overline{\text{TOT}_{\text{TM}}}$（非 co-R.E.）。 |

**完整证明 $A_3 = \text{TOT}_{\text{TM}}$ 既非 R.E. 也非 co-R.E.**：

1. **证 $\text{TOT}_{\text{TM}} \notin \text{R.E.}$（构造 $\overline{H} \le \text{TOT}_{\text{TM}}$，使用“按输入长度 $|u|$ 截断步数”）**：
   - **目标**：给定任意 $\langle M, w\rangle$，构造新机器 $M'$，使 **$M(w)$ 永不停机 $\iff M'$ 对所有输入 $u$ 都停机**。
   - **构造 $M'(u)$**：收到输入 $u$ 后，测出长度 $|u|$，模拟写死的 $M(w)$ **至多 $|u|$ 步**：
     - 若 $M(w)$ 在 $|u|$ 步内停机 $\implies M'$ 故意进入死循环；
     - 若 $M(w)$ 在 $|u|$ 步内未停机 $\implies M'$ 立刻停机。
   - **双向核对**：
     - 若 $\langle M, w\rangle \in \overline{H}$（$M(w)$ 永不停机），则对**任意**输入 $u$，$M(w)$ 都不可能在有限的 $|u|$ 步内停机，于是 $M'$ 对所有 $u$ 都停机（$\langle M'\rangle \in \text{TOT}_{\text{TM}}$）；
     - 若 $\langle M, w\rangle \notin \overline{H}$（$M(w)$ 在第 $k$ 步停机），则对任意长度 $|u| \ge k$ 的输入，$M'$ 都会在第 $k$ 步发现停机并转入死循环，因此 $M'$ 不是全停机（$\langle M'\rangle \notin \text{TOT}_{\text{TM}}$）。
   - 因为 $\overline{H} \notin \text{R.E.}$ 且 $\overline{H} \le \text{TOT}_{\text{TM}}$，得 $\text{TOT}_{\text{TM}} \notin \text{R.E.}$。

2. **证 $\text{TOT}_{\text{TM}} \notin \text{co-R.E.}$（构造 $\overline{H} \le \overline{\text{TOT}_{\text{TM}}}$，等价于 $H \le \text{TOT}_{\text{TM}}$）**：
   - **思路**：按定义，$\text{TOT}_{\text{TM}} \in \text{co-R.E.} \iff \overline{\text{TOT}_{\text{TM}}} \in \text{R.E.}$。所以只需证明补集 $\overline{\text{TOT}_{\text{TM}}} \notin \text{R.E.}$，即构造 $\overline{H} \le \overline{\text{TOT}_{\text{TM}}}$。由归约保补（$A \le B \iff \overline{A} \le \overline{B}$），这完全等价于构造 **$H \le \text{TOT}_{\text{TM}}$**。
   - **构造 $M''(u)$**：忽略 $u$，直接运行写死的 $M(w)$。
   - **双向核对**：
     - 若 $\langle M, w\rangle \in H$（$M(w)$ 停机），则 $M''$ 对所有输入 $u$ 都停机，即 $\langle M''\rangle \in \text{TOT}_{\text{TM}}$；
     - 若 $\langle M, w\rangle \notin H$（$M(w)$ 不停机），则 $M''$ 对所有输入 $u$ 都不停机，即 $\langle M''\rangle \notin \text{TOT}_{\text{TM}}$。
   - 由此得 $H \le \text{TOT}_{\text{TM}}$，等价于 $\overline{H} \le \overline{\text{TOT}_{\text{TM}}}$。因 $\overline{H} \notin \text{R.E.}$，故 $\overline{\text{TOT}_{\text{TM}}} \notin \text{R.E.}$，即 $\text{TOT}_{\text{TM}} \notin \text{co-R.E.}$。

::: danger 经典排错：证 $\overline{H} \le \text{TOT}_{\text{TM}}$ 时，为什么不能直接写 `if M halts on w: loop else: halt`？
上面的截断写法每次只模拟有限的 $|u|$ 步，所以判断条件本身必在有限步内结束。如果写成朴素的 `if M halts on w: loop else: halt`，由于没有能判定 $M(w)$ 是否停机的子程序，$M'$ 只能亲自去跑 $M(w)$：一旦 $M(w)$ 真的不停机，$M'$ 自己就会卡死在 `if` 条件里，永远走不到 `else: halt`，结果对每个输入都死循环，完全无法让 $\overline{H}$ 落进 $\text{TOT}_{\text{TM}}$。
:::

### 归约大题的 4 种常用构造模式（禁用 Rice 定理时直接选用）

写归约证明大题时，统一写出四句话即可拿满步骤分：① 说明转换函数 $f$ 只拼装机器编码、绝不实际运行 $M(w)$，故总停机可计算；② 写清辅助机 $M'(x)$ 的运行规则；③ 分别核对 $M(w)$ 停机与不停机两种情形下 $L(M')$ 的结果；④ 由 $H \notin \text{REC}$ 或 $\overline{H} \notin \text{R.E.}$ 得出目标结论。

| 构造模式 | 适用目标语言 | 辅助机 $M'(x)$ 写法 | $M(w)$ 停机 vs 不停机时的 $L(M')$ |
| :--- | :--- | :--- | :--- |
| **① 忽略输入法** | $L(M)$ 有限、$L(M_1)\cap L(M_2)\neq\emptyset$、$\lvert L(M)\rvert \le 3$ vs $\ge 3$ | 忽略 $x$，运行写死的 $M(w)$，停机则接受 | 停机 $\Rightarrow L(M') = \Sigma^*$（无穷）；不停机 $\Rightarrow L(M') = \emptyset$（有限）。按目标语言对 $\emptyset$ 还是 $\Sigma^*$ 为真，决定从 $\overline{H}$ 还是 $H$ 归约 |
| **② 按 $\lvert x\rvert$ 截断步数法** | $\text{TOT}_{\text{TM}}$、$L(M)$ 无限、接受所有偶数 / 回文串 | 模拟 $M(w)$ 至多 $\lvert x\rvert$ 步；步内停机则循环或拒收，步内未停机则停机接受 | 第 $k$ 步停机 $\Rightarrow$ 仅接受 $\lvert x\rvert < k$ 的有限个串；不停机 $\Rightarrow$ 接受全部 $\Sigma^*$（无穷，且含全部偶数/回文串），得 $\overline{H} \le B$ |
| **③ 分输入域拼装法** | $\lvert L(M)\rvert$ 为素数、$L(M)$ 与 $\overline{L(M)}$ 均无穷、$R_{\text{TM}}$（正则性） | 对部分输入直接决定，对其余输入先跑 $M(w)$ 再决定。<br>• **素数例**：$x\in\{a,b\}$ 直接接受，$x\in\{c,d\}$ 跑 $M(w)$ 后接受，其余拒收。<br>• **双无穷例**：$\lvert x\rvert$ 奇数直接接受，$\lvert x\rvert$ 偶数跑 $M(w)$ 后接受。 | • **素数例**：不停机得 $\{a,b\}$（基数 2，素数）；停机得 $\{a,b,c,d\}$（基数 4，合数）。<br>• **双无穷例**：不停机得所有奇长串（补集为所有偶长串，双无穷）；停机得 $\Sigma^*$（补集为空）。均得 $\overline{H} \le B$ |
| **④ 固定陪衬双机法** | $e\in L(M_1)-L(M_2)$、$L(M_1)=L(M_2)\cup L(M_3)$ | 把多台机器中除一台以外的机器全部固定为常量机（如固定接受 $e$，或固定恒不停机），剩下那台按模式 ① 跑 $M(w)$ | 把多机关系退化为单机接受 $\Sigma^*$ 还是 $\emptyset$，直接建立 $H \le B$ 或 $\overline{H} \le B$ |

::: details 延伸 · 三道高频概念判断题完整推导（$D_{\text{DFA}}$、对称归约与补集恒等式）
1. **$D_{\text{DFA}} = \{\langle D\rangle : D\text{ 是 DFA 且 }\langle D\rangle \notin L(D)\}$ 是 REC 但非正则（24–25 判断题）**：
   - **可判定（REC）**：任意 DFA 必在输入读完时停机，构造图灵机模拟 $D(\langle D\rangle)$，若 $D$ 拒绝就接受、$D$ 接受就拒绝，必停机。
   - **非正则（对角线反证）**：假设存在 DFA $D^*$ 识别 $D_{\text{DFA}}$，把 $\langle D^*\rangle$ 喂给 $D^*$，得到 $\langle D^*\rangle \in D_{\text{DFA}} \iff \langle D^*\rangle \notin L(D^*) = D_{\text{DFA}}$，矛盾。
2. **$A \le \overline{A}$ 且 $A \in \text{R.E.} \implies A \in \text{REC}$（23–24 判断题）**：由归约保补得 $\overline{A} \le A$；已知 $A \in \text{R.E.}$，而 R.E. 沿归约向左传递，故 $\overline{A} \in \text{R.E.}$；$A$ 与 $\overline{A}$ 同属 R.E.，因此 $A \in \text{REC}$。
3. **$A, B \in \text{R.E.}$、$\overline{A\cup B}\in\text{REC}$、$A\cap B = \emptyset \implies A, B \in \text{REC}$（24–25 判断题）**：因为 $A, B$ 不相交，画维恩图可见 $\overline{B} = \overline{A\cup B} \cup A$；已知 $\overline{A\cup B} \in \text{REC} \subseteq \text{R.E.}$ 且 $A \in \text{R.E.}$，R.E. 对并封闭，故 $\overline{B} \in \text{R.E.}$；于是 $B$ 与 $\overline{B}$ 皆为 R.E. $\implies B \in \text{REC}$（同理 $A \in \text{REC}$）。
:::

## 3. Rice 定理与 Rice–Shapiro 定理 {#可枚举性、rice-定理与判定问题全景}

### 真题引入 · 哪些关于图灵机的性质能用定理直接判？（23–25 期末 & 12/22 课堂）

> Determine whether each of the following three statements is True or False:
>
> 1. $L_1 = \{\langle M\rangle : M\text{ has at most }10\text{ states}\}$ is a nontrivial property, so Rice's Theorem proves it is undecidable.
> 2. $L_2 = \{\langle M\rangle : M\text{ is the unique Turing machine that semidecides } L(M)\}$ is undecidable.
> 3. If a semantic property of Turing machines is monotone and has finite witnesses, then its index set must be recursively enumerable (R.E.).

#### 先分清两组基础概念

1. **语法性质（Syntactic Property） vs 语义性质（Semantic Property）**：
   - **语法性质**：依赖图灵机**代码/结构本身**的性质。两台接受完全相同语言的图灵机，可能一台满足、另一台不满足。例如“状态数 $\le 10$”：给一台 5 状态的图灵机加上 20 个用不到的废状态，它接受的语言 $L(M)$ 一点没变，但状态数变成了 25。
   - **语义性质**：只依赖图灵机接受的**语言 $L(M)$**，不依赖机器怎么写。只要 $L(M_1) = L(M_2)$，两台机器必然同真同假。例如“$L(M) = \emptyset$”、“$L(M)$ 是正则语言”、“`01` $\in L(M)$”。
2. **平凡性质（Trivial Property） vs 非平凡性质（Nontrivial Property）**：
   - 设 $\mathcal{C}$ 是一类 R.E. 语言的集合，对应的 **索引集（index set）** 写作 $I_{\mathcal{C}} = \{\langle M\rangle : L(M) \in \mathcal{C}\}$。
   - 如果**所有** R.E. 语言都满足（$\mathcal{C} = \text{R.E.}$），或者**没有任何** R.E. 语言满足（$\mathcal{C} = \emptyset$），就叫**平凡性质**；否则（至少有一个 R.E. 语言满足、且至少有一个 R.E. 语言不满足）才叫**非平凡性质**。
3. **单调性（Monotonicity）与有限见证（Finite Witness）**：
   - **单调性**：若语言 $L$ 满足性质 $\mathcal{C}$，往 $L$ 里再加入更多字符串变成超集 $L' \supseteq L$ 后，依然满足 $\mathcal{C}$。例如“至少含 3 个串”满足单调性；“至多含 3 个串”不满足（多加 1 个串就失效）。
   - **有限见证**：要确认 $L$ 满足 $\mathcal{C}$，只需在 $L$ 中找到某个**有限子集** $F \subseteq L$ 本身就满足 $\mathcal{C}$。例如找出 3 个被接受的串就构成“至少含 3 个串”的有限见证；而“含无穷多个串”找不到任何有限子集满足它。

#### 三句全错！顺着错因看清两大定理的结论与原理

**1. Rice 定理（只能判“非 REC”，不能判“非 R.E.”）**
- **定理内容**：若 $\mathcal{C}$ 是 R.E. 语言的**非平凡语义性质**（既非空集也不是全部 R.E. 语言），则索引集 $I_{\mathcal{C}} = \{\langle M\rangle : L(M) \in \mathcal{C}\}$ **不可判定（$\notin \text{REC}$）**。
- **4 步证明思路（和第 2 节“忽略输入法”完全一样）**：
  - 不妨设空语言 $\emptyset \notin \mathcal{C}$（若 $\emptyset \in \mathcal{C}$，就先证明补性质的索引集 $\overline{I_{\mathcal{C}}}$ 不可判定；因为 REC 对补封闭，原索引集 $I_{\mathcal{C}}$ 也必然不可判定）。
  - 因为 $\mathcal{C}$ 非平凡，必存在某个 R.E. 语言 $L_0 \in \mathcal{C}$，设半判定它的图灵机为 $M_0$。
  - 构造映射归约 $H \le I_{\mathcal{C}}$：给定 $\langle M, w\rangle$，造新机器 $M'(x)$——先运行写死的 $M(w)$；若 $M(w)$ 停机，再运行 $M_0(x)$ 并按 $M_0$ 的结果接受或拒绝（转换函数只拼装 $M'$ 的编码而不实际运行 $M(w)$，必停机）。
  - 核对：若 $M(w)$ 停机，则 $L(M') = L(M_0) = L_0 \in \mathcal{C}$；若 $M(w)$ 不停机，则 $L(M') = \emptyset \notin \mathcal{C}$。由 $H \notin \text{REC}$ 立刻得 $I_{\mathcal{C}} \notin \text{REC}$。
- **对照题干第 1、2 句为何错**：
  - **第 1 句错在“语法性质”**：状态数 $\le 10$ 看编码直接数状态就能在有限步内回答（属于 **REC**），Rice 定理根本不适用。
  - **第 2 句错在“平凡性质”**：给任意图灵机加一个不可达的废状态就能得到另一台识别同一语言的不同机器，所以不存在“唯一”的图灵机，$L_2 = \emptyset$（平凡空集，恒输出“否”即可判定，属于 **REC**）。

**2. Rice–Shapiro 定理（判断语义索引集是不是 R.E. 的精确充要条件）**
- **为什么半判定语义性质会受这两个条件限制？** 设想一台半判定器在有限时间内模拟输入的图灵机 $M$：在任何有限步内，它最多只能观察到 $M$ 接受了**有限个字符串**（构成有限子集 $F \subseteq L(M)$），而且它永远无法确定 $M$ 后面还会不会接受更多串。因此，半判定器要想仅凭看到的有限集合 $F$ 就敢立刻停机说“是”，必须同时做到两件事：
  1. **单调且具有限见证（条件 ①）**：对任意 R.E. 语言 $L$，$L \in \mathcal{C} \iff \text{存在有限子集 } F \subseteq L \text{ 使 } F \in \mathcal{C}$。这样只要观察到一个合法有限见证 $F$，无论 $M$ 以后再接受什么串，结论都不会被推翻。
  2. **有限见证族本身可有效枚举（条件 ②）**：所有满足性质的有限语言的编码集合 $\mathcal{F}_{\mathcal{C}} = \{\langle F\rangle : F\text{ 有限且 } F\in\mathcal{C}\}$ 必须是 **R.E.** 的——否则半判定器就算看到了有限集合 $F$，也算不出来“这个 $F$ 算不算合法见证”。
- **对照题干第 3 句为何错**：第 3 句漏掉了条件 ②！反例：取 $\mathcal{C} = \{L : L \cap \overline{H} \neq \emptyset\}$。它显然单调，而且只要 $L$ 含某个串 $w \in \overline{H}$，单元素集 $\{w\}$ 就是有限见证；但因为 $\overline{H} \notin \text{R.E.}$，半判定器根本无法有效枚举哪些 $\{w\}$ 落在 $\overline{H}$ 里，因此对应的索引集**不是 R.E.**。

::: details 举例对照 · 常见语义性质如何套用 Rice–Shapiro 定理？
- **“$\lvert L(M)\rvert \ge 3$”（至少接受 3 个串）**：单调；有限见证是任意 3 元串集 $\{w_1, w_2, w_3\}$；所有 3 元串集显然可枚举 $\implies$ **R.E. 非 REC**（交错模拟找齐 3 个被接受串就停机）。
- **“$\lvert L(M)\rvert \le 3$”（至多接受 3 个串）**：不单调（已有 3 个串，再多接受第 4 个串就失效） $\implies$ **非 R.E.**。
- **“$L(M)$ 无穷”**：虽然单调（无穷集加串还是无穷），但没有任何有限子集是无穷的（无有限见证） $\implies$ **非 R.E.**。
- **“$L(M)$ 是正则语言 / 空语言 / 有限语言”**：全都不单调（给有限语言或正则语言不断加串可以变成非正则或无穷语言） $\implies$ **全非 R.E.**。
:::

### 不可判定题一图秒杀决策树

<div class="dia"><svg viewBox="0 0 760 286" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-ud" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="14" y="106" width="144" height="68" rx="10" class="node hl"/>
  <text x="86" y="133" text-anchor="middle" font-size="12.5" font-weight="bold">判断语言分类</text>
  <text x="86" y="153" text-anchor="middle" font-size="11">{⟨M⟩ : P(M)}</text>
  <path d="M158,122 C188,122 188,46 218,46" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M158,140 L218,140" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M158,158 C188,158 188,226 218,226" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="220" y="16" width="218" height="60" rx="8" class="node"/>
  <text x="329" y="39" text-anchor="middle" font-size="12" font-weight="bold">① 语法或有界资源限制？</text>
  <text x="329" y="58" text-anchor="middle" font-size="10.5" class="small">|K|≤3 · |⟨M⟩|&lt;1000 · ≤k步 · ≤100格</text>
  <line x1="438" y1="46" x2="478" y2="46" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="480" y="16" width="266" height="60" rx="8" class="node hl"/>
  <text x="613" y="39" text-anchor="middle" font-size="12" font-weight="bold">通常为 REC（可判定）</text>
  <text x="613" y="58" text-anchor="middle" font-size="10.5">Rice 不适用！靠有限枚举或鸽巢原理</text>
  <rect x="220" y="110" width="218" height="60" rx="8" class="node"/>
  <text x="329" y="133" text-anchor="middle" font-size="12" font-weight="bold">② 语义性质但恒真或恒假？</text>
  <text x="329" y="152" text-anchor="middle" font-size="10.5" class="small">L 可数 · 唯一 TM · ∃x∈L 或 y∉L</text>
  <line x1="438" y1="140" x2="478" y2="140" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="480" y="110" width="266" height="60" rx="8" class="node hl"/>
  <text x="613" y="133" text-anchor="middle" font-size="12" font-weight="bold">平凡性质 → REC（Σ* 或 ∅）</text>
  <text x="613" y="152" text-anchor="middle" font-size="10.5">做题第一步必查，防掉进空集/全集坑</text>
  <rect x="220" y="196" width="218" height="60" rx="8" class="node wn"/>
  <text x="329" y="219" text-anchor="middle" font-size="12" font-weight="bold">③ 非平凡语义性质（Rice 生效）</text>
  <text x="329" y="238" text-anchor="middle" font-size="10.5">已确定 Not REC → 查有限见证</text>
  <path d="M438,214 C460,214 460,204 478,204" class="arrow" marker-end="url(#arr-ud)"/>
  <path d="M438,238 C460,238 460,254 478,254" class="arrow" marker-end="url(#arr-ud)"/>
  <rect x="480" y="182" width="266" height="42" rx="7" class="box"/>
  <text x="613" y="200" text-anchor="middle" font-size="11" font-weight="bold">单调有限见证且可枚举 → R.E. 非 REC</text>
  <text x="613" y="216" text-anchor="middle" font-size="10.5" class="small">交错模拟证 R.E. + H ≤ L 证非 REC</text>
  <rect x="480" y="232" width="266" height="42" rx="7" class="box"/>
  <text x="613" y="250" text-anchor="middle" font-size="10.5" font-weight="bold">非单调 / 无有限见证 / 不可枚举 → Not R.E.</text>
  <text x="613" y="266" text-anchor="middle" font-size="10.5" class="small">直接从 H̄ 归约（H̄ ≤ L）一步证毕</text>
</svg></div>

## 4. 正则 / CFG / 图灵机判定问题全景（朋辈 2.4–2.6）

### 真题引入 · 不同机器模型的判定问题分类（24–25 / 25–26 期末）

> Classify each of the following four languages precisely (REC / R.E. but not REC / co-R.E. but not R.E. / neither R.E. nor co-R.E.), and prove that the fourth language $R_{\text{TM}}$ is neither R.E. nor co-R.E.:
>
> 1. $L_1 = \{\langle D\rangle : D\text{ is a DFA and }\lvert L(D)\rvert = 2025\}$;
> 2. $L_2 = \{\langle G\rangle : G\text{ is a CFG and } L(G) = \Sigma^*\}$;
> 3. $\text{TOT}_{\text{TM}}$ (total halting, $A_3$) and $\text{ALL}_{\text{TM}} = \{\langle M\rangle : L(M) = \Sigma^*\}$;
> 4. $R_{\text{TM}} = \{\langle M\rangle : M\text{ is a TM and } L(M)\text{ is regular}\}$.

**先明确记号与英文术语**：
- $\langle D\rangle, \langle G\rangle, \langle M\rangle$ 分别表示一台 DFA、CFG 或图灵机的**编码（encoding）**。
- $A_{\text{TM}} = \{\langle M, w\rangle : M\text{ accepts }w\}$ 表示图灵机的**成员性问题（membership / acceptance problem）**，和停机问题 $H$（halting problem）一样属于 **R.E. 非 REC**（semidecidable but undecidable）。
- **co-R.E.** 表示 **补集（complement）** 可半判定；**双非**（neither R.E. nor co-R.E.）表示原语言和补集都没有半判定器（semidecider）。

#### 逐项判断与关键证明

1. **$L_1$ 可判定（REC）**：
   - 先删去从初态不可达的状态，以及永远走不到任何接受态的废状态。
   - 检查剩余状态图是否有环：有环就能绕环任意多次，接受无穷多个串，数量不可能等于 2025，直接拒绝。
   - 无环时，按从末端往初态的顺序累加计数：每个接受态自身先贡献 1（代表空串），每个状态的总接受后缀数等于它所有出边指向的后继状态计数之和。最后检查初态的计数是否恰好等于 2025 即可。
2. **$L_2 = \text{ALL}_{\text{CFG}}$ 属于 co-R.E. 非 R.E.**：
   - **为什么在 co-R.E. 里？** 补集问“是否存在至少一个串 $w \notin L(G)$”。依次枚举所有字符串 $w$，用下文可判定的 $A_{\text{CFG}}$ 算法检查 $w \in L(G)$ 是否成立；一旦找到漏掉的串就停机接受，因此补集可半判定。
   - **为什么不可判定（计算历史归约 / computation history reduction，$\overline{A_{\text{TM}}} \le \text{ALL}_{\text{CFG}}$）？**
     - 把图灵机 $M$ 在输入 $w$ 上每一步的配置（纸带内容 + 读写头位置 + 当前状态）写成字符串 $C_1, C_2, \dots, C_k$，拼成**合法接受计算历史** $C_1\#C_2^R\#C_3\#C_4^R\cdots\#C_k$（要求：$C_1$ 是 $w$ 的初始配置，$C_k$ 是接受配置，且每对相邻配置 $C_i \to C_{i+1}$ 合法）。
     - **为什么把偶数步反转（$C_2^R, C_4^R, \dots$）？** 因为单栈 PDA 是后进先出的：把 $C_1$ 压进栈后再弹出，弹出顺序正好是倒序，刚好与倒写的 $C_2^R$ 逐字符对齐比对。
     - **为什么构造 CFG 去生成“不合法”历史，而不是“合法”历史？** 验证“所有相邻对都合法”需要同时满足任意多条约束（相当于多次取交，单栈做不到）；但验证“**至少有一处不合法**”（起点错 **或** 终点非接受 **或** 某一对 $C_i, C_{i+1}^R$ 违背转移规则）只需非确定地猜哪一处出错并用栈核对那一对，这是若干 CFL 的**并**，因而所有不合法计算历史构成一个 CFL（可构造出对应的 CFG $G$）。
     - 于是：$M$ 不接受 $w \iff$ 不存在合法接受历史 $\iff$ 所有串都是不合法历史 $\iff L(G) = \Sigma^*$，这就构造出 $\overline{A_{\text{TM}}} \le \text{ALL}_{\text{CFG}}$。因为 $\overline{A_{\text{TM}}} \notin \text{R.E.}$（与 $\overline{H} \notin \text{R.E.}$ 同理），沿归约即推出 $\text{ALL}_{\text{CFG}} \notin \text{R.E.}$，当然也不可判定。
3. **$\text{TOT}_{\text{TM}}$ 与 $\text{ALL}_{\text{TM}}$ 均既非 R.E. 也非 co-R.E.**：
   - 第 2 节已经完整证完 $\text{TOT}_{\text{TM}}$。把第 2 节构造里的“停机”全部改成“停机并接受”，同样得到 $\overline{H} \le \text{ALL}_{\text{TM}}$（非 R.E.）与 $H \le \text{ALL}_{\text{TM}}$（等价于 $\overline{H} \le \overline{\text{ALL}_{\text{TM}}}$，非 co-R.E.）。
4. **完整证明 $R_{\text{TM}}$ 既非 R.E. 也非 co-R.E.**（利用第 2 章已知结论：$\emptyset$ 和 $\Sigma^*$ 是正则语言，$\{0^n 1^n : n\ge 0\}$ 非正则且可由图灵机判定）：
   - **证 $R_{\text{TM}} \notin \text{R.E.}$（构造 $\overline{H} \le R_{\text{TM}}$）**：
     - 给定 $\langle M, w\rangle$，构造 $M'(x)$：先运行写死的 $M(w)$；若 $M(w)$ 停机，再检查输入 $x$ 是否形如 $0^n 1^n$，是则接受、否则拒绝。
     - 双向核对：若 $\langle M, w\rangle \in \overline{H}$（$M(w)$ 不停机），$M'$ 卡死在第一步，$L(M') = \emptyset$（正则 $\implies \langle M'\rangle \in R_{\text{TM}}$）；若 $\langle M, w\rangle \notin \overline{H}$（$M(w)$ 停机），$L(M') = \{0^n 1^n\}$（非正则 $\implies \langle M'\rangle \notin R_{\text{TM}}$）。由 $\overline{H} \notin \text{R.E.}$ 得 $R_{\text{TM}} \notin \text{R.E.}$。
   - **证 $R_{\text{TM}} \notin \text{co-R.E.}$（构造 $H \le R_{\text{TM}}$，等价于 $\overline{H} \le \overline{R_{\text{TM}}}$）**：
     - 给定 $\langle M, w\rangle$，构造 $M''(x)$：先检查 $x$ 是否形如 $0^n 1^n$，若是则**直接接受**；若不是，再运行写死的 $M(w)$，等 $M(w)$ 停机后接受 $x$。
     - 双向核对：若 $\langle M, w\rangle \in H$（$M(w)$ 停机），无论 $x$ 是不是 $0^n 1^n$ 都会被接受，故 $L(M'') = \Sigma^*$（正则 $\implies \langle M''\rangle \in R_{\text{TM}}$）；若 $\langle M, w\rangle \notin H$（$M(w)$ 不停机），只有 $0^n 1^n$ 能在第一步被接受，其余全死循环，故 $L(M'') = \{0^n 1^n\}$（非正则 $\implies \langle M''\rangle \notin R_{\text{TM}}$）。
     - 由此得 $H \le R_{\text{TM}}$，由归约保补即 $\overline{H} \le \overline{R_{\text{TM}}}$，故 $\overline{R_{\text{TM}}} \notin \text{R.E.}$，即 $R_{\text{TM}} \notin \text{co-R.E.}$。

### 按机器模型查判定结果

表中“成员性”问某个具体串 $w$ 是否被接受，“空性”问语言是否一个串也没有。两者算法不同，必须区分。

| 问题类型 | DFA / 正则（**全可判定**） | CFG / PDA（**三可三不可**） | 图灵机 / 无限制文法 |
| :--- | :--- | :--- | :--- |
| **成员性** $w\in L$ | $A_{\text{DFA}}, A_{\text{NFA}}, A_{\text{REX}}$ → **REC**（直接模拟运行） | $A_{\text{CFG}}, A_{\text{PDA}}$ → **REC**（转 CNF 查 $2n-1$ 步） | $A_{\text{TM}}$ / 无限制文法成员性 → **R.E. 非 REC** |
| **空性** $L=\emptyset$ | $E_{\text{DFA}}$ → **REC**（从初态做图搜索 BFS/DFS 看能否到达接受态） | $E_{\text{CFG}}, E_{\text{PDA}}$ → **REC**（自底向上标可产终结串的符号） | $\text{EMPTY}_{\text{TM}}$ → **co-R.E. 非 R.E.**（$\text{SOME}_{\text{TM}}$ 在 R.E.） |
| **有限性** $\lvert L\rvert <\infty$ | $\text{FIN}_{\text{DFA}}$ → **REC**（检查从初态到接受态的路径上是否有环） | $\text{FIN}_{\text{CFG}}$ → **REC**（转 CNF 去无用符后判依赖图有无环） | $\text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}$ → **双非**（既非 R.E. 也非 co-R.E.） |
| **全集性 / 全停机** | $\text{ALL}_{\text{DFA}}$ → **REC**（互换终态与非终态得补 DFA，再判空） | $\text{ALL}_{\text{CFG}}$（$L=\Sigma^*$）→ **co-R.E. 非 R.E.**（计算历史归约 $\overline{A_{\text{TM}}}\le \text{ALL}_{\text{CFG}}$） | $\text{ALL}_{\text{TM}}$ 与 $\text{TOT}_{\text{TM}}$（$A_3$）均 **双非** |
| **等价性** $L_1=L_2$ | $\text{EQ}_{\text{DFA}}$ → **REC**（构造对称差 DFA $(L_1-L_2)\cup(L_2-L_1)$ 再判空） | $\text{EQ}_{\text{CFG}}$ → **co-R.E. 非 R.E.**（配全集文法 $G_{\Sigma^*}$ 得 $\text{ALL}_{\text{CFG}}\le \text{EQ}_{\text{CFG}}$） | $\text{EQ}_{\text{TM}}$ → **双非** |
| **交集空性 / 正则性** | 交集空性 → **REC**（乘积构造交集 DFA 再判空） | $L(G_1)\cap L(G_2)=\emptyset$ → **co-R.E. 非 R.E.**（补集可逐串用 $A_{\text{CFG}}$ 半判定） | $R_{\text{TM}}, \text{CF}_{\text{TM}}, \text{REC}_{\text{TM}}$ → **双非**（均满足 $\overline{H}\le L$ 且 $\overline{H}\le \overline{L}$） |

**CFG 三个可判定问题的标准算法（大题可直接写出）**：
- **$A_{\text{CFG}}$（判定 $w \in L(G)$）**：先将 $G$ 转为乔姆斯基范式 CNF（Chomsky Normal Form，每条规则形如 $A\to BC$ 或 $A\to a$，见[第 3 章](./cfl#cfl-泵引理-pumping-theorem-for-cfl)）。若 $w = e$，直接检查规则集是否含 $S_0 \to e$；若 $\lvert w\rvert = n \ge 1$，任何 CNF 推导恰好需要 $2n-1$ 步，穷举全部有限条 $2n-1$ 步推导检查能否推出 $w$（必停机）。
- **$E_{\text{CFG}}$（判定 $L(G) = \emptyset$）**：自底向上标记“能推出终结串的符号”——先标所有终结符与 $e$；只要某条规则 $A \to X_1\cdots X_k$ 右侧全部符号已被标记，就标记 $A$；重复直至不再有新符号被标记。检查起始符 $S$ 是否被标记即可。
- **$\text{FIN}_{\text{CFG}}$（判定 $\lvert L(G)\rvert < \infty$）**：先转为 CNF，删去不能产生终结串以及从 $S$ 不可达的无用非终结符；对剩余非终结符画有向依赖图（$A \to BC$ 连边 $A\to B,\ A\to C$），$L(G)$ 无穷当且仅当该依赖图含环。

## 5. 【课堂与前瞻补充】可枚举性与计算复杂性概览

### 枚举器（Enumerator）与两类可枚举语言

**枚举器（enumerator）** 是一台带专用只写输出纸带的图灵机：从空输入启动后，不断在输出带上打印字符串（用分隔符隔开），它最终打印出的全部字符串组成其枚举的语言 $L$（允许重复打印；若语言无穷则永不停机）。

1. **普通可枚举（Turing-enumerable） $\iff$ R.E. 语言**：
   - **枚举器 $\implies$ 半判定器**：想知道串 $w$ 是否属于 $L$，就运行枚举器并在输出带上逐个核对；一旦打印出 $w$ 就停机接受（若 $w \notin L$，因为输出没有顺序保证，可能永远等不到也无法提前停机）。
   - **半判定器 $\implies$ 枚举器**：用交错模拟轮流推进半判定器在 $\Sigma^*$ 各串上的运行，每发现一个被接受的串就打印到输出带上。
2. **严格递增可枚举（按先长度、同长再按字典序 / shortlex order 输出） $\iff$ REC 语言**：
   - **严格递增枚举器 $\implies$ 判定器**：若 $L$ 有限，直接查表即可判定；若 $L$ 无穷，想知道串 $w$（如 `01`）是否在 $L$ 中，只需运行枚举器——因为排在 `01` 之前的串只有有限个，必然在有限步内打印出 `01`（接受）或打印出排在 `01` 之后的串（如 `10`，说明跳过了 `01`，立刻拒绝）。
   - **判定器 $\implies$ 严格递增枚举器**：按 shortlex 顺序逐个生成 $\Sigma^*$ 中的串，交给总停机的判定器检查，接受就打印，拒绝就跳过。

::: details 延伸 · 为什么任意无穷的 R.E. 语言必含无穷的可判定子集？
取该无穷 R.E. 语言的无序枚举器，保留它打印的第 1 个串；此后只保留在 shortlex 顺序下严格排在上一个保留串后面的串。由于每个串前面只有有限个串，而原语言有无穷多个不同成员，因此总能等到下一个排在更后面的串。保留下来的子序列严格递增且无穷，按上面的等价定理，这个无穷子集必然是 REC（可判定）语言。
:::

### 计算复杂性概览（$P$、$NP$ 与 $NP$-完全）

前面第 1–4 节问的是“**能不能**在有限步内算出来”（可判定性）；**计算复杂性（computational complexity）** 进一步问：对可以判定的问题，输入长度 $n$ 变大时，**需要跑多少步**？

- **多项式时间（polynomial time）**：存在常数 $k$，使算法对任意长度为 $n$ 的输入，至多运行 $O(n^k)$ 步就停机（如 $n^2, n^3$；相对地，$2^n$ 属于指数时间）。
- **语言类 $P$**：能被标准 **确定性图灵机（DTM）** 在多项式时间内判定的全部语言。$P$ 对补、并、交、连接等运算封闭（例如 $A, B \in P \implies AB \in P,\ \overline{A} \in P$）。
- **语言类 $NP$**：能被 **非确定性图灵机（NTM）** 在多项式时间内判定的全部语言。等价定义是**多项式时间可验证（polynomial-time verifiable）**：虽然直接找出答案可能很难，但只要有人给出一个多项式长度的证据（certificate），确定性图灵机就能在多项式时间内验证它对不对（例如给出一组变量赋值，代进布尔公式很快就能验出公式是不是真）。
  - 已知包含关系：$P \subseteq NP \subseteq \text{REC}$；$P = NP$ 是否成立仍是未解问题；且 $A, B \in NP \implies AB \in NP$。
- **多项式时间归约（polynomial-time reduction）$A \le_P B$**：与第 2 节一般映射归约 $A \le B$ 写法相同（$w \in A \iff f(w) \in B$），但额外要求转换函数 $f$ 必须在**多项式时间内**算完（这样才能保证 $B \in P \implies A \in P$）。
- **$NP$-完全（$NP$-complete, NPC）**：语言 $C$ 属于 NPC，当且仅当同时满足两条：
  1. $C \in NP$（自身在 $NP$ 内）；
  2. 对所有 $A \in NP$ 都有 $A \le_P C$（至少和 $NP$ 里每个问题一样难，即 $NP$-hard）。
  - **证明一个新问题 $B \in \text{NPC}$ 的常用传递性**：只需证明 $B \in NP$，并找一个已知 NPC 问题 $A$ 构造 $A \le_P B$。原因是 $A \in \text{NPC}$ 已保证每个 $X \in NP$ 都满足 $X \le_P A$，再把多项式转换函数与 $A \le_P B$ 的转换函数首尾相接（多项式的复合仍是多项式），立刻得到 $X \le_P B$。
  - **三个经典 NPC 代表问题**：
    - **SAT（布尔可满足性问题）**：给定一个布尔逻辑公式，问是否存在一组真/假赋值使整个公式取真；
    - **团问题（Clique）**：给定无向图 $G$ 和整数 $k$，问是否存在 $k$ 个两两之间都有边相连的顶点；
    - **顶点覆盖（Vertex Cover）**：给定无向图 $G$ 和整数 $k$，问能否选出至多 $k$ 个顶点覆盖图中每一条边（使每条边至少有一个端点在所选集合中）。

::: tip 本章回听定位（2026-12-12 朋辈辅学 · 1:29:42，主讲可判定性）
- **证明题优先回听**：`03:45` **规约方向** · `10:16` **可数性与停机问题** · `14:06` **对角线证明** · `23:58` **规约例题**。
- **全章完整时间点**：`00:08` 图灵机编码 · `03:45` 规约方向 · `10:16` 可数性与停机问题 · `14:06` 对角线证明 · `23:58` 规约例题 · `45:41` **Rice 定理与半判定性** · `1:07:26` 正则语言和上下文无关语言的判定问题（另见 `2026-10-24` 前瞻 `40:01` 不可判定性与规约、`48:25` 复杂性概览）。
:::

<SectionPractice section="undecidability" />
