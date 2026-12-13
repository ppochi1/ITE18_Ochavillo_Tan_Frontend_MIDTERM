<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client'] })
const auth = useAuthStore()
const router = useRouter()
const { request } = useHomeFinderApi()
const form = reactive({ mode: 'sale', minPrice: '', maxPrice: '', bedrooms: '', bathrooms: '', area: '', types: [], locations: [], notes: '' })
const error = ref('')
const submitting = ref(false)
useHead({ title: 'New preference | PrimaNest' })
const submit = async () => {
  error.value = ''
  if (!form.types.length || !form.locations.length) { error.value = 'Select at least one property type and one location.'; return }
  if (Number(form.minPrice) > Number(form.maxPrice)) { error.value = 'Minimum price cannot be higher than maximum price.'; return }
  submitting.value = true
  try {
    await request('/preferences', { method: 'POST', body: { ...form, minPrice: Number(form.minPrice), maxPrice: Number(form.maxPrice), bedrooms: Number(form.bedrooms), bathrooms: Number(form.bathrooms), area: Number(form.area), clientId: auth.user.id, status: 'active' } })
    await router.push('/preferences')
  } catch (reason) {
    error.value = reason?.data?.message || 'Preference could not be saved.'
  } finally { submitting.value = false }
}
</script>

<template>
  <div><AppHeader /><main class="page-shell page"><header class="heading"><p class="eyebrow">Property search</p><h1 class="page-title">New preference</h1></header>
    <form class="form" @submit.prevent="submit">
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <Field id="preference-mode" v-model="form.mode" label="Listing type" type="select" :options="[{label:'Sale',value:'sale'},{label:'Rent',value:'rent'}]" />
      <div class="grid"><Field id="preference-min" v-model="form.minPrice" label="Minimum price" type="number" /><Field id="preference-max" v-model="form.maxPrice" label="Maximum price" type="number" /><Field id="preference-beds" v-model="form.bedrooms" label="Minimum bedrooms" type="number" /><Field id="preference-baths" v-model="form.bathrooms" label="Minimum bathrooms" type="number" /><Field id="preference-area" v-model="form.area" label="Minimum area (sqm)" type="number" /></div>
      <fieldset><legend>Property types</legend><label><input v-model="form.types" type="checkbox" value="House"> House</label><label><input v-model="form.types" type="checkbox" value="Townhouse"> Townhouse</label><label><input v-model="form.types" type="checkbox" value="Lot Only"> Lot Only</label><label><input v-model="form.types" type="checkbox" value="Apartment"> Apartment</label></fieldset>
      <fieldset><legend>Locations</legend><label><input v-model="form.locations" type="checkbox" value="Ampayon, Butuan City"> Ampayon, Butuan City</label><label><input v-model="form.locations" type="checkbox" value="Libertad, Butuan City"> Libertad, Butuan City</label></fieldset>
      <Field id="preference-notes" v-model="form.notes" label="Notes" type="textarea" />
      <div class="actions"><Btn type="submit" :disabled="submitting">{{ submitting ? 'Saving…' : 'Save preference' }}</Btn><NuxtLink class="cancel-link" to="/preferences">Cancel</NuxtLink></div>
    </form>
  </main></div>
</template>
<style scoped>.page{padding-top:40px;padding-bottom:48px}.eyebrow{margin:0 0 7px;color:var(--primary);font-size:12px;font-weight:600;text-transform:uppercase}.heading{margin-bottom:20px}.form{display:grid;gap:16px;padding:24px;background:#fff;border:1px solid var(--border);border-radius:14px}.grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}fieldset{display:flex;flex-wrap:wrap;gap:14px;padding:14px;border:1px solid var(--border);border-radius:8px}legend{padding:0 6px;font-weight:600}fieldset label{display:flex;align-items:center;gap:7px}.actions{display:flex;gap:10px}.cancel-link{display:inline-flex;min-height:44px;align-items:center;padding:10px 16px;color:var(--ink);background:#fff;border:1px solid var(--border);border-radius:8px;text-decoration:none;font-weight:600}.form-error{margin:0;padding:10px 12px;color:var(--danger);background:#fce9e7;border-radius:8px}@media(max-width:767px){.page{padding-top:26px}.grid{grid-template-columns:1fr 1fr}.actions{flex-direction:column}}</style>
