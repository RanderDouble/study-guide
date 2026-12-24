<script setup lang="ts">
import { computed, reactive } from "vue";
import CodeEditor from "./CodeEditor.vue";
import {
  LETTERS,
  fillCheck,
  saveState,
  stepOk,
  toggleQuestionStar,
  type CourseBundle,
  type ShortItem,
  type ShortStep,
} from "./store";

const props = defineProps<{
  bundle: CourseBundle;
  item: ShortItem;
  num: number;
}>();

const fillInputs = reactive<Record<number, string>>({});

const starred = computed(() => !!props.bundle.state.practice.stars[props.item.id]);
const saMap = computed(() => props.bundle.state.practice.sa[props.item.id] || {});

function stepRec(i: number) {
  return saMap.value[i] || {};
}

function patchStep(i: number, patch: Record<string, any>, immediate = false) {
  const all = props.bundle.state.practice.sa;
  if (!all[props.item.id]) all[props.item.id] = {};
  all[props.item.id][i] = { ...(all[props.item.id][i] || {}), ...patch };
  saveState(props.bundle, "practice", immediate);
}

function getCodeVal(step: ShortStep, i: number): string {
  const r = stepRec(i);
  return typeof r.code === "string" ? r.code : step.starter || "";
}

function onCodeChange(i: number, val: string) {
  patchStep(i, { code: val, savedAt: new Date().toISOString() }, false);
}

function onCodeSave(i: number) {
  patchStep(i, { code: getCodeVal(props.item.steps[i], i), savedAt: new Date().toISOString() }, true);
}

function resetCode(step: ShortStep, i: number) {
  if (step.starter == null) return;
  patchStep(i, { code: step.starter, savedAt: new Date().toISOString() }, true);
}

function checkFillStep(step: ShortStep, i: number) {
  const val = (fillInputs[i] ?? stepRec(i).v ?? "").trim();
  if (!val) return;
  const chk = fillCheck(step.accept, val);
  if (chk === true) patchStep(i, { v: val, ok: true, shown: true });
  else patchStep(i, { v: val, tries: (stepRec(i).tries || 0) + 1 });
}

function pickOptStep(step: ShortStep, i: number, j: number) {
  const r = stepRec(i);
  const tried: number[] = Array.isArray(r.tried) ? [...r.tried] : [];
  if (!tried.includes(j)) tried.push(j);
  if (!r.shown) patchStep(i, { v: j, ok: j === step.ans, shown: true, tried });
  else patchStep(i, { tried });
}
</script>

<template>
  <div class="sg-q" :class="{ starred }">
    <div class="sg-q-meta">
      <span>{{ [item.lec, item.kind].filter(Boolean).join(" · ") }}</span>
      <span class="sg-badge brand">{{ item.steps.some((s) => s.code) ? "编程 / 分步" : "分步简答" }}</span>
      <span class="sg-q-acts">
        <button type="button" class="sg-pill" :class="{ 'star-on': starred }" @click="toggleQuestionStar(bundle, item.id)">
          {{ starred ? "⭐ 已星标" : "☆ 星标" }}
        </button>
      </span>
    </div>

    <div class="sg-q-stem" v-html="`${num}. ${item.stem}`" />

    <div v-for="(step, i) in item.steps" :key="i" class="sg-step">
      <p class="sg-step-ask">
        <span class="sg-badge brand" style="margin-right: 6px">步骤 {{ i + 1 }} · {{ step.pts || 1 }} 分</span>
        <span v-html="step.ask" />
      </p>

      <!-- 代码作答步（CodeMirror 6） -->
      <template v-if="step.code">
        <CodeEditor
          :model-value="getCodeVal(step, i)"
          :lang="step.lang || 'c'"
          :readonly-prefix="step.readonlyPrefix"
          @update:model-value="onCodeChange(i, $event)"
          @save="onCodeSave(i)"
        />
        <div class="sg-foot">
          <button
            type="button"
            class="sg-btn ghost sm"
            @click="patchStep(i, { shown: !stepRec(i).shown })"
          >
            {{ stepRec(i).shown ? "收起参考实现" : "查看参考实现" }}
          </button>
          <button
            type="button"
            class="sg-btn subtle sm"
            @click="patchStep(i, { ok: true })"
            :style="stepRec(i).ok === true ? 'border-color: var(--sg-ok); color: var(--sg-ok)' : ''"
          >
            ✓ 标记已掌握
          </button>
          <button
            type="button"
            class="sg-btn subtle sm"
            @click="patchStep(i, { ok: false })"
            :style="stepRec(i).ok === false ? 'border-color: var(--sg-bad); color: var(--sg-bad)' : ''"
          >
            ✗ 待复盘
          </button>
          <button
            v-if="step.starter != null"
            type="button"
            class="sg-btn subtle sm"
            style="margin-left: auto"
            @click="resetCode(step, i)"
          >
            重置
          </button>
        </div>
        <div v-if="stepRec(i).shown" class="sg-why sg-sol">
          <b>参考实现：</b>
          <div v-html="step.sol" />
        </div>
      </template>

      <!-- 选择步 -->
      <template v-else-if="step.opts">
        <div class="sg-opts">
          <div
            v-for="(opt, j) in step.opts"
            :key="j"
            class="sg-opt"
            :class="stepRec(i).shown && j === step.ans ? 'right' : (stepRec(i).tried || []).includes(j) ? 'wrong' : ''"
            @click="pickOptStep(step, i, j)"
          >
            <span class="sg-bub">{{ LETTERS[j] }}</span>
            <div class="sg-obody">
              <div class="sg-otext" v-html="opt" />
              <div v-if="(stepRec(i).tried || []).includes(j) && step.ow?.[String(j)]" class="sg-oexp" v-html="step.ow[String(j)]" />
            </div>
          </div>
        </div>
        <div v-if="stepRec(i).shown" class="sg-why" v-html="`<b>解析：</b>${step.sol}`" />
      </template>

      <!-- 填空步 -->
      <template v-else-if="step.accept">
        <div class="sg-fill-row">
          <input
            type="text"
            class="sg-input"
            :class="stepOk(step, stepRec(i)) === true ? 'ok' : stepRec(i).tries ? 'bad' : ''"
            :disabled="!!stepRec(i).shown"
            :value="fillInputs[i] ?? stepRec(i).v ?? ''"
            placeholder="填写结果后点核对"
            @input="fillInputs[i] = ($event.target as HTMLInputElement).value"
            @keydown.enter="checkFillStep(step, i)"
          />
          <button v-if="!stepRec(i).shown" type="button" class="sg-btn sm" @click="checkFillStep(step, i)">核对</button>
          <button v-if="!stepRec(i).shown" type="button" class="sg-btn ghost sm" @click="patchStep(i, { shown: true, ok: false })">看答案</button>
        </div>
        <p v-if="!stepRec(i).shown && stepRec(i).tries" style="color: var(--sg-bad); font-size: 13px; margin: 6px 0 0">
          还没对（已试 {{ stepRec(i).tries }} 次），可以修改再核对或点「看答案」。
        </p>
        <div v-if="stepRec(i).shown" class="sg-why" v-html="`<b>参考答案：</b>${step.sol}`" />
      </template>

      <!-- 纯自评步 -->
      <template v-else>
        <div v-if="!stepRec(i).shown" class="sg-foot">
          <button type="button" class="sg-btn ghost sm" @click="patchStep(i, { shown: true, self: true })">看参考答案</button>
        </div>
        <div v-else class="sg-why sg-sol">
          <b>参考答案：</b>
          <div v-html="step.sol" />
        </div>
      </template>
    </div>

    <div v-if="item.note" class="sg-why" style="margin-top: 14px" v-html="`<b>要点小结：</b>${item.note}`" />
  </div>
</template>
