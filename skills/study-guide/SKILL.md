---
name: study-guide
description: Build and iterate a modern VitePress exam review website with light/dark mode, unified multi-course collapsible sidebar, lecture-order Markdown notes, Mermaid/SVG/walkthrough visuals, per-section interactive practice, CodeMirror 6 C/C++ code editor, mistake notebook, global starring (questions and topics), and silent automatic progress.json sync. Use whenever a student prepares for a midterm/final/lab exam, asks for 复习网页, 题库/刷题, 课件知识点讲解+配套题目, or shares progress.json / starred items / mistakes / code submissions for review and deep explanation.
license: MIT
compatibility: Needs Node.js + pnpm (for VitePress at /home/rander/Tools/Agents/study-guide/web) and Python 3 (for validate_course.py, extract_pptx.py, count_exam.py).
metadata:
  version: "0.8.0"
---

# Study guide (VitePress + CodeMirror 6)

All courses live under `/home/rander/Tools/Agents/study-guide/courses/<course-slug>/`. The VitePress frontend under `/home/rander/Tools/Agents/study-guide/web/` is finished:
- **Unified left sidebar**: short course/chapter labels, two-level collapsible tree, sleek 6px scrollbar, light/dark toggle, search, and on practice pages a fixed full topic/type outline (always visible regardless of top filters; clicking a hidden item auto-adjusts filters and scrolls).
- **Minimal practice bar**: custom theme dropdowns (`专题` + count, `题型: 全部 / 其他 / 编程` + count), `☆ 星标` (wrong answers auto-star and merge here; no numeric scores), global + per-card `中 / EN` toggle when bilingual stems exist, and persisted filter state in `localStorage`.
- **Code & grading**: auto-growing CodeMirror 6 C/C++ editor (no internal scrollbar, `readonlyPrefix` pinned above editor, struct-field Tab completion, bottom-right `参考 / 重置 / 格式化` actions), syntax-highlighted reference solutions, and local `gcc` testing (`POST /api/run-c/:slug`) with blind test verdicts + toggleable directional hints.
- **Data & visuals**: Markmap mind maps, `beautiful-mermaid` diagrams, KaTeX, silent `progress.json` sync on any backend host, and sidebar hot-reload when `course.json` changes.

**Edit only Markdown and JSON inside `courses/<course-slug>/`**; leave `web/` untouched unless the student asks to change the site UI.

| When you are about to... | Read |
|---|---|
| write Markdown chapters and visuals | `references/content-standard.md` |
| audit and revise understanding-heavy major-course chapters (proofs, mechanisms, zero-background continuity, SVG/DOM checks) | `references/deep-chapter-audit.md` |
| write or audit questions | `references/question-bank.md` |
| check JSON schema or `progress.json` format | `references/data-format.md` |

Helper scripts in `<skill-dir>/scripts/`:
- `validate_course.py <course-dir> --strict`: fast (~100ms) structural + question-bank quality check. Run after every edit.
- `extract_pptx.py deck.pptx --output deck.json`: read `.pptx` slides and speaker notes when needed.
- `count_exam.py sample.pdf`: measure a sample exam's layout without revealing questions.

## 1. Core Principles & Naming Rules

### A. Self-contained, zero-background pedagogy

- **Standalone from Chapter 1 to the end**: Order `chapters` and `lectures` strictly by conceptual prerequisite / textbook order (foundational chapters first). Write every chapter as the **only** document a zero-background student will read—no flipping to external slides, no prior drafts, and no follow-up chat needed. Inventory all local materials up front and audit each finished chapter backward against every relevant quiz and past exam question so depth never falls below exam requirements.
- **Concrete-first teaching order**: Follow the 4-step cadence documented in `references/content-standard.md` (exam prompt with zero undefined terms in the heading → plain unpacking of prompt symbols → diagram + tiny concrete example → general formula/proof). Always teach how to build and use an abstraction or full construction *before* showing how to reduce, simulate, or debug it; state textbook conventions directly without defensive revision prose.
- **Visuals, notation, and self-contained examples**: Embed figures directly beside worked examples (visual before prose, transient conditions in the same frame), keep course notation and derivation symbols uniform, and guard CommonMark bold boundaries around CJK punctuation (`**中文（EN）** 中文`) so raw `**` never leaks into rendered pages. Write worked examples out in full inside the section; never scatter trailing `> 对应练习：第 2 题、第 4 题...` link-dumps (exercises already live at the bottom via `<SectionPractice>`).
- **Exam language & clear Chinese prose**: When the course's quizzes/exams are in English, author new stems and options in authentic exam English while keeping explanations in clear, short, metaphor-free Chinese with English technical terms preserved alongside. Run a final clarity pass (checking subject-verb-object alignment, modifier scope, and missing prerequisites) so every paragraph reads cleanly on the first pass.
- **Fix-and-propagate & independent audit**: When a general writing or structural defect surfaces, fix the chapter, sweep sibling chapters for the same pattern, refine this skill only when needed, validate, and push. Do not rely on author self-review alone: for understanding-heavy major courses (theory, systems, networks, algorithms), run the full parallel read-only audit, sequential revision, and headless DOM/SVG verification workflow in `references/deep-chapter-audit.md`; after any substantial chapter rewrite or user-flagged writing/formatting fix in other courses (including recitation/essay courses), also dispatch a focused independent read-only audit worker (per `agent-cast`) to catch remaining instances across chapters before closing.

### B. Naming Rules (Enforced by `validate_course.py`)

- Use concise, real subject and chapter names directly in `course.json`, Markdown headings, and question groups (e.g. `进程调度`, `Sv39 页表与虚拟内存`). Prefer short sidebar labels and standard course abbreviations (`OS`, `CN`, `ToC`, `概览`, `刷题`).
- Keep titles free of invented prefix codes (`M1`, `M2`, `L1`, `Part 1`, `00`, `模块一`), and keep `course.json` lean (`title`, `subject`, `subtitle`, `examDate`, `storageKey`, `lectures`, `chapters`, `tfLabels`; `mock` is optional).

## 2. Three Standard Workflows

### A. Create a new course / topic

Create `/home/rander/Tools/Agents/study-guide/courses/<course-slug>/` with:
1. `course.json`: metadata + ordered `chapters: [{ "slug": "sched", "title": "进程调度", "sec": "sched" }]`.
2. `index.md`: concise exam info table + chapter links.
3. `<chapter-slug>.md`: one standard Markdown file per chapter with zero opening summary banners, section-level exam-driven teaching (concrete exam question + immediate term definitions + visual-first derivation), plus an optional `cheatsheet.md` (3-part rapid review: `主干逻辑` → `边界条件` → `标准实现`). Full original-order quiz/exam review pages (e.g. `quiz1.md`, `quiz2.md`) go after `cheatsheet.md` and `traps.md` and before `practice.md`. Every `##` heading gets a **☆ 星标** button automatically; end chapters that have practice items with `<SectionPractice section="<sec>" />`.
4. `practice.md`: frontmatter `aside: false` + `# 专题刷题与错题星标` + `<PracticeCenter />`.
5. `practice.json` (ordered easy → hard; objective drills appear before coding tasks in each topic), plus optional `short.json` (tiered by difficulty: `原题` → `变种` → `其他`, with `readonlyPrefix` and optional `stemEn`/`askEn`), `c-tests.json` (local `gcc` blind-test suites with directional hints, verified under `-Wall -Wextra -Werror`), and `mock.json` only when the student requests timed mocks.

When the VitePress dev server is already running, saving `course.json` automatically reloads the unified left sidebar—no manual restart required.

### B. Incrementally add chapters or questions

- Append new chapters to `course.json -> chapters` and create their `<slug>.md`.
- Keep `storageKey` and existing question `id`s unchanged once the student has started; append new questions with fresh `id`s rather than reordering options on answered questions.
- Editing `.md` or `.json` files takes effect immediately on refresh.

### C. Review progress, evaluate code, or deep-dive a topic

1. Read `/home/rander/Tools/Agents/study-guide/courses/<course-slug>/progress.json` directly:
   - `report.practice.missed`: missed practice questions + student's first answer.
   - `report.starred.topics` & `report.starred.questions`: items the student starred.
   - `report.codeSubmissions`: C/C++ code saved from CodeMirror 6 steps.
   - `report.mock.last`: recent mock exam misses and flags.
2. Explain starred topics or repeated misconceptions from first principles with examples/diagrams; for code submissions, inspect edge cases (and optionally compile/test with local `gcc` when asked).
3. Upgrade weak explanations in `<chapter>.md` or append targeted drills to `practice.json`, then re-run `validate_course.py`.

## 3. Validate & Serve

Always run the fast validator after any course edit:

```bash
python3 <skill-dir>/scripts/validate_course.py /home/rander/Tools/Agents/study-guide/courses/<course-slug> --strict
```

Local preview runs permanently as an independent `systemd --user` service (`study-guide.service`) on **`http://127.0.0.1:8770/`** (independent of Orca or any chat host).
- **Always give the student the fixed URL `http://127.0.0.1:8770/<course-slug>/...`** (for example `http://127.0.0.1:8770/<course-slug>/practice`); never hand out ephemeral Orca proxy URLs (`workspace.orca.localhost:<random-port>`) that break after Orca restarts.
- Check or restart the service with `systemctl --user status study-guide.service` / `systemctl --user restart study-guide.service` instead of spawning a duplicate server. If not installed on another machine, start manually with:

```bash
pnpm --dir /home/rander/Tools/Agents/study-guide/web dev
```

## 4. Sync to GitHub Pages (Default Auto-Push)

The repository ships a GitHub Actions workflow (`.github/workflows/pages.yml`) that builds `web/.vitepress/dist` (bundling static `course-data/<slug>.json` and auto-detecting `VITEPRESS_BASE`) and deploys to `https://randerdouble.github.io/study-guide/` whenever `courses/**` or `web/**` is pushed to `main`.

- **Default behavior (authorized by student):** after every completed course/site/skill edit that passes `validate_course.py --strict`, `pnpm --dir web build` (when Markdown/SVG/frontend changes), and browser visual verification (whenever SVGs/diagrams/layouts change), directly run `git add`, `git commit`, and `git push origin main` without asking for per-push confirmation, keeping commits cleanly separated across `web/`, `skills/`, and `courses/<slug>/`.
- **Verification after push**: read back `origin/main` commit hash (and check recent GitHub Actions status when `gh` is available) and report the actual verified state.
- Guardrail: before pushing, confirm `git remote -v` points to the student's own repository (`RanderDouble/study-guide`) and never commit `courses/*/progress.json` or credentials.
- On GitHub Pages (pure static hosting), answers/stars/code persist in browser `localStorage`; any backend-served instance (including `http://127.0.0.1:8770/`) automatically detects `/api/progress/:slug` and syncs `courses/<slug>/progress.json` for AI review.
