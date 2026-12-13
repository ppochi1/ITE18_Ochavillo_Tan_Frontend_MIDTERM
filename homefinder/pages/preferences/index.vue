<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client', 'admin'] })
const auth = useAuthStore()
const { request } = useHomeFinderApi()
const preferences = ref([])
const listings = ref([])
const loading = ref(true)
const error = ref('')

useHead({ title: 'Preferences | PrimaNest' })
onMounted(async () => {
  auth.init()
  try {
    const [allPreferences, allListings] = await Promise.all([request('/preferences'), request('/listings')])
    preferences.value = auth.role === 'admin' ? allPreferences : allPreferences.filter(item => item.clientId === auth.user?.id)
    listings.value = allListings
  } catch (reason) {
    error.value = reason?.data?.message || 'Preferences could not be loaded.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell page">
      <header class="heading">
        <div><p class="eyebrow">Property search</p><h1 class="page-title">{{ auth.role === 'admin' ? 'Client preferences' : 'My preferences' }}</h1></div>
        <NuxtLink v-if="auth.role === 'client'" class="add-link" to="/preferences/new">Add preference</NuxtLink>
      </header>
      <p v-if="error" class="notice error" role="alert">{{ error }}</p>
      <p v-if="loading" class="notice" role="status">Loading preferences…</p>
      <section v-else class="preference-list">
        <article v-for="preference in preferences" :key="preference.id" class="preference-card">
          <div class="preference-card__head">
            <div><h2>{{ preference.mode === 'rent' ? 'Rent' : 'Sale' }} preference</h2><p>Budget: ₱{{ Number(preference.minPrice).toLocaleString() }}–₱{{ Number(preference.maxPrice).toLocaleString() }}</p></div>
            <StatusPill :status="preference.status" />
          </div>
          <dl>
            <div><dt>Minimum bedrooms</dt><dd>{{ preference.bedrooms }}</dd></div>
            <div><dt>Bathrooms</dt><dd>{{ preference.bathrooms }}</dd></div>
            <div><dt>Area</dt><dd>{{ preference.area }} sqm</dd></div>
            <div><dt>Property types</dt><dd>{{ preference.types.join(', ') }}</dd></div>
            <div><dt>Locations</dt><dd>{{ preference.locations.join(', ') }}</dd></div>
          </dl>
          <p v-if="preference.notes" class="notes">{{ preference.notes }}</p>
        </article>
        <p v-if="!preferences.length" class="empty-state">No preferences have been added yet.</p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.page { padding-top: 40px; padding-bottom: 48px; }.heading { display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:24px }.eyebrow { margin:0 0 7px; color:var(--primary); font-size:12px; font-weight:600; text-transform:uppercase }.add-link{display:inline-flex;min-height:44px;align-items:center;padding:10px 16px;color:#fff;background:var(--primary);border-radius:8px;text-decoration:none;font-weight:600}.preference-list { display:grid; gap:14px }.preference-card { padding:20px; background:#fff; border:1px solid var(--border); border-radius:14px }.preference-card__head { display:flex; justify-content:space-between; gap:12px }.preference-card h2 { margin:0 0 4px; font-size:18px }.preference-card p { margin:0; color:var(--muted) }.preference-card dl { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:12px; margin:18px 0 }.preference-card dl div { padding:10px; background:var(--page); border-radius:8px }.preference-card dt { color:var(--muted); font-size:12px }.preference-card dd { margin:3px 0 0; font-weight:600 }.notes { margin-top:12px!important }.notice,.empty-state { padding:14px; background:#fff; border:1px solid var(--border); border-radius:8px }.error { color:var(--danger) }@media(max-width:767px){.page{padding-top:26px}.heading{align-items:flex-start;flex-direction:column;gap:14px}.preference-card dl{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>
