<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client', 'agent'] })
const auth = useAuthStore()
const { request } = useHomeFinderApi()
const threads = ref([])
const selectedId = ref(null)
const error = ref('')
const loading = ref(true)
useHead({ title: 'Inquiries | HomeFinder' })
onMounted(async () => {
  auth.init()
  await loadThreads()
})
async function loadThreads() {
  loading.value = true
  error.value = ''
  try {
    const query = auth.role === 'agent' ? { agentId: auth.user.id } : { clientId: auth.user.id }
    const [items, properties, users] = await Promise.all([
      request('/inquiries', { query }),
      request('/listings'),
      request('/users')
    ])
    threads.value = items.map(thread => {
      const property = properties.find(item => String(item.id) === String(thread.listingId))
      const otherUserId = auth.role === 'agent' ? thread.clientId : thread.agentId
      const otherUser = users.find(user => String(user.id) === String(otherUserId))
      const lastMessage = thread.messages?.[thread.messages.length - 1]?.text || ''
      return {
        ...thread,
        title: property?.title || 'Property inquiry',
        subtitle: `${otherUser?.name || 'HomeFinder member'} · ${property?.location || ''}`,
        lastMessage
      }
    })
    if (!selectedId.value && threads.value.length) selectedId.value = threads.value[0].id
  } catch (reason) {
    error.value = reason?.data?.message || 'Inquiries could not be loaded. Please try again.'
  } finally {
    loading.value = false
  }
}
const sendReply = async ({ threadId, text }) => {
  const thread = threads.value.find(item => String(item.id) === String(threadId))
  if (!thread) return
  const updatedMessages = [...(thread.messages || []), {
    id: `msg-${Date.now()}`,
    senderId: auth.user.id,
    text,
    createdAt: new Date().toISOString()
  }]
  try {
    await request(`/inquiries/${encodeURIComponent(thread.id)}`, {
      method: 'PATCH',
      body: { messages: updatedMessages, status: 'replied' }
    })
    thread.messages = updatedMessages
    thread.status = 'replied'
    thread.lastMessage = text
  } catch (reason) {
    error.value = reason?.data?.message || 'Your reply could not be sent.'
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell inquiries-page">
      <header class="page-heading"><div><p class="eyebrow">Keep every conversation in one place</p><h1 class="page-title">Inquiries</h1></div></header>
      <p v-if="error" class="notice notice--error" role="alert">{{ error }}</p>
      <p v-if="loading" class="notice" role="status">Loading inquiries…</p>
      <InquiryThread v-else :threads="threads" :selected-id="selectedId" :current-user-id="auth.user?.id" @select="selectedId = $event" @send="sendReply" />
    </main>
  </div>
</template>

<style scoped>
.inquiries-page { padding-top: 40px; padding-bottom: 48px; }
.page-heading { margin-bottom: 22px; }
.eyebrow { margin: 0 0 7px; color: var(--primary); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.notice { padding: 14px; margin: 10px 0; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 8px; }
.notice--error { color: var(--danger); }
@media (max-width: 767px) { .inquiries-page { padding-top: 26px; } }
</style>
