<template>
    <ToastDescriptionPrimitive
      :class="cn('text-sm opacity-90', $attrs.class as string)"
      v-bind="attrsWithoutClass"
    >
      <slot />
    </ToastDescriptionPrimitive>
  </template>
  
  <script setup lang="ts">
  import { computed, useAttrs } from "vue";
  import { ToastDescription as ToastDescriptionPrimitive } from "radix-vue";
  import { cn } from "../../../libs/cn.js";
  
  const attrs = useAttrs();
  const attrsWithoutClass = computed(() => {
    const { class: _c, ...rest } = attrs;
    return rest;
  });
  </script>
  