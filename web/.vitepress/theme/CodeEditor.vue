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
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  type Completion,
  type CompletionContext,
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

const C_BASE_KEYWORDS: Completion[] = [
  { label: "uint64_t", type: "type", detail: "type" },
  { label: "uint32_t", type: "type", detail: "type" },
  { label: "int64_t", type: "type", detail: "type" },
  { label: "size_t", type: "type", detail: "type" },
  { label: "bool", type: "type", detail: "type" },
  { label: "true", type: "constant", detail: "bool" },
  { label: "false", type: "constant", detail: "bool" },
  { label: "NULL", type: "constant", detail: "ptr" },
  { label: "struct", type: "keyword" },
  { label: "return", type: "keyword" },
  { label: "while", type: "keyword" },
  { label: "for", type: "keyword" },
  { label: "if", type: "keyword" },
  { label: "else", type: "keyword" },
  { label: "continue", type: "keyword" },
  { label: "break", type: "keyword" },
  { label: "sizeof", type: "keyword" },
  { label: "const", type: "keyword" },
  { label: "void", type: "keyword" },
];

interface ParsedSymbols {
  structFields: Map<string, Completion[]>;
  allFields: Completion[];
  varToStruct: Map<string, string>;
  globals: Completion[];
}

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");
}

function parseCSymbols(source: string): ParsedSymbols {
  const clean = stripComments(source);
  const structFields = new Map<string, Completion[]>();
  const allFieldsMap = new Map<string, Completion>();
  const varToStruct = new Map<string, string>();
  const globalsMap = new Map<string, Completion>();

  const addGlobal = (c: Completion) => {
    if (!globalsMap.has(c.label)) globalsMap.set(c.label, c);
  };

  // 1. 解析 struct <Name> { ... }; 内部字段
  for (const m of clean.matchAll(/\bstruct\s+([A-Za-z_]\w*)\s*\{([^}]*)\}/g)) {
    const sname = m[1];
    const body = m[2];
    const fields: Completion[] = [];
    for (const stmt of body.split(";")) {
      const s = stmt.trim();
      if (!s) continue;
      const fm = s.match(/^(.+?)\s+([*\sA-Za-z_]\w*(?:\s*\[\s*[^\]]*\s*\])?(?:\s*,\s*[*\sA-Za-z_]\w*(?:\s*\[\s*[^\]]*\s*\])?)*)$/);
      if (!fm) continue;
      const baseType = fm[1].replace(/\s+/g, " ").trim();
      for (const part of fm[2].split(",")) {
        const nm = part.match(/([A-Za-z_]\w*)(?:\s*\[[^\]]*\])?\s*$/);
        if (!nm) continue;
        const fname = nm[1];
        const comp: Completion = { label: fname, type: "property", detail: baseType, boost: 20 };
        fields.push(comp);
        if (!allFieldsMap.has(fname)) allFieldsMap.set(fname, comp);
      }
    }
    structFields.set(sname, fields);
    addGlobal({ label: sname, type: "type", detail: "struct" });
  }

  // 2. 解析变量/参数到 struct 类型的映射（支持 *idle, *current / *task[] / const struct pte pt[]）
  for (const m of clean.matchAll(/\bstruct\s+([A-Za-z_]\w*)\s+([*\sA-Za-z_]\w*(?:\s*\[\s*[^\]]*\s*\])?(?:\s*(?:=\s*[^,;)]+)?\s*,\s*[*\sA-Za-z_]\w*(?:\s*\[\s*[^\]]*\s*\])?(?:\s*=\s*[^,;)]+)?)*)/g)) {
    const sname = m[1];
    const decls = m[2];
    for (const part of decls.split(",")) {
      const left = part.split("=")[0].trim();
      // 跳过函数名（如 struct task_struct *q_pop(void)）
      if (left.includes("(")) continue;
      const nm = left.match(/([A-Za-z_]\w*)(?:\s*\[[^\]]*\])?\s*$/);
      if (!nm) continue;
      const vname = nm[1];
      if (vname === sname) continue;
      varToStruct.set(vname, sname);
      addGlobal({ label: vname, type: "variable", detail: `struct ${sname}`, boost: 10 });
    }
  }

  // 3. 解析 enum { A, B, C } 常量
  for (const m of clean.matchAll(/\benum\b[^{;]*\{([^}]*)\}/g)) {
    for (const part of m[1].split(",")) {
      const nm = part.trim().match(/^([A-Za-z_]\w*)/);
      if (nm) addGlobal({ label: nm[1], type: "constant", detail: "enum", boost: 12 });
    }
  }

  // 4. 解析 #define 宏常量
  for (const m of clean.matchAll(/#\s*define\s+([A-Za-z_]\w*)/g)) {
    addGlobal({ label: m[1], type: "constant", detail: "macro", boost: 12 });
  }

  // 5. 解析函数声明（如 extern void switch_to(struct task_struct *next);）
  for (const m of clean.matchAll(/\b(?:extern\s+)?(?:const\s+)?(?:struct\s+[A-Za-z_]\w*|[A-Za-z_]\w*)\s*\*?\s*([A-Za-z_]\w*)\s*\(([^;{}]*)\)\s*[;{]/g)) {
    const fn = m[1];
    if (["if", "for", "while", "switch", "return", "sizeof"].includes(fn)) continue;
    const args = m[2].replace(/\s+/g, " ").trim();
    addGlobal({
      label: fn,
      type: "function",
      detail: `(${args === "void" ? "" : args})`,
      apply: args === "void" || args === "" ? `${fn}()` : fn,
      boost: 14,
    });
  }

  // 6. 解析其余全局/局部变量（extern int nr_tasks; 等）
  for (const m of clean.matchAll(/\b(?:extern\s+)?(?:const\s+)?(int|uint64_t|uint32_t|size_t|bool|sem_t)\s+([*\sA-Za-z_]\w*(?:\s*\[[^\]]*\])?(?:\s*,\s*[*\sA-Za-z_]\w*(?:\s*\[[^\]]*\])?)*)\s*[;,=)]/g)) {
    const tname = m[1];
    for (const part of m[2].split(",")) {
      const nm = part.trim().match(/([A-Za-z_]\w*)(?:\s*\[[^\]]*\])?\s*$/);
      if (nm && !globalsMap.has(nm[1])) {
        addGlobal({ label: nm[1], type: "variable", detail: tname, boost: 8 });
      }
    }
  }

  return {
    structFields,
    allFields: Array.from(allFieldsMap.values()),
    varToStruct,
    globals: Array.from(globalsMap.values()),
  };
}

function cCompletionSource(ctx: CompletionContext) {
  const fullSource = `${props.readonlyPrefix || ""}\n${ctx.state.doc.toString()}`;
  const sym = parseCSymbols(fullSource);

  // 优先处理结构体成员访问：cur-> / task[i]-> / pt[p]. / entries[pos].
  const line = ctx.state.doc.lineAt(ctx.pos);
  const before = line.text.slice(0, ctx.pos - line.from);
  const memberMatch = before.match(/([A-Za-z_]\w*)(?:\s*\[[^\]]*\])?\s*(?:->|\.)\s*([A-Za-z_]\w*)?$/);
  if (memberMatch) {
    const lhsVar = memberMatch[1];
    const fieldPrefix = memberMatch[2] || "";
    const sname = sym.varToStruct.get(lhsVar);
    const options = (sname && sym.structFields.get(sname)) || sym.allFields;
    if (!options.length) return null;
    return {
      from: ctx.pos - fieldPrefix.length,
      options,
      validFor: /^[A-Za-z_]\w*$/,
    };
  }

  // 普通标识符补全
  const word = ctx.matchBefore(/[A-Za-z_]\w*/);
  if (!word || (word.from === word.to && !ctx.explicit)) return null;

  const merged = new Map<string, Completion>();
  for (const g of sym.globals) merged.set(g.label, g);
  for (const k of C_BASE_KEYWORDS) {
    if (!merged.has(k.label)) merged.set(k.label, k);
  }
  // 补充当前文档里刚写的局部变量名
  for (const m of stripComments(ctx.state.doc.toString()).matchAll(/\b([A-Za-z_]\w{1,})\b/g)) {
    const w = m[1];
    if (w !== word.text && !merged.has(w)) {
      merged.set(w, { label: w, type: "variable", boost: 2 });
    }
  }
  merged.delete(word.text);

  return {
    from: word.from,
    options: Array.from(merged.values()),
    validFor: /^[A-Za-z_]\w*$/,
  };
}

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
        override: [cCompletionSource],
        activateOnTyping: true,
        maxRenderedOptions: 12,
        icons: true,
      }),
      keymap.of([
        { key: "Tab", run: acceptCompletion },
        ...completionKeymap,
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...historyKeymap,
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
      <span>{{ (lang || "c").toUpperCase() }} 编辑器 · Tab 补全 / 成员自动提示（-> / .）</span>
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
