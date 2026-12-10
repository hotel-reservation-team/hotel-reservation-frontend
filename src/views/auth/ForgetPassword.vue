<template>
  <div class="min-h-screen flex items-center justify-center bg-[#F4F8F1] px-4 py-6 sm:py-8">
    <div class="w-full max-w-md rounded-2xl border border-[#DCE6DC] bg-white p-5 shadow-sm sm:p-8 md:p-10">
      <div class="flex justify-center mb-7">
        <div class="flex h-16 w-16 items-center justify-center rounded-full border border-[#DCE6DC] bg-[#F4F8F1] sm:h-20 sm:w-20">
          <KeyRound :size="40" :stroke-width="1.5" class="text-[#174A3A]" />
        </div>
      </div>

      <div class="mb-6 text-center">
        <h1 class="text-2xl font-bold text-[#0F3D2E] sm:text-3xl">Forgot Password?</h1>
        <p class="mt-3 text-sm leading-relaxed text-gray-500">
          If you forget your password, please enter your email below and we will send you a recovery link.
        </p>
      </div>

      <form class="space-y-5" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="email" class="mb-2 block text-sm font-medium text-gray-700">
            Email Address
          </label>

          <div class="relative">
            <Mail
              :size="18"
              class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              id="email"
              v-model.trim="email"
              type="email"
              autocomplete="email"
              placeholder="Enter your registered email"
              :aria-invalid="Boolean(emailError)"
              :aria-describedby="emailError ? 'email-error' : undefined"
              :class="emailError
                ? 'border-[#DC5555] focus:border-[#DC5555] focus:ring-[#DC5555]/10'
                : 'border-[#DCE6DC] focus:border-[#174A3A] focus:ring-[#174A3A]/10'"
              class="w-full rounded-lg border py-3 pl-11 pr-4 outline-none transition focus:ring-2"
              @input="clearErrors"
            />
          </div>

          <Transition name="message">
            <p
              v-if="emailError"
              id="email-error"
              class="mt-1.5 flex items-start gap-1.5 text-xs text-[#DC5555]"
              role="alert"
            >
              <AlertCircle :size="14" class="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{{ emailError }}</span>
            </p>
          </Transition>

          <Transition name="message">
            <p
              v-if="serverError"
              class="mt-2 flex items-start gap-1.5 text-xs text-[#DC5555]"
              role="alert"
            >
              <AlertCircle :size="14" class="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{{ serverError }}</span>
            </p>
          </Transition>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="flex w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] py-3 font-semibold text-white transition duration-200 hover:bg-[#0F3D2E] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LoaderCircle v-if="loading" :size="18" class="animate-spin" aria-hidden="true" />
          <template v-if="loading">Sending...</template>
          <template v-else>
            Send Reset Link
            <ArrowRight :size="18" aria-hidden="true" />
          </template>
        </button>
      </form>

      <div class="mt-7 text-center">
        <RouterLink
          to="/login"
          class="inline-flex items-center gap-2 text-sm font-semibold text-[#174A3A] hover:underline"
        >
          <ArrowLeft :size="18" aria-hidden="true" />
          Back to Login
        </RouterLink>
      </div>
    </div>

    <Transition name="toast">
      <div
        v-if="successMessage"
        class="fixed top-5 left-1/2 z-50 flex w-[calc(100%-32px)] max-w-md -translate-x-1/2 items-start gap-3 rounded-xl bg-[#F0F7F0] p-4 text-[#287A45] shadow-lg"
        role="status"
        aria-live="polite"
      >
        <CheckCircle :size="22" class="mt-0.5 shrink-0 text-[#287A45]" aria-hidden="true" />
        <div class="flex-1">
          <p class="text-sm font-semibold">{{ successMessage }}</p>
          <p class="mt-1 text-sm leading-relaxed">
            If an account exists with this email, reset instructions will be sent shortly.
          </p>
        </div>
        <button
          type="button"
          aria-label="Dismiss notification"
          class="shrink-0 rounded-md p-1 text-[#287A45] transition hover:bg-[#E2F0E3]"
          @click="dismissToast"
        >
          <X :size="18" aria-hidden="true" />
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  KeyRound,
  LoaderCircle,
  Mail,
  X,
} from 'lucide-vue-next'
import api from '../../services/api'
import axios from 'axios'

const email = ref('')
const emailError = ref('')
const serverError = ref('')
const loading = ref(false)
const successMessage = ref('')

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
let toastTimeout: ReturnType<typeof setTimeout> | undefined

function validateEmail() {
  if (!email.value) {
    emailError.value = 'Please enter your email address.'
  } else if (!emailPattern.test(email.value)) {
    emailError.value = 'Please enter a valid email address.'
  } else {
    emailError.value = ''
  }

  return !emailError.value
}

function clearErrors() {
  emailError.value = ''
  serverError.value = ''
}

function dismissToast() {
  successMessage.value = ''
  if (toastTimeout) {
    clearTimeout(toastTimeout)
    toastTimeout = undefined
  }
}

function showSuccessToast() {
  if (toastTimeout) clearTimeout(toastTimeout)
  successMessage.value = 'Reset link sent successfully!'
  toastTimeout = setTimeout(dismissToast, 3000)
}

async function handleSubmit() {
  if (loading.value) return

  emailError.value = ''
  serverError.value = ''

  if (!validateEmail()) return

  loading.value = true

  try {
    const response = await api.post('/forgot-password', {
      email: email.value,
    })

    if (response.data.success === true) {
      showSuccessToast()
    } else {
      serverError.value =
        'Unable to send reset email. Please try again.'
    }

  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const serverMessage = error.response?.data?.message

      if (status === 422) {
        emailError.value =
          serverMessage || 'Please check your email address.'
      } else if (status === 429) {
        serverError.value =
          'Too many requests. Please wait and try again.'
      } else {
        serverError.value =
          serverMessage || 'Unable to send reset email. Please try again.'
      }
    } else {
      serverError.value =
        'Something went wrong. Please try again.'
    }
  } finally {
    loading.value = false
  }
}


onUnmounted(() => {
  if (toastTimeout) clearTimeout(toastTimeout)
})
</script>

<style scoped>
.toast-enter-active,
.toast-leave-active,
.message-enter-active,
.message-leave-active {
  transition: opacity 200ms ease, transform 200ms ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.message-enter-from,
.message-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
