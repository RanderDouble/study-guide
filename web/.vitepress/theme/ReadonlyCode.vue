<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, lineNumbers } from "@codemirror/view";
import { defaultHighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";

const props = defineProps<{
  code: string;
}>();

const { isDark } = useData();
const host = ref<HTMLElement | null>(null);
const themeCompartment = new Compartment();
let view: EditorView | null = null;

const lightTheme = EditorView.theme({
  "&": { backgroundColor: "var(--vp-c-bg)", color: "var(--vp-c-text-1)" },
  ".cm-gutters": {
    backgroundColor: "var(--vp-c-bg-soft)",
    color: "var(--vp-c-text-3)",
    borderRight: "1px solid var(--vp-c-divider)",
  },
});

function themeExt() {
  return isDark.value ? [oneDark] : [lightTheme, syntaxHighlighting(defaultHighlightStyle)];
}

function mount() {
  view?.destroy();
  view = null;
  if (!host.value) return;
  const state = EditorState.create({
    doc: props.code,
    extensions: [
      lineNumbers(),
      EditorView.lineWrapping,
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
      cpp(),
      themeCompartment.of(themeExt()),
    ],
  });
  view = new EditorView({ state, parent: host.value });
}

onMounted(mount);

watch(() => props.code, mount);

watch(isDark, () => {
  if (view) view.dispatch({ effects: themeCompartment.reconfigure(themeExt()) });
});

onBeforeUnmount(() => {
  view?.destroy();
  view = null;
});
</script>

<template>
  <div ref="host" class="sg-ro-code" />
</template>
