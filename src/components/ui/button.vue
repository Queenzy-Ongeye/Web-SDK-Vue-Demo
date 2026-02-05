<!-- src/components/ui/button/Button.vue -->
<template>
    <!-- If asChild=true, render the default slot only (expects parent to provide the element) -->
    <slot v-if="asChild" />
  
    <!-- Otherwise render a native button -->
    <button
      v-else
      ref="btnRef"
      :type="type"
      :class="classes"
      v-bind="attrs"
    >
      <slot />
    </button>
  </template>
  
  <script setup lang="ts">
  import { computed, ref, useAttrs, watchEffect } from "vue";
  import { cva, type VariantProps } from "class-variance-authority";
  import { cn } from "../../libs/cn.js";
  
  const buttonVariants = cva(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    {
      variants: {
        variant: {
          default: "bg-primary text-primary-foreground hover:bg-primary/90",
          destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
          outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
          secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
          ghost: "hover:bg-accent hover:text-accent-foreground",
          link: "text-primary underline-offset-4 hover:underline",
        },
        size: {
          default: "h-10 px-4 py-2",
          sm: "h-9 rounded-md px-3",
          lg: "h-11 rounded-md px-8",
          icon: "h-10 w-10",
        },
      },
      defaultVariants: {
        variant: "default",
        size: "default",
      },
    }
  );
  
  type ButtonVariantProps = VariantProps<typeof buttonVariants>;
  
  type Props = {
    variant?: NonNullable<ButtonVariantProps["variant"]>;
    size?: NonNullable<ButtonVariantProps["size"]>;
    asChild?: boolean;
  
    /**
     * Button type when rendering a native <button>.
     * Default: "button" (avoids accidental form submits).
     */
    type?: "button" | "submit" | "reset";
  
    class?: string;
  };
  
  const props = withDefaults(defineProps<Props>(), {
    variant: "default",
    size: "default",
    asChild: false,
    type: "button",
  });
  
  const attrs = useAttrs();
  
  // Optional: expose a ref to the underlying button
  const btnRef = ref<HTMLButtonElement | null>(null);
  defineExpose({ el: btnRef });
  
  const classes = computed(() =>
    cn(buttonVariants({ variant: props.variant, size: props.size }), props.class)
  );
  
  /**
   * NOTE on `asChild`:
   * Vue does not have a direct equivalent to Radix Slot that can inject classes/attrs
   * into an arbitrary child element. If you need true "Slot" behavior, create a small
   * `Slot.vue` helper that clones VNodes and merges props/classes.
   *
   * Current behavior: when `asChild=true`, this component only renders its slot.
   */
  </script>
  