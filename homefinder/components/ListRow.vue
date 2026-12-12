<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  details: { type: String, default: '' },
  status: { type: String, default: '' }
})
</script>

<template>
  <article class="list-row">
    <div class="list-row__info">
      <h2 class="list-row__title">{{ title }}</h2>
      <p v-if="subtitle" class="list-row__subtitle">{{ subtitle }}</p>
      <p v-if="details" class="list-row__details">{{ details }}</p>
    </div>
    <div class="list-row__spacer"></div>
    <StatusPill v-if="status" :status="status" />
    <div class="list-row__actions"><slot name="actions" /></div>
  </article>
</template>

<style scoped>
.list-row { display: flex; align-items: center; gap: 14px; padding: 18px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-card); }
.list-row__info { min-width: 0; }
.list-row__title { margin: 0; font-size: 15px; font-weight: 600; }
.list-row__subtitle, .list-row__details { margin: 4px 0 0; color: var(--muted); font-size: 13px; }
.list-row__details { color: var(--ink); }
.list-row__spacer { flex: 1; }
.list-row__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.list-row__actions :deep(button), .list-row__actions :deep(a) { min-height: 40px; }
@media (max-width: 767px) {
  .list-row { align-items: flex-start; flex-wrap: wrap; gap: 10px; }
  .list-row__spacer { display: none; }
  .list-row__info { flex: 1 1 calc(100% - 100px); }
  .list-row__actions { flex: 1 0 100%; }
}
</style>
