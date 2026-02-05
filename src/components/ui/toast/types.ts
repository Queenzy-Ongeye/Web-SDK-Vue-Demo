export type ToastVariant = "default" | "destructive";

export type ToastProps = {
  open?: boolean;
  defaultOpen?: boolean;
  duration?: number;
  // radix-vue uses v-model:open; we allow onOpenChange for compatibility
  onOpenChange?: (open: boolean) => void;

  variant?: ToastVariant;
  class?: string;
};

export type ToastActionElement = unknown;
