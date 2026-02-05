<template>
  <span class="line-clamp-1">
    <slot>
      <span v-if="ctx.selectedLabel.value">{{ ctx.selectedLabel.value }}</span>
      <!-- <span v-else class="text-muted-foreground">{{ ctx.placeholder.value }}</span> -->
    </slot>
  </span>
</template>

<script setup lang="ts">
import { inject } from "vue";
import type { SelectCtx } from "./context";
import { SELECT_CTX_KEY } from "./context";
import { useSelectContext } from "./context";
const ctx = useSelectContext();
// const ctx = inject<SelectCtx>(SELECT_CTX_KEY);
if (!ctx) throw new Error("SelectValue must be used inside <Select>");
</script>