<template>
  <footer class="flex flex-col items-center justify-center gap-3 border-t border-base-300 bg-base-100 px-4 py-3 text-xs text-base-content/55 sm:flex-row sm:justify-between">
    <p>&copy; {{ currentYear }} Procurement Regulatory Authority of Zimbabwe</p>
    <NuxtLink to="/feedback" class="btn btn-primary btn-sm">
      <Icon name="lucide:message-square-more" class="h-4 w-4" aria-hidden="true" />
      Give us feedback
    </NuxtLink>
  </footer>
</template>

<script setup>
const currentYear = new Date().getFullYear()
</script>
