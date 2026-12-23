<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useData, useRoute, useRouter, withBase } from "vitepress";
import QuestionCard from "./QuestionCard.vue";
import ShortAnswerCard from "./ShortAnswerCard.vue";
import {
  ensureCourseLoaded,
  extractCourseSlug,
  firstScore,
  getBundle,
  pickText,
  saveState,
  scoreOf,
  toggleTopicStar,
  type QuestionItem,
} from "./store";

const props = defineProps<{ course?: string }>();
const { site } = useData();
const route = useRoute();
const router = useRouter();

const slug = computed(() => props.course || extractCourseSlug(route.path, site.value.base));
const bundle = computed(() => getBundle(slug.value));

const tab = ref<"practice" | "short" | "mock" | "book" | "star">("practice");
const scope = ref("all");
const bookFilter = ref<"todo" | "wrong" | "all">("todo");
const starFilter = ref<"all" | "q" | "topic">("all");
const clearArmed = ref(false);

onMounted(() => {
  if (slug.value) ensureCourseLoaded(slug.value, site.value.base);
});

const key = computed(() => bundle.value.config?.storageKey || bundle.value.slug);

const lectures = computed(() => {
  const fromCfg: string[] = bundle.value.config?.lectures || [];
  const set = new Set<string>(fromCfg);
  bundle.value.practice.items.forEach((q) => { if (q.lec) set.add(q.lec); });
  return Array.from(set);
});

const filteredPractice = computed(() =>
  bundle.value.practice.items.filter((q) => scope.value === "all" || q.lec === scope.value)
);

const practiceStats = computed(() => {
  const list = filteredPractice.value.filter((q) => q.type !== "card");
  let done = 0, sum = 0;
  list.forEach((q) => {
    const f = firstScore(q, bundle.value.state.practice.ans[q.id]);
    if (f != null) { done++; sum += f; }
  });
  return { total: list.length, done, sum: Math.round(sum * 100) / 100, pct: done ? Math.round((sum / done) * 100) : 0 };
});

// 错题本汇总（练习首次错题 + 模拟考错题/标记题）
const bookEntries = computed(() => {
  const map = new Map<string, { q: QuestionItem; notes: string[]; wrong: boolean }>();
  const ps = bundle.value.state.practice;
  bundle.value.practice.items.forEach((q) => {
    if (q.type === "card") return;
    const r = ps.ans[q.id];
    const f = firstScore(q, r);
    if (f != null && f < 0.999) {
      map.set(q.id, { q, notes: [`练习首答：${pickText(key.value, q, r.first)}`], wrong: true });
    }
  });
  const mockMap = new Map(bundle.value.mock.items.map((q) => [q.id, q]));
  (bundle.value.state.mock.history || []).forEach((h: any, idx: number) => {
    const wset = new Set<string>(h.wrong || []);
    const fset = new Set<string>(h.flags || []);
    new Set([...wset, ...fset]).forEach((id) => {
      const q = mockMap.get(id);
      if (!q) return;
      const e = map.get(id) || { q, notes: [], wrong: false };
      if (wset.has(id)) {
        e.wrong = true;
        e.notes.push(`第 ${idx + 1} 套模拟考做错`);
      }
      if (fset.has(id)) e.notes.push(`第 ${idx + 1} 套模拟考标记`);
      map.set(id, e);
    });
  });
  return Array.from(map.values());
});

function isMastered(q: QuestionItem): boolean {
  const f = firstScore(q, bundle.value.state.practice.redo[q.id]);
  return f != null && f >= 0.999;
}

const todoBookCount = computed(() => bookEntries.value.filter((x) => !isMastered(x.q)).length);
const filteredBook = computed(() =>
  bookEntries.value.filter((x) => {
    if (bookFilter.value === "todo") return !isMastered(x.q);
    if (bookFilter.value === "wrong") return x.wrong;
    return true;
  })
);

// 星标汇总（题目 + 知识点）
const starredQuestions = computed(() => {
  const st = bundle.value.state.practice.stars || {};
  const out: { kind: "q" | "sa"; q?: QuestionItem; sa?: any }[] = [];
  bundle.value.practice.items.forEach((q) => { if (st[q.id]) out.push({ kind: "q", q }); });
  bundle.value.short.items.forEach((sa) => { if (st[sa.id]) out.push({ kind: "sa", sa }); });
  bundle.value.mock.items.forEach((q) => { if (st[q.id]) out.push({ kind: "q", q }); });
  return out;
});

const starredTopics = computed(() => Object.values(bundle.value.state.practice.topicStars || {}));
const totalStars = computed(() => starredQuestions.value.length + starredTopics.value.length);

// 模拟考抽题与交卷
const mockPaperItems = computed(() => {
  const mMap = new Map(bundle.value.mock.items.map((q) => [q.id, q]));
  return (bundle.value.state.mock.paper || []).map((id) => mMap.get(id)).filter(Boolean) as QuestionItem[];
});

function drawMockPaper() {
  const ms = bundle.value.state.mock;
  const sections: { cat: string; n: number }[] = bundle.value.config?.mock?.sections || [
    { cat: "tf", n: 5 }, { cat: "single", n: 8 }, { cat: "multi", n: 2 }, { cat: "fill", n: 3 },
  ];
  const picked: string[] = [];
  sections.forEach((sec) => {
    const pool = bundle.value.mock.items.filter((q) => q.type === sec.cat);
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    shuffled.slice(0, sec.n).forEach((q) => picked.push(q.id));
  });
  ms.paper = picked;
  ms.draft = {};
  ms.flags = {};
  ms.submitted = false;
  ms.result = null;
  saveState(bundle.value, "mock");
}

function submitMockPaper() {
  const ms = bundle.value.state.mock;
  const items = mockPaperItems.value;
  let score = 0;
  const wrong: string[] = [];
  const picks: Record<string, any> = {};
  items.forEach((q) => {
    const ans = ms.draft[q.id];
    const s = scoreOf(q, ans);
    score += s;
    if (s < 0.999) wrong.push(q.id);
    if (ans != null) picks[q.id] = ans;
  });
  const res = {
    at: new Date().toISOString(),
    s: Math.round(score * 100) / 100,
    m: items.length,
    wrong,
    flags: Object.keys(ms.flags || {}),
    picks,
  };
  ms.submitted = true;
  ms.result = res;
  ms.history = [...(ms.history || []), res].slice(-20);
  saveState(bundle.value, "mock", true);
}

function ensureMockStarted() {
  if (bundle.value.mock.items.length && !bundle.value.state.mock.paper.length) {
    drawMockPaper();
  }
}

function clearPracticeAns() {
  if (!clearArmed.value) {
    clearArmed.value = true;
    setTimeout(() => { clearArmed.value = false; }, 4500);
    return;
  }
  clearArmed.value = false;
  bundle.value.state.practice.ans = {};
  bundle.value.state.practice.redo = {};
  saveState(bundle.value, "practice", true);
}

function goTopic(path: string, id: string) {
  const target = id.includes("#") ? id : `${path}#${id}`;
  router.go(withBase(target));
}
</script>

<template>
  <div v-if="!bundle.loaded" style="padding: 20px; color: var(--vp-c-text-2)">加载题库中…</div>
  <div v-else>
    <!-- 顶部标签栏 -->
    <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; margin: 12px 0">
      <div class="sg-tabs">
        <button type="button" :class="{ active: tab === 'practice' }" @click="tab = 'practice'">
          练习题（{{ bundle.practice.items.length }}）
        </button>
        <button v-if="bundle.short.items.length" type="button" :class="{ active: tab === 'short' }" @click="tab = 'short'">
          编程与分步（{{ bundle.short.items.length }}）
        </button>
        <button
          v-if="bundle.mock.items.length"
          type="button"
          :class="{ active: tab === 'mock' }"
          @click="tab = 'mock'; ensureMockStarted()"
        >
          模拟考试
        </button>
        <button type="button" :class="{ active: tab === 'book' }" @click="tab = 'book'">
          错题本{{ todoBookCount ? `（${todoBookCount}）` : "" }}
        </button>
        <button type="button" :class="{ active: tab === 'star' }" @click="tab = 'star'">
          ⭐ 星标{{ totalStars ? `（${totalStars}）` : "" }}
        </button>
      </div>
    </div>

    <!-- 练习题 Tab -->
    <div v-if="tab === 'practice'">
      <div class="sg-toolbar">
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap">
          <select v-model="scope" class="sg-select">
            <option value="all">全部章节（{{ bundle.practice.items.length }} 题）</option>
            <option v-for="lec in lectures" :key="lec" :value="lec">{{ lec }}</option>
          </select>
          <span style="font-size: 13.5px; color: var(--vp-c-text-2)">
            已答 <b>{{ practiceStats.done }}</b> / {{ practiceStats.total }} · 首次得分 <b>{{ practiceStats.sum }}</b>
            <span v-if="practiceStats.done">（{{ practiceStats.pct }}%）</span>
          </span>
        </div>
        <button type="button" class="sg-btn sm" :class="clearArmed ? 'warn' : 'subtle'" @click="clearPracticeAns">
          {{ clearArmed ? "确定清空作答（保留星标）？再点一次" : "清空练习作答" }}
        </button>
      </div>

      <QuestionCard
        v-for="(q, idx) in filteredPractice"
        :key="q.id"
        :bundle="bundle"
        :q="q"
        :num="idx + 1"
        mode="practice"
      />
    </div>

    <!-- 编程与分步 Tab -->
    <div v-else-if="tab === 'short'">
      <p style="font-size: 14px; color: var(--vp-c-text-2); margin: 8px 0 12px">
        支持 C 语法高亮、括号闭合与自动补全，编写后自动保存。
      </p>
      <ShortAnswerCard
        v-for="(s, idx) in bundle.short.items"
        :key="s.id"
        :bundle="bundle"
        :item="s"
        :num="idx + 1"
      />
    </div>

    <!-- 模拟考试 Tab -->
    <div v-else-if="tab === 'mock'">
      <div class="sg-toolbar">
        <div style="font-size: 14px">
          <template v-if="!bundle.state.mock.submitted">
            已作答 <b>{{ Object.keys(bundle.state.mock.draft).length }}</b> / {{ mockPaperItems.length }} 题（交卷后统一出解析与错题归档）
          </template>
          <template v-else>
            已交卷 · 得分 <b>{{ bundle.state.mock.result?.s }}</b> / {{ bundle.state.mock.result?.m }}
            （{{ bundle.state.mock.result?.m ? Math.round((bundle.state.mock.result.s / bundle.state.mock.result.m) * 100) : 0 }}%）
          </template>
        </div>
        <div style="display: flex; gap: 8px">
          <button v-if="!bundle.state.mock.submitted" type="button" class="sg-btn sm" @click="submitMockPaper">交卷判分</button>
          <button type="button" class="sg-btn subtle sm" @click="drawMockPaper">再抽一套</button>
        </div>
      </div>

      <QuestionCard
        v-for="(q, idx) in mockPaperItems"
        :key="q.id"
        :bundle="bundle"
        :q="q"
        :num="idx + 1"
        mode="mock"
        :mock-locked="bundle.state.mock.submitted"
      />
    </div>

    <!-- 错题本 Tab -->
    <div v-else-if="tab === 'book'">
      <div class="sg-toolbar">
        <span style="font-size: 13.5px">
          共收集 <b>{{ bookEntries.length }}</b> 道错题/标记题 · 尚未重做对 <b>{{ todoBookCount }}</b> 道
        </span>
        <div class="sg-tabs">
          <button type="button" :class="{ active: bookFilter === 'todo' }" @click="bookFilter = 'todo'">未重做对</button>
          <button type="button" :class="{ active: bookFilter === 'wrong' }" @click="bookFilter = 'wrong'">只看错题</button>
          <button type="button" :class="{ active: bookFilter === 'all' }" @click="bookFilter = 'all'">全部</button>
        </div>
      </div>

      <p v-if="!filteredBook.length" style="color: var(--vp-c-text-2); padding: 16px 0">
        当前筛选下暂无错题。练习题首答做错或模拟考错题会自动收录到这里。
      </p>
      <div v-for="(entry, idx) in filteredBook" :key="entry.q.id">
        <p style="font-size: 12.5px; color: var(--vp-c-text-2); margin: 14px 0 -6px">
          来源：{{ entry.notes.join("；") }}
          <span v-if="isMastered(entry.q)" class="sg-badge ok" style="margin-left: 6px">重做已掌握</span>
        </p>
        <QuestionCard :bundle="bundle" :q="entry.q" :num="idx + 1" mode="redo" />
      </div>
    </div>

    <!-- ⭐ 星标 Tab -->
    <div v-else-if="tab === 'star'">
      <div class="sg-toolbar">
        <span style="font-size: 13.5px">
          共收藏 <b>{{ totalStars }}</b> 项（题目 {{ starredQuestions.length }} · 知识点 {{ starredTopics.length }}）
        </span>
        <div class="sg-tabs">
          <button type="button" :class="{ active: starFilter === 'all' }" @click="starFilter = 'all'">全部</button>
          <button type="button" :class="{ active: starFilter === 'q' }" @click="starFilter = 'q'">只看题目</button>
          <button type="button" :class="{ active: starFilter === 'topic' }" @click="starFilter = 'topic'">只看知识点</button>
        </div>
      </div>

      <p v-if="!totalStars" style="color: var(--vp-c-text-2); padding: 16px 0">
        还没有星标内容。在任意知识点标题旁或题目右上角点「☆ 星标」即可收藏到这里。
      </p>

      <template v-if="(starFilter === 'all' || starFilter === 'topic') && starredTopics.length">
        <h3 style="margin: 18px 0 10px">⭐ 星标知识点</h3>
        <div v-for="tp in starredTopics" :key="tp.id" class="sg-star-topic">
          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px">
            <strong>{{ tp.title }}</strong>
            <span style="display: inline-flex; gap: 6px">
              <button type="button" class="sg-pill" @click="goTopic(tp.path, tp.id)">跳回原文 →</button>
              <button type="button" class="sg-pill star-on" @click="toggleTopicStar(bundle, tp)">⭐ 取消星标</button>
            </span>
          </div>
          <p v-if="tp.lec" style="font-size: 12.5px; color: var(--vp-c-text-2); margin: 4px 0">{{ tp.lec }}</p>
          <p v-if="tp.lead" style="font-size: 14px; margin: 6px 0 0">{{ tp.lead }}</p>
        </div>
      </template>

      <template v-if="(starFilter === 'all' || starFilter === 'q') && starredQuestions.length">
        <h3 style="margin: 22px 0 10px">⭐ 星标题目</h3>
        <template v-for="(entry, idx) in starredQuestions" :key="entry.q?.id || entry.sa?.id">
          <QuestionCard v-if="entry.kind === 'q' && entry.q" :bundle="bundle" :q="entry.q" :num="idx + 1" mode="practice" />
          <ShortAnswerCard v-else-if="entry.kind === 'sa' && entry.sa" :bundle="bundle" :item="entry.sa" :num="idx + 1" />
        </template>
      </template>
    </div>
  </div>
</template>
