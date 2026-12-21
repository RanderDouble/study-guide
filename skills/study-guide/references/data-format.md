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

```json
{
  "groups": [{ "id": "sg-sched", "lec": "进程调度", "sec": "sched", "kind": "调度编程", "title": "Lab 2 调度与 Round Robin" }],
  "items": [
    {
      "k": "sg-sched",
      "id": "sa-m1-lab2",
      "stem": "题干描述",
      "note": "要点小结",
      "steps": [
        {
          "ask": "补全 do_timer() ...",
          "pts": 4,
          "code": true,
          "lang": "c",
          "starter": "void do_timer(void) {\n    // TODO\n}\n",
          "sol": "<pre>参考实现</pre>"
        }
      ]
    }
  ]
}
```

Steps can be coding steps (`"code": true`), fill-in steps (`"accept": [...]`), choice steps (`"opts"` + `"ans"` + optional `"ow"`), or self-check steps (only `ask` + `sol`).

## progress.json (auto-synced by VitePress middleware)

Stored automatically at `courses/<course-slug>/progress.json`:
- `report.practice.byLecture`: per-chapter answered count and first-try score.
- `report.practice.missed`: missed practice questions with `firstAnswer`, `correct`, `redoneRight`.
- `report.codeSubmissions`: saved code from every `"code": true` step (`id`, `step`, `lang`, `ask`, `code`, `savedAt`, `selfMarked`).
- `report.starred.questions`: all starred practice / short / mock questions.
- `report.starred.topics`: all starred Markdown `##` headings (`id`, `path`, `lec`, `title`, `lead`).
- `report.mock`: mock exam history and last paper mistakes.
- `state`: raw browser state mirrored for seamless reload across sessions.
