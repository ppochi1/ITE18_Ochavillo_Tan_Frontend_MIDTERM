<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client', 'admin'] })
const auth = useAuthStore()
const { request } = useHomeFinderApi()
const transactions = ref([])
const listings = ref([])
const loading = ref(true)
useHead({ title: 'Transactions | PrimaNest' })
onMounted(async () => {
  auth.init()
  const [allTransactions, allListings] = await Promise.all([request('/transactions'), request('/listings')])
  listings.value = allListings
  transactions.value = auth.role === 'admin' ? allTransactions : allTransactions.filter(item => item.clientId === auth.user?.id)
  loading.value = false
})
const listingName = id => listings.value.find(item => item.id === id)?.title || 'Property'
</script>
<template><div><AppHeader /><main class="page-shell page"><header class="heading"><div><p class="eyebrow">Deals and records</p><h1 class="page-title">{{ auth.role === 'admin' ? 'Transactions and commissions' : 'My transactions' }}</h1></div></header><p v-if="loading" class="notice">Loading transactions…</p><div v-else class="rows"><ListRow v-for="transaction in transactions" :key="transaction.id" :title="listingName(transaction.listingId)" :subtitle="transaction.type === 'sale' ? 'Sale' : 'Rent'" :details="`₱${Number(transaction.finalPrice).toLocaleString()}`" :status="transaction.status"><template #actions><span v-if="auth.role==='client'" class="payment-note">Payments happen outside PrimaNest</span></template></ListRow><p v-if="!transactions.length" class="notice">No transactions found.</p></div></main></div></template>
<style scoped>.page{padding-top:40px;padding-bottom:48px}.eyebrow{margin:0 0 7px;color:var(--primary);font-size:12px;font-weight:600;text-transform:uppercase}.heading{margin-bottom:22px}.rows{display:grid;gap:10px}.notice{padding:14px;background:#fff;border:1px solid var(--border);border-radius:8px}.payment-note{color:var(--muted);font-size:12px}@media(max-width:767px){.page{padding-top:26px}}</style>
