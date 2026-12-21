<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useData } from "vitepress";

const props = defineProps<{ codeB64: string }>();
const { isDark } = useData();
const host = ref<HTMLElement | null>(null);
const errMsg = ref("");

function decodeB64(b64: string): string {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

async function renderDiagram() {
  if (!host.value || typeof window === "undefined") return;
  errMsg.value = "";
  try {
    const mermaid = (await import("mermaid")).default;
    mermaid.initialize({
      startOnLoad: false,
      theme: isDark.value ? "dark" : "default",
      securityLevel: "loose",
      fontFamily: "var(--vp-font-family-base)",
    });
    const code = decodeB64(props.codeB64).trim();
    const id = "mmd-" + Math.random().toString(36).slice(2, 10);
    const { svg } = await mermaid.render(id, code);
    host.value.innerHTML = svg;
  } catch (e: any) {
    errMsg.value = String(e?.message || e);
  }
}

onMounted(renderDiagram);
watch(isDark, renderDiagram);
</script>

<template>
  <div class="sg-mermaid">
    <div ref="host" />
    <p v-if="errMsg" style="color: var(--sg-bad); font-size: 13px">Mermaid 渲染失败：{{ errMsg }}</p>
  </div>
</template>
