const PAGE_SIZE = 9

export const useListingsStore = defineStore('listings', {
  state: () => ({
    listings: [],
    filters: { city: '', type: '', mode: '', maxPrice: '', bedrooms: '' },
    page: 1,
    totalCount: 0,
    totalPages: 1,
    loading: false,
    error: ''
  }),
  actions: {
    async loadListings() {
      this.loading = true
      this.error = ''
      try {
        const config = useRuntimeConfig()
        const query = { _page: this.page, _limit: PAGE_SIZE }
        if (this.filters.city) query.location_like = this.filters.city
        if (this.filters.type) query.type = this.filters.type
        if (this.filters.mode) query.mode = this.filters.mode
        if (this.filters.maxPrice) query.price_lte = this.filters.maxPrice
        if (this.filters.bedrooms) query.bedrooms_gte = this.filters.bedrooms
        const response = await $fetch.raw('/listings', { baseURL: config.public.apiBase, query })
        this.listings = response._data
        const count = Number(response.headers.get('X-Total-Count'))
        this.totalCount = count || this.listings.length
        this.totalPages = count ? Math.max(1, Math.ceil(count / PAGE_SIZE)) : Math.max(1, this.page, this.listings.length < PAGE_SIZE ? this.page : this.page + 1)
      } catch (error) {
        this.error = error?.data?.message || 'Listings could not be loaded. Please try again.'
        throw error
      } finally {
        this.loading = false
      }
    },
    async getListing(id) {
      const { request } = useHomeFinderApi()
      return request(`/listings/${encodeURIComponent(id)}`)
    },
    setFilters(filters) {
      this.filters = { ...filters }
      this.page = 1
    },
    async setPage(page) {
      this.page = page
      await this.loadListings()
    }
  }
})
