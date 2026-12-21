import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VALIDATOR = ROOT / "skills" / "study-guide" / "scripts" / "validate_course.py"


def run_validator(course_dir: Path, strict=True):
    cmd = [sys.executable, str(VALIDATOR), str(course_dir)]
    if strict:
        cmd.append("--strict")
    return subprocess.run(cmd, capture_output=True, text=True)


def make_minimal_course(base: Path):
    base.mkdir(parents=True, exist_ok=True)
    (base / "index.md").write_text("# 课程概览\n", encoding="utf-8")
    (base / "practice.md").write_text("# 刷题\n\n<PracticeCenter />\n", encoding="utf-8")
    (base / "ch1.md").write_text("# 进程调度\n\n<SectionPractice section=\"ch1\" />\n", encoding="utf-8")
    (base / "course.json").write_text(json.dumps({
        "title": "测试课程",
        "storageKey": "test-course-v1",
        "lectures": ["进程调度"],
        "chapters": [{"slug": "ch1", "title": "进程调度", "sec": "ch1"}],
        "mock": {"sections": [{"cat": "single", "n": 1}]}
    }, ensure_ascii=False), encoding="utf-8")
    (base / "practice.json").write_text(json.dumps({
        "groups": [{"id": "g1", "lec": "进程调度", "sec": "ch1", "title": "进程调度练习"}],
        "items": [{
            "g": "g1", "id": "p1", "type": "single", "stem": "测试题干",
            "opts": [{"t": "正确项", "why": "理由 A"}, {"t": "干扰项", "why": "理由 B"}],
            "ans": 0, "why": "解析"
        }]
    }, ensure_ascii=False), encoding="utf-8")


class ValidateCourseTests(unittest.TestCase):
    def test_minimal_valid_course_passes_strict(self):
        with tempfile.TemporaryDirectory() as td:
            cdir = Path(td) / "demo"
            make_minimal_course(cdir)
            r = run_validator(cdir, strict=True)
            self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_starter_html_entity_is_error(self):
        with tempfile.TemporaryDirectory() as td:
            cdir = Path(td) / "demo"
            make_minimal_course(cdir)
            (cdir / "short.json").write_text(json.dumps({
                "groups": [{"id": "s1", "lec": "进程调度", "sec": "ch1", "title": "编程"}],
                "items": [{
                    "k": "s1", "id": "sa1", "stem": "写循环",
                    "steps": [{
                        "ask": "补全循环", "pts": 5, "code": True, "lang": "c",
                        "starter": "for (int i = 0; i &lt; n; ++i) {}", "sol": "<pre>ok</pre>"
                    }]
                }]
            }, ensure_ascii=False), encoding="utf-8")
            r = run_validator(cdir, strict=True)
            self.assertEqual(r.returncode, 1)
            self.assertIn("HTML entity", r.stdout)

    def test_duplicate_options_warns(self):
        with tempfile.TemporaryDirectory() as td:
            cdir = Path(td) / "demo"
            make_minimal_course(cdir)
            (cdir / "practice.json").write_text(json.dumps({
                "groups": [{"id": "g1", "lec": "进程调度", "sec": "ch1", "title": "进程调度练习"}],
                "items": [{
                    "g": "g1", "id": "p1", "type": "single", "stem": "题干",
                    "opts": [{"t": "相同文本", "why": "理由 A"}, {"t": "相同文本", "why": "理由 B"}],
                    "ans": 0, "why": "解析"
                }]
            }, ensure_ascii=False), encoding="utf-8")
            r = run_validator(cdir, strict=True)
            self.assertEqual(r.returncode, 2)
            self.assertIn("duplicate option text", r.stdout)

    def test_mock_pool_too_small_warns(self):
        with tempfile.TemporaryDirectory() as td:
            cdir = Path(td) / "demo"
            make_minimal_course(cdir)
            (cdir / "mock.json").write_text(json.dumps({
                "groups": [{"id": "m1", "lec": "进程调度", "title": "模拟"}],
                "items": [{
                    "g": "m1", "id": "mk1", "type": "single", "stem": "完全不同的模拟题干",
                    "opts": [{"t": "甲", "why": "对"}, {"t": "乙", "why": "错"}],
                    "ans": 0, "why": "解析"
                }]
            }, ensure_ascii=False), encoding="utf-8")
            r = run_validator(cdir, strict=True)
            self.assertEqual(r.returncode, 2)
            self.assertIn("recommend pool >=", r.stdout)

    def test_existing_repo_courses_pass_strict(self):
        courses_root = ROOT / "courses"
        if not courses_root.is_dir():
            self.skipTest("no courses directory")
        for cdir in sorted(courses_root.iterdir()):
            if cdir.is_dir() and (cdir / "course.json").is_file():
                with self.subTest(course=cdir.name):
                    r = run_validator(cdir, strict=True)
                    self.assertEqual(r.returncode, 0, r.stdout + r.stderr)


if __name__ == "__main__":
    unittest.main()
