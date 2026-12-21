<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from "vue";

const props = defineProps<{
  title: string;
  steps: string[];
}>();

const cur = ref(0);
const stage = ref<HTMLElement | null>(null);

function inSteps(spec: string | null, k: number): boolean {
  if (!spec) return false;
  return spec.split(",").some((part) => {
    const m = part.trim().match(/^(\d+)(?:\s*(-)\s*(\d*))?$/);
    if (!m) return false;
    const a = Number(m[1]);
    const b = m[2] ? (m[3] ? Number(m[3]) : Infinity) : a;
    return k >= a && k <= b;
  });
}

function applyStep() {
  if (!stage.value) return;
  const s = cur.value + 1;
  stage.value.querySelectorAll("[data-show], [data-hl]").forEach((el) => {
    const sh = el.getAttribute("data-show");
    el.classList.toggle("walk-off", sh != null && !inSteps(sh, s));
    el.classList.toggle("walk-hl", inSteps(el.getAttribute("data-hl"), s));
  });
}

onMounted(() => nextTick(applyStep));
watch(cur, applyStep);
</script>

<template>
  <div class="sg-walk">
    <p class="sg-walk-title">{{ title }}</p>
    <div ref="stage" class="sg-walk-stage">
      <slot />
    </div>
    <div class="sg-walk-caption">
      <b>第 {{ cur + 1 }} 步：</b>{{ steps[cur] }}
    </div>
    <div class="sg-walk-bar">
      <button type="button" class="sg-btn subtle sm" :disabled="cur === 0" @click="cur--">← 上一步</button>
      <span class="sg-walk-count">{{ cur + 1 }} / {{ steps.length }}</span>
      <button type="button" class="sg-btn sm" :disabled="cur === steps.length - 1" @click="cur++">下一步 →</button>
    </div>
  </div>
</template>
