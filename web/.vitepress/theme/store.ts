import { reactive } from "vue";

export interface OptionItem {
  t: string;
  why?: string;
}

export interface QuestionItem {
  id: string;
  g: string;
  type?: "single" | "tf" | "multi" | "fill" | "card";
  lec?: string;
  sec?: string;
  src?: string;
  stem: string;
  opts?: (OptionItem | string)[];
  ans?: number | number[];
  accept?: (string | number)[];
  answer?: string;
  why?: string;
  fixed?: boolean;
  show?: string;
}

export interface QuestionGroup {
  id: string;
  lec?: string;
  sec?: string;
  title?: string;
  desc?: string;
}

export interface ShortStep {
  ask: string;
  askEn?: string;
  pts?: number;
  sol: string;
  accept?: (string | number)[];
  opts?: string[];
  ans?: number;
  ow?: Record<string, string>;
  code?: boolean;
  lang?: string;
  rows?: number;
  readonlyPrefix?: string;
  starter?: string;
}

export interface ShortItem {
  id: string;
  k: string;
  lec?: string;
  sec?: string;
  kind?: string;
  stem: string;
  stemEn?: string;
  note?: string;
  opt?: string;
  steps: ShortStep[];
}

export interface ShortGroup {
  id: string;
  g?: string;
  lec?: string;
  sec?: string;
  kind?: string;
  title?: string;
  desc?: string;
}

export interface TopicStar {
  id: string;
  path: string;
  lec: string;
  title: string;
  lead: string;
}

export interface CourseBundle {
  slug: string;
  loaded: boolean;
  loading: boolean;
  error: string;
  syncStatus: "idle" | "on" | "saving" | "err";
  config: any;
  practice: { groups: QuestionGroup[]; items: QuestionItem[] };
  mock: { groups: QuestionGroup[]; items: QuestionItem[] };
  short: { groups: ShortGroup[]; items: ShortItem[] };
  testMeta: Record<string, string[]>;
  state: {
    practice: {
      v: number;
      scope: string;
      ans: Record<string, any>;
      sa: Record<string, Record<number, any>>;
      redo: Record<string, any>;
      stars: Record<string, number>;
      topicStars: Record<string, TopicStar>;
      updatedAt: string;
    };
    mock: {
      v: number;
      paper: string[];
      draft: Record<string, any>;
      flags: Record<string, number>;
      seen: Record<string, number>;
      pcount: number;
      submitted: boolean;
      result: any;
      history: any[];
      book?: { v: number; papers: number; items: Record<string, any[]> };
      timer: { limit: number; startedAt: string };
      updatedAt: string;
    };
  };
}

export const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

const bundles = reactive<Record<string, CourseBundle>>({});
const syncTimers: Record<string, any> = {};
const orderCache: Record<string, number[]> = {};

function seeded(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let x = h;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWith<T>(rnd: () => number, arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function displayOrder(key: string, q: QuestionItem): number[] {
  const cacheKey = `${key}:${q.id}`;
  if (orderCache[cacheKey]) return orderCache[cacheKey];
  const opts = q.opts || [];
  const n = opts.length;
  let order: number[];
  if (q.type === "tf" || q.fixed || n < 3) {
    order = Array.from({ length: n }, (_, i) => i);
  } else {
    order = shuffleWith(
      seeded(cacheKey),
      Array.from({ length: n }, (_, i) => i)
    );
    if (q.type === "single" && q.show && typeof q.ans === "number") {
      const at = LETTERS.indexOf(String(q.show).toUpperCase());
      if (at >= 0 && at < n) {
        order = order.filter((i) => i !== q.ans);
        order.splice(at, 0, q.ans);
      }
    }
  }
  orderCache[cacheKey] = order;
  return order;
}

export function letterOf(key: string, q: QuestionItem, origIdx: number): string {
  return LETTERS[displayOrder(key, q).indexOf(origIdx)] || "?";
}

export function plainText(html: unknown): string {
  const s = String(html ?? "")
    .replace(/<sup>(.*?)<\/sup>/gi, "^$1")
    .replace(/<sub>(.*?)<\/sub>/gi, "_$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ");
  return s.replace(/\s+/g, " ").trim();
}

export function normStr(s: unknown): string {
  return String(s ?? "")
    .toLowerCase()
    .replace(/[−–—]/g, "-")
    .replace(/[，、]/g, ",")
    .replace(/[×]/g, "x")
    .replace(/[`'"“”‘’()[\]（）_]/g, "")
    .replace(/\s+/g, "")
    .replace(/[。.;；,，]+$/, "");
}

const SUPD: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4",
  "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-",
};

function evalExpr(src: string): number | null {
  const s = String(src)
    .toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^(" + m.split("").map((c) => SUPD[c]).join("") + ")")
    .replace(/[−–—]/g, "-")
    .replace(/\*\*/g, "^")
    .replace(/[×·*]/g, "*")
    .replace(/÷/g, "/")
    .replace(/√/g, "sqrt")
    .replace(/[（［【{]/g, "(")
    .replace(/[）］】}]/g, ")")
    .replace(/\s+/g, "");
  let i = 0;
  const fail = () => { throw new Error("parse"); };
  const expr = (): number => {
    let v = term();
    while (s[i] === "+" || s[i] === "-") {
      const o = s[i++];
      const x = term();
      v = o === "+" ? v + x : v - x;
    }
    return v;
  };
  const term = (): number => {
    let v = unary();
    for (;;) {
      if (s[i] === "*" || s[i] === "/") {
        const o = s[i++];
        const x = unary();
        v = o === "*" ? v * x : v / x;
      } else if (s[i] === "(" || /[a-z\d.]/.test(s[i] || "")) {
        v *= unary();
      } else return v;
    }
  };
  const unary = (): number => {
    if (s[i] === "-") { i++; return -unary(); }
    if (s[i] === "+") { i++; return unary(); }
    return power();
  };
  const power = (): number => {
    const b = atom();
    if (s[i] === "^") { i++; return Math.pow(b, unary()); }
    return b;
  };
  const pc = (v: number): number => {
    if (s[i] === "%") { i++; return v / 100; }
    return v;
  };
  const atom = (): number => {
    if (s[i] === "(" || s[i] === "[") {
      i++;
      const v = expr();
      if (s[i] === ")" || s[i] === "]") i++;
      else fail();
      return pc(v);
    }
    const hex = s.slice(i).match(/^0x[0-9a-f]+/);
    if (hex) { i += hex[0].length; return parseInt(hex[0], 16); }
    const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/);
    if (m) {
      i += m[0].length;
      if (s[i] === ".") fail();
      return pc(parseFloat(m[0]));
    }
    const fn = s.slice(i).match(/^(sqrt|ln|log|exp|pi|e)/);
    if (!fn) fail();
    i += fn![0].length;
    if (fn![1] === "pi") return Math.PI;
    if (fn![1] === "e") return Math.E;
    const a = power();
    return fn![1] === "sqrt" ? Math.sqrt(a) : fn![1] === "exp" ? Math.exp(a) : Math.log(a);
  };
  try {
    const v = expr();
    return i === s.length && isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

function numsOf(v: unknown, want: number): number[] | null {
  let s = String(v ?? "").replace(/[`'"“”‘’]/g, "").trim().split(/[=≈]/).pop()!.replace(/^[~～]/, "").trim();
  if (!s) return null;
  if (!(want > 1) && /^[-+−]?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, "");
  const inner = s.replace(/^[([（［【{]/, "").replace(/[)\]）］】}]$/, "");
  const parts = inner.split(/[,，、;；]/);
  if (parts.length === 1) {
    const one = evalExpr(s);
    return one == null ? null : [one];
  }
  const vals = parts.map(evalExpr);
  return vals.some((x) => x == null) ? null : (vals as number[]);
}

function approx(v: number, a: number): boolean {
  const d = Math.abs(v - a);
  const m = Math.abs(a);
  if (a === 0) return Math.abs(v) <= 0.0005;
  if (m >= 0.1) return d <= 0.011 + 0.005 * m;
  if (m >= 0.01) return d <= Math.max(0.0006, 0.03 * m);
  return d <= 0.1 * m;
}

export function fillCheck(accept: (string | number)[] | undefined, val: string): boolean | null {
  const n = normStr(val);
  if (!n) return null;
  const acc = accept || [];
  if (acc.some((a) => normStr(a) === n)) return true;
  const refs = acc.map((a) => numsOf(a, 1)).filter(Boolean) as number[][];
  if (!refs.length) return false;
  let readable = false;
  const matched = refs.some((ref) => {
    const got = numsOf(val, ref.length);
    if (!got) return false;
    readable = true;
    return got.length === ref.length && got.every((x, j) => approx(x, ref[j]));
  });
  return matched ? true : readable ? false : null;
}

export function scoreOf(q: QuestionItem, sel: any): number {
  if (sel == null) return 0;
  if (q.type === "single" || q.type === "tf") return sel === q.ans ? 1 : 0;
  if (q.type === "fill") return fillCheck(q.accept, String(sel)) === true ? 1 : 0;
  if (q.type === "multi" && Array.isArray(q.ans) && Array.isArray(sel)) {
    if (!sel.length) return 0;
    const K = q.ans.length;
    let c = 0, w = 0;
    sel.forEach((i) => { if ((q.ans as number[]).includes(i)) c++; else w++; });
    return Math.max(0, (c - w) / Math.max(K, sel.length));
  }
  return 0;
}

export function firstScore(q: QuestionItem, rec: any): number | null {
  if (!rec || rec.first == null) return null;
  return scoreOf(q, rec.first);
}

export function pickText(key: string, q: QuestionItem, v: any): string {
  if (v == null || v === "") return "未作答";
  if (q.type === "fill") return `「${v}」`;
  if (Array.isArray(v)) {
    return v.length ? v.map((i) => letterOf(key, q, i)).sort().join("、") : "未选";
  }
  const opt = q.opts?.[v];
  const txt = typeof opt === "string" ? opt : opt?.t || "";
  return `${letterOf(key, q, v)} (${plainText(txt).slice(0, 42)})`;
}

export function stepOk(step: ShortStep, rec: any): boolean | null {
  if (!rec) return null;
  if (step.code) return rec.ok == null ? null : !!rec.ok;
  if (!rec.shown) return null;
  if (rec.fix) return true;
  if (step.accept && rec.v != null && !rec.self) return fillCheck(step.accept, String(rec.v)) === true;
  return rec.ok == null ? null : !!rec.ok;
}

function blankPractice() {
  return { v: 1, scope: "all", ans: {}, sa: {}, redo: {}, stars: {}, topicStars: {}, updatedAt: "" };
}

export function mockTimeLeft(bundle: CourseBundle): number {
  const { timer, submitted } = bundle.state.mock;
  const deadline = Date.parse(timer.startedAt) + timer.limit * 60000;
  return submitted || !Number.isFinite(deadline) ? 0 : Math.max(0, deadline - Date.now());
}

function blankMock(defMin = 25) {
  return {
    v: 1, paper: [], draft: {}, flags: {}, seen: {}, pcount: 0,
    submitted: false, result: null, history: [],
    timer: { limit: defMin, startedAt: "" }, updatedAt: "",
  };
}

function prepItems(bank: any, tfLabels: string[]) {
  const groups: QuestionGroup[] = bank?.groups || [];
  const gmap: Record<string, QuestionGroup> = {};
  groups.forEach((g) => { gmap[g.id] = g; });
  const items: QuestionItem[] = (bank?.items || []).map((raw: any) => {
    const q = { ...raw };
    const g = gmap[q.g] || {};
    if (!q.type) q.type = "single";
    if (q.type === "tf" && !q.opts) q.opts = [{}, {}];
    if (q.opts) {
      q.opts = q.opts.map((x: any, idx: number) => {
        const o = typeof x === "string" ? { t: x } : { ...x };
        if (q.type === "tf" && o.t == null) o.t = tfLabels[idx] || (idx === 0 ? "正确" : "错误");
        return o;
      });
    }
    q.lec = q.lec || g.lec || "";
    q.sec = q.sec || g.sec || "";
    return q;
  });
  return { groups, items };
}

function prepShort(short: any, pGroups: QuestionGroup[]) {
  const groups: ShortGroup[] = short?.groups || [];
  const gmap: Record<string, ShortGroup> = {};
  groups.forEach((g) => { gmap[g.id] = g; });
  const pgmap: Record<string, QuestionGroup> = {};
  pGroups.forEach((g) => { pgmap[g.id] = g; });
  const items: ShortItem[] = (short?.items || []).map((raw: any) => {
    const s = { ...raw };
    const g = gmap[s.k] || {};
    const pg = g.g ? pgmap[g.g] || {} : {};
    s.kind = s.kind || g.kind || "";
    s.lec = s.lec || g.lec || pg.lec || "";
    s.sec = s.sec || g.sec || pg.sec || "";
    return s;
  });
  return { groups, items };
}

export function getBundle(slug: string): CourseBundle {
  if (!bundles[slug]) {
    bundles[slug] = reactive({
      slug,
      loaded: false,
      loading: false,
      error: "",
      syncStatus: "idle",
      config: {},
      practice: { groups: [], items: [] },
      mock: { groups: [], items: [] },
      short: { groups: [], items: [] },
      testMeta: {},
      state: { practice: blankPractice(), mock: blankMock() },
    }) as CourseBundle;
  }
  return bundles[slug];
}

function lsKey(b: CourseBundle, part: "practice" | "mock") {
  return `${b.config?.storageKey || b.slug}:${part}`;
}

function fixPractice(raw: any) {
  const st = blankPractice();
  if (raw && typeof raw === "object") Object.assign(st, raw);
  st.ans = st.ans || {};
  st.sa = st.sa || {};
  st.redo = st.redo || {};
  st.stars = st.stars || {};
  st.topicStars = st.topicStars || {};
  return st;
}

function fixMock(raw: any, validIds: Set<string>, defMin: number) {
  const st = blankMock(defMin);
  if (raw && typeof raw === "object") Object.assign(st, raw);
  st.paper = (st.paper || []).filter((id: string) => validIds.has(id));
  st.draft = st.draft || {};
  st.flags = st.flags || {};
  st.seen = st.seen || {};
  st.history = st.history || [];
  if (!st.timer) st.timer = { limit: defMin, startedAt: "" };
  return st;
}

function hasAnyData(part: "practice" | "mock", st: any): boolean {
  if (!st) return false;
  if (part === "practice") {
    return (
      Object.keys(st.ans || {}).length > 0 ||
      Object.keys(st.sa || {}).length > 0 ||
      Object.keys(st.stars || {}).length > 0 ||
      Object.keys(st.topicStars || {}).length > 0
    );
  }
  return (st.paper || []).length > 0 || (st.history || []).length > 0;
}

export function normalizeBase(base = "/"): string {
  const b = (base || "/").trim();
  const withLead = b.startsWith("/") ? b : "/" + b;
  return withLead.endsWith("/") ? withLead : withLead + "/";
}

export function stripBase(routePath: string, base = "/"): string {
  const nb = normalizeBase(base);
  if (nb !== "/" && routePath.startsWith(nb)) {
    return "/" + routePath.slice(nb.length);
  }
  if (nb !== "/" && routePath === nb.slice(0, -1)) {
    return "/";
  }
  return routePath.startsWith("/") ? routePath : "/" + routePath;
}

export function extractCourseSlug(routePath: string, base = "/"): string {
  const rel = stripBase(routePath, base);
  return rel.split("/").filter(Boolean)[0] || "";
}

export async function ensureCourseLoaded(slug: string, base = "/"): Promise<CourseBundle> {
  const b = getBundle(slug);
  if (b.loaded || b.loading || typeof window === "undefined") return b;
  b.loading = true;
  try {
    const nb = normalizeBase(base);
    const apiUrl = `/api/course-data/${encodeURIComponent(slug)}`;
    const staticUrl = `${nb}course-data/${encodeURIComponent(slug)}.json`;

    let data: any = null;
    const tryFetchJson = async (url: string) => {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return null;
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("json") && !url.endsWith(".json")) return null;
      return await res.json();
    };

    // 本地开发优先走 /api/course-data 热读最新 JSON；纯静态部署（GitHub Pages）直接读打包好的静态 JSON
    const isDev = Boolean((import.meta as any).env?.DEV);
    if (isDev) {
      data = (await tryFetchJson(apiUrl)) || (await tryFetchJson(staticUrl));
    } else {
      data = (await tryFetchJson(staticUrl)) || (await tryFetchJson(apiUrl));
    }
    if (!data) throw new Error(`无法加载课程数据：${slug}`);
    b.config = data.config || {};
    const tfLabels = b.config.tfLabels || ["正确", "错误"];
    b.practice = prepItems(data.practice, tfLabels);
    b.mock = prepItems(data.mock, tfLabels);
    b.short = prepShort(data.short, b.practice.groups);
    b.testMeta = data.testMeta || {};

    const defMin = b.config?.mock?.defaultMinutes ?? 25;
    const mockIds = new Set(b.mock.items.map((x) => x.id));

    // 先读 localStorage
    try {
      const lp = localStorage.getItem(lsKey(b, "practice"));
      const lm = localStorage.getItem(lsKey(b, "mock"));
      b.state.practice = fixPractice(lp ? JSON.parse(lp) : null);
      b.state.mock = fixMock(lm ? JSON.parse(lm) : null, mockIds, defMin);
    } catch {
      b.state.practice = blankPractice();
      b.state.mock = blankMock(defMin);
    }

    b.loaded = true;

    // 直接探测后端 /api/progress 接口；支持 JSON 则自动开启硬盘同步，纯静态部署（404/非 JSON）静默使用 localStorage
    try {
      const pr = await fetch(`/api/progress/${encodeURIComponent(slug)}`, { cache: "no-store" });
      const ct = pr.headers.get("content-type") || "";
      if (pr.ok && ct.includes("json")) {
        const pd = await pr.json();
        b.syncStatus = "on";
        let needPush = false;
        if (pd.exists && pd.state) {
          const rp = fixPractice(pd.state.practice);
          const rm = fixMock(pd.state.mock, mockIds, defMin);
          if (!hasAnyData("practice", b.state.practice) || (rp.updatedAt && rp.updatedAt > (b.state.practice.updatedAt || ""))) {
            if (hasAnyData("practice", rp)) {
              b.state.practice = rp;
              localStorage.setItem(lsKey(b, "practice"), JSON.stringify(rp));
            }
          } else if (hasAnyData("practice", b.state.practice) && JSON.stringify(rp) !== JSON.stringify(b.state.practice)) {
            needPush = true;
          }
          if (!hasAnyData("mock", b.state.mock) || (rm.updatedAt && rm.updatedAt > (b.state.mock.updatedAt || ""))) {
            if (hasAnyData("mock", rm)) {
              b.state.mock = rm;
              localStorage.setItem(lsKey(b, "mock"), JSON.stringify(rm));
            }
          } else if (hasAnyData("mock", b.state.mock) && JSON.stringify(rm) !== JSON.stringify(b.state.mock)) {
            needPush = true;
          }
        } else if (hasAnyData("practice", b.state.practice) || hasAnyData("mock", b.state.mock)) {
          needPush = true;
        }
        if (needPush) pushProgress(b);
      }
    } catch {
      b.syncStatus = "idle";
    }
  } catch (err: any) {
    b.error = String(err?.message || err);
  } finally {
    b.loading = false;
  }
  return b;
}

export function buildReport(b: CourseBundle) {
  const key = b.config?.storageKey || b.slug;
  const ps = b.state.practice;
  const ms = b.state.mock;
  const lectures: string[] = Array.from(
    new Set([
      ...(b.config?.lectures || []),
      ...b.practice.items.map((x) => x.lec).filter(Boolean),
      ...b.mock.items.map((x) => x.lec).filter(Boolean),
      ...b.short.items.map((x) => x.lec).filter(Boolean),
    ] as string[])
  );
  const lecStats: Record<string, { answered: number; firstScore: number; total: number }> = {};
  lectures.forEach((u) => { lecStats[u] = { answered: 0, firstScore: 0, total: 0 }; });

  const missed: any[] = [];
  const pGmap: Record<string, QuestionGroup> = {};
  b.practice.groups.forEach((g) => { pGmap[g.id] = g; });

  b.practice.items.forEach((q) => {
    if (q.type === "card") return;
    if (q.lec && lecStats[q.lec]) lecStats[q.lec].total++;
    const r = ps.ans[q.id];
    const f = firstScore(q, r);
    if (f == null) return;
    if (q.lec && lecStats[q.lec]) {
      lecStats[q.lec].answered++;
      lecStats[q.lec].firstScore = Math.round((lecStats[q.lec].firstScore + f) * 100) / 100;
    }
    if (f < 0.999) {
      const rf = firstScore(q, ps.redo[q.id]);
      missed.push({
        id: q.id,
        lec: q.lec || "",
        group: pGmap[q.g]?.title || q.g,
        type: q.type,
        stem: plainText(q.stem).slice(0, 240),
        firstAnswer: plainText(pickText(key, q, r.first)),
        correct: plainText(q.type === "fill" ? q.answer || q.accept?.[0] : pickText(key, q, q.ans)),
        redoneRight: rf != null && rf >= 0.999,
      });
    }
  });

  const codeSubmissions: any[] = [];
  const shortAnswer: any[] = [];
  b.short.items.forEach((s) => {
    const r = ps.sa[s.id] || {};
    const started = Object.keys(r).some((k) => {
      const x = r[Number(k)];
      return x && (x.shown || x.tries || (x.code != null && String(x.code).trim()));
    });
    s.steps.forEach((st, idx) => {
      const rec = r[idx];
      if (st.code && rec && typeof rec.code === "string" && rec.code.trim()) {
        codeSubmissions.push({
          id: s.id,
          step: idx + 1,
          lec: s.lec || "",
          kind: s.kind || "",
          lang: st.lang || "c",
          ask: plainText(st.ask).slice(0, 220),
          code: rec.code,
          savedAt: rec.savedAt || ps.updatedAt,
          selfMarked: rec.ok == null ? null : !!rec.ok,
        });
      }
    });
    if (started) {
      let sc = 0, mx = 0;
      const missedSteps: number[] = [];
      s.steps.forEach((st, idx) => {
        const pts = st.pts || 1;
        mx += pts;
        const ok = stepOk(st, r[idx]);
        if (ok === true) sc += pts;
        else if (ok === false) missedSteps.push(idx + 1);
      });
      shortAnswer.push({ id: s.id, lec: s.lec || "", kind: s.kind || "", score: sc, max: mx, missedSteps });
    }
  });

  const starQs: any[] = [];
  const stars = ps.stars || {};
  b.practice.items.forEach((q) => {
    if (!stars[q.id]) return;
    const r = ps.ans[q.id];
    starQs.push({
      id: q.id, bank: "practice", lec: q.lec || "", src: q.src || "", type: q.type,
      stem: plainText(q.stem).slice(0, 240),
      answered: r?.first != null ? plainText(pickText(key, q, r.first)) : null,
      correct: plainText(q.type === "card" ? q.answer : q.type === "fill" ? q.answer || q.accept?.[0] : pickText(key, q, q.ans)),
    });
  });
  b.short.items.forEach((s) => {
    if (stars[s.id]) starQs.push({ id: s.id, bank: "short", lec: s.lec || "", kind: s.kind || "", stem: plainText(s.stem).slice(0, 240) });
  });
  b.mock.items.forEach((q) => {
    if (stars[q.id]) {
      starQs.push({
        id: q.id, bank: "mock", lec: q.lec || "", src: q.src || "", type: q.type,
        stem: plainText(q.stem).slice(0, 240),
      });
    }
  });

  const starTps = Object.values(ps.topicStars || {});
  const hist = ms.history || [];
  const last = hist[hist.length - 1] || null;
  const mockMap: Record<string, QuestionItem> = {};
  b.mock.items.forEach((q) => { mockMap[q.id] = q; });

  return {
    kind: "study-guide-report",
    v: 3,
    course: b.config?.title || b.slug,
    key,
    at: new Date().toISOString(),
    practice: { byLecture: lecStats, missed },
    shortAnswer,
    codeSubmissions,
    starred: { questions: starQs, topics: starTps },
    mock: {
      papers: hist.length,
      recent: hist.slice(-8).map((h: any) => (h.m ? Math.round((h.s / h.m) * 100) : 0)),
      last: last
        ? {
            at: last.at,
            score: last.s,
            max: last.m,
            wrong: (last.wrong || []).map((id: string) => {
              const q = mockMap[id];
              if (!q) return { id };
              return {
                id,
                lec: q.lec || "",
                type: q.type,
                stem: plainText(q.stem).slice(0, 240),
                answered: last.picks && id in last.picks ? plainText(pickText(key, q, last.picks[id])) : null,
                flagged: (last.flags || []).includes(id),
              };
            }),
          }
        : null,
    },
  };
}

export function pushProgress(b: CourseBundle, immediate = false) {
  if (typeof window === "undefined") return;
  clearTimeout(syncTimers[b.slug]);
  const run = async () => {
    if (b.syncStatus === "idle") return;
    b.syncStatus = "saving";
    try {
      const payload = {
        report: buildReport(b),
        state: { practice: b.state.practice, mock: b.state.mock },
      };
      const res = await fetch(`/api/progress/${encodeURIComponent(b.slug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      b.syncStatus = res.ok ? "on" : "err";
    } catch {
      b.syncStatus = "err";
    }
  };
  if (immediate) run();
  else syncTimers[b.slug] = setTimeout(run, 450);
}

export function saveState(b: CourseBundle, part: "practice" | "mock", immediate = false) {
  b.state[part].updatedAt = new Date().toISOString();
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(lsKey(b, part), JSON.stringify(b.state[part]));
    } catch {}
  }
  pushProgress(b, immediate);
}

export function toggleQuestionStar(b: CourseBundle, id: string) {
  const stars = b.state.practice.stars;
  if (stars[id]) delete stars[id];
  else stars[id] = 1;
  saveState(b, "practice");
}

export function toggleTopicStar(b: CourseBundle, topic: TopicStar) {
  const map = b.state.practice.topicStars;
  if (map[topic.id]) delete map[topic.id];
  else map[topic.id] = topic;
  saveState(b, "practice");
}
