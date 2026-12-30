<script setup lang="ts">
import { Ban, CheckCircle2, Eye, LoaderCircle, Pencil } from 'lucide-vue-next';
import type { ManagedUser } from '../../../types/user';
import UserStatusBadge from './UserStatusBadge.vue';

defineProps<{
  users: ManagedUser[];
  busyUserId?: string | null;
}>();

const emit = defineEmits<{
  (e: 'view', user: ManagedUser): void;
  (e: 'edit', user: ManagedUser): void;
  (e: 'activate', user: ManagedUser): void;
  (e: 'deactivate', user: ManagedUser): void;
}>();

function formatDate(value: string): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

function formatRole(role: string): string {
  if (!role || role === '—') return '—';
  return role
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function userInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'U'
  );
}
</script>

<template>
  <!-- Mobile card layout -->
  <div class="space-y-3 md:hidden">
    <article
      v-for="user in users"
      :key="`card-${user.id}`"
      class="rounded-xl border border-[#DCE6DC] bg-white p-4 shadow-sm"
    >
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E5EEE7] text-xs font-semibold text-[#174A3A] ring-1 ring-inset ring-[#D6E5DA]">
            {{ userInitials(user.name) }}
          </span>
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-[#0F3D2E]">
              {{ user.name }}
            </p>
            <p class="truncate text-xs text-[#6B7280]">
              {{ user.email || '—' }}
            </p>
          </div>
        </div>
        <UserStatusBadge :status="user.status" class="shrink-0" />
      </div>

      <dl class="mt-3 grid grid-cols-2 gap-3 border-t border-[#DCE6DC] pt-3 text-xs">
        <div>
          <dt class="text-[#6B7280]">Role</dt>
          <dd class="mt-0.5 font-medium text-[#174A3A]">
            {{ formatRole(user.role) }}
          </dd>
        </div>
        <div>
          <dt class="text-[#6B7280]">Created Date</dt>
          <dd class="mt-0.5 font-medium text-[#174A3A]">
            {{ formatDate(user.createdAt) }}
          </dd>
        </div>
      </dl>

      <div class="mt-3 grid grid-cols-3 gap-2 border-t border-[#DCE6DC] pt-3">
        <button
          type="button"
          :aria-label="`View details for ${user.name}`"
          class="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#DCE6DC] bg-white px-2 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1]"
          @click="emit('view', user)"
        >
          <Eye class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>View</span>
        </button>

        <button
          type="button"
          :aria-label="`Edit ${user.name}`"
          class="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#DCE6DC] bg-white px-2 text-xs font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1]"
          @click="emit('edit', user)"
        >
          <Pencil class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Edit</span>
        </button>

        <button
          v-if="user.status === 'inactive'"
          type="button"
          :disabled="busyUserId === user.id"
          :aria-label="`Activate ${user.name}`"
          class="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-2 text-xs font-semibold text-[#166534] transition hover:bg-[#DCFCE7] disabled:cursor-not-allowed disabled:opacity-50"
          @click="emit('activate', user)"
        >
          <LoaderCircle
            v-if="busyUserId === user.id"
            class="h-3.5 w-3.5 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <CheckCircle2 v-else class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Activate</span>
        </button>

        <button
          v-else
          type="button"
          :disabled="busyUserId === user.id"
          :aria-label="`Deactivate ${user.name}`"
          class="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2 text-xs font-semibold text-[#991B1B] transition hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-50"
          @click="emit('deactivate', user)"
        >
          <LoaderCircle
            v-if="busyUserId === user.id"
            class="h-3.5 w-3.5 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <Ban v-else class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Deactivate</span>
        </button>
      </div>
    </article>
  </div>

  <!-- Tablet & desktop table layout -->
  <div class="hidden overflow-x-auto md:block">
    <table class="w-full min-w-[780px] border-collapse text-left text-sm">
      <thead>
        <tr class="border-b border-[#DCE6DC] bg-[#F4F8F1] text-[11px] font-semibold uppercase tracking-wide text-[#6B7280]">
          <th class="rounded-l-lg py-3 pl-4 pr-4">Name</th>
          <th class="px-4 py-3">Email</th>
          <th class="px-4 py-3">Role</th>
          <th class="px-4 py-3">Account Status</th>
          <th class="px-4 py-3">Created Date</th>
          <th class="rounded-r-lg px-4 py-3 text-center align-middle">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[#DCE6DC]">
        <tr
          v-for="user in users"
          :key="user.id"
          class="transition-colors hover:bg-[#F4F8F1]/60"
        >
          <td class="py-3.5 pl-4 pr-4">
            <div class="flex items-center gap-3">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E5EEE7] text-xs font-semibold text-[#174A3A] ring-1 ring-inset ring-[#D6E5DA]">
                {{ userInitials(user.name) }}
              </span>
              <span class="font-semibold text-[#0F3D2E]">{{ user.name }}</span>
            </div>
          </td>
          <td class="px-4 py-3.5 text-[#174A3A]">{{ user.email || '—' }}</td>
          <td class="px-4 py-3.5">
            <span class="inline-flex items-center rounded-md border border-[#DCE6DC] bg-[#F4F8F1] px-2.5 py-0.5 text-xs font-medium text-[#174A3A]">
              {{ formatRole(user.role) }}
            </span>
          </td>
          <td class="px-4 py-3.5">
            <UserStatusBadge :status="user.status" />
          </td>
          <td class="px-4 py-3.5 text-[#6B7280] whitespace-nowrap">
            {{ formatDate(user.createdAt) }}
          </td>
          <td class="px-4 py-3.5 align-middle text-center">
            <div class="flex items-center justify-center gap-1.5">
              <button
                type="button"
                :aria-label="`View details for ${user.name}`"
                title="View details"
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
                @click="emit('view', user)"
              >
                <Eye class="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                :aria-label="`Edit ${user.name}`"
                title="Edit user"
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
                @click="emit('edit', user)"
              >
                <Pencil class="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                v-if="user.status === 'inactive'"
                type="button"
                :disabled="busyUserId === user.id"
                :aria-label="`Activate ${user.name}`"
                title="Activate account"
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#166534] transition hover:bg-[#F0FDF4] focus-visible:outline-2 focus-visible:outline-[#166534] disabled:cursor-not-allowed disabled:opacity-50"
                @click="emit('activate', user)"
              >
                <LoaderCircle
                  v-if="busyUserId === user.id"
                  class="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                <CheckCircle2 v-else class="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                v-else
                type="button"
                :disabled="busyUserId === user.id"
                :aria-label="`Deactivate ${user.name}`"
                title="Deactivate account"
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#991B1B] transition hover:bg-[#FEF2F2] focus-visible:outline-2 focus-visible:outline-[#991B1B] disabled:cursor-not-allowed disabled:opacity-50"
                @click="emit('deactivate', user)"
              >
                <LoaderCircle
                  v-if="busyUserId === user.id"
                  class="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                <Ban v-else class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
