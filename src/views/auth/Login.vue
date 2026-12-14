
<template>
  <div class="min-h-screen flex items-center justify-center bg-[#F4F8F1] px-4 py-6 sm:py-8">

    <div class="w-full max-w-md bg-white p-5 sm:p-8 md:p-10 rounded-2xl shadow-sm border border-gray-100">

      <!-- Logo -->
      <div class="flex justify-center mb-4">
        <div class="flex h-[76px] w-[220px] items-center justify-center rounded-xl bg-[#103F31] px-4">
          <img
            :src="logoUrl"
            alt="Serey Hotel Reservation"
            class="h-full w-full object-contain"
          />
        </div>
      </div>

      <!-- Heading -->
      <div class="mb-4">
        <h2 class="text-2xl sm:text-3xl font-bold text-[#0F3D2E] text-center">
          Welcome Back
        </h2>

        <p class="text-gray-500 text-sm mt-3 text-center">
          Login to manage your bookings and plan your next stay.
        </p>
      </div>

      <form class="space-y-5" novalidate @submit.prevent="handleLogin">

        <!-- Email -->
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
            Email Address
          </label>

          <div class="relative">
            <Mail :size="18"
              class="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              ref="emailInput"
              v-model.trim="email"
              type="email"
              id="email"
              :aria-invalid="Boolean(emailError)"
              :aria-describedby="emailError ? 'email-error' : undefined"
              @input="clearEmailError()"
              placeholder="Enter your email"
              :class="emailError
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/10'
                : 'border-gray-300 focus:border-[#174A3A] focus:ring-[#174A3A]/10'"
              class="w-full px-4 py-3 pr-12 rounded-lg border outline-none transition focus:ring-2"
            />
          </div>
          <p v-if="emailError" id="email-error" class="mt-1.5 flex items-start gap-2 text-[14px] text-[#DC2626]" role="alert">
            <CircleAlert :size="18" class="shrink-0 mt-0.5 text-[#DC2626]" />
            {{ emailError }}
          </p>
        </div>

        <!-- Password -->
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
            Password
          </label>

          <div class="relative">
            <input
              ref="passwordInput"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              id="password"
              :aria-invalid="Boolean(passwordError)"
              :aria-describedby="passwordError ? 'password-error' : undefined"
              @input="clearPasswordError()"
              placeholder="Enter your password"
              :class="passwordError
                ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/10'
                : 'border-gray-300 focus:border-[#174A3A] focus:ring-[#174A3A]/10'"
              class="w-full px-4 py-3 pr-12 rounded-lg border outline-none transition focus:ring-2"
            />

            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute right-4 top-1/2 -translate-y-1/2
                     text-gray-400 hover:text-[#174A3A] transition"
            >
              <Eye v-if="!showPassword" :size="20" />
              <EyeOff v-else :size="20" />
            </button>
          </div>
          <p v-if="passwordError" id="password-error" class="mt-1.5 flex items-start gap-2 text-[14px] text-[#DC2626]" role="alert">
            <CircleAlert :size="18" class="shrink-0 mt-0.5 text-[#DC2626]" />
            {{ passwordError }}
          </p>
        </div>

        <!-- Login Error Message -->
        <p
          v-if="message"
          class="flex items-start gap-2 text-sm text-red-600"
          role="alert"
        >
          <AlertCircle :size="18" class="shrink-0 mt-0.5 text-red-600" />
          {{ message }}
        </p>


        <!-- Remember Me -->
        <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">

          <label class="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" class="w-4 h-4 accent-[#174A3A]" />
            Remember me
          </label>

          <router-link
            to="/forgot-password"
            class="text-sm font-medium text-[#174A3A] hover:underline"
          >
            Forgot Password?
          </router-link>

        </div>

        <!-- Login Button -->
      
        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 bg-[#174A3A] text-white font-semibold
                 rounded-lg hover:bg-[#0F3D2E] transition duration-200
                 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {{ loading ? 'Logging in...' : 'Login' }}
        </button>

        
      </form>

      <!-- Register -->
      <p class="text-center text-sm text-gray-500 mt-7">
        Don't have an account?

        <router-link
          to="/register"
          class="font-semibold text-[#174A3A] hover:underline"
        >
          Register
        </router-link>
      </p>

    </div>

    <Transition name="toast">
      <div
        v-if="successMessage"
        class="fixed top-5 left-1/2 z-50 flex w-[calc(100%-32px)] max-w-md
               -translate-x-1/2 items-center gap-3 rounded-xl bg-green-50
               p-4 text-green-800 shadow-lg pointer-events-none"
        role="status"
        aria-live="polite"
      >
        <CheckCircle :size="22" class="shrink-0 text-green-600" />
        <p class="text-sm font-medium">{{ successMessage }}</p>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onUnmounted, ref } from 'vue'
import {
  Eye,
  EyeOff,
  Mail,
  AlertCircle,
  CircleAlert,
  CheckCircle
} from 'lucide-vue-next'
import axios from 'axios'
import { useAuthStore } from '../../stores/authStore'
import router from '../../router'

const logoUrl = new URL('../../assets/serey-logo-horizontal.svg', import.meta.url).href

// Form state
const email = ref('')
const password = ref('')
const emailError = ref('')
const passwordError = ref('')
const emailInput = ref<HTMLInputElement | null>(null)
const passwordInput = ref<HTMLInputElement | null>(null)

const showPassword = ref(false)
const loading = ref(false)
const authStore=useAuthStore();
// Feedback state
const message = ref('')
const successMessage = ref('')
let successToastTimeout: ReturnType<typeof setTimeout> | undefined

onUnmounted(() => {
  if (successToastTimeout) clearTimeout(successToastTimeout)
})


async function handleLogin() {
  message.value = ''
  successMessage.value = ''
  if(successToastTimeout)clearTimeout(successToastTimeout)
  emailError.value = ''
  passwordError.value = ''
  if(!email.value){
    emailError.value = 'Email is required.'
   
  }else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){
    emailError.value = 'Please enter a valid email address.'
    
  }
  if(!password.value){
    passwordError.value = 'Password is required.'
   
  }
  if(emailError.value || passwordError.value) {
    await nextTick()
    if(emailError.value) emailInput.value?.focus()
    else if(passwordError.value) passwordInput.value?.focus()

    return
  }
  loading.value = true
  try{
    await authStore.login({
      email:email.value,
      password:password.value
    })
   
    successMessage.value = 'Login successful.'
    successToastTimeout = setTimeout(() => {
      successMessage.value = ''

    }, 3000)
    const userRole = authStore.user?.role
    if (userRole === 'admin') {
      await new Promise(resolve => setTimeout(resolve, 1000))
      await router.replace('/admin/dashboard')
    } else if (userRole === 'staff') {
      await new Promise(resolve => setTimeout(resolve, 1000))
      await router.replace('/staff/staffdashboard')
    }
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status
      const serverMessage =
        typeof error.response?.data?.message === 'string'
          ? error.response.data.message
          : ''


      if (status === 401) {
        message.value = serverMessage || 'Invalid email or password.'
      } else if (status === 403) {
        message.value = serverMessage || 'Your account is inactive. Please contact support.'
      } else if (status === 422) {
        message.value = serverMessage || 'Please check your email and password.'
      } else if (status === 429) {
        message.value = serverMessage || 'Too many login attempts. Please wait and try again.'
      } else if (status && status >= 500) {
        message.value = serverMessage || 'Server error. Please try again later.'
      } else if (error.code === 'ECONNABORTED') {
        message.value = 'Request timed out while waiting for the server. Please try again.'
      } else {
        message.value = serverMessage || 'Unable to connect to the server. Please try again.'
      }
    } else if (error instanceof Error && error.message) {
      message.value = error.message
    } else {
      message.value = 'Unable to connect to the server. Please try again.'
    }
  } finally {
    loading.value = false
  }
}

function clearEmailError() {
  if (email.value) emailError.value = ''
}

function clearPasswordError() {
  if (password.value) passwordError.value = ''
}
</script>

<style lang="scss" scoped>
</style>
