<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import { renderMermaidSVG } from "beautiful-mermaid";

const props = defineProps<{ codeB64: string }>();
const { isDark } = useData();
const host = ref<HTMLElement | null>(null);
const errMsg = ref("");

function decodeB64(b64: string): string {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

// 与 VitePress 浅色/深色语义配色保持统一，视觉柔和、对比清晰
function bmOptions(dark: boolean) {
  return dark
    ? {
        bg: "#1b1b1f",
        fg: "#e5e7eb",
        line: "#6b7280",
        accent: "#818cf8",
        muted: "#9ca3af",
        surface: "#24262d",
        border: "#3f4350",
        font: "IBM Plex Sans, Noto Sans SC, PingFang SC, system-ui, sans-serif",
        padding: 28,
        nodeSpacing: 28,
        layerSpacing: 46,
        transparent: true,
      }
    : {
        bg: "#ffffff",
        fg: "#1f2937",
        line: "#94a3b8",
        accent: "#4f46e5",
        muted: "#64748b",
        surface: "#f8fafc",
        border: "#cbd5e1",
        font: "IBM Plex Sans, Noto Sans SC, PingFang SC, system-ui, sans-serif",
        padding: 28,
        nodeSpacing: 28,
        layerSpacing: 46,
        transparent: true,
      };
}

// 检测是否为 beautiful-mermaid 支持的 6 类图（其余冷门图自动回退到样式隔离后的原生 Mermaid）
function isSupportedByBeautiful(code: string): boolean {
  const first = code
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith("%%"));
  if (!first) return false;
  return /^(flowchart|graph|stateDiagram(-v2)?|sequenceDiagram|classDiagram|erDiagram|xychart-beta)\b/i.test(first);
}

// 修正 beautiful-mermaid 对 CJK 宽字符的文本宽度估算，防止中文文字贴边或轻度溢出节点边框
function fixCjkOverflow(container: HTMLElement) {
  const svg = container.querySelector("svg");
  if (!svg) return;
  svg.querySelectorAll("g.node").forEach((node) => {
    const rect = node.querySelector("rect, polygon");
    const texts = Array.from(node.querySelectorAll("text"));
    if (!rect || rect.tagName.toLowerCase() !== "rect" || !texts.length) return;
    let maxW = 0;
    for (const t of texts) {
      try {
        const w = (t as SVGTextElement).getComputedTextLength();
        if (w > maxW) maxW = w;
      } catch {}
    }
    const curW = parseFloat(rect.getAttribute("width") || "0");
    const pad = 28;
    if (maxW + pad > curW && curW > 0) {
      const nextW = Math.ceil(maxW + pad);
      const dx = (nextW - curW) / 2;
      const curX = parseFloat(rect.getAttribute("x") || "0");
      rect.setAttribute("x", String(curX - dx));
      rect.setAttribute("width", String(nextW));
    }
  });
  // 重新计算内容边界，防止扩宽后的边缘被 viewBox 裁掉
  try {
    const bb = svg.getBBox();
    if (bb && bb.width > 0 && bb.height > 0) {
      const m = 18;
      svg.setAttribute("viewBox", `${bb.x - m} ${bb.y - m} ${bb.width + m * 2} ${bb.height + m * 2}`);
      svg.setAttribute("width", String(Math.ceil(bb.width + m * 2)));
      svg.setAttribute("height", String(Math.ceil(bb.height + m * 2)));
    }
  } catch {}
}

async function renderFallbackMermaid(code: string) {
  const mermaid = (await import("mermaid")).default;
  const dark = isDark.value;
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    securityLevel: "loose",
    fontFamily: "IBM Plex Sans, Noto Sans SC, PingFang SC, system-ui, sans-serif",
    flowchart: {
      htmlLabels: true,
      curve: "basis",
      padding: 16,
      nodeSpacing: 36,
      rankSpacing: 52,
      wrappingWidth: 320,
    },
    themeVariables: dark
      ? {
          darkMode: true,
          background: "#1b1b1f",
          primaryColor: "#24262d",
          primaryTextColor: "#e5e7eb",
          primaryBorderColor: "#4f5565",
          lineColor: "#818cf8",
          secondaryColor: "#2d2a36",
          tertiaryColor: "#1f232b",
          fontSize: "14px",
        }
      : {
          darkMode: false,
          background: "#ffffff",
          primaryColor: "#f8fafc",
          primaryTextColor: "#1f2937",
          primaryBorderColor: "#94a3b8",
          lineColor: "#4f46e5",
          secondaryColor: "#eef2ff",
          tertiaryColor: "#f1f5f9",
          fontSize: "14px",
        },
  });
  const id = "mmd-" + Math.random().toString(36).slice(2, 10);
  const { svg } = await mermaid.render(id, code);
  if (host.value) host.value.innerHTML = svg;
}

async function renderDiagram() {
  if (!host.value || typeof window === "undefined") return;
  errMsg.value = "";
  const code = decodeB64(props.codeB64).trim();
  if (!code) return;

  if (isSupportedByBeautiful(code)) {
    try {
      // 去掉外部 Google Fonts @import，直接使用本地字体栈避免字体跳变和离线阻塞
      const rawSvg = renderMermaidSVG(code, bmOptions(isDark.value)).replace(
        /@import\s+url\([^)]+\);?/g,
        ""
      );
      host.value.innerHTML = rawSvg;
      requestAnimationFrame(() => {
        if (host.value) fixCjkOverflow(host.value);
      });
      return;
    } catch {
      // 解析不支持的扩展语法时自动回退到原生 Mermaid
    }
  }

  try {
    await renderFallbackMermaid(code);
  } catch (e: any) {
    errMsg.value = String(e?.message || e);
  }
}

onMounted(renderDiagram);
watch(isDark, renderDiagram);
</script>

<template>
  <div class="sg-mermaid">
    <div ref="host" class="sg-mermaid-host" />
    <p v-if="errMsg" style="color: var(--sg-bad); font-size: 13px">图表渲染失败：{{ errMsg }}</p>
  </div>
</template>
