<template>
  <div class="space-y-6">
    <div
      v-if="registrationPaymentSuccessful"
      role="alert"
      class="alert alert-success alert-soft alert-vertical items-stretch sm:alert-horizontal sm:items-center"
    >
      <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-success text-success-content">
        <Icon name="lucide:circle-check-big" class="h-6 w-6" aria-hidden="true" />
      </span>
      <div class="min-w-0 flex-1">
        <h2 class="font-bold">Registration payment successful</h2>
        <p class="mt-0.5 text-sm leading-6 opacity-80">
          Your payment was confirmed successfully. Your supplier registration has been submitted and is now being processed.
        </p>
      </div>
      <div class="flex w-full items-center gap-2 sm:w-auto">
        <NuxtLink to="/supplierregistrations" class="btn btn-success btn-sm flex-1 sm:flex-none">
          View registrations
        </NuxtLink>
        <button
          type="button"
          class="btn btn-ghost btn-circle btn-sm shrink-0"
          aria-label="Dismiss payment success message"
          @click="dismissRegistrationPaymentSuccess"
        >
          <Icon name="lucide:x" class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div class="flex justify-end">
      <NuxtLink to="/feedback" class="btn btn-primary btn-sm">
        <Icon name="lucide:message-square-more" class="h-4 w-4" />
        Give us feed back
      </NuxtLink>
    </div>

    <div
      v-if="shouldShowSubmissionKeyWarning"
      role="alert"
      class="alert alert-warning alert-vertical items-stretch gap-4 border border-warning-content/20 text-warning-content shadow-sm sm:alert-horizontal sm:items-center"
    >
      <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-warning-content/15 text-warning-content">
        <Icon name="lucide:key-round" class="h-6 w-6" aria-hidden="true" />
      </span>
      <div class="min-w-0 flex-1">
        <h2 class="font-bold">A submission key is required to respond to tenders</h2>
        <p class="mt-1 max-w-4xl text-sm leading-6 opacity-80">
          Your account does not have a bid submission key assigned to it. This key securely identifies the authorised bidder and is required to sign, seal, and submit a tender response. An annual submission-key licence must be purchased, paid for, and assigned to your account before you can submit a response.
          <span v-if="!canManageSubmissionKeys"> Ask your organisation administrator to purchase and assign the licence to you.</span>
        </p>
      </div>
      <div class="flex w-full items-center gap-2 sm:w-auto">
        <NuxtLink v-if="canManageSubmissionKeys" to="/submission-keys" class="btn btn-neutral btn-sm flex-1 sm:flex-none">
          Purchase submission key
        </NuxtLink>
        <button
          type="button"
          class="btn btn-ghost btn-circle btn-sm shrink-0"
          aria-label="Dismiss submission key warning"
          @click="submissionKeyWarningDismissed = true"
        >
          <Icon name="lucide:x" class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <div v-if="pendingUpgradeInvoice && canViewRegistrations" role="alert" class="alert alert-error alert-soft sm:alert-horizontal">
      <Icon name="lucide:triangle-alert" class="h-5 w-5 shrink-0" />
      <div class="min-w-0 flex-1">
        <h3 class="font-bold">Upgrade payment is holding your registrations</h3>
        <p class="mt-0.5 text-sm opacity-80">
          Pay invoice {{ pendingUpgradeInvoice.invoice_number }} for {{ pendingUpgradeInvoice.upgradesuppliergroup?.name }} to unlock existing and new registrations.
        </p>
      </div>
      <NuxtLink :to="`/invoice/upgrade/${pendingUpgradeInvoice.uuid}`" class="btn btn-error btn-sm">Review invoice</NuxtLink>
    </div>

    <div
      v-if="affectedRegistrationCount > 0 && canViewRegistrations"
      role="alert"
      class="alert alert-warning alert-soft sm:alert-horizontal"
    >
      <span class="grid h-11 w-11 shrink-0 place-items-center rounded-box bg-warning/20 text-warning-content">
        <Icon name="lucide:refresh-cw" class="h-5 w-5" :class="{ 'animate-spin': reconciliationPending }" />
      </span>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="font-bold">Paid registration status needs synchronizing</h3>
          <span class="badge badge-warning badge-sm">
            {{ affectedRegistrationCount }} {{ affectedRegistrationCount === 1 ? 'registration' : 'registrations' }}
          </span>
        </div>
        <p class="mt-1 text-sm opacity-80">
          Payment has been confirmed, but approval processing has not started.
          <template v-if="!reconciliationAttempted && !reconciliationPending">
            Automatic correction starts in <strong>{{ reconciliationCountdown }}s</strong>.
          </template>
          <template v-else-if="reconciliationPending">Synchronizing now…</template>
          <template v-else>Automatic correction could not complete. You can retry or contact support.</template>
        </p>
      </div>
      <button
        type="button"
        class="btn btn-warning btn-sm shrink-0"
        :disabled="reconciliationPending"
        @click="runPaymentReconciliation"
      >
        <span v-if="reconciliationPending" class="loading loading-spinner loading-xs" />
        {{ reconciliationPending ? 'Correcting' : reconciliationAttempted ? 'Retry correction' : 'Correct now' }}
      </button>
    </div>

    <SupplierVerificationActions v-if="canViewRegistrations" />

    <DashboardsBidder
      v-if="company"
      :company="company"
      :wallets="wallets"
      :show-wallets="canViewFinances"
      :show-registrations="canViewRegistrations"
      :show-autorenewals="canViewAutorenewals"
    />

    <div v-else class="card card-border bg-base-100">
      <div class="card-body items-center py-12 text-center">
        <Icon name="lucide:building-2" class="h-9 w-9 text-base-content/25" />
        <h2 class="card-title mt-2 text-base">No organisation workspace yet</h2>
        <p class="max-w-md text-sm text-base-content/55">Complete your organisation setup or ask an administrator to link this account.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import DashboardsBidder from '~/components/dashboards/bidder.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Supplier workspace' })

const { user } = useSanctumAuth()
const route = useRoute()
const { can, canAny } = useAbility()
const company = computed(() => user.value?.data?.company ?? null)
const pendingUpgradeInvoice = computed(() => user.value?.data?.pending_upgrade_invoice ?? null)
const walletStore = useWalletStore()
const wallets = computed(() => walletStore.wallets)
const { getWalletBalances } = useWallet()
const registrationStore = useRegistrationStore()
const toast = useToast()
const registrationPaymentSuccessful = ref(route.query.registration_payment === 'success')
const submissionKeyWarningDismissed = ref(false)
const canViewRegistrations = computed(() => can('can.access.myregistrations'))
const canViewAutorenewals = computed(() => can('can.access.supplierautorenewals'))
const canManageSubmissionKeys = computed(() => can('can.manage.biddersubmissionkeys'))
const shouldShowSubmissionKeyWarning = computed(() => (
  Boolean(company.value)
  && user.value?.data?.is_bidder === true
  && user.value?.data?.has_assigned_submission_key === false
  && !submissionKeyWarningDismissed.value
))
const canViewFinances = computed(() => canAny([
  'can.acccess.supplierinvoices', 'can.access.supplierstatement',
  'can.access.supplierbankpayments', 'can.access.onlinepayments',
]))
const reconciliationCountdown = ref(10)
const reconciliationAttempted = ref(false)
const reconciliationPending = computed(() => registrationStore.reconciliationPending)
const affectedRegistrationCount = computed(() => registrationStore.paymentReconciliation.affected_registration_count ?? 0)
let reconciliationTimer = null

const dismissRegistrationPaymentSuccess = async () => {
  registrationPaymentSuccessful.value = false
  const query = { ...route.query }
  delete query.registration_payment
  await navigateTo({ path: '/dashboard', query }, { replace: true })
}

const stopReconciliationCountdown = () => {
  if (reconciliationTimer) {
    clearInterval(reconciliationTimer)
    reconciliationTimer = null
  }
}

const runPaymentReconciliation = async () => {
  if (registrationStore.reconciliationPending) return

  stopReconciliationCountdown()
  reconciliationAttempted.value = true
  const result = await registrationStore.reconcilePaidRegistrations()

  if (!result.ok) {
    toast.error({ title: 'Correction failed', message: result.error, position: 'topRight', layout: 2 })
    return
  }

  await registrationStore.fetchRegistrations()

  if ((result.data?.affected_registration_count ?? 0) === 0) {
    toast.success({
      title: 'Registration status corrected',
      message: `${result.data?.corrected_registration_count ?? 0} paid registration status updated.`,
      position: 'topRight',
      layout: 2,
    })
  } else {
    toast.error({
      title: 'Support review required',
      message: 'Some paid registrations could not be corrected automatically.',
      position: 'topRight',
      layout: 2,
    })
  }
}

const loadPaymentReconciliation = async () => {
  const result = await registrationStore.fetchPaymentReconciliation()
  if (!result.ok || (result.data?.affected_registration_count ?? 0) === 0) return

  reconciliationCountdown.value = 10
  stopReconciliationCountdown()
  reconciliationTimer = setInterval(() => {
    reconciliationCountdown.value -= 1
    if (reconciliationCountdown.value <= 0) runPaymentReconciliation()
  }, 1000)
}

onMounted(() => {
  if (canViewFinances.value) getWalletBalances()
  if (canViewRegistrations.value) loadPaymentReconciliation()
})

onBeforeUnmount(stopReconciliationCountdown)
</script>
