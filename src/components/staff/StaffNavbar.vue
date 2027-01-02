<template>
  <header
    class="sticky top-0 z-30 flex min-h-[72px] items-center justify-between gap-3 border-b border-[#DCE6DC] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8"
    aria-label="Front desk top navigation"
  >
    <div class="flex min-w-0 items-center gap-2">
      <button
        type="button"
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#315B49] hover:bg-[#F1F6F1] lg:hidden"
        aria-label="Open staff menu"
        aria-controls="staff-sidebar"
        :aria-expanded="sidebarOpen"
        @click="emit('toggle-sidebar')"
      >
        <Menu :size="20" />
      </button>
      <span class="truncate text-sm font-semibold text-[#174A3A]">Serey Riverside</span>
      <span class="text-[#C5D2C8]">/</span>
      <span class="hidden text-sm text-[#8A9890] sm:inline">Front Desk</span>
    </div>
    <div class="relative">
      <button
        ref="trigger"
        type="button"
        aria-haspopup="menu"
        :aria-expanded="menuOpen"
        class="flex items-center gap-2 rounded-xl p-1.5 text-left hover:bg-[#F7F9F6] sm:gap-3 sm:pl-2"
        @click="menuOpen = !menuOpen"
      >
        <img
          v-if="authStore.user?.avatar_url"
          :src="authStore.user.avatar_url"
          :alt="`${displayName} avatar`"
          class="h-9 w-9 rounded-full object-cover ring-1 ring-[#D6E5DA]"
        />
        <span
          v-else
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E5EEE7] text-xs font-semibold text-[#174A3A] ring-1 ring-inset ring-[#D6E5DA]"
        >{{ initials }}</span>
        <span class="hidden sm:block">
          <span class="block text-xs font-semibold text-[#173D30]">{{ displayName }}</span>
          <span class="mt-0.5 block text-[10px] capitalize text-[#89938C]">
            {{ authStore.user?.role || 'Staff' }}
          </span>
        </span>
        <ChevronDown :size="15" class="hidden text-[#89938C] sm:block" />
      </button>
      <div v-if="menuOpen" class="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[#DCE6DC] bg-white p-1.5 shadow-lg" role="menu">
        <div class="border-b border-[#E8EEE9] px-3 py-2">
          <p class="truncate text-sm font-semibold text-[#173D30]">{{ displayName }}</p>
          <p class="truncate text-xs text-[#89938C]">{{ authStore.user?.email }}</p>
        </div>
        <RouterLink
          to="/staff/profile"
          role="menuitem"
          class="block rounded-lg px-3 py-2 text-sm text-[#315B49] hover:bg-[#F1F6F1]"
          @click="menuOpen = false"
        >My profile</RouterLink>
        <button
          type="button"
          role="menuitem"
          class="w-full rounded-lg px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
          :disabled="loggingOut"
          @click="logout"
        >{{ loggingOut ? 'Logging out…' : 'Log out' }}</button>
      </div>
    </div>
  </header>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ChevronDown, Menu } from 'lucide-vue-next';
import { useAuthStore } from '../../stores/authStore';
defineProps<{ sidebarOpen: boolean }>();
const emit = defineEmits<{ 'toggle-sidebar': [] }>();
const authStore = useAuthStore();
const router = useRouter();
const menuOpen = ref(false);
const loggingOut = ref(false);
const trigger = ref<HTMLButtonElement | null>(null);
const displayName = computed(() => authStore.user?.name?.trim() || 'Staff member');
const initials = computed(() => displayName.value
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase())
  .join('') || 'S');

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    menuOpen.value = false;
    trigger.value?.focus();
  }
}

async function logout() {
  if (loggingOut.value) return;

  loggingOut.value = true;
  try {
    await authStore.logout();
  } catch {
    // Local session is cleared by the auth store.
  } finally {
    await router.replace('/login');
  }
}

onMounted(() => window.addEventListener('keydown', closeOnEscape));
onBeforeUnmount(() => window.removeEventListener('keydown', closeOnEscape));
</script>
