<script setup lang="ts">
import { computed, ref } from "vue";
import {
  LETTERS,
  displayOrder,
  fillCheck,
  firstScore,
  letterOf,
  mockTimeLeft,
  saveState,
  scoreOf,
  toggleQuestionStar,
  type CourseBundle,
  type QuestionItem,
} from "./store";

const props = defineProps<{
  bundle: CourseBundle;
  q: QuestionItem;
  num: number;
  anchorId?: string;
  mode?: "practice" | "redo" | "mock";
  mockLocked?: boolean;
}>();

const fillInput = ref("");
const fillErr = ref("");
const undoArmed = ref(false);

const key = computed(() => props.bundle.config?.storageKey || props.bundle.slug);
const isMock = computed(() => props.mode === "mock");
const isRedo = computed(() => props.mode === "redo");

const storeMap = computed(() => {
  if (isMock.value) return props.bundle.state.mock.draft;
  return isRedo.value ? props.bundle.state.practice.redo : props.bundle.state.practice.ans;
});

const rec = computed(() => storeMap.value[props.q.id]);
const starred = computed(() => !!props.bundle.state.practice.stars[props.q.id]);
const flagged = computed(() => !!(isMock.value && props.bundle.state.mock.flags[props.q.id]));
const order = computed(() => displayOrder(key.value, props.q));

const qTypeLabel = computed(() => {
  if (props.q.type === "multi") return "多选";
  if (props.q.type === "fill") return "填空";
  if (props.q.type === "card") return "闪卡";
  if (props.q.type === "tf") return "判断";
  return "";
});

const fScore = computed(() => {
  if (isMock.value) return props.mockLocked ? scoreOf(props.q, rec.value) : null;
  if (props.q.type === "card") return null;
  return firstScore(props.q, rec.value);
});

const isMissed = computed(() => fScore.value != null && fScore.value < 0.999);

function optText(idx: number) {
  const o = props.q.opts?.[idx];
  return typeof o === "string" ? o : o?.t || "";
}

function optWhy(idx: number) {
  const o = props.q.opts?.[idx];
  if (typeof o !== "string" && o?.why) return o.why;
  const ok = props.q.type === "multi"
    ? Array.isArray(props.q.ans) && props.q.ans.includes(idx)
    : idx === props.q.ans;
  return ok ? "该选项正确。" : "该选项不正确，请看下方解析。";
}

function commitPractice() {
  // 练习首次答错自动加星标，并入「错题与星标」视图
  if (!isMock.value && !isRedo.value && props.q.type !== "card") {
    const f = firstScore(props.q, props.bundle.state.practice.ans[props.q.id]);
    if (f != null && f < 0.999) {
      props.bundle.state.practice.stars[props.q.id] = 1;
    }
  }
  saveState(props.bundle, "practice");
}

function clickSingle(origIdx: number) {
  if (isMock.value) {
    if (!mockTimeLeft(props.bundle)) return;
    props.bundle.state.mock.draft[props.q.id] = origIdx;
    saveState(props.bundle, "mock");
    return;
  }
  const r = storeMap.value[props.q.id] ? { ...storeMap.value[props.q.id] } : { first: origIdx, tried: [] };
  if (r.first == null) r.first = origIdx;
  r.tried = Array.isArray(r.tried) ? [...r.tried] : [];
  if (!r.tried.includes(origIdx)) r.tried.push(origIdx);
  storeMap.value[props.q.id] = r;
  commitPractice();
}

function clickMulti(origIdx: number) {
  if (isMock.value) {
    if (!mockTimeLeft(props.bundle)) return;
    const cur: number[] = Array.isArray(rec.value) ? [...rec.value] : [];
    const k = cur.indexOf(origIdx);
    if (k >= 0) cur.splice(k, 1);
    else cur.push(origIdx);
    cur.sort((a, b) => a - b);
    if (cur.length) props.bundle.state.mock.draft[props.q.id] = cur;
    else delete props.bundle.state.mock.draft[props.q.id];
    saveState(props.bundle, "mock");
    return;
  }
  const curRec = storeMap.value[props.q.id] || {};
  if (curRec.submitted) return;
  const sel: number[] = Array.isArray(curRec.sel) ? [...curRec.sel] : [];
  const k = sel.indexOf(origIdx);
  if (k >= 0) sel.splice(k, 1);
  else sel.push(origIdx);
  sel.sort((a, b) => a - b);
  storeMap.value[props.q.id] = { ...curRec, sel };
}

function submitMulti() {
  const curRec = storeMap.value[props.q.id];
  if (!curRec?.sel?.length) return;
  storeMap.value[props.q.id] = {
    ...curRec,
    first: curRec.first ?? [...curRec.sel],
    submitted: true,
  };
  commitPractice();
}

function reselectMulti() {
  const curRec = storeMap.value[props.q.id];
  if (!curRec) return;
  storeMap.value[props.q.id] = { ...curRec, submitted: false, sel: [] };
  commitPractice();
}

function submitFill() {
  fillErr.value = "";
  const val = fillInput.value.trim();
  if (isMock.value) {
    if (!mockTimeLeft(props.bundle)) return;
    if (val) props.bundle.state.mock.draft[props.q.id] = fillInput.value;
    else delete props.bundle.state.mock.draft[props.q.id];
    saveState(props.bundle, "mock");
    return;
  }
  if (!val) return;
  const chk = fillCheck(props.q.accept, val);
  if (chk === null) {
    fillErr.value = "未能识别该格式，请填数字、十六进制（如 0x1010）或标准答案词。";
    return;
  }
  const r = storeMap.value[props.q.id] || {};
  storeMap.value[props.q.id] = { first: r.first ?? val, last: val };
  commitPractice();
}

function revealCard() {
  storeMap.value[props.q.id] = { seen: true };
  commitPractice();
}

function doUndo() {
  if (!undoArmed.value) {
    undoArmed.value = true;
    setTimeout(() => { undoArmed.value = false; }, 4500);
    return;
  }
  undoArmed.value = false;
  delete storeMap.value[props.q.id];
  if (!isRedo.value) delete props.bundle.state.practice.redo[props.q.id];
  commitPractice();
}

function toggleMockFlag() {
  if (!mockTimeLeft(props.bundle)) return;
  const fl = props.bundle.state.mock.flags;
  if (fl[props.q.id]) delete fl[props.q.id];
  else fl[props.q.id] = 1;
  saveState(props.bundle, "mock");
}

function optStateClass(origIdx: number): string {
  if (isMock.value) {
    const chosen = props.q.type === "multi"
      ? Array.isArray(rec.value) && rec.value.includes(origIdx)
      : rec.value === origIdx;
    if (!props.mockLocked) return chosen ? "sel" : "";
    const isAns = props.q.type === "multi"
      ? Array.isArray(props.q.ans) && props.q.ans.includes(origIdx)
      : origIdx === props.q.ans;
    if (isAns && chosen) return "right";
    if (isAns) return props.q.type === "multi" ? "missed" : "right";
    if (chosen) return "wrong";
    return "";
  }
  if (props.q.type === "multi") {
    const sel: number[] = rec.value?.sel || [];
    const chosen = sel.includes(origIdx);
    if (!rec.value?.submitted) return chosen ? "sel" : "";
    const isAns = Array.isArray(props.q.ans) && props.q.ans.includes(origIdx);
    if (isAns && chosen) return "right";
    if (isAns) return "missed";
    if (chosen) return "wrong";
    return "";
  }
  const answered = rec.value?.first != null;
  const tried: number[] = rec.value?.tried || [];
  if (answered && origIdx === props.q.ans) return "right";
  if (tried.includes(origIdx)) return "wrong";
  return "";
}

function showOptWhy(origIdx: number): boolean {
  if (isMock.value) return !!props.mockLocked;
  if (props.q.type === "multi") return !!rec.value?.submitted;
  const answered = rec.value?.first != null;
  const tried: number[] = rec.value?.tried || [];
  return (answered && origIdx === props.q.ans) || tried.includes(origIdx);
}
</script>

<template>
  <div :id="anchorId" class="sg-q" :class="{ starred, missed: isMissed }">
    <div class="sg-q-meta">
      <span>{{ [q.lec, q.src].filter(Boolean).join(" · ") }}</span>
      <span v-if="qTypeLabel" class="sg-badge">{{ qTypeLabel }}</span>
      <span v-if="fScore != null" class="sg-badge" :class="fScore >= 0.999 ? 'ok' : 'bad'">
        {{ fScore >= 0.999 ? "✓ 答对" : "✗ 答错" }}
      </span>
      <span class="sg-q-acts">
        <button v-if="isMock" type="button" :disabled="mockLocked" class="sg-pill" :class="{ 'star-on': flagged }" @click="toggleMockFlag">
          {{ flagged ? "🚩 已标记" : "🚩 标记" }}
        </button>
        <button type="button" class="sg-pill" :class="{ 'star-on': starred }" @click="toggleQuestionStar(bundle, q.id)">
          {{ starred ? "⭐ 已星标" : "☆ 星标" }}
        </button>
      </span>
    </div>

    <div class="sg-q-stem" v-html="`${num}. ${q.stem}`" />

    <!-- 闪卡 -->
    <template v-if="q.type === 'card'">
      <div class="sg-foot" v-if="!rec?.seen">
        <button type="button" class="sg-btn ghost sm" @click="revealCard">看答案</button>
      </div>
      <div v-else class="sg-why" v-html="`<b>答案：</b>${q.answer || ''}`" />
    </template>

    <!-- 填空 -->
    <template v-else-if="q.type === 'fill'">
      <div class="sg-fill-row">
        <input
          type="text"
          class="sg-input"
          :class="(!isMock && rec?.last != null) || (isMock && mockLocked) ? (fillCheck(q.accept, String(isMock ? rec || '' : rec?.last || '')) === true ? 'ok' : 'bad') : ''"
          :disabled="isMock && mockLocked"
          :value="isMock ? (rec || '') : (fillInput || rec?.last || '')"
          :placeholder="isMock ? '输入答案，自动保存' : '输入答案后回车或点提交'"
          @input="fillInput = ($event.target as HTMLInputElement).value; if (isMock) submitFill()"
          @keydown.enter="!isMock && submitFill()"
        />
        <button v-if="!isMock" type="button" class="sg-btn sm" @click="submitFill">提交</button>
      </div>
      <p v-if="fillErr" style="color: var(--sg-bad); font-size: 13px; margin: 6px 0 0">{{ fillErr }}</p>
      <div v-if="(!isMock && rec?.last != null) || (isMock && mockLocked)" class="sg-why">
        <b v-if="fillCheck(q.accept, String(isMock ? rec || '' : rec?.last || '')) === true">答对了。</b>
        <b v-else>参考答案：<span v-html="q.answer || q.accept?.[0]" />。</b>
        <span v-if="q.why" v-html="' ' + q.why" />
      </div>
    </template>

    <!-- 单选 / 判断 / 多选 -->
    <template v-else>
      <div class="sg-opts">
        <div
          v-for="(origIdx, pos) in order"
          :key="origIdx"
          class="sg-opt"
          :class="optStateClass(origIdx)"
          role="button"
          tabindex="0"
          @keydown.enter.space.prevent="($event.currentTarget as HTMLElement).click()"
          @click="q.type === 'multi' ? clickMulti(origIdx) : clickSingle(origIdx)"
        >
          <span class="sg-bub" :class="{ sq: q.type === 'multi' }">{{ LETTERS[pos] }}</span>
          <div class="sg-obody">
            <div class="sg-otext" v-html="optText(origIdx)" />
            <div v-if="showOptWhy(origIdx)" class="sg-oexp" v-html="optWhy(origIdx)" />
          </div>
        </div>
      </div>

      <!-- 多选提交栏 -->
      <div v-if="q.type === 'multi' && !isMock" class="sg-foot">
        <template v-if="!rec?.submitted">
          <button type="button" class="sg-btn sm" :disabled="!rec?.sel?.length" @click="submitMulti">提交</button>
          <span style="font-size: 12.5px; color: var(--vp-c-text-2)">可多选，按部分给分</span>
        </template>
        <template v-else>
          <button type="button" class="sg-btn ghost sm" @click="reselectMulti">重新选</button>
        </template>
      </div>

      <!-- 总体解析 -->
      <div
        v-if="(!isMock && ((q.type === 'multi' && rec?.submitted) || (q.type !== 'multi' && rec?.first != null))) || (isMock && mockLocked)"
        class="sg-why"
      >
        <template v-if="q.type === 'multi'">
          <b>正确答案：{{ (Array.isArray(q.ans) ? q.ans : []).map((i) => letterOf(key, q, i)).sort().join("、") }}。</b>
        </template>
        <template v-else>
          <b v-if="(isMock ? rec : rec?.first) === q.ans">答对了。</b>
          <b v-else>正确答案是 {{ letterOf(key, q, Number(q.ans)) }}。</b>
        </template>
        <span v-if="q.why" v-html="' ' + q.why" />
      </div>
    </template>

    <!-- 防手滑重算 -->
    <div v-if="!isMock && isMissed" class="sg-foot">
      <button type="button" class="sg-btn sm" :class="undoArmed ? 'warn' : 'subtle'" @click="doUndo">
        {{ undoArmed ? "确定清掉此题记录？再点一次" : "手滑了，重新算" }}
      </button>
    </div>
  </div>
</template>
