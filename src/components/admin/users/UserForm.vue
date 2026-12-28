<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  X,
} from 'lucide-vue-next';
import type { UserValidationErrors } from '../../../types/user';

type FormField = 'name' | 'email' | 'password' | 'passwordConfirmation';

export interface UserFormSubmitValues {
  name: string;
  email: string;
  password?: string;
  passwordConfirmation?: string;
}

const props = withDefaults(
  defineProps<{
    mode: 'create' | 'edit';
    initialName?: string;
    initialEmail?: string;
    submitting?: boolean;
    serverErrors?: UserValidationErrors;
  }>(),
  {
    initialName: '',
    initialEmail: '',
    submitting: false,
    serverErrors: () => ({}),
  }
);

const emit = defineEmits<{
  (e: 'submit', values: UserFormSubmitValues): void;
  (e: 'cancel'): void;
}>();

const isCreate = computed(() => props.mode === 'create');

const form = reactive({
  name: props.initialName,
  email: props.initialEmail,
  password: '',
  passwordConfirmation: '',
});

const fieldErrors = reactive<Record<FormField, string>>({
  name: '',
  email: '',
  password: '',
  passwordConfirmation: '',
});

const showPassword = ref(false);
const showConfirmPassword = ref(false);

watch(
  () => [props.initialName, props.initialEmail],
  ([name, email]) => {
    form.name = name ?? '';
    form.email = email ?? '';
  }
);

watch(
  () => props.serverErrors,
  (errors) => {
    clearAllErrors();
    if (!errors) return;

    const mapField = (key: string): FormField | null => {
      if (key === 'name') return 'name';
      if (key === 'email') return 'email';
      if (key === 'password') return 'password';
      if (key === 'password_confirmation' || key === 'passwordConfirmation') {
        return 'passwordConfirmation';
      }
      return null;
    };

    for (const [key, messages] of Object.entries(errors)) {
      const target = mapField(key);
      if (target && messages?.[0]) {
        fieldErrors[target] = messages[0];
      }
    }
  },
  { deep: true }
);

function clearFieldError(field: FormField): void {
  fieldErrors[field] = '';
}

function clearAllErrors(): void {
  fieldErrors.name = '';
  fieldErrors.email = '';
  fieldErrors.password = '';
  fieldErrors.passwordConfirmation = '';
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validate(): boolean {
  clearAllErrors();

  const name = form.name.trim();
  const email = form.email.trim();

  if (!name) {
    fieldErrors.name = 'Name is required.';
  } else if (name.length > 255) {
    fieldErrors.name = 'Name must not exceed 255 characters.';
  }

  if (!email) {
    fieldErrors.email = 'Email is required.';
  } else if (!isValidEmail(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (isCreate.value) {
    if (!form.password) {
      fieldErrors.password = 'Password is required.';
    }

    if (!form.passwordConfirmation) {
      fieldErrors.passwordConfirmation = 'Confirm password is required.';
    } else if (form.password !== form.passwordConfirmation) {
      fieldErrors.passwordConfirmation = 'Confirm password must match password.';
    }
  }

  return !Object.values(fieldErrors).some(Boolean);
}

function handleSubmit(): void {
  if (props.submitting || !validate()) return;

  if (isCreate.value) {
    emit('submit', {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      passwordConfirmation: form.passwordConfirmation,
    });
  } else {
    emit('submit', {
      name: form.name.trim(),
      email: form.email.trim(),
    });
  }
}

const inputBorderClass = (hasError: boolean) =>
  hasError
    ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10'
    : 'border-[#D1D5DB] focus:border-[#174A3A] focus:ring-2 focus:ring-[#174A3A]/10';
</script>

<template>
  <form
    novalidate
    class="rounded-xl border border-[#E3EBE5] bg-white p-4 shadow-[0_4px_16px_rgba(24,59,48,0.035)] sm:p-6"
    @submit.prevent="handleSubmit"
  >
    <div class="border-b border-[#E7EEE7] pb-4">
      <h2 class="text-base font-semibold text-[#183B30]">
        {{ isCreate ? 'Receptionist Account Details' : 'Account Information' }}
      </h2>
      <p class="mt-0.5 text-xs leading-5 text-[#88948D]">
        {{
          isCreate
            ? 'Enter the receptionist name, email address, and initial password.'
            : 'Update the receptionist name and email address. Password and role cannot be changed here.'
        }}
      </p>
    </div>

    <div class="mt-5 grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
      <!-- Name -->
      <div>
        <label
          for="user-name"
          class="mb-1.5 block text-xs font-medium text-[#183B30]"
        >
          Name <span class="text-[#B42323]" aria-hidden="true">*</span>
        </label>
        <input
          id="user-name"
          v-model="form.name"
          type="text"
          autocomplete="name"
          maxlength="255"
          placeholder="e.g. Sokha Chan"
          :disabled="submitting"
          :aria-invalid="Boolean(fieldErrors.name)"
          :aria-describedby="fieldErrors.name ? 'user-name-error' : undefined"
          class="h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#183B30] outline-none transition placeholder:text-[#88948D] disabled:bg-[#F4F8F1] disabled:opacity-70"
          :class="inputBorderClass(Boolean(fieldErrors.name))"
          @input="clearFieldError('name')"
        />
        <p
          v-if="fieldErrors.name"
          id="user-name-error"
          role="alert"
          class="mt-1.5 text-xs text-[#B42323]"
        >
          {{ fieldErrors.name }}
        </p>
      </div>

      <!-- Email -->
      <div>
        <label
          for="user-email"
          class="mb-1.5 block text-xs font-medium text-[#183B30]"
        >
          Email <span class="text-[#B42323]" aria-hidden="true">*</span>
        </label>
        <input
          id="user-email"
          v-model="form.email"
          type="email"
          autocomplete="email"
          placeholder="receptionist@sereyhotel.com"
          :disabled="submitting"
          :aria-invalid="Boolean(fieldErrors.email)"
          :aria-describedby="fieldErrors.email ? 'user-email-error' : undefined"
          class="h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-[#183B30] outline-none transition placeholder:text-[#88948D] disabled:bg-[#F4F8F1] disabled:opacity-70"
          :class="inputBorderClass(Boolean(fieldErrors.email))"
          @input="clearFieldError('email')"
        />
        <p
          v-if="fieldErrors.email"
          id="user-email-error"
          role="alert"
          class="mt-1.5 text-xs text-[#B42323]"
        >
          {{ fieldErrors.email }}
        </p>
      </div>

      <!-- Password fields (Create mode only) -->
      <template v-if="isCreate">
        <div>
          <label
            for="user-password"
            class="mb-1.5 block text-xs font-medium text-[#183B30]"
          >
            Password <span class="text-[#B42323]" aria-hidden="true">*</span>
          </label>
          <div class="relative">
            <input
              id="user-password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Enter password"
              :disabled="submitting"
              :aria-invalid="Boolean(fieldErrors.password)"
              :aria-describedby="fieldErrors.password ? 'user-password-error' : 'user-password-hint'"
              class="h-11 w-full rounded-lg border bg-white pl-3.5 pr-11 text-sm text-[#183B30] outline-none transition placeholder:text-[#88948D] disabled:bg-[#F4F8F1] disabled:opacity-70"
              :class="inputBorderClass(Boolean(fieldErrors.password))"
              @input="clearFieldError('password')"
            />
            <button
              type="button"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              class="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B7280] transition hover:text-[#174A3A] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
              @click="showPassword = !showPassword"
            >
              <Eye v-if="!showPassword" class="h-4 w-4" aria-hidden="true" />
              <EyeOff v-else class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p
            v-if="fieldErrors.password"
            id="user-password-error"
            role="alert"
            class="mt-1.5 text-xs text-[#B42323]"
          >
            {{ fieldErrors.password }}
          </p>
          <p
            v-else
            id="user-password-hint"
            class="mt-1.5 text-xs text-[#88948D]"
          >
            Must meet the backend password policy requirements.
          </p>
        </div>

        <div>
          <label
            for="user-password-confirmation"
            class="mb-1.5 block text-xs font-medium text-[#183B30]"
          >
            Confirm Password <span class="text-[#B42323]" aria-hidden="true">*</span>
          </label>
          <div class="relative">
            <input
              id="user-password-confirmation"
              v-model="form.passwordConfirmation"
              :type="showConfirmPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Re-enter password"
              :disabled="submitting"
              :aria-invalid="Boolean(fieldErrors.passwordConfirmation)"
              :aria-describedby="
                fieldErrors.passwordConfirmation ? 'user-password-confirmation-error' : undefined
              "
              class="h-11 w-full rounded-lg border bg-white pl-3.5 pr-11 text-sm text-[#183B30] outline-none transition placeholder:text-[#88948D] disabled:bg-[#F4F8F1] disabled:opacity-70"
              :class="inputBorderClass(Boolean(fieldErrors.passwordConfirmation))"
              @input="clearFieldError('passwordConfirmation')"
            />
            <button
              type="button"
              :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
              class="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[#6B7280] transition hover:text-[#174A3A] focus-visible:outline-2 focus-visible:outline-[#174A3A]"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <Eye v-if="!showConfirmPassword" class="h-4 w-4" aria-hidden="true" />
              <EyeOff v-else class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p
            v-if="fieldErrors.passwordConfirmation"
            id="user-password-confirmation-error"
            role="alert"
            class="mt-1.5 text-xs text-[#B42323]"
          >
            {{ fieldErrors.passwordConfirmation }}
          </p>
        </div>
      </template>
    </div>

    <div class="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#DCE6DC] pt-5 sm:flex-row sm:items-center sm:justify-end">
      <button
        type="button"
        :disabled="submitting"
        class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#174A3A] transition hover:bg-[#F4F8F1] focus-visible:outline-2 focus-visible:outline-[#174A3A] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        @click="emit('cancel')"
      >
        <X class="h-4 w-4" aria-hidden="true" />
        Cancel
      </button>

      <button
        type="submit"
        :disabled="submitting"
        class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#174A3A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F3D2E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174A3A] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        <LoaderCircle
          v-if="submitting"
          class="h-4 w-4 animate-spin"
          aria-hidden="true"
        />
        <CheckCircle2 v-else class="h-4 w-4" aria-hidden="true" />
        <span>
          {{
            submitting
              ? isCreate
                ? 'Creating...'
                : 'Saving...'
              : isCreate
                ? 'Create User'
                : 'Save Changes'
          }}
        </span>
      </button>
    </div>
  </form>
</template>
