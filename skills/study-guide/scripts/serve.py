#!/usr/bin/env python3
"""Serve study-guide review pages locally with automatic progress.json sync.

Single-course mode (backward compatible):
    python3 serve.py COURSE_DIR                 # serve COURSE_DIR/review.html on 127.0.0.1:8765

Multi-course Hub mode (default when COURSE_DIR is omitted or --hub is given):
    python3 serve.py                            # serve <repo>/courses/ as a unified multi-subject portal
    python3 serve.py --hub COURSES_ROOT         # serve all course folders under COURSES_ROOT
    python3 serve.py --port 9000 --no-open      # custom starting port without launching browser

Each course keeps its own review.html and progress.json under COURSES_ROOT/<slug>/.
Standard library only.
"""
import argparse
import html
import json
import os
import posixpath
import socket
import sys
import webbrowser
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

DEFAULT_HUB = Path(__file__).resolve().parents[3] / "courses"
ASSETS = Path(__file__).resolve().parent.parent / "assets"
FONTS = (
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600"
    "&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Serif+SC:wght@600;700"
    "&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap"
)


def utf8_stdio():
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="backslashreplace")


def pick_port(host, start_port):
    for port in range(start_port, start_port + 50):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind((host, port))
                return port
            except OSError:
                continue
    raise RuntimeError(f"no free port found in {start_port}..{start_port + 49}")


def read_json_safe(path: Path):
    if not path.is_file():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except (OSError, json.JSONDecodeError):
        return None


def summarize_progress(course_dir: Path):
    progress_file = course_dir / "progress.json"
    prac_bank = read_json_safe(course_dir / "practice.json") or {}
    fallback_total = sum(1 for q in (prac_bank.get("items") or []) if isinstance(q, dict) and q.get("type") != "card")
    data = read_json_safe(progress_file)
    if not data:
        return {"answered": 0, "total": fallback_total, "accuracy": None, "missed": 0, "starred": 0, "codeSubmitted": 0, "updatedAt": ""}
    rep = data.get("report") if isinstance(data.get("report"), dict) else {}
    prac = rep.get("practice") if isinstance(rep.get("practice"), dict) else {}
    by_lec = prac.get("byLecture") if isinstance(prac.get("byLecture"), dict) else {}
    answered = sum(v.get("answered", 0) for v in by_lec.values() if isinstance(v, dict))
    total = sum(v.get("total", 0) for v in by_lec.values() if isinstance(v, dict)) or fallback_total
    first_score = sum(v.get("firstScore", 0) for v in by_lec.values() if isinstance(v, dict))
    acc = round(first_score / answered * 100) if answered > 0 else None
    missed = len(prac.get("missed") or [])
    starred_obj = rep.get("starred") if isinstance(rep.get("starred"), dict) else {}
    starred = len(starred_obj.get("questions") or []) + len(starred_obj.get("topics") or [])
    code_subs = len(rep.get("codeSubmissions") or [])
    return {
        "answered": answered,
        "total": total,
        "accuracy": acc,
        "missed": missed,
        "starred": starred,
        "codeSubmitted": code_subs,
        "updatedAt": rep.get("at") or "",
    }


def scan_courses(hub_dir: Path, html_name: str):
    courses = []
    if not hub_dir.is_dir():
        return courses
    for entry in sorted(hub_dir.iterdir(), key=lambda p: p.name):
        if not entry.is_dir() or entry.name.startswith("."):
            continue
        cfg = read_json_safe(entry / "course.json")
        if not cfg:
            continue
        html_path = entry / html_name
        courses.append({
            "slug": entry.name,
            "title": cfg.get("title") or entry.name,
            "subject": cfg.get("subject") or "未分组",
            "subtitle": cfg.get("subtitle") or "",
            "examDate": cfg.get("examDate") or "",
            "order": cfg.get("hubOrder", 999),
            "built": html_path.is_file(),
            "url": f"/c/{entry.name}/",
            "dir": str(entry),
            "progress": summarize_progress(entry),
        })
    courses.sort(key=lambda c: (c["subject"], c["order"], c["title"]))
    return courses


def render_hub_html(hub_dir: Path, courses):
    groups = {}
    for c in courses:
        groups.setdefault(c["subject"], []).append(c)

    total_q = sum(c["progress"]["total"] for c in courses)
    total_done = sum(c["progress"]["answered"] for c in courses)
    total_star = sum(c["progress"]["starred"] for c in courses)
    total_code = sum(c["progress"]["codeSubmitted"] for c in courses)

    sections_html = []
    for idx, (subj, items) in enumerate(groups.items(), 1):
        cards = []
        for c in items:
            p = c["progress"]
            acc_str = f"{p['accuracy']}%" if p["accuracy"] is not None else "—"
            meta_parts = [x for x in (c["examDate"], c["subtitle"]) if x]
            meta_html = f'<p class="hub-desc">{html.escape(" · ".join(meta_parts))}</p>' if meta_parts else ""
            stats_html = (
                f'<div class="hub-stats">'
                f'<span>练习 <b>{p["answered"]}</b> / {p["total"]}</span>'
                f'<span>首答率 <b>{acc_str}</b></span>'
                f'<span>错题 <b>{p["missed"]}</b></span>'
                f'<span>星标 <b>{p["starred"]}</b></span>'
                + (f'<span>代码 <b>{p["codeSubmitted"]}</b></span>' if p["codeSubmitted"] else "")
                + '</div>'
            )
            if c["built"]:
                cards.append(
                    f'<a class="hub-card" href="{html.escape(c["url"])}">'
                    f'<div class="hub-card-head"><span class="pri p3">{html.escape(c["slug"])}</span><span class="hub-go">进入复习 →</span></div>'
                    f'<h3>{html.escape(c["title"])}</h3>{meta_html}{stats_html}</a>'
                )
            else:
                cards.append(
                    f'<div class="hub-card disabled">'
                    f'<div class="hub-card-head"><span class="pri p1">{html.escape(c["slug"])}</span><span class="hub-warn">未构建 review.html</span></div>'
                    f'<h3>{html.escape(c["title"])}</h3>{meta_html}</div>'
                )
        sections_html.append(
            f'<section class="part" id="subj-{idx}">'
            f'<p class="part-no">科目 {idx} · {len(items)} 个专题</p>'
            f'<h2>{html.escape(subj)}</h2>'
            f'<div class="hub-grid">{"".join(cards)}</div>'
            f'</section>'
        )

    body_content = "".join(sections_html) if sections_html else (
        '<section class="part"><div class="plain"><b>暂无专题</b>在 <code>courses/&lt;专题名&gt;/</code> 下运行 <code>build.py</code> 后，此处会自动显示对应入口卡片。</div></section>'
    )
    base_css = (ASSETS / "page.css").read_text(encoding="utf-8") if (ASSETS / "page.css").is_file() else ""
    hub_extra_css = """
.hub-wrap{max-width:920px;margin:0 auto;padding:28px 20px 72px}
.hub-wrap .hero{padding-bottom:22px;margin-bottom:8px}
.hub-wrap .hero + .part{border-top:0;margin-top:16px;padding-top:10px}
.hub-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;margin-top:14px}
.hub-card{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:var(--ink);background:var(--surface);border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:10px;padding:16px 18px;transition:border-color .15s,background .15s,transform .12s}
.hub-card:hover{background:#FFFFFF;border-color:var(--accent);transform:translateY(-1px)}
.hub-card.disabled{opacity:.65;border-left-color:var(--line);cursor:default}
.hub-card-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
.hub-card h3{font-family:var(--f-display);font-size:19px;font-weight:700;line-height:1.35;margin:0;color:var(--ink)}
.hub-desc{font-size:14px;line-height:1.55;color:var(--muted);margin:0}
.hub-go{font-size:13px;font-weight:600;color:var(--accent)}
.hub-warn{font-size:13px;font-weight:600;color:var(--warn)}
.hub-stats{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:auto;padding-top:10px;border-top:1px dashed var(--line);font-family:var(--f-mono);font-size:12.5px;color:var(--muted)}
.hub-stats b{color:var(--ink);font-weight:600}
"""
    return f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Study Guide · 科目与专题总入口</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{FONTS}">
<style>
{base_css}
{hub_extra_css}
</style>
</head>
<body>
<div class="hub-wrap">
  <header class="hero" id="hub-top">
    <p class="eyebrow">STUDY GUIDE HUB · 本地与部署统一入口</p>
    <h1>科目与专题复习总入口</h1>
    <p>所有课程与考前专题统一存放在仓库的 <code>courses/</code> 目录下，共用同一套书册样式与本地同步服务；作答、星标与 C 代码提交实时写入各自目录的 <code>progress.json</code>。</p>
    <dl class="facts">
      <div><dt>已收录专题</dt><dd>{len(courses)} 个（覆盖 {len(groups)} 个科目）</dd></div>
      <div><dt>练习与代码</dt><dd>已答 {total_done} / {total_q} 题 · 代码 {total_code} 题</dd></div>
      <div><dt>星标收藏</dt><dd>共 {total_star} 项 · 自动同步中</dd></div>
      <div><dt>数据目录</dt><dd><code>courses/</code>（随仓库部署）</dd></div>
    </dl>
  </header>
  {body_content}
</div>
</body>
</html>"""


def _handle_progress_get(handler, progress_file: Path, extra=None):
    if not progress_file.exists():
        payload = {"exists": False}
        if extra:
            payload.update(extra)
        handler._send_json(payload)
        return
    try:
        data = json.loads(progress_file.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            data = {}
        data["exists"] = True
        if extra:
            data.update(extra)
        handler._send_json(data)
    except (OSError, json.JSONDecodeError) as e:
        handler._send_json({"error": str(e)}, status=HTTPStatus.INTERNAL_SERVER_ERROR)


def _handle_progress_post(handler, progress_file: Path):
    try:
        length = int(handler.headers.get("Content-Length", "0"))
    except ValueError:
        handler._send_json({"error": "invalid Content-Length"}, status=HTTPStatus.BAD_REQUEST)
        return
    if length <= 0 or length > 20 * 1024 * 1024:
        handler._send_json({"error": "invalid payload size"}, status=HTTPStatus.BAD_REQUEST)
        return
    raw = handler.rfile.read(length)
    try:
        payload = json.loads(raw.decode("utf-8"))
        if not isinstance(payload, dict):
            raise ValueError("JSON root must be an object")
    except (UnicodeDecodeError, json.JSONDecodeError, ValueError) as e:
        handler._send_json({"error": f"invalid JSON: {e}"}, status=HTTPStatus.BAD_REQUEST)
        return
    try:
        tmp = progress_file.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        os.replace(tmp, progress_file)
        handler._send_json({"ok": True, "path": str(progress_file)})
    except OSError as e:
        handler._send_json({"error": str(e)}, status=HTTPStatus.INTERNAL_SERVER_ERROR)


def make_single_handler(course_dir: Path, html_name: str, progress_file: Path):
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(course_dir), **kwargs)

        def log_message(self, fmt, *args):
            if args and str(args[1]).startswith(("4", "5")):
                super().log_message(fmt, *args)

        def _send_json(self, payload, status=HTTPStatus.OK):
            body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            path = urlparse(self.path).path
            if path == "/api/progress":
                _handle_progress_get(self, progress_file)
                return
            if path in ("/", ""):
                self.path = "/" + html_name
            return super().do_GET()

        def do_POST(self):
            path = urlparse(self.path).path
            if path != "/api/progress":
                self._send_json({"error": "not found"}, status=HTTPStatus.NOT_FOUND)
                return
            _handle_progress_post(self, progress_file)

    return Handler


def make_hub_handler(hub_dir: Path, html_name: str):
    class HubHandler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(hub_dir), **kwargs)

        def log_message(self, fmt, *args):
            if args and str(args[1]).startswith(("4", "5")):
                super().log_message(fmt, *args)

        def _send_json(self, payload, status=HTTPStatus.OK):
            body = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _send_html(self, text: str):
            body = text.encode("utf-8")
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def _resolve_course(self, slug: str):
            if not slug or "/" in slug or "\\" in slug or slug in (".", ".."):
                return None
            target = (hub_dir / slug).resolve()
            try:
                target.relative_to(hub_dir.resolve())
            except ValueError:
                return None
            return target if target.is_dir() else None

        def do_GET(self):
            path = unquote(urlparse(self.path).path)
            if path in ("/", ""):
                courses = scan_courses(hub_dir, html_name)
                self._send_html(render_hub_html(hub_dir, courses))
                return
            if path == "/api/courses":
                self._send_json({"hubDir": str(hub_dir), "courses": scan_courses(hub_dir, html_name)})
                return
            if path.startswith("/c/"):
                rest = path[3:]
                if "/" not in rest:
                    # 补尾斜杠，确保页面内相对路径 api/progress 正确解析到 /c/<slug>/api/progress
                    self.send_response(HTTPStatus.MOVED_PERMANENTLY)
                    self.send_header("Location", path + "/")
                    self.end_headers()
                    return
                slug, sub = rest.split("/", 1)
                cdir = self._resolve_course(slug)
                if not cdir:
                    self.send_error(HTTPStatus.NOT_FOUND, "Course not found")
                    return
                if sub == "api/progress":
                    _handle_progress_get(self, cdir / "progress.json", extra={"hub": True, "hubUrl": "/"})
                    return
                rel = html_name if sub in ("", "/") else posixpath.normpath("/" + sub).lstrip("/")
                self.path = f"/{slug}/{rel}"
                return super().do_GET()
            self.send_error(HTTPStatus.NOT_FOUND, "Not found")

        def do_POST(self):
            path = unquote(urlparse(self.path).path)
            if path.startswith("/c/") and path.endswith("/api/progress"):
                slug = path[3:-len("/api/progress")]
                cdir = self._resolve_course(slug)
                if cdir:
                    _handle_progress_post(self, cdir / "progress.json")
                    return
            self._send_json({"error": "not found"}, status=HTTPStatus.NOT_FOUND)

    return HubHandler


def main():
    utf8_stdio()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("course", nargs="?", type=Path, help="course folder (omit or use --hub for multi-course hub)")
    ap.add_argument("--hub", nargs="?", const=str(DEFAULT_HUB), default=None, type=Path,
                    help=f"multi-course hub root directory (default: {DEFAULT_HUB})")
    ap.add_argument("--host", default="127.0.0.1", help="bind host (default: 127.0.0.1)")
    ap.add_argument("--port", type=int, default=8765, help="starting port (default: 8765)")
    ap.add_argument("--file", default="review.html", help="HTML file name inside course folder (default: review.html)")
    ap.add_argument("--no-open", action="store_true", help="do not open the browser automatically")
    args = ap.parse_args()

    use_hub = args.hub is not None or args.course is None
    port = pick_port(args.host, args.port)
    url = f"http://{args.host}:{port}/"

    if use_hub:
        hub_dir = (args.hub if args.hub is not None else DEFAULT_HUB).resolve()
        hub_dir.mkdir(parents=True, exist_ok=True)
        courses = scan_courses(hub_dir, args.file)
        server = ThreadingHTTPServer((args.host, port), make_hub_handler(hub_dir, args.file))
        print(f"Serving Study Guide Hub: {hub_dir} ({len(courses)} courses)")
        print(f"URL: {url}")
    else:
        course_dir = args.course.resolve()
        html_path = course_dir / args.file
        if not html_path.is_file():
            print(f"error: {html_path} not found. Run build.py {course_dir} first.", file=sys.stderr)
            return 1
        progress_file = course_dir / "progress.json"
        server = ThreadingHTTPServer((args.host, port), make_single_handler(course_dir, args.file, progress_file))
        print(f"Serving {html_path}")
        print(f"URL:      {url}")
        print(f"Progress: {progress_file} (auto-synced on every answer / star)")

    print("Press Ctrl+C to stop.", flush=True)

    if not args.no_open:
        try:
            webbrowser.open(url)
        except Exception:
            pass

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
