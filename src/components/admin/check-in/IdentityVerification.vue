<script setup lang="ts">
import { computed } from 'vue';
import { ShieldCheck } from 'lucide-vue-next';

const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ (event: 'update:modelValue', value: boolean): void }>();
const completed = computed(() => props.modelValue);
</script>

<template>
  <section class="rounded-xl border border-[#DCE6DC] bg-white p-5 sm:p-6" aria-labelledby="identity-title">
    <div class="flex items-start gap-3">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0FDF4] text-[#166534]"><ShieldCheck :size="20" /></span>
      <div class="min-w-0 flex-1">
        <h2 id="identity-title" class="font-semibold text-[#0F3D2E]">Identity verification</h2>
        <p class="mt-1 text-sm leading-6 text-[#6B7280]">Verify the guest’s Passport or National ID in person. No document details need to be recorded here.</p>
        <label class="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-[#DCE6DC] bg-[#F8FAF7] p-3 text-sm text-[#183B30]">
          <input :checked="completed" type="checkbox" class="mt-0.5 h-4 w-4 accent-[#174A3A]" @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)" />
          <span>I confirm that I checked the guest’s identity document.</span>
        </label>
        <p class="mt-3 text-sm font-medium" :class="completed ? 'text-[#166534]' : 'text-[#6B7280]'" role="status">
          {{ completed ? 'Identity verification completed' : 'Identity verification required' }}
        </p>
      </div>
    </div>
  </section>
</template>
