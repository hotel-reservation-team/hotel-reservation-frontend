
<template>
  <header
    class="sticky top-0 z-30 flex min-h-[72px] w-full
    items-center justify-between gap-3 border-b
    border-[#DCE6DC] bg-white/95 px-4 backdrop-blur-md
    sm:px-6 lg:px-8"
    aria-label="Admin top navigation"
  >

    <!-- Left: Breadcrumb -->
    <div class="flex min-w-0 items-center gap-2">
      <button
        type="button"
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#315B49] transition hover:bg-[#F1F6F1] focus-visible:outline-2 focus-visible:outline-[#78B88F] lg:hidden"
        aria-label="Open admin menu"
        aria-controls="admin-sidebar"
        :aria-expanded="props.sidebarOpen"
        @click="emit('toggle-sidebar')"
      >
        <Menu :size="20" />
      </button>
      <span class="truncate text-sm font-semibold tracking-tight text-[#174A3A]">
        Serey Riverside
      </span>

      <span class="text-[#C5D2C8]">/</span>

      <span class="hidden text-sm text-[#8A9890] sm:inline">
        Admin
      </span>
    </div>

    <!-- Right: Navbar actions -->
    <div class="flex shrink-0 items-center gap-2 sm:gap-3">

      <!-- Mobile Search Toggle -->
      <button
        type="button"
        aria-label="Open search"
        :aria-expanded="searchOpen"
        @click="searchOpen ? closeSearch() : openSearch()"
        class="flex h-10 w-10 items-center justify-center
        rounded-xl text-[#315B49] transition
        hover:bg-[#F1F6F1] lg:hidden"
      >
        <Search :size="19" />
      </button>

      <!-- Global Search -->
      <form
        @submit.prevent="handleSearch"
        :class="[
          'absolute left-0 right-0 top-full z-40',
          'border-b border-[#E5ECE6] bg-white p-3 shadow-sm',
          'lg:static lg:block lg:w-56 lg:border-0 lg:bg-transparent',
          'lg:p-0 lg:shadow-none lg:w-64',
          'transition-[width,transform] duration-200 ease-out hover:scale-[1.04] focus-within:scale-[1.04]',
          'lg:focus-within:w-64 lg:focus-within:w-80',
          searchOpen ? 'block' : 'hidden lg:block'
        ]"
      >
        <div
          class="flex h-10 items-center gap-2 rounded-xl
          border border-[#E5ECE6] bg-[#F7F9F6] px-3
          transition focus-within:border-[#78A88A]
          focus-within:bg-white focus-within:ring-2
          focus-within:ring-[#E6F0E8]"
        >
          <Search
            :size="16"
            class="shrink-0 text-[#527568]"
          />

          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search workspace..."
            aria-label="Search all admin data"
            class="min-w-0 flex-1 bg-transparent text-xs
            text-[#173D30] outline-none
            placeholder:text-[#99A69E]"
            @input="searchError = ''"
          />

          <button
            v-if="searchQuery"
            type="button"
            aria-label="Clear search"
            @click="searchQuery = ''; searchError = ''"
            class="text-[#89938C] hover:text-[#174A3A]"
          >
            <X :size="14" />
          </button>

          
        </div>

        <!-- Search Validation -->
        <p
          v-if="searchError"
          role="alert"
          class="mt-1.5 text-[11px] text-red-500"
        >
          {{ searchError }}
        </p>
      </form>

      <!-- Notification -->
      <router-link to="notification">
        <button
        type="button"
        aria-label="Notifications"
        class="relative flex h-10 w-10 items-center
        justify-center rounded-xl text-[#315B49]
        transition hover:bg-[#F1F6F1]
        focus-visible:outline-2 focus-visible:outline-[#78B88F]"
      >
        <Bell :size="19" />
         <span
          class="absolute right-[10px] top-[9px]
          h-2 w-2 rounded-full border-2
          border-white bg-[#36A675]"
        />
      </button>
      </router-link>

        <!-- Notification indicator -->
       

      <!-- Divider -->
      <div
        class="hidden h-8 w-px bg-[#E5ECE6] sm:block"
      />

      <!-- Admin Profile -->
     <router-link to="/admin/profile">
         <button
        type="button"
        aria-label="Administrator profile"
        class="flex items-center gap-2 rounded-xl
        p-1.5 text-left transition hover:bg-[#F7F9F6]
        sm:gap-3 sm:pl-2"
      >
        <!-- Avatar -->
        <span
          class="flex h-9 w-9 shrink-0 items-center
          justify-center rounded-full bg-[#E5EEE7]
          text-xs font-semibold text-[#174A3A]
          ring-1 ring-inset ring-[#D6E5DA]"
        >
          {{ initials }}
        </span>

        <!-- Admin Information -->
        <span class="hidden sm:block">
          <span class="block text-xs font-semibold text-[#173D30]">
            {{ authStore.user?.name || 'Administrator' }}
          </span>

          <span class="mt-0.5 block text-[10px] text-[#89938C]">
            {{ authStore.user?.role || 'Admin' }}
          </span>
        </span>

        <ChevronDown
          :size="15"
          class="hidden text-[#89938C] sm:block"
        />
      </button>
     </router-link>

    </div>
  </header>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import {
  Menu,
  Search,
  Bell,
  ShieldCheck,
  ChevronDown,
  X,
} from 'lucide-vue-next'

// Search state
const searchOpen = ref(false)
const searchQuery = ref('')
const searchError = ref('')

// Send search keyword to parent component
const props = defineProps<{ sidebarOpen: boolean }>();
const emit = defineEmits<{
  (e: 'search', query: string): void
  (e: 'toggle-sidebar'): void
}>()

const authStore = useAuthStore()
const initials = computed(() => authStore.user?.name
  ?.split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase())
  .join('') || 'A')

// Open search
const openSearch = () => {
  searchOpen.value = true
  searchError.value = ''
}

// Close search
const closeSearch = () => {
  searchOpen.value = false
  searchQuery.value = ''
  searchError.value = ''
}

// Validate and submit search
const handleSearch = () => {
  const keyword = searchQuery.value.trim()

  if (!keyword) {
    searchError.value = 'Please enter something to search.'
    return
  }

  if (keyword.length < 2) {
    searchError.value = 'Please enter at least 2 characters.'
    return
  }

  searchError.value = ''
  emit('search', keyword)
}

// Keyboard shortcuts
const handleKeyboard = (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch()
  }

  if (event.key === 'Escape') {
    closeSearch()
    if (props.sidebarOpen) emit('toggle-sidebar')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyboard)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyboard)
})
</script>
