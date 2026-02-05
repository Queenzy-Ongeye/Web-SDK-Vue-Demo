<template>
    <ToastViewportPrimitive
      :class="
        cn(
          'fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]',
          $attrs.class as string
        )
      "
      v-bind="attrsWithoutClass"
    />
  </template>
  
  <script setup lang="ts">
  import { computed, useAttrs } from "vue";
  import { ToastViewport as ToastViewportPrimitive } from "radix-vue";
  import { cn } from "../../../libs/cn.js";
  
  const attrs = useAttrs();
  const attrsWithoutClass = computed(() => {
    const { class: _c, ...rest } = attrs;
    return rest;
  });
  </script>
  