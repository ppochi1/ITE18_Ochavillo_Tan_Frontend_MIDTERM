<script setup>
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
  min: { type: String, default: undefined },
  step: { type: String, default: undefined },
  autocomplete: { type: String, default: undefined }
})
const emit = defineEmits(['update:modelValue'])
const describedBy = computed(() => [
  props.hint && `${props.id}-hint`,
  props.error && `${props.id}-error`
].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label>
    <select
      v-if="type === 'select'"
      :id="id"
      class="field__control"
      :value="modelValue"
      :required="required"
      :aria-invalid="Boolean(error)"
      :aria-describedby="describedBy"
      @change="emit('update:modelValue', $event.target.value)"
    >
      <option value="">{{ placeholder || 'Select an option' }}</option>
      <option v-for="option in options" :key="option.value ?? option" :value="option.value ?? option">
        {{ option.label ?? option }}
      </option>
    </select>
    <textarea
      v-else-if="type === 'textarea'"
      :id="id"
      class="field__control field__control--textarea"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :aria-invalid="Boolean(error)"
      :aria-describedby="describedBy"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <input
      v-else
      :id="id"
      class="field__control"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :min="min"
      :step="step"
      :autocomplete="autocomplete"
      :aria-invalid="Boolean(error)"
      :aria-describedby="describedBy"
      @input="emit('update:modelValue', $event.target.value)"
    >
    <p v-if="hint" :id="`${id}-hint`" class="field__hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="field__error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.field { display: grid; gap: 6px; min-width: 0; }
.field__label { color: var(--ink); font-size: 13px; font-weight: 600; }
.field__control {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  color: var(--ink);
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
}
.field__control::placeholder { color: #829194; }
.field__control[aria-invalid="true"] { border-color: var(--danger); }
.field__control--textarea { min-height: 96px; resize: vertical; }
.field__hint, .field__error { margin: 0; font-size: 12px; }
.field__hint { color: var(--muted); }
.field__error { color: var(--danger); }
</style>
