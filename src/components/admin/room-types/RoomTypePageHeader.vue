<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    description: string;
    eyebrow?: string;
  }>(),
  { eyebrow: 'Property inventory' }
);
</script>

<template>
  <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div class="min-w-0">
      <p class="text-xs font-semibold uppercase tracking-[0.16em] text-[#174A3A]">
        {{ eyebrow }}
      </p>
      <h1 class="mt-1 flex items-center gap-2.5 text-3xl font-bold tracking-tight text-[#0F3D2E] sm:text-4xl">
        <slot name="icon" />
        {{ title }}
      </h1>
      <p class="mt-2 max-w-2xl text-sm leading-6 text-[#6B7280]">
        {{ description }}
      </p>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
