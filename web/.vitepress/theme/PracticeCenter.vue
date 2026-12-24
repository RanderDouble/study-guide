<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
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
  toggleTopicStar,
  type QuestionItem,
  type ShortItem,
} from "./store";

const props = defineProps<{ course?: string }>();
const { site } = useData();
const route = useRoute();
const router = useRouter();

const slug = computed(() => props.course || extractCourseSlug(route.path, site.value.base));
const bundle = computed(() => getBundle(slug.value));

const selectedLec = ref("all");
const selectedKind = ref<"all" | "code" | "other">("all");
const onlyStarred = ref(false);
const clearArmed = ref(false);

const QTYPE_ORDER: { key: "single" | "multi" | "tf" | "fill"; label: string }[] = [
  { key: "single", label: "单选题" },
  { key: "multi", label: "多选题" },
  { key: "tf", label: "判断题" },
  { key: "fill", label: "填空题" },
];

const showOther = computed(() => selectedKind.value === "all" || selectedKind.value === "other");
const showCode = computed(() => selectedKind.value === "all" || selectedKind.value === "code");

function notifyOutline() {
  if (typeof window === "undefined") return;
  nextTick(() => window.dispatchEvent(new Event("sg-outline-refresh")));
}

onMounted(async () => {
  if (slug.value) {
    await ensureCourseLoaded(slug.value, site.value.base);
    // 将历史已做错但尚未星标的练习题自动同步加入星标
    const ps = bundle.value.state.practice;
    let changed = false;
    for (const q of bundle.value.practice.items) {
      if (q.type === "card") continue;
      const f = firstScore(q, ps.ans[q.id]);
      if (f != null && f < 0.999 && !ps.stars[q.id] && firstScore(q, ps.redo[q.id]) == null) {
        ps.stars[q.id] = 1;
        changed = true;
      }
    }
    if (changed) saveState(bundle.value, "practice");
    notifyOutline();
  }
});

watch(
  [() => bundle.value.loaded, selectedLec, selectedKind, onlyStarred],
  notifyOutline
);

const key = computed(() => bundle.value.config?.storageKey || bundle.value.slug);

const lectures = computed(() => {
  const set = new Set<string>(bundle.value.config?.lectures || []);
  bundle.value.practice.items.forEach((q) => { if (q.lec) set.add(q.lec); });
  bundle.value.short.items.forEach((s) => { if (s.lec) set.add(s.lec); });
  return Array.from(set);
});

const visibleLectures = computed(() =>
  selectedLec.value === "all" ? lectures.value : lectures.value.filter((l) => l === selectedLec.value)
);

const shortGroupMap = computed(() => {
  const m = new Map<string, string>();
  for (const g of bundle.value.short.groups || []) {
    m.set(g.id, g.title || g.kind || g.id);
  }
  return m;
});

function isWrongQ(q: QuestionItem): boolean {
  if (q.type === "card") return false;
  const f = firstScore(q, bundle.value.state.practice.ans[q.id]);
  return f != null && f < 0.999;
}

function isMasteredQ(q: QuestionItem): boolean {
  const f = firstScore(q, bundle.value.state.practice.redo[q.id]);
  return f != null && f >= 0.999;
}

function isStarOrWrongQ(q: QuestionItem): boolean {
  return !!bundle.value.state.practice.stars[q.id] || isWrongQ(q);
}

function practiceByLec(lec: string) {
  return bundle.value.practice.items.filter(
    (q) => q.lec === lec && (!onlyStarred.value || isStarOrWrongQ(q))
  );
}

function practiceTypeGroups(lec: string) {
  const list = practiceByLec(lec);
  return QTYPE_ORDER.map((t) => ({
    key: t.key,
    label: t.label,
    items: list.filter((q) => (q.type || "single") === t.key),
  })).filter((g) => g.items.length > 0);
}

function shortByLec(lec: string) {
  const st = bundle.value.state.practice.stars || {};
  return bundle.value.short.items.filter(
    (s) => s.lec === lec && (!onlyStarred.value || !!st[s.id])
  );
}

function shortSubGroups(lec: string) {
  const list = shortByLec(lec);
  const map = new Map<string, { id: string; title: string; items: ShortItem[] }>();
  for (const s of list) {
    const gid = s.k || "default";
    const title = shortGroupMap.value.get(gid) || s.kind || "编程题";
    if (!map.has(gid)) map.set(gid, { id: gid, title, items: [] });
    map.get(gid)!.items.push(s);
  }
  return Array.from(map.values());
}

const starredTopics = computed(() => {
  const all = Object.values(bundle.value.state.practice.topicStars || {});
  if (selectedLec.value === "all") return all;
  return all.filter((tp) => !tp.lec || tp.lec === selectedLec.value);
});

const totalStarCount = computed(() => {
  const ps = bundle.value.state.practice;
  const qCnt = bundle.value.practice.items.filter((q) => isStarOrWrongQ(q)).length;
  const cCnt = bundle.value.short.items.filter((s) => !!ps.stars[s.id]).length;
  const tCnt = Object.keys(ps.topicStars || {}).length;
  return qCnt + cCnt + tCnt;
});

// 当前筛选结果实时题目计数（显示在筛选栏同一行右侧）
const visibleCounts = computed(() => {
  let other = 0;
  let code = 0;
  for (const lec of visibleLectures.value) {
    if (showOther.value) other += practiceByLec(lec).length;
    if (showCode.value) code += shortByLec(lec).length;
  }
  const topics = onlyStarred.value ? starredTopics.value.length : 0;
  return { other, code, topics, total: other + code + topics };
});

function wrongNote(q: QuestionItem): string {
  if (!isWrongQ(q)) return "";
  const r = bundle.value.state.practice.ans[q.id];
  return r?.first != null ? `首答：${pickText(key.value, q, r.first)}` : "";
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
    <!-- 单行筛选栏：专题下拉框 + 题型下拉框 + 星标错题开关 + 右侧实时题目数量 -->
    <div class="sg-filter-bar">
      <label class="sg-select-field">
        <span class="sg-filter-label">专题</span>
        <span class="sg-select-wrap">
          <select v-model="selectedLec" class="sg-select" aria-label="按专题筛选">
            <option value="all">全部专题</option>
            <option v-for="lec in lectures" :key="lec" :value="lec">{{ lec }}</option>
          </select>
        </span>
      </label>

      <label class="sg-select-field">
        <span class="sg-filter-label">题型</span>
        <span class="sg-select-wrap">
          <select v-model="selectedKind" class="sg-select sg-select-sm" aria-label="按题型筛选">
            <option value="all">全部</option>
            <option value="code">编程题</option>
            <option value="other">其他题</option>
          </select>
        </span>
      </label>

      <button
        type="button"
        class="sg-star-toggle"
        :class="{ active: onlyStarred }"
        @click="onlyStarred = !onlyStarred"
      >
        {{ onlyStarred ? "⭐ 错题与星标" : "☆ 错题与星标" }}{{ totalStarCount ? `（${totalStarCount}）` : "" }}
      </button>

      <div class="sg-filter-right">
        <span class="sg-filter-count">
          <template v-if="selectedKind === 'all'">
            共 <b>{{ visibleCounts.code }}</b> 道编程 · <b>{{ visibleCounts.other }}</b> 道其他
          </template>
          <template v-else-if="selectedKind === 'code'">
            共 <b>{{ visibleCounts.code }}</b> 道编程题
          </template>
          <template v-else>
            共 <b>{{ visibleCounts.other }}</b> 道其他题
          </template>
        </span>
        <button
          type="button"
          class="sg-btn sm"
          :class="clearArmed ? 'warn' : 'subtle'"
          @click="clearPracticeAns"
        >
          {{ clearArmed ? "确认清空？" : "清空作答" }}
        </button>
      </div>
    </div>

    <!-- 空状态提示 -->
    <p v-if="visibleCounts.total === 0" style="color: var(--vp-c-text-2); padding: 18px 0">
      {{
        onlyStarred
          ? "当前筛选下暂无错题或星标。做错的题目或测试未通过的编程题会自动加星标收录到这里。"
          : "当前筛选下暂无题目。"
      }}
    </p>

    <!-- 开启错题与星标时，先展示匹配的星标知识点 -->
    <template v-if="onlyStarred && starredTopics.length">
      <h2 id="star-topics" class="sg-prac-h2">⭐ 星标知识点</h2>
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

    <!-- 按「专题 × 编程题 / 其他题」两两配对渲染，并同步挂入左侧目录 -->
    <template v-for="(lec, li) in visibleLectures" :key="lec">
      <!-- 专题 · 编程题 -->
      <template v-if="showCode && shortByLec(lec).length">
        <h2 :id="`prac-lec-${li}-code`" class="sg-prac-h2">{{ lec }} · 编程题</h2>
        <template v-for="sg in shortSubGroups(lec)" :key="sg.id">
          <h3 :id="`prac-lec-${li}-code-${sg.id}`" class="sg-prac-h3">
            {{ sg.title }}（{{ sg.items.length }}）
          </h3>
          <ShortAnswerCard
            v-for="(s, si) in sg.items"
            :key="s.id"
            :bundle="bundle"
            :item="s"
            :num="si + 1"
          />
        </template>
      </template>

      <!-- 专题 · 其他题 -->
      <template v-if="showOther && practiceByLec(lec).length">
        <h2 :id="`prac-lec-${li}-other`" class="sg-prac-h2">{{ lec }} · 其他题</h2>
        <template v-for="tg in practiceTypeGroups(lec)" :key="tg.key">
          <h3 :id="`prac-lec-${li}-other-${tg.key}`" class="sg-prac-h3">
            {{ tg.label }}（{{ tg.items.length }}）
          </h3>
          <div v-for="(q, qi) in tg.items" :key="q.id">
            <p v-if="onlyStarred && isWrongQ(q)" style="font-size: 12.5px; color: var(--vp-c-text-2); margin: 12px 0 -6px">
              <span class="sg-badge warn" style="margin-right: 6px">错题</span>
              {{ wrongNote(q) }}
              <span v-if="isMasteredQ(q)" class="sg-badge ok" style="margin-left: 6px">重做已掌握</span>
            </p>
            <QuestionCard
              :bundle="bundle"
              :q="q"
              :num="qi + 1"
              :mode="onlyStarred && isWrongQ(q) ? 'redo' : 'practice'"
            />
          </div>
        </template>
      </template>
    </template>
  </div>
</template>
