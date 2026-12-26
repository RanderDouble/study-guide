# Content standard (VitePress Markdown)

Write standard, readable Markdown inside `courses/<course-slug>/<chapter>.md`. Avoid raw HTML layout wrappers unless drawing an inline SVG or `<Walkthrough>`.

## Chapter structure

1. `# 章节真实名称` (no artificial `M1`/`L1`/`Part 1` prefixes).
2. A concise `::: info 本章核心清单` box listing the 3–5 exam deliverables.
3. Optional term table (`| 英文原名 | 定义 |`) as a quick-reference glossary—**never rely on the glossary alone**: whenever any technical term or abbreviation appears for the **first time in body prose**, explain its Chinese meaning and role inline right where it appears so a zero-basis student can read top-to-bottom without jumping back and forth.
4. One `## 知识点名称` per concept, organized in a clear **causal progression** (never dump a diagram or formula cold without explanation):
   - Each `##` automatically receives a **⭐ 星标** button in the UI.
   - Start with `> **一句话记住**：...` summarizing the core rule in one sentence.
   - Follow the flow: **Why this mechanism exists (what problem it solves) → How it works step by step (explaining every state/transition/field in plain technical prose) → Concrete numeric example (always illustrate bit shifts, masks, offsets, and formulas with actual numbers) → Diagram / Formula / Code (use authentic lab/kernel prototypes with clear intermediate variables) → Edge cases (`::: danger 高频陷阱` or `::: warning`)**.
   - Every Mermaid diagram or SVG must be introduced with what problem it shows and walked through in prose so a reader with zero prior knowledge understands every node and edge.
5. End the file with `<SectionPractice section="<sec>" />` so the student transitions directly from reading to practice and coding.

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
