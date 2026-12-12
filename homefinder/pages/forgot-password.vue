<script setup>
const { request } = useHomeFinderApi()
const email = ref('')
const emailError = ref('')
const formError = ref('')
const notice = ref('')
const submitting = ref(false)
useHead({ title: 'Reset your password | HomeFinder' })
const submit = async () => {
  emailError.value = !email.value.trim() ? 'Email is required.' : !isValidEmail(email.value) ? 'Enter a valid email address.' : ''
  formError.value = ''
  notice.value = ''
  if (emailError.value) return
  submitting.value = true
  try {
    await request('/users', { query: { email: email.value.trim() } })
    notice.value = 'If an account exists for that email, password reset instructions will be sent.'
  } catch (reason) {
    formError.value = reason?.data?.message || 'The reset request could not be sent. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <AuthCard>
      <h1 class="auth-title">Forgot your password?</h1>
      <p class="auth-subtitle">Enter the email address linked to your account.</p>
      <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
      <p v-if="notice" class="form-notice" role="status">{{ notice }}</p>
      <form class="auth-form" @submit.prevent="submit">
        <Field id="reset-email" v-model="email" label="Email address" type="email" autocomplete="email" required :error="emailError" />
        <Btn type="submit" :disabled="submitting">{{ submitting ? 'Sending…' : 'Send reset link' }}</Btn>
      </form>
      <NuxtLink class="back-link" to="/sign-in">← Back to sign in</NuxtLink>
    </AuthCard>
  </div>
</template>

<style scoped>
.auth-title { margin: 0; font-size: 24px; font-weight: 700; }
.auth-subtitle { margin: 7px 0 20px; color: var(--muted); }
.auth-form { display: grid; gap: 16px; }
.auth-form :deep(.btn) { width: 100%; }
.back-link { display: inline-flex; min-height: 44px; align-items: center; margin-top: 15px; color: var(--primary); font-size: 13px; font-weight: 600; text-decoration: none; }
.back-link:hover { text-decoration: underline; }
.form-error { padding: 10px 12px; color: var(--danger); background: #fce9e7; border-radius: 8px; font-size: 13px; }
.form-notice { padding: 11px 12px; color: #155e39; background: #e7f4ec; border-radius: 8px; font-size: 13px; }
</style>
