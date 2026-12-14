
<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goBack() {
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center bg-white p-10 rounded-2xl shadow-lg">

      <h1 class="text-7xl font-bold text-red-500">
        403
      </h1>

      <h2 class="text-2xl font-semibold mt-4">
        Access Denied
      </h2>

      <p class="text-gray-500 mt-3">
        Sorry, you don't have permission to access this page.
      </p>

      <button
        @click="goBack"
        class="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Back to Login
      </button>

    </div>
  </div>
</template>
