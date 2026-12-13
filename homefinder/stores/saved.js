export const useSavedStore = defineStore('saved', {
  state: () => ({
    ids: [],
    initialized: false
  }),
  actions: {
    init() {
      if (this.initialized || !import.meta.client) return
      try {
        const stored = JSON.parse(localStorage.getItem('primanest-saved') || '[]')
        this.ids = Array.isArray(stored) ? stored.map(String) : []
      } catch {
        localStorage.removeItem('primanest-saved')
        this.ids = []
      }
      this.initialized = true
    },
    persist() {
      if (import.meta.client) localStorage.setItem('primanest-saved', JSON.stringify(this.ids))
    },
    isSaved(id) {
      this.init()
      return this.ids.includes(String(id))
    },
    toggleSaved(id) {
      this.init()
      const auth = useAuthStore()
      auth.init()
      if (auth.role !== 'client') return false

      const normalizedId = String(id)
      this.ids = this.ids.includes(normalizedId)
        ? this.ids.filter(savedId => savedId !== normalizedId)
        : [...this.ids, normalizedId]
      this.persist()
      return true
    }
  }
})
