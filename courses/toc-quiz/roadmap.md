# 课程前瞻与全书导图（Course Overview & Roadmap）

## 1. 全书总纲：Languages ⇔ Computational Models

期末总复习课件用一条单向抽象链和一条双向等价链概括整门计算理论：

$$\text{Problem} \;\longrightarrow\; \text{Sets of Symbols} \;\longrightarrow\; \text{Languages} \;\Longleftrightarrow\; \text{Computational Models}$$

- **Language = Problem（问题）**，**Computational Model = Solution（解法）**。
- 整门课围绕 **The equivalent relationship between computational models and languages** 展开，由弱到强分为三层计算模型（对应四类核心语言）：

| Language Class | Finite Representation（有限表示） | Machine Model（计算模型） | Closure Properties（封闭运算） | Canonical Example |
| :--- | :--- | :--- | :--- | :---: |
| **RL** (Regular Language) | Regular Expression (RE) | Finite Automata (DFA / NFA) | Complement, Intersection, Union, Kleene Star, Concatenation（全封闭 + Right Quotient / Pref / Suf） | $a^* b^*$ |
| **CFL** (Context-Free Language) | Context-Free Grammar (CFG) | Pushdown Automata (PDA) | Union, Kleene Star, Concatenation（丢交与补；保 $L \cap R$ 与 $L - R$） | $a^n b^n$ |
| **REC** (Recursive / Decidable) | Decider TM (always halts) | Always-Halting Turing Machine | Complement, Intersection, Union, Kleene Star, Concatenation（全封闭） | $a^n b^n c^n$ |
| **R.E.** (Recursively Enumerable) | Unrestricted Grammar | Semidecider Turing Machine | Intersection, Union, Kleene Star, Concatenation（仅丢补、差、对称差） | Halting Problem $H$ |

## 2. 期末总复习课件：各章核心考法清单（Exam Questions by Chapter）

对照总复习课件（`review-ex` Slides 3–11），期末大题与客观题全部落在以下固定题型内：

| Chapter | Core Topics（核心概念） | Target Exam Questions（期末固定考法） |
| :--- | :--- | :--- |
| **Ch 1 · Foundations** | Definitions, Finite / Countable / Uncountable, **Three Proof Techniques**（Direct Proof, Proof by Contradiction, Induction / Diagonalization） | • 判断关系五性质、等价类、闭包、空字母表边界<br>• 证明集合 countable 或 uncountable（bijection / diagonalization） |
| **Ch 2 · RL & FA** | RE, DFA, NFA, Equivalence (`RL ⇔ DFA ⇔ NFA`), Closure Properties, Pumping Theorem | • **Give a DFA / NFA $\Rightarrow$ Regular Expression**（GFA state elimination）<br>• **Give a Regular Expression $\Rightarrow$ DFA / NFA**（Thompson + subset construction）<br>• **Show a language is regular or non-regular**（Yes: RE / DFA / NFA / closure; No: Pumping Theorem / closure） |
| **Ch 3 · CFL & PDA** | CFG, Parse Trees & Ambiguity, CFL vs. RL, PDA, Equivalence (`PDA ⇔ CFG`), Closure & Pumping Theorem | • **Give a CFL $\Rightarrow$ CFG** / **Give a CFL $\Rightarrow$ PDA**<br>• **Give a CFG $\Rightarrow$ PDA**（Lemma 3.4.1 / 2-state leftmost derivation）<br>• **Show a language is context-free or non-context-free**（Pumping Theorem / closure with RL） |
| **Ch 4 · TM & R.E.** | `decide / semidecide / REC / R.E. / halting`, Basic & Combined TMs, Extensions & Complexity (`k-tape ⇔ 1-tape`, `DTM ⇔ NTM`), Unrestricted Grammar $\Leftrightarrow$ R.E., Numerical Functions (`PR`, predicate, `μ-recursive`) | • **Design a Turing Machine** to compute a function or decide / semidecide a language（如 $ww^R$、Copy、Shift）<br>• **Given a TM $\Rightarrow$ find the function / language it computes**<br>• **Show a function is primitive recursive** / construct an unrestricted grammar（如 $a^{n^2}$） |
| **Ch 5 · Undecidability** | Church–Turing Thesis, Universal TM (UTM), Halting Problem, Mapping Reduction ($\tau : \Sigma^* \to \Sigma^*,\ x \in L_1 \iff \tau(x) \in L_2$), Rice's & Rice–Shapiro Theorem, FA/CFG/TM Decidability | • **Show a given language is or is not R.E.**（dovetailing vs. $\overline{H} \le_\tau L$ / Rice–Shapiro）<br>• **Show a given language is or is not REC**（decider vs. $H \le_\tau L$ / Rice's Theorem）<br>• **FA / CFG decidability proofs**（Emptiness, Finiteness, Equivalence, Containment $L_1 \subseteq L_2$） |

## 3. 全书思维导图（可缩放 / 折叠） {#一张图看懂整门计算理论-全书思维导图}

```markmap
# Theory of Computation (Ch 1–Ch 5)
## Ch 1. Foundations: Sets, Relations & Countability
- Relation properties, equivalence classes & closures: (R ∪ R⁻¹)*
- Strings & languages: Σ, e, Σ*, Σ+, ∅* = {e}
- Finite vs. Countable vs. Uncountable (2^(Σ*) uncountable when |Σ| ≥ 1)
- Three Proof Techniques: Direct, Contradiction, Induction / Diagonalization
## Ch 2. Regular Languages & Finite Automata
- Regular Expressions (RE) & precedence (* > ∘ > ∪)
- DFA: 5-tuple, configuration ⊢*, mod-k DFA, Myhill–Nerode minimization
- NFA: ε-closure E(q), subset construction (BFS), NFA complement requires determinization first
- Equivalence: Thompson (RE → NFA), GFA state elimination (FA → RE)
- Closure: ∪, ∩, complement, ∘, *, reversal, homomorphism, Right Quotient L₁/L₂, Pref(L₁), Suf(L₁)
- Non-regularity: Pumping Lemma (p!, p², (ab)ᵖ(ba)ᵖ⁺¹) + closure reduction (∩, complement)
## Ch 3. Context-Free Languages & Pushdown Automata
- CFG: 4-tuple, CNF (2n-1 steps), parse trees & ambiguity, precedes / similarity
- PDA: 6-tuple, acceptance = end of input + final state + empty stack
- DPDA ⊊ NPDA = CFG ⊊ 2-stack PDA = TM
- Equivalence: CFG → 2-state PDA (Lemma 3.4.1); PDA → Simple PDA → CFG
- Closure: closed under ∪, ∘, *, L∩R, L-R; NOT closed under ∩, complement, R-L, ⊕
- Non-CFL: Strong Pumping Lemma (|vxy| ≤ p) + intersection with RL
## Ch 4. Turing Machines & Computable Functions
- DTM: ▷ left boundary, decide (REC) vs. semidecide (R.E.), halting
- Basic & Combined TMs: R_⊔, L_⊔, Copy C, Shift S→/S←, palindrome wwᴿ decider
- Unrestricted Grammars ⇔ R.E. (e.g., a^(n²) via Σ(2i-1))
- Extensions & complexity: k-tape (2k tracks, O(t(|x|+t))), 2-way, RAM, NTM (BFS), right-only TM = RL
- Numerical Functions: Basic + Composition + Primitive Recursion (PR) ⊊ μ-Recursive ≡ REC
## Ch 5. Undecidability, Reductions & Complexity
- Church–Turing Thesis, TM encoding "M" / ⟨M⟩, 3-tape UTM
- Bounded space/step decidability (pigeonhole principle) vs. Halting Problem H (diagonalization)
- Mapping Reduction A ≤_τ B: x ∈ A ⇔ τ(x) ∈ B; A ≤_τ B ⇔ Ā ≤_τ B̄
- Classic reductions: H_e, SOME_TM, TOT_TM, ALL_TM, E_TM, FIN_TM, INF_TM, L_2024, EQ_TM, NEQ_TM, R_TM
- Rice's Theorem (not REC) & Rice–Shapiro Theorem (monotone + finite witness + R.E. witnesses)
- Decidability landscape: FA (Emptiness/Finiteness/Equivalence/Containment all REC) · CFG (3 REC, 3 co-R.E.) · TM
- Enumerability (Turing vs. shortlex) & Complexity (P ⊆ NP ⊆ REC, ≤_P, NPC)
```

## 4. 章间演进链与五层语言嵌套 {#章与章之间是怎么-一环扣一环-串起来的}

<div class="dia"><svg viewBox="0 0 760 228" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-rm2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="14" y="28" width="154" height="92" rx="10" class="node"/>
  <text x="91" y="54" text-anchor="middle" font-size="13" font-weight="bold">Ch 2 · Finite Automata</text>
  <text x="91" y="75" text-anchor="middle" font-size="11" class="small">Class: RL (Regular)</text>
  <text x="91" y="94" text-anchor="middle" font-size="11" class="wtxt">Limit: finite states,</text>
  <text x="91" y="109" text-anchor="middle" font-size="11" class="wtxt">cannot count aⁿbⁿ</text>
  <line x1="168" y1="74" x2="206" y2="74" class="arrow" marker-end="url(#arr-rm2)"/>
  <text x="187" y="64" text-anchor="middle" font-size="10.5" class="atxt">+1 Stack</text>
  <rect x="208" y="28" width="154" height="92" rx="10" class="node"/>
  <text x="285" y="54" text-anchor="middle" font-size="13" font-weight="bold">Ch 3 · PDA / CFG</text>
  <text x="285" y="75" text-anchor="middle" font-size="11" class="small">Class: CFL</text>
  <text x="285" y="94" text-anchor="middle" font-size="11" class="wtxt">Limit: 1 LIFO stack,</text>
  <text x="285" y="109" text-anchor="middle" font-size="11" class="wtxt">fails on aⁿbⁿcⁿ / ww</text>
  <line x1="362" y1="74" x2="400" y2="74" class="arrow" marker-end="url(#arr-rm2)"/>
  <text x="381" y="64" text-anchor="middle" font-size="10.5" class="atxt">+Tape</text>
  <rect x="402" y="28" width="154" height="92" rx="10" class="node hl"/>
  <text x="479" y="54" text-anchor="middle" font-size="13" font-weight="bold">Ch 4 · Turing Machine</text>
  <text x="479" y="75" text-anchor="middle" font-size="11" class="small">Class: REC ⊂ R.E.</text>
  <text x="479" y="94" text-anchor="middle" font-size="11" class="wtxt">Limit: arbitrary moves</text>
  <text x="479" y="109" text-anchor="middle" font-size="11" class="wtxt">allow infinite loops</text>
  <line x1="556" y1="74" x2="594" y2="74" class="arrow" marker-end="url(#arr-rm2)"/>
  <text x="575" y="64" text-anchor="middle" font-size="10.5" class="atxt">Limits</text>
  <rect x="596" y="28" width="150" height="92" rx="10" class="node hl"/>
  <text x="671" y="54" text-anchor="middle" font-size="13" font-weight="bold">Ch 5 · Undecidability</text>
  <text x="671" y="75" text-anchor="middle" font-size="11" class="small">Can we decide halting?</text>
  <text x="671" y="94" text-anchor="middle" font-size="11" class="atxt">No: H ∉ REC</text>
  <text x="671" y="109" text-anchor="middle" font-size="11" class="atxt">H̄ ∉ R.E. (Reduction)</text>
  <rect x="14" y="148" width="732" height="72" rx="8" class="box"/>
  <text x="30" y="170" font-size="11.5" font-weight="bold">贯穿全书的三条核心线索（Ch 1 Foundations 伏笔回收）：</text>
  <text x="30" y="190" font-size="11">① 推导 ⊢* / ⇒* 来自自反传递闭包；② 机器编码集合可数 vs 语言幂集 2<tspan dy="-3.5" font-size="8">Σ</tspan><tspan dy="-2.5" font-size="6.5">*</tspan><tspan dy="6"> 不可数 ⇒ 绝大多数语言非 R.E.；</tspan></text>
  <text x="30" y="208" font-size="11">③ Diagonalization 三次出现：函数集 ℕ→ℕ 不可数（Ch 1）→ 非原始递归函数（Ch 4）→ 停机问题 H / H<tspan dy="3" font-size="8">1</tspan><tspan dy="-3">（Ch 5）。</tspan></text>
</svg></div>

### 五层语言严格嵌套图 {#宏观全景图-五层语言与四种-同构对应}

$$\text{RL} \subsetneq \text{CFL} \subsetneq \text{REC} \subsetneq \text{R.E.} \subsetneq 2^{\Sigma^*}$$

<div class="dia"><svg viewBox="0 0 740 264" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="724" height="248" rx="12" class="box"/>
  <text x="24" y="30" font-size="12" font-weight="bold">All Languages 2<tspan dy="-4" font-size="8.5">Σ</tspan><tspan dy="-3" font-size="7">*</tspan><tspan dy="7"> (Uncountable · most languages are not even R.E.)</tspan></text>
  <rect x="24" y="42" width="692" height="202" rx="10" class="node" fill-opacity="0.14"/>
  <text x="38" y="64" font-size="11" font-weight="bold">R.E. (Semidecidable) = TM Semidecider = Unrestricted Grammar   [H, H<tspan dy="2.5" font-size="8">e</tspan><tspan dy="-2.5">, A</tspan><tspan dy="2.5" font-size="8">TM</tspan><tspan dy="-2.5">]</tspan></text>
  <rect x="42" y="78" width="656" height="154" rx="10" class="node" fill-opacity="0.18"/>
  <text x="56" y="100" font-size="11" font-weight="bold">REC (Decidable) = Always-Halting TM = μ-Recursive = Shortlex Enumerable   [P ⊆ NP, aⁿbⁿcⁿ]</text>
  <rect x="60" y="114" width="620" height="106" rx="10" class="node" fill-opacity="0.22"/>
  <text x="74" y="136" font-size="11" font-weight="bold">CFL (Context-Free) = NPDA = CFG (DPDA ⊊ NPDA)   [aⁿbⁿ, wwᴿ, x#y (x≠y)]</text>
  <rect x="78" y="150" width="584" height="58" rx="10" class="node hl"/>
  <text x="370" y="174" text-anchor="middle" font-size="12" font-weight="bold">RL (Regular) = DFA = NFA = RE = Right-Only TM</text>
  <text x="370" y="195" text-anchor="middle" font-size="10.5">Finite languages, mod-k, #01 = #10, wvwᴿ (w ∈ {a,b}+), Right Quotient L<tspan dy="2.5" font-size="7.5">1</tspan><tspan dy="-2.5">/L</tspan><tspan dy="2.5" font-size="7.5">2</tspan></text>
</svg></div>

## 5. 本学期朋辈辅学回听定位与推荐阅读顺序 {#零基础冲刺下周二小测-网页精确阅读顺序}

| 日期与总时长 | 对应网页章节 | 关键回听时间点与主题 |
| :--- | :--- | :--- |
| **2026-10-24**（53:13 · 课程前瞻） | 本页 & 各章概览 | `05:07` 课程安排 · `09:21` 有限自动机 · `18:41` CFG 和 PDA · `25:35` 可计算性 · `36:21` 等价模型与函数 · `40:01` 不可判定性与归约 · `48:25` 复杂性概览 |
| **2026-11-07**（52:55 · Ch 2 RL） | [Ch 2 · RL & FA](./regular) | `01:03` 正则语言和 DFA · `04:52` 最小化 · `12:58` NFA 和子集构造 · `19:43` RE 与 FA 互转 · `32:33` 正则性与泵引理 |
| **2026-11-14**（54:07 · Ch 3 CFL） | [Ch 3 · CFL & PDA](./cfl) | `03:16` CFG 与解析树 · `08:08` PDA · `10:29` CFG↔PDA 等价证明 · `22:13` CFL 性质和泵引理 · `33:49` 判断 CFL |
| **2026-11-28**（1:05:05 · Ch 4 TM） | [Ch 4 · TM & Functions](./turing) | `01:05` 图灵机定义 · `05:15` 操作实例 · `10:02` 无限制文法 · `14:41` REC/R.E. · `18:18` 构造判定器 · `23:24` 原始递归 · `34:15` $\mu$-递归 · `40:16` 多带机与等价模型 |
| **2026-12-12**（1:29:42 · Ch 5 Undecidability） | [Ch 5 · Undecidability](./undecidability) | `00:08` 编码 · `03:45` 归约方向 · `10:16` 可数性与停机问题 · `14:06` 对角线证明 · `23:58` 归约例题 · `45:41` Rice 定理与半判定性 · `1:07:26` RL/CFL 判定问题 |

1. 先看本页掌握 `Languages ⇔ Models` 主线和各章考题清单；
2. 顺着目录读完 [Ch 1](./foundations) $\to$ [Ch 2](./regular) $\to$ [Ch 3](./cfl) $\to$ [Ch 4](./turing) $\to$ [Ch 5](./undecidability)，每章读完做页底练习；
3. 对照[考前速查表](./cheatsheet)与[陷阱清单](./traps)，完成 [Quiz 1](./quiz1)、[Quiz 2](./quiz2)、[Quiz 3](./quiz3) 与[刷题中心](./practice)中的分步证明大题。
