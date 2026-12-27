# 判定问题、归约与复杂性概览

## 1. 判定问题基础、UTM 与停机问题对角线 {#church–turing-论题与通用图灵机-utm}

### 真题引入 · 有界空间为何反而可判定？（Quiz 2 第 15 题）

> 给定任意图灵机编码 $\langle M\rangle$，是否存在一台总停机的图灵机，能判定“$M$ 在空输入上运行期间**是否会访问超过 100 个纸带格子**”？
>
> - **A.** 可以，对任意 $M$ 都能判定
> - **B.** 不能判定
> - **C.** 只能半判定（正例可停机确认，反例无法判定）
> - **D.** 仅在保证 $M$ 停机时可判定

#### 顺着这道题理解“编码”与“有界 vs 无界”的分水岭

- **对象编码 $\langle M\rangle$（也写作 `"M"`）**：FA、RE、CFG、PDA、TM 均由有限个有限集合组成，可以把整台机器的规则写成有限字符串，作为另一台图灵机的输入。一个判定问题可判定，等价于其编码语言属于 REC。
- **解题（选 A，可判定）**：
  1. 设 $M$ 有 $\lvert K\rvert$ 个状态、$\lvert\Sigma\rvert$ 种符号。只要 $M$ 未走出前 100 格，所有可能格局的总数最多为 $\alpha = \lvert K\rvert \cdot 100 \cdot \lvert\Sigma\rvert^{100}$（有限常数）。
  2. 模拟 $M$ 运行，最多观察 $\alpha + 1$ 步：若在期间走出第 100 格，立刻停机输出“是”；若跑满 $\alpha + 1$ 步仍未越界，由**鸽巢原理**必已重复经过某个旧格局，确定性机器已陷入死循环，此后绝不会越界，立刻停机输出“否”。
- **对比反转**：判断“1000 步内是否停机”也是 **REC**；但判断“是否存在长度 $\le 100$ 的输入使 $M$ 停机”是 **R.E. 非 REC**（输入短但运行步数无上界）。

> 对应练习：页底第 9 题与 [第二次小测原卷](./quiz2) 第 15 题。

#### 如果撤掉 100 格的限制呢？——Church–Turing、UTM 与停机问题

一旦纸带空间与步数都不再设限，可判定性立刻崩塌：
- **Church–Turing 公理（Thesis，非定理）**：自然数函数能用确定性有限时间有效过程计算 $\iff$ 能被图灵机计算（因“直观有效计算”非形式化概念，无法像定理那样证明）。
- **三带通用图灵机（UTM，朋辈 1.3 & 24–25 期末）**：$U(\text{“}M\text{”}\text{“}w\text{”}) = \text{“}M(w)\text{”}$（带 1 模拟 $M$ 的纸带，带 2 存 `"M"` 转移表，带 3 存当前状态）。它直接充当停机语言 $H$ 的半判定器。
- **停机问题 $H$ 与对角线 $H_d$（朋辈 1.5）**：
  - 全部图灵机编码只有**可数个**，而全部语言 $2^{\Sigma^*}$ 有**不可数个** $\implies$ 必定存在任何图灵机都半判定不了的语言！
  - **$H = \{\text{“}M\text{”}\text{“}w\text{”} : M \text{ 在 } w \text{ 上停机}\}$** —— **R.E. 但非 REC**；
  - **$H_d = \overline{H_1} = \{\text{“}M\text{”} : M \text{ 在 “}M\text{” 上不停机}\}$** —— **co-R.E. 但非 R.E.**！把所有图灵机排成行、所有编码排成列，表项 $(i,j)$ 记 $M_i$ 是否接受 `"M_j"`，主对角线逐位取反就是 $H_d$，它不可能等于任何一行 $L(M_k)$。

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

## 2. 映射归约 $A \le B$ 与停机三大变体 {#映射归约-mapping-reduction-与方向铁律}

### 真题引入 · 禁用 Rice 证明 R.E. 非 REC（24–25 / 25–26 期末大题）

> 不使用 Rice 定理，证明语言 $L = \{\langle M_1, M_2\rangle : M_1, M_2\text{ 是 TM 且 } L(M_1)\cap L(M_2)\neq\emptyset\}$ 是 R.E. 但非 REC。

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

- **映射归约 $A \le B$**：存在总停机的可计算函数 $f$，对任意串 $x$ 满足 $x \in A \iff f(x) \in B$。它等价于 $\overline{A} \le \overline{B}$，传递规则如下：
  - 简单向左传：$B\text{ 递归}\Rightarrow A\text{ 递归}$；$B\text{ R.E.}\Rightarrow A\text{ R.E.}$。
  - 困难向右传：**$A\text{ 非递归}\Rightarrow B\text{ 非递归}$**；**$A\text{ 非 R.E.}\Rightarrow B\text{ 非 R.E.}$**（证某问题难，必须把已知难的问题放左边）。
- **两段标准证明**：
  1. **证 $L \in \text{R.E.}$（交错半判定）**：按**长度递增、同长按字典序**（shortlex）列出 $\Sigma^* = \{x_1, x_2, \dots\}$。外层枚举步数上限 $t = 1, 2, \dots$，第 $t$ 轮对前 $t$ 个串 $x_1,\dots,x_t$ 分别模拟 $M_1, M_2$ 各至多 $t$ 步。只要有串同时被接受即停机接受。
  2. **证 $L \notin \text{REC}$（构造归约 $H \le L$，见上方框图）**：输入 $\langle M, w\rangle$，输出 $\langle M_1, M_2\rangle$。其中 $M_1$ 忽略自身输入 $x$，先运行固定好的 $M(w)$，若停机则接受 $x$；$M_2$ 为接受 $\Sigma^*$ 的常值机器（若题目像 25–26 期末要求 $A$ 是 DFA，取接受 $\Sigma^*$ 的单状态 DFA）。
  3. **双向验证与可计算性**：
     - 若 $M(w)$ 停机，则 $L(M_1)=\Sigma^*$，交集为 $\Sigma^*\neq\emptyset$。
     - 若 $M(w)$ 不停机，则 $L(M_1)=\emptyset$，交集为空。
     - 构造 $f$ 只做有限文本拼装，不提前运行 $M(w)$，故 $f$ 总停机可计算；由 $H\notin\text{REC}$ 推得 $L\notin\text{REC}$。

- **朋辈思考题（彻底悟透归约）**：设 $A = \{a^n b^n c^n\}$（递归语言），$B = \{a\}$，有 $A \le B$ 吗？**有！** 造总停机函数 $f(w)$：先调用 $A$ 的判定器，若 $w\in A$ 输出 `a`，否则输出 `b`。任何递归语言都能归约到任何非空非全的语言——归约只分辨“不可判定/非 R.E.”的困难，不分辨容易问题内部的快慢！

> 对应练习：页底第 2、4、8、10、11、12 题 + [专题刷题页 · 交错模拟与 $H \le L$ 分步题](./practice#sg-undec)。

### 停机问题三大变体（朋辈 1.6 核心构造）

| 变体语言 | 准确分类 | 构造精髓 |
| :--- | :---: | :--- |
| **$A_1 = H_e$**（$M$ 在空串 $e$ 上停机） | **R.E. 非 REC** | 显然 R.E.；归约 $H \le A_1$：对 `"M""w"` 构造 $M'(u)$ 忽略 $u$ 直接运行 $M(w)$。 |
| **$A_2 = \text{SOME}_{\text{TM}}$**（存在某输入使 $M$ 停机） | **R.E. 非 REC** | 交错模拟证 R.E.：第 $i$ 轮对前 $i$ 个串 $w_1,\dots,w_i$ 各跑 $i$ 步，任一停机就停机；同上 $H \le A_2$ 证非 REC。 |
| **$A_3 = \text{TOT}_{\text{TM}}$**（对所有输入都停机；另记全接受 $\text{ALL}_{\text{TM}}=\{\langle M\rangle : L(M)=\Sigma^*\}$） | **非 R.E.**（且非 co-R.E.） | 归约 $\overline{H} \le A_3$：构造 $M'("u")$——若 $M$ 在 $w$ 上**在 $\lvert u\rvert$ 步内停机**则死循环，否则停机！注：区分接受/拒绝时须区分全停机 $\text{TOT}_{\text{TM}}$ 与全接受 $\text{ALL}_{\text{TM}}$（两者均双非）。 |

::: danger 朋辈 1.6 致命排错：构造 $A_3$（$\text{TOT}_{\text{TM}}$）时为什么绝不能写 `if M halts on w: loop else: halt`？
因为“$M$ 在 $w$ 上是否停机”本身不可判定！如果 $M(w)$ 不停机，$M'$ 会卡死在 `if` 里永远走不到 `else: halt`。必须把条件改成**有界步数截断** `if M halts on w within |u| steps`——把无限等待拆成无穷多次有限步检查！
:::

## 3. 证明方法、Rice 定理与 Rice–Shapiro 定理 {#可枚举性、rice-定理与判定问题全景}

### 真题引入 · Rice 禁区与 Rice–Shapiro 边界（23–25 期末 & 12/22 课堂）

> 判断以下三句话的正误：
>
> 1. 语言 $L_1 = \{\langle M\rangle : M\text{ 的状态数}\le 10\}$ 是非平凡性质，可用 Rice 定理证不可判定；
> 2. 语言 $L_2 = \{\langle M\rangle : M\text{ 是唯一能半判定 } L(M)\text{ 的图灵机}\}$ 不可判定；
> 3. 若某图灵机语义性质单调且具有有限见证，则对应的图灵机索引集必为 R.E.。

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
   - **速判用法**：$\lvert L(M)\rvert \ge 3$ 满足 ①② $\implies$ **R.E. 非 REC**；$\lvert L(M)\rvert \le 3$、$L(M)=\emptyset$、$L(M)$ 有限、$L(M)$ 正则往里加串会破坏条件（不单调），$L(M)$ 无穷无有限见证 $\implies$ **直接锁定 Not R.E.**（正式证明再写 $\overline{H} \le L$）。

> 对应练习：页底第 3、7、14 题。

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

### 真题引入 · 跨模型判定层级与 $R_{\text{TM}}$ 双非证明（24–25 / 25–26 期末）

> 判定以下四个语言的准确分类，并证明第 4 个语言 $R_{\text{TM}}$ 既非 R.E. 也非 co-R.E.：
>
> 1. $L_1 = \{\langle D\rangle : D\text{ 是 DFA},\ \lvert L(D)\rvert = 2025\}$；
> 2. $L_2 = \{\langle G\rangle : G\text{ 是 CFG},\ L(G) = \Sigma^*\}$；
> 3. $\text{TOT}_{\text{TM}}$（全停机，$A_3$）与 $\text{ALL}_{\text{TM}}$（$L(M)=\Sigma^*$）；
> 4. $R_{\text{TM}} = \{\langle M\rangle : M\text{ 是 TM},\ L(M)\text{ 是正则语言}\}$。

**从真题直接落到三级全景表**：$L_1$ 是 **REC**（DFA 判环后 DP 计数路径即可，同样 $D_{\text{DFA}}$ 也 REC）；$L_2$ 是 **co-R.E. 非 REC**（找一个不被 $G$ 生成的串即可半判定补集）；$\text{TOT}_{\text{TM}}$、$\text{ALL}_{\text{TM}}$ 与 $R_{\text{TM}}$ 全部落在**双非区**。

| 问题类型 | DFA / 正则（**全可判定**） | CFG / PDA（**三可三不可**） | 图灵机 / 无限制文法 |
| :--- | :--- | :--- | :--- |
| **成员性** $w\in L$ | $A_{\text{DFA}}, A_{\text{NFA}}, A_{\text{REX}}$ → **REC** | $A_{\text{CFG}}, A_{\text{PDA}}$ → **REC** | $H$ / 无限制文法成员性 → **R.E. 非 REC** |
| **空性** $L=\emptyset$ | $E_{\text{DFA}}$（可达 BFS）→ **REC** | $E_{\text{CFG}}, E_{\text{PDA}}$（标可产终结符）→ **REC** | $\text{EMPTY}_{\text{TM}}$ → **co-R.E. 非 R.E.**（$\text{SOME}_{\text{TM}}$ 在 R.E.） |
| **有限性** $\lvert L\rvert <\infty$ | 判路径上有无环 → **REC** | CNF 去无用符判环 → **REC** | $\text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}$ → **双非**（既非 R.E. 也非 co-R.E.） |
| **全集性 / 全停机** | $\text{ALL}_{\text{DFA}}$（取补判空）→ **REC** | $\text{ALL}_{\text{CFG}}$（$L=\Sigma^*$）→ **co-R.E. 非 R.E.**（借交替反转计算历史串 $\overline{L_M}$ 证 $\overline{A_{\text{TM}}}\le \text{ALL}_{\text{CFG}}$） | 全接受 $\text{ALL}_{\text{TM}}$（$L=\Sigma^*$）与全停机 $\text{TOT}_{\text{TM}}$（$A_3$）均 **双非** |
| **等价性** $L_1=L_2$ | $\text{EQ}_{\text{DFA}}$（对称差判空）→ **REC** | $\text{EQ}_{\text{CFG}}$（$\text{ALL}_{\text{CFG}}\le \text{EQ}_{\text{CFG}}$）→ **co-R.E. 非 R.E.** | $\text{EQ}_{\text{TM}}$ → **双非** |
| **交集空性 / 正则性** | 交集空性 → **REC** | $L(G_1)\cap L(G_2)=\emptyset$ → **co-R.E. 非 R.E.** | $R_{\text{TM}}, \text{CF}_{\text{TM}}, \text{REC}_{\text{TM}}$ → **双非**（均满足 $\overline{H}\le L$ 且 $\overline{H}\le \overline{L}$！） |

### 关键证明备忘（朋辈 2.6 · 证 $R_{\text{TM}}$ 与 $\overline{R_{\text{TM}}}$ 均非 R.E.）

- **证 $R_{\text{TM}} \notin \text{R.E.}$（归约 $\overline{H} \le R_{\text{TM}}$）**：
  - 构造 $M'(x)$：先运行 $M(w)$；若 $M(w)$ 停机，再检查 $x \in \{0^n 1^n\}$ 并据此接受或拒收。
  - 若 $M(w)$ 不停机，则 $L(M') = \emptyset$（正则）；若 $M(w)$ 停机，则 $L(M') = \{0^n 1^n\}$（非正则）。
- **证 $R_{\text{TM}} \notin \text{co-R.E.}$（归约 $\overline{H} \le \overline{R_{\text{TM}}}$，等价于 $H \le R_{\text{TM}}$）**：
  - 构造 $M''(x)$：先检查 $x$ 是否形如 $0^n 1^n$（不是则拒收）；若是，则模拟 $M(w)$ 至多 $n$ 步，步内停机就拒收、未停机则接受。（等价写法：若 $x\in\{0^n1^n\}$ 直接接受，否则等 $M(w)$ 停机后接受。）
  - 若 $M(w)$ 不停机，则 $L(M'') = \{0^n 1^n\}$（非正则）；若 $M(w)$ 停机，则 $L(M'')$ 为有限集或 $\Sigma^*$（正则）。

> 对应练习：页底第 5、13 题 + [专题刷题页 · 非 R.E. 归约分步题](./practice#sg-undec-ext)。

## 5. 【课堂与前瞻补充】可枚举性与计算复杂性概览

1. **图灵可枚举性等价定理（课本 5.5 节）**：
   - **Turing-Enumerable（允许无序与重复）$\iff$ R.E.**（靠交错模拟枚举器互转）；
   - **Lexicographically Enumerable（按字典序严格递增枚举）$\iff$ REC**（吐出超过 $w$ 的串即可立刻停机拒绝；推论：任意无穷 R.E. 语言必含无穷 REC 子语言！）。
2. **计算复杂性概览（朋辈课程前瞻 2.5 节 & 12 月 1 日课堂；回听见 `2026-10-24` `48:25`）**：
   - **$P$**：标准确定性图灵机在**多项式时间**内判定的语言类；对补、连接等封闭（$A,B\in P \Rightarrow AB\in P, \overline{A}\in P$）。
   - **$NP$**：标准**非确定性图灵机（NTM）**在多项式时间内判定的语言类（等价于：DTM 多项式时间**可验证**）；已知 $P \subseteq NP \subseteq \text{REC}$，$P = NP$ 与否尚无定论；且 $A,B\in NP \Rightarrow AB\in NP$。
   - **多项式归约 $A \le_P B$ 与 $NP$-完全（NPC）**：若存在多项式时间可计算归约 $f$ 使 $w\in A \iff f(w)\in B$，记 $A \le_P B$。若 $C \in NP$ 且对所有 $A\in NP$ 有 $A \le_P C$，则称 $C \in \text{NPC}$（代表：**SAT、极大团、顶点覆盖**）；传递性：$A\in \text{NPC},\ B\in NP,\ A\le_P B \implies B\in \text{NPC}$。

> 对应练习：页底第 1、6 题。

::: tip 本章回听定位（2026-12-12 朋辈辅学 · 1:29:42，主讲可判定性）
- **证明题优先回听**：`03:45` **规约方向** · `10:16` **可数性与停机问题** · `14:06` **对角线证明** · `23:58` **规约例题**。
- **全章完整时间点**：`00:08` 图灵机编码 · `03:45` 规约方向 · `10:16` 可数性与停机问题 · `14:06` 对角线证明 · `23:58` 规约例题 · `45:41` **Rice 定理与半判定性** · `1:07:26` 正则语言和上下文无关语言的判定问题（另见 `2026-10-24` 前瞻 `40:01` 不可判定性与规约、`48:25` 复杂性概览）。
:::

<SectionPractice section="undecidability" />
