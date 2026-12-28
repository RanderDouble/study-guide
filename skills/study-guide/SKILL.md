---
name: study-guide
description: Build and iterate a modern VitePress exam review website with light/dark mode, unified multi-course collapsible sidebar, lecture-order Markdown notes, Mermaid/SVG/walkthrough visuals, per-section interactive practice, CodeMirror 6 C/C++ code editor, mistake notebook, global starring (questions and topics), and silent automatic progress.json sync. Use whenever a student prepares for a midterm/final/lab exam, asks for 复习网页, 题库/刷题, 课件知识点讲解+配套题目, or shares progress.json / starred items / mistakes / code submissions for review and deep explanation.
license: MIT
compatibility: Needs Node.js + pnpm (for VitePress at /home/rander/Tools/Agents/study-guide/web) and Python 3 (for validate_course.py, extract_pptx.py, count_exam.py).
metadata:
  version: "0.6.0"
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
| write or audit questions | `references/question-bank.md` |
| check JSON schema or `progress.json` format | `references/data-format.md` |

Helper scripts in `<skill-dir>/scripts/`:
- `validate_course.py <course-dir> --strict`: fast (~100ms) structural + question-bank quality check. Run after every edit.
- `extract_pptx.py deck.pptx --output deck.json`: read `.pptx` slides and speaker notes when needed.
- `count_exam.py sample.pdf`: measure a sample exam's layout without revealing questions.

## 1. Core Principles & Naming Rules

### A. Self-contained, exam-depth pedagogy (hard rules)

- **Self-contained notes**: Write every chapter as the **only** document the student will read. Assume zero prior background, no access to earlier drafts, no separate AI chat context, and no flipping back to external slides.
- **Define every new term/symbol immediately & unpack every exam prompt first**: Never put an undefined concept into a section or example heading before explaining it. Right below every opening exam question, unpack every unfamiliar symbol, convention, or term in the prompt in plain Chinese (what it means and what the question is actually asking) before explaining why a naive attempt fails and presenting the solution. Never forward-reference an undefined concept to explain an earlier step, and never substitute "covered in class" for the actual definition.
- **Show concrete implementation, not just abstract formulas**: Never stop at one-line abstract notation (like $\delta_d(s, b)=(h, d)$). For automata, combined machines, algorithms, or constructions, show a concrete small-alphabet / small-input state diagram, full transition table, or step-by-step expansion so the reader sees how it actually works.
- **Complete task & construction before pitfall/debugging**: Never jump straight into a "classic pitfall / bug fix" box (e.g. "why the naive version mistakenly accepts `abcabc`") or refer to "Part (I) / Part (II)" of an exam question without **first** stating the full problem prompt, input/alphabet conventions, and complete working construction with a concrete traced example. Only after the student sees the full setup and working solution, contrast the buggy naive version against it.
- **Build/use before reduce/simulate**: Whenever introducing a higher-level abstraction, composite notation, or extended model (e.g. combined Turing machines, GFA, Simple PDA, $k$-tape TM / RAM / NTM), **first** define what it is and teach how to build, combine, read, or use it with a concrete diagram and trace; **only after that** explain how to expand, reduce, convert, or simulate it back into the lower-level model. Never show the reduction/expansion before teaching how to construct the higher-level object itself.
- **Distinguish definitions/conventions from necessity, and write without defensive revision prose**: State textbook definitions or conventions directly (never dress them up as forced "why it must be..." proofs), and when revising a note after feedback, rewrite it cleanly for a first-time reader—never leave defensive justification sentences explaining why an earlier phrasing was wrong.
- **Full-source inventory & exam-driven depth**: Before writing or refactoring a course, inventory **all** local materials (textbooks, slides, lecture notes, lecture outlines/transcripts, peer-tutoring notes, quizzes, past exams). Depth is governed strictly by exam relevance: the more heavily a topic is tested, the deeper it must be explained—never shallower than the textbook or lecture notes, and never reduced to a popular-science summary that leaves the student unable to write full answers on the exam.
- **Exam-backtracking verification**: Before finishing any chapter, audit it backward against every relevant past exam question and quiz item: verify a zero-background reader using **only that chapter** can independently write out the complete construction, transition table, proof, or code. Reconcile notation/convention conflicts across sources with mathematical verification and state both conventions explicitly.
- **Visual-first inline figures & exact question anchors**: Whenever a chapter explains a problem that has a diagram, embed that diagram directly beside the explanation—never tell the student to jump to another page to see the figure. Whenever linking to specific quiz or practice questions, link to the exact question anchor (`./quiz2#q19`, `#q3`) rather than a bare page link (`./quiz2`).
- **Match exam language for new questions & keep English key terms in Chinese explanations**: When a course's quizzes or exams are written in English (such as Theory of Computation), write newly authored question stems and options in authentic exam-style English, while writing explanations and chapter prose in Chinese with the exact English technical terms preserved alongside (e.g. `可判定（decidable / recursive, REC）`, `半判定（semidecidable / R.E.）`, `映射归约（mapping reduction）`, `交错模拟（dovetailing）`).
- **Uniform notation throughout**: Once a chapter establishes standard course notation (e.g. underline $\underline{a}$ for TM head position), use that exact notation in all subsequent prose and tables; never invent ad-hoc substitute notation inside code spans (like `[a]`).
- **Defect-fix closed loop**: When the student points out an error or blind spot, by default fix the webpage, update this skill if it reflects a general writing rule, audit all other chapters for the same pattern, validate, and push.

### B. Naming Rules (Enforced by `validate_course.py`)

- Use concise, real subject and chapter names directly in `course.json`, Markdown headings, and question groups (e.g. `进程调度`, `Sv39 页表与虚拟内存`). Prefer short sidebar labels and standard course abbreviations (`OS`, `CN`, `ToC`, `概览`, `刷题`).
- Keep titles free of invented prefix codes (`M1`, `M2`, `L1`, `Part 1`, `00`, `模块一`).
- **Prerequisite-first chapter ordering**: Order `course.json -> chapters` and `lectures` strictly by conceptual prerequisite / textbook order (foundational chapter first—e.g. sets, relations, and countability before finite automata). Never push a prerequisite chapter to the end just because tutoring slides omitted it.
- Keep `course.json` lean (`title`, `subject`, `subtitle`, `examDate`, `storageKey`, `lectures`, `chapters`, `tfLabels`; `mock` is optional).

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
