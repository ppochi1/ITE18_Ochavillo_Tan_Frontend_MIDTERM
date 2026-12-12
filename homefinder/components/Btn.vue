<script setup>
defineProps({
  variant: { type: String, default: 'primary' },
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false }
})
</script>

<template>
  <button class="btn" :class="`btn--${variant}`" :type="type" :disabled="disabled">
    <slot />
  </button>
</template>

<style scoped>
.btn {
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  font-weight: 600;
  line-height: 1.25;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.btn--primary { color: #fff; background: var(--primary); }
.btn--primary:hover:not(:disabled) { background: #0b5a53; }
.btn--secondary { color: var(--ink); background: #fff; border-color: var(--border); }
.btn--secondary:hover:not(:disabled) { background: #f5f8f7; border-color: #9aadaa; }
.btn:disabled { cursor: not-allowed; opacity: .6; }
</style>
