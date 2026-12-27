<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";

const props = defineProps<{ rootB64: string }>();
const { isDark } = useData();
const svgRef = ref<SVGSVGElement | null>(null);
const errMsg = ref("");
const folded = ref(false);

let mm: any = null;
let parsedRoot: any = null;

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
        autoFit: false,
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
    // 禁用 d3-zoom 双击放大，避免连续点击节点折叠/展开时误触发缩放
    mm?.svg?.on?.("dblclick.zoom", null);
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
  folded.value = !folded.value;
  setFoldDepth(parsedRoot, 0, folded.value ? 1 : 99);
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
    <svg ref="svgRef" class="sg-markmap-svg" />
    <div class="sg-mm-dock" role="toolbar" aria-label="思维导图控制">
      <button type="button" class="sg-mm-icon" title="放大" aria-label="放大" @click="zoomBy(1.2)">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <path d="M8 3.5v9M3.5 8h9" />
        </svg>
      </button>
      <button type="button" class="sg-mm-icon" title="缩小" aria-label="缩小" @click="zoomBy(0.84)">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
          <path d="M3.5 8h9" />
        </svg>
      </button>
      <span class="sg-mm-sep" aria-hidden="true" />
      <button
        type="button"
        class="sg-mm-icon"
        :title="folded ? '全部展开' : '折叠分支'"
        :aria-label="folded ? '全部展开' : '折叠分支'"
        @click="toggleFoldAll"
      >
        <svg v-if="folded" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 6l3-3 3 3M5 10l3 3 3-3" />
        </svg>
        <svg v-else viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 4l3 3 3-3M5 12l3-3 3 3" />
        </svg>
      </button>
      <button type="button" class="sg-mm-icon" title="重置居中" aria-label="重置居中" @click="fitView">
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2.5 6V3.5A1 1 0 0 1 3.5 2.5H6M10 2.5h2.5a1 1 0 0 1 1 1V6M13.5 10v2.5a1 1 0 0 1-1 1H10M6 13.5H3.5a1 1 0 0 1-1-1V10" />
          <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      </button>
    </div>
    <p v-if="errMsg" style="color: var(--sg-bad); font-size: 13px; padding: 8px 12px">思维导图渲染失败：{{ errMsg }}</p>
  </div>
</template>
