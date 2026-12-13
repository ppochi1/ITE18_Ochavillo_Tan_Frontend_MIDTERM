<script setup>
const props = defineProps({ images: { type: Array, default: () => [] }, title: { type: String, default: 'Property' } })
const activeIndex = ref(0)
const imageColor = image => image?.color || 'teal'
const visibleImages = computed(() => {
  if (props.images.some(image => image.src)) return props.images.filter(image => image.src)
  return props.images.length ? props.images : [{ color: 'teal', primary: true }, { color: 'blue' }, { color: 'olive' }, { color: 'rose' }]
})
</script>

<template>
  <section class="gallery" aria-label="Property photos">
    <div class="gallery__main" :class="`swatch--${imageColor(visibleImages[activeIndex])}`" role="img" :aria-label="`${title} photo ${activeIndex + 1}`">
      <img v-if="visibleImages[activeIndex]?.src" class="gallery__photo" :src="visibleImages[activeIndex].src" :alt="`${title} photo ${activeIndex + 1}`">
      <span v-else class="gallery__illustration" aria-hidden="true"></span>
    </div>
    <div class="gallery__thumbs" aria-label="Choose a photo">
      <button
        v-for="(image, index) in visibleImages.slice(0, 4)"
        :key="`${image.color}-${index}`"
        type="button"
        class="gallery__thumb"
        :class="[`swatch--${imageColor(image)}`, { 'gallery__thumb--active': activeIndex === index }]"
        :aria-label="`Show photo ${index + 1} of ${title}`"
        :aria-pressed="activeIndex === index"
        @click="activeIndex = index"
      ><img v-if="image.src" class="gallery__photo" :src="image.src" alt=""><span v-else class="gallery__illustration" aria-hidden="true"></span></button>
    </div>
  </section>
</template>

<style scoped>
.gallery { display: grid; gap: 10px; }
.gallery__main { position: relative; display: grid; min-height: 390px; place-items: center; overflow: hidden; border-radius: var(--radius-card); }
.gallery__photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #f3f5f4; }
.gallery__thumbs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.gallery__thumb { position: relative; height: 92px; padding: 0; overflow: hidden; border: 2px solid transparent; border-radius: 10px; }
.gallery__thumb--active { border-color: var(--primary); }
.gallery__illustration { position: relative; display: block; width: 144px; height: 112px; opacity: .8; }
.gallery__illustration::before { content: ''; position: absolute; top: 7px; left: 37px; width: 70px; height: 70px; background: rgba(255,255,255,.8); transform: rotate(45deg); border-radius: 4px; }
.gallery__illustration::after { content: ''; position: absolute; left: 12px; right: 12px; bottom: 0; height: 68px; background: rgba(255,255,255,.8); border-radius: 3px 3px 0 0; }
.swatch--teal { background: linear-gradient(140deg,#6ea69c,#1d625d); }
.swatch--blue { background: linear-gradient(140deg,#9fc2d1,#4a7892); }
.swatch--olive { background: linear-gradient(140deg,#c0bd82,#747943); }
.swatch--rose { background: linear-gradient(140deg,#d6a5a0,#995d63); }
.swatch--indigo { background: linear-gradient(140deg,#9da2c7,#555c8a); }
.swatch--bronze { background: linear-gradient(140deg,#d5b68f,#99714a); }
.swatch--green { background: linear-gradient(140deg,#a9c39d,#4c775e); }
@media (max-width: 767px) {
  .gallery__main { min-height: 260px; }
  .gallery__thumb { height: 68px; }
}
</style>
