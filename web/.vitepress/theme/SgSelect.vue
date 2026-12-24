<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

export interface DropdownOption {
  value: string;
  label: string;
  count?: number;
}

const props = defineProps<{
  modelValue: string;
  options: DropdownOption[];
  ariaLabel?: string;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const open = ref(false);
const rootEl = ref<HTMLElement | null>(null);
const uid = Math.random().toString(36).slice(2);

const currentLabel = computed(
  () => props.options.find((o) => o.value === props.modelValue)?.label ?? props.options[0]?.label ?? ""
);

function toggle() {
  const next = !open.value;
  open.value = next;
  if (next && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sg-dd-open", { detail: uid }));
  }
}

function choose(val: string) {
  emit("update:modelValue", val);
  open.value = false;
}

function onDocClick(e: MouseEvent) {
  if (!open.value) return;
  if (rootEl.value && !rootEl.value.contains(e.target as Node)) {
    open.value = false;
  }
}

function onOtherOpen(e: Event) {
  if ((e as CustomEvent).detail !== uid) open.value = false;
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape" && open.value) open.value = false;
}

onMounted(() => {
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("sg-dd-open", onOtherOpen);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", onDocClick);
  document.removeEventListener("keydown", onKeydown);
  window.removeEventListener("sg-dd-open", onOtherOpen);
});
</script>

<template>
  <div ref="rootEl" class="sg-dd" :class="{ open }">
    <button
      type="button"
      class="sg-dd-trigger"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggle"
    >
      <span class="sg-dd-text">{{ currentLabel }}</span>
      <svg class="sg-dd-arrow" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2.5 4.25L6 7.75L9.5 4.25" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <div v-if="open" class="sg-dd-menu" role="listbox">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        role="option"
        class="sg-dd-item"
        :class="{ active: opt.value === modelValue }"
        :aria-selected="opt.value === modelValue"
        @click="choose(opt.value)"
      >
        <span class="sg-dd-item-label">{{ opt.label }}</span>
        <span class="sg-dd-item-right">
          <span v-if="opt.count != null" class="sg-dd-item-num">{{ opt.count }}</span>
          <svg v-if="opt.value === modelValue" class="sg-dd-check" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.2 6.3L4.8 8.8L9.8 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </button>
    </div>
  </div>
</template>
