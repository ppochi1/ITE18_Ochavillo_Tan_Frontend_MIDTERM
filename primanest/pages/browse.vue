<script setup>
definePageMeta({ middleware: 'browse-auth' })
const listings = useListingsStore()
const filters = computed({
  get: () => listings.filters,
  set: value => listings.setFilters(value)
})
const locations = ['Libertad, Butuan City', 'Ampayon, Butuan City', 'Poblacion, Cabadbaran City', 'San Francisco, Agusan del Sur', 'Poblacion, Surigao City']

useHead({ title: 'Find a home at Camella Prima Homes Ampayon | PrimaNest' })
onMounted(async () => {
  useAuthStore().init()
  useSavedStore().init()
  try {
    await listings.loadListings()
  } catch {
    // The store exposes the API error in the page.
  }
})
const search = async () => {
  listings.setFilters(filters.value)
  try {
    await listings.loadListings()
  } catch {
    // The store exposes the API error in the page.
  }
}
const reset = async () => {
  listings.setFilters({ city: '', type: '', mode: '', maxPrice: '', bedrooms: '' })
  try {
    await listings.loadListings()
  } catch {
    // The store exposes the API error in the page.
  }
}
const changePage = async page => {
  try {
    await listings.setPage(page)
  } catch {
    // The store exposes the API error in the page.
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell browse-page">
      <section class="browse-hero">
        <div>
          <p class="eyebrow">Camella Prima Homes Ampayon</p>
          <h1 class="page-title">Find a home at Camella Prima Homes Ampayon</h1>
          <p class="browse-hero__subtitle">Explore homes, lots and rentals in Ampayon, Butuan City.</p>
        </div>
        <div class="hero-graphic" aria-hidden="true"><span></span><i></i></div>
      </section>
      <FilterBar v-model:filters="filters" :locations="locations" @search="search" @reset="reset" />
      <section class="results">
        <div class="results__heading">
          <h2>Available properties</h2>
          <p v-if="!listings.loading">{{ listings.totalCount }} results <span v-if="listings.totalPages > 1">· Page {{ listings.page }} of {{ listings.totalPages }}</span></p>
        </div>
        <p v-if="listings.error" class="notice notice--error" role="alert">{{ listings.error }}</p>
        <p v-else-if="listings.loading" class="notice" role="status">Loading properties…</p>
        <div v-else-if="listings.listings.length" class="property-grid">
          <PropertyCard v-for="listing in listings.listings" :key="listing.id" :listing="listing" />
        </div>
        <p v-else class="empty-state">No listings match those filters. Try changing your search.</p>
        <Pager v-if="listings.listings.length || listings.page > 1" :page="listings.page" :total-pages="listings.totalPages" @update:page="changePage" />
      </section>
    </main>
  </div>
</template>

<style scoped>
.browse-page { padding-top: 40px; padding-bottom: 48px; }
.browse-hero { position: relative; display: flex; min-height: 180px; align-items: center; justify-content: space-between; margin-bottom: 24px; padding: 26px 34px; overflow: hidden; background: #e4efec; border-radius: var(--radius-card); }
.eyebrow { margin: 0 0 10px; color: var(--primary); font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; }
.browse-hero__subtitle { margin: 10px 0 0; color: var(--muted); font-size: 16px; }
.hero-graphic { position: relative; width: 172px; height: 128px; margin-right: 48px; opacity: .7; }
.hero-graphic::before { content: ''; position: absolute; top: 4px; left: 44px; width: 84px; height: 84px; background: #7faaa2; transform: rotate(45deg); border-radius: 6px; }
.hero-graphic span { position: absolute; z-index: 1; bottom: 0; left: 18px; width: 138px; height: 77px; background: #7faaa2; border-radius: 4px 4px 0 0; }
.hero-graphic i { position: absolute; z-index: 2; bottom: 0; left: 73px; width: 28px; height: 47px; background: #456f68; }
.results { padding-top: 30px; }
.results__heading { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.results__heading h2 { margin: 0; font-size: 20px; font-weight: 600; }
.results__heading p { margin: 0; color: var(--muted); font-size: 13px; }
.property-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.notice, .empty-state { padding: 18px; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 10px; }
.notice--error { color: var(--danger); }
@media (max-width: 900px) { .property-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) {
  .browse-page { padding-top: 22px; }
  .browse-hero { min-height: auto; padding: 22px; }
  .hero-graphic { display: none; }
  .property-grid { grid-template-columns: 1fr; gap: 14px; }
  .results__heading { align-items: flex-start; flex-direction: column; }
}
</style>
