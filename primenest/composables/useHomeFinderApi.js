export const useHomeFinderApi = () => {
  const config = useRuntimeConfig()
  const getBaseURL = () => {
    if (!config.public.apiBase) {
      throw new Error('The hosted API is not configured. Set NUXT_PUBLIC_API_BASE in Netlify.')
    }
    return config.public.apiBase
  }
  const request = (path, options = {}) => $fetch(path, {
    baseURL: getBaseURL(),
    ...options
  })
  const requestRaw = (path, options = {}) => $fetch.raw(path, {
    baseURL: getBaseURL(),
    ...options
  })

  return { request, requestRaw }
}
