---
name: study-guide
description: Build and iterate a modern VitePress exam review website with light/dark mode, unified multi-course collapsible sidebar, lecture-order Markdown notes, Mermaid/SVG/walkthrough visuals, per-section interactive practice, CodeMirror 6 C/C++ code editor, mistake notebook, global starring (questions and topics), and silent automatic progress.json sync. Use whenever a student prepares for a midterm/final/lab exam, asks for 复习网页, 题库/刷题, 课件知识点讲解+配套题目, or shares progress.json / starred items / mistakes / code submissions for review and deep explanation.
license: MIT
compatibility: Needs Node.js + pnpm (for VitePress at /home/rander/Tools/Agents/study-guide/web) and Python 3 (for validate_course.py, extract_pptx.py, count_exam.py).
metadata:
  version: "0.4.0"
---

# Study guide (VitePress + CodeMirror 6)

All courses live under `/home/rander/Tools/Agents/study-guide/courses/<course-slug>/`. The VitePress frontend under `/home/rander/Tools/Agents/study-guide/web/` is finished (minimal two-column layout with search, light/dark toggle, course tree, and page outline all in the left sidebar; CodeMirror 6 C/C++ editor; Markmap interactive mind maps + `beautiful-mermaid` diagrams + KaTeX; silent `progress.json` sync; auto-reload when `course.json` changes). **Edit only Markdown and JSON inside `courses/<course-slug>/`**; leave `web/` untouched unless the student asks to change the site UI.

| When you are about to... | Read |
|---|---|
| write Markdown chapters and visuals | `references/content-standard.md` |
| write or audit questions | `references/question-bank.md` |
| check JSON schema or `progress.json` format | `references/data-format.md` |

Helper scripts in `<skill-dir>/scripts/`:
- `validate_course.py <course-dir> --strict`: fast (~100ms) structural + question-bank quality check. Run after every edit.
- `extract_pptx.py deck.pptx --output deck.json`: read `.pptx` slides and speaker notes when needed.
- `count_exam.py sample.pdf`: measure a sample exam's layout without revealing questions.

## 1. Naming Rules (Enforced by `validate_course.py`)

- Use real subject and chapter names directly in `course.json`, Markdown headings, and question groups (e.g. `进程调度`, `Sv39 页表与虚拟内存`, `同步与互斥`).
- Keep titles free of invented prefix codes (`M1`, `M2`, `L1`, `Part 1`, `00`, `模块一`).
- Keep `course.json` lean (`title`, `subject`, `subtitle`, `examDate`, `storageKey`, `lectures`, `chapters`, `tfLabels`, `mock`).

## 2. Three Standard Workflows

### A. Create a new course / topic

Create `/home/rander/Tools/Agents/study-guide/courses/<course-slug>/` with:
1. `course.json`: metadata + ordered `chapters: [{ "slug": "sched", "title": "进程调度", "sec": "sched" }]`.
2. `index.md`: concise exam info table + chapter links.
3. `<chapter-slug>.md`: one standard Markdown file per chapter in slide order. Every `##` heading gets a **☆ 星标** button automatically; end chapters that have practice items with `<SectionPractice section="<sec>" />`.
4. `practice.md`: frontmatter `aside: false` + `# 专题刷题与错题星标` + `<PracticeCenter />` (minimal single-row filter bar with custom dropdowns for topic and type `全部 / 其他 / 编程`, merged wrong+starred toggle with auto-star on mistakes, persisted filter state, and a fixed full left-sidebar outline).
5. `practice.json`, plus optional `short.json` (step-by-step or `"code": true` CodeMirror 6 coding tasks with auto-growing height), `c-tests.json` (local `gcc` test suites with blind/hint toggle), and `mock.json` if needed.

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

- **Default behavior (authorized by student):** after every completed course/site edit that passes `validate_course.py --strict`, directly run `git add`, `git commit`, and `git push origin main` without asking for per-push confirmation, keeping commits cleanly separated across `web/`, `skills/`, and `courses/<slug>/`.
- Guardrail: before pushing, confirm `git remote -v` points to the student's own repository (`RanderDouble/study-guide`) and never commit `courses/*/progress.json` or credentials.
- On GitHub Pages (pure static hosting), answers/stars/code persist in browser `localStorage`; any backend-served instance (including `http://127.0.0.1:8770/`) automatically detects `/api/progress/:slug` and syncs `courses/<slug>/progress.json` for AI review.
