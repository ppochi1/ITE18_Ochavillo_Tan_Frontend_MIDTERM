<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['client'] })
const saved = useSavedStore()
const { request } = useHomeFinderApi()
const listings = ref([])
const savedListings = computed(() => listings.value.filter(item => saved.ids.includes(String(item.id))))
const loading = ref(true)
const error = ref('')
useHead({ title: 'Saved properties | HomeFinder' })
onMounted(async () => {
  useAuthStore().init()
  saved.init()
  try {
    const all = await request('/listings')
    listings.value = all.filter(item => saved.ids.includes(String(item.id)))
  } catch (reason) {
    error.value = reason?.data?.message || 'Saved properties could not be loaded.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell content-page">
      <header class="page-heading"><div><p class="eyebrow">Your shortlist</p><h1 class="page-title">Saved properties</h1></div><p>{{ saved.ids.length }} saved</p></header>
      <p v-if="error" class="notice notice--error" role="alert">{{ error }}</p>
      <p v-else-if="loading" class="notice" role="status">Loading saved properties…</p>
      <div v-else-if="savedListings.length" class="property-grid"><PropertyCard v-for="listing in savedListings" :key="listing.id" :listing="listing" /></div>
      <p v-else class="notice">You haven't saved any properties yet. Browse listings and use the heart button to save one.</p>
    </main>
  </div>
</template>

<style scoped>
.content-page { padding-top: 40px; padding-bottom: 48px; }
.page-heading { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
.page-heading > p { margin: 0 0 4px; color: var(--muted); }
.eyebrow { margin: 0 0 7px; color: var(--primary); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.property-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.notice { padding: 18px; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 10px; }
.notice--error { color: var(--danger); }
@media (max-width: 900px) { .property-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) { .content-page { padding-top: 26px; } .property-grid { grid-template-columns: 1fr; gap: 14px; } }
</style>
