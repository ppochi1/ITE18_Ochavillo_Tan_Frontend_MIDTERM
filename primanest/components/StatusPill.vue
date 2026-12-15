<script setup>
const props = defineProps({ status: { type: String, required: true } })
const label = computed(() => {
  const labels = {
    'approved-agent': 'Approved agent',
    'account-approved': 'Account approved',
    'agent-approved': 'Approved agent',
    pending: 'Pending',
    approved: 'Approved',
    declined: 'Declined',
    available: 'Available',
    reserved: 'Reserved',
    sold: 'Sold',
    replied: 'Replied',
    open: 'Open',
    closed: 'Closed'
  }
  return labels[props.status.toLowerCase()] || props.status
})
const tone = computed(() => {
  const key = props.status.toLowerCase()
  if (['approved', 'approved-agent', 'account-approved', 'agent-approved', 'available', 'replied'].includes(key)) return 'success'
  if (['reserved', 'pending', 'open'].includes(key)) return 'warning'
  if (['sold', 'declined', 'closed'].includes(key)) return 'danger'
  return 'neutral'
})
</script>

<template>
  <span class="status-pill" :class="`status-pill--${tone}`">{{ label }}</span>
</template>

<style scoped>
.status-pill {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
  white-space: nowrap;
}
.status-pill--success { color: #155e39; background: #e7f4ec; }
.status-pill--warning { color: #754900; background: #fff3d8; }
.status-pill--danger { color: #922b24; background: #fce9e7; }
.status-pill--neutral { color: #46595d; background: #edf1f0; }
</style>
