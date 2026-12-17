<template>
  <header
    ref="navbarRoot"
    class="sticky top-0 z-50 border-b border-base-300 bg-base-100/95 backdrop-blur-md"
  >
    <div class="navbar app-shell px-5 py-1 sm:px-8">
      <!-- Brand -->
      <div class="flex flex-1 items-center gap-3">
        <NuxtLink to="/" class="flex shrink-0 items-center gap-2" @click="closeMenus">
          <img
            v-if="showLogoImage"
            :src="imgUrl"
            alt="Coat of Arms of Zimbabwe"
            class="h-11 w-11 rounded-md border border-base-300 object-contain"
            @error="showLogoImage = false"
          />
          <div class="flex min-w-0 flex-col">
            <span class="text-sm font-bold leading-tight text-base-content">
              ZePPs
            </span>
            <span class="hidden text-xs text-base-content/60 sm:block">
              Zimbabwe Electronic Public Procurement System
            </span>
            <span class="text-[0.6875rem] text-base-content/60 sm:hidden">
              Supplier portal
            </span>
          </div>
        </NuxtLink>
      </div>

      <!-- Desktop nav -->
      <nav class="hidden lg:flex lg:flex-none">
        <ul class="menu menu-horizontal gap-1 p-0 text-sm">
          <li>
            <NuxtLink to="/" class="rounded-lg font-medium" active-class="bg-base-200" @click="closeMenus">
              Home
            </NuxtLink>
          </li>
          <li class="dropdown dropdown-bottom" :class="{ 'dropdown-open': openMenu === 'tenders' }">
            <button
              type="button"
              class="flex items-center gap-1 rounded-lg font-medium"
              :aria-expanded="openMenu === 'tenders'"
              aria-controls="tenders-menu"
              @click.stop="toggleMenu('tenders')"
            >
              Tenders
              <Icon name="lucide:chevron-down" class="h-3.5 w-3.5 transition-transform" :class="{ 'rotate-180': openMenu === 'tenders' }" />
            </button>
            <ul id="tenders-menu" class="menu dropdown-content z-50 mt-2 w-52 rounded-box border border-base-200 bg-base-100 p-2 shadow-xl">
              <li><NuxtLink to="/tenders" @click="closeMenus"><Icon name="lucide:search" class="h-4 w-4" /> Browse Tenders</NuxtLink></li>
              <li><NuxtLink to="/live-opportunities" @click="closeMenus"><Icon name="lucide:radio" class="h-4 w-4" /> Live Opportunities</NuxtLink></li>
            </ul>
          </li>
          <li class="dropdown dropdown-bottom" :class="{ 'dropdown-open': openMenu === 'suppliers' }">
            <button
              type="button"
              class="flex items-center gap-1 rounded-lg font-medium"
              :aria-expanded="openMenu === 'suppliers'"
              aria-controls="suppliers-menu"
              @click.stop="toggleMenu('suppliers')"
            >
              Suppliers
              <Icon name="lucide:chevron-down" class="h-3.5 w-3.5 transition-transform" :class="{ 'rotate-180': openMenu === 'suppliers' }" />
            </button>
            <ul id="suppliers-menu" class="menu dropdown-content z-50 mt-2 w-52 rounded-box border border-base-200 bg-base-100 p-2 shadow-xl">
              <li v-if="isRegistrationOpen"><NuxtLink to="/register" @click="closeMenus"><Icon name="lucide:user-plus" class="h-4 w-4" /> Supplier Registration</NuxtLink></li>
              <li v-else><button type="button" disabled class="disabled:cursor-not-allowed disabled:opacity-45" title="Registration opens 21 December 2026"><Icon name="lucide:user-plus" class="h-4 w-4" /> Supplier Registration</button></li>
              <li><NuxtLink to="/how-it-works" @click="closeMenus"><Icon name="lucide:list-checks" class="h-4 w-4" /> How It Works</NuxtLink></li>
              <li><NuxtLink to="/modules" @click="closeMenus"><Icon name="lucide:layout-grid" class="h-4 w-4" /> Modules</NuxtLink></li>
            </ul>
          </li>
          <li class="dropdown dropdown-bottom" :class="{ 'dropdown-open': openMenu === 'entities' }">
            <button
              type="button"
              class="flex items-center gap-1 rounded-lg font-medium"
              :aria-expanded="openMenu === 'entities'"
              aria-controls="entities-menu"
              @click.stop="toggleMenu('entities')"
            >
              Entities
              <Icon name="lucide:chevron-down" class="h-3.5 w-3.5 transition-transform" :class="{ 'rotate-180': openMenu === 'entities' }" />
            </button>
            <ul id="entities-menu" class="menu dropdown-content z-50 mt-2 w-52 rounded-box border border-base-200 bg-base-100 p-2 shadow-xl">
              <li><NuxtLink to="/procuring-entities" @click="closeMenus"><Icon name="lucide:building-2" class="h-4 w-4" /> Procuring Entities</NuxtLink></li>
              <li><NuxtLink to="/published-plans" @click="closeMenus"><Icon name="lucide:book-open-check" class="h-4 w-4" /> Published Plans</NuxtLink></li>
            </ul>
          </li>
          <li>
            <NuxtLink to="/resources" class="rounded-lg font-medium" active-class="bg-base-200" @click="closeMenus">Resources</NuxtLink>
          </li>
        </ul>
      </nav>

      <!-- Auth buttons -->
      <div class="flex flex-none items-center gap-2 pl-4">
        <NuxtLink v-if="isRegistrationOpen" to="/login" class="btn btn-sm hidden sm:flex" @click="closeMenus">
          <Icon name="lucide:lock" class="h-3.5 w-3.5" />
          Login
        </NuxtLink>
        <button v-else type="button" disabled class="btn btn-sm hidden cursor-not-allowed opacity-45 sm:flex" title="Login opens 21 December 2026">
          <Icon name="lucide:lock" class="h-3.5 w-3.5" />
          Login
        </button>
        <NuxtLink v-if="isRegistrationOpen" to="/register" class="btn btn-primary btn-sm hidden sm:flex" @click="closeMenus">
          <Icon name="lucide:user-plus" class="h-3.5 w-3.5" />
          Register
        </NuxtLink>
        <button v-else type="button" disabled class="btn btn-primary btn-sm hidden cursor-not-allowed opacity-45 sm:flex" title="Registration opens 21 December 2026">
          <Icon name="lucide:user-plus" class="h-3.5 w-3.5" />
          Register
        </button>

        <!-- Mobile hamburger -->
        <div class="dropdown dropdown-end lg:hidden" :class="{ 'dropdown-open': openMenu === 'mobile' }">
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            aria-label="Toggle navigation menu"
            :aria-expanded="openMenu === 'mobile'"
            aria-controls="mobile-navigation-menu"
            @click.stop="toggleMenu('mobile')"
          >
            <Icon :name="openMenu === 'mobile' ? 'lucide:x' : 'lucide:menu'" class="h-5 w-5" />
          </button>
          <ul id="mobile-navigation-menu" class="menu dropdown-content z-50 mt-2 w-64 rounded-box border border-base-200 bg-base-100 p-2 shadow-xl">
            <li><NuxtLink to="/" @click="closeMenus">Home</NuxtLink></li>
            <li><NuxtLink to="/tenders" @click="closeMenus">Browse Tenders</NuxtLink></li>
            <li><NuxtLink to="/live-opportunities" @click="closeMenus">Live Opportunities</NuxtLink></li>
            <li v-if="isRegistrationOpen"><NuxtLink to="/register" @click="closeMenus">Supplier Registration</NuxtLink></li>
            <li v-else><button type="button" disabled class="disabled:cursor-not-allowed disabled:opacity-45">Supplier Registration <span class="text-xs">(opens 21 Dec)</span></button></li>
            <li><NuxtLink to="/how-it-works" @click="closeMenus">How It Works</NuxtLink></li>
            <li><NuxtLink to="/modules" @click="closeMenus">Modules</NuxtLink></li>
            <li><NuxtLink to="/procuring-entities" @click="closeMenus">Procuring Entities</NuxtLink></li>
            <li><NuxtLink to="/published-plans" @click="closeMenus">Published Plans</NuxtLink></li>
            <li><NuxtLink to="/resources" @click="closeMenus">Resources</NuxtLink></li>
            <li v-if="isRegistrationOpen" class="mt-2 border-t border-base-200 pt-2">
              <NuxtLink to="/login" class="font-medium text-primary" @click="closeMenus">Login</NuxtLink>
            </li>
            <li v-else class="mt-2 border-t border-base-200 pt-2"><button type="button" disabled class="font-medium disabled:cursor-not-allowed disabled:opacity-45">Login <span class="text-xs">(opens 21 Dec)</span></button></li>
            <li v-if="isRegistrationOpen">
              <NuxtLink to="/register" class="font-medium" @click="closeMenus">Register</NuxtLink>
            </li>
            <li v-else><button type="button" disabled class="font-medium disabled:cursor-not-allowed disabled:opacity-45">Register <span class="text-xs">(opens 21 Dec)</span></button></li>
          </ul>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
const imgUrl = ref('/img/nationalemblem.png')
const showLogoImage = ref(true)
const navbarRoot = ref(null)
const openMenu = ref(null)
const route = useRoute()
const { isRegistrationOpen } = useRegistrationLaunch()

const closeMenus = () => {
  openMenu.value = null
}

const toggleMenu = (menu) => {
  openMenu.value = openMenu.value === menu ? null : menu
}

const handleOutsideClick = (event) => {
  if (navbarRoot.value && !navbarRoot.value.contains(event.target)) {
    closeMenus()
  }
}

const handleKeydown = (event) => {
  if (event.key === 'Escape') {
    closeMenus()
  }
}

watch(() => route.fullPath, closeMenus)

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
  document.removeEventListener('keydown', handleKeydown)
})
</script>
