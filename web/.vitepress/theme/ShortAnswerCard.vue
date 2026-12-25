<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import CodeEditor from "./CodeEditor.vue";
import ReadonlyCode from "./ReadonlyCode.vue";
import { formatCCode } from "./formatC";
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
  stemLang?: "zh" | "en";
}>();

const localLang = ref<"zh" | "en" | null>(null);
watch(() => props.stemLang, () => {
  localLang.value = null;
});

const hasEn = computed(() => !!props.item.stemEn || props.item.steps.some((s) => !!s.askEn));
const useEn = computed(() => (localLang.value ?? props.stemLang ?? "zh") === "en" && hasEn.value);
const displayStem = computed(() => (useEn.value && props.item.stemEn ? props.item.stemEn : props.item.stem));
function displayAsk(step: ShortStep): string {
  return useEn.value && step.askEn ? step.askEn : step.ask;
}
function toggleCardLang() {
  localLang.value = useEn.value ? "zh" : "en";
}

interface TestRunResult {
  running?: boolean;
  ok?: boolean;
  phase?: "compile" | "runtime" | "done" | "static" | "error";
  passed?: number;
  total?: number;
  compiler?: string;
  error?: string;
  results?: { name: string; pass: boolean; detail: string }[];
}

const fillInputs = reactive<Record<number, string>>({});
const testRuns = reactive<Record<number, TestRunResult>>({});
const showTestHints = reactive<Record<number, boolean>>({});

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
  delete testRuns[i];
}

function formatCode(step: ShortStep, i: number) {
  const cur = getCodeVal(step, i);
  const next = formatCCode(cur);
  if (next !== cur) {
    patchStep(i, { code: next, savedAt: new Date().toISOString() }, true);
  }
}

function extractSolCode(htmlStr: string): string {
  const m = String(htmlStr || "").match(/<pre[^>]*>([\s\S]*?)<\/pre>/i);
  const raw = m ? m[1] : String(htmlStr || "");
  return raw
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function testCasesOf(i: number): string[] {
  const key = `${props.item.id}:${i}`;
  return props.bundle.testMeta?.[key] || [];
}

function testHintOf(i: number, idx: number): string {
  const hint = testCasesOf(i)[idx] || "";
  if (!hint || /^测试点\s*\d+$/.test(hint.trim())) return "";
  return hint;
}

async function runTests(step: ShortStep, i: number) {
  const code = getCodeVal(step, i);
  onCodeSave(i);
  testRuns[i] = { running: true };
  try {
    const res = await fetch(`/api/run-c/${encodeURIComponent(props.bundle.slug)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: props.item.id, step: i, code }),
    });
    const ct = res.headers.get("content-type") || "";
    if (!res.ok || !ct.includes("json")) {
      testRuns[i] = {
        running: false,
        ok: false,
        phase: "static",
        error: "当前为纯静态页面（无本地 gcc 服务）。在本地启动 http://127.0.0.1:8770/ 可一键实跑以下测试点：",
      };
      return;
    }
    const data = await res.json();
    testRuns[i] = { running: false, ...data };
    if (data.phase === "done") {
      patchStep(i, { ok: !!data.ok }, true);
      // 未全通过时自动加入错题与星标
      if (!data.ok) {
        props.bundle.state.practice.stars[props.item.id] = 1;
        saveState(props.bundle, "practice");
      }
    }
  } catch {
    testRuns[i] = {
      running: false,
      ok: false,
      phase: "static",
      error: "未检测到本地 gcc 评测接口。在本地打开复习站可一键编译运行以下测试点：",
    };
  }
}

function checkFillStep(step: ShortStep, i: number) {
  const val = (fillInputs[i] ?? stepRec(i).v ?? "").trim();
  if (!val) return;
  const chk = fillCheck(step.accept, val);
  if (chk === true) patchStep(i, { v: val, ok: true, shown: true });
  else {
    patchStep(i, { v: val, tries: (stepRec(i).tries || 0) + 1 });
    props.bundle.state.practice.stars[props.item.id] = 1;
    saveState(props.bundle, "practice");
  }
}

function pickOptStep(step: ShortStep, i: number, j: number) {
  const r = stepRec(i);
  const tried: number[] = Array.isArray(r.tried) ? [...r.tried] : [];
  if (!tried.includes(j)) tried.push(j);
  if (!r.shown) {
    const ok = j === step.ans;
    patchStep(i, { v: j, ok, shown: true, tried });
    if (!ok) {
      props.bundle.state.practice.stars[props.item.id] = 1;
      saveState(props.bundle, "practice");
    }
  } else {
    patchStep(i, { tried });
  }
}
</script>

<template>
  <div class="sg-q" :class="{ starred }">
    <div class="sg-q-meta">
      <span>{{ [item.lec, item.kind].filter(Boolean).join(" · ") }}</span>
      <span class="sg-badge brand">{{ item.steps.some((s) => s.code) ? "C 编程" : "分步简答" }}</span>
      <span class="sg-q-acts">
        <button
          v-if="hasEn"
          type="button"
          class="sg-pill sg-pill-lang"
          :class="{ active: useEn }"
          :title="useEn ? '切换为中文题干' : '切换为英文题干'"
          @click="toggleCardLang"
        >
          {{ useEn ? "EN" : "中" }}
        </button>
        <button type="button" class="sg-pill" :class="{ 'star-on': starred }" @click="toggleQuestionStar(bundle, item.id)">
          {{ starred ? "⭐ 已星标" : "☆ 星标" }}
        </button>
      </span>
    </div>

    <div class="sg-q-stem" v-html="`${num}. ${displayStem}`" />

    <div v-for="(step, i) in item.steps" :key="i" class="sg-step">
      <p class="sg-step-ask">
        <span class="sg-badge brand" style="margin-right: 6px">{{ useEn ? `Step ${i + 1}` : `步骤 ${i + 1}` }}</span>
        <span v-html="displayAsk(step)" />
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
        <div class="sg-foot" style="justify-content: flex-end">
          <button
            v-if="testCasesOf(i).length"
            type="button"
            class="sg-btn sm"
            :disabled="testRuns[i]?.running"
            @click="runTests(step, i)"
          >
            {{ testRuns[i]?.running ? "测试中…" : `测试（${testCasesOf(i).length} 点）` }}
          </button>
          <button
            type="button"
            class="sg-btn ghost sm"
            @click="patchStep(i, { shown: !stepRec(i).shown })"
          >
            {{ stepRec(i).shown ? "收起" : "参考" }}
          </button>
          <button
            v-if="step.starter != null"
            type="button"
            class="sg-btn subtle sm"
            @click="resetCode(step, i)"
          >
            重置
          </button>
          <button
            type="button"
            class="sg-btn subtle sm"
            @click="formatCode(step, i)"
          >
            格式化
          </button>
        </div>

        <!-- 本地 gcc 实跑测试结果 -->
        <div v-if="testRuns[i] && !testRuns[i].running" class="sg-test-box" :class="testRuns[i].ok ? 'ok' : 'bad'">
          <div class="sg-test-head">
            <template v-if="testRuns[i].phase === 'done'">
              <strong>{{ testRuns[i].ok ? "✓ 全部通过" : "✗ 部分未通过" }}</strong>
              <span class="sg-test-head-right">
                <span>{{ testRuns[i].passed }} / {{ testRuns[i].total }} 个测试点</span>
                <button
                  v-if="testCasesOf(i).some((_, idx) => !!testHintOf(i, idx))"
                  type="button"
                  class="sg-hint-toggle"
                  :class="{ active: !!showTestHints[i] }"
                  @click="showTestHints[i] = !showTestHints[i]"
                >
                  {{ showTestHints[i] ? "盲测" : "小提示" }}
                </button>
              </span>
            </template>
            <template v-else-if="testRuns[i].phase === 'compile'">
              <strong>✗ 编译失败（gcc -std=c11）</strong>
            </template>
            <template v-else-if="testRuns[i].phase === 'runtime'">
              <strong>✗ 运行异常</strong>
              <span>{{ testRuns[i].error }}</span>
            </template>
            <template v-else>
              <strong>测试点清单（{{ testCasesOf(i).length }} 项）</strong>
              <button
                v-if="testCasesOf(i).some((_, idx) => !!testHintOf(i, idx))"
                type="button"
                class="sg-hint-toggle"
                :class="{ active: !!showTestHints[i] }"
                @click="showTestHints[i] = !showTestHints[i]"
              >
                {{ showTestHints[i] ? "盲测" : "小提示" }}
              </button>
            </template>
          </div>

          <pre v-if="testRuns[i].compiler" class="sg-test-pre">{{ testRuns[i].compiler }}</pre>

          <p v-if="testRuns[i].phase === 'static'" style="font-size: 13px; margin: 6px 0">
            {{ testRuns[i].error }}
          </p>

          <ul v-if="testRuns[i].results?.length" class="sg-test-list">
            <li
              v-for="(r, ri) in testRuns[i].results"
              :key="ri"
              class="sg-test-row"
              :class="r.pass ? 'pass' : 'fail'"
            >
              <span class="sg-test-mark">{{ r.pass ? "✓" : "✗" }}</span>
              <span class="sg-test-name">测试点 {{ ri + 1 }}</span>
              <span v-if="showTestHints[i] && testHintOf(i, ri)" class="sg-test-hint">{{ testHintOf(i, ri) }}</span>
              <span class="sg-test-status">{{ r.pass ? "通过" : "答案错误" }}</span>
            </li>
          </ul>

          <ul v-else-if="testRuns[i].phase === 'static'" class="sg-test-list">
            <li v-for="(_, ci) in testCasesOf(i)" :key="ci" class="sg-test-row">
              <span class="sg-test-mark">•</span>
              <span class="sg-test-name">测试点 {{ ci + 1 }}</span>
              <span v-if="showTestHints[i] && testHintOf(i, ci)" class="sg-test-hint">{{ testHintOf(i, ci) }}</span>
            </li>
          </ul>
        </div>

        <!-- 语法高亮参考实现 -->
        <div v-if="stepRec(i).shown" class="sg-why sg-sol">
          <div style="font-weight: 600; margin-bottom: 8px">参考实现</div>
          <ReadonlyCode :code="extractSolCode(step.sol)" />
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
        <div class="sg-foot" style="justify-content: flex-end">
          <button type="button" class="sg-btn ghost sm" @click="patchStep(i, { shown: !stepRec(i).shown })">
            {{ stepRec(i).shown ? "收起" : "参考" }}
          </button>
        </div>
        <div v-if="stepRec(i).shown" class="sg-why sg-sol">
          <b>参考答案：</b>
          <div v-html="step.sol" />
        </div>
      </template>
    </div>

    <div v-if="item.note" class="sg-why" style="margin-top: 14px" v-html="`<b>要点小结：</b>${item.note}`" />
  </div>
</template>
