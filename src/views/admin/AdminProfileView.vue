<template>
  <div class="mx-auto max-w-6xl space-y-6">
    <div>
      <h2 class="mt-1 text-2xl font-semibold tracking-tight text-[#103F31]">My profile</h2>
      <p class="mt-1 text-sm text-[#6B7280]">View and manage your administrator account.</p>
    </div>

    <p v-if="toast" role="status" class="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{{ toast }}</p>
    <ProfileHeader :profile="profile" />

    <div class="mx-auto grid w-full max-w-6xl items-stretch gap-6 lg:grid-cols-2">
      <ProfileInformation :profile="profile" />
      <AccountSettings @edit="openForm('edit')" @change-password="openForm('password')" />
    </div>

    <div v-if="activeForm" class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#103F31]/40 p-3 sm:items-center sm:p-6" @click.self="closeForm">
      <section v-if="activeForm === 'edit'" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title" class="my-auto w-full max-w-md overflow-x-hidden rounded-2xl border border-[#DCE6DC] bg-white p-5 shadow-xl sm:p-6">
        <div class="mb-5">
          <h2 id="edit-profile-title" class="text-lg font-semibold text-[#103F31]">Edit profile</h2>
          <p class="mt-1 text-sm text-[#6B7280]">Update your personal information.</p>
        </div>
        <EditProfileForm :profile="profile" :loading="profileLoading" :error="profileError" @cancel="closeForm" @save="handleProfileSave" />
      </section>

      <section v-else role="dialog" aria-modal="true" aria-labelledby="change-password-title" class="my-auto w-full max-w-md overflow-x-hidden rounded-2xl border border-[#DCE6DC] bg-white p-5 shadow-xl sm:p-6">
        <div class="mb-5">
          <h2 id="change-password-title" class="text-lg font-semibold text-[#103F31]">Change password</h2>
          <p class="mt-1 text-sm text-[#6B7280]">Choose a strong password to protect your account.</p>
        </div>
        <ChangePasswordForm :loading="passwordLoading" :error="passwordError" :success="passwordSuccess" @cancel="closeForm" @save="handlePasswordChange" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useAuthStore } from '../../stores/authStore';
import { changeAdminPassword, updateAdminProfile } from '../../services/adminProfileService';
import type { AdminProfile, ChangeAdminPasswordInput, UpdateAdminProfileInput } from '../../types/adminProfile';
import AccountSettings from '../../components/admin/profile/AccountSecurity.vue';
import ChangePasswordForm from '../../components/admin/profile/ChangePasswordForm.vue';
import EditProfileForm from '../../components/admin/profile/EditProfileForm.vue';
import ProfileHeader from '../../components/admin/profile/ProfileHeader.vue';
import ProfileInformation from '../../components/admin/profile/ProfileInformation.vue';

const authStore = useAuthStore();
const profile = computed<AdminProfile>(() => ({ ...authStore.user!, username: authStore.user!.username }));
const activeForm = ref<'edit' | 'password' | null>(null);
const profileLoading = ref(false);
const profileError = ref('');
const passwordLoading = ref(false);
const passwordError = ref('');
const passwordSuccess = ref('');
const toast = ref('');

function openForm(form: 'edit' | 'password') {
  profileError.value = '';
  passwordError.value = '';
  passwordSuccess.value = '';
  activeForm.value = form;
}
function closeForm() { activeForm.value = null; }
function showToast(message: string) {
  toast.value = message;
  window.setTimeout(() => { toast.value = ''; }, 4000);
}

async function handleProfileSave(input: UpdateAdminProfileInput) {
  profileError.value = '';
  profileLoading.value = true;
  try {
    const updated = await updateAdminProfile(input);
    authStore.syncUser({ ...authStore.user!, ...updated });
    closeForm();
    showToast('Profile updated successfully.');
  } catch (error) {
    profileError.value = error instanceof Error ? error.message : 'Unable to update your profile.';
  } finally {
    profileLoading.value = false;
  }
}

async function handlePasswordChange(input: ChangeAdminPasswordInput) {
  passwordError.value = '';
  passwordSuccess.value = '';
  if (input.newPassword.length < 8 || !/[A-Za-z]/.test(input.newPassword) || !/\d/.test(input.newPassword)) {
    passwordError.value = 'Use at least 8 characters, including a letter and a number.';
    return;
  }
  if (input.newPassword !== input.passwordConfirmation) {
    passwordError.value = 'The new password and confirmation do not match.';
    return;
  }
  passwordLoading.value = true;
  try {
    await changeAdminPassword(input);
    passwordSuccess.value = 'Password updated successfully.';
    closeForm();
    showToast('Password updated successfully.');
  } catch (error) {
    passwordError.value = error instanceof Error ? error.message : 'Unable to update your password.';
  } finally {
    passwordLoading.value = false;
  }
}
</script>
