# Deep chapter audit (independent read-only review)

Use the full 5-axis workflow below (including SVG/DOM inspection) for conceptual, proof-based, or mechanism-heavy major courses (e.g., Theory of Computation, OS, Computer Networks, Algorithms, Compilers, Architecture) after drafting a chapter set or whenever logical jumps, technical inaccuracies, or readability gaps surface. For memorization/essay courses or targeted writing-rule fixes (such as self-containment, list structure, or phrasing standards), skip the proof/SVG-specific axes but still run a focused independent read-only audit (Step 1 + Step 2 scoped to the target rules and sibling chapters) via `agent-cast` rather than closing on author self-review alone. Only skip independent audit for trivial single-typo edits.

## Step 1. Dispatch parallel read-only audit workers

Author self-review systematically misses unstated prerequisites and subtle proof/mechanism bugs. Use independent read-only review before editing.

1. **Shard by chapter**: Assign 1–2 chapters per read-only worker so each worker reads every line without skimming.
2. **Select independent reviewers**: Follow `agent-cast` and dispatch parallel read-only workers via Orca orchestration (prefer a different model family from the author when available).
3. **Load all four normative specs in every worker brief**:
   - `skills/study-guide/SKILL.md`
   - `skills/study-guide/references/content-standard.md`
   - `humanizer-zh` (remove filler, hype, defensive prose, template phrasing)
   - `chinese-pos-expression-audit` (audit subject-verb-object pairing, modifier/negation scope, multi-subject sentence crowding, metaphor drift)
4. **Audit every paragraph and inline SVG along five axes**, cross-checking against primary local materials (original quizzes, past exams, slides/transcripts, sibling chapters, `course.json`, and question bank):
   - **Technical & mathematical soundness**: formal definitions, quantifiers, edge cases, counterexamples, implication/reduction directions, and exact adherence to textbook/course conventions.
   - **Zero-background continuity**: every new symbol, term, and rule defined immediately on first use; no forward references to unintroduced concepts; atomic step traces before merged steps; build-and-use before reduce/simulate; complete working construction before contrasting pitfalls.
   - **Visual & notation consistency**: inline SVG labels, step numbers, and head/stack states match prose; subscripts/superscripts use `<tspan dy="...">`; notation stays uniform within derivations and across chapters.
   - **Exam alignment**: original question targets and constraints preserved; for English-exam courses, worked-example prompts and variants use authentic exam English while Chinese explanations retain exact English nouns, verbs, and technical terms.
   - **Direct Chinese prose**: active voice, one subject and action per sentence, unified terminology for each concept, zero metaphors or personification, zero templated exam promises.
5. **Require structured, verifiable output**: Every finding must cite `file:line`, severity (`High` / `Medium` / `Low`), verbatim excerpt, concrete defect, and actionable fix. Workers must also list audited clean sections so full-file coverage is explicit.

**Done when**: All target chapters have completed line-by-line read-only reports retrieved in full (if `orchestration worker-read` truncates long replies, fetch the full last message via `<orca-cli> agent read orca_session_id:<sid> --limit 1`).

## Step 2. Verify findings and revise in prerequisite order

1. **Verify before applying**: Check every worker finding against the chapter, sibling chapters, and primary course materials; confirm genuine defects and discard false positives.
2. **Revise sequentially from Chapter 1 to Chapter N**: Establish definitions, notation, and domain conventions in earlier chapters first so later chapters inherit them cleanly without forward references or contradictions.
3. **Protect site contracts**: Keep all explicit `{#...}` anchors, `<SectionPractice section="..." />` mounts, `course.json`, and existing question IDs intact. Grep sibling chapters for incoming anchor links before moving or renaming any heading.
4. **Keep edits strictly scoped**: Touch only the target course's chapter files; leave other courses and `courses/*/progress.json` untouched.

**Done when**: Every verified High, Medium, and Low finding across all target chapters is resolved and cross-chapter definitions, notation, and anchors agree.

## Step 3. Mechanical hygiene, browser DOM/SVG audit, build, and push

1. **Strict course validation & diff check**: Run `validate_course.py "$d" --strict` across **all** courses under `courses/*/` (CI validates the whole repo) and run `git diff --check`.
2. **CJK bold-punctuation scan**: Scan all edited `.md` files for closing `**` after CJK punctuation immediately followed by CJK/alphanumeric/`$` characters (e.g. `**术语（Term）**中文`) or opening `**` before CJK punctuation immediately preceded by text, and insert spaces so CommonMark never leaks literal `**`.
3. **Production build**: Run `pnpm --dir /home/rander/Tools/Agents/study-guide/web build`.
4. **Headless browser DOM & visual check** (via `orca-cli` embedded browser, `tab create --headless`, against `http://127.0.0.1:8770/<course-slug>/<chapter>`):
   - Assert zero literal `**` in `.vp-doc` text nodes (outside `code`/`pre`/`.katex`).
   - Assert zero `.katex-error` nodes and zero unrendered `$...$` text leaks.
   - Run `getBBox()` on every `.dia svg` `<text>` element to assert zero `viewBox` clipping and zero text-vs-rect overflow.
   - Screenshot and visually inspect newly added or edited SVGs; adjust box widths, gaps, or font sizes for any tight/overlapping labels, then re-verify and rebuild.
5. **Commit, push, and confirm CI**: Stage only the intended files, verify `git remote -v` (`RanderDouble/study-guide`), commit and push to `origin/main`, confirm remote HEAD via `git ls-remote`, and watch GitHub Actions (`Tests` and `Deploy`) to `success`.

**Done when**: All courses pass strict validation with 0 warnings, production build succeeds, every edited page passes headless DOM/KaTeX/SVG-bbox + visual inspection with 0 issues, and remote `Tests` and `Deploy` workflows report `success`.
