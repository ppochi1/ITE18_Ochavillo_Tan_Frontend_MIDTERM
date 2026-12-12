<script setup>
defineProps({
  page: { type: Number, default: 1 },
  totalPages: { type: Number, default: 1 }
})
const emit = defineEmits(['update:page'])
</script>

<template>
  <nav class="pager" aria-label="Pagination">
    <button type="button" :disabled="page <= 1" @click="emit('update:page', page - 1)">Previous</button>
    <span>Page {{ page }} of {{ totalPages }}</span>
    <button type="button" :disabled="page >= totalPages" @click="emit('update:page', page + 1)">Next</button>
  </nav>
</template>

<style scoped>
.pager { display: flex; align-items: center; justify-content: center; gap: 16px; margin: 30px 0 10px; color: var(--muted); font-size: 13px; }
.pager button { min-height: 44px; padding: 8px 14px; color: var(--ink); background: #fff; border: 1px solid var(--border); border-radius: 8px; font-weight: 500; }
.pager button:disabled { cursor: not-allowed; opacity: .45; }
</style>
