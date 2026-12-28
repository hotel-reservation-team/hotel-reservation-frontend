<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { LoaderCircle, UserCheck, UserX, X } from 'lucide-vue-next';
import type { ManagedUser } from '../../../types/user';
import UserStatusBadge from './UserStatusBadge.vue';

const props = withDefaults(
  defineProps<{
    user: ManagedUser | null;
    action: 'activate' | 'deactivate';
    submitting?: boolean;
  }>(),
  {
    submitting: false,
  }
);

const emit = defineEmits<{
  (e: 'cancel'): void;
  (e: 'confirm'): void;
}>();

const isActivate = computed(() => props.action === 'activate');

function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.user && !props.submitting) {
    emit('cancel');
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="user"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3D2E]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-status-dialog-title"
      @click.self="!submitting && emit('cancel')"
    >
      <div class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE6DC] bg-white p-4 shadow-xl sm:p-6">
        <div class="flex items-start justify-between gap-4">
          <div class="flex items-start gap-3.5">
            <div
              class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border"
              :class="
                isActivate
                  ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
              "
            >
              <UserCheck v-if="isActivate" class="h-5 w-5" aria-hidden="true" />
              <UserX v-else class="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <p
                class="text-[11px] font-bold uppercase tracking-wider"
                :class="isActivate ? 'text-[#166534]' : 'text-[#991B1B]'"
              >
                Confirm account action
              </p>
              <h2
                id="user-status-dialog-title"
                class="mt-0.5 text-xl font-bold tracking-tight text-[#0F3D2E]"
              >
                {{ isActivate ? 'Activate' : 'Deactivate' }} {{ user.name }}?
              </h2>
            </div>
          </div>

          <button
            type="button"
            :disabled="submitting"
            aria-label="Close dialog"
            class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#6B7280] transition hover:bg-[#F4F8F1] hover:text-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-[#174A3A] disabled:cursor-not-allowed disabled:opacity-50"
            @click="emit('cancel')"
          >
            <X class="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p class="mt-4 text-sm leading-relaxed text-[#6B7280]">
          <template v-if="isActivate">
            This will restore account access so this receptionist can sign in again.
            The account status will update only after the server confirms the change.
          </template>
          <template v-else>
            This will deactivate the receptionist account and prevent further access
            until it is reactivated. The account status will update only after the
            server confirms the change.
          </template>
        </p>

        <div class="mt-4 space-y-2.5 rounded-xl border border-[#DCE6DC] bg-[#F4F8F1] px-4 py-3.5 text-sm">
          <div class="flex items-center justify-between gap-4">
            <span class="shrink-0 text-[#6B7280]">Email</span>
            <span class="min-w-0 break-all text-right font-semibold text-[#0F3D2E]">{{ user.email }}</span>
          </div>
          <div class="flex items-center justify-between gap-4">
            <span class="text-[#6B7280]">Role</span>
            <span class="font-semibold capitalize text-[#0F3D2E]">{{ user.role }}</span>
          </div>
          <div class="flex items-center justify-between gap-4">
            <span class="text-[#6B7280]">Current status</span>
            <UserStatusBadge :status="user.status" />
          </div>
        </div>

        <hr class="my-5 border-[#DCE6DC]" />

        <div class="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          <button
            type="button"
            :disabled="submitting"
            class="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            @click="emit('cancel')"
          >
            Cancel
          </button>

          <button
            type="button"
            :disabled="submitting"
            class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            :class="
              isActivate
                ? 'bg-[#174A3A] hover:bg-[#0F3D2E] focus-visible:outline-[#174A3A]'
                : 'bg-[#991B1B] hover:bg-[#7F1D1D] focus-visible:outline-[#991B1B]'
            "
            @click="emit('confirm')"
          >
            <LoaderCircle
              v-if="submitting"
              class="h-4 w-4 animate-spin"
              aria-hidden="true"
            />
            <span>
              {{
                submitting
                  ? isActivate
                    ? 'Activating...'
                    : 'Deactivating...'
                  : isActivate
                    ? 'Activate account'
                    : 'Deactivate account'
              }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
