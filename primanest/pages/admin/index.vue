<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['admin'] })
const { request } = useHomeFinderApi()
const applications = ref([])
const listings = ref([])
const lookups = ref([])
const loading = ref(true)
const error = ref('')
const notice = ref('')
const propertyType = ref('')
const location = ref('')
useHead({ title: 'Admin dashboard | HomeFinder' })
onMounted(async () => {
  useAuthStore().init()
  await loadAdminData()
})
async function loadAdminData() {
  try {
    const [agents, allListings, allLookups] = await Promise.all([
      request('/users', { query: { role: 'agent', status: 'pending' } }),
      request('/listings'),
      request('/lookups')
    ])
    applications.value = agents
    listings.value = allListings
    lookups.value = allLookups
  } catch (reason) {
    error.value = reason?.data?.message || 'Admin data could not be loaded.'
  } finally {
    loading.value = false
  }
}
const reviewApplication = async (agent, status) => {
  try {
    await request(`/users/${encodeURIComponent(agent.id)}`, { method: 'PATCH', body: { status } })
    applications.value = applications.value.filter(item => String(item.id) !== String(agent.id))
    notice.value = `${agent.name}'s application was ${status}.`
  } catch (reason) {
    error.value = reason?.data?.message || 'The agent application could not be updated.'
  }
}
const addLookup = async kind => {
  const value = kind === 'type' ? propertyType.value.trim() : location.value.trim()
  if (!value) {
    error.value = `Enter a ${kind === 'type' ? 'property type' : 'location'} before adding it.`
    return
  }
  try {
    const entry = await request('/lookups', {
      method: 'POST',
      body: { id: `${kind}-${Date.now()}`, kind, name: value }
    })
    lookups.value.push(entry)
    if (kind === 'type') propertyType.value = ''
    else location.value = ''
    error.value = ''
    notice.value = `${kind === 'type' ? 'Property type' : 'Location'} added.`
  } catch (reason) {
    error.value = reason?.data?.message || 'The lookup could not be added.'
  }
}
const removeListing = async listing => {
  try {
    await request(`/listings/${encodeURIComponent(listing.id)}`, { method: 'DELETE' })
    listings.value = listings.value.filter(item => String(item.id) !== String(listing.id))
    notice.value = 'Listing removed.'
  } catch (reason) {
    error.value = reason?.data?.message || 'The listing could not be removed.'
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell admin-page">
      <header class="page-heading"><div><p class="eyebrow">Platform management</p><h1 class="page-title">Admin dashboard</h1></div></header>
      <p v-if="error" class="notice notice--error" role="alert">{{ error }}</p>
      <p v-if="notice" class="notice" role="status">{{ notice }}</p>
      <p v-if="loading" class="notice" role="status">Loading admin data…</p>
      <template v-else>
        <section class="admin-section">
          <h2>Agent applications <span>({{ applications.length }} pending)</span></h2>
          <div v-if="applications.length" class="rows">
            <ListRow v-for="agent in applications" :key="agent.id" :title="agent.name" :subtitle="agent.agency || 'Independent agent'" :details="`Licence number: ${agent.licenseNumber || 'Not provided'} · ${agent.email}`" status="pending">
              <template #actions><Btn @click="reviewApplication(agent, 'approved')">Approve</Btn><Btn variant="secondary" @click="reviewApplication(agent, 'declined')">Reject</Btn></template>
            </ListRow>
          </div>
          <p v-else class="empty-note">No pending agent applications.</p>
        </section>
        <section class="admin-section">
          <h2>Property type and location lookups</h2>
          <div class="lookup-card">
            <form class="lookup-form" @submit.prevent="addLookup('type')">
              <Field id="new-type" v-model="propertyType" label="Property type" placeholder="e.g. Townhouse" />
              <Btn type="submit">Add type</Btn>
            </form>
            <form class="lookup-form" @submit.prevent="addLookup('location')">
              <Field id="new-location" v-model="location" label="Location" placeholder="e.g. Butuan City" />
              <Btn type="submit">Add location</Btn>
            </form>
            <div class="lookup-list">
              <p><strong>Types:</strong> {{ lookups.filter(item => item.kind === 'type').map(item => item.name).join(', ') || 'None' }}</p>
              <p><strong>Locations:</strong> {{ lookups.filter(item => item.kind === 'location').map(item => item.name).join(', ') || 'None' }}</p>
            </div>
          </div>
        </section>
        <section class="admin-section">
          <h2>Listing moderation <span>({{ listings.length }})</span></h2>
          <div class="rows">
            <ListRow v-for="listing in listings" :key="listing.id" :title="listing.title" :subtitle="`${listing.type} · ${listing.location}`" :details="`₱${new Intl.NumberFormat('en-PH').format(listing.price)}`" :status="listing.status">
              <template #actions><Btn variant="secondary" @click="removeListing(listing)">Remove listing</Btn></template>
            </ListRow>
          </div>
        </section>
      </template>
    </main>
  </div>
</template>

<style scoped>
.admin-page { padding-top: 40px; padding-bottom: 48px; }
.page-heading { margin-bottom: 22px; }
.eyebrow { margin: 0 0 7px; color: var(--primary); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.admin-section { margin-top: 30px; }
.admin-section h2 { margin: 0 0 14px; font-size: 18px; }
.admin-section h2 span { color: var(--muted); font-size: 13px; font-weight: 500; }
.rows { display: grid; gap: 10px; }
.lookup-card { padding: 18px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-card); }
.lookup-form { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 12px; margin-bottom: 16px; }
.lookup-list { padding-top: 10px; border-top: 1px solid var(--border); color: var(--muted); font-size: 13px; overflow-wrap: anywhere; }
.lookup-list p { margin: 8px 0; }
.lookup-list strong { color: var(--ink); }
.empty-note, .notice { padding: 14px; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 8px; }
.notice { margin: 10px 0; }
.notice--error { color: var(--danger); }
@media (max-width: 767px) { .admin-page { padding-top: 26px; } .lookup-form { grid-template-columns: 1fr; } .lookup-form :deep(.btn) { width: 100%; } }
</style>
