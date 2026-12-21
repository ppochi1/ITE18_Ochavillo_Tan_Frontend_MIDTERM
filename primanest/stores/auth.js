export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    role: 'guest',
    initialized: false
  }),
  actions: {
    init() {
      if (this.initialized || !import.meta.client) return
      try {
        const savedSession = sessionStorage.getItem('primanest-session')
        if (savedSession) {
          const session = JSON.parse(savedSession)
          if (session?.user && ['client', 'admin'].includes(session.role)) {
            this.user = session.user
            this.role = session.role
          }
        }
      } catch {
        sessionStorage.removeItem('primanest-session')
      }
      this.initialized = true
    },
    persist() {
      if (!import.meta.client) return
      if (this.user) {
        sessionStorage.setItem('primanest-session', JSON.stringify({ user: this.user, role: this.role }))
      } else {
        sessionStorage.removeItem('primanest-session')
      }
    },
    async login(email, password) {
      const { request } = useHomeFinderApi()
      const user = import.meta.dev
        ? (await request('/users', { query: { email, password } }))[0]
        : await request('/auth/login', { method: 'POST', body: { email, password } })
      if (!user || !['client', 'admin'].includes(user.role)) {
        throw new Error('Your email or password is incorrect.')
      }
      const { password: _password, ...safeUser } = user
      this.user = safeUser
      this.role = safeUser.role
      this.initialized = true
      this.persist()
      return safeUser
    },
    async register(values) {
      const { request } = useHomeFinderApi()
      const users = await request('/users', { query: { email: values.email } })
      if (users.length) throw new Error('An account with this email already exists.')
      const user = await request('/users', {
        method: 'POST',
        body: {
          ...values,
          status: 'approved'
        }
      })
      const { password: _password, ...safeUser } = user
      if (safeUser.role === 'client') {
        this.user = safeUser
        this.role = safeUser.role
        this.initialized = true
        this.persist()
      }
      return safeUser
    },
    logout() {
      this.user = null
      this.role = 'guest'
      this.initialized = true
      this.persist()
      navigateTo('/')
    }
  }
})
