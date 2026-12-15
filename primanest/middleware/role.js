export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  auth.init()
  const allowedRoles = to.meta.allowedRoles
  if (!Array.isArray(allowedRoles) || allowedRoles.includes(auth.role)) return
  if (auth.role === 'guest') return navigateTo('/sign-in')
  return navigateTo('/')
})
