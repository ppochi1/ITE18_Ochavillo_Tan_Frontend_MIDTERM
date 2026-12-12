<script setup>
const props = defineProps({
  listing: { type: Object, required: true },
  agent: { type: Object, default: () => ({ name: 'HomeFinder agent' }) },
  saved: { type: Boolean, default: false }
})
const emit = defineEmits(['save', 'inquiry', 'viewing'])
const auth = useAuthStore()
const inquiry = ref('')
const dateTime = ref('')
const viewingError = ref('')
const messageError = ref('')
const formatPrice = value => new Intl.NumberFormat('en-PH').format(Number(value) || 0)
const minDateTime = computed(() => {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 16)
})
const sendInquiry = () => {
  if (!inquiry.value.trim()) {
    messageError.value = 'Write a message before sending.'
    return
  }
  messageError.value = ''
  emit('inquiry', inquiry.value.trim())
  inquiry.value = ''
}
const requestViewing = () => {
  if (!dateTime.value || new Date(dateTime.value).getTime() <= Date.now()) {
    viewingError.value = 'Choose a future date and time.'
    return
  }
  viewingError.value = ''
  emit('viewing', dateTime.value)
  dateTime.value = ''
}
</script>

<template>
  <aside class="booking-panel" aria-label="Property details and contact agent">
    <p class="booking-panel__price">₱{{ formatPrice(listing.price) }}<span v-if="listing.mode === 'rent'"> / month</span></p>
    <div class="booking-panel__facts">
      <span v-if="listing.type !== 'Lot'">{{ listing.bedrooms }} beds</span>
      <span v-if="listing.type !== 'Lot'">{{ listing.bathrooms }} baths</span>
      <span>{{ listing.area }} sqm</span>
      <span>{{ listing.mode === 'rent' ? 'For rent' : 'For sale' }}</span>
    </div>
    <div class="booking-panel__agent">
      <div class="agent-avatar" aria-hidden="true">{{ agent.name?.slice(0, 1) || 'A' }}</div>
      <div><strong>{{ agent.name }}</strong><StatusPill status="approved-agent" /></div>
    </div>
    <Btn v-if="auth.role === 'client'" class="booking-panel__save" variant="secondary" :aria-pressed="saved" @click="emit('save')">{{ saved ? 'Saved property · Remove' : 'Save this property' }}</Btn>
    <form class="booking-panel__form" @submit.prevent="sendInquiry">
      <Field id="agent-message" v-model="inquiry" label="Ask the agent" type="textarea" placeholder="Ask a question about this property" :error="messageError" />
      <Btn type="submit">Send inquiry</Btn>
    </form>
    <form class="booking-panel__form booking-panel__form--viewing" @submit.prevent="requestViewing">
      <Field id="viewing-date" v-model="dateTime" label="Request a viewing" type="datetime-local" :min="minDateTime" :error="viewingError" />
      <Btn type="submit" variant="secondary">Request a viewing</Btn>
    </form>
  </aside>
</template>

<style scoped>
.booking-panel { position: sticky; top: 76px; padding: 24px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-card); }
.booking-panel__price { margin: 0; font-size: 30px; font-weight: 700; letter-spacing: -.035em; }
.booking-panel__price span { font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--muted); }
.booking-panel__facts { display: flex; flex-wrap: wrap; gap: 7px 12px; margin: 12px 0 22px; color: var(--muted); font-size: 13px; }
.booking-panel__agent { display: flex; align-items: center; gap: 11px; padding: 16px 0; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.agent-avatar { display: grid; width: 42px; height: 42px; place-items: center; color: #fff; background: var(--primary); border-radius: 50%; font-weight: 700; }
.booking-panel__agent > div:last-child { display: grid; gap: 5px; align-items: start; }
.booking-panel__agent strong { font-size: 14px; }
.booking-panel__save { width: 100%; margin-top: 16px; }
.booking-panel__form { display: grid; gap: 12px; margin-top: 18px; }
.booking-panel__form--viewing { padding-top: 18px; border-top: 1px solid var(--border); }
.booking-panel__form :deep(.btn) { width: 100%; }
@media (max-width: 767px) { .booking-panel { position: static; padding: 18px; } }
</style>
