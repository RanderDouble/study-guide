# Content standard (VitePress Markdown)

Write standard, readable Markdown inside `courses/<course-slug>/<chapter>.md`. Avoid raw HTML layout wrappers unless drawing an inline SVG or `<Walkthrough>`.

## Chapter structure & writing flow

Write every chapter so a student starting from Chapter 1 can read straight through without external slides or follow-up explanations (and without meta-labels like "写给零基础看").

### 1. Page skeleton

1. `# 章节真实名称` (no artificial `M1`/`L1`/`Part 1` prefixes; order chapters in `course.json` by prerequisite/textbook order).
2. **No opening summary banners**: Skip `::: info 本章核心清单` or `> 一句话记住` blocks at the top of chapters or sections—enter Section 1 directly.
3. One `## 知识点名称` per concept (auto-receives a **☆ 星标** button in the UI), ending with `<SectionPractice section="<sec>" />`. Full original-order quiz/exam review pages (`quiz1.md`, `quiz2.md`) mount `<SectionPractice section="quizN" :defaultOpen="true" />` after `cheatsheet` / `traps` and before `practice`.

### 2. Four-step teaching cadence (per major section)

1. **Concrete exam prompt first**: Open with a real quiz/exam question (diagram SVG embedded directly if it has one; options bulleted, never squeezed into one line). Keep the heading free of terms not yet introduced. For courses whose quizzes/exams are in English, write **both** in-chapter worked example prompts (`> ...`) and question-bank items in authentic exam English, while keeping the Chinese explanations immediately below rich with the exact English nouns, verbs, and technical terms (`decide`, `semidecide`, `halt`, `accept`, `reject`, `mapping reduction`, `encoding`, etc.).
2. **Unpack terms, purpose, and setup immediately**: Right below the prompt, define every unfamiliar symbol, convention, or technical term in plain Chinese with its English name alongside, clarify what the question asks, and state the **goal/purpose** of any method (e.g., what mapping reduction is trying to achieve) *before* giving its formal definition. Never forward-reference an undefined concept or say "covered in class".
3. **Visual + tiny concrete example**: Place the diagram or `<Walkthrough>` *before* prose explanation, keeping transient conditions (original automaton, tape/stack snapshot, active state) in the same frame. Trace a tiny concrete case (e.g. 2-state, 2-cell, 1-rule) one atomic step at a time before merging steps; do not repeat prose traces already shown in `<Walkthrough>`.
4. **Generalize, then reduce or debug**: Elevate to the formal definition, general formula, or full proof (clearly distinguishing single-example elimination from a general proof). Always follow natural dependency order:
   - Teach how to **build and use** a higher-level model or composite notation (combined TM, GFA, Simple PDA, multi-tape TM/RAM/NTM) *before* explaining how to expand, reduce, or simulate it back to the lower-level model.
   - Present the **complete working construction and traced example** *before* contrasting a buggy naive version or classic pitfall.
   - Match coverage depth to exam weight so a reader can write complete constructions, tables, proofs, or code from the chapter alone.

### 3. Prose, notation, and rendering polish

- **Plain, direct Chinese**: Short sentences with one clear idea each; zero metaphors ("手指", "墙", "书签", "说明书", "俄罗斯套娃", "草稿纸"); no unexplained parenthetical reasons like `(用于吸收进位)`. State textbook definitions and conventions plainly without dressing them up as forced proofs, weave supplemental takeaways in as concise declarative prose rather than Q&A headings, and never leave defensive revision disclaimers or meta-commentary acknowledging user instructions.
- **Self-contained recitation & Markdown lists**: In subjective-recitation and essay-answer sections, make every entry self-contained by writing out the full content of any cited slogan, numbered shorthand, or key term in place (no unexplained abbreviations). Write each point as a standalone, complete, directly-recitable sentence—group subtopics with `####` headings rather than `**总结词**：` colon prefixes, explanatory filler, or parenthetical tags. Outside Markdown tables, break multi-point lists into proper Markdown ordered, unordered, or nested lists instead of crowding `①②③` or parenthetical sub-items onto one line.
- **Clarity audit**: Check subject-verb-object pairing, modifier/negation scope, and missing logical steps so a first-time reader never has to guess which noun an action or condition attaches to.
- **Uniform notation & no bare exercise link-dumps**: Keep course notation consistent throughout (e.g. underline $\underline{a}$ for TM head position, never ad-hoc `[a]`), and keep variable symbols uniform within a single derivation (do not switch mid-argument between general $A, B$ and concrete $H, L$ without explicitly binding them). When referencing an example problem, write the full problem and walkthrough inline; never append trailing `> 对应练习：页底第 2 题、第 4 题...` link-dumps (practice cards already sit at page bottom via `<SectionPractice>`). Use `#qN` anchors only inside dedicated index tables such as quiz lecture-timestamp tables.
- **Markdown & math rendering hygiene**: Leave a space after `**` when closing bold around CJK punctuation (`**中文（English）** 中文`) so VitePress never renders literal `**`; inside `$ ... $` math blocks, always escape `#` as `\#`, never place backticks inside LaTeX, and inside Markdown tables use `\lvert x\rvert` (never raw `|x|`, which splits table columns).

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
| Exact bit layouts, memory/page-table structures, curves | `<div class="dia"><svg viewBox="0 0 560 H">...</svg></div>` | Use CSS classes `.node`, `.hl`, `.wn`, `.ghost`, `.box`, `.cell`, `.atxt`, `.wtxt`, `.axis`, `.arrow` so colors adapt to dark mode; never put blank lines inside `<svg>`; render subscripts/superscripts with `<tspan dy="...">` (never raw ASCII `2^(Σ*)` or `A_DFA` inside `<text>`) |
| Multi-step dynamic traces (RR, page walk, algorithms) | `<Walkthrough title="..." :steps="[...]">...</Walkthrough>` | Put `<div class="dia"><svg>...</svg></div>` inside with `data-show="2-"` and `data-hl="2"` attributes |
| Side-by-side concept comparison | Standard Markdown table | Clear, scannable, mobile-friendly |
| Code templates | Standard ` ```c ` fenced code block | Native VitePress syntax highlighting & copy button |
