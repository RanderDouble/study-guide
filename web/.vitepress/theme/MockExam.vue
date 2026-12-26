<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import QuestionCard from "./QuestionCard.vue";
import { mockTimeLeft, saveState, scoreOf, type CourseBundle } from "./store";

const props = defineProps<{ bundle: CourseBundle }>();
const open = defineModel<boolean>("open", { required: true });
const config = computed(() => props.bundle.config.mock);
const exam = computed(() => props.bundle.state.mock);
const paper = computed(() => {
  const bank = new Map(props.bundle.mock.items.map(question => [question.id, question]));
  return exam.value.paper.map(id => bank.get(id)!);
});
const remaining = ref(0);
let timer: number | undefined;

function start() {
  const state = exam.value;
  const { sections, weights, defaultMinutes } = config.value;
  const ids = sections.flatMap(({ cat, n }: { cat: string; n: number }) => {
    const pool = props.bundle.mock.items.filter(question => question.type === cat);
    if (pool.length < n) throw new Error(`模拟题数量不足（${cat}）`);
    return pool.map(question => ({
      id: question.id,
      seen: state.seen[question.id] || 0,
      rank: -Math.log(1 - Math.random()) / (weights?.[question.lec || ""] || 1),
    })).sort((left, right) => left.seen - right.seen || left.rank - right.rank)
      .slice(0, n).map(entry => entry.id);
  });
  state.paper = ids;
  state.pcount++;
  for (const id of ids) state.seen[id] = (state.seen[id] || 0) + 1;
  state.draft = {};
  state.flags = {};
  state.result = null;
  state.submitted = false;
  state.timer = { limit: defaultMinutes ?? 25, startedAt: new Date().toISOString() };
  saveState(props.bundle, "mock");
  tick();
}

function submit() {
  const state = exam.value;
  if (state.submitted || !state.paper.length) return;
  const scores = paper.value.map(question => scoreOf(question, state.draft[question.id]));
  state.result = {
    at: new Date().toISOString(),
    s: Number(scores.reduce((sum, score) => sum + score, 0).toFixed(2)),
    m: scores.length,
    wrong: state.paper.filter((id, index) => scores[index] < 1),
    picks: { ...state.draft },
    flags: Object.keys(state.flags),
  };
  state.submitted = true;
  state.history.push(state.result);
  saveState(props.bundle, "mock", true);
  window.clearInterval(timer);
  timer = undefined;
}

function tick() {
  const state = exam.value;
  if (!state.paper.length || state.submitted) return;
  remaining.value = Math.ceil(mockTimeLeft(props.bundle) / 1000);
  if (!remaining.value) submit();
  else timer ??= window.setInterval(tick, 1000);
}

onMounted(tick);
onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <div class="sg-filter-bar" :class="{ 'exam-bar': open && paper.length }">
    <button class="sg-btn sm" type="button" @click="open = !open">
      {{ open ? "返回练习" : "模拟考试" }}
    </button>
    <template v-if="paper.length && !exam.submitted">
      <strong>剩余 {{ Math.floor(remaining / 60) }}:{{ String(remaining % 60).padStart(2, "0") }}</strong>
      <span>已答 {{ Object.keys(exam.draft).length }} / {{ paper.length }}</span>
      <button v-if="open" class="sg-btn sm warn" type="button" @click="submit">交卷</button>
      <span v-else>计时中，可继续答题</span>
    </template>
    <template v-else>
      <strong v-if="exam.result">得分 {{ exam.result.s }} / {{ exam.result.m }}</strong>
      <span v-else>{{ config.defaultMinutes ?? 25 }} 分钟</span>
      <button v-if="open" class="sg-btn sm ghost" type="button" @click="start">
        {{ exam.submitted ? "再做一套" : "开始答题" }}
      </button>
    </template>
  </div>
  <template v-if="open">
    <p v-if="!paper.length">{{ config.note }} 开始后持续计时，到时自动交卷。</p>
    <QuestionCard v-for="(question, index) in paper" :key="question.id"
      :bundle="bundle" :q="question" :num="index + 1" mode="mock" :mock-locked="exam.submitted" />
  </template>
</template>

<style scoped>
.exam-bar {
  position: sticky;
  top: var(--vp-nav-height);
  z-index: 5;
}
</style>
