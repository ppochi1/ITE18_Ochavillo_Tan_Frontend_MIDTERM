<template>
  <main class="auth-page">
    <section class="auth-card">
      <NuxtLink class="auth-card__brand" to="/" aria-label="HomeFinder home"><span>Home</span><span>Finder</span></NuxtLink>
      <slot />
    </section>
  </main>
</template>

<style scoped>
.auth-page { display: grid; min-height: calc(100vh - 59px); place-items: center; padding: 36px 16px; }
.auth-card { width: min(100%, 440px); padding: 30px; background: #fff; border: 1px solid var(--border); border-radius: var(--radius-card); }
.auth-card__brand { display: inline-flex; margin-bottom: 22px; color: var(--ink); text-decoration: none; font-size: 22px; font-weight: 700; letter-spacing: -.04em; }
.auth-card__brand span:last-child { color: var(--primary); }
@media (max-width: 767px) { .auth-card { padding: 24px 20px; } }
</style>
