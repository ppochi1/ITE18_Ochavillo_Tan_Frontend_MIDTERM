<script setup>
const props = defineProps({
  threads: { type: Array, default: () => [] },
  selectedId: { type: [String, Number], default: null },
  currentUserId: { type: [String, Number], default: '' }
})
const emit = defineEmits(['select', 'send'])
const draft = ref('')
const selected = computed(() => props.threads.find(thread => String(thread.id) === String(props.selectedId)) || props.threads[0] || null)
const messages = computed(() => selected.value?.messages || [])
const send = () => {
  if (!draft.value.trim()) return
  emit('send', { threadId: selected.value.id, text: draft.value.trim() })
  draft.value = ''
}
</script>

<template>
  <section class="inquiry-layout" :class="{ 'inquiry-layout--conversation': selected }">
    <aside class="thread-list" aria-label="Inquiry conversations">
      <h2 class="thread-list__heading">Conversations</h2>
      <button
        v-for="thread in threads"
        :key="thread.id"
        class="thread-card"
        :class="{ 'thread-card--active': String(selected?.id) === String(thread.id) }"
        type="button"
        @click="emit('select', thread.id)"
      >
        <span class="thread-card__name">{{ thread.title }}</span>
        <span class="thread-card__subtitle">{{ thread.subtitle }}</span>
        <span class="thread-card__bottom"><StatusPill :status="thread.status" /><span>{{ thread.lastMessage }}</span></span>
      </button>
      <p v-if="!threads.length" class="thread-list__empty">No inquiries yet.</p>
    </aside>
    <div v-if="selected" class="conversation">
      <header class="conversation__header">
        <div><h2>{{ selected.title }}</h2><p>{{ selected.subtitle }}</p></div>
        <StatusPill :status="selected.status" />
      </header>
      <div class="conversation__messages" aria-live="polite">
        <article
          v-for="message in messages"
          :key="message.id"
          class="message"
          :class="{ 'message--mine': String(message.senderId) === String(currentUserId) }"
        >
          <p>{{ message.text }}</p>
          <time v-if="message.createdAt">{{ new Date(message.createdAt).toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' }) }}</time>
        </article>
        <p v-if="!messages.length" class="muted">Start the conversation with a message.</p>
      </div>
      <form class="conversation__reply" @submit.prevent="send">
        <label class="sr-only" for="thread-reply">Write a reply</label>
        <textarea id="thread-reply" v-model="draft" placeholder="Write a reply…" rows="2" />
        <Btn type="submit">Send</Btn>
      </form>
    </div>
    <div v-else class="conversation conversation--empty"><p>Select a conversation to view messages.</p></div>
  </section>
</template>

<style scoped>
.inquiry-layout { display: grid; grid-template-columns: 380px minmax(0, 1fr); min-height: 560px; overflow: hidden; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-card); }
.thread-list { padding: 14px; border-right: 1px solid var(--border); }
.thread-list__heading { margin: 6px 6px 12px; font-size: 16px; }
.thread-card { display: grid; width: 100%; gap: 5px; padding: 13px 10px; text-align: left; background: #fff; border: 0; border-bottom: 1px solid var(--border); }
.thread-card--active { background: #edf6f4; border-radius: 8px; }
.thread-card__name { font-weight: 600; }
.thread-card__subtitle, .thread-card__bottom { color: var(--muted); font-size: 12px; }
.thread-card__bottom { display: flex; align-items: center; gap: 8px; overflow: hidden; }
.thread-card__bottom > span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.thread-list__empty { padding: 8px; color: var(--muted); }
.conversation { display: flex; min-width: 0; flex-direction: column; }
.conversation__header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 22px; border-bottom: 1px solid var(--border); }
.conversation__header h2 { margin: 0; font-size: 16px; }
.conversation__header p { margin: 4px 0 0; color: var(--muted); font-size: 12px; }
.conversation__messages { display: flex; flex: 1; flex-direction: column; align-items: flex-start; gap: 12px; padding: 22px; }
.message { max-width: min(78%, 520px); padding: 12px 14px; background: #f1f5f4; border-radius: 12px 12px 12px 2px; }
.message--mine { align-self: flex-end; color: #fff; background: var(--primary); border-radius: 12px 12px 2px 12px; }
.message p { margin: 0; }
.message time { display: block; margin-top: 6px; opacity: .78; font-size: 11px; }
.conversation__reply { display: flex; align-items: flex-end; gap: 10px; padding: 14px; border-top: 1px solid var(--border); }
.conversation__reply textarea { flex: 1; min-height: 44px; padding: 11px; resize: vertical; border: 1px solid var(--border); border-radius: 8px; }
.conversation--empty { display: grid; place-items: center; color: var(--muted); }
@media (max-width: 767px) {
  .inquiry-layout { grid-template-columns: 1fr; min-height: auto; }
  .thread-list { border-right: 0; }
  .inquiry-layout--conversation .thread-list { display: none; }
  .inquiry-layout:not(.inquiry-layout--conversation) .conversation { display: none; }
  .conversation { min-height: 500px; }
  .conversation__messages { min-height: 280px; }
}
</style>
