# 判定问题、归约与复杂性概览

## 1. 把图灵机当成输入：有界检测、通用图灵机与停机问题 {#church–turing-论题与通用图灵机-utm}

### 真题引入 · 给定一台图灵机的代码，能提前判断它会走超 100 格吗？（Quiz 2 第 15 题）

> 给定任意图灵机编码 $\langle M\rangle$，是否存在一台总停机的图灵机，能判定“$M$ 在空输入上运行期间**是否会访问超过 100 个纸带格子**”？
>
> - **A.** 可以，对任意 $M$ 都能判定
> - **B.** 不能判定
> - **C.** 只能半判定（正例可停机确认，反例无法判定）
> - **D.** 仅在保证 $M$ 停机时可判定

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

> 对应[本页第 9 题](#q9)与[第二次小测第 15 题](./quiz2#q15)。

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

> 不使用 Rice 定理（见下文第 3 节），证明语言 $L = \{\langle M_1, M_2\rangle : M_1, M_2\text{ 是 TM 且 } L(M_1)\cap L(M_2)\neq\emptyset\}$ 是 R.E. 但非 REC。

**先读懂题干**：
- $\langle M_1, M_2\rangle$ 表示把两台图灵机的编码拼在一起作为输入。
- $L(M_1)\cap L(M_2)\neq\emptyset$ 问的是：是否存在**至少一个字符串 $x$**，同时被 $M_1$ 和 $M_2$ 接受。
- 题目要求证明两件事：① 存在半判定器，当存在共同接受串时能在有限步内找到并停机接受（$L\in\text{R.E.}$）；② 不存在总停机判定器，能对所有图灵机对都在有限步内回答“有还是没有”（$L\notin\text{REC}$）。

#### 借这道题理解映射归约 $A \le B$ 与辅助机构造

<div class="dia"><svg viewBox="0 0 560 142" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="8" y="36" width="106" height="62" rx="8" class="node"/>
  <text x="61" y="61" text-anchor="middle" font-size="12" font-weight="bold">归约输入</text>
  <text x="61" y="80" text-anchor="middle" font-size="11.5">⟨M, w⟩</text>
  <line x1="114" y1="67" x2="156" y2="67" class="arrow" marker-end="url(#arr-red)"/>
  <text x="135" y="57" text-anchor="middle" font-size="10.5">拼装 f</text>
  <rect x="158" y="14" width="234" height="114" rx="10" class="box"/>
  <text x="275" y="34" text-anchor="middle" font-size="11.5" font-weight="bold">造出的新机器 M₁（接收任意输入 x）</text>
  <rect x="174" y="46" width="202" height="32" rx="6" class="node hl"/>
  <text x="275" y="66" text-anchor="middle" font-size="11">① 忽略 x，运行写死的 M(w)</text>
  <rect x="174" y="86" width="202" height="30" rx="6" class="node"/>
  <text x="275" y="105" text-anchor="middle" font-size="11">② 若 M(w) 停机 → 接受 x</text>
  <line x1="392" y1="50" x2="432" y2="40" class="arrow" marker-end="url(#arr-red)"/>
  <line x1="392" y1="88" x2="432" y2="98" class="arrow" marker-end="url(#arr-red)"/>
  <rect x="434" y="16" width="118" height="46" rx="8" class="node"/>
  <text x="493" y="36" text-anchor="middle" font-size="11" font-weight="bold">M(w) 停机</text>
  <text x="493" y="53" text-anchor="middle" font-size="10.5">L(M₁) = Σ*（非空）</text>
  <rect x="434" y="76" width="118" height="46" rx="8" class="node wn"/>
  <text x="493" y="96" text-anchor="middle" font-size="11" font-weight="bold">M(w) 不停机</text>
  <text x="493" y="113" text-anchor="middle" font-size="10.5">L(M₁) = ∅（空）</text>
</svg></div>

**映射归约（mapping reduction）$A\le B$** 是指存在一个**对所有输入都总停机可计算**的转换函数 $f$（教材也记作 $\tau$），满足 $x\in A\iff f(x)\in B$。

**为什么一定要把已知难题（如 $H$）放在左边，构造 $H \le L$？** 按三步逆否推理看清方向：
1. 如果右边的 $B$ 可判定（有判定器 $D_B$），那么对任意输入 $x$，先用总停机的 $f$ 算出 $f(x)$、再把 $f(x)$ 交给 $D_B$ 运行，就得到了 $A$ 的总停机判定器——即 **$B \in \text{REC} \implies A \in \text{REC}$**（同理 $B \in \text{R.E.} \implies A \in \text{R.E.}$）。
2. 取逆否命题，立刻得到 **$A \notin \text{REC} \implies B \notin \text{REC}$**（以及 $A \notin \text{R.E.} \implies B \notin \text{R.E.}$）。
3. 因此要证目标语言 $L$ 不可判定，必须把**已知不可判定的 $H$ 放左边**（构造 $H \le L$）；要证 $L$ 不可半判定，必须把**已知非 R.E. 的 $\overline{H}$ 放左边**（构造 $\overline{H} \le L$）。

**证明分两部分**：
  1. **证 $L \in \text{R.E.}$（交错半判定 / dovetailing）**：按**长度递增、同长按字典序**（shortlex）列出 $\Sigma^* = \{x_1, x_2, \dots\}$。外层枚举步数上限 $t = 1, 2, \dots$，第 $t$ 轮对前 $t$ 个串 $x_1,\dots,x_t$ 分别模拟 $M_1, M_2$ 各至多 $t$ 步。只要有串同时被接受即停机接受。
  2. **证 $H\le L$（造转换函数 $f$）**：给定 $\langle M,w\rangle$，转换函数 $f$ 输出一对新机器的编码 $\langle M_1, M_2\rangle$：
     - $M_1$ 的规则定义为：收到任意输入 $x$ 后忽略 $x$，改为模拟写死在代码里的 $M(w)$，一旦模拟停机就接受 $x$；
     - $M_2$ 固定为接受所有字符串的图灵机（$L(M_2)=\Sigma^*$）。
  3. **双向验证与 $f$ 的可计算性**：
     - 若 $\langle M,w\rangle \in H$（$M(w)$ 停机），则 $M_1$ 接受每个 $x$，即 $L(M_1)=\Sigma^*$，交集 $L(M_1)\cap L(M_2)=\Sigma^*\neq\emptyset$，故 $\langle M_1, M_2\rangle \in L$；
     - 若 $\langle M,w\rangle \notin H$（$M(w)$ 不停机），则 $M_1$ 对每个 $x$ 都死循环，即 $L(M_1)=\emptyset$，交集为空，故 $\langle M_1, M_2\rangle \notin L$；
     - **为什么 $f$ 一定总停机？** $f$ 只负责把 $\langle M, w\rangle$ 的字符文本拼进新机器 $M_1$ 的编码模板里并输出，**绝不在转换阶段实际运行 $M(w)$**，因此 $f$ 必然有限步停机。由 $H\notin\text{REC}$ 推得 $L\notin\text{REC}$。

::: details 归约方向与题目变式
- 同一个转换也满足 $x\notin A\iff f(x)\notin B$，因此 $\overline A\le\overline B$。若 $B$ 可判定或可半判定，先做转换就给出 $A$ 的相应算法。反过来，若 $A$ 不可判定或不可半判定，$B$ 也做不到相应的事。
- 若第二台机器必须是 DFA，用一个状态、对每个字符自环且接受的 DFA 即可。
- 若 $A=\{a^n b^n c^n:n\ge0\}$，$B=\{a\}$，也有 $A\le B$。先判定输入是否属于 $A$，属于就输出 `a`，否则输出 `b`。这种归约允许先解决原问题，所以无法据此比较两个算法的速度。
:::

> 对应练习：页底[第 2 题](#q2)、[第 4 题](#q4)、[第 8 题](#q8)、[第 10 题](#q10)、[第 11 题](#q11)、[第 12 题](#q12) + [专题刷题页 · 交错模拟与 $H \le L$ 分步题](./practice#sg-undec)。

### 停机问题三大变体（朋辈 1.6 核心构造）

#### 只限制输入长度，能否像限制纸带格数那样判定？

“1000 步内是否停机”只要模拟 1000 步就能回答。“有没有长度不超过 100 的输入让机器停机”却没有给出运行步数上限。可以轮流模拟这些输入，找到一个停机的就回答“是”。

若还能保证回答“否”，就能解决一般停机问题。给定 $M,w$，构造一台忽略自身输入、只运行 $M(w)$ 的机器。连空串也足够触发模拟，所以存在短输入让它停机，当且仅当 $M(w)$ 停机。这正是下面前两行共用的构造。

| 变体语言 | 准确分类 | 构造精髓 |
| :--- | :---: | :--- |
| **$A_1 = H_e$**（$M$ 在空串 $e$ 上停机） | **R.E. 非 REC** | 显然 R.E.；归约 $H \le A_1$：对 `"M""w"` 构造 $M'(u)$ 忽略 $u$ 直接运行 $M(w)$。 |
| **$A_2 = \text{SOME}_{\text{TM}}$**（存在某输入使 $M$ 停机） | **R.E. 非 REC** | 交错模拟证 R.E.：第 $i$ 轮对前 $i$ 个串 $w_1,\dots,w_i$ 各跑 $i$ 步，任一停机就停机；同上 $H \le A_2$ 证非 REC。 |
| **$A_3=\text{TOT}_{\text{TM}}$**（每个输入都停机） | 既非 R.E. 也非 co-R.E. | 用下方“按输入长度 $|u|$ 截断步数”构造证 $\overline{H}\le \text{TOT}_{\text{TM}}$（非 R.E.），再配“擦输入跑 $M(w)$”证 $\overline{H}\le \overline{\text{TOT}_{\text{TM}}}$（非 co-R.E.）。 |

**如何证明 $A_3 = \text{TOT}_{\text{TM}} = \{\langle M\rangle : M\text{ 对所有输入 }u\text{ 都停机}\}$ 不是 R.E.（构造 $\overline{H} \le \text{TOT}_{\text{TM}}$）？**
- **目标**：给定任意 $\langle M, w\rangle$，构造新机器 $M'$，使 **$M(w)$ 不停机 $\iff M'$ 对所有输入 $u$ 都停机**。
- **正确构造（按输入长度 $|u|$ 截断步数）**：$M'$ 收到任意输入 $u$ 后，模拟 $M(w)$ **至多 $|u|$ 步**：
  - 若 $M(w)$ 在 $|u|$ 步内停机 $\implies M'$ 故意进入死循环；
  - 若 $M(w)$ 在 $|u|$ 步内未停机 $\implies M'$ 立刻停机。
- **双向核对**：
  - 若 $M(w)$ 永不停机，则对**每个**输入 $u$，$M(w)$ 都不可能在 $|u|$ 步内停机，于是 $M'$ 对所有 $u$ 都停机（$\langle M'\rangle \in \text{TOT}_{\text{TM}}$）；
  - 若 $M(w)$ 在第 $k$ 步停机，则对所有长度 $|u| \ge k$ 的输入，$M'$ 都会在模拟到第 $k$ 步时发现停机并转入死循环，因此 $M'$ 不是全停机（$\langle M'\rangle \notin \text{TOT}_{\text{TM}}$）。

::: danger 经典排错：构造 $M'(u)$ 时为什么不能写成 `if M halts on w: loop else: halt`？
上面的截断写法把“等 $M(w)$ 停不停”变成了“只跑有限的 $|u|$ 步”，每一步检查必停机。如果直接写朴素的 `if M halts on w: loop else: halt`，由于“$M(w)$ 是否停机”本身不可判定，$M'$ 只能亲自去跑 $M(w)$：一旦 $M(w)$ 真的不停机，$M'$ 自己就会卡死在 `if` 条件里，永远走不到 `else: halt`，结果连一个输入都没法停机！
:::

### 期末压轴归约 4 大高频构造招式与真题证明补丁

写不可判定性大题（尤其**禁用 Rice 定理**时），按目标语言特征直接选用下表 4 种构造之一，每题写全“$\tau$ 可计算 + 正向蕴含 + 反向蕴含 + 结论”四句即可拿满步骤分：

| 构造招式 | 适用目标语言（代表真题） | 辅助机 $M'(x)$ 的核心写法 | 为什么能把 $M(w)$ 停机/不停机分开 |
| :--- | :--- | :--- | :--- |
| **① 直接擦输入法** | $L(M)$ 有限（23–24 大题 7b）、$L(M_1)\cap L(M_2)\neq\emptyset$（24–25 大题 6b）、$\lvert L(M)\rvert \le 3$ vs $\ge 3$ | 忽略 $x$，在纸带写 $w$ 并运行 $M(w)$，停机则接受 | $M(w)$ 停 $\Rightarrow L(M')=\Sigma^*$（无穷）；不停 $\Rightarrow L(M')=\emptyset$（有限）。按目标在 $\emptyset$ 还是 $\Sigma^*$ 为真，决定从 $H$ 还是 $\overline{H}$ 归约 |
| **② 按 $\lvert x\rvert$ 截断步数法** | $\text{TOT}_{\text{TM}}$、$L(M)$ 无限、接受所有偶数 / 回文串 | 模拟 $M(w)$ 至多 $\lvert x\rvert$ 步；步内停机则循环/拒收，否则立即停机接受 | $M(w)$ 第 $k$ 步停 $\Rightarrow$ 仅接受 $\lvert x\rvert < k$ 的有限个串；不停 $\Rightarrow$ 接受全部 $\Sigma^*$（含所有偶数/回文串），得 $\overline{H} \le L$ |
| **③ 分输入域拼装法** | $\lvert L(M)\rvert$ 为素数、$L(M)$ 与 $\overline{L(M)}$ 均无穷、$R_{\text{TM}}$（正则性） | **素数例**：$x\in\{a,b\}$ 直接接受，$x\in\{c,d\}$ 模拟 $M(w)$，其余拒绝。<br>**双无穷例**：$\lvert x\rvert$ 奇数直接接受，偶数模拟 $M(w)$ | 素数例：$M(w)$ 不停得 2 个串（素数），停得 4 个串（合数）；双无穷例：不停得所有奇长串（补为所有偶长串，双无穷），停得 $\Sigma^*$（补为空），均得 $\overline{H} \le L$ |
| **④ 固定陪衬双机法** | $e\in L(M_1)-L(M_2)$、$L(M_1)=L(M_2)\cup L(M_3)$ | 让其中一台机器固定成常量机（如 $M_1$ 只接受 $e$，或 $M_2,M_3$ 恒不停机），另一台按招式 ① 模拟 $M(w)$ | 把多机比较退化为单机停机与否的判定，直接建立 $\overline{H} \le L$ |

::: details 23–24 / 24–25 高频判断题完整推导（$D_{\text{DFA}}$、对称归约与补集恒等式）
1. **$D_{\text{DFA}} = \{\langle D\rangle : D\text{ 是 DFA 且 }\langle D\rangle \notin L(D)\}$ 递归但非正则（24–25 判断题）**：
   - **递归**：任意 DFA 必在输入读完时停机，图灵机模拟 $D(\langle D\rangle)$ 并在 $D$ 拒绝时接受、接受时拒绝即可判定。
   - **非正则（对角线）**：若 $D_{\text{DFA}}$ 正则，设 DFA $D^*$ 识别它，则 $\langle D^*\rangle \in D_{\text{DFA}} \iff \langle D^*\rangle \notin L(D^*) = D_{\text{DFA}}$，矛盾。
2. **$A \le \overline{A}$ 且 $A \in \text{R.E.} \implies A \in \text{REC}$（23–24 判断题）**：由归约保补得 $\overline{A} \le A$；又 $A\in\text{R.E.}$ 且 R.E. 沿归约向左传递，故 $\overline{A}\in\text{R.E.}$，从而 $A$ 与 $\overline{A}$ 皆为 R.E. $\implies A\in\text{REC}$。
3. **$A, B \in \text{R.E.}$、$\overline{A\cup B}\in\text{REC}$、$A\cap B = \emptyset \implies A, B \in \text{REC}$（24–25 判断题）**：因为 $A, B$ 不交，有 $\overline{B} = \overline{A\cup B} \cup A$；已知 $\overline{A\cup B}$ 是 REC（亦为 R.E.），$A$ 是 R.E.，而 R.E. 对并封闭，故 $\overline{B}\in\text{R.E.}$，于是 $B$ 与 $\overline{B}$ 皆为 R.E. $\implies B\in\text{REC}$（同理 $A\in\text{REC}$）。
:::

## 3. 证明方法、Rice 定理与 Rice–Shapiro 定理 {#可枚举性、rice-定理与判定问题全景}

### 真题引入 · 判断图灵机性质能不能被判定（23–25 期末 & 12/22 课堂）

> 判断以下三句话的正误：
>
> 1. 语言 $L_1 = \{\langle M\rangle : M\text{ 的状态数}\le 10\}$ 是非平凡性质，可用 Rice 定理证不可判定；
> 2. 语言 $L_2 = \{\langle M\rangle : M\text{ 是唯一能半判定 } L(M)\text{ 的图灵机}\}$ 不可判定；
> 3. 若某图灵机语义性质单调且具有有限见证，则对应的图灵机索引集必为 R.E.。

**先解释题干里的四个关键术语**：
- **非平凡性质（Nontrivial Property）**：既不是所有 R.E. 语言都满足，也不是没有任何 R.E. 语言满足的性质（至少有一个满足、至少有一个不满足）。
- **索引集（Index Set）**：满足同一语言性质 $\mathcal{C}$ 的全部图灵机编码组成的集合，写作 $\{\text{“}M\text{”} : L(M) \in \mathcal{C}\}$。
- **单调性（Monotonicity）**：如果一个语言 $L$ 已经满足性质 $\mathcal{C}$，往 $L$ 里再加入更多字符串（变成超集 $L' \supseteq L$）后，依然满足 $\mathcal{C}$。例如“至少含 3 个串”满足单调性，“至多含 3 个串”不满足。
- **有限见证（Finite Witness）**：要确认 $L$ 满足性质 $\mathcal{C}$，只需在 $L$ 中找到某个**有限子集** $F \subseteq L$ 本身就满足 $\mathcal{C}$。例如找出 3 个被接受的串就足以确认“至少含 3 个串”；而“包含无穷多个串”找不到任何有限见证。

**三句全错！顺着错因掌握两大定理的精确边界**：
1. **Rice 定理（朋辈 2.3）**：设 $\mathcal{C}$ 是 R.E. 语言的**非空真子集**（即**非平凡的语言语义性质**，只依赖 $L(M)$ 不依赖机器写法），则 $\{\text{“}M\text{”} : L(M) \in \mathcal{C}\}$ **不可判定（Not REC）**。
   - **第 1 句错在语法性质**：状态数 $\le 10$ 依赖机器写法，直接数编码里的状态数即可判定（REC），不适用 Rice；
   - **第 2 句错在平凡性质**：任何图灵机加个废状态都能造出另一台等价机，所以不存在“唯一”的机器，$L_2 = \emptyset$（平凡空集，必为 REC）！
   - **能力上限**：Rice 定理**只能证非 REC，绝不能用来证非 R.E.**！
2. **Rice–Shapiro 定理（精确充要条件，第 3 句漏了第 ② 条！）**：
   语义索引集 $\{\text{“}M\text{”} : L(M) \in \mathcal{C}\}$ 是 **R.E.**，**当且仅当同时满足**：
   - ① **单调且有限支撑（必要条件）**：对任意 R.E. 语言 $L$，$L \in \mathcal{C} \iff \text{存在有限语言 } F \subseteq L \text{ 使 } F \in \mathcal{C}$；
   - ② **有限见证族可有效枚举（补齐充分性）**：满足性质的所有有限语言编码集合 $\mathcal{F}_{\mathcal{C}} = \{\langle F\rangle : F\text{ 有限且 } F\in\mathcal{C}\}$ 本身是 **R.E.** 的！
   - **缺第 ② 条的反例**：$\mathcal{C} = \{L : L\cap \overline{H}\neq\emptyset\}$ 单调且有单点有限见证 $\{w\}\ (w\in\overline{H})$，但有限见证族不可有效枚举，故索引集**并非 R.E.**！

::: details 应用 · 有限见证能确认哪些性质？
要证明语言至少有三个串，只需找出三个不同的被接受串。所有三元组都能依次列出，轮流模拟即可。这个性质可半判定，由 Rice 定理又知它不可判定。

如果性质是“至多三个串”，已观察到的三个串不能排除第四个。空语言、有限语言、正则语言这些性质都可能在加入其他串后失效，不满足单调性。“包含无穷多个串”虽然单调，却没有任何有限子集满足这个性质。
:::

> 对应练习：页底[第 3 题](#q3)、[第 7 题](#q7)、[第 14 题](#q14)。

### 不可判定题一图秒杀决策树（高清 SVG）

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

> 判定以下四个语言的准确分类，并证明第 4 个语言 $R_{\text{TM}}$ 既非 R.E. 也非 co-R.E.：
>
> 1. $L_1 = \{\langle D\rangle : D\text{ 是 DFA},\ \lvert L(D)\rvert = 2025\}$；
> 2. $L_2 = \{\langle G\rangle : G\text{ 是 CFG},\ L(G) = \Sigma^*\}$；
> 3. $\text{TOT}_{\text{TM}}$（全停机，$A_3$）与 $\text{ALL}_{\text{TM}}$（$L(M)=\Sigma^*$）；
> 4. $R_{\text{TM}} = \{\langle M\rangle : M\text{ 是 TM},\ L(M)\text{ 是正则语言}\}$。

先明确记号：$\langle D\rangle, \langle G\rangle, \langle M\rangle$ 分别表示一台 DFA、CFG 或图灵机的编码；**co-R.E.** 表示补集可半判定；**既非 R.E. 也非 co-R.E.**（简称双非）表示原语言和它的补集都没有半判定器。

#### 逐项判断

1. **$L_1$ 可判定。** 只保留从初态可达且还能到达接受态的状态。若其中有环，绕环任意多次会得到无穷多个被接受串。若无环，从没有出边的末端状态倒着往前累加（逆拓扑序），统计每个状态能接受的后缀个数：接受态先计入空串，再把各字符对应后继的计数相加，检查初态结果是否等于 2025。
2. **$L_2$ 属于 co-R.E. 且不可判定。** 逐个枚举串并检查文法能否生成它。找到漏掉的串就能确认“不等于全集”，因此补集可以半判定。不可判定性用 **计算历史归约（computation history reduction）** 证明：把图灵机运行 $M(w)$ 的每一步配置拼成计算历史串 $C_1\#C_2^R\#C_3\#C_4^R\cdots$（偶数步反转是因为栈后进先出：把 $C_1$ 压栈后弹出时为倒序，恰好与倒写的 $C_2^R$ 逐字符对齐，使单栈 PDA 能核对相邻两步是否违背转移规则），于是所有“不合法的接受计算历史”构成一个 CFL（对应一个 CFG $G$）；$M(w)$ 不接受 $\iff$ 不存在合法接受历史 $\iff L(G)=\Sigma^*$，从而把 $\overline{A_{\text{TM}}}$ 归约到 $\text{ALL}_{\text{CFG}}$。
3. **全停机与全接受都既非 R.E. 也非 co-R.E.。** 前者允许拒绝，后者不允许。第 2 节的有界模拟构造让所有停机分支都接受，就同时证明了两者非 R.E.。反方向，让新机器忽略输入，等 $M(w)$ 停机才接受。若 $M(w)$ 不停机，新机器既不能全停也不能全接受。因此 $\overline H$ 也能归约到这两个问题各自的补集。
4. **$R_{\text{TM}}$ 的两边都不能半判定。** 下面分别构造两台机器，一台在原机不停时识别正则语言，另一台恰好相反。

### 关键证明备忘（朋辈 2.6 · 证 $R_{\text{TM}}$ 与 $\overline{R_{\text{TM}}}$ 均非 R.E.）

- **证 $R_{\text{TM}} \notin \text{R.E.}$（归约 $\overline{H} \le R_{\text{TM}}$）**：
  - 构造 $M'(x)$：先运行 $M(w)$；若 $M(w)$ 停机，再检查 $x \in \{0^n 1^n\}$ 并据此接受或拒收。
  - 若 $M(w)$ 不停机，则 $L(M') = \emptyset$（正则）；若 $M(w)$ 停机，则 $L(M') = \{0^n 1^n\}$（非正则）。
- **证 $R_{\text{TM}} \notin \text{co-R.E.}$（归约 $\overline{H} \le \overline{R_{\text{TM}}}$，等价于 $H \le R_{\text{TM}}$）**：
  - 构造 $M''(x)$：先检查 $x$ 是否形如 $0^n 1^n$（不是则拒收）；若是，则模拟 $M(w)$ 至多 $n$ 步，步内停机就拒收、未停机则接受。（等价写法：若 $x\in\{0^n1^n\}$ 直接接受，否则等 $M(w)$ 停机后接受。）
  - 若 $M(w)$ 不停机，则 $L(M'') = \{0^n 1^n\}$（非正则）；若 $M(w)$ 停机，则 $L(M'')$ 为有限集或 $\Sigma^*$（正则）。

> 对应练习：页底[第 5 题](#q5)、[第 13 题](#q13) + [专题刷题页 · 非 R.E. 归约分步题](./practice#sg-undec-ext)。

### 按机器模型查判定结果

表中“成员性”问某个串是否被接受，“空性”问有没有任何串被接受。两者各自需要不同的算法。

| 问题类型 | DFA / 正则（**全可判定**） | CFG / PDA（**三可三不可**） | 图灵机 / 无限制文法 |
| :--- | :--- | :--- | :--- |
| **成员性** $w\in L$ | $A_{\text{DFA}}, A_{\text{NFA}}, A_{\text{REX}}$ → **REC** | $A_{\text{CFG}}, A_{\text{PDA}}$ → **REC** | $A_{\text{TM}}$ / 无限制文法成员性 → **R.E. 非 REC** |
| **空性** $L=\emptyset$ | $E_{\text{DFA}}$（可达 BFS）→ **REC** | $E_{\text{CFG}}, E_{\text{PDA}}$（标可产终结符）→ **REC** | $\text{EMPTY}_{\text{TM}}$ → **co-R.E. 非 R.E.**（$\text{SOME}_{\text{TM}}$ 在 R.E.） |
| **有限性** $\lvert L\rvert <\infty$ | 检查从初态到接受态的路径上是否有环 → **REC** | CNF 去无用符判环 → **REC** | $\text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}$ → **双非**（既非 R.E. 也非 co-R.E.） |
| **全集性 / 全停机** | $\text{ALL}_{\text{DFA}}$（取补判空）→ **REC** | $\text{ALL}_{\text{CFG}}$（$L=\Sigma^*$）→ **co-R.E. 非 R.E.**（借交替反转计算历史串 $\overline{L_M}$ 证 $\overline{A_{\text{TM}}}\le \text{ALL}_{\text{CFG}}$） | 全接受 $\text{ALL}_{\text{TM}}$（$L=\Sigma^*$）与全停机 $\text{TOT}_{\text{TM}}$（$A_3$）均 **双非** |
| **等价性** $L_1=L_2$ | $\text{EQ}_{\text{DFA}}$（对称差判空）→ **REC** | $\text{EQ}_{\text{CFG}}$（$\text{ALL}_{\text{CFG}}\le \text{EQ}_{\text{CFG}}$）→ **co-R.E. 非 R.E.** | $\text{EQ}_{\text{TM}}$ → **双非** |
| **交集空性 / 正则性** | 交集空性 → **REC** | $L(G_1)\cap L(G_2)=\emptyset$ → **co-R.E. 非 R.E.** | $R_{\text{TM}}, \text{CF}_{\text{TM}}, \text{REC}_{\text{TM}}$ → **双非**（均满足 $\overline{H}\le L$ 且 $\overline{H}\le \overline{L}$！） |

**CFG 三个可判定问题的标准算法（大题可直接写出）**：
- **$A_{\text{CFG}}$（判定 $w \in L(G)$）**：先将 $G$ 转为 CNF（见[第 2 讲](./cfl#cfl-泵引理-pumping-theorem-for-cfl)）。若 $w = e$，直接检查规则集是否含 $S_0 \to e$；若 $\lvert w\rvert = n \ge 1$，任何 CNF 推导恰好需要 $2n-1$ 步，穷举全部有限条 $2n-1$ 步推导检查能否推出 $w$（必停机）。
- **$E_{\text{CFG}}$（判定 $L(G) = \emptyset$）**：自底向上标记“能推出终结串的符号”——先标所有终结符与 $e$；只要某条规则 $A \to X_1\cdots X_k$ 右侧全部符号已被标记，就标记 $A$；重复直至不再有新符号被标记。检查起始符 $S$ 是否被标记即可。
- **$\text{FIN}_{\text{CFG}}$（判定 $\lvert L(G)\rvert < \infty$）**：先转为 CNF，删去不产终结串与从 $S$ 不可达的无用非终结符；对剩余非终结符画有向依赖图（$A \to BC$ 连边 $A\to B,\ A\to C$），$L(G)$ 无穷当且仅当该依赖图含环。

## 5. 【课堂与前瞻补充】可枚举性与计算复杂性概览

### 枚举器（Enumerator）能告诉我们什么？

**枚举器（enumerator）** 是一台带专用只写输出纸带的图灵机：从空输入启动后，不断在输出带上打印字符串（用分隔符隔开），它打印出来的全部字符串组成其枚举的语言 $L$（成员最终都会被打印，允许重复打印，若语言无穷则永不停机）。想知道 `01` 是否属于这个语言，可以等枚举器输出它。没有顺序保证时，等多久都无法仅凭“还没看到”排除它。这给出了半判定算法。反过来，用交错模拟轮流推进半判定器在各个串上的运行，每发现一个被接受的串就打印它。因此可枚举语言恰好是 R.E. 语言。

如果按**先长度、同长再按字典序**严格递增输出，情况就不同了。例如 `00` 之后直接输出 `10`，就能确定跳过的 `01` 不属于语言。对于无穷语言，每个目标串前面只有有限个串，最终一定会遇到它或超过它。有限语言则可直接查表判定。

反过来，有判定器就可以按这个顺序逐个检查所有串，只输出成员。因此能按此顺序严格递增枚举的语言恰好是 REC 语言。

::: details 延伸 · 为什么无穷的 R.E. 语言必含无穷的可判定子集？
从无序输出中保留第一个串，此后只保留比上一个保留串更大的串。每个串之前只有有限多个不同的串，原语言却有无穷多个成员，所以总能等到下一个更大的串。保留下来的序列严格递增，而且无穷，因此可以用刚才的方法判定它所组成的子集。
:::

### 计算复杂性概览（12 月 1 日课堂与朋辈前瞻）

判定问题先问算法能否给出答案。计算复杂性再问，输入变长时，得到答案要花多少步？

- **$P$**：标准确定性图灵机在**多项式时间**内判定的语言类；对补、连接等封闭（$A,B\in P \Rightarrow AB\in P, \overline{A}\in P$）。
- **$NP$**：标准**非确定性图灵机（NTM）**在多项式时间内判定的语言类（等价于：DTM 多项式时间**可验证**）；已知 $P \subseteq NP \subseteq \text{REC}$，$P = NP$ 与否尚无定论；且 $A,B\in NP \Rightarrow AB\in NP$。
- **多项式归约 $A \le_P B$ 与 $NP$-完全（NPC）**：若存在多项式时间可计算归约 $f$ 使 $w\in A \iff f(w)\in B$，记 $A \le_P B$。若 $C \in NP$ 且对所有 $A\in NP$ 有 $A \le_P C$，则称 $C \in \text{NPC}$（代表：**SAT、是否含大小至少为 $k$ 的团、是否有大小至多为 $k$ 的顶点覆盖**）；传递性：$A\in \text{NPC},\ B\in NP,\ A\le_P B \implies B\in \text{NPC}$。

> 对应练习：页底[第 1 题](#q1)、[第 6 题](#q6)。

::: tip 本章回听定位（2026-12-12 朋辈辅学 · 1:29:42，主讲可判定性）
- **证明题优先回听**：`03:45` **规约方向** · `10:16` **可数性与停机问题** · `14:06` **对角线证明** · `23:58` **规约例题**。
- **全章完整时间点**：`00:08` 图灵机编码 · `03:45` 规约方向 · `10:16` 可数性与停机问题 · `14:06` 对角线证明 · `23:58` 规约例题 · `45:41` **Rice 定理与半判定性** · `1:07:26` 正则语言和上下文无关语言的判定问题（另见 `2026-10-24` 前瞻 `40:01` 不可判定性与规约、`48:25` 复杂性概览）。
:::

<SectionPractice section="undecidability" />
