import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { defineConfig } from "vitepress";
import texmath from "markdown-it-texmath";
import katex from "katex";
import { Transformer as MarkmapTransformer } from "markmap-lib";

const require = createRequire(import.meta.url);
const WEB_DIR = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(WEB_DIR, ".vitepress", "config.mts");
const COURSES_DIR = path.resolve(WEB_DIR, "../courses");

interface ChapterMeta {
  slug: string;
  title: string;
  sec?: string;
}

interface CourseMeta {
  slug: string;
  title: string;
  subject?: string;
  subtitle?: string;
  examDate?: string;
  storageKey?: string;
  chapters?: ChapterMeta[];
  lectures?: string[];
}

function readJsonSafe<T = any>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as T;
  } catch {
    return null;
  }
}

function discoverCourses(): CourseMeta[] {
  if (!fs.existsSync(COURSES_DIR)) return [];
  const list: CourseMeta[] = [];
  for (const entry of fs.readdirSync(COURSES_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const cfgPath = path.join(COURSES_DIR, entry.name, "course.json");
    const cfg = readJsonSafe<CourseMeta>(cfgPath);
    if (!cfg) continue;
    list.push({ ...cfg, slug: entry.name });
  }
  return list.sort((a, b) => a.slug.localeCompare(b.slug));
}

const sidebarLabels: Record<string, { title: string; chapters: Record<string, string> }> = {
  "computer-network": {
    title: "CN",
    chapters: {
      roadmap: "导图", "exam-overview": "考情", intro: "引言", physical: "物理层",
      datalink: "链路层", "mac-lan": "MAC/LAN", network: "网络层", transport: "传输层",
      application: "应用与安全", cheatsheet: "速查", traps: "陷阱",
    },
  },
  maogai: {
    title: "毛概",
    chapters: {
      roadmap: "导图", "exam-status": "考情", "mao-thought": "毛思想",
      "revolution-transform": "新民主/改造", "preliminary-exploration": "初步探索",
      "deng-theory": "邓理论", "jiang-hu": "三代/科发",
      "timeline-cheatsheet": "时间速查", "essay-playbook": "大题骨架",
    },
  },
  "os-lab-exam": {
    title: "OS 机考",
    chapters: {
      "exam-overview": "考情", "c-prep": "位运算", sched: "调度",
      vm: "页表内存", cheatsheet: "考前速记", traps: "边界坑",
    },
  },
  "os-theory": {
    title: "OS 理论",
    chapters: {
      overview: "概述", "process-thread": "进程线程", scheduling: "调度", sync: "同步互斥",
      deadlock: "死锁", memory: "主存", vm: "虚存", filesystem: "文件系统",
      storage: "存储磁盘", cheatsheet: "速记",
    },
  },
  "toc-quiz": {
    title: "ToC",
    chapters: {
      roadmap: "导图", "exam-overview": "考情", foundations: "基础与可数",
      regular: "正则语言", cfl: "CFL/PDA", turing: "图灵机",
      undecidability: "不可判定", cheatsheet: "速查", traps: "陷阱",
    },
  },
};

// 所有专题直接作为统一左侧边栏的可折叠分组，无需单独的总入口页面
function buildUnifiedSidebar(courses: CourseMeta[]) {
  return courses.map((c) => {
    const labels = sidebarLabels[c.slug];
    const base = `/${c.slug}/`;
    const chapterItems = (c.chapters || []).map((ch) => ({
      text: labels?.chapters[ch.slug] ?? ch.title,
      link: ch.slug === "index" ? base : `${base}${ch.slug}`,
    }));
    const items = [{ text: "概览", link: base }, ...chapterItems];
    if (fs.existsSync(path.join(COURSES_DIR, c.slug, "practice.md"))) {
      items.push({ text: "刷题", link: `${base}practice` });
    }
    return {
      text: labels?.title ?? c.title,
      collapsed: courses.length > 1,
      items,
    };
  });
}

function loadTestMeta(dir: string): Record<string, string[]> {
  const raw = readJsonSafe<Record<string, { cases?: string[] }>>(path.join(dir, "c-tests.json"));
  if (!raw) return {};
  const meta: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v && Array.isArray(v.cases)) meta[k] = v.cases;
  }
  return meta;
}

function attachApiMiddleware(middlewares: any) {
  const SAFE_SLUG = /^[A-Za-z0-9_-]+$/;

  middlewares.use((req: any, res: any, next: any) => {
    const rawUrl = (req.url || "").split("?")[0];

    // 访问根路径直接跳转到第一个专题，不展示独立总入口页
    if (req.method === "GET" && (rawUrl === "/" || rawUrl === "/index.html")) {
      const list = discoverCourses();
      if (list.length > 0) {
        res.statusCode = 302;
        res.setHeader("Location", `/${list[0].slug}/`);
        res.end();
        return;
      }
    }

    if (!rawUrl.startsWith("/api/")) return next();

    const sendJson = (status: number, data: unknown) => {
      const body = JSON.stringify(data, null, 2);
      res.statusCode = status;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.end(body);
    };

    const dataMatch = rawUrl.match(/^\/api\/course-data\/([^/]+)$/);
    if (req.method === "GET" && dataMatch) {
      const slug = decodeURIComponent(dataMatch[1]);
      if (!SAFE_SLUG.test(slug)) return sendJson(400, { error: "invalid slug" });
      const dir = path.join(COURSES_DIR, slug);
      const config = readJsonSafe<any>(path.join(dir, "course.json"));
      if (!config) return sendJson(404, { error: "course not found" });
      return sendJson(200, {
        slug,
        config,
        practice: readJsonSafe<any>(path.join(dir, "practice.json")) || { groups: [], items: [] },
        mock: readJsonSafe<any>(path.join(dir, "mock.json")) || { groups: [], items: [] },
        short: readJsonSafe<any>(path.join(dir, "short.json")) || { groups: [], items: [] },
        testMeta: loadTestMeta(dir),
      });
    }

    const runCMatch = rawUrl.match(/^\/api\/run-c\/([^/]+)$/);
    if (req.method === "POST" && runCMatch) {
      const slug = decodeURIComponent(runCMatch[1]);
      if (!SAFE_SLUG.test(slug)) return sendJson(400, { error: "invalid slug" });
      const dir = path.join(COURSES_DIR, slug);
      const tests = readJsonSafe<Record<string, { cases?: string[]; harness?: string }>>(path.join(dir, "c-tests.json"));
      if (!tests) return sendJson(404, { error: "未配置本地 C 测试套件" });

      let raw = "";
      let tooLarge = false;
      req.on("data", (chunk: Buffer) => {
        raw += chunk.toString("utf-8");
        if (raw.length > 64 * 1024) tooLarge = true;
      });
      req.on("end", () => {
        if (tooLarge) return sendJson(413, { error: "代码过长" });
        let payload: any;
        try {
          payload = JSON.parse(raw);
        } catch {
          return sendJson(400, { error: "无效请求体" });
        }
        const key = `${payload?.id || ""}:${payload?.step ?? ""}`;
        const code = typeof payload?.code === "string" ? payload.code : "";
        const spec = tests[key];
        if (!spec || !spec.harness) return sendJson(404, { error: `该步骤暂无测试点（${key}）` });

        const tag = `sg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const srcFile = path.join(os.tmpdir(), `${tag}.c`);
        const binFile = path.join(os.tmpdir(), `${tag}.out`);
        const fullSrc = spec.harness.replace("/*__USER_CODE__*/", code);

        try {
          fs.writeFileSync(srcFile, fullSrc, "utf-8");
          const comp = spawnSync("gcc", ["-std=c11", "-Wall", "-Wextra", srcFile, "-o", binFile], {
            timeout: 5000,
            encoding: "utf-8",
          });
          const compilerOut = String(comp.stderr || comp.stdout || "")
            .replaceAll(srcFile, "solution.c")
            .trim();
          if (comp.status !== 0) {
            return sendJson(200, {
              ok: false,
              phase: "compile",
              compiler: compilerOut || "编译失败",
              results: [],
            });
          }

          const run = spawnSync(binFile, [], {
            timeout: 2000,
            encoding: "utf-8",
            maxBuffer: 256 * 1024,
          });
          if (run.error || run.signal || run.status !== 0) {
            const killed = run.signal === "SIGTERM" || (run.error as any)?.code === "ETIMEDOUT";
            const msg = killed
              ? "运行超时（可能出现死循环或无限递归）"
              : `运行时异常退出（信号 ${run.signal || run.status || "unknown"}，可能空指针、越界或栈溢出）`;
            return sendJson(200, {
              ok: false,
              phase: "runtime",
              error: msg,
              compiler: compilerOut,
              results: [],
            });
          }

          const results: { name: string; pass: boolean; detail: string }[] = [];
          for (const line of String(run.stdout || "").split(/\r?\n/)) {
            if (!line.trim()) continue;
            const parts = line.split("\t");
            if (parts[0] === "PASS" || parts[0] === "FAIL") {
              results.push({
                name: parts[1] || "测试点",
                pass: parts[0] === "PASS",
                detail: parts.slice(2).join(" "),
              });
            }
          }
          const passed = results.filter((r) => r.pass).length;
          return sendJson(200, {
            ok: results.length > 0 && passed === results.length,
            phase: "done",
            passed,
            total: results.length,
            compiler: compilerOut,
            results,
          });
        } finally {
          try { if (fs.existsSync(srcFile)) fs.unlinkSync(srcFile); } catch {}
          try { if (fs.existsSync(binFile)) fs.unlinkSync(binFile); } catch {}
        }
      });
      return;
    }

    const progMatch = rawUrl.match(/^\/api\/progress\/([^/]+)$/);
    if (progMatch) {
      const slug = decodeURIComponent(progMatch[1]);
      if (!SAFE_SLUG.test(slug)) return sendJson(400, { error: "invalid slug" });
      const dir = path.join(COURSES_DIR, slug);
      if (!fs.existsSync(dir)) return sendJson(404, { error: "course not found" });
      const file = path.join(dir, "progress.json");

      if (req.method === "GET") {
        const data = readJsonSafe<any>(file);
        if (!data) return sendJson(200, { exists: false });
        return sendJson(200, { ...data, exists: true });
      }

      if (req.method === "POST") {
        let raw = "";
        req.on("data", (chunk: Buffer) => {
          raw += chunk.toString("utf-8");
        });
        req.on("end", () => {
          try {
            const payload = JSON.parse(raw);
            if (!payload || typeof payload !== "object") {
              return sendJson(400, { error: "payload must be a JSON object" });
            }
            const tmp = file + ".tmp";
            fs.writeFileSync(tmp, JSON.stringify(payload, null, 2) + "\n", "utf-8");
            fs.renameSync(tmp, file);
            return sendJson(200, { ok: true, path: file });
          } catch (err: any) {
            return sendJson(400, { error: String(err?.message || err) });
          }
        });
        return;
      }
    }

    return next();
  });
}

function studySyncPlugin() {
  return {
    name: "study-guide-sync-api",
    configureServer(server: any) {
      attachApiMiddleware(server.middlewares);
      // 监听 courses/ 下 course.json / practice.md 变动，通过更新 config.mts mtime 触发 VitePress 原生配置重载刷新侧栏
      server.watcher.add(COURSES_DIR);
      let ready = false;
      const readyTimer = setTimeout(() => { ready = true; }, 1200);
      let reloadTimer: any = null;
      const onFileEvent = (filePath: string) => {
        if (!ready) return;
        const base = path.basename(filePath);
        if (base === "course.json" || base === "practice.md") {
          clearTimeout(reloadTimer);
          reloadTimer = setTimeout(() => {
            try {
              const now = new Date();
              fs.utimesSync(CONFIG_PATH, now, now);
            } catch {}
          }, 350);
        }
      };
      server.watcher.on("add", onFileEvent);
      server.watcher.on("change", onFileEvent);
      server.watcher.on("unlink", onFileEvent);
      server.httpServer?.once("close", () => {
        clearTimeout(readyTimer);
        clearTimeout(reloadTimer);
      });
    },
    configurePreviewServer(server: any) {
      attachApiMiddleware(server.middlewares);
    },
  };
}

const courses = discoverCourses();
const rawBase = (process.env.VITEPRESS_BASE || "/").trim();
const siteBase = (rawBase.startsWith("/") ? rawBase : "/" + rawBase).replace(/\/+$/, "") + "/";

export default defineConfig({
  base: siteBase,
  srcDir: "../courses",
  srcExclude: ["**/sections/**", "**/review.html", "**/README.md"],
  buildEnd(siteConfig) {
    // 静态构建时将每个课程的题库打包输出到 dist/course-data/<slug>.json，供 GitHub Pages 无后端加载
    const outDir = path.join(siteConfig.outDir, "course-data");
    fs.mkdirSync(outDir, { recursive: true });
    for (const c of discoverCourses()) {
      const dir = path.join(COURSES_DIR, c.slug);
      const bundle = {
        slug: c.slug,
        config: readJsonSafe<any>(path.join(dir, "course.json")) || {},
        practice: readJsonSafe<any>(path.join(dir, "practice.json")) || { groups: [], items: [] },
        mock: readJsonSafe<any>(path.join(dir, "mock.json")) || { groups: [], items: [] },
        short: readJsonSafe<any>(path.join(dir, "short.json")) || { groups: [], items: [] },
        testMeta: loadTestMeta(dir),
      };
      fs.writeFileSync(path.join(outDir, `${c.slug}.json`), JSON.stringify(bundle), "utf-8");
    }
  },
  lang: "zh-CN",
  title: "课程复习站",
  description: "按课件顺序讲解、随堂刷题、错题与星标追踪",
  head: [
    [
      "link",
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%233451b2'/%3E%3Ctext x='16' y='22' text-anchor='middle' font-size='18' fill='white'%3E%E2%9C%8E%3C/text%3E%3C/svg%3E",
      },
    ],
  ],
  cleanUrls: true,
  lastUpdated: false,
  markdown: {
    config(md) {
      md.use(texmath, {
        engine: katex,
        delimiters: "dollars",
        katexOptions: { throwOnError: false, strict: false },
      });
      // 用标准 HTML + v-pre 包裹 KaTeX 输出，避免 Vue 吞掉 <eq>/<eqn> 自定义标签，并支持长公式自动换行
      const renderKatex = (src: string, displayMode: boolean) =>
        katex.renderToString(src, { displayMode, throwOnError: false, strict: false });
      for (const name of ["math_inline", "math_inline_double"]) {
        if (md.renderer.rules[name]) {
          md.renderer.rules[name] = (tokens, idx) =>
            `<span class="sg-math-inline" v-pre>${renderKatex(tokens[idx].content, name === "math_inline_double")}</span>`;
        }
      }
      for (const name of ["math_block", "math_block_eqno"]) {
        if (md.renderer.rules[name]) {
          md.renderer.rules[name] = (tokens, idx) =>
            `<div class="sg-math-block" v-pre>${renderKatex(tokens[idx].content, true)}</div>\n`;
        }
      }
      const origFence = md.renderer.rules.fence!;
      const mmTransformer = new MarkmapTransformer([]);
      mmTransformer.md.use(texmath, {
        engine: katex,
        delimiters: "dollars",
        katexOptions: { throwOnError: false, strict: false },
      });
      for (const name of ["math_inline", "math_inline_double"]) {
        if (mmTransformer.md.renderer.rules[name]) {
          mmTransformer.md.renderer.rules[name] = (tks, i) =>
            `<span class="sg-mm-math">${renderKatex(tks[i].content, name === "math_inline_double")}</span>`;
        }
      }
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx];
        const info = token.info.trim().toLowerCase();
        if (info === "mermaid") {
          const encoded = Buffer.from(token.content, "utf-8").toString("base64");
          return `<MermaidBlock code-b64="${encoded}" />\n`;
        }
        if (info === "markmap") {
          const { root } = mmTransformer.transform(token.content);
          const encoded = Buffer.from(JSON.stringify(root), "utf-8").toString("base64");
          return `<MarkmapBlock root-b64="${encoded}" />\n`;
        }
        return origFence(tokens, idx, options, env, self);
      };
    },
  },
  themeConfig: {
    siteTitle: "课程复习站",
    nav: [],
    sidebar: buildUnifiedSidebar(courses),
    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "搜索知识点", buttonAriaLabel: "搜索知识点" },
          modal: {
            noResultsText: "没有找到相关内容",
            resetButtonTitle: "清除搜索",
            footer: { selectText: "跳转", navigateText: "切换", closeText: "关闭" },
          },
        },
      },
    },
    outline: { label: "本页目录", level: [2, 3] },
    docFooter: { prev: "上一节", next: "下一节" },
    darkModeSwitchLabel: "深浅主题",
    lightModeSwitchTitle: "切换到浅色模式",
    darkModeSwitchTitle: "切换到深色模式",
    sidebarMenuLabel: "课程目录",
    returnToTopLabel: "回到顶部",
  },
  vite: {
    plugins: [studySyncPlugin()],
    resolve: {
      alias: {
        vue: path.dirname(require.resolve("vue/package.json")),
      },
    },
    server: {
      fs: {
        allow: [WEB_DIR, COURSES_DIR],
      },
    },
  },
});
