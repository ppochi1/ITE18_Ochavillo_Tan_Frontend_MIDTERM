<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client', 'admin'] })
const auth = useAuthStore()
const router = useRouter()
const form = reactive({ name: '', email: '', phone: '' })
const notice = ref('')
onMounted(() => { auth.init(); Object.assign(form, { name: auth.user?.name || '', email: auth.user?.email || '', phone: auth.user?.phone || '' }) })
const save = () => { notice.value = 'Profile changes saved.' }
</script>
<template><div><AppHeader /><main class="page-shell page"><header class="heading"><p class="eyebrow">Account</p><h1 class="page-title">My profile</h1></header><form class="form" @submit.prevent="save"><p v-if="notice" class="notice" role="status">{{ notice }}</p><Field id="profile-name" v-model="form.name" label="Full name" /><Field id="profile-email" v-model="form.email" label="Email address" type="email" /><Field id="profile-phone" v-model="form.phone" label="Phone" /><div class="readonly"><span>Role</span><strong>{{ auth.role }}</strong></div><div class="actions"><Btn type="submit">Save changes</Btn><Btn variant="secondary" @click="auth.logout()">Sign out</Btn></div></form></main></div></template>
<style scoped>.page{padding-top:40px;padding-bottom:48px}.eyebrow{margin:0 0 7px;color:var(--primary);font-size:12px;font-weight:600;text-transform:uppercase}.heading{margin-bottom:20px}.form{display:grid;gap:16px;max-width:680px;padding:24px;background:#fff;border:1px solid var(--border);border-radius:14px}.readonly{display:grid;gap:3px;padding:10px 12px;background:var(--page);border-radius:8px}.readonly span{color:var(--muted);font-size:12px}.notice{margin:0;padding:10px 12px;color:var(--success);background:#e7f4ec;border-radius:8px}.actions{display:flex;gap:10px}@media(max-width:767px){.page{padding-top:26px}.actions{flex-direction:column}}</style>
