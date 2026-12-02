<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  AlertCircle,
  Asterisk,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  User,
} from 'lucide-vue-next';

const router = useRouter();
const LOGIN_ROUTE = '/login';

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const fieldErrors = reactive({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const isLoading = ref(false);

const alert = reactive({
  type: '', // 'success' | 'error'
  message: '',
});

function clearFieldError(field) {
  fieldErrors[field] = '';
}

function validateForm() {
  let isValid = true;

  fieldErrors.fullName = '';
  fieldErrors.email = '';
  fieldErrors.password = '';
  fieldErrors.confirmPassword = '';

  const trimmedName = form.fullName.trim();
  const trimmedEmail = form.email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!trimmedName) {
    fieldErrors.fullName = 'Full name is required.';
    isValid = false;
  } else if (trimmedName.length < 2) {
    fieldErrors.fullName = 'Full name must be at least 2 characters.';
    isValid = false;
  }

  if (!trimmedEmail) {
    fieldErrors.email = 'Email address is required.';
    isValid = false;
  } else if (!emailRegex.test(trimmedEmail)) {
    fieldErrors.email = 'Please enter a valid email address.';
    isValid = false;
  }

  if (!form.password) {
    fieldErrors.password = 'Password is required.';
    isValid = false;
  } else if (form.password.length < 8) {
    fieldErrors.password = 'Password must be at least 8 characters.';
    isValid = false;
  }

  if (!form.confirmPassword) {
    fieldErrors.confirmPassword = 'Please confirm your password.';
    isValid = false;
  } else if (form.password !== form.confirmPassword) {
    fieldErrors.confirmPassword = 'Passwords do not match.';
    isValid = false;
  }

  return isValid;
}

// TODO: Replace this mock function with your real fetch() call when your API is ready
async function submitRegisterToApi(payload) {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return {
    message: `Account created for ${payload.email}! Redirecting to login...`,
  };
}

async function handleSubmit() {
  alert.type = '';
  alert.message = '';

  if (!validateForm()) return;

  isLoading.value = true;

  const payload = {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    password: form.password,
  };

  try {
    const data = await submitRegisterToApi(payload);

    alert.type = 'success';
    alert.message = data.message || 'Account created successfully! Redirecting to login...';

    form.fullName = '';
    form.email = '';
    form.password = '';
    form.confirmPassword = '';

    setTimeout(() => {
      router.push(LOGIN_ROUTE);
    }, 1500);
  } catch (error) {
    alert.type = 'error';
    alert.message = error.message || 'Registration failed. Please check your details and try again.';
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#F4F8F1] flex items-center justify-center p-4 font-sans text-gray-800 antialiased">
    <!-- Register Card -->
    <div class="w-full max-w-[440px] bg-white rounded-2xl border border-[#DCE6DC] shadow-sm px-8 py-10">
      <!-- Header -->
      <div class="flex flex-col items-center text-center mb-7">
        <div class="w-16 h-16 rounded-full bg-[#F4F8F1] border border-[#DCE6DC] flex items-center justify-center mb-5 text-[#0F3D2E]">
          <User class="w-7 h-7" :stroke-width="1.75" />
        </div>
        <h1 class="text-[26px] font-bold text-[#0F3D2E] tracking-tight">Create an Account</h1>
        <p class="text-sm text-[#6B7280] mt-1.5">Please complete the form below to register.</p>
      </div>

      <!-- Success / Error Alert Banner -->
      <div
        v-if="alert.message"
        role="alert"
        :class="[
          'mb-5 rounded-lg border p-3.5 text-sm flex items-start gap-2.5',
          alert.type === 'success'
            ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
            : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]',
        ]"
      >
        <CheckCircle2
          v-if="alert.type === 'success'"
          class="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0"
          :stroke-width="2"
        />
        <AlertCircle
          v-else
          class="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0"
          :stroke-width="2"
        />
        <span class="font-medium leading-snug">{{ alert.message }}</span>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit" novalidate class="space-y-4">
        <!-- Full Name -->
        <div>
          <div class="flex items-center gap-1 mb-1.5">
            <label for="fullName" class="text-xs font-semibold text-[#0F3D2E]">Full Name</label>
            <Asterisk class="w-3 h-3 text-[#DC2626]" :stroke-width="2.5" aria-hidden="true" />
          </div>
          <div class="relative">
            <input
              id="fullName"
              v-model="form.fullName"
              @input="clearFieldError('fullName')"
              type="text"
              placeholder="Enter your full name"
              :class="[
                'w-full rounded-lg border bg-white px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-[#6B7280] focus:outline-none focus:ring-2 transition',
                fieldErrors.fullName
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#D1D5DB] focus:border-[#174A3A] focus:ring-[#174A3A]/20',
              ]"
            />
            <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
              <User class="w-4 h-4" :stroke-width="1.75" />
            </span>
          </div>
          <p v-if="fieldErrors.fullName" class="mt-1 text-xs font-medium text-[#DC2626]">
            {{ fieldErrors.fullName }}
          </p>
        </div>

        <!-- Email Address -->
        <div>
          <div class="flex items-center gap-1 mb-1.5">
            <label for="email" class="text-xs font-semibold text-[#0F3D2E]">Email Address</label>
            <Asterisk class="w-3 h-3 text-[#DC2626]" :stroke-width="2.5" aria-hidden="true" />
          </div>
          <div class="relative">
            <input
              id="email"
              v-model="form.email"
              @input="clearFieldError('email')"
              type="email"
              placeholder="Enter your email"
              :class="[
                'w-full rounded-lg border bg-white px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-[#6B7280] focus:outline-none focus:ring-2 transition',
                fieldErrors.email
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#D1D5DB] focus:border-[#174A3A] focus:ring-[#174A3A]/20',
              ]"
            />
            <span class="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
              <Mail class="w-4 h-4" :stroke-width="1.75" />
            </span>
          </div>
          <p v-if="fieldErrors.email" class="mt-1 text-xs font-medium text-[#DC2626]">
            {{ fieldErrors.email }}
          </p>
        </div>

        <!-- Password -->
        <div>
          <div class="flex items-center gap-1 mb-1.5">
            <label for="password" class="text-xs font-semibold text-[#0F3D2E]">Password</label>
            <Asterisk class="w-3 h-3 text-[#DC2626]" :stroke-width="2.5" aria-hidden="true" />
          </div>
          <div class="relative">
            <input
              id="password"
              v-model="form.password"
              @input="clearFieldError('password')"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Create a password"
              :class="[
                'w-full rounded-lg border bg-white px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-[#6B7280] focus:outline-none focus:ring-2 transition',
                fieldErrors.password
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#D1D5DB] focus:border-[#174A3A] focus:ring-[#174A3A]/20',
              ]"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              aria-label="Toggle password visibility"
              class="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-[#0F3D2E] focus:outline-none"
            >
              <EyeOff v-if="showPassword" class="w-4 h-4" :stroke-width="1.75" />
              <Eye v-else class="w-4 h-4" :stroke-width="1.75" />
            </button>
          </div>
          <p v-if="fieldErrors.password" class="mt-1 text-xs font-medium text-[#DC2626]">
            {{ fieldErrors.password }}
          </p>
        </div>

        <!-- Confirm Password -->
        <div>
          <div class="flex items-center gap-1 mb-1.5">
            <label for="confirmPassword" class="text-xs font-semibold text-[#0F3D2E]">Confirm Password</label>
            <Asterisk class="w-3 h-3 text-[#DC2626]" :stroke-width="2.5" aria-hidden="true" />
          </div>
          <div class="relative">
            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              @input="clearFieldError('confirmPassword')"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Confirm your password"
              :class="[
                'w-full rounded-lg border bg-white px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-[#6B7280] focus:outline-none focus:ring-2 transition',
                fieldErrors.confirmPassword
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
                  : 'border-[#D1D5DB] focus:border-[#174A3A] focus:ring-[#174A3A]/20',
              ]"
            />
            <button
              type="button"
              @click="showConfirmPassword = !showConfirmPassword"
              aria-label="Toggle confirm password visibility"
              class="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-[#0F3D2E] focus:outline-none"
            >
              <EyeOff v-if="showConfirmPassword" class="w-4 h-4" :stroke-width="1.75" />
              <Eye v-else class="w-4 h-4" :stroke-width="1.75" />
            </button>
          </div>
          <p v-if="fieldErrors.confirmPassword" class="mt-1 text-xs font-medium text-[#DC2626]">
            {{ fieldErrors.confirmPassword }}
          </p>
        </div>

        <!-- Submit Button -->
        <div class="pt-2">
          <button
            type="submit"
            :disabled="isLoading"
            class="w-full rounded-lg bg-[#174A3A] hover:bg-[#0F3D2E] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm py-3 px-4 transition flex items-center justify-center gap-2 shadow-sm"
          >
            <Loader2 v-if="isLoading" class="animate-spin h-4 w-4 text-white" :stroke-width="2" />
            <span>{{ isLoading ? 'Creating account...' : 'Register' }}</span>
          </button>
        </div>
      </form>

      <!-- Login Redirect Link -->
      <p class="mt-6 text-center text-xs text-[#6B7280]">
        Already have an account?
        <router-link :to="LOGIN_ROUTE" class="font-semibold text-[#174A3A] hover:text-[#0F3D2E] transition">Login</router-link>
      </p>
    </div>
  </div>
</template>