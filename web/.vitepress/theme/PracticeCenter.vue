<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData, useRoute, useRouter, withBase } from "vitepress";
import QuestionCard from "./QuestionCard.vue";
import MockExam from "./MockExam.vue";
import ShortAnswerCard from "./ShortAnswerCard.vue";
import SgSelect, { type DropdownOption } from "./SgSelect.vue";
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
const selectedKind = ref<"all" | "other" | "code">("all");
const onlyStarred = ref(false);
const stemLang = ref<"zh" | "en">("zh");
const clearArmed = ref(false);
const filterReady = ref(false);
const examOpen = ref(false);
const shortLabel = computed(() => bundle.value.config?.mock ? "编程与分步" : "编程");

const hasEnStem = computed(() => bundle.value.short.items.some((s) => !!s.stemEn));

const QTYPE_ORDER: { key: "single" | "multi" | "tf" | "fill"; label: string }[] = [
  { key: "single", label: "单选题" },
  { key: "multi", label: "多选题" },
  { key: "tf", label: "判断题" },
  { key: "fill", label: "填空题" },
];

const SHORT_LEC_MAP: Record<string, string> = {
  进程调度: "调度",
  "Sv39 页表与虚拟内存": "内存",
};

function shortLec(lec: string): string {
  if (SHORT_LEC_MAP[lec]) return SHORT_LEC_MAP[lec];
  return lec.length <= 2 ? lec : lec.slice(0, 2);
}

const showOther = computed(() => selectedKind.value === "all" || selectedKind.value === "other");
const showCode = computed(() => selectedKind.value === "all" || selectedKind.value === "code");

function filterStorageKey(): string {
  return `sg-prac-filter:${slug.value || "default"}`;
}

function restoreFilters() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(filterStorageKey());
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (typeof saved.lec === "string" && (saved.lec === "all" || lectures.value.includes(saved.lec))) {
      selectedLec.value = saved.lec;
    }
    if (saved.kind === "all" || saved.kind === "code" || saved.kind === "other") {
      selectedKind.value = saved.kind;
    }
    if (typeof saved.star === "boolean") {
      onlyStarred.value = saved.star;
    }
    if (saved.lang === "zh" || saved.lang === "en") {
      stemLang.value = saved.lang;
    }
  } catch {}
}

function persistFilters() {
  if (typeof window === "undefined" || !filterReady.value) return;
  try {
    localStorage.setItem(
      filterStorageKey(),
      JSON.stringify({
        lec: selectedLec.value,
        kind: selectedKind.value,
        star: onlyStarred.value,
        lang: stemLang.value,
      })
    );
  } catch {}
}

const key = computed(() => bundle.value.config?.storageKey || bundle.value.slug);

const lectures = computed(() => {
  const set = new Set<string>(bundle.value.config?.lectures || []);
  bundle.value.practice.items.forEach((q) => { if (q.lec) set.add(q.lec); });
  bundle.value.short.items.forEach((s) => { if (s.lec) set.add(s.lec); });
  return Array.from(set);
});

function lecIndex(lec: string): number {
  const idx = lectures.value.indexOf(lec);
  return idx >= 0 ? idx : 0;
}

const visibleLectures = computed(() =>
  selectedLec.value === "all" ? lectures.value : lectures.value.filter((l) => l === selectedLec.value)
);

const shortGroupOrder = computed(() => {
  const order = new Map<string, number>();
  (bundle.value.short.groups || []).forEach((g, idx) => order.set(g.id, idx));
  return order;
});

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

function allPracticeByLec(lec: string) {
  return bundle.value.practice.items.filter((q) => q.lec === lec);
}

function practiceByLec(lec: string) {
  const items = allPracticeByLec(lec);
  if (!onlyStarred.value) return items;
  return items.filter(isStarOrWrongQ).concat(bundle.value.mock.items.filter(
    question => question.lec === lec && bundle.value.state.practice.stars[question.id]
  ));
}

function groupPracticeByType(list: QuestionItem[]) {
  return QTYPE_ORDER.map((t) => ({
    key: t.key,
    label: t.label,
    items: list.filter((q) => (q.type || "single") === t.key),
  })).filter((g) => g.items.length > 0);
}

function practiceTypeGroups(lec: string) {
  return groupPracticeByType(practiceByLec(lec));
}

function allShortByLec(lec: string) {
  return bundle.value.short.items.filter((s) => s.lec === lec);
}

function shortByLec(lec: string) {
  const st = bundle.value.state.practice.stars || {};
  return bundle.value.short.items.filter(
    (s) => s.lec === lec && (!onlyStarred.value || !!st[s.id])
  );
}

function groupShortSubGroups(list: ShortItem[]) {
  const map = new Map<string, { id: string; title: string; items: ShortItem[] }>();
  for (const s of list) {
    const gid = s.k || "default";
    const title = shortGroupMap.value.get(gid) || s.kind || "编程";
    if (!map.has(gid)) map.set(gid, { id: gid, title, items: [] });
    map.get(gid)!.items.push(s);
  }
  return Array.from(map.values()).sort((a, b) => {
    const oa = shortGroupOrder.value.get(a.id) ?? 9999;
    const ob = shortGroupOrder.value.get(b.id) ?? 9999;
    return oa - ob;
  });
}

function shortSubGroups(lec: string) {
  return groupShortSubGroups(shortByLec(lec));
}

// 固定全量左侧目录（始终按「专题 · 其他」→「专题 · 编程」展示，不随顶部筛选变化）
function publishStaticOutline() {
  if (typeof window === "undefined" || !bundle.value.loaded) return;
  const out: { id: string; text: string; children: { id: string; text: string }[] }[] = [];
  lectures.value.forEach((lec, li) => {
    const allQ = allPracticeByLec(lec);
    if (allQ.length) {
      out.push({
        id: `prac-lec-${li}-other`,
        text: `${shortLec(lec)} · 其他`,
        children: groupPracticeByType(allQ).map((tg) => ({
          id: `prac-lec-${li}-other-${tg.key}`,
          text: `${tg.label}（${tg.items.length}）`,
        })),
      });
    }
    const allC = allShortByLec(lec);
    if (allC.length) {
      out.push({
        id: `prac-lec-${li}-code`,
        text: `${shortLec(lec)} · ${shortLabel.value}`,
        children: groupShortSubGroups(allC).map((sg) => ({
          id: `prac-lec-${li}-code-${sg.id}`,
          text: `${sg.title}（${sg.items.length}）`,
        })),
      });
    }
  });
  nextTick(() => {
    window.dispatchEvent(new CustomEvent("sg-outline-override", { detail: out }));
  });
}

// 点击左侧固定目录中当前被筛选隐藏的项时，自动放宽筛选并平滑跳到目标标题
function onOutlineJump(e: Event) {
  const id = (e as CustomEvent)?.detail?.id as string | undefined;
  if (!id) return;
  const m = id.match(/^prac-lec-(\d+)-(other|code)(?:-.+)?$/);
  if (m) {
    examOpen.value = false;
    const li = Number(m[1]);
    const kind = m[2] as "other" | "code";
    const targetLec = lectures.value[li];
    if (targetLec && selectedLec.value !== "all" && selectedLec.value !== targetLec) {
      selectedLec.value = targetLec;
    }
    if (selectedKind.value !== "all" && selectedKind.value !== kind) {
      selectedKind.value = kind;
    }
    if (onlyStarred.value) {
      onlyStarred.value = false;
    }
  }
  nextTick(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 24);
    window.scrollTo({ top, behavior: "smooth" });
    if (typeof history !== "undefined") history.replaceState(null, "", `#${id}`);
  });
}

async function initCourse(s: string) {
  if (!s) return;
  filterReady.value = false;
  examOpen.value = false;
  selectedLec.value = "all";
  selectedKind.value = "all";
  onlyStarred.value = false;
  stemLang.value = "zh";
  await ensureCourseLoaded(s, site.value.base);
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
  restoreFilters();
  filterReady.value = true;
  publishStaticOutline();
}

onMounted(() => {
  initCourse(slug.value);
  if (typeof window !== "undefined") {
    window.addEventListener("sg-outline-jump", onOutlineJump);
  }
});

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener("sg-outline-jump", onOutlineJump);
    window.dispatchEvent(new CustomEvent("sg-outline-override", { detail: null }));
  }
});

watch(slug, (next, prev) => {
  if (next && next !== prev) initCourse(next);
});

watch([selectedLec, selectedKind, onlyStarred, stemLang], () => {
  persistFilters();
  if (typeof window !== "undefined") {
    nextTick(() => window.dispatchEvent(new Event("sg-outline-refresh")));
  }
});
watch(() => bundle.value.loaded, (ok) => { if (ok) publishStaticOutline(); });

const starredTopics = computed(() => {
  const all = Object.values(bundle.value.state.practice.topicStars || {});
  if (selectedLec.value === "all") return all;
  const section = bundle.value.practice.groups.find(group => group.lec === selectedLec.value)?.sec;
  return all.filter(tp => !tp.lec || tp.lec === selectedLec.value ||
    (section && tp.path === `/${slug.value}/${section}`));
});

const totalStarCount = computed(() => {
  const ps = bundle.value.state.practice;
  const qCnt = bundle.value.practice.items.filter(isStarOrWrongQ).length +
    bundle.value.mock.items.filter(question => ps.stars[question.id]).length;
  const cCnt = bundle.value.short.items.filter((s) => !!ps.stars[s.id]).length;
  const tCnt = Object.keys(ps.topicStars || {}).length;
  return qCnt + cCnt + tCnt;
});

// 专题下拉框选项与实时计数
const lecOptions = computed<DropdownOption[]>(() => {
  const opts: DropdownOption[] = [];
  let allN = 0;
  for (const lec of lectures.value) {
    const n = practiceByLec(lec).length + shortByLec(lec).length;
    allN += n;
    opts.push({ value: lec, label: shortLec(lec), count: n });
  }
  return [{ value: "all", label: "全部", count: allN }, ...opts];
});

// 题型下拉框选项与实时计数（随当前专题联动，顺序与页面一致：其他在前、编程在后）
const kindOptions = computed<DropdownOption[]>(() => {
  let otherN = 0;
  let codeN = 0;
  for (const lec of visibleLectures.value) {
    otherN += practiceByLec(lec).length;
    codeN += shortByLec(lec).length;
  }
  return [
    { value: "all", label: "全部", count: otherN + codeN },
    { value: "other", label: "其他", count: otherN },
    { value: "code", label: shortLabel.value, count: codeN },
  ];
});

// 专题下拉框后的实时计数（当前所选专题下的总题数）
const lecCount = computed(() => {
  let n = 0;
  for (const lec of visibleLectures.value) {
    n += practiceByLec(lec).length + shortByLec(lec).length;
  }
  return n;
});

// 题型下拉框后的实时计数（当前专题 + 当前题型下的题数）
const kindCount = computed(() => {
  let n = 0;
  for (const lec of visibleLectures.value) {
    if (showOther.value) n += practiceByLec(lec).length;
    if (showCode.value) n += shortByLec(lec).length;
  }
  return n;
});

const totalVisible = computed(
  () => kindCount.value + (onlyStarred.value ? starredTopics.value.length : 0)
);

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
    <MockExam v-if="bundle.config?.mock?.sections?.length && bundle.mock.items.length"
      :key="slug" v-model:open="examOpen" :bundle="bundle" />
    <div v-if="!examOpen">
    <!-- 极简单行筛选栏：自定义主题下拉框 + 两字短名 + 数字紧跟其后 -->
    <div class="sg-filter-bar">
      <div class="sg-select-group">
        <SgSelect v-model="selectedLec" :options="lecOptions" aria-label="专题" />
        <span class="sg-inline-num">{{ lecCount }}</span>
      </div>

      <div class="sg-select-group">
        <SgSelect v-model="selectedKind" :options="kindOptions" aria-label="题型" />
        <span class="sg-inline-num">{{ kindCount }}</span>
      </div>

      <button
        type="button"
        class="sg-star-toggle"
        :class="{ active: onlyStarred }"
        @click="onlyStarred = !onlyStarred"
      >
        <span>{{ onlyStarred ? "⭐" : "☆" }} 星标</span>
        <span v-if="totalStarCount" class="sg-star-num">{{ totalStarCount }}</span>
      </button>

      <button
        v-if="hasEnStem"
        type="button"
        class="sg-lang-toggle"
        :class="{ active: stemLang === 'en' }"
        :title="stemLang === 'en' ? '切换为中文题干' : '切换为英文考场题干'"
        @click="stemLang = stemLang === 'en' ? 'zh' : 'en'"
      >
        {{ stemLang === "en" ? "EN" : "中" }}
      </button>

      <button
        type="button"
        class="sg-btn sm sg-clear-btn"
        :class="clearArmed ? 'warn' : 'subtle'"
        @click="clearPracticeAns"
      >
        {{ clearArmed ? "确认" : "清空" }}
      </button>
    </div>

    <!-- 空状态提示 -->
    <p v-if="totalVisible === 0" style="color: var(--vp-c-text-2); padding: 18px 0">
      {{
        onlyStarred
          ? "当前筛选下暂无错题或星标。做错的题目或测试未通过的编程题会自动加星标收录到这里。"
          : "当前筛选下暂无题目。"
      }}
    </p>

    <!-- 开启星标过滤时展示匹配的星标知识点 -->
    <template v-if="onlyStarred && starredTopics.length">
      <h2 id="star-topics" class="sg-prac-h2">⭐ 知识点</h2>
      <div v-for="tp in starredTopics" :key="tp.id" class="sg-star-topic">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px">
          <strong>{{ tp.title }}</strong>
          <span style="display: inline-flex; gap: 6px">
            <button type="button" class="sg-pill" @click="goTopic(tp.path, tp.id)">跳回原文 →</button>
            <button type="button" class="sg-pill star-on" @click="toggleTopicStar(bundle, tp)">⭐ 取消</button>
          </span>
        </div>
        <p v-if="tp.lec" style="font-size: 12.5px; color: var(--vp-c-text-2); margin: 4px 0">{{ tp.lec }}</p>
        <p v-if="tp.lead" style="font-size: 14px; margin: 6px 0 0">{{ tp.lead }}</p>
      </div>
    </template>

    <!-- 按「专题 · 其他 → 专题 · 编程」顺序渲染（其他题在前、编程题在后） -->
    <template v-for="lec in visibleLectures" :key="lec">
      <!-- 专题 · 其他 -->
      <template v-if="showOther && practiceByLec(lec).length">
        <h2 :id="`prac-lec-${lecIndex(lec)}-other`" class="sg-prac-h2">{{ shortLec(lec) }} · 其他</h2>
        <template v-for="tg in practiceTypeGroups(lec)" :key="tg.key">
          <h3 :id="`prac-lec-${lecIndex(lec)}-other-${tg.key}`" class="sg-prac-h3">
            {{ tg.label }}（{{ tg.items.length }}）
          </h3>
          <div v-for="(q, qi) in tg.items" :key="q.id">
            <p v-if="onlyStarred && isWrongQ(q)" style="font-size: 12.5px; color: var(--vp-c-text-2); margin: 12px 0 -6px">
              <span class="sg-badge warn" style="margin-right: 6px">错题</span>
              {{ wrongNote(q) }}
              <span v-if="isMasteredQ(q)" class="sg-badge ok" style="margin-left: 6px">已掌握</span>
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

      <!-- 专题 · 编程 -->
      <template v-if="showCode && shortByLec(lec).length">
        <h2 :id="`prac-lec-${lecIndex(lec)}-code`" class="sg-prac-h2">{{ shortLec(lec) }} · {{ shortLabel }}</h2>
        <template v-for="sg in shortSubGroups(lec)" :key="sg.id">
          <h3 :id="`prac-lec-${lecIndex(lec)}-code-${sg.id}`" class="sg-prac-h3">
            {{ sg.title }}（{{ sg.items.length }}）
          </h3>
          <ShortAnswerCard
            v-for="(s, si) in sg.items"
            :key="s.id"
            :bundle="bundle"
            :item="s"
            :num="si + 1"
            :stem-lang="stemLang"
          />
        </template>
      </template>
    </template>
    </div>
  </div>
</template>
