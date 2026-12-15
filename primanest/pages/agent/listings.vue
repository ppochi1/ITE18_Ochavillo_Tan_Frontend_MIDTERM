<script setup>
definePageMeta({ middleware: 'role', allowedRoles: ['agent'] })
const auth = useAuthStore()
const { request } = useHomeFinderApi()
const listings = ref([])
const loading = ref(true)
const submitting = ref(false)
const error = ref('')
const notice = ref('')
const imageManagerId = ref(null)
const types = ['House', 'Condo', 'Lot', 'Apartment']
const locations = ['Libertad, Butuan City', 'Ampayon, Butuan City', 'Poblacion, Cabadbaran City', 'San Francisco, Agusan del Sur', 'Poblacion, Surigao City']
const colorOptions = ['teal', 'blue', 'olive', 'rose', 'indigo', 'bronze', 'green']
const form = reactive({ title: '', type: '', location: '', mode: '', price: '', area: '', bedrooms: '', bathrooms: '' })
useHead({ title: 'My listings | HomeFinder' })
onMounted(async () => {
  auth.init()
  await loadListings()
})
async function loadListings() {
  try {
    listings.value = await request('/listings', { query: { agentId: auth.user.id } })
  } catch (reason) {
    error.value = reason?.data?.message || 'Your listings could not be loaded.'
  } finally {
    loading.value = false
  }
}
const postListing = async () => {
  error.value = ''
  notice.value = ''
  if (!form.title.trim() || !form.type || !form.location || !form.mode || Number(form.price) <= 0 || Number(form.area) <= 0) {
    error.value = 'Complete the required fields with a valid price and area.'
    return
  }
  submitting.value = true
  try {
    const listing = await request('/listings', {
      method: 'POST',
      body: {
        ...form,
        id: `p-${Date.now()}`,
        price: Number(form.price),
        area: Number(form.area),
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        status: 'available',
        description: '',
        images: [{ color: 'teal', primary: true }, { color: 'blue' }, { color: 'olive' }],
        agentId: auth.user.id
      }
    })
    listings.value.unshift(listing)
    Object.assign(form, { title: '', type: '', location: '', mode: '', price: '', area: '', bedrooms: '', bathrooms: '' })
    notice.value = 'Your listing has been posted.'
  } catch (reason) {
    error.value = reason?.data?.message || 'Your listing could not be posted. Please try again.'
  } finally {
    submitting.value = false
  }
}
const updateStatus = async (listing, status) => {
  try {
    await request(`/listings/${encodeURIComponent(listing.id)}`, { method: 'PATCH', body: { status } })
    listing.status = status
    notice.value = 'Listing status updated.'
  } catch (reason) {
    error.value = reason?.data?.message || 'Listing status could not be updated.'
  }
}
const updateImageColor = async (listing, imageIndex, color) => {
  const updatedImages = listing.images.map((image, index) => index === imageIndex ? { ...image, color } : image)
  try {
    await request(`/listings/${encodeURIComponent(listing.id)}`, { method: 'PATCH', body: { images: updatedImages } })
    listing.images = updatedImages
    notice.value = 'Placeholder image color saved.'
  } catch (reason) {
    error.value = reason?.data?.message || 'Image placeholder could not be updated.'
  }
}
</script>

<template>
  <div>
    <AppHeader />
    <main class="page-shell agent-page">
      <header class="page-heading">
        <div><p class="eyebrow">Manage your properties</p><h1 class="page-title">My listings</h1></div>
        <StatusPill status="account-approved" />
      </header>
      <p v-if="error" class="notice notice--error" role="alert">{{ error }}</p>
      <p v-if="notice" class="notice" role="status">{{ notice }}</p>
      <section class="post-card">
        <h2>Post a new listing</h2>
        <form class="listing-form" @submit.prevent="postListing">
          <Field id="listing-title" v-model="form.title" label="Title" placeholder="e.g. Bright family home" required />
          <Field id="listing-type" v-model="form.type" label="Property type" type="select" :options="types" placeholder="Select type" required />
          <Field id="listing-location" v-model="form.location" label="Location" type="select" :options="locations" placeholder="Select location" required />
          <Field id="listing-mode" v-model="form.mode" label="Buy or rent" type="select" :options="[{ value: 'sale', label: 'For sale' }, { value: 'rent', label: 'For rent' }]" placeholder="Select" required />
          <Field id="listing-price" v-model="form.price" label="Price (₱)" type="number" min="1" required />
          <Field id="listing-area" v-model="form.area" label="Area (sqm)" type="number" min="1" required />
          <Field id="listing-bedrooms" v-model="form.bedrooms" label="Bedrooms" type="number" min="0" />
          <Field id="listing-bathrooms" v-model="form.bathrooms" label="Bathrooms" type="number" min="0" />
          <div class="listing-form__submit"><Btn type="submit" :disabled="submitting">{{ submitting ? 'Posting…' : 'Post listing' }}</Btn></div>
        </form>
      </section>
      <section class="listing-section">
        <h2>Your listings <span>({{ listings.length }})</span></h2>
        <p v-if="loading" class="notice" role="status">Loading listings…</p>
        <div v-else-if="listings.length" class="rows">
          <div v-for="listing in listings" :key="listing.id">
            <ListRow :title="listing.title" :subtitle="`${listing.type} · ${listing.location}`" :details="`₱${new Intl.NumberFormat('en-PH').format(listing.price)} · ${listing.area} sqm`" :status="listing.status">
              <template #actions>
                <label class="sr-only" :for="`status-${listing.id}`">Listing status for {{ listing.title }}</label>
                <select :id="`status-${listing.id}`" class="status-select" :value="listing.status" @change="updateStatus(listing, $event.target.value)">
                  <option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option>
                </select>
                <Btn variant="secondary" @click="imageManagerId = imageManagerId === listing.id ? null : listing.id">Manage images</Btn>
              </template>
            </ListRow>
            <div v-if="imageManagerId === listing.id" class="image-manager">
              <p>Manage placeholder image colours</p>
              <label v-for="(image, index) in listing.images" :key="index" class="image-manager__field">
                Photo {{ index + 1 }}{{ image.primary ? ' (primary)' : '' }}
                <select :value="image.color" @change="updateImageColor(listing, index, $event.target.value)">
                  <option v-for="color in colorOptions" :key="color" :value="color">{{ color }}</option>
                </select>
              </label>
            </div>
          </div>
        </div>
        <p v-else class="notice">You haven't posted any listings yet.</p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.agent-page { padding-top: 40px; padding-bottom: 48px; }
.page-heading { display: flex; align-items: end; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
.eyebrow { margin: 0 0 7px; color: var(--primary); font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; }
.post-card { padding: 22px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-card); }
.post-card h2, .listing-section h2 { margin: 0 0 16px; font-size: 18px; }
.listing-form { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; align-items: end; }
.listing-form__submit { grid-column: 1 / -1; }
.listing-section { margin-top: 30px; }
.listing-section h2 span { color: var(--muted); font-size: 14px; font-weight: 500; }
.rows { display: grid; gap: 10px; }
.status-select, .image-manager select { min-height: 40px; padding: 8px 10px; color: var(--ink); background: #fff; border: 1px solid var(--border); border-radius: 8px; }
.notice { padding: 14px; margin: 12px 0; color: var(--muted); background: #fff; border: 1px solid var(--border); border-radius: 8px; }
.notice--error { color: var(--danger); }
.image-manager { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 14px 18px; background: #eef4f2; border-radius: 0 0 10px 10px; }
.image-manager p { flex: 0 0 100%; margin: 0; font-size: 13px; font-weight: 600; }
.image-manager__field { display: grid; gap: 5px; font-size: 12px; }
@media (max-width: 900px) { .listing-form { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 767px) { .agent-page { padding-top: 26px; } .post-card { padding: 16px; } .listing-form { grid-template-columns: 1fr; } }
</style>
