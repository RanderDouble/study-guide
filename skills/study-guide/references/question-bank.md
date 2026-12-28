# Question bank: writing, auditing, calibrating

## Contents
1. What each bank is for
2. Writing a good choice question
3. True/false
4. Multi-select
5. Fill-in
6. Short answers, step by step
7. Calibrating the mock exam
8. Audit checklist
9. Drills from the progress report

## 1. What each bank is for

| Bank | Purpose | Size |
|---|---|---|
| `practice.json` | learn: instant feedback, retry, explanation for every option; appears **before** coding/short-answer items in each topic | 8–15 per lecture |
| `short.json` | rehearse coding or multi-step exam problems, grouped from easy/canonical to hard/extended | 2–5 per core pattern |
| `c-tests.json` | local `gcc` verification suites for `"code": true` steps (blind verdicts by default + toggleable directional hints) | 4–6 cases per step |
| `mock.json` | optional: only create when the student explicitly asks for timed mock papers | about 2× one paper per type |

### Difficulty tiering (easy → hard)

Order every bank and group so the student secures baseline points before tackling complex variants:
1. **Tier 1 — Canonical / Baseline (`原题` / 基础)**: closest to lecture slides, lab starter code, and core exam requirements.
2. **Tier 2 — Targeted Variants (`变种` / 进阶)**: reskinned names, structs, and scenarios testing tie-breaking, state filtering, permissions, or edge rules.
3. **Tier 3 — Extended / Other (`其他` / 拓展)**: harder combinations or alternative prototypes clearly separated at the end.

Within each lecture in `practice.json`, place direct recall and single-step checks first, followed by multi-step calculations and tricky edge cases. Keep exam preparation anchored on Tier 1 first; expand to Tier 2–3 only after Tier 1 is solid.

The mock pool is **separate**. If a mock question is a practice question in disguise, the mock score measures memory. Write mock questions about the same concepts in a different scenario, not the same sentence with new numbers. The build warns when a mock stem matches a practice stem except for numbers or a word or two, but other kinds of near-copy are still up to you to catch.

If the course publishes official practice questions, the practice bank may include them, but only with the student's agreement and labelled with `src`. Never include the sample exam the student is saving for a timed run. Never publish verbatim course material (questions, slide text) in a public page.

## 2. Writing a good choice question

- **Stem:** one clear question in the exam's language and style. When the real quiz/exam is in English (e.g. Theory of Computation), write all newly authored stems and options in authentic exam-style English; write `why` explanations in Chinese while keeping the exact English technical terms (e.g. `decidable`, `semidecidable`, `mapping reduction`, `dovetailing`, `pumping lemma`, `unrestricted grammar`). If the real exam groups questions under a scenario ("A team's git history…"), do the same: a group `desc` holds the scenario.
- **Ground the answer in the material.** Put the slide or page the answer rests on in `src` and check the answer against it. For a new calculation, cite the rule it uses and work it out yourself. If the slides don't settle a point, leave the question out rather than filling the gap from memory.
- **Distractors are real misconceptions.** Each wrong option should be what a student who misunderstands one specific thing would pick: the other direction of a conditional, forgetting to square, the number from one branch only. A distractor nobody would pick is wasted.
- **Every option gets a `why`:**
  - for the right option, the reason it's right;
  - for a wrong one, the mistake that produces it ("That is P(+ | D), the other direction"). Name the mistake instead of only saying "wrong".
- **Parallel options:** similar length and grammar. Don't make the right one the most careful or most complete-sounding.
- **The question-level `why`** gives the method in one or two sentences ("List the 36 pairs and count"). For real quiz/exam review pages, explicitly separate `<b>【课堂结论（MM:SS）】</b>` from `<b>【补充解释】</b>`.
- **Graphical questions & graphical options**: When an exam question includes an automaton/diagram or 4-way graphical options, embed theme-adaptive inline `<svg>` (`currentColor`, `var(--vp-c-bg)`, and globally unique `<marker id>` across the page) inside `stem` or `opts[].t`, and pair each graphical option with a short distinct caption (e.g. `DFA 方案 A`) so `has_twin_options` passes without spoiling the answer. Always mathematically verify every counterexample rather than copying slide/note typos blindly.
- **Backward compatibility when reorganizing**: When grouping existing questions into full-paper review sets (`p-quiz1`, `p-quiz2`), preserve original `id`, `opts` order, `ans`/`accept`, and `storageKey` so student progress and stars are never lost, with zero duplicate questions.
- Keep numbers easy to work by hand when the exam bans calculators.

## 3. True/false

Write `"type": "tf"`; the options default to True/False (override the labels with `tfLabels` in course.json). Both options still get a `why`:

- **For a false statement:** the False option's `why` gives the corrected sentence. The True option's `why` names the likely mix-up.
- **For a true statement:** the True option's `why` says why it holds. The False option's `why` names the trap that makes it look false.

Write false statements the way instructors do: change one word in a true sentence from the slides (always → sometimes, increases → decreases, input → output). Keep roughly half true and half false.

## 4. Multi-select

Use multi-select only if the exam has it, or to practice a "which of these always hold" skill. Mix the number of correct answers across questions: some with 1, some 2, 3 or 4. Students notice when every question has 3. Partial credit is `max(0, (right picks − wrong picks) / max(#correct, #picked))`.

## 5. Fill-in

`accept` lists the reference answers. Numbers are compared by value within rounding, so `0.5`, `1/2`, `50%` and `2^-1` all match `"0.5"`. The checker also reads fractions, powers, `sqrt`, `ln`, `log`, `exp`, `pi`, `e`, superscripts, vectors such as `(1, -0.5)`, and "v3 = 5.42", where it takes the part after `=`. For non-numeric answers, list the spellings you accept; matching ignores case, spaces, quotes, brackets and trailing punctuation. `answer` is the display text, which can include working: "1 − (5/6)⁴ ≈ 0.518". Ask for "3 decimals or an expression" so the student knows what form works.

## 6. Short answers, step by step

Mirror the exam's short-answer types. If the official bank's short answer is "compute the gradient of sigmoid + BCE for one example", write 2–4 versions with different numbers and break each into the steps a grader gives points for.

- **A step** has `ask`, `pts`, `sol` (wrap code answers in `<pre class='code'>...</pre>` for syntax highlighting) and one of:
  - `code: true` (+ `lang`, `readonlyPrefix`, `starter`): CodeMirror 6 editor step for C/C++ coding tasks. Put all given structs, macros, enums, and helper declarations in `readonlyPrefix` as pure code; keep `starter` clean with only the bare function signature and empty body (no redundant interface prose, input/output samples, or `// TODO` hint comments). Never HTML-escape `<`, `>`, `&` in `starter` or `readonlyPrefix`.
  - `accept`: a tolerant fill-in. A wrong answer stays editable and the answer is not revealed until the student asks.
  - `opts` + `ans` (+ `ow` explanations for wrong options): a choice, shown shuffled.
  - neither: the student writes on paper, reveals `sol` and marks themselves.
- **Reskin variants thoroughly**: when adding variant coding tasks, change struct names, field names, enum names, function names, and domain framing—not just numbers.
- **Bilingual stems (`stemEn` / `askEn`)**: when an exam may use English prompts, add concise authentic exam-style `stemEn` on each item and `askEn` on each step. The UI exposes both a global `中 / EN` toggle and a per-card toggle.
- **Local `gcc` tests (`c-tests.json`)**:
  - Keep `REPORT_PASS`/`REPORT_FAIL` output blind (`测试点 1..N · 通过/答案错误`), and store short directional hints in `cases` (shown only when the student clicks `小提示`).
  - Test every distinct invalid/edge condition independently (for example, test both `V|W` and `V|W|X` so an invalid-combination bug cannot hide behind another branch).
  - Compile and run every reference `sol` against its harness with `gcc -std=c11 -Wall -Wextra -Werror` before committing.
- **Points should add up** to the exam's points for that question type.
- `note` is a one-line summary shown when all steps are done.
- `opt` marks a derivation the exam does not test. It's shown as optional and left out of the total.

## 7. Calibrating the mock exam

Match the real paper on what you know of it. When the format, time or coverage isn't known, the mock is still useful practice, but say so: write in `mock.note` and the hero which settings are your guesses. Without `mock.sections`, the engine uses its own default layout, which is not any real exam.

Match:

- **Sections:** types, in order, with counts. Set them in `course.json` → `mock.sections`. Example: 20 true/false, 10 multiple choice and 5 fill-in for an exam with those parts. If the exam has long short answers the mock cannot grade, leave them to the short-answer tab and offer a shorter time limit in proportion.
- **Coverage:** each section is drawn in proportion to how many pool questions each lecture has. If the instructor said the weighting differs, set `mock.weights` (`{"L1": 1, "L2": 2, …}`).
- **Time:** `mock.minutes` offers the real limit and a suggested one.
- **Style and difficulty:** scenario groups, option count (four or five), option length, and how much computation a question takes. Use `count_exam.py` when the sample must stay unseen.

New papers prefer questions not drawn before, so the pool should hold at least twice what a paper draws from each type; the build warns when it doesn't.

## 8. Audit checklist

`validate_course.py --strict` checks these automatically, as errors (E) or warnings (W):

- (E) ids unique across all banks, groups exist, answers index real options, fill-ins have `accept` with no empty entries, and `short.json` code `starter` contains no HTML entities (`&lt;`/`&gt;`/`&amp;`);
- (W) no artificial prefixes (`M1`, `L1`, `Part 1`, `00`) in chapter/lecture/group titles;
- (W) every choice option has a `why` that shows some text;
- (W) no two options of a question show the same text;
- (W) the right answer is the single longest option in at most 35% of single-choice questions;
- (W) multi-select questions don't all have the same number of correct answers;
- (W) true/false answers are between 30% and 70% True;
- (W) no mock stem is a practice stem with only numbers or a word or two changed;
- (W) each mock section's pool can fill the paper, ideally twice over.

Check these yourself:

- a distractor is not accidentally also correct (re-solve each question against its `src`);
- no question gives away another's answer in the same paper;
- explanations agree with the notes and the slides;
- numbers work out cleanly by hand.

## 9. Drills from the progress report

When the report shows a weak spot:

- **Find the misconception, not just the topic.** "Picked P(+ | D) for P(D | +) twice" is a misconception; "missed two L2 questions" is a topic.
- **Write 2–4 new questions per misconception.** Use a new scenario and new numbers, and make the tempting wrong answer an option, so a correct answer shows the misconception is gone.
- **Questions they flagged but got right** are worth one new question each; the knowledge is shaky.
- **Short-answer steps** that fail repeatedly need a new step-by-step walkthrough in the chapter Markdown (`<Walkthrough>` or numbered steps) as well as new practice.
- **Add with new ids**, in the same group as the original, so the section box and lecture stats pick them up. Never edit the options of answered questions.
- **Tell the student** which questions are new and why. A line like "3 new questions on reading conditionals backwards, in the L2 box" is enough.
