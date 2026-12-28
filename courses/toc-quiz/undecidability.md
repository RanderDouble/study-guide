# 判定问题、归约与复杂性概览

## 1. 判定问题基础、UTM 与停机问题对角线 {#church–turing-论题与通用图灵机-utm}

### 真题引入 · 有界空间为何反而可判定？（Quiz 2 第 15 题）

> 给定任意图灵机编码 $\langle M\rangle$，是否存在一台总停机的图灵机，能判定“$M$ 在空输入上运行期间**是否会访问超过 100 个纸带格子**”？
>
> - **A.** 可以，对任意 $M$ 都能判定
> - **B.** 不能判定
> - **C.** 只能半判定（正例可停机确认，反例无法判定）
> - **D.** 仅在保证 $M$ 停机时可判定

#### 为什么只模拟有限步就能回答？

$\langle M\rangle$ 就是机器的说明书。读出状态和每条转移规则后，我们可以在另一台机器上模拟 $M$。本题只要记住当前状态、读写头的位置和已经访问的格子内容，这三者合起来叫**配置**。

1. 在本题的单向无限带上，从左端起至多使用 100 格。若有 $|K|$ 个状态、$|\Sigma|$ 种纸带符号，配置数至多为 $|K|\cdot100\cdot|\Sigma|^{100}$。三个因子分别对应状态、位置和纸带内容。
2. 模拟时，只要访问第 101 格就回答“是”。如果机器先停机，就回答“否”。
3. 若机器既没越界也没停机，继续记录配置。第一次遇到完整配置重复时就回答“否”。因为相同配置的下一步完全相同，以后只会重复刚才那段运行。

配置数量有限，所以三种情况必有一种会发生。**选 A。** 这个判定器保证自己会停机，无需原机器保证停机。

> 对应[本页第 9 题](#q9)与[第二次小测第 15 题](./quiz2#q15)。

### 没有空间上界，怎样研究停机问题？

**图灵机的标准编码 $\text{“}M\text{”}$**：把任意图灵机的所有转移规则写成四元组 $(q, a, p, b)$（当前状态、扫描符号、下一状态、动作），状态用 `q` 接等长二进制串编码（$2^i \ge \lvert K\rvert$），符号与移动用 `a` 接等长二进制串编码（$2^j \ge \lvert\Sigma\rvert + 2$），全部四元组按字典序拼成一条有限字符串（未出现在第一分量的状态即为停机态，若 $H=\{y,n\}$ 约定 $y$ 字典序更小）。

**三带通用图灵机（UTM）两个关键时刻**（24–25 期末第 5 题必区分）：
- **刚收到输入、尚未装载时**（遵循多带 TM 通用约定）：**带 1** 存放完整编码输入 `"M""w"`，**带 2** 为空，**带 3** 为空。
- **初始化装载完成、进入模拟循环时**：UTM 将 `"M"` 复制到**带 2（程序带，只读）**，将带 1 剩余的 `"w"` 左移回左端作为**带 1（工作带，含头位标记）**，并在**带 3（状态带）**写入起始状态编码 `"s"`。此后每步循环读带 1 符号与带 3 状态 $\to$ 查带 2 转移表 $\to$ 更新带 1 与带 3。其计算机科学意义是**实现程序与硬件机器的分离**。

停机问题问给定的 $M$ 会不会在 $w$ 上停机，记作 $H=\{\langle M,w\rangle:M\text{ 在 }w\text{ 上停机}\}$。模拟到 $M$ 停机就接受，哪怕 $M$ 停机时给出的答案是拒绝。这样能半判定 $H$。如果 $M$ 一直运行，模拟器也会一直等。

#### 能不能换个算法，保证总能回答？

假设有一个总能回答的判定器。构造机器 $D$，让它把收到的机器编码同时当作程序和输入，询问判定器“这台机器读自己的编码会停机吗？”

- 若判定器说会，$D$ 就一直循环。
- 若判定器说不会，$D$ 就立即停机。

现在让 $D$ 读自己的编码。两种回答都与实际行为矛盾，所以这样的判定器不存在。$H$ 可以半判定却不可判定。把“读自己的编码会停机”的集合记作 $H_1$，它可半判定。其补集 $H_d$ 不可半判定，否则交错运行两边的识别器，就能判定自停机问题，与刚才的构造矛盾。

::: details 背景 · Church–Turing 论题讨论什么？
它主张凡是能用有效算法计算的函数，都能由图灵机计算。“有效算法”原本是直观概念，因此这是一项论题。上面的矛盾证明只使用图灵机的形式定义。
:::

### 必背维恩图：REC / R.E. / co-R.E. / 双非区域 {#停机问题与-rec-r-e-co-r-e-维恩图}

<div class="dia"><svg viewBox="0 0 560 286" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="544" height="270" rx="12" class="box"/>
  <text x="24" y="32" font-size="12" font-weight="bold">所有语言 2^(Σ*)（不可数）</text>
  <ellipse cx="206" cy="144" rx="152" ry="86" class="node" fill-opacity="0.22" stroke-width="1.8"/>
  <ellipse cx="354" cy="144" rx="152" ry="86" class="node" fill-opacity="0.14" stroke-dasharray="6 3" stroke-width="1.8"/>
  <text x="122" y="96" text-anchor="middle" font-size="13" font-weight="bold">R.E.（可半判定）</text>
  <text x="122" y="124" text-anchor="middle" font-size="12">H, H₁, H_e</text>
  <text x="122" y="144" text-anchor="middle" font-size="11">SOME_TM</text>
  <text x="122" y="164" text-anchor="middle" font-size="11">L(M₁) ∩ L(M₂) ≠ ∅</text>
  <text x="438" y="96" text-anchor="middle" font-size="13" font-weight="bold">co-R.E.（补可半判定）</text>
  <text x="438" y="124" text-anchor="middle" font-size="12">H̄, H̄₁, H̄_e</text>
  <text x="438" y="144" text-anchor="middle" font-size="11">EMPTY_TM</text>
  <text x="438" y="164" text-anchor="middle" font-size="11">ALL_CFG, EQ_CFG</text>
  <text x="280" y="96" text-anchor="middle" font-size="13" font-weight="bold">REC（可判定）</text>
  <rect x="228" y="108" width="104" height="82" rx="8" class="node" stroke-width="1.4"/>
  <text x="280" y="128" text-anchor="middle" font-size="11" font-weight="bold">P ⊆ NP ⊆ REC</text>
  <text x="280" y="147" text-anchor="middle" font-size="11">RL ⊂ CFL</text>
  <text x="280" y="165" text-anchor="middle" font-size="11">A_DFA, E_DFA</text>
  <text x="280" y="182" text-anchor="middle" font-size="11">A_CFG, E_CFG</text>
  <text x="280" y="256" text-anchor="middle" font-size="11" font-weight="bold">双非：TOT_TM(A₃)、ALL_TM、EQ_TM、FIN_TM、REG_TM、CFL_TM、REC_TM</text>
</svg></div>

- **图中记号速解**：**co-R.E.** 指补集属于 R.E. 的语言类；**$H_e$**（空串停机）、**$\text{SOME}_{\text{TM}}$**（存在输入停机）、**$\text{TOT}_{\text{TM}}$**（对所有输入停机）、**$\text{ALL}_{\text{TM}}$**（接受所有串，$L(M)=\Sigma^*$）、**$\text{EMPTY}_{\text{TM}}$**（$L(M)=\emptyset$）、**$\text{EQ}_{\text{TM}}$**（两机等价）、**$\text{FIN}_{\text{TM}}$**（语言有限）、**$R_{\text{TM}}$**（语言正则），下文第 2–4 节将逐一证明其位置。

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

**映射归约 $A\le B$** 是一个总能算完的转换 $f$，满足 $x\in A\iff f(x)\in B$。若有 $B$ 的判定器，就可以先算 $f(x)$ 再调用它来判定 $A$。这解释了为什么要把已知不可判定的 $H$ 放在左边。

**证明分两部分。**
  1. **证 $L \in \text{R.E.}$（交错半判定）**：按**长度递增、同长按字典序**（shortlex）列出 $\Sigma^* = \{x_1, x_2, \dots\}$。外层枚举步数上限 $t = 1, 2, \dots$，第 $t$ 轮对前 $t$ 个串 $x_1,\dots,x_t$ 分别模拟 $M_1, M_2$ 各至多 $t$ 步。只要有串同时被接受即停机接受。
  2. **证明 $H\le L$。** 给定 $\langle M,w\rangle$，输出两台机器的描述。$M_1$ 对任意输入 $x$ 都先模拟固定的 $M(w)$，一旦模拟停机就接受 $x$。$M_2$ 接受所有串。
  3. **双向验证与可计算性**：
     - 若 $M(w)$ 停机，则 $L(M_1)=\Sigma^*$，交集为 $\Sigma^*\neq\emptyset$。
     - 若 $M(w)$ 不停机，则 $L(M_1)=\emptyset$，交集为空。
     - 构造 $f$ 只做有限文本拼装，不提前运行 $M(w)$，故 $f$ 总停机可计算；由 $H\notin\text{REC}$ 推得 $L\notin\text{REC}$。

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
2. **$L_2$ 属于 co-R.E. 且不可判定。** 逐个枚举串并检查文法能否生成它。找到漏掉的串就能确认“不等于全集”，因此补集可以半判定。不可判定性用**计算历史归约**证明：把图灵机运行 $M(w)$ 的每一步配置拼成计算历史串 $C_1\#C_2^R\#C_3\#C_4^R\cdots$（偶数步反转，使单栈 PDA 能顺着弹出核对相邻两步是否违背转移规则），于是所有“不合法的接受计算历史”构成一个 CFL（对应一个 CFG $G$）；$M(w)$ 不接受 $\iff$ 不存在合法接受历史 $\iff L(G)=\Sigma^*$，从而把 $\overline{A_{\text{TM}}}$ 归约到 $\text{ALL}_{\text{CFG}}$。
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

### 枚举器能告诉我们什么？

枚举器不断输出一个语言里的串，每个成员最终都要出现。想知道 `01` 是否属于这个语言，可以等枚举器输出它。没有顺序保证时，等多久都无法仅凭“还没看到”排除它。这给出了半判定算法。反过来，轮流模拟半判定器在各个串上的运行，每发现一个被接受的串就输出它。因此可枚举语言恰好是 R.E. 语言。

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
