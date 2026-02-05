<template>
    <ToastClosePrimitive
      toast-close=""
      :class="
        cn(
          'absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 ' +
            'group-[.destructive]:text-red-300 hover:text-foreground group-[.destructive]:hover:text-red-50 focus:opacity-100 focus:outline-none focus:ring-2 ' +
            'group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600',
          $attrs.class as string
        )
      "
      v-bind="attrsWithoutClass"
    >
      <X class="h-4 w-4" />
    </ToastClosePrimitive>
  </template>
  
  <script setup lang="ts">
  import { computed, useAttrs } from "vue";
  import { ToastClose as ToastClosePrimitive } from "radix-vue";
  import { X } from "lucide-vue-next";
  import { cn } from "../../../libs/cn.js";
  
  const attrs = useAttrs();
  const attrsWithoutClass = computed(() => {
    const { class: _c, ...rest } = attrs;
    return rest;
  });
  </script>
  