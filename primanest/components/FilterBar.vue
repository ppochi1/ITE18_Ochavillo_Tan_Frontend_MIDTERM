<script setup>
const props = defineProps({
  filters: { type: Object, required: true },
  locations: { type: Array, default: () => [] },
  types: { type: Array, default: () => ['House', 'Condo', 'Lot', 'Apartment'] }
})
const emit = defineEmits(['update:filters', 'search', 'reset'])
const expanded = ref(false)
const update = (key, value) => emit('update:filters', { ...props.filters, [key]: value })
</script>

<template>
  <section class="filter-panel" aria-label="Filter listings">
    <button class="filter-panel__toggle" type="button" :aria-expanded="expanded" @click="expanded = !expanded">
      Filter listings <span aria-hidden="true">{{ expanded ? '−' : '+' }}</span>
    </button>
    <div class="filters" :class="{ 'filters--open': expanded }">
      <Field id="filter-city" label="City or area" type="select" :model-value="filters.city" :options="locations" placeholder="All locations" @update:model-value="update('city', $event)" />
      <Field id="filter-type" label="Property type" type="select" :model-value="filters.type" :options="types" placeholder="Any type" @update:model-value="update('type', $event)" />
      <Field id="filter-mode" label="Buy or rent" type="select" :model-value="filters.mode" :options="[{ value: 'sale', label: 'Buy' }, { value: 'rent', label: 'Rent' }]" placeholder="Buy or rent" @update:model-value="update('mode', $event)" />
      <Field id="filter-price" label="Max price (₱)" type="number" min="0" placeholder="Any price" :model-value="filters.maxPrice" @update:model-value="update('maxPrice', $event)" />
      <Field id="filter-bedrooms" label="Bedrooms" type="select" :model-value="filters.bedrooms" :options="['1', '2', '3', '4']" placeholder="Any" @update:model-value="update('bedrooms', $event)" />
      <div class="filters__actions">
        <Btn @click="emit('search')">Search</Btn>
        <Btn variant="secondary" @click="emit('reset')">Clear</Btn>
      </div>
    </div>
  </section>
</template>

<style scoped>
.filter-panel { padding: 18px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-card); }
.filter-panel__toggle { display: none; }
.filters { display: grid; grid-template-columns: 1.3fr 1fr 1fr 1fr .8fr auto; align-items: end; gap: 12px; }
.filters__actions { display: flex; gap: 8px; }
.filters__actions :deep(.btn) { padding-inline: 13px; }
@media (max-width: 1000px) {
  .filters { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .filters__actions { grid-column: 1 / -1; }
}
@media (max-width: 767px) {
  .filter-panel { padding: 12px; }
  .filter-panel__toggle { display: flex; width: 100%; min-height: 44px; align-items: center; justify-content: space-between; padding: 0 4px; background: transparent; border: 0; color: var(--ink); font-weight: 600; }
  .filters { display: none; grid-template-columns: 1fr; padding-top: 12px; }
  .filters--open { display: grid; }
  .filters__actions { grid-column: auto; }
  .filters__actions :deep(.btn) { flex: 1; }
}
</style>
