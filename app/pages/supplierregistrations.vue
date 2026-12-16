<template>
  <div class="min-w-0 max-w-full space-y-4 overflow-x-hidden">

    <!-- Header -->
    <div class="rounded-lg bg-green-600 p-4 text-white shadow-lg sm:p-6">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex-1 min-w-0">
          <h1 class="text-2xl font-bold flex items-center gap-2">
            <Icon name="lucide:clipboard-list" class="h-6 w-6" />
            Supplier Registrations
          </h1>
          <p class="mt-1 text-green-100 text-sm">
            Supplier category registrations for current and future sessions.
          </p>
        </div>
        <div class="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0 sm:flex-row">
          <NuxtLink to="/dashboard" class="btn btn-sm bg-white/15 text-white hover:bg-white/25 border-0 gap-1.5">
            <Icon name="lucide:arrow-left" class="h-4 w-4" />
            <span class="hidden sm:inline">Dashboard</span>
            <span class="sm:hidden">Back</span>
          </NuxtLink>
          <button
            v-if="!pendingUpgrade"
            class="btn btn-sm min-w-0 bg-white text-green-700 hover:bg-green-50 border-0 font-semibold gap-1.5"
            @click="navigateTo('/suppliernewapplication')"
          >
            <Icon name="lucide:plus" class="h-4 w-4" />
            New Registration
          </button>
        </div>
      </div>
    </div>

    <!-- Pending upgrade warning -->
    <div v-if="pendingUpgrade" class="rounded-xl border border-error/50 bg-error/8 px-5 py-4">
      <div class="flex items-start gap-3">
        <div class="rounded-lg bg-error/15 p-2 shrink-0">
          <Icon name="lucide:triangle-alert" class="h-4 w-4 text-error" />
        </div>
        <div class="min-w-0">
          <p class="font-semibold text-error text-sm">Existing registrations are locked</p>
          <p class="text-sm text-base-content/70 mt-0.5">
            Settle upgrade invoice <span class="font-mono font-medium">{{ pendingUpgrade.invoice_number }}</span> to unlock your registrations and create new ones.
          </p>
        </div>
      </div>
    </div>

    <div
      v-if="incompleteRegistrations.length"
      role="alert"
      class="alert alert-warning alert-soft alert-vertical items-stretch sm:alert-horizontal sm:items-center"
    >
      <Icon name="lucide:circle-alert" class="h-5 w-5 shrink-0" aria-hidden="true" />
      <div class="min-w-0 flex-1">
        <p class="font-semibold">Registration process not completed</p>
        <p class="mt-0.5 text-sm leading-5 opacity-80">
          {{ incompleteRegistrationMessage }} Continue to complete payment for your supplier registration.
        </p>
      </div>
      <NuxtLink to="/suppliernewapplication" class="btn btn-warning btn-sm w-full gap-2 sm:w-auto">
        Continue registration
        <Icon name="lucide:arrow-right" class="h-4 w-4" aria-hidden="true" />
      </NuxtLink>
    </div>

    <!-- Counter summary -->
    <div class="grid min-w-0 grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
      <button
        v-for="counter in counters"
        :key="counter.key"
        class="card min-w-0 border bg-base-100 p-3 text-left shadow-sm transition hover:shadow-md"
        :class="activeFilter === counter.key ? 'border-primary bg-primary/5' : 'border-base-200'"
        @click="activeFilter = counter.key"
      >
        <div class="flex items-center gap-2">
          <span class="inline-block h-2 w-2 rounded-full shrink-0" :class="counter.dot" />
          <span class="min-w-0 truncate text-[0.6875rem] text-base-content/50 sm:text-xs">{{ counter.label }}</span>
        </div>
        <p class="text-2xl font-bold mt-1" :class="counter.text">{{ counter.count }}</p>
      </button>
    </div>

    <!-- Filter & search -->
    <div class="card min-w-0 overflow-hidden border border-base-200 bg-base-100 shadow-sm">
      <div class="flex min-w-0 flex-col gap-3 border-b border-base-200 px-3 py-3 sm:flex-row sm:items-center sm:px-5">
        <div class="flex flex-wrap gap-1.5 flex-1">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="btn btn-xs"
            :class="activeFilter === tab.key ? 'btn-primary' : 'btn-ghost'"
            @click="activeFilter = tab.key"
          >
            {{ tab.label }}
            <span class="badge badge-xs ml-1" :class="activeFilter === tab.key ? 'bg-white/20 text-white border-0' : 'bg-base-200'">
              {{ countFor(tab.key) }}
            </span>
          </button>
        </div>
        <div class="flex min-w-0 items-center gap-2">
          <div class="relative min-w-0 flex-1">
            <Icon name="lucide:search" class="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-base-content/40" />
            <input
              v-model="search"
              type="text"
              placeholder="Search registrations"
              class="input input-sm input-bordered w-full min-w-0 pl-9 sm:w-64"
            />
          </div>
          <button class="btn btn-sm btn-ghost gap-1.5" :disabled="store.pending" @click="onRefresh">
            <Icon name="lucide:rotate-cw" class="h-4 w-4" :class="{ 'animate-spin': store.pending }" />
            <span class="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      <div class="card-body min-w-0 p-3 sm:p-4">

        <!-- Loading -->
        <div v-if="store.pending" class="space-y-2">
          <div v-for="n in 5" :key="n" class="h-12 rounded bg-base-200 animate-pulse" />
        </div>

        <template v-else-if="filteredRegistrations.length">
        <!-- Mobile cards -->
        <div class="space-y-3 sm:hidden">
          <article v-for="reg in filteredRegistrations" :key="`mobile-${reg.id}`" class="rounded-xl border border-base-200 bg-base-100 p-4">
            <div class="flex min-w-0 items-start justify-between gap-3">
              <div class="min-w-0">
                <h2 class="break-words text-sm font-semibold leading-5">{{ reg.suppliercategory?.name ?? '—' }}</h2>
                <p class="mt-1 truncate text-xs text-base-content/45">{{ reg.suppliercategory?.section?.name ?? 'Supplier category' }}</p>
              </div>
              <span class="badge badge-ghost shrink-0 font-semibold tabular-nums">{{ reg.year ?? '—' }}</span>
            </div>

            <div class="mt-3 flex flex-wrap gap-2">
              <span class="badge badge-sm" :class="paymentBadge(reg.payment_status)">{{ paymentLabel(reg.payment_status) }}</span>
              <span class="badge badge-sm" :class="approvalBadge(reg.approval_status)">{{ approvalLabel(reg.approval_status) }}</span>
            </div>

            <div v-if="hasActions(reg)" class="mt-4 grid gap-2">
              <button v-if="canDownload(reg)" type="button" class="btn btn-outline btn-sm w-full" :disabled="downloadingId === reg.id" @click="onDownload(reg)">
                <span v-if="downloadingId === reg.id" class="loading loading-spinner loading-xs" />
                <Icon v-else name="lucide:download" class="h-4 w-4" />
                {{ downloadingId === reg.id ? 'Downloading' : 'Download certificate' }}
              </button>
              <button v-if="canChangeCategory(reg)" type="button" class="btn btn-warning btn-soft btn-sm w-full" @click="openCategoryChange(reg)">
                <Icon name="lucide:replace" class="h-4 w-4" />
                Change category
                <span class="badge badge-warning badge-sm ml-auto tabular-nums">{{ categoryChangeCounter(reg) }}</span>
              </button>
              <button v-if="canAutorenewal && canEnrolAutorenewal(reg)" type="button" class="btn btn-soft btn-sm w-full" :disabled="isEnrolled(reg) || enrollingId === reg.id" @click="onEnrolAutorenewal(reg)">
                <span v-if="enrollingId === reg.id" class="loading loading-spinner loading-xs" />
                <Icon v-else :name="isEnrolled(reg) ? 'lucide:check-circle-2' : 'lucide:refresh-cw'" class="h-4 w-4" />
                {{ isEnrolled(reg) ? 'On autorenewal' : 'Add to autorenewal' }}
              </button>
            </div>
          </article>
        </div>

        <!-- Desktop table -->
        <div class="hidden overflow-x-auto sm:block">
          <table class="table table-sm w-full">
            <thead>
              <tr class="text-xs text-base-content/50 uppercase">
                <th>Category</th>
                <th class="hidden md:table-cell">Section</th>
                <th class="hidden md:table-cell">Reg. Year</th>
                <th class="hidden sm:table-cell">Payment</th>
                <th class="hidden sm:table-cell">Approval</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="reg in filteredRegistrations" :key="reg.id" class="hover">
                <td>
                  <p class="font-medium text-sm">{{ reg.suppliercategory?.name ?? '—' }}</p>
                  <p class="text-xs text-base-content/40 md:hidden">Registration year: {{ reg.year ?? '—' }}</p>
                  <div class="flex flex-wrap gap-2 mt-1.5 sm:hidden">
                    <span class="badge badge-xs" :class="paymentBadge(reg.payment_status)">{{ paymentLabel(reg.payment_status) }}</span>
                    <span class="badge badge-xs" :class="approvalBadge(reg.approval_status)">{{ approvalLabel(reg.approval_status) }}</span>
                  </div>
                </td>
                <td class="hidden md:table-cell text-sm text-base-content/70">
                  {{ reg.suppliercategory?.section?.name ?? '—' }}
                </td>
                <td class="hidden md:table-cell text-sm font-semibold tabular-nums text-base-content/70">{{ reg.year ?? '—' }}</td>
                <td class="hidden sm:table-cell">
                  <span class="badge badge-sm" :class="paymentBadge(reg.payment_status)">{{ paymentLabel(reg.payment_status) }}</span>
                </td>
                <td class="hidden sm:table-cell">
                  <span class="badge badge-sm" :class="approvalBadge(reg.approval_status)">{{ approvalLabel(reg.approval_status) }}</span>
                </td>
                <td class="text-right">
                  <button
                    v-if="hasActions(reg)"
                    :popovertarget="`registration-actions-${reg.id}`"
                    :style="{ anchorName: `--registration-actions-${reg.id}` }"
                    type="button"
                    class="btn btn-ghost btn-sm whitespace-nowrap"
                    :aria-label="`Actions for ${reg.suppliercategory?.name ?? 'registration'}`"
                  >
                    Actions
                    <Icon name="lucide:chevron-down" class="h-4 w-4" />
                  </button>

                  <ul
                    v-if="hasActions(reg)"
                    :id="`registration-actions-${reg.id}`"
                    popover
                    :style="{ positionAnchor: `--registration-actions-${reg.id}` }"
                    class="dropdown dropdown-end menu menu-sm z-50 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
                  >
                    <li v-if="canDownload(reg)">
                      <button
                        :popovertarget="`registration-actions-${reg.id}`"
                        popovertargetaction="hide"
                        :disabled="downloadingId === reg.id"
                        title="Download certificate"
                        @click="onDownload(reg)"
                      >
                        <span v-if="downloadingId === reg.id" class="loading loading-spinner loading-xs" />
                        <Icon v-else name="lucide:download" class="h-4 w-4" />
                        Download certificate
                      </button>
                    </li>
                    <li v-if="canChangeCategory(reg)">
                      <button :popovertarget="`registration-actions-${reg.id}`" popovertargetaction="hide" @click="openCategoryChange(reg)">
                        <Icon name="lucide:replace" class="h-4 w-4" />
                        Change category
                        <span class="badge badge-warning badge-sm ml-auto tabular-nums">{{ categoryChangeCounter(reg) }}</span>
                      </button>
                    </li>
                    <li v-if="canAutorenewal && canEnrolAutorenewal(reg)">
                      <button
                        :popovertarget="`registration-actions-${reg.id}`"
                        popovertargetaction="hide"
                        :disabled="isEnrolled(reg) || enrollingId === reg.id"
                        :title="isEnrolled(reg) ? 'This category is already enrolled in autorenewal.' : 'Add this category to your autorenewal list.'"
                        @click="onEnrolAutorenewal(reg)"
                      >
                        <span v-if="enrollingId === reg.id" class="loading loading-spinner loading-xs" />
                        <Icon v-else :name="isEnrolled(reg) ? 'lucide:check-circle-2' : 'lucide:refresh-cw'" class="h-4 w-4" />
                        {{ isEnrolled(reg) ? 'On autorenewal' : 'Add to autorenewal' }}
                      </button>
                    </li>
                  </ul>
                  <span v-else class="text-base-content/30">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        </template>

        <!-- Empty state -->
        <div v-else class="flex flex-col items-center gap-3 py-12 text-center">
          <div class="rounded-full bg-base-200 p-4">
            <Icon :name="emptyIcon" class="h-8 w-8 text-base-content/30" />
          </div>
          <div>
            <p class="font-semibold text-base-content/60">{{ emptyTitle }}</p>
            <p class="text-sm text-base-content/40 mt-0.5">{{ emptyHint }}</p>
          </div>
          <button
            v-if="activeFilter === 'all' && allRegistrations.length === 0 && !pendingUpgrade"
            class="btn btn-sm btn-primary gap-1.5 mt-1"
            @click="navigateTo('/suppliernewapplication')"
          >
            <Icon name="lucide:rocket" class="h-4 w-4" />
            Get Started
          </button>
        </div>
      </div>
    </div>

    <RegistrationCategoryChangeDialog ref="categoryChangeDialog" @changed="onCategoryChanged" />

  </div>
</template>

<script setup>
definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Supplier Registrations',
})

const store = useRegistrationStore()
const autorenewalStore = useAutorenewalStore()
const toast = useToast()
const { user } = useSanctumAuth()
const { can } = useAbility()

const pendingUpgrade = computed(() => user.value?.data?.pending_upgrade_invoice ?? null)
const downloadingId = ref(null)
const enrollingId = ref(null)
const categoryChangeDialog = ref(null)
const { canChangeCategory, categoryChangeCounter } = useCategoryChangeCounter()
const search = ref('')
const activeFilter = ref('all')
const canAutorenewal = computed(() => can('can.access.supplierautorenewals'))

const currentYear = new Date().getFullYear()
const groupKeys = ['pending', 'awaiting', 'approved', 'rejected', 'expired']

onMounted(() => {
  store.fetchRegistrations()
  if (canAutorenewal.value) autorenewalStore.fetch()
})

const allRegistrations = computed(() =>
  groupKeys.flatMap(key =>
    (store.registrations[key] ?? []).map(r => ({ ...r, _group: key }))
  )
)

const incompleteRegistrations = computed(() => allRegistrations.value.filter(reg =>
  reg?.payment_status === 'PENDING' && reg?.approval_status === 'PENDING'
))

const incompleteRegistrationMessage = computed(() => {
  const count = incompleteRegistrations.value.length
  if (count === 1) {
    const category = incompleteRegistrations.value[0]?.suppliercategory?.name
    return category
      ? `Your ${category} registration is still awaiting payment.`
      : 'Your supplier registration is still awaiting payment.'
  }
  return `${count} supplier category registrations are still awaiting payment.`
})

const tabs = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'awaiting', label: 'Awaiting' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'expired', label: 'Expired' },
]

function countFor(key) {
  if (key === 'all') return allRegistrations.value.length
  return store.registrations[key]?.length ?? 0
}

const counters = computed(() => [
  { key: 'all',      label: 'All',      dot: 'bg-base-content/40', text: 'text-base-content',     count: countFor('all') },
  { key: 'pending',  label: 'Pending',  dot: 'bg-yellow-400',      text: 'text-yellow-600',       count: countFor('pending') },
  { key: 'awaiting', label: 'Awaiting', dot: 'bg-blue-400',        text: 'text-blue-600',         count: countFor('awaiting') },
  { key: 'approved', label: 'Approved', dot: 'bg-green-400',       text: 'text-green-600',        count: countFor('approved') },
  { key: 'rejected', label: 'Rejected', dot: 'bg-red-400',         text: 'text-red-600',          count: countFor('rejected') },
  { key: 'expired',  label: 'Expired',  dot: 'bg-gray-400',        text: 'text-base-content/60',  count: countFor('expired') },
])

const filteredRegistrations = computed(() => {
  let list = activeFilter.value === 'all'
    ? allRegistrations.value
    : (store.registrations[activeFilter.value] ?? []).map(r => ({ ...r, _group: activeFilter.value }))

  const term = search.value.trim().toLowerCase()
  if (term) {
    list = list.filter(r =>
      (r.suppliercategory?.name ?? '').toLowerCase().includes(term) ||
      (r.suppliercategory?.section?.name ?? '').toLowerCase().includes(term) ||
      (r.certificate_number ?? '').toLowerCase().includes(term)
    )
  }

  return list
})

const emptyIcon = computed(() => activeFilter.value === 'all' ? 'lucide:file-plus' : 'lucide:search-x')

const emptyTitle = computed(() => {
  if (search.value) return 'No registrations match your search'
  if (activeFilter.value === 'all') return 'No current or future registrations'
  return `No ${activeFilter.value} registrations`
})

const emptyHint = computed(() => {
  if (search.value) return 'Try a different search term or clear the filter.'
  if (activeFilter.value === 'all') return 'Register your company in a supplier category to start participating in procurement.'
  return 'Switch tabs above to see registrations in other states.'
})

const canDownload = (reg) => !reg?.is_locked && reg?.approval_status === 'APPROVED' && !!reg?.certificate_number && Number(reg.year) <= currentYear
const canEnrolAutorenewal = (reg) => reg?.approval_status === 'APPROVED'
const isEnrolled = (reg) => autorenewalStore.enrolledCategoryIds.has(reg?.suppliercategory_id)
const hasActions = (reg) => canChangeCategory(reg) || canDownload(reg) || (canAutorenewal.value && canEnrolAutorenewal(reg))
const openCategoryChange = reg => categoryChangeDialog.value?.open(reg)
const onCategoryChanged = () => toast.success({ title: 'Category changed', message: 'Your registration and stored certificate have been updated.', position: 'topRight', layout: 2 })

const onRefresh = () => {
  store.fetchRegistrations()
  if (canAutorenewal.value) autorenewalStore.fetch()
}

const onDownload = async (reg) => {
  if (!canDownload(reg) || downloadingId.value === reg.id) return
  downloadingId.value = reg.id
  const { ok, error } = await store.downloadCertificate(reg.id, reg.certificate_number)
  downloadingId.value = null
  if (!ok) {
    toast.error({ title: 'Download failed', message: error, position: 'topRight', layout: 2 })
  }
}

const onEnrolAutorenewal = async (reg) => {
  if (!canEnrolAutorenewal(reg) || isEnrolled(reg) || enrollingId.value === reg.id) return
  enrollingId.value = reg.id
  const { ok, error } = await autorenewalStore.subscribe(reg.id)
  enrollingId.value = null
  if (ok) {
    toast.success({
      title: 'Added to autorenewal',
      message: `${reg.suppliercategory?.name ?? 'Category'} will renew automatically before it expires.`,
      position: 'topRight',
      layout: 2,
    })
  } else {
    toast.error({ title: 'Could not enrol', message: error, position: 'topRight', layout: 2 })
  }
}

function paymentLabel(status) {
  const labels = { PENDING: 'Pending', AWAITING: 'Awaiting', PAID: 'Paid' }
  return labels[status] ?? status ?? '—'
}

function paymentBadge(status) {
  const classes = {
    PENDING:  'bg-yellow-100 text-yellow-700 border-yellow-300',
    AWAITING: 'bg-blue-100 text-blue-700 border-blue-300',
    PAID:     'bg-green-100 text-green-700 border-green-300',
  }
  return classes[status] ?? 'bg-base-200 text-base-content/50'
}

function approvalLabel(status) {
  const labels = { PENDING: 'Pending', AWAITING: 'Awaiting', APPROVED: 'Approved', REJECTED: 'Rejected' }
  return labels[status] ?? status ?? '—'
}

function approvalBadge(status) {
  const classes = {
    PENDING:  'bg-yellow-100 text-yellow-700 border-yellow-300',
    AWAITING: 'bg-blue-100 text-blue-700 border-blue-300',
    APPROVED: 'bg-green-100 text-green-700 border-green-300',
    REJECTED: 'bg-red-100 text-red-700 border-red-300',
  }
  return classes[status] ?? 'bg-base-200 text-base-content/50'
}
</script>
