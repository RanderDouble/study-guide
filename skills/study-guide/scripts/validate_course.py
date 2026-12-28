#!/usr/bin/env python3
"""Fast validator & question-bank auditor for a VitePress study-guide course folder.

    python3 validate_course.py /path/to/courses/<slug>
    python3 validate_course.py /path/to/courses/<slug> --strict

Exit codes: 0 ok, 1 errors, 2 warnings with --strict. Standard library only.
"""
import argparse
import difflib
import html
import json
import re
import sys
from pathlib import Path

TYPES = {"single", "tf", "multi", "fill", "card"}
AI_PREFIX_RE = re.compile(r"^(?:[MLTP]\d+\b|00\s+|Part\s+\d+\b|模块\s*\d+)", re.IGNORECASE)
HTML_ENTITY_IN_CODE_RE = re.compile(r"&(?:lt|gt|amp|quot);")


def text_of(s):
    return html.unescape(re.sub(r"<[^>]+>", "", str(s or ""))).strip()


def stem_tokens(s):
    t = re.sub(r"\d+(?:[.,]\d+)?", "#", text_of(s).lower())
    return re.findall(r"[^\W\d_]+|#|[^\s\w#]", t)


def load_json(path: Path, errs: list, required=False):
    if not path.exists():
        if required:
            errs.append(f"{path.name}: missing required file")
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8-sig"))
        if not isinstance(data, dict):
            errs.append(f"{path.name}: JSON root must be an object")
            return None
        return data
    except Exception as e:
        errs.append(f"{path.name}: invalid JSON ({e})")
        return None


def has_twin_options(q):
    opts = q.get("opts")
    if not isinstance(opts, list):
        return False
    seen = set()
    for o in opts:
        raw = o.get("t") if isinstance(o, dict) else o
        if not isinstance(raw, str):
            continue
        norm = " ".join(html.unescape(raw).split())
        if norm and norm in seen:
            return True
        if norm:
            seen.add(norm)
    return False


def validate_bank(name, bank, errs, warns, ids):
    if not bank:
        return []
    groups = bank.get("groups", [])
    items = bank.get("items", [])
    if not isinstance(groups, list) or not isinstance(items, list):
        errs.append(f"{name}.json: groups and items must be lists")
        return []
    gmap = {}
    for g in groups:
        gid = g.get("id")
        if not gid:
            errs.append(f"{name}.json: group missing id")
            continue
        if gid in gmap:
            errs.append(f"{name}.json: duplicate group id {gid!r}")
        gmap[gid] = g
        for field in ("title", "lec"):
            val = g.get(field)
            if isinstance(val, str) and AI_PREFIX_RE.search(val.strip()):
                warns.append(f"{name}.json group {gid!r} {field}={val!r}: avoid artificial M1/L1/Part prefix")

    good = []
    for q in items:
        qid = q.get("id")
        if not qid:
            errs.append(f"{name}.json: item missing id")
            continue
        if qid in ids:
            errs.append(f"{name}.json item {qid!r}: duplicate id (already in {ids[qid]})")
        ids[qid] = name
        if q.get("g") not in gmap:
            errs.append(f"{name}.json item {qid!r}: unknown group {q.get('g')!r}")
        qtype = q.get("type", "single")
        if qtype not in TYPES:
            errs.append(f"{name}.json item {qid!r}: invalid type {qtype!r}")
            continue
        if not text_of(q.get("stem")):
            errs.append(f"{name}.json item {qid!r}: empty stem")
            continue
        if qtype == "card":
            if not q.get("answer"):
                errs.append(f"{name}.json item {qid!r}: card requires 'answer'")
            else:
                good.append(q)
            continue
        if qtype == "fill":
            acc = q.get("accept")
            if not isinstance(acc, list) or not acc or any(not str(x).strip() for x in acc):
                errs.append(f"{name}.json item {qid!r}: fill requires non-empty 'accept' list")
            else:
                good.append(q)
            continue
        opts = q.get("opts")
        if not isinstance(opts, list) or len(opts) < 2:
            errs.append(f"{name}.json item {qid!r}: choice question needs at least 2 options")
            continue
        n = len(opts)
        ans = q.get("ans")
        if qtype == "multi":
            if not isinstance(ans, list) or not ans or any(type(a) is not int or not 0 <= a < n for a in ans):
                errs.append(f"{name}.json item {qid!r}: multi 'ans' must be list of indexes 0..{n-1}")
                continue
        else:
            if type(ans) is not int or not 0 <= ans < n:
                errs.append(f"{name}.json item {qid!r}: 'ans' must be index 0..{n-1}")
                continue
        good.append(q)

    # 质量审计
    choice = [q for q in good if q.get("type", "single") in ("single", "multi", "tf")]
    no_why = [q["id"] for q in choice if any(not (isinstance(o, dict) and text_of(o.get("why"))) for o in q.get("opts", []))]
    if no_why:
        warns.append(f"{name}.json: {len(no_why)} question(s) missing per-option 'why' ({', '.join(no_why[:5])})")

    twins = [q["id"] for q in choice if has_twin_options(q)]
    if twins:
        warns.append(f"{name}.json: {len(twins)} question(s) have duplicate option text ({', '.join(twins[:5])})")

    singles = [q for q in good if q.get("type", "single") == "single"]
    if len(singles) >= 6:
        longest = 0
        for q in singles:
            lens = [len(text_of(o.get("t") if isinstance(o, dict) else o)) for o in q["opts"]]
            a = q["ans"]
            if lens[a] == max(lens) and lens.count(max(lens)) == 1:
                longest += 1
        if longest / len(singles) > 0.35:
            warns.append(f"{name}.json: correct option is strictly longest in {longest}/{len(singles)} single-choice items")

    tfs = [q for q in good if q.get("type") == "tf"]
    if len(tfs) >= 6:
        true_ratio = sum(1 for q in tfs if q["ans"] == 0) / len(tfs)
        if true_ratio < 0.30 or true_ratio > 0.70:
            warns.append(f"{name}.json: {round(true_ratio * 100)}% of true/false answers are True; keep between 30% and 70%")

    multis = [q for q in good if q.get("type") == "multi"]
    if len(multis) >= 4:
        counts = {len(q["ans"]) for q in multis}
        if len(counts) == 1:
            warns.append(f"{name}.json: all {len(multis)} multi-select items have {next(iter(counts))} correct answers; vary the count")

    return good


def validate_short(short, errs, warns, ids):
    if not short:
        return
    gmap = {g.get("id"): g for g in short.get("groups", []) if g.get("id")}
    for s in short.get("items", []):
        sid = s.get("id")
        if not sid:
            errs.append("short.json: item missing id")
            continue
        if sid in ids:
            errs.append(f"short.json item {sid!r}: duplicate id (already in {ids[sid]})")
        ids[sid] = "short"
        if s.get("k") not in gmap:
            errs.append(f"short.json item {sid!r}: unknown group {s.get('k')!r}")
        steps = s.get("steps") or []
        if not steps:
            errs.append(f"short.json item {sid!r}: missing steps")
        for idx, st in enumerate(steps, 1):
            if not st.get("ask") or not st.get("sol"):
                errs.append(f"short.json item {sid!r} step {idx}: requires 'ask' and 'sol'")
            if st.get("code"):
                starter = st.get("starter")
                if not starter:
                    warns.append(f"short.json item {sid!r} step {idx}: code step should provide 'starter' skeleton")
                elif isinstance(starter, str) and HTML_ENTITY_IN_CODE_RE.search(starter):
                    errs.append(f"short.json item {sid!r} step {idx}: 'starter' contains HTML entity (&lt;/&gt;/&amp;); CodeMirror renders plain text")


def validate_mock_pool(cfg, m_items, warns):
    mock_cfg = (cfg or {}).get("mock") or {}
    sections = mock_cfg.get("sections") or []
    if not sections or not m_items:
        return
    by_cat = {}
    for q in m_items:
        c = q.get("type", "single")
        by_cat[c] = by_cat.get(c, 0) + 1
    for sec in sections:
        cat = sec.get("cat")
        need = int(sec.get("n") or 0)
        if need <= 0 or not cat:
            continue
        have = by_cat.get(cat, 0)
        if have < need:
            warns.append(f"mock.json: section {cat!r} draws {need}, but pool only has {have}")
        elif have < need * 2:
            warns.append(f"mock.json: section {cat!r} draws {need}; recommend pool >= {need * 2} (has {have})")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("course", type=Path, help="course directory under courses/<slug>")
    ap.add_argument("--strict", action="store_true", help="exit 2 when warnings exist")
    args = ap.parse_args()

    course = args.course.resolve()
    if not course.is_dir():
        print(f"error: {course} is not a directory", file=sys.stderr)
        return 1

    errs, warns, ids = [], [], {}
    cfg = load_json(course / "course.json", errs, required=True)
    if cfg:
        for req in ("title", "storageKey"):
            if not cfg.get(req):
                errs.append(f"course.json: missing '{req}'")
        if cfg.get("storageKey") and not re.fullmatch(r"[A-Za-z0-9_.-]+", cfg["storageKey"]):
            errs.append("course.json: storageKey may only use letters, digits, '.', '_' and '-'")
        chapters = cfg.get("chapters")
        if not isinstance(chapters, list) or not chapters:
            errs.append("course.json: 'chapters' must be a non-empty list of {slug, title, sec?}")
        else:
            for ch in chapters:
                slug = ch.get("slug", "")
                title = ch.get("title", "")
                if AI_PREFIX_RE.search(title.strip()):
                    warns.append(f"course.json chapter {title!r}: avoid artificial M1/L1/Part prefix")
                md_path = course / f"{slug}.md"
                if not md_path.is_file():
                    errs.append(f"course.json chapter {slug!r}: missing {md_path.name}")
                else:
                    md_text = md_path.read_text(encoding="utf-8")
                    if ch.get("sec") and f'section="{ch["sec"]}"' not in md_text and f"section='{ch['sec']}'" not in md_text:
                        warns.append(f"{md_path.name}: missing <SectionPractice section=\"{ch['sec']}\" />")
                    for svg_idx, m in enumerate(re.finditer(r"<svg\b.*?</svg>", md_text, re.S), 1):
                        if "\n\n" in m.group(0):
                            errs.append(f"{md_path.name}: inline <svg> #{svg_idx} contains a blank line (breaks Markdown HTML block)")
                    in_fence = False
                    for line_no, line in enumerate(md_text.splitlines(), 1):
                        if line.strip().startswith("```"):
                            in_fence = not in_fence
                            continue
                        if in_fence:
                            continue
                        for m in re.finditer(r"(?<!\\)\$(?!\$)([^$\n]+?)(?<!\\)\$", line):
                            expr = m.group(1)
                            if "`" in expr:
                                errs.append(f"{md_path.name}:{line_no}: inline math contains backtick (${expr}$); use \\texttt{{...}} instead")
                            if re.search(r"(?<!\\)#", expr):
                                errs.append(f"{md_path.name}:{line_no}: inline math contains unescaped '#' (${expr}$); use \\# instead")
                        for m in re.finditer(r"\*\*[^*\n]+?[）)】」》]\*\*(?=[\u4e00-\u9fff])", line):
                            errs.append(f"{md_path.name}:{line_no}: bold closing after CJK punctuation needs a trailing space ({m.group(0)})")
        for lec in cfg.get("lectures") or []:
            if isinstance(lec, str) and AI_PREFIX_RE.search(lec.strip()):
                warns.append(f"course.json lecture {lec!r}: avoid artificial M1/L1/Part prefix")

    if not (course / "index.md").is_file():
        errs.append("missing index.md")
    if not (course / "practice.md").is_file():
        warns.append("missing practice.md (recommended for per-course practice/mistakes/stars view)")

    practice = load_json(course / "practice.json", errs, required=True)
    mock = load_json(course / "mock.json", errs, required=False)
    short = load_json(course / "short.json", errs, required=False)

    p_items = validate_bank("practice", practice, errs, warns, ids)
    m_items = validate_bank("mock", mock, errs, warns, ids)
    validate_short(short, errs, warns, ids)
    validate_mock_pool(cfg, m_items, warns)

    # 检查 mock 是否抄袭 practice
    p_toks = [(q["id"], stem_tokens(q["stem"])) for q in p_items]
    for q in m_items:
        a = stem_tokens(q["stem"])
        for pid, b in p_toks:
            if a == b or (min(len(a), len(b)) >= 6 and difflib.SequenceMatcher(None, a, b).ratio() >= 0.9):
                warns.append(f"mock item {q['id']!r} looks too close to practice item {pid!r}")
                break

    for w in warns:
        print("warning:", w)
    for e in errs:
        print("error:", e)
    if errs:
        print(f"FAILED: {len(errs)} error(s), {len(warns)} warning(s)")
        return 1
    print(f"OK: {course.name} ({len(p_items)} practice, {len(m_items)} mock, {len((short or {}).get('items', []))} short; {len(warns)} warning(s))")
    if args.strict and warns:
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
