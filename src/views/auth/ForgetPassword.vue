
<template>
  <div class="min-h-screen flex items-center justify-center bg-[#F4F8F1] px-4 py-6 sm:py-8">

    <div class="w-full max-w-md bg-white p-5 sm:p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">

      <!-- Logo -->
      <div class="flex justify-center mb-7">
        <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F4F8F1]
                    flex items-center justify-center
                    border border-[#DCE6DC]">
          <KeyRound
            :size="40"
            :strokeWidth="1.5"
            class="text-[#174A3A]"
          />
        </div>
      </div>

      <!-- Heading -->
      <div class="mb-6">
        <h2 class="text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-center">
          Forgot Password?
        </h2>

        <p class="text-gray-500 text-sm mt-3 leading-relaxed text-center">
         If you forget your password, please enter your email
         below and we will sent you a recovery link.
        </p>
      </div>

      <form class="space-y-5">

        <!-- Email -->
        <div>
          <label for="email"
            class="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>

          <div class="relative">
            <Mail
              :size="18"
              class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="email"
              id="email"
              placeholder="Enter your registered email"
              class="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-300
                     outline-none transition
                     focus:border-[#174A3A]
                     focus:ring-2 focus:ring-[#174A3A]/10"
            />
          </div>
        </div>

        <!-- Submit Button -->
        <button
          type="submit"
          class="w-full flex items-center justify-center gap-2 py-3
                 bg-[#174A3A] text-white font-semibold
                 rounded-lg hover:bg-[#0F3D2E]
                 transition duration-200">

          Send Reset Link
          <ArrowRight :size="18" />

        </button>

      </form>

      <!-- Back to Login -->
      <div class="text-center mt-7">
        <router-link
          to="/login"
          class="inline-flex items-center gap-2 text-sm
                 font-semibold text-[#174A3A] hover:underline">

          <ArrowLeft :size="18" />
          Back to Login

        </router-link>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { Mail, ArrowRight, ArrowLeft, KeyRound } from 'lucide-vue-next'
</script>

<style lang="scss" scoped>
</style>
