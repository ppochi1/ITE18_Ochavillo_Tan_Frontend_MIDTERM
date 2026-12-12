<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['agent'] })
const auth = useAuthStore()
const { request } = useHomeFinderApi()
const viewings = ref([])
const loading = ref(true)
const error = ref('')
const notice = ref('')
useHead({ title: 'Viewing requests | HomeFinder' })
onMounted(async () => {
  auth.init()
  await loadRequests()
})
async function loadRequests() {
  try {
    const [items, properties, users] = await Promise.all([
      request('/viewings', { query: { agentId: auth.user.id } }),
      request('/listings'),
      request('/users')
    ])
    viewings.value = items.map(item => ({
      ...item,
      property: properties.find(property => String(property.id) === String(item.listingId)),
      client: users.find(user => String(user.id) === String(item.clientId))
    }))
  } catch (reason) {
    error.value = reason?.data?.message || 'Viewing requests could not be loaded.'
  } finally {
    loading.value = false
  }
}
const setStatus = async (viewing, status) => {
  try {
    await request(`/viewings/${encodeURIComponent(viewing.id)}`, { method: 'PATCH', body: { status } })
    viewing.status = status
    notice.value = `Viewing request ${status}.`
  } catch (reason) {
    error.value = reason?.data?.message || 'The viewing request could not be updated.'
  }
}
const formatDate = value => new Date(value).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell content-page">
      <header class="page-heading"><div><p class="eyebrow">Review requested visits</p><h1 class="page-title">Viewing requests</h1></div></header>
      <p v-if="error" class="notice notice--error" role="alert">{{ error }}</p>
      <p v-if="notice" class="notice" role="status">{{ notice }}</p>
      <p v-if="loading" class="notice" role="status">Loading viewing requests…</p>
      <div v-else-if="viewings.length" class="rows">
        <ListRow v-for="viewing in viewings" :key="viewing.id" :title="viewing.property?.title || 'Property viewing'" :subtitle="`${viewing.client?.name || 'Client'} · ${viewing.property?.location || ''}`" :details="formatDate(viewing.dateTime)" :status="viewing.status">
          <template #actions>
            <template v-if="viewing.status === 'pending'">
              <Btn @click="setStatus(viewing, 'approved')">Approve</Btn>
              <Btn variant="secondary" @click="setStatus(viewing, 'declined')">Decline</Btn>
            </template>
          </template>
        </ListRow>
      </div>
      <p v-else-if="!error" class="notice">There are no viewing requests for your listings.</p>
    </main>
  </div>
</template>

<style scoped>
.content-page { padding-top: 40px; padding-bottom: 48px; }
.page-heading { margin-bottom: 22px; }
.eyebrow { margin: 0 0 7px; color: var(--primary); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.rows { display: grid; gap: 12px; }
.notice { padding: 16px; margin: 12px 0; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 10px; }
.notice--error { color: var(--danger); }
@media (max-width: 767px) { .content-page { padding-top: 26px; } }
</style>
