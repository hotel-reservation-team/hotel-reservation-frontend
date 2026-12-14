<template>
  <form class="space-y-4" @submit.prevent="submit">
    <label v-for="field in fields" :key="field.key" class="block text-sm font-medium text-[#34483E]">
      {{ field.label }}
      <span class="relative mt-1.5 block">
        <input v-model="values[field.key]" :type="visible[field.key] ? 'text' : 'password'" :autocomplete="field.key === 'currentPassword' ? 'current-password' : 'new-password'" required class="w-full rounded-lg border border-[#DCE6DC] px-3 py-2.5 pr-14 text-sm outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]" />
        <button type="button" class="absolute inset-y-0 right-3 text-xs font-medium text-[#527568]" :aria-label="visible[field.key] ? 'Hide password' : 'Show password'" @click="visible[field.key] = !visible[field.key]">{{ visible[field.key] ? 'Hide' : 'Show' }}</button>
      </span>
    </label>
    <p class="text-xs text-[#6B7280]">Use at least 8 characters, including a letter and a number.</p>
    <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
    <p v-if="success" role="status" class="text-sm text-green-700">{{ success }}</p>
    <div class="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
      <button type="button" class="rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm font-medium text-[#34483E] hover:bg-[#F7F9F6]" @click="$emit('cancel')">Cancel</button>
      <button :disabled="loading" class="rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103F31] disabled:opacity-60">{{ loading ? 'Updating...' : 'Update password' }}</button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import type { ChangeAdminPasswordInput } from '../../../types/adminProfile';
defineProps<{ loading: boolean; error: string; success: string }>();
const emit = defineEmits<{ save: [input: ChangeAdminPasswordInput]; cancel: [] }>();
type Key = keyof ChangeAdminPasswordInput;
const fields: { key: Key; label: string }[] = [
  { key: 'currentPassword', label: 'Current password' },
  { key: 'newPassword', label: 'New password' },
  { key: 'passwordConfirmation', label: 'Confirm new password' },
];
const values = reactive<Record<Key, string>>({ currentPassword: '', newPassword: '', passwordConfirmation: '' });
const visible = reactive<Record<Key, boolean>>({ currentPassword: false, newPassword: false, passwordConfirmation: false });
function submit() { emit('save', { ...values }); }
</script>
