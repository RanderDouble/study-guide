# 课程前瞻与全书导图

::: info 零基础阅读说明
本页以 **2026 秋冬计算理论朋辈辅学课程前瞻** 为总纲，结合课堂脉络整理。如果你现在只记得一点离散数学，花 **5 分钟**先看懂下面 3 张图，整门课就不会再是零散的符号堆砌。
:::

## 全书思维导图：核心一问与三大分支（可缩放 / 折叠） {#一张图看懂整门计算理论-全书思维导图}

> **一句话记住**：整门计算理论只围绕一个核心问题展开——**“计算机的基本能力和局限性是什么？”**——按朋辈辅学四讲主线（计算模型从弱到强 → 可计算性极限）加前瞻复杂性推进。支持鼠标拖拽、点击节点圆点折叠/展开，右上角可缩放与居中。

```markmap
# 计算理论（课本第 1–5 章顺序 + 朋辈辅学主线）
## 1. 集合关系与可数性专题（课本第 1 章前置基础）
- 关系五性质（对称与非对称不互补）、等价类与划分、偏序与极大元
- 闭包、空字母表与字符串边界（∅* = {e}）
- 可数无穷 vs 不可数无穷（2^(Σ*) 在 |Σ|≥1 时即不可数）
- 康托尔对角线反转 g(n) = fₙ(n) + 1
## 2. 语言、有限自动机与正则表达式（课本第 2 章 · 朋辈第 1 讲）
- 语言与字符串：Σ, e/ε, Σ*, Σ+, Σⁿ, ∅*={e}
- 确定性有限自动机 DFA
  - 五元组与配置推导 ⊢*
  - DFA 最小化（Myhill–Nerode 等价类划分）
  - 模 k 余数自动机（课堂高频）
- 非确定性有限自动机 NFA
  - ε-闭包 E(q) 与子集构造 BFS（指数级）
- 正则表达式与正则语言
  - 优先级 * > ∘ > ∪
  - RE → NFA：Thompson 构造（星号须建新初态）
  - NFA → RE：广义 NFA 状态消除法 / R(i,j,k)
  - 闭包性质：∪, ∘, *, 补, ∩, 差, 逆序, 同态/逆同态全封闭
- 局限：正则泵引理（FA 成环）+ 存在性伪非正则陷阱（#01=#10, wvwᴿ）
## 3. 上下文无关语言与下推自动机（课本第 3 章 · 朋辈第 2 讲）
- 上下文无关文法 CFG
  - 四元组、CNF 乔姆斯基范式、解析树与歧义性
  - 课堂补充：precedes 偏序与 similarity 等价类
- 下推自动机 PDA（状态 + 1 个无限栈）
  - 本课接受条件：读完输入 + 终态 + 空栈
  - DPDA ⊊ NPDA = CFG ⊊ 双栈 PDA = TM
  - 互转：CFG → 2 态 PDA；PDA → Simple PDA → CFG
- 闭包性质：保 ∪, ∘, *, 逆序, 同态与交正则；丢交与补（aⁿbⁿcⁿ 补是 CFL）
- 局限：CFL 泵引理强版（|vxy|≤p）vs 课本弱版（证不了 ww）
## 4. 图灵机理论基础与可计算函数（课本第 4 章 · 朋辈第 3 讲 · 高权重）
- 确定性图灵机 DTM 与组合机
  - 左端边界 ▷ 约束；基本机 R_⊔ / L_⊔
  - 经典组合机：Copy 机 C 与 Shift 机 S→
- 无限制文法（≡ R.E.）与语言分裂
  - 判定 REC（总停机）vs 半判定 R.E.（对补不封闭）
  - 例 4.2.1 判定 aⁿbⁿcⁿ（防误收 abcabc）
- 数值函数（完整积木库）
  - 原始递归 PR（零/投影/后继 + 复合 + 有界递推）
  - μ-递归函数 ≡ 图灵全可计算（REC）
  - 对角线证 PR ⊊ μ-递归
- 扩展等价与 NTM
  - 多带（2k 轨，代价 O(t(|x|+t))）、双向带、多头、二维带、RAM（k+3 带）
  - NTM（3 带 BFS/迭代加深模拟）；单向不可左移 TM = 正则
## 5. 判定问题、归约与复杂性（课本第 5 章 · 朋辈第 4 讲 + 前瞻 · 高权重）
- 基础：Church–Turing 公理、编码、三带 UTM、计数证非 R.E.
- 停机问题 H 与对角线矩阵 H_d（H ∈ R.E.−REC，H̄ ∉ R.E.）
- 映射归约 A ≤ B 与停机三大变体
  - A₁(H_e)、A₂(SOME_TM 交错模拟)、A₃(TOT_TM 全停机步数截断；区分 ALL_TM 全接受)
  - 方向铁律：A≤B ⇔ Ā≤B̄；递归可归约到 {a}
- 分类神器：Rice（仅证非 REC）+ Rice–Shapiro（单调有限见证 + 见证族可有效枚举）
- 判定全景：DFA 全可判定 · CFG 三可三不可 · TM 归约 + 鸽巢有界可判定
- 课堂与前瞻补充：Turing/字典序可枚举 · P ⊆ NP ⊆ REC · ≤ₚ 与 NPC
```

## 章与章之间怎么“一环扣一环”升级？ {#章与章之间是怎么-一环扣一环-串起来的}

> **一句话记住**：朋辈四讲严格遵循同一套“三步曲”——**① 造机器与等价文法 → ② 查运算闭包 → ③ 用局限引出下一代机器**。

<div class="dia"><svg viewBox="0 0 760 228" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-rm2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="14" y="28" width="154" height="92" rx="10" class="node"/>
  <text x="91" y="54" text-anchor="middle" font-size="13" font-weight="bold">1. 有限自动机 FA</text>
  <text x="91" y="75" text-anchor="middle" font-size="11" class="small">语言：RL（正则）</text>
  <text x="91" y="94" text-anchor="middle" font-size="11" class="wtxt">痛点：无外存，</text>
  <text x="91" y="109" text-anchor="middle" font-size="11" class="wtxt">数不清 aⁿbⁿ</text>
  <line x1="168" y1="74" x2="206" y2="74" class="arrow" marker-end="url(#arr-rm2)"/>
  <text x="187" y="64" text-anchor="middle" font-size="10.5" class="atxt">+1栈</text>
  <rect x="208" y="28" width="154" height="92" rx="10" class="node"/>
  <text x="285" y="54" text-anchor="middle" font-size="13" font-weight="bold">2. 下推自动机 PDA</text>
  <text x="285" y="75" text-anchor="middle" font-size="11" class="small">语言：CFL（上下文无关）</text>
  <text x="285" y="94" text-anchor="middle" font-size="11" class="wtxt">痛点：单栈 LIFO，</text>
  <text x="285" y="109" text-anchor="middle" font-size="11" class="wtxt">管不住 aⁿbⁿcⁿ / ww</text>
  <line x1="362" y1="74" x2="400" y2="74" class="arrow" marker-end="url(#arr-rm2)"/>
  <text x="381" y="64" text-anchor="middle" font-size="10.5" class="atxt">+纸带</text>
  <rect x="402" y="28" width="154" height="92" rx="10" class="node hl"/>
  <text x="479" y="54" text-anchor="middle" font-size="13" font-weight="bold">3. 图灵机 TM</text>
  <text x="479" y="75" text-anchor="middle" font-size="11" class="small">语言：REC ⊂ R.E.</text>
  <text x="479" y="94" text-anchor="middle" font-size="11" class="wtxt">痛点：自由读写带来</text>
  <text x="479" y="109" text-anchor="middle" font-size="11" class="wtxt">永不终止的死循环</text>
  <line x1="556" y1="74" x2="594" y2="74" class="arrow" marker-end="url(#arr-rm2)"/>
  <text x="575" y="64" text-anchor="middle" font-size="10.5" class="atxt">追问</text>
  <rect x="596" y="28" width="150" height="92" rx="10" class="node hl"/>
  <text x="671" y="54" text-anchor="middle" font-size="13" font-weight="bold">4. 判定与归约</text>
  <text x="671" y="75" text-anchor="middle" font-size="11" class="small">能提前判停机吗？</text>
  <text x="671" y="94" text-anchor="middle" font-size="11" class="atxt">答案：不能！</text>
  <text x="671" y="109" text-anchor="middle" font-size="11" class="atxt">H 不可判定 / H̄ 非 R.E.</text>
  <rect x="14" y="148" width="732" height="72" rx="8" class="box"/>
  <text x="30" y="170" font-size="11.5" font-weight="bold">贯穿全书的三条暗线（离散数学伏笔回收）：</text>
  <text x="30" y="190" font-size="11">① 推导 ⊢* / ⇒* 来自自反传递闭包；② 机器编码可数 vs 语言幂集不可数 ⇒ 必有非 R.E. 语言；</text>
  <text x="30" y="208" font-size="11">③ 对角线反转三次登场：实数不可数（第1章）→ 非原始递归（第3讲）→ 停机问题 H<tspan dy="3" font-size="8">d</tspan><tspan dy="-3">（第4讲）。</tspan></text>
</svg></div>

## 朋辈辅学 vs 课本/课堂章号对照表

两套资料的编号差了一章（朋辈把课本第 1 章离散基础融入第 1 讲和第 4 讲，直接从语言与自动机算第 1 章），看下面对照表绝不会乱：

| 网页章节（按课本第 1–5 章排序） | 对应课本 / 朋辈讲次 | 朋辈核心内容 | 本网站额外补齐的课堂高频考点 |
| :--- | :--- | :--- | :--- |
| [课程前瞻与全书导图](./roadmap) | 全书导论 + 复杂性概览 | 核心两问、三大分支、$P/NP/\le_P/\text{NPC}$ | 全书思维导图、章间因果链、五层嵌套图 |
| [集合关系与可数性专题](./foundations) | 课本 Ch1（前置基础） | 串与语言计数铺垫 | 关系五性质、等价类/划分、偏序/极大元、空字母表与 $\emptyset^*$、可数/不可数与对角线 |
| [语言、有限自动机与正则表达式](./regular) | 课本 Ch2（朋辈第 1 讲） | 语言运算、DFA/NFA、**DFA 最小化**、子集构造、Thompson 构造、GFA 删节点、同态闭包、泵引理 | 模 $k$ 余数自动机、存在性伪非正则陷阱（`wvwᴿ`、`#01=#10`）、Quiz 1 易错题 |
| [上下文无关语言与下推自动机](./cfl) | 课本 Ch3（朋辈第 2 讲） | CFG/CNF、解析树与歧义、PDA 与例 3.3.3、CFG↔Simple PDA 互转、CFL 闭包、**强弱两版泵引理** | `precedes` 偏序与 `similarity` 等价、双栈 PDA = TM、$x\#y\ (x\neq y)$ 与 $K\cup R$ 运算律 |
| [图灵机理论基础与可计算函数](./turing) | 课本 Ch4（朋辈第 3 讲） | DTM、**Copy/Shift 组合机**、无限制文法、REC/R.E.、$a^nb^nc^n$ 纠错、**完整 PR 积木库**、$\mu$-递归、**RAM 与多带/NTM** | 单带模拟时间代价 $O(t(\lvert x\rvert +t))$、状态图路径 vs 停机、$c(n)$ 交错模拟、单向 TM = RL、对角线证 PR $\subsetneq$ REC |
| [判定问题、归约与复杂性概览](./undecidability) | 课本 Ch5（朋辈第 4 讲 + 复杂性） | Church–Turing、编码与 UTM、停机问题与 $A_1/A_2/A_3$、归约、**Rice & Rice–Shapiro 定理**、DFA/CFG/TM 判定全景 | REC/R.E./co-R.E. 维恩图、Turing/字典序可枚举、鸽巢原理有界空间/步数可判定、$A\le B \iff \overline{A}\le\overline{B}$ |

## 五层语言嵌套与同构对应全景图 {#宏观全景图-五层语言与四种-同构对应}

> **核心层级**：这五层语言类逐级严格包含（$\text{RL} \subsetneq \text{CFL} \subsetneq \text{REC} \subsetneq \text{R.E.} \subsetneq 2^{\Sigma^*}$），对照下图即可直接定位任何语言或计算模型。

<div class="dia"><svg viewBox="0 0 640 264" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="248" rx="12" class="box"/>
  <text x="24" y="30" font-size="12" font-weight="bold">所有语言 2<tspan dy="-4" font-size="8.5">Σ*</tspan><tspan dy="4">（不可数 · 绝大多数连半判定都做不到）</tspan></text>
  <rect x="24" y="42" width="592" height="202" rx="10" class="node" fill-opacity="0.14"/>
  <text x="38" y="64" font-size="12" font-weight="bold">R.E.（递归可数 / 半可判定 / 部分可计算）= TM 半判定 = 无限制文法    [典型：停机问题 H]</text>
  <rect x="42" y="78" width="556" height="154" rx="10" class="node" fill-opacity="0.18"/>
  <text x="56" y="100" font-size="12" font-weight="bold">REC（递归 / 可判定 / 全可计算）= 总停机 TM = μ-递归 = 字典序枚举    [含 P ⊆ NP、aⁿbⁿcⁿ]</text>
  <rect x="60" y="114" width="520" height="106" rx="10" class="node" fill-opacity="0.22"/>
  <text x="74" y="136" font-size="12" font-weight="bold">CFL（上下文无关）= NPDA = CFG（DPDA 为其真子集）    [典型：aⁿbⁿ、wwᴿ、x#y (x≠y)]</text>
  <rect x="78" y="150" width="484" height="58" rx="10" class="node hl"/>
  <text x="320" y="174" text-anchor="middle" font-size="12.5" font-weight="bold">RL（正则语言）= DFA = NFA = 正则表达式 = 不可左移 TM</text>
  <text x="320" y="195" text-anchor="middle" font-size="11.5">典型：所有有限语言、模 k 余数、#01 = #10、首尾相同（wvwᴿ）</text>
</svg></div>

## 本学期朋辈辅学 5 场回听定位总表

> **一句话记住**：讲义已经够清楚的部分直接看网页；遇到证明思路卡壳时，按下面日期与时间点回听对应片段即可（12 月 12 日场主讲可判定性，练证明题优先回听**规约方向**与**对角线证明**）。

| 日期与总时长 | 对应网页章节 | 关键回听时间点与主题 |
| :--- | :--- | :--- |
| **2026-10-24**（53:13 · 课程前瞻） | 本页 & 各章概览 | `05:07` 课程安排 · `09:21` 有限自动机 · `18:41` CFG 和 PDA · `25:35` 可计算性 · `36:21` 等价模型与函数 · `40:01` 不可判定性与规约 · `48:25` 复杂性概览 |
| **2026-11-07**（52:55 · 正则与 FA） | [语言、有限自动机与正则表达式](./regular) | `01:03` 正则语言和 DFA · `04:52` 最小化 · `12:58` NFA 和子集构造 · `19:43` 正则表达式与自动机互转 · `32:33` 正则性与泵引理 |
| **2026-11-14**（54:07 · CFG 与 PDA） | [上下文无关语言与下推自动机](./cfl) | `03:16` CFG 与解析树 · `08:08` PDA · `10:29` 构造与 CFG/PDA 等价证明 · `22:13` CFL 性质和泵引理 · `33:49` 判断语言是否为 CFL |
| **2026-11-28**（1:05:05 · 图灵机） | [图灵机理论基础与可计算函数](./turing) | `01:05` 图灵机定义 · `05:15` 操作实例 · `10:02` 无限制文法 · `14:41` 判定、半判定与递归语言 · `18:18` 构造判定器 · `23:24` 原始递归函数 · `34:15` $\mu$-递归函数 · `40:16` 多带机等价性 · `45:36` 其他模型的等价模拟 |
| **2026-12-12**（1:29:42 · 可判定性） | [判定问题、归约与复杂性概览](./undecidability) | `00:08` 图灵机编码 · `03:45` 规约方向 · `10:16` 可数性与停机问题 · `14:06` 对角线证明 · `23:58` 规约例题 · `45:41` Rice 定理与半判定性 · `1:07:26` 正则语言和上下文无关语言的判定问题 |

## 网页精确阅读顺序 {#零基础冲刺下周二小测-网页精确阅读顺序}

1. **先读本页**：花 5 分钟把上面 3 张图看明白（知道每章解决什么问题）。
2. **顺着左侧目录按课本第 1–5 章顺序读**：[集合关系与可数性专题](./foundations) → [语言、有限自动机与正则表达式](./regular) → [上下文无关语言与下推自动机](./cfl) → [图灵机理论基础与可计算函数](./turing) → [判定问题、归约与复杂性概览](./undecidability)，每读完一章直接点页底 **「开始做本节题」**。
3. **做整卷并订正**：读完[速查表](./cheatsheet)和[易错点](./traps)，再做[第一次小测](./quiz1)和[第二次小测](./quiz2)（两卷都附有课堂讲评）。最后可在[刷题页](./practice)做一次 20 分钟限时模拟。
