<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";

const props = defineProps<{ rootB64: string }>();
const { isDark } = useData();
const svgRef = ref<SVGSVGElement | null>(null);
const errMsg = ref("");

let mm: any = null;
let parsedRoot: any = null;
let allFolded = false;

const LIGHT_PALETTE = ["#4f46e5", "#0284c7", "#059669", "#d97706", "#db2777", "#7c3aed"];
const DARK_PALETTE = ["#818cf8", "#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#a78bfa"];

function decodeRoot(b64: string) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder("utf-8").decode(bytes));
}

function getColor(node: any): string {
  const pal = isDark.value ? DARK_PALETTE : LIGHT_PALETTE;
  const idx = (node?.state?.path || "").split(".").map(Number)[1];
  if (Number.isFinite(idx) && idx > 0) return pal[(idx - 1) % pal.length];
  return pal[0];
}

function setFoldDepth(node: any, depth: number, maxOpen: number) {
  if (!node) return;
  if (node.children?.length) {
    node.payload = { ...(node.payload || {}), fold: depth >= maxOpen ? 1 : 0 };
    node.children.forEach((c: any) => setFoldDepth(c, depth + 1, maxOpen));
  }
}

async function mountMarkmap() {
  if (!svgRef.value || typeof window === "undefined") return;
  errMsg.value = "";
  try {
    const { Markmap } = await import("markmap-view");
    parsedRoot = decodeRoot(props.rootB64);
    mm = Markmap.create(
      svgRef.value,
      {
        autoFit: true,
        duration: 260,
        maxWidth: 360,
        paddingX: 14,
        spacingHorizontal: 64,
        spacingVertical: 10,
        fitRatio: 0.92,
        pan: true,
        zoom: true,
        scrollForPan: false,
        color: getColor,
      },
      parsedRoot
    );
    // 字体和 KaTeX 布局稳定后再 fit 一次，确保首次完整居中
    setTimeout(() => mm?.fit?.(), 120);
  } catch (e: any) {
    errMsg.value = String(e?.message || e);
  }
}

function fitView() {
  mm?.fit?.();
}

function zoomBy(factor: number) {
  mm?.rescale?.(factor);
}

function toggleFoldAll() {
  if (!mm || !parsedRoot) return;
  allFolded = !allFolded;
  setFoldDepth(parsedRoot, 0, allFolded ? 1 : 99);
  mm.setData(parsedRoot);
  setTimeout(() => mm?.fit?.(), 280);
}

watch(isDark, () => {
  if (!mm) return;
  mm.setOptions({ color: getColor });
  mm.renderData();
});

onMounted(mountMarkmap);
onBeforeUnmount(() => {
  mm?.destroy?.();
  mm = null;
});
</script>

<template>
  <div class="sg-markmap" :class="{ dark: isDark }">
    <div class="sg-markmap-bar">
      <span class="sg-markmap-tip">点击节点圆点可折叠 / 展开 · 支持拖拽与缩放</span>
      <span class="sg-markmap-acts">
        <button type="button" class="sg-pill" @click="zoomBy(1.2)">＋ 放大</button>
        <button type="button" class="sg-pill" @click="zoomBy(0.84)">－ 缩小</button>
        <button type="button" class="sg-pill" @click="toggleFoldAll">折叠 / 展开</button>
        <button type="button" class="sg-pill" @click="fitView">居中适应</button>
      </span>
    </div>
    <svg ref="svgRef" class="sg-markmap-svg" />
    <p v-if="errMsg" style="color: var(--sg-bad); font-size: 13px; padding: 8px 12px">思维导图渲染失败：{{ errMsg }}</p>
  </div>
</template>
