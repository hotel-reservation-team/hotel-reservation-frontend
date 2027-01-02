<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RefreshCw, UsersRound } from 'lucide-vue-next';
import { adminStaffService } from '../../services/adminStaffService';
import type { AdminStaffAccount } from '../../types/adminStaff';

const staff = ref<AdminStaffAccount[]>([]);
const total = ref<number | undefined>();
const loading = ref(false);
const errorMessage = ref('');

const summary = computed(() =>
  total.value === undefined
    ? `${staff.value.length} accounts returned`
    : `${staff.value.length} accounts returned · ${total.value} total`
);

async function loadStaff(): Promise<void> {
  if (loading.value) return;
  loading.value = true;
  errorMessage.value = '';
  try {
    const result = await adminStaffService.list();
    staff.value = result.data;
    total.value = result.total;
  } catch (error) {
    errorMessage.value =
      error instanceof Error ? error.message : 'Could not load staff accounts.';
    staff.value = [];
    total.value = undefined;
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadStaff();
});
</script>

<template>
  <section class="min-h-full bg-[#F4F8F1] text-[#183B30]">
    <div class="mx-auto max-w-[1500px] space-y-6">
      <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="mt-1 text-3xl font-bold tracking-tight text-[#0F3D2E]">
            Staff Management
          </h1>
          <p class="mt-1 text-sm text-[#6B7280]">
            View staff accounts and their current access status.
          </p>
        </div>
        <button
          type="button"
          :disabled="loading"
          class="inline-flex items-center justify-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2.5 text-sm font-medium text-[#183B30] transition hover:bg-[#F4F8F1] disabled:cursor-not-allowed disabled:opacity-60"
          @click="loadStaff"
        >
          <RefreshCw :size="16" :class="loading ? 'animate-spin' : ''" />
          {{ loading ? 'Loading staff...' : 'Refresh' }}
        </button>
      </header>

      <section
        class="overflow-hidden rounded-xl border border-[#E3EBE5] bg-white shadow-[0_4px_16px_rgba(24,59,48,0.035)]"
        aria-label="Staff accounts"
      >
        <div class="flex flex-col gap-2 border-b border-[#E7EEE7] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 class="text-base font-semibold text-[#183B30]">Staff accounts</h2>
            <p class="mt-0.5 text-xs text-[#88948D]" aria-live="polite">
              {{ loading ? 'Fetching accounts from the staff service...' : summary }}
            </p>
          </div>
        </div>

        <div
          v-if="loading && staff.length === 0"
          class="space-y-3 p-5"
          aria-label="Loading staff accounts"
          aria-live="polite"
        >
          <div v-for="row in 5" :key="row" class="h-12 animate-pulse rounded-lg bg-[#F2F6F2]" />
        </div>

        <div v-else-if="errorMessage" role="alert" class="px-5 py-14 text-center">
          <p class="text-sm font-medium text-[#991B1B]">{{ errorMessage }}</p>
          <button
            type="button"
            class="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#DCE6DC] bg-white px-4 py-2 text-sm font-medium text-[#183B30] hover:bg-[#F4F8F1]"
            @click="loadStaff"
          >
            <RefreshCw :size="15" /> Try again
          </button>
        </div>

        <div v-else-if="staff.length === 0" class="px-5 py-14 text-center">
          <UsersRound :size="30" class="mx-auto text-[#9BAAA0]" />
          <h3 class="mt-3 text-sm font-semibold text-[#183B30]">No staff accounts found</h3>
          <p class="mt-1 text-sm text-[#6B7280]">
            Staff accounts returned by the service will appear here.
          </p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-[#E7EEE7] text-[11px] font-semibold uppercase tracking-wide text-[#88948D]">
                <th class="px-4 py-3">Staff member</th>
                <th class="px-4 py-3">Email</th>
                <th class="px-4 py-3">Role</th>
                <th class="px-4 py-3">Account status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EEF2EE]">
              <tr v-for="member in staff" :key="member.id" class="hover:bg-[#F8FAF7]">
                <td class="px-4 py-4 font-medium text-[#183B30]">{{ member.name }}</td>
                <td class="px-4 py-4 text-[#6B7280]">{{ member.email || '—' }}</td>
                <td class="px-4 py-4 capitalize text-[#6B7280]">{{ member.role }}</td>
                <td class="px-4 py-4">
                  <span
                    class="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
                    :class="member.isActive === true
                      ? 'bg-[#ECF8F0] text-[#16804A]'
                      : member.isActive === false
                        ? 'bg-[#FEF0F0] text-[#B42318]'
                        : 'bg-[#F2F4F2] text-[#6B7280]'"
                  >
                    {{ member.isActive === true ? 'Active' : member.isActive === false ? 'Inactive' : 'Unknown' }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </section>
</template>
