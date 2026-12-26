# Data format (VitePress edition)

All data files live under `courses/<course-slug>/` as UTF-8 JSON.

## course.json

```json
{
  "title": "操作系统上机考冲刺",
  "subject": "操作系统",
  "subtitle": "PTA 纯 C 编程：进程调度、Sv39 三级页表、同步与互斥",
  "examDate": "2026-12-26 10:00–12:00",
  "storageKey": "zju-os-2026-lab-exam",
  "lectures": ["进程调度", "Sv39 页表与虚拟内存", "同步与互斥"],
  "chapters": [
    { "slug": "c-prep", "title": "C 位运算速查" },
    { "slug": "sched", "title": "进程调度", "sec": "sched" }
  ],
  "tfLabels": ["正确 (True)", "错误 (False)"],
  "mock": {
    "sections": [{ "cat": "tf", "n": 4 }, { "cat": "single", "n": 6 }, { "cat": "fill", "n": 3 }],
    "defaultMinutes": 25
  }
}
```

- `storageKey`: unique per course; never change after the student starts.
- `chapters`: defines sidebar order and links (`/<course-slug>/<slug>`). Use real chapter titles without `M1`/`L1` codes.

## practice.json and mock.json

```json
{
  "groups": [{ "id": "p-sched", "lec": "进程调度", "sec": "sched", "title": "进程调度随堂练习", "desc": "..." }],
  "items": [
    {
      "g": "p-sched",
      "id": "p1-1",
      "type": "single",
      "src": "课堂练习",
      "stem": "题干（支持行内 HTML 如 <code>...</code>）",
      "opts": [{ "t": "选项文本", "why": "解释" }],
      "ans": 0,
      "why": "总体解析"
    }
  ]
}
```

Supported `type` values: `single` (default), `tf`, `multi` (`ans` is array of indexes), `fill` (`accept` array + `answer` display text), `card` (`answer` display text).

## short.json (step-by-step & CodeMirror 6 coding problems)

Order `groups` from baseline to extended within each topic (e.g. `原题` → `变种` → `其他`).

```json
{
  "groups": [
    { "id": "sg-lab2-base", "lec": "进程调度", "sec": "sched", "kind": "Lab 2 原题", "title": "Lab 2 原题" },
    { "id": "sg-lab2-var", "lec": "进程调度", "sec": "sched", "kind": "Lab 2 变种", "title": "Lab 2 变种" }
  ],
  "items": [
    {
      "k": "sg-lab2-base",
      "id": "sa-m1-lab2",
      "stem": "中文题干描述",
      "stemEn": "Optional concise English exam stem",
      "note": "要点小结",
      "steps": [
        {
          "ask": "补全 do_timer() ...",
          "askEn": "Implement <code>do_timer()</code>.",
          "pts": 4,
          "code": true,
          "lang": "c",
          "readonlyPrefix": "struct task_struct { uint64_t counter; };\nextern struct task_struct *idle, *current;\nvoid schedule(void);",
          "starter": "void do_timer(void) {\n    \n}\n",
          "sol": "<pre class='code'>void do_timer(void) {\n    ...\n}</pre>"
        }
      ]
    }
  ]
}
```

- `readonlyPrefix`: uneditable C/C++ declarations shown directly above the editor; never HTML-escape `<`, `>`, `&`.
- `stemEn` / `askEn`: optional English versions powering the global and per-card `中 / EN` toggle.
- `sol`: wrap code solutions in `<pre class='code'>...</pre>` (HTML-escaped) so `ReadonlyCode` renders syntax highlighting.
- Steps can be coding steps (`"code": true`), fill-in steps (`"accept": [...]`), choice steps (`"opts"` + `"ans"` + optional `"ow"`), or self-check steps (only `ask` + `sol`).

## c-tests.json (optional local `gcc` test suites)

Keyed by `"<item-id>:<step-index>"` (0-based):

```json
{
  "sa-m1-lab2:0": {
    "cases": [
      "常规未归零：只减 1 不调度",
      "初始为 0：直接调度防止无符号下溢"
    ],
    "harness": "#include <stdio.h>\n...\n/*__USER_CODE__*/\nint main(void) { ... }\n"
  }
}
```

- `cases`: short directional hints revealed only when the student clicks `小提示`; omit concrete expected numbers.
- `harness`: full C11 driver containing the `/*__USER_CODE__*/` placeholder, printing `PASS\t测试点 N` / `FAIL\t测试点 N` per case.

## progress.json (auto-synced by VitePress middleware)

Stored automatically at `courses/<course-slug>/progress.json`:
- `report.practice.byLecture`: per-chapter answered count and first-try score.
- `report.practice.missed`: missed practice questions with `firstAnswer`, `correct`, `redoneRight`.
- `report.codeSubmissions`: saved code from every `"code": true` step (`id`, `step`, `lang`, `ask`, `code`, `savedAt`, `selfMarked`).
- `report.starred.questions`: all starred practice / short / mock questions.
- `report.starred.topics`: all starred Markdown `##` headings (`id`, `path`, `lec`, `title`, `lead`).
- `report.mock`: mock exam history and last paper mistakes.
- `state`: raw browser state mirrored for seamless reload across sessions.
