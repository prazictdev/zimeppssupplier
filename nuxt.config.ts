// https://nuxt.com/docs/api/configuration/nuxt-config

import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxt/icon',
    '@vite-pwa/nuxt',
    'nuxt-auth-sanctum',
    'nuxt-toast',
    '@pinia/nuxt'
  ],
  vite: {
    plugins: [tailwindcss() as any],
  },
  css: ['~/assets/css/main.css'],
  pwa: {
    registerType: 'autoUpdate',
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600,
    },
    manifest: {
      name: 'ZePPs — Zimbabwe Electronic Public Procurement System',
      short_name: 'ZePPs',
      description: 'Find public procurement opportunities and manage supplier registrations, bids, awards and contracts.',
      theme_color: '#146c43',
      background_color: '#f7faf8',
      display: 'standalone',
      orientation: 'any',
      scope: '/',
      start_url: '/',
      categories: ['business', 'government', 'productivity'],
      icons: [
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2}'],
      cleanupOutdatedCaches: true,
      importScripts: ['/push-sw.js'],
    },
    devOptions: {
      enabled: true,
      type: 'module',
      suppressWarnings: true,
    },
  },
  pinia:{
    storesDirs: ['./stores'],
   },
  runtimeConfig: {
    public: {
      idleTimeoutSeconds: Number(process.env.NUXT_PUBLIC_IDLE_TIMEOUT_SECONDS || 900),
      idleWarningSeconds: Number(process.env.NUXT_PUBLIC_IDLE_WARNING_SECONDS || 60),
      registrationOpensAt: process.env.NUXT_PUBLIC_REGISTRATION_OPENS_AT || '2026-12-21T00:00:00+02:00',
      turnstileSiteKey: process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || '',
    },
  },
  sanctum: {
    baseUrl: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:8000',
    mode: 'token',
    endpoints: {
      login: '/api/supplier/auth/login',
      logout: '/api/supplier/auth/logout',
      user: '/api/auth/me',
    },
    redirect: {
      onLogin: '/dashboard',
      onLogout: '/login',
      onAuthOnly: '/login',
      onGuestOnly: '/dashboard',
    },
    globalMiddleware: {
      enabled: true,
    },
  }
})
