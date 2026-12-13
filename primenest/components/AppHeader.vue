<script setup>
const auth = useAuthStore()
const saved = useSavedStore()
const menuOpen = ref(false)
const route = useRoute()
const homePath = computed(() => auth.user ? '/browse' : '/')
const links = computed(() => {
  const common = auth.role === 'client' || auth.role === 'admin' ? [{ label: 'Browse', to: '/browse' }] : []
  if (auth.role === 'client') return [...common, { label: 'Saved', to: '/saved', count: saved.ids.length }, { label: 'Inquiries', to: '/inquiries' }, { label: 'Viewings', to: '/viewings' }, { label: 'Preferences', to: '/preferences' }, { label: 'Transactions', to: '/transactions' }]
  if (auth.role === 'admin') return [...common, { label: 'Listings', to: '/admin/listings' }, { label: 'Inquiries', to: '/inquiries' }, { label: 'Viewings', to: '/viewings' }, { label: 'Preferences', to: '/preferences' }, { label: 'Transactions', to: '/transactions' }, { label: 'Users', to: '/admin/users' }, { label: 'Lookups', to: '/admin/lookups' }]
  return common
})
const closeMenu = () => { menuOpen.value = false }
onMounted(() => {
  auth.init()
  saved.init()
})
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner">
      <NuxtLink class="brand" :to="homePath" aria-label="PrimaNest home" @click="closeMenu">
        <span>Prima</span><span class="brand__accent">Nest</span>
      </NuxtLink>
      <button
        class="menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="primary-navigation"
        @click="menuOpen = !menuOpen"
      >
        <span class="sr-only">{{ menuOpen ? 'Close menu' : 'Open menu' }}</span>
        <span aria-hidden="true">{{ menuOpen ? '×' : '☰' }}</span>
      </button>
      <nav id="primary-navigation" class="nav" :class="{ 'nav--open': menuOpen }" aria-label="Main navigation">
        <NuxtLink
          v-for="link in links"
          :key="link.label"
          class="nav__link"
          :class="{ 'nav__link--active': route.path === link.to && (link.to !== '/admin' || link.label === 'Agent applications') }"
          :to="link.to"
          @click="closeMenu"
        >
          {{ link.label }}<span v-if="link.count" class="nav__count">{{ link.count }}</span>
        </NuxtLink>
        <template v-if="auth.user">
          <NuxtLink class="user-chip" to="/profile">{{ auth.user.name }}<span class="user-chip__role">{{ auth.role }}</span></NuxtLink>
          <button class="nav__signout" type="button" @click="auth.logout()">Sign out</button>
        </template>
        <NuxtLink v-else-if="route.path !== '/sign-in'" class="nav__signin" to="/sign-in" @click="closeMenu">Sign in</NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header { position: relative; z-index: 5; min-height: 59px; color: #fff; background: var(--ink); }
.app-header__inner { width: min(var(--content-width), calc(100% - 48px)); min-height: 59px; margin: auto; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.brand { display: inline-flex; flex: 0 0 auto; align-items: center; text-decoration: none; font-size: 22px; font-weight: 700; letter-spacing: -.04em; }
.brand__accent { color: var(--accent); }
.nav { display: flex; align-items: center; gap: 5px; }
.nav__link, .nav__signin { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 8px 12px; color: var(--header-muted); border-radius: 999px; text-decoration: none; font-size: 14px; font-weight: 500; }
.nav__link:hover, .nav__signin:hover { color: #fff; background: var(--header-support); }
.nav__link--active { color: var(--ink); background: #fff; }
.nav__link--active:hover { color: var(--ink); background: #fff; }
.nav__count { min-width: 18px; padding: 1px 5px; color: var(--ink); background: #fff; border-radius: 999px; text-align: center; font-size: 11px; }
.user-chip { display: flex; align-items: center; gap: 7px; padding: 6px 10px; color: #fff; background: var(--header-support); border-radius: 999px; font-size: 12px; white-space: nowrap; text-decoration:none; }
.user-chip__role { color: var(--header-muted); text-transform: capitalize; }
.nav__signout { min-height: 38px; padding: 8px 10px; color: var(--header-muted); background: transparent; border: 0; font-size: 13px; }
.menu-toggle { display: none; min-width: 44px; min-height: 44px; color: white; background: transparent; border: 0; font-size: 22px; }
@media (max-width: 767px) {
  .app-header__inner { width: calc(100% - 32px); }
  .menu-toggle { display: inline-grid; place-items: center; }
  .nav { display: none; position: absolute; top: 59px; right: 0; left: 0; padding: 12px 16px 16px; background: var(--ink); border-top: 1px solid var(--header-support); align-items: stretch; flex-direction: column; }
  .nav--open { display: flex; }
  .nav__link, .nav__signin { width: 100%; }
  .user-chip { align-self: flex-start; margin: 5px 0; }
  .nav__signout { align-self: flex-start; }
}
</style>
