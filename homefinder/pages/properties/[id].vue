<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client'] })
const route = useRoute()
const auth = useAuthStore()
const saved = useSavedStore()
const { request } = useHomeFinderApi()
const listing = ref(null)
const agent = ref(null)
const loading = ref(true)
const error = ref('')
const notice = ref('')

useHead({ title: 'Property details | HomeFinder' })
onMounted(async () => {
  auth.init()
  saved.init()
  try {
    const data = await request(`/listings/${encodeURIComponent(route.params.id)}`)
    listing.value = data
    agent.value = await request(`/users/${encodeURIComponent(data.agentId)}`)
  } catch (reason) {
    error.value = reason?.data?.message || 'Property details could not be loaded.'
  } finally {
    loading.value = false
  }
})
const toggleSaved = () => {
  if (!listing.value || auth.role !== 'client') return
  const updated = saved.toggleSaved(listing.value.id)
  if (!updated) return
  notice.value = saved.isSaved(listing.value.id) ? 'Property saved.' : 'Property removed from saved.'
}
const sendInquiry = async text => {
  try {
    await request('/inquiries', {
      method: 'POST',
      body: {
        id: `inq-${Date.now()}`,
        clientId: auth.user.id,
        agentId: listing.value.agentId,
        listingId: listing.value.id,
        status: 'open',
        messages: [{ id: `msg-${Date.now()}`, senderId: auth.user.id, text, createdAt: new Date().toISOString() }]
      }
    })
    notice.value = 'Your inquiry was sent to the agent.'
  } catch (reason) {
    notice.value = reason?.data?.message || 'Your inquiry could not be sent. Please try again.'
  }
}
const requestViewing = async dateTime => {
  try {
    await request('/viewings', {
      method: 'POST',
      body: {
        id: `view-${Date.now()}`,
        listingId: listing.value.id,
        clientId: auth.user.id,
        agentId: listing.value.agentId,
        dateTime: new Date(dateTime).toISOString(),
        status: 'pending'
      }
    })
    notice.value = 'Viewing request sent. You can follow its status under My viewings.'
  } catch (reason) {
    notice.value = reason?.data?.message || 'Your viewing request could not be sent. Please try again.'
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell detail-page">
      <NuxtLink class="back-link" to="/">← Back to results</NuxtLink>
      <p v-if="error" class="page-message page-message--error" role="alert">{{ error }}</p>
      <p v-else-if="loading" class="page-message" role="status">Loading property…</p>
      <template v-else-if="listing">
        <p v-if="notice" class="page-message" role="status">{{ notice }}</p>
        <div class="detail-grid">
          <section class="detail-content">
            <ImageGallery :images="listing.images" :title="listing.title" />
            <div class="detail-heading">
              <div><p class="detail-location">{{ listing.location }} · {{ listing.type }}</p><h1>{{ listing.title }}</h1></div>
              <StatusPill :status="listing.status" />
            </div>
            <section class="description">
              <h2>About this property</h2>
              <p>{{ listing.description }}</p>
            </section>
          </section>
          <BookingPanel :listing="listing" :agent="agent || {}" :saved="saved.isSaved(listing.id)" @save="toggleSaved" @inquiry="sendInquiry" @viewing="requestViewing" />
        </div>
      </template>
    </main>
  </div>
</template>

<style scoped>
.detail-page { padding-top: 26px; padding-bottom: 48px; }
.back-link { display: inline-flex; min-height: 44px; align-items: center; margin-bottom: 12px; color: var(--primary); font-weight: 600; text-decoration: none; }
.back-link:hover { text-decoration: underline; }
.detail-grid { display: grid; grid-template-columns: minmax(0, 752px) minmax(320px, 400px); gap: 32px; align-items: start; }
.detail-heading { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 24px 0 18px; }
.detail-heading h1 { margin: 2px 0 0; font-size: 24px; font-weight: 600; }
.detail-location { margin: 0; color: var(--muted); font-size: 13px; }
.description { padding-top: 20px; border-top: 1px solid var(--border); }
.description h2 { margin: 0 0 8px; font-size: 18px; }
.description p { margin: 0; color: #3f5356; font-size: 14px; line-height: 1.8; }
.page-message { padding: 14px; margin: 12px 0; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 8px; }
.page-message--error { color: var(--danger); }
@media (max-width: 900px) { .detail-grid { grid-template-columns: minmax(0, 1fr) 330px; gap: 20px; } }
@media (max-width: 767px) { .detail-grid { grid-template-columns: 1fr; } .detail-heading h1 { font-size: 21px; } }
</style>
