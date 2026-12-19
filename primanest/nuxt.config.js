if (process.env.NODE_ENV === 'production' && !process.env.NUXT_PUBLIC_API_BASE) {
  console.warn('[primanest] NUXT_PUBLIC_API_BASE is not set. Sign-in and listings will not work until it is set in Netlify and the site is redeployed.')
}

export default defineNuxtConfig({
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@nuxtjs/google-fonts'],
  css: ['~/assets/css/tokens.css'],
  googleFonts: {
    families: {
      Inter: [400, 500, 600, 700]
    },
    display: 'swap'
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3001')
    }
  },
  app: {
    head: {
      title: 'PrimaNest | Camella Prima Homes Ampayon',
      meta: [
        { name: 'description', content: 'Find homes, lots and rentals at Camella Prima Homes Ampayon with PrimaNest.' }
      ]
    }
  }
})
