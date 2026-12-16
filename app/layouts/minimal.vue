<template>
  <div class="flex h-screen min-w-0 max-w-full flex-col overflow-hidden">
    <Navbar />
    <div class="min-w-0 max-w-full flex-1 overflow-hidden">
      <slot />
    </div>
  </div>
</template>
