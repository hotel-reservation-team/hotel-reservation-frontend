<template>
  <div class="min-h-screen flex items-center justify-center bg-[#F4F8F1] px-4 py-6 sm:py-8">
    <div class="w-full max-w-md bg-white p-5 sm:p-8 md:p-10 rounded-2xl shadow-sm border border-[#DCE6DC]">
      <Transition name="fade" mode="out-in">

<div
  v-if="resetComplete"
  key="success"
  class="w-full py-2 text-center"
  role="status"
  aria-live="polite"
>
  <!-- Success Icon -->
  <div class="mb-5 flex w-full justify-center">
    <div class="flex h-25 w-25 items-center justify-center rounded-full bg-[#F0FDF4]">
      <CircleCheck
        :size="50"
        :stroke-width="2.2"
        color="#16A34A"
      />
    </div>
  </div>

  <!-- Heading -->
  <h1 class="text-2xl font-semibold text-[#0F3D2E]">
    Password Reset Successful!
  </h1>

  <!-- Description -->
  <p class="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#6B7280]">
    Your password has been changed successfully. You can now log in with your new password.
  </p>

  <!-- Login Button -->
  <router-link to="/login">
    <button
    type="button"
    class="mt-7 flex h-[65px] w-full items-center justify-center rounded-2xl bg-[#174A3A] text-lg font-semibold text-white transition duration-200 hover:bg-[#0F3D2E]"
    
  >
    Back to Login
  </button>
  </router-link>

  <!-- Footer -->
  <p class="mt-4 text-sm text-[#9CA3AF]">
    Your account is ready. Please login in again.
  </p>
</div>



        <div v-else key="form">
          <div class="flex justify-center mb-7">
            <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#F4F8F1] flex items-center justify-center border border-[#DCE6DC]">
              <LockKeyhole :size="40" :stroke-width="1.5" class="text-[#174A3A]" />
            </div>
          </div>

          <div class="mb-6 text-center">
            <h1 class="text-2xl sm:text-3xl font-bold text-[#0F3D2E]">Reset Password</h1>
            <p class="text-[#6B7280] text-sm mt-3 leading-relaxed">Choose a new password for your account.</p>
          </div>

          <form class="space-y-5" novalidate @submit.prevent="handleReset">
            <div>
              <label for="new-password" class="block text-sm font-medium text-gray-700 mb-2">New Password</label>
              <div class="relative">
                <input
                  ref="newPasswordInput"
                  id="new-password"
                  v-model="newPassword"
                  :type="showNewPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Enter your new password"
                  :aria-invalid="Boolean(newPasswordError)"
                  :aria-describedby="newPasswordError ? 'new-password-error' : undefined"
                  :class="inputClass(Boolean(newPasswordError))"
                  @input="clearNewPasswordError"
                />
                <button
                  type="button"
                  :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'"
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#174A3A] transition"
                  @click="showNewPassword = !showNewPassword"
                >
                  <Eye v-if="!showNewPassword" :size="20" />
                  <EyeOff v-else :size="20" />
                </button>
              </div>
              <p v-if="newPasswordError" id="new-password-error"  class="mt-1.5 flex items-start gap-2 text-[14px] text-[#DC2626]" role="alert">
                <CircleAlert :size="18" class="shrink-0 mt-0.5 text-[#DC2626]" />
                {{ newPasswordError }}</p>
            </div>

            <div>
              <label for="confirm-password" class="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
              <div class="relative">
                <input
                  ref="confirmPasswordInput"
                  id="confirm-password"
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Enter your new password again"
                  :aria-invalid="Boolean(confirmPasswordError)"
                  :aria-describedby="confirmPasswordError ? 'confirm-password-error' : undefined"
                  :class="inputClass(Boolean(confirmPasswordError))"
                  @input="clearConfirmPasswordError"
                />
                <button
                  type="button"
                  :aria-label="showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'"
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#174A3A] transition"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <Eye v-if="!showConfirmPassword" :size="20" />
                  <EyeOff v-else :size="20" />
                </button>
              </div>
              <p v-if="confirmPasswordError" id="confirm-password-error"  class="mt-1.5 flex items-start gap-2 text-[14px] text-[#DC2626]" role="alert">
                  <CircleAlert :size="18" class="shrink-0 mt-0.5 text-[#DC2626]" />
                {{ confirmPasswordError }}</p>
            </div>

            <p
                v-if="formError"
                class="text-sm text-[#DC2626]"
                role="alert"
              >
                {{ formError }}
            </p>

            <button
              type="submit"
              :disabled="loading"
              class="w-full py-3 bg-[#174A3A] text-white font-semibold rounded-lg hover:bg-[#0F3D2E] transition duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {{ loading ? 'Resetting password...' : 'Save New Password' }}
             
            </button>
          </form>

          <div class="text-center mt-7">
            <RouterLink to="/login" class="text-sm font-semibold text-[#174A3A] hover:underline">Back to Login</RouterLink>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {  CircleAlert, CircleCheck, Eye, EyeOff, LockKeyhole } from 'lucide-vue-next'
import axios from 'axios'
import api from '../../services/api'

const route = useRoute()
const router = useRouter()
const newPassword = ref('')
const confirmPassword = ref('')
const newPasswordInput = ref<HTMLInputElement | null>(null)
const confirmPasswordInput = ref<HTMLInputElement | null>(null)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const newPasswordError = ref('')
const confirmPasswordError = ref('')
const formError = ref('')
const loading = ref(false)
const resetComplete = ref(false)
let redirectTimeout: ReturnType<typeof setTimeout> | undefined

const email=ref(String(route.query.email || ''));
const token=ref(String(route.query.token || ''));

function inputClass(invalid: boolean) {
  return [
    'w-full px-4 py-3 pr-12 rounded-lg border outline-none transition focus:ring-2',
    invalid
      ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/10'
      : 'border-[#D1D5DB] focus:border-[#174A3A] focus:ring-[#174A3A]/10',
  ]
}

function clearNewPasswordError() {
  formError.value = ''
  newPasswordError.value = newPassword.value && newPassword.value.length < 8
    ? 'Password must be at least 8 characters.'
    : ''
  if (confirmPassword.value) {
    confirmPasswordError.value = confirmPassword.value === newPassword.value ? '' : 'Passwords do not match.'
  }
}

function clearConfirmPasswordError() {
  formError.value = ''
  confirmPasswordError.value = confirmPassword.value && confirmPassword.value !== newPassword.value
    ? 'Passwords do not match.'
    : ''
}

async function handleReset() {
  if (loading.value) return
  formError.value = ''
  newPasswordError.value = ''
  confirmPasswordError.value = ''

  if (!newPassword.value) newPasswordError.value = 'Password is required.'
  if (!confirmPassword.value) confirmPasswordError.value = 'Password confirmation is required.'
  if (newPasswordError.value || confirmPasswordError.value) {
    await nextTick()
    if (newPasswordError.value) {
      newPasswordInput.value?.focus()
    } else {
      confirmPasswordInput.value?.focus()
    }
    return
  }
  if (newPassword.value.length < 8) {
    newPasswordError.value = 'Password must be at least 8 characters.'
    await nextTick()
    newPasswordInput.value?.focus()
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    confirmPasswordError.value = 'Passwords do not match.'
    await nextTick()
    confirmPasswordInput.value?.focus()
    return
  }

  if (!email.value || !token.value) {
    formError.value = 'Invalid or missing reset link.'
    return
  }

  loading.value = true

  try {
    const response = await api.post('/reset-password',{
      email: email.value,
      token: token.value,
      password: newPassword.value,
      password_confirmation: confirmPassword.value,
    })

    if (response.data.success === true) {
      resetComplete.value = true
      redirectTimeout = setTimeout(() => {
        router.replace('/login')
      }, 3000)
    } else {
      formError.value = 'Unable to reset password. Please try again.'
    }

  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const message = error.response?.data?.message

      if (status === 422) {
        formError.value = message || 'Invalid or expired reset token.'
      } else if (status === 500) {
        formError.value = message || 'Server error. Please try again later.'
      } else {
        formError.value = message || 'Unable to reset password.'
      }
    } else {
      formError.value = 'Something went wrong. Please try again.'
    }
  } finally {
    loading.value = false
  }
}

onUnmounted(() => {
  if (redirectTimeout) clearTimeout(redirectTimeout)
})

</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 180ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
