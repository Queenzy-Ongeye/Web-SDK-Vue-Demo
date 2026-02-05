// context.ts
import { Ref, ComputedRef } from "vue";

export type SelectValueType = string | number;

export interface ItemRecord {
  value: SelectValueType;
  label: string;
  disabled?: boolean;
}

export interface SelectCtx {
  open: Ref<boolean>;
  modelValue: ComputedRef<SelectValueType | null>;
  disabled: ComputedRef<boolean>;
  triggerRef: Ref<HTMLElement | null>;
  contentRef: Ref<HTMLElement | null>;
  contentStyle: Record<string, string>;
  items: Ref<ItemRecord[]>;
  registerItem: (item: ItemRecord) => () => void;
  selectValue: (v: SelectValueType) => void;
  openMenu: () => void;
  close: () => void;
  toggle: () => void;
  positionContent: () => void;
  selectedLabel: ComputedRef<string>;
  CheckIcon: any;
}

export const SELECT_CTX_KEY = Symbol("SELECT_CTX");

// Helper to use in children
import { inject } from "vue";
export function useSelectContext() {
  const ctx = inject<SelectCtx>(SELECT_CTX_KEY);
  if (!ctx) throw new Error("Select components must be used within <Select>");
  return ctx;
}
