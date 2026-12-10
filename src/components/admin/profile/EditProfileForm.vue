<template>
  <form class="space-y-4" @submit.prevent="submit">
    <label class="block text-sm font-medium text-[#34483E]">Full name<input v-model.trim="name" required maxlength="120" autocomplete="name" class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] px-3 py-2.5 text-sm outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]" /></label>
    <label class="block text-sm font-medium text-[#34483E]">Email address<input v-model.trim="email" required type="email" autocomplete="email" class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] px-3 py-2.5 text-sm outline-none focus:border-[#78A88A] focus:ring-2 focus:ring-[#E6F0E8]" /></label>
    <label class="block text-sm font-medium text-[#34483E]">Username <span class="font-normal text-[#89938C]">(read only)</span><input :value="profile.username || 'Not provided'" disabled class="mt-1.5 w-full rounded-lg border border-[#DCE6DC] bg-[#F7F9F6] px-3 py-2.5 text-sm text-[#6B7280]" /></label>
    <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
    <div class="flex justify-end gap-2 pt-2"><button type="button" class="rounded-lg border border-[#DCE6DC] px-4 py-2 text-sm font-medium text-[#34483E] hover:bg-[#F7F9F6]" @click="$emit('cancel')">Cancel</button><button :disabled="loading" class="rounded-lg bg-[#174A3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#103F31] disabled:opacity-60">{{ loading ? 'Saving…' : 'Save changes' }}</button></div>
  </form>
</template>
<script setup lang="ts">
import { ref, watch } from 'vue';
import type { AdminProfile, UpdateAdminProfileInput } from '../../../types/adminProfile';
const props = defineProps<{ profile: AdminProfile; loading: boolean; error: string }>();
const emit = defineEmits<{ cancel: []; save: [input: UpdateAdminProfileInput] }>();
const name = ref(props.profile.name); const email = ref(props.profile.email);
watch(() => props.profile, (value) => { name.value = value.name; email.value = value.email; });
function submit() { emit('save', { name: name.value, email: email.value }); }
</script>
