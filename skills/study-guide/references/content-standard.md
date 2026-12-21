# Content standard (VitePress Markdown)

Write standard, readable Markdown inside `courses/<course-slug>/<chapter>.md`. Avoid raw HTML layout wrappers unless drawing an inline SVG or `<Walkthrough>`.

## Chapter structure

1. `# 章节真实名称` (no artificial `M1`/`L1`/`Part 1` prefixes).
2. A concise `::: info 本章核心清单` box listing the 3–5 exam deliverables.
3. Optional term table (`| 英文原名 | 定义 |`) when introducing dense terminology.
4. One `## 知识点名称` per concept:
   - Each `##` automatically receives a **⭐ 星标** button in the UI.
   - Start with `> **一句话记住**：...` summarizing the core rule in one sentence.
   - Give concrete numbers/examples before formulas (`$...$` inline, `$$...$$` display).
   - Add a visual matching the concept type (table below).
   - End high-risk topics with `::: danger 高频陷阱` or `::: warning`.
5. End the file with `<SectionPractice section="<sec>" />` so the student transitions directly from reading to practice and coding.

## Visual selection

| Concept type | Component | Notes |
|---|---|---|
| State machines, lifecycles, flows, dependencies | ` ```mermaid ` fenced block | Auto-switches between light and dark themes |
| Exact bit layouts, memory/page-table structures, curves | `<div class="dia"><svg viewBox="0 0 560 H">...</svg></div>` | Use CSS classes `.node`, `.hl`, `.wn`, `.ghost`, `.box`, `.cell`, `.atxt`, `.wtxt`, `.axis`, `.arrow` so colors adapt to dark mode |
| Multi-step dynamic traces (RR, page walk, algorithms) | `<Walkthrough title="..." :steps="[...]">...</Walkthrough>` | Put `<div class="dia"><svg>...</svg></div>` inside with `data-show="2-"` and `data-hl="2"` attributes |
| Side-by-side concept comparison | Standard Markdown table | Clear, scannable, mobile-friendly |
| Code templates | Standard ` ```c ` fenced code block | Native VitePress syntax highlighting & copy button |
