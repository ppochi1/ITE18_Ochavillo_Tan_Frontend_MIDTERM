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
        const savedSession = sessionStorage.getItem('homefinder-session')
        if (savedSession) {
          const session = JSON.parse(savedSession)
          if (session?.user && ['client', 'agent', 'admin'].includes(session.role)) {
            this.user = session.user
            this.role = session.role
          }
        }
      } catch {
        sessionStorage.removeItem('homefinder-session')
      }
      this.initialized = true
    },
    persist() {
      if (!import.meta.client) return
      if (this.user) {
        sessionStorage.setItem('homefinder-session', JSON.stringify({ user: this.user, role: this.role }))
      } else {
        sessionStorage.removeItem('homefinder-session')
      }
    },
    async login(email, password) {
      const { request } = useHomeFinderApi()
      const users = await request('/users', { query: { email, password } })
      const user = users[0]
      if (!user || !['client', 'admin'].includes(user.role) && !(user.role === 'agent' && user.status === 'approved')) {
        throw new Error('Email or password is incorrect, or this agent account is awaiting approval.')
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
          status: values.role === 'agent' ? 'pending' : 'approved',
          ...(values.role === 'agent' ? { licenseNumber: values.licenseNumber, agency: values.agency } : {})
        }
      })
      const { password: _password, ...safeUser } = user
      if (safeUser.role !== 'agent') {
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
