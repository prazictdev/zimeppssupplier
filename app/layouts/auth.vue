<template>
  <div class="flex min-h-screen min-w-0 max-w-full flex-col overflow-x-hidden">
    <Defaultnavbar />
    <RegistrationLaunchBanner />
    <main class="min-w-0 max-w-full flex-1">
      <slot />
    </main>
    <SystemFooter v-if="route.path !== '/'" />
  </div>
</template>

<script setup>
const route = useRoute()
</script>
