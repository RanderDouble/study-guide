<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useData, useRoute } from "vitepress";
import QuestionCard from "./QuestionCard.vue";
import ShortAnswerCard from "./ShortAnswerCard.vue";
import { ensureCourseLoaded, extractCourseSlug, firstScore, getBundle } from "./store";

const props = defineProps<{
  course?: string;
  section: string;
  defaultOpen?: boolean;
}>();

const { site } = useData();
const route = useRoute();
const open = ref(!!props.defaultOpen);

const slug = computed(() => props.course || extractCourseSlug(route.path, site.value.base));

const bundle = computed(() => getBundle(slug.value));

const qs = computed(() => bundle.value.practice.items.filter((q) => q.sec === props.section));
const sas = computed(() => bundle.value.short.items.filter((s) => s.sec === props.section));

async function scrollToQuestionHash(rawHash?: string) {
  if (typeof window === "undefined") return;
  const h = (rawHash ?? window.location.hash ?? "").trim();
  const m = /^#q(\d+)$/.exec(h);
  if (!m) return;
  const n = Number(m[1]);
  if (n < 1 || n > qs.value.length) return;
  if (!open.value) open.value = true;
  await nextTick();
  const el = document.getElementById(`q${n}`);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function onHashChange() {
  scrollToQuestionHash();
}

function onDocClick(e: MouseEvent) {
  const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!a) return;
  try {
    const u = new URL(a.href, window.location.href);
    if (u.pathname === window.location.pathname && /^#q\d+$/.test(u.hash)) {
      setTimeout(() => scrollToQuestionHash(u.hash), 0);
    }
  } catch {
    // 忽略非法链接
  }
}

watch(
  () => [qs.value.length, route.path],
  () => {
    scrollToQuestionHash();
  },
  { flush: "post" }
);

onMounted(() => {
  if (slug.value) ensureCourseLoaded(slug.value, site.value.base);
  window.addEventListener("hashchange", onHashChange);
  document.addEventListener("click", onDocClick);
  scrollToQuestionHash();
});

onUnmounted(() => {
  window.removeEventListener("hashchange", onHashChange);
  document.removeEventListener("click", onDocClick);
});

const doneCount = computed(() =>
  qs.value.filter((q) => {
    const r = bundle.value.state.practice.ans[q.id];
    return q.type === "card" ? !!r?.seen : firstScore(q, r) != null;
  }).length
);

const pct = computed(() => {
  let scored = 0, sum = 0;
  qs.value.forEach((q) => {
    if (q.type === "card") return;
    const f = firstScore(q, bundle.value.state.practice.ans[q.id]);
    if (f != null) { scored++; sum += f; }
  });
  return scored ? Math.round((sum / scored) * 100) : null;
});
</script>

<template>
  <div v-if="qs.length || sas.length" class="sg-sec-prac">
    <div class="sg-sec-head">
      <div>
        <p class="sg-sec-title">本节练习与实战</p>
        <p class="sg-sec-meta">
          {{ qs.length }} 道随堂题 · 已做 {{ doneCount }}
          <span v-if="pct != null"> · 首次正确率 {{ pct }}%</span>
          <span v-if="sas.length"> · {{ sas.length }} 道编程/分步大题</span>
        </p>
      </div>
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">
        <button type="button" class="sg-btn sm" :class="open ? 'ghost' : ''" @click="open = !open">
          {{ open ? "收起练习" : doneCount === 0 ? "开始做本节题" : `展开练习（剩 ${qs.length - doneCount} 题）` }}
        </button>
      </div>
    </div>

    <div v-if="open" style="margin-top: 12px">
      <QuestionCard
        v-for="(q, idx) in qs"
        :key="q.id"
        :bundle="bundle"
        :q="q"
        :num="idx + 1"
        :anchor-id="`q${idx + 1}`"
        mode="practice"
      />
      <template v-if="sas.length">
        <h4 style="margin: 22px 0 8px; font-size: 15px; color: var(--vp-c-brand-1)">本节编程与分步大题</h4>
        <ShortAnswerCard
          v-for="(s, idx) in sas"
          :key="s.id"
          :bundle="bundle"
          :item="s"
          :num="idx + 1"
        />
      </template>
    </div>
  </div>
</template>
