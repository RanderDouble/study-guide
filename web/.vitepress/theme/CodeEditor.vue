<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import { Compartment, EditorState } from "@codemirror/state";
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import {
  bracketMatching,
  defaultHighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completeFromList,
  completionKeymap,
} from "@codemirror/autocomplete";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";

const props = defineProps<{
  modelValue: string;
  lang?: string;
  readonlyPrefix?: string;
  starter?: string;
  savedHint?: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", val: string): void;
  (e: "save"): void;
}>();

const { isDark } = useData();
const prefixHost = ref<HTMLElement | null>(null);
const host = ref<HTMLElement | null>(null);
const themeCompartment = new Compartment();
const prefixThemeCompartment = new Compartment();
let prefixView: EditorView | null = null;
let view: EditorView | null = null;
let updatingFromProp = false;

const C_HINTS = [
  "uint64_t", "uint32_t", "int64_t", "size_t", "uintptr_t", "bool", "true", "false", "NULL",
  "struct", "typedef", "sizeof", "return", "while", "for", "if", "else", "continue", "break",
  "switch", "case", "default", "const", "static", "void", "inline",
  "TASK_RUNNING", "TASK_READY", "TASK_BLOCKED", "TASK_TERMINATED",
  "PTE_V", "PTE_R", "PTE_W", "PTE_X",
  "PGSIZE", "PA2VA_OFFSET", "schedule()", "switch_to()", "kalloc()", "block_current()", "wakeup()",
].map((label) => ({ label, type: label.endsWith("()") ? "function" : label === label.toUpperCase() ? "constant" : "keyword" }));

const lightTheme = EditorView.theme({
  "&": { backgroundColor: "var(--vp-c-bg)", color: "var(--vp-c-text-1)" },
  ".cm-gutters": {
    backgroundColor: "var(--vp-c-bg-soft)",
    color: "var(--vp-c-text-3)",
    borderRight: "1px solid var(--vp-c-divider)",
  },
  ".cm-activeLine": { backgroundColor: "rgba(59, 130, 246, 0.06)" },
  ".cm-activeLineGutter": { backgroundColor: "rgba(59, 130, 246, 0.1)" },
});

const readonlyLightTheme = EditorView.theme({
  "&": { backgroundColor: "var(--vp-c-bg-soft)", color: "var(--vp-c-text-2)" },
  ".cm-gutters": {
    backgroundColor: "var(--vp-c-bg-alt)",
    color: "var(--vp-c-text-3)",
    borderRight: "1px solid var(--vp-c-divider)",
  },
});

function themeExt() {
  return isDark.value ? [oneDark] : [lightTheme, syntaxHighlighting(defaultHighlightStyle)];
}

function prefixThemeExt() {
  return isDark.value ? [oneDark] : [readonlyLightTheme, syntaxHighlighting(defaultHighlightStyle)];
}

function mountPrefix() {
  prefixView?.destroy();
  prefixView = null;
  if (!prefixHost.value || !props.readonlyPrefix) return;
  const state = EditorState.create({
    doc: props.readonlyPrefix,
    extensions: [
      lineNumbers(),
      EditorView.lineWrapping,
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
      cpp(),
      prefixThemeCompartment.of(prefixThemeExt()),
    ],
  });
  prefixView = new EditorView({ state, parent: prefixHost.value });
}

onMounted(() => {
  mountPrefix();
  if (!host.value) return;
  const state = EditorState.create({
    doc: props.modelValue,
    extensions: [
      lineNumbers(),
      EditorView.lineWrapping,
      highlightActiveLine(),
      highlightActiveLineGutter(),
      history(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      cpp(),
      autocompletion({
        override: [
          completeFromList(C_HINTS),
          // 自动提取只读框架代码与当前作答区中的标识符作为补全建议
          (ctx) => {
            const word = ctx.matchBefore(/[A-Za-z_]\w*/);
            if (!word || (word.from === word.to && !ctx.explicit)) return null;
            const text = `${props.readonlyPrefix || ""}\n${ctx.state.doc.toString()}`;
            const seen = new Set<string>();
            const opts: { label: string; type: string }[] = [];
            for (const m of text.matchAll(/\b[A-Za-z_]\w{2,}\b/g)) {
              const w = m[0];
              if (w !== word.text && !seen.has(w)) {
                seen.add(w);
                opts.push({ label: w, type: "variable" });
              }
            }
            return { from: word.from, options: opts };
          },
        ],
      }),
      keymap.of([
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...historyKeymap,
        ...completionKeymap,
        indentWithTab,
        {
          key: "Mod-s",
          run: () => {
            emit("save");
            return true;
          },
        },
      ]),
      themeCompartment.of(themeExt()),
      EditorView.updateListener.of((u) => {
        if (u.docChanged && !updatingFromProp) {
          emit("update:modelValue", u.state.doc.toString());
        }
      }),
    ],
  });
  view = new EditorView({ state, parent: host.value });
});

watch(
  () => props.readonlyPrefix,
  () => {
    mountPrefix();
  }
);

watch(
  () => props.modelValue,
  (val) => {
    if (!view) return;
    const cur = view.state.doc.toString();
    if (val !== cur) {
      updatingFromProp = true;
      view.dispatch({ changes: { from: 0, to: cur.length, insert: val } });
      updatingFromProp = false;
    }
  }
);

watch(isDark, () => {
  if (view) {
    view.dispatch({ effects: themeCompartment.reconfigure(themeExt()) });
  }
  if (prefixView) {
    prefixView.dispatch({ effects: prefixThemeCompartment.reconfigure(prefixThemeExt()) });
  }
});

onBeforeUnmount(() => {
  prefixView?.destroy();
  prefixView = null;
  view?.destroy();
  view = null;
});

function resetStarter() {
  if (props.starter != null) {
    emit("update:modelValue", props.starter);
    emit("save");
  }
}
</script>

<template>
  <div class="sg-editor-wrap">
    <div class="sg-editor-bar">
      <span>{{ (lang || "c").toUpperCase() }} 编辑器 · 支持高亮 / 括号闭合 / 自动补全（Ctrl+Space）</span>
      <span style="display: inline-flex; gap: 6px; align-items: center">
        <span v-if="savedHint" style="color: var(--sg-ok)">{{ savedHint }}</span>
        <button v-if="starter" type="button" class="sg-btn subtle sm" @click="resetStarter">重置骨架</button>
        <button type="button" class="sg-btn sm" @click="emit('save')">保存代码</button>
      </span>
    </div>
    <template v-if="readonlyPrefix">
      <div class="sg-editor-subbar">已有框架代码（只读）</div>
      <div ref="prefixHost" class="sg-cm-prefix" />
      <div class="sg-editor-subbar editable">在下方补全函数</div>
    </template>
    <div ref="host" class="sg-cm-host" />
  </div>
</template>
