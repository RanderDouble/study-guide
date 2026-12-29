# 小测与期末考情概览（Exam Overview & Strategy）

## 1. 期末闭卷考与小测安排（依据总复习课件 Slide 12）

| 考试节点 | 形式与规则 | 备考与作答要点 |
| :--- | :--- | :--- |
| **期末闭卷考（2027-01-12 08:00–10:00）** | **英文命题，可用中文作答**；**客观题（判断 / 选择）+ 证明/构造大题**（注意各题分值） | ① 题型参考往年真题与总复习课件；② **大题务必先写明判断结论**（如 `Decidable` / `Not R.E.` / `Not regular`），再按步骤证明；③ **绝不空题**，写出核心构造或定义也能拿步骤分 |
| **必考 PPT / 课本证明题** | 期末总复习课件明确说明：**卷面会有一道来自 PPT 或书本的标准证明题** | 重点掌握下文列出的 8 个课本/课件核心证明（构造思想 + 关键步骤），做到合书能默出主干 |
| **三次小测复盘（Quiz 1–3）** | 已全部完成并收录官方逐题评讲（共 62 题：Quiz 1/2 各 20 题 + Quiz 3 期末综合 22 题） | 特别关注 Quiz 3 新考到的：泵引理量词交换、$|w|+3$ 线性有界空间、$L \in \text{R.E.} \land L \le_m \overline{H} \implies L \in \text{REC}$、NTM 1-带模拟 $O(t^2 2^t)$、右线性文法与 $P/NP/\text{NPC}$ 变形 |

::: warning 章节分值重心
课堂明确强调：**Ch 4（Turing Machines & Computable Functions）与 Ch 5（Undecidability & Reductions）往年合计占分一半以上**；但 Ch 2（FA/RE/Pumping）和 Ch 3（CFG/PDA/CFL）仍是构造大题与证明题的重要来源。
:::

## 2. PPT / 课本必看核心证明与构造清单（High-Priority Proofs）

对照总复习课件 `review-ex` 与教材，以下 8 类标准证明/构造最可能作为原题或轻度变形出现在期末大题中：

1. **Right Quotient Closure（Ch 2，复习课件 Slide 47）**：Given regular $L_1$ (DFA $M_1$) and language $L_2$, construct $M'$ with $F' = \{p \in K_1 : \exists x \in L_2,\ q \in F_1,\ (p,x)\vdash_{M_1}^*(q,e)\}$ to prove $L_1 / L_2$ is regular（见 [Ch 2](./regular#正则语言封闭性与泵引理)）。
2. **Non-Regularity via Closure + Pumping Lemma（Ch 2，Slide 48–49）**：Prove $\{u u^R v : u, v \in \{a,b\}^+\}$ is non-regular via $L' = L \cap (ab)^+(ba)^+ = \{(ab)^n(ba)^m : m > n \ge 1\}$ and $w = (ab)^p(ba)^{p+1}$；以及 $p!$（$a^m b^n, m\neq n$）、$p^2$（$a^{n^2}$）、素数长度 $a^q$（见 [Ch 2](./regular#正则语言封闭性与泵引理)）。
3. **CFG / PDA Design & CFG $\to$ PDA Conversion（Ch 3，Slide 7 & 40）**：Construct CFG and PDA for $L = \{a b^m c^n a^{m+2n} c : m,n\ge 0\}$，以及 Lemma 3.4.1（2-state leftmost-derivation PDA）（见 [Ch 3](./cfl#下推自动机-pda-与-cfg-等价互转)）。
4. **Combined TM Design & Unrestricted Grammar（Ch 4，Slide 32 & 34）**：Design a combined TM deciding even palindromes $\{w w^R : w \in \{0,1\}^*\}$；construct an unrestricted grammar for $\{a^{n^2} : n \ge 1\}$ via $n^2 = \sum_{i=1}^n (2i-1)$（见 [Ch 4](./turing#标准图灵机与组合机设计)）。
5. **Primitive Recursive Function Proof（Ch 4，Slide 33）**：Express piecewise function (e.g., $\varphi(x) = x\bmod 3$ if $x$ is composite, else $x^2+1$) using basic functions, composition, and primitive recursive predicates（见 [Ch 4](./turing#数值函数与原始递归-μ-递归)）。
6. **FA Containment / Emptiness / Finiteness / Equivalence Decidability（Ch 5，Slide 17）**：Prove $L(M_1) \subseteq L(M_2)$ is decidable via $L_1 \cap (\Sigma^* - L_2) = \emptyset$ and BFS/DFS reachability（见 [Ch 5](./undecidability#可枚举性、rice-定理与判定问题全景)）。
7. **Halting Problem Diagonalization & Rice's Theorem（Ch 5，Slide 10 & 26）**：Prove $H \notin \text{REC}$ via diagonalization machine $D$；prove index sets (e.g., $\{\langle M\rangle : \langle M_0\rangle \in L(M)\}$) are R.E. but not REC via Rice's Theorem（见 [Ch 5](./undecidability#church–turing-论题与通用图灵机-utm)）。
8. **Mapping Reduction $A \le_\tau B$ Without Rice（Ch 5，Slides 19–25）**：Master all 4 reduction patterns across $E_{\text{TM}}, \overline{E_{\text{TM}}}, \text{FIN}_{\text{TM}}, \text{INF}_{\text{TM}}, L_{2024}, \text{EQ}_{\text{TM}}, \text{NEQ}_{\text{TM}}, R_{\text{TM}}$（见 [Ch 5](./undecidability#映射归约-mapping-reduction-与方向铁律)）。

## 3. 客观题 6 大高频套路（Quiz 1–3 & 总复习课件复盘）

```markmap
# Objective Question Patterns (客观题 6 大套路)
## 1. Shortest Counterexample (构造最短反例)
- Test e, single letters, A = ∅, A = Σ* to refute universal claims
## 2. Closure Contrapositive (封闭性反推)
- Assume RL / CFL / REC, apply ∩ / complement / union identities to reach contradiction
## 3. Automaton & TM Tracing (读图与纸带追踪)
- ε-closure, subset BFS, PDA empty-stack check, combined TM tape evolution
## 4. Formal Definition & Quantifiers (形式定义与量词)
- Pumping Lemma quantifier order, halting vs. accepting, countability
## 5. Bounded Space / Steps Reversal (有界资源反转)
- Looks like Halting Problem, actually REC via pigeonhole principle or finite prefixes
## 6. Reduction Direction & Classification (归约方向与分类)
- A ≤_τ B ⇔ Ā ≤_τ B̄; distinguish REC, R.E. \ REC, co-R.E. \ R.E., neither
```

## 4. 三级计算模型对比与语言层次

<div class="dia"><svg viewBox="0 0 760 296" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-cmp-ov" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="12" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="121" y="35" text-anchor="middle" font-size="12.5" font-weight="bold">Finite Automata (DFA / NFA)</text>
  <rect x="49" y="50" width="36" height="28" class="cell"/><text x="67" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="85" y="50" width="36" height="28" class="cell hl"/><text x="103" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="121" y="50" width="36" height="28" class="cell"/><text x="139" y="69" text-anchor="middle" font-size="12">b</text>
  <rect x="157" y="50" width="36" height="28" class="cell"/><text x="175" y="69" text-anchor="middle" font-size="12">a</text>
  <line x1="80" y1="90" x2="162" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="121" y="106" text-anchor="middle" font-size="10.5" class="atxt">One-way read-only（单向只读）</text>
  <line x1="24" y1="118" x2="218" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="24" y="139" font-size="11">• Memory: finite states only</text>
  <text x="24" y="162" font-size="11">• Halting: always halts</text>
  <text x="24" y="185" font-size="11">• Equivalence: DFA = NFA</text>
  <text x="24" y="208" font-size="11" font-weight="bold">• Boundary: ✓ mod-3  ✗ aⁿbⁿ</text>
  <line x1="234" y1="120" x2="266" y2="120" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="250" y="109" text-anchor="middle" font-size="10.5" font-weight="bold">+1 Stack</text>
  <rect x="271" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="380" y="35" text-anchor="middle" font-size="12.5" font-weight="bold">Pushdown Automata (PDA)</text>
  <rect x="284" y="52" width="32" height="26" class="cell"/><text x="300" y="70" text-anchor="middle" font-size="12">a</text>
  <rect x="316" y="52" width="32" height="26" class="cell hl"/><text x="332" y="70" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="348" y="52" width="32" height="26" class="cell"/><text x="364" y="70" text-anchor="middle" font-size="12">b</text>
  <line x1="298" y1="90" x2="366" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="332" y="106" text-anchor="middle" font-size="10.5" class="atxt">Read-only input</text>
  <path d="M 412 56 L 412 104 L 468 104 L 468 56" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <rect x="418" y="64" width="44" height="17" class="cell hl"/><text x="440" y="77" text-anchor="middle" font-size="10.5">Top a</text>
  <rect x="418" y="83" width="44" height="17" class="cell"/><text x="440" y="96" text-anchor="middle" font-size="10.5">Base a</text>
  <text x="440" y="50" text-anchor="middle" font-size="9.5" class="atxt">LIFO Stack</text>
  <line x1="283" y1="118" x2="477" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="283" y="139" font-size="11">• Memory: states + 1 stack</text>
  <text x="283" y="162" font-size="10.5">• Accept: EOF, F, empty stack</text>
  <text x="283" y="185" font-size="11" font-weight="bold">• Strict: DPDA ⊊ NPDA = CFG</text>
  <text x="283" y="208" font-size="11" font-weight="bold">• Boundary: ✓ wwᴿ  ✗ aⁿbⁿcⁿ</text>
  <line x1="493" y1="120" x2="525" y2="120" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="509" y="109" text-anchor="middle" font-size="10" font-weight="bold">Read/Write</text>
  <text x="509" y="136" text-anchor="middle" font-size="10" font-weight="bold">2-Way</text>
  <rect x="530" y="12" width="218" height="218" rx="10" class="node hl"/>
  <text x="639" y="35" text-anchor="middle" font-size="12.5" font-weight="bold">Turing Machine (DTM / NTM)</text>
  <rect x="549" y="50" width="36" height="28" class="cell"/><text x="567" y="69" text-anchor="middle" font-size="12">▷</text>
  <rect x="585" y="50" width="36" height="28" class="cell"/><text x="603" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="621" y="50" width="36" height="28" class="cell hl"/><text x="639" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="657" y="50" width="36" height="28" class="cell"/><text x="675" y="69" text-anchor="middle" font-size="12">c</text>
  <rect x="693" y="50" width="36" height="28" class="cell"/><text x="711" y="69" text-anchor="middle" font-size="12">⊔</text>
  <line x1="628" y1="90" x2="588" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <line x1="650" y1="90" x2="690" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="639" y="106" text-anchor="middle" font-size="10.5" class="atxt">Read/write, move L or R</text>
  <line x1="542" y1="118" x2="736" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="542" y="139" font-size="11">• Memory: infinite R/W tape</text>
  <text x="542" y="162" font-size="11" font-weight="bold">• Halting: may loop forever</text>
  <text x="542" y="185" font-size="11">• Equivalence: DTM = NTM</text>
  <text x="542" y="208" font-size="10.5" font-weight="bold">• ✓ aⁿbⁿcⁿ  ✗ Halting H</text>
  <rect x="12" y="244" width="736" height="40" rx="8" class="box"/>
  <text x="196" y="268" text-anchor="middle" font-size="11.5" font-weight="bold">Corollary 1: 2-Stack PDA = Turing Machine</text>
  <line x1="380" y1="252" x2="380" y2="276" stroke="currentColor" stroke-opacity="0.25"/>
  <text x="564" y="268" text-anchor="middle" font-size="11.5" font-weight="bold">Corollary 2: Right-Only TM (no left move) = DFA (RL)</text>
</svg></div>

::: danger 警惕往届回忆卷里的常见错误解答
- **误区 1**：以为“$L - R$（CFL 减正则）的任意子集也是 CFL”——**错！** $L - R$ 本身是 CFL，但它的任意子集可以是任何语言（例如 $\Sigma^* - \emptyset$ 包含 $\{a^n b^n c^n\}$ 甚至非 R.E. 语言）。
- **误区 2**：以为“DFA 接受所有输入，所以接受恰 2025 个串的 DFA 语言是空集”——**错！** DFA 是对所有输入**停机（halt）**，不是全接受；判定 $\lvert L(D)\rvert = 2025$ 属于 **REC**。
- **误区 3**：把 $\{a^m b^n c^p : m=n \lor n=p \lor p=m\}$ 当作非 CFL——**错！** 这是三个 CFL 的并集，CFL 对并封闭，因此是 CFL（把 `or` 换成 `and` 才是非 CFL）。
:::
