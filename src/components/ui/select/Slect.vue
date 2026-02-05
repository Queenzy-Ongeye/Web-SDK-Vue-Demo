<template>
  <div class="relative" ref="rootRef">
    <slot />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  reactive,
  ref,
  watch,
} from "vue";
import { Check } from "lucide-vue-next";
import type { ItemRecord, SelectCtx, SelectValueType } from "./context";
import { SELECT_CTX_KEY } from "./context";

const props = withDefaults(
  defineProps<{
    modelValue?: SelectValueType | null;
    placeholder?: string;
    disabled?: boolean;
  }>(),
  {
    modelValue: null,
    placeholder: "Select...",
    disabled: false,
  }
);

const emit = defineEmits<{
  (e: "update:modelValue", v: SelectValueType | null): void;
  (e: "openChange", v: boolean): void;
}>();

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);

const open = ref(false);
const items = ref<ItemRecord[]>([]);
const contentStyle = reactive<Record<string, string>>({});

function registerItem(item: ItemRecord) {
  const idx = items.value.findIndex((i) => i.value === item.value);
  if (idx >= 0) items.value[idx] = item;
  else items.value.push(item);

  return () => {
    items.value = items.value.filter((i) => i.value !== item.value);
  };
}

const selectedLabel = computed(() => {
  const v = props.modelValue;
  if (v == null) return "";
  return items.value.find((i) => i.value === v)?.label ?? String(v);
});

function positionContent() {
  const t = triggerRef.value;
  const c = contentRef.value;
  if (!t || !c) return;

  const rect = t.getBoundingClientRect();
  contentStyle.top = `${Math.round(rect.bottom + 4)}px`;
  contentStyle.left = `${Math.round(rect.left)}px`;
  contentStyle.width = `${Math.round(rect.width)}px`;
  contentStyle.position = "fixed";
  contentStyle.zIndex = "50";
}

function openMenu() {
  if (props.disabled) return;
  open.value = true;
  emit("openChange", true);
  queueMicrotask(positionContent);
}

function close() {
  open.value = false;
  emit("openChange", false);
}

function toggle() {
  open.value ? close() : openMenu();
}

function selectValue(v: SelectValueType) {
  emit("update:modelValue", v);
  close();
}

function onDocKeydown(e: KeyboardEvent) {
  if (!open.value) return;
  if (e.key === "Escape") {
    e.preventDefault();
    close();
    triggerRef.value?.focus();
  }
}

function onResize() {
  if (open.value) positionContent();
}

onMounted(() => {
  document.addEventListener("keydown", onDocKeydown);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", onResize, true);
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", onDocKeydown);
  window.removeEventListener("resize", onResize);
  window.removeEventListener("scroll", onResize, true);
});

watch(open, (v) => v && queueMicrotask(positionContent));

// Replace your 'const ctx = computed...' block with this:
const ctx: SelectCtx = {
  open,
  modelValue: computed(() => props.modelValue),
  disabled: computed(() => props.disabled),

  triggerRef,
  contentRef,
  contentStyle,

  items,
  registerItem,

  selectValue,

  openMenu,
  close,
  toggle,

  positionContent,

  selectedLabel,

  CheckIcon: Check,
};

// Provide the object directly
provide(SELECT_CTX_KEY, ctx);
</script>
