<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-4 bg-background relative">
    <!-- Background Pattern -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div class="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
    </div>

    <!-- Content -->
    <div class="relative z-10 w-full max-w-md">
      <VerificationCard />
    </div>

    <!-- Footer -->
    <p class="relative z-10 mt-8 text-sm text-muted-foreground">
      Powered by
      <a
        href="https://smileidentity.com"
        target="_blank"
        rel="noopener noreferrer"
        class="font-medium text-primary hover:underline"
      >
        Smile Identity
      </a>
    </p>
  </div>
</template>

<script setup lang="ts">
import VerificationCard from "../src/components/verificationCard.vue";
</script>
