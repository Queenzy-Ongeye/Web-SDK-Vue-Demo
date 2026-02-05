<!-- src/components/ui/select/Select.vue -->
<template>
    <div class="relative" ref="rootRef">
      <!-- Trigger -->
      <button
        ref="triggerRef"
        type="button"
        :disabled="disabled"
        :class="triggerClasses"
        @click="toggle"
        @keydown="onTriggerKeydown"
      >
        <span class="line-clamp-1">
          <slot name="value">
            <!-- default value rendering -->
            <span v-if="selectedLabel">{{ selectedLabel }}</span>
            <span v-else class="text-muted-foreground">{{ placeholder }}</span>
          </slot>
        </span>
  
        <ChevronDown class="h-4 w-4 opacity-50" />
      </button>
  
      <!-- Content -->
      <teleport to="body">
        <div
          v-if="open"
          class="fixed inset-0 z-40"
          @mousedown="onBackdropMouseDown"
        />
        <div
          v-if="open"
          ref="contentRef"
          :class="contentClasses"
          :style="contentStyle"
          role="listbox"
        >
          <div class="max-h-96 overflow-auto p-1">
            <slot />
          </div>
        </div>
      </teleport>
    </div>
  </template>
  
  <script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from "vue";
  import { Check, ChevronDown } from "lucide-vue-next";
  import { cn } from "../../libs/cn.js";
  
  /**
   * Minimal, dependency-free Vue select that matches the shadcn/radix classnames.
   * Exposes subcomponents below (SelectItem, SelectLabel, SelectSeparator, etc).
   *
   * Usage:
   * <Select v-model="value" placeholder="Select...">
   *   <SelectItem value="a">A</SelectItem>
   *   <SelectItem value="b">B</SelectItem>
   * </Select>
   */
  
  type SelectValue = string | number;
  
  const props = withDefaults(
    defineProps<{
      modelValue?: SelectValue | null;
      placeholder?: string;
      disabled?: boolean;
      class?: string;
      triggerClass?: string;
      contentClass?: string;
    }>(),
    {
      modelValue: null,
      placeholder: "Select...",
      disabled: false,
    }
  );
  
  const emit = defineEmits<{
    (e: "update:modelValue", v: SelectValue | null): void;
    (e: "openChange", v: boolean): void;
  }>();
  
  const open = ref(false);
  
  const rootRef = ref<HTMLElement | null>(null);
  const triggerRef = ref<HTMLButtonElement | null>(null);
  const contentRef = ref<HTMLElement | null>(null);
  
  const contentStyle = reactive<Record<string, string>>({});
  
  type ItemRecord = { value: SelectValue; label: string; disabled?: boolean };
  const items = ref<ItemRecord[]>([]);
  
  function registerItem(item: ItemRecord) {
    const idx = items.value.findIndex((i) => i.value === item.value);
    if (idx >= 0) items.value[idx] = item;
    else items.value.push(item);
  
    return () => {
      items.value = items.value.filter((i) => i.value !== item.value);
    };
  }
  
  function selectValue(v: SelectValue, label?: string) {
    emit("update:modelValue", v);
    if (label) {
      // label is derived from registered items anyway; no-op kept for parity
    }
    close();
  }
  
  provide("select:ctx", {
    open,
    modelValue: computed(() => props.modelValue),
    disabled: computed(() => props.disabled),
    registerItem,
    selectValue,
    close,
    CheckIcon: Check, // used by SelectItem
  });
  
  const selectedLabel = computed(() => {
    const v = props.modelValue;
    if (v === null || v === undefined) return "";
    return items.value.find((i) => i.value === v)?.label ?? String(v);
  });
  
  const triggerClasses = computed(() =>
    cn(
      "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1",
      props.triggerClass,
      props.class
    )
  );
  
  const contentClasses = computed(() =>
    cn(
      "absolute z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md",
      "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
      props.contentClass
    )
  );
  
  function positionContent() {
    const t = triggerRef.value;
    const c = contentRef.value;
    if (!t || !c) return;
  
    const rect = t.getBoundingClientRect();
    const top = rect.bottom + 4; // translate-y-1 equivalent
    const left = rect.left;
  
    contentStyle.top = `${Math.round(top)}px`;
    contentStyle.left = `${Math.round(left)}px`;
    contentStyle.width = `${Math.round(rect.width)}px`;
    contentStyle.position = "fixed";
    contentStyle.zIndex = "50";
  }
  
  function openMenu() {
    if (props.disabled) return;
    open.value = true;
    emit("openChange", true);
    queueMicrotask(() => positionContent());
  }
  
  function close() {
    open.value = false;
    emit("openChange", false);
  }
  
  function toggle() {
    if (open.value) close();
    else openMenu();
  }
  
  function onBackdropMouseDown() {
    close();
  }
  
  function onTriggerKeydown(e: KeyboardEvent) {
    if (props.disabled) return;
  
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      e.preventDefault();
      if (!open.value) openMenu();
      else focusFirstEnabledItem();
    }
  
    if (e.key === "Escape") {
      if (open.value) {
        e.preventDefault();
        close();
      }
    }
  }
  
  function focusFirstEnabledItem() {
    const el = contentRef.value?.querySelector<HTMLElement>("[data-select-item='true']:not([data-disabled='true'])");
    el?.focus();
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
    if (!open.value) return;
    positionContent();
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
  
  watch(open, (v) => {
    if (v) queueMicrotask(() => positionContent());
  });
  </script>
  