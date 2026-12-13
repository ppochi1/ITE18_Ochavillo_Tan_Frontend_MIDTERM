export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return navigateTo('/sign-in', { redirectCode: 302 })

  const auth = useAuthStore()
  auth.init()
  if (!auth.user || !['client', 'admin'].includes(auth.role)) {
    return navigateTo('/sign-in')
  }
})
