export const useHomeFinderApi = () => {
  const config = useRuntimeConfig()
  const request = (path, options = {}) => $fetch(path, {
    baseURL: config.public.apiBase,
    ...options
  })

  return { request }
}
