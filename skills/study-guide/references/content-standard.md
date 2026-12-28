# Content standard (VitePress Markdown)

Write standard, readable Markdown inside `courses/<course-slug>/<chapter>.md`. Avoid raw HTML layout wrappers unless drawing an inline SVG or `<Walkthrough>`.

## Chapter structure

1. `# 章节真实名称` (no artificial `M1`/`L1`/`Part 1` prefixes).
2. **No opening overview boxes**: Do NOT put `::: info 本章核心清单` or `> 一句话记住` summary banners at the top of chapters or sections—go straight into Section 1 with a concrete exam problem or core mechanism.
3. **Self-contained & immediate definition**: Write each page assuming the reader has **no prior knowledge**, has not read earlier versions, and will not open external slides or ask follow-up questions.
   - Whenever any technical term, machine name, or symbol appears for the **first time**, define what it is, what each symbol part means, and what it does **immediately in place**. Never put an undefined term into a section or worked-example heading, never forward-reference an undefined concept to explain an earlier step, and never substitute "covered in class" for the definition.
   - Maintain **uniform notation** across the entire chapter (e.g. if TM head position uses underline $\underline{a}$, use $\underline{a}$ everywhere—never invent ad-hoc `[a]` notation inside inline code spans).
   - Never add meta-labels like "写给零基础/完全不懂的人看".
4. One `## 知识点名称` per concept (each automatically receives a **⭐ 星标** button in the UI), organized by **section-level exam-driven teaching (以题引学、题讲一体)**:
   - Open each major section with a representative real exam/quiz question (with its diagram SVG and bulleted options—never squeeze A/B/C/D into one paragraph). **Unpack the exam prompt first**: right below the question, explain every unfamiliar symbol, convention, or term in the prompt and clarify what the question is actually asking, then show why a naive attempt fails (when applicable) before giving the full derivation/proof.
   - Explain the key terms and concrete implementation needed to solve that question (name the parts first, then describe each separately; show concrete small-alphabet state diagrams, transition tables, or step-by-step expansions rather than stopping at abstract formulas).
   - **Build/use before reduce/simulate (先教构造与用法，再讲等价还原)**: Whenever introducing a composite notation or higher-level/extended model (such as combined Turing machines, GFA, Simple PDA, multi-tape TM, RAM, or NTM), **first** explain what it is and how to build, combine, or run it (with diagram + concrete example); **only then** explain how to expand, reduce, convert, or simulate it back to the lower-level model. Never present the reduction/expansion before the student learns how to build the object itself.
   - **Complete task & construction before pitfalls (先给完整题目与正确构造，再讲排错)**: Never open a subsection directly with a "classic mistake / bug fix" warning or reference "Part (I) / (II)" of an omitted prompt. Always state the full task/prompt, alphabet/input conventions, and complete working design with a traced example first, then contrast the buggy version against it.
   - **State definitions directly, with zero defensive revision prose (直接写定义，不留防御性纠错句)**: State textbook definitions or conventions plainly (do not dress them up as "why it must be..." proofs). When revising after feedback, rewrite the passage cleanly and concisely for a first-time reader—never insert defensive disclaimers justifying what changed.
   - **Visual-first & same-screen context**: When a concept or worked example has a diagram or `<Walkthrough>`, put the visual **before** prose explanation directly in the same section—never tell the reader to jump to another page just to view the figure. Keep transient conditions (original automaton, tape/stack snapshot, active state highlight) visible in the same frame/screen. When linking to specific exercises on a quiz or chapter page, always link to exact question anchors (`./quiz2#q19`, `#q3`), never a bare page link (`./quiz2`).
   - **Short sentences, zero metaphors, no unexplained parentheticals**: Avoid metaphors ("手指", "墙", "书签", "剥洋葱", "套壳", "草稿纸"); one clear idea per sentence; never drop unexplained parenthetical reasons like `(用于吸收进位)` without walking through why.
   - **Atomic steps before merging, and separate example check from general proof**: Trace first-time procedures one atomic step at a time before merging steps; do not repeat prose traces already shown in `<Walkthrough>`; explicitly distinguish single-example elimination from a general proof for arbitrary inputs.
   - **Exam-backtracking depth**: Coverage depth matches exam weight—never shallower than textbook/notes, ensuring a reader can independently write full exam constructions, proofs, or code from the chapter alone.
5. End the file with `<SectionPractice section="<sec>" />` so the student transitions directly from reading to practice and coding. For full original-order quiz/exam review pages (`quiz1.md`, `quiz2.md`), mount `<SectionPractice section="quizN" :defaultOpen="true" />` directly and place them in `course.json` after `cheatsheet` / `traps` and before `practice`.

## Exam cheatsheet (`cheatsheet.md`)

Keep the cheatsheet focused on the core high-probability algorithms/methods (omit minor templates). Structure every item with three exact `###` headings:
1. `### 主干逻辑`: a clean Mermaid `flowchart` showing the main path only.
2. `### 边界条件`: bullet points where each bullet describes the **trigger scenario in plain Chinese first**, followed by the exact check or a 2–3 line code snippet (show code directly whenever prose gets tangled).
3. `### 标准实现`: a single concise, clean canonical implementation aligned with the student's own variable style.

## Blind-test debugging note (coding/lab exams only)

For programming/PTA exam courses (omit for pure theory exams), include a short 3-step blind-test debugging routine in the traps/overview page:
1. Clear all compiler warnings first (e.g., shift-width overflow, signed/unsigned mismatch).
2. Self-test extreme boundary inputs locally (max index/mask, max bit-width value, all-invalid cases) when stuck on partial credit.
3. Change one hypothesis per submission and revert immediately if it does not improve the score.

## Visual selection

| Concept type | Component | Notes |
|---|---|---|
| Hierarchical mind maps, chapter roadmaps, taxonomies | ` ```markmap ` fenced block | Standard Markdown headings (`#`/`##`) and `-` bullets; renders as an interactive collapsible/zoomable mind map with KaTeX math and light/dark themes. Prefer `markmap` over `flowchart` for any tree-shaped overview |
| State machines, lifecycles, causal flows, dependencies | ` ```mermaid ` fenced block | Use fenced ` ```mermaid ` blocks (not raw `<div class="mermaid">`). Keep labels concise in plain rectangular nodes (avoid square brackets `[...]` inside labels and oversized diamonds that clip text); use `\n` only for deliberate line breaks |
| Exact bit layouts, memory/page-table structures, curves | `<div class="dia"><svg viewBox="0 0 560 H">...</svg></div>` | Use CSS classes `.node`, `.hl`, `.wn`, `.ghost`, `.box`, `.cell`, `.atxt`, `.wtxt`, `.axis`, `.arrow` so colors adapt to dark mode; never put blank lines inside `<svg>` |
| Multi-step dynamic traces (RR, page walk, algorithms) | `<Walkthrough title="..." :steps="[...]">...</Walkthrough>` | Put `<div class="dia"><svg>...</svg></div>` inside with `data-show="2-"` and `data-hl="2"` attributes |
| Side-by-side concept comparison | Standard Markdown table | Clear, scannable, mobile-friendly |
| Code templates | Standard ` ```c ` fenced code block | Native VitePress syntax highlighting & copy button |
