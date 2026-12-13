<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client', 'admin'] })
const auth = useAuthStore()
const { request } = useHomeFinderApi()
const viewings = ref([])
const loading = ref(true)
const error = ref('')
const notice = ref('')
useHead({ title: 'Viewings | PrimaNest' })
onMounted(async () => {
  auth.init()
  await loadViewings()
})
async function loadViewings() {
  try {
    const [items, properties] = await Promise.all([
      request('/viewings', { query: auth.role === 'admin' ? {} : { clientId: auth.user.id } }),
      request('/listings')
    ])
    viewings.value = items.map(item => ({ ...item, property: properties.find(property => String(property.id) === String(item.listingId)) }))
  } catch (reason) {
    error.value = reason?.data?.message || 'Your viewing requests could not be loaded.'
  } finally {
    loading.value = false
  }
}
const cancelViewing = async viewing => {
  try {
    await request(`/viewings/${encodeURIComponent(viewing.id)}`, { method: 'DELETE' })
    viewings.value = viewings.value.filter(item => String(item.id) !== String(viewing.id))
    notice.value = 'Viewing request cancelled.'
  } catch (reason) {
    error.value = reason?.data?.message || 'This viewing could not be cancelled.'
  }
  const decideViewing = async (viewing, status) => {
    try {
      await request(`/viewings/${encodeURIComponent(viewing.id)}`, { method: 'PATCH', body: { status } })
      viewing.status = status
      notice.value = `Viewing request ${status}.`
    } catch (reason) {
      error.value = reason?.data?.message || 'The viewing request could not be updated.'
    }
  }
}
const formatDate = value => new Date(value).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell content-page">
      <header class="page-heading"><div><p class="eyebrow">Scheduled visits</p><h1 class="page-title">{{ auth.role === 'admin' ? 'Viewing requests' : 'My viewings' }}</h1></div></header>
      <p v-if="error" class="notice notice--error" role="alert">{{ error }}</p>
      <p v-if="notice" class="notice" role="status">{{ notice }}</p>
      <p v-if="loading" class="notice" role="status">Loading your viewings…</p>
      <div v-else-if="viewings.length" class="rows">
        <ListRow v-for="viewing in viewings" :key="viewing.id" :title="viewing.property?.title || 'Property viewing'" :subtitle="viewing.property?.location || ''" :details="formatDate(viewing.dateTime)" :status="viewing.status">
          <template #actions>
            <template v-if="auth.role === 'admin'">
              <Btn v-if="viewing.status === 'pending'" @click="decideViewing(viewing, 'approved')">Approve</Btn>
              <Btn v-if="viewing.status === 'pending'" variant="secondary" @click="decideViewing(viewing, 'declined')">Decline</Btn>
            </template>
            <Btn v-else-if="viewing.status === 'pending' || viewing.status === 'approved'" variant="secondary" @click="cancelViewing(viewing)">Cancel viewing</Btn>
          </template>
        </ListRow>
      </div>
      <p v-else-if="!error" class="notice">You have no viewing requests yet.</p>
    </main>
  </div>
</template>

<style scoped>
.content-page { padding-top: 40px; padding-bottom: 48px; }
.page-heading { margin-bottom: 22px; }
.eyebrow { margin: 0 0 7px; color: var(--primary); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.rows { display: grid; gap: 12px; }
.notice { padding: 16px; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 10px; }
.notice--error { color: var(--danger); }
@media (max-width: 767px) { .content-page { padding-top: 26px; } }
</style>
