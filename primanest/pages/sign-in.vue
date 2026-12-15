<script setup>
const auth = useAuthStore()
const router = useRouter()
const { request } = useHomeFinderApi()
const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })
const formError = ref('')
const submitting = ref(false)
useHead({ title: 'Sign in | PrimaNest' })
onMounted(() => {
  auth.init()
  if (auth.user) router.replace('/browse')
})
const validate = () => {
  errors.email = !form.email.trim() ? 'Email is required.' : !isValidEmail(form.email) ? 'Enter a valid email address.' : ''
  errors.password = !form.password ? 'Password is required.' : ''
  return !errors.email && !errors.password
}
const submit = async () => {
  formError.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    await auth.login(form.email.trim(), form.password)
    await router.push('/browse')
  } catch (reason) {
    formError.value = reason?.data?.message || reason?.message || 'Sign in failed. Check your connection and try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <AuthCard>
      <h1 class="auth-title">Welcome back</h1>
      <p class="auth-subtitle">Sign in to continue to PrimaNest.</p>
      <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
      <form class="auth-form" @submit.prevent="submit">
        <Field id="signin-email" v-model="form.email" label="Email address" type="email" autocomplete="email" required :error="errors.email" />
        <Field id="signin-password" v-model="form.password" label="Password" type="password" autocomplete="current-password" required :error="errors.password" />
        <NuxtLink class="forgot-link" to="/forgot-password">Forgot password?</NuxtLink>
        <Btn type="submit" :disabled="submitting">{{ submitting ? 'Signing in…' : 'Sign in' }}</Btn>
      </form>
      <p class="auth-footer">New to PrimaNest? <NuxtLink to="/register">Create an account</NuxtLink></p>
      <details class="demo-hint">
        <summary>Demo accounts</summary>
        <p>Paul Vincent (Client): client.demo@example.com · ClientDemo123!</p>
        <p>Dean Mark (Admin): admin.demo@example.com · AdminDemo123!</p>
      </details>
    </AuthCard>
  </div>
</template>

<style scoped>
.auth-title { margin: 0; font-size: 24px; font-weight: 700; }
.auth-subtitle { margin: 6px 0 20px; color: var(--muted); }
.auth-form { display: grid; gap: 16px; }
.auth-form :deep(.btn) { width: 100%; margin-top: 2px; }
.forgot-link { justify-self: end; color: var(--primary); font-size: 13px; font-weight: 600; text-decoration: none; }
.forgot-link:hover, .auth-footer a:hover { text-decoration: underline; }
.auth-footer { margin: 20px 0 0; color: var(--muted); text-align: center; }
.auth-footer a { color: var(--primary); font-weight: 600; text-decoration: none; }
.form-error { padding: 10px 12px; color: var(--danger); background: #fce9e7; border-radius: 8px; font-size: 13px; }
.demo-hint { margin-top: 18px; color: var(--muted); font-size: 12px; }
.demo-hint summary { cursor: pointer; font-weight: 600; }
.demo-hint p { margin: 7px 0 0; }
</style>
