<script setup>
const auth = useAuthStore()
const router = useRouter()
const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  role: 'client',
  licenseNumber: '',
  agency: ''
})
const errors = reactive({ name: '', email: '', phone: '', password: '', confirmPassword: '', licenseNumber: '' })
const formError = ref('')
const notice = ref('')
const submitting = ref(false)
useHead({ title: 'Create an account | HomeFinder' })
onMounted(() => auth.init())
const validate = () => {
  errors.name = form.name.trim() ? '' : 'Full name is required.'
  errors.email = !form.email.trim() ? 'Email is required.' : !isValidEmail(form.email) ? 'Enter a valid email address.' : ''
  errors.phone = isValidPhone(form.phone) ? '' : 'Use the format 09XX XXX XXXX.'
  errors.password = !form.password ? 'Password is required.' : form.password.length < 8 ? 'Use at least 8 characters.' : ''
  errors.confirmPassword = !form.confirmPassword ? 'Please confirm your password.' : form.confirmPassword !== form.password ? 'Passwords do not match.' : ''
  errors.licenseNumber = form.role === 'agent' ? (!form.licenseNumber.trim() ? 'Licence number is required for agents.' : !isValidLicense(form.licenseNumber) ? 'Use the format REB-00000.' : '') : ''
  return !Object.values(errors).some(Boolean)
}
const submit = async () => {
  formError.value = ''
  notice.value = ''
  if (!validate()) return
  submitting.value = true
  try {
    const { confirmPassword, ...account } = form
    const user = await auth.register({ ...account, name: account.name.trim(), email: account.email.trim(), phone: account.phone.trim() })
    if (user.role === 'agent') {
      notice.value = 'Your agent application was submitted. An administrator must approve your account before you can sign in.'
      Object.assign(form, { name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'client', licenseNumber: '', agency: '' })
    } else {
      await router.push('/')
    }
  } catch (reason) {
    formError.value = reason?.data?.message || reason?.message || 'Your account could not be created. Please try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <AuthCard>
      <h1 class="auth-title">Create your account</h1>
      <p class="auth-subtitle">Join HomeFinder to find or list a property.</p>
      <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
      <p v-if="notice" class="form-notice" role="status">{{ notice }}</p>
      <form class="auth-form" @submit.prevent="submit">
        <Field id="register-name" v-model="form.name" label="Full name" autocomplete="name" required :error="errors.name" />
        <Field id="register-email" v-model="form.email" label="Email address" type="email" autocomplete="email" required :error="errors.email" />
        <Field id="register-phone" v-model="form.phone" label="Phone (optional)" type="tel" autocomplete="tel" placeholder="0917 555 0123" :error="errors.phone" />
        <Field id="register-password" v-model="form.password" label="Password" type="password" autocomplete="new-password" required hint="Use at least 8 characters." :error="errors.password" />
        <Field id="register-confirm" v-model="form.confirmPassword" label="Confirm password" type="password" autocomplete="new-password" required :error="errors.confirmPassword" />
        <fieldset class="role-options">
          <legend>Account type</legend>
          <label><input v-model="form.role" type="radio" value="client"> Client</label>
          <label><input v-model="form.role" type="radio" value="agent"> Agent</label>
        </fieldset>
        <template v-if="form.role === 'agent'">
          <Field id="register-license" v-model="form.licenseNumber" label="Licence number" placeholder="REB-12345" required :error="errors.licenseNumber" />
          <Field id="register-agency" v-model="form.agency" label="Agency (optional)" placeholder="Agency name" />
          <p class="approval-note">Agent accounts require administrator approval before you can sign in and manage listings.</p>
        </template>
        <Btn type="submit" :disabled="submitting">{{ submitting ? 'Creating account…' : 'Create account' }}</Btn>
      </form>
      <p class="auth-footer">Already have an account? <NuxtLink to="/sign-in">Sign in</NuxtLink></p>
    </AuthCard>
  </div>
</template>

<style scoped>
.auth-title { margin: 0; font-size: 24px; font-weight: 700; }
.auth-subtitle { margin: 6px 0 18px; color: var(--muted); }
.auth-form { display: grid; gap: 13px; }
.auth-form :deep(.btn) { width: 100%; margin-top: 3px; }
.role-options { display: flex; flex-wrap: wrap; gap: 18px; padding: 0; margin: 2px 0; border: 0; }
.role-options legend { margin-bottom: 8px; font-size: 13px; font-weight: 600; }
.role-options label { display: inline-flex; min-height: 36px; align-items: center; gap: 7px; color: var(--ink); }
.role-options input { width: 18px; height: 18px; accent-color: var(--primary); }
.approval-note, .form-notice { padding: 11px 12px; margin: 0; color: #155e39; background: #e7f4ec; border-radius: 8px; font-size: 12px; }
.auth-footer { margin: 18px 0 0; color: var(--muted); text-align: center; }
.auth-footer a { color: var(--primary); font-weight: 600; text-decoration: none; }
.form-error { padding: 10px 12px; color: var(--danger); background: #fce9e7; border-radius: 8px; font-size: 13px; }
</style>
