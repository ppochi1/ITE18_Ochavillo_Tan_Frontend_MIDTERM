<script setup>
const props = defineProps({ listing: { type: Object, required: true } })
const saved = useSavedStore()
const auth = useAuthStore()
const formatPrice = value => new Intl.NumberFormat('en-PH').format(Number(value) || 0)
const primaryImage = computed(() => props.listing.images?.find(image => image.primary) || props.listing.images?.[0])
const imageColor = computed(() => primaryImage.value?.color || 'teal')
</script>

<template>
  <article class="property-card">
    <div class="property-card__visual" :class="`swatch--${imageColor}`">
      <img v-if="primaryImage?.src" class="property-card__photo" :src="primaryImage.src" :alt="`${listing.title} property`">
      <span class="property-card__mode">{{ listing.mode === 'rent' ? 'For rent' : 'For sale' }}</span>
      <StatusPill :status="listing.status" />
      <button
        v-if="auth.role === 'client'"
        class="property-card__save"
        type="button"
        :aria-label="saved.isSaved(listing.id) ? 'Remove from saved properties' : 'Save property'"
        :aria-pressed="saved.isSaved(listing.id)"
        @click="saved.toggleSaved(listing.id)"
      >{{ saved.isSaved(listing.id) ? '♥' : '♡' }}</button>
      <NuxtLink class="property-card__image-link" :to="`/properties/${listing.id}`" :aria-label="`View ${listing.title}`" />
      <span v-if="!primaryImage?.src" class="visual-mark" role="img" :aria-label="`${listing.type} property illustration`"><span></span><i></i></span>
    </div>
    <div class="property-card__body">
      <p class="property-card__price">₱{{ formatPrice(listing.price) }}<span v-if="listing.mode === 'rent'">/month</span></p>
      <h2 class="property-card__title"><NuxtLink :to="`/properties/${listing.id}`">{{ listing.title }}</NuxtLink></h2>
      <p class="property-card__location">{{ listing.location }}</p>
      <p class="property-card__meta">
        <template v-if="listing.type !== 'Lot'">{{ listing.bedrooms }} {{ listing.bedrooms === 1 ? 'bed' : 'beds' }} <span>·</span> {{ listing.bathrooms }} {{ listing.bathrooms === 1 ? 'bath' : 'baths' }} <span>·</span></template>
        {{ listing.area }} sqm
      </p>
    </div>
  </article>
</template>

<style scoped>
.property-card { overflow: hidden; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-card); }
.property-card__visual { position: relative; display: flex; height: 208px; align-items: flex-start; justify-content: space-between; padding: 12px; overflow: hidden; }
.property-card__photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #f3f5f4; }
.property-card__mode { position: relative; z-index: 2; padding: 5px 9px; color: var(--ink); background: rgba(255,255,255,.92); border-radius: 999px; font-size: 12px; font-weight: 600; }
.property-card__visual :deep(.status-pill) { position: relative; z-index: 2; margin-left: auto; margin-right: 36px; }
.property-card__save { position: absolute; z-index: 3; top: 10px; right: 10px; width: 38px; height: 38px; color: var(--ink); background: #fff; border: 1px solid rgba(16,39,43,.12); border-radius: 50%; font-size: 22px; line-height: 1; }
.property-card__save[aria-pressed="true"] { color: var(--danger); }
.property-card__image-link { position: absolute; z-index: 1; inset: 0; }
.visual-mark { position: absolute; left: 50%; top: 52%; width: 116px; height: 88px; transform: translate(-50%,-50%); opacity: .78; }
.visual-mark span { position: absolute; left: 9px; right: 9px; bottom: 0; height: 58px; background: rgba(255,255,255,.78); border-radius: 3px 3px 0 0; }
.visual-mark::before { content: ''; position: absolute; z-index: 1; top: 2px; left: 27px; width: 60px; height: 60px; background: rgba(255,255,255,.78); transform: rotate(45deg); border-radius: 4px; }
.visual-mark i { position: absolute; z-index: 2; bottom: 0; left: 51px; width: 16px; height: 34px; background: rgba(16,39,43,.22); }
.swatch--teal { background: linear-gradient(140deg, #6ea69c, #1d625d); }
.swatch--blue { background: linear-gradient(140deg, #9fc2d1, #4a7892); }
.swatch--olive { background: linear-gradient(140deg, #c0bd82, #747943); }
.swatch--rose { background: linear-gradient(140deg, #d6a5a0, #995d63); }
.swatch--indigo { background: linear-gradient(140deg, #9da2c7, #555c8a); }
.swatch--bronze { background: linear-gradient(140deg, #d5b68f, #99714a); }
.swatch--green { background: linear-gradient(140deg, #a9c39d, #4c775e); }
.property-card__body { padding: 14px 16px 16px; }
.property-card__price { margin: 0 0 6px; font-size: 20px; font-weight: 700; letter-spacing: -.02em; }
.property-card__price span { margin-left: 3px; color: var(--muted); font-size: 12px; font-weight: 500; letter-spacing: 0; }
.property-card__title { margin: 0 0 3px; font-size: 15px; font-weight: 600; line-height: 1.4; }
.property-card__title a { text-decoration: none; }
.property-card__title a:hover { text-decoration: underline; }
.property-card__location, .property-card__meta { margin: 0; color: var(--muted); font-size: 12px; }
.property-card__meta { margin-top: 9px; color: var(--ink); }
.property-card__meta span { margin: 0 5px; color: #91a09f; }
</style>
