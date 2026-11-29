<template>
  <div class="min-h-screen flex items-center justify-center bg-[#F4F8F1] px-4 py-6 sm:py-8">
    <div class="w-full max-w-md bg-white p-5 sm:p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">

      <!-- Logo -->
      <div class="flex justify-center mb-7">
        <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F4F8F1]
                    flex items-center justify-center border border-[#DCE6DC]">
          <lock-keyhole :size="40" :strokeWidth="1.5" class="text-[#174A3A]" />
        </div>
      </div>

      <!-- Heading -->
      <div class="mb-6 text-center">
        <h1 class="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
          Reset Password
        </h1>
        <p class="text-gray-500 text-sm mt-3 leading-relaxed">
          Choose a new password for your account.
        </p>
      </div>

      <form class="space-y-5">
        <div>
          <label for="new-password" class="block text-sm font-medium text-gray-700 mb-2">
            New Password
          </label>
          <div class="relative">
            <input
              id="new-password"
              :type="showNewPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Enter your new password"
              class="w-full px-4 py-3 pr-12 rounded-lg border border-gray-300 outline-none transition
                     focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
            />
            <button
              type="button"
              :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'"
              @click="showNewPassword = !showNewPassword"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#174A3A] transition"
            >
              <Eye v-if="!showNewPassword" :size="20" />
              <EyeOff v-else :size="20" />
            </button>
          </div>
        </div>

        <div>
          <label for="confirm-password" class="block text-sm font-medium text-gray-700 mb-2">
            Confirm New Password
          </label>
          <div class="relative">
            <input
              id="confirm-password"
              :type="showConfirmPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Enter your new password again"
              class="w-full px-4 py-3 pr-12 rounded-lg border border-gray-300 outline-none transition
                     focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10"
            />
            <button
              type="button"
              :aria-label="showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'"
              @click="showConfirmPassword = !showConfirmPassword"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#174A3A] transition"
            >
              <Eye v-if="!showConfirmPassword" :size="20" />
              <EyeOff v-else :size="20" />
            </button>
          </div>
        </div>

        <button
          type="submit"
          class="w-full py-3 bg-[#174A3A] text-white font-semibold rounded-lg
                 hover:bg-[#0F3D2E] transition duration-200"
        >
          Save New Password
        </button>
      </form>

      <div class="text-center mt-7">
        <router-link
          to="/login"
          class="text-sm font-semibold text-[#174A3A] hover:underline"
        >
          Back to Login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { LockKeyhole, Eye, EyeOff } from 'lucide-vue-next';
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);
</script>

<style lang="scss" scoped>

</style>
