<template>
  <div class="space-y-6">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold text-base-content">Registration Invoice</h2>
        <p class="text-sm text-base-content/50 mt-1">Review the invoice details before proceeding to payment.</p>
      </div>
      <button
        v-if="invoice"
        type="button"
        class="btn btn-outline btn-sm gap-2 shrink-0"
        @click="printInvoice"
      >
        <Icon name="lucide:printer" class="h-4 w-4" />
        Print PDF
      </button>
    </div>

    <div role="alert" class="alert alert-soft">
      <Icon name="lucide:info" class="h-4 w-4" />
      <span>
        Check the company, categories and total. Use the payment reference exactly as shown when paying.
      </span>
    </div>

    <!-- Invoice card -->
    <div class="rounded-xl border border-base-200 bg-base-100 overflow-hidden">

      <!-- Invoice header -->
      <div class="flex items-start justify-between gap-4 bg-primary px-6 py-5 text-primary-content">
        <div>
          <p class="text-xs font-medium opacity-70">Invoice</p>
          <p class="text-2xl font-bold mt-0.5">{{ invoice?.invoice_number ?? '—' }}</p>
          <p class="mt-1 text-sm opacity-80">{{ invoiceDate }}</p>
        </div>
        <div class="text-right">
          <p class="text-xs font-medium opacity-70">Status</p>
          <span class="badge badge-sm bg-yellow-400/20 text-yellow-200 border-yellow-300 mt-1">Pending Payment</span>
        </div>
      </div>

      <div class="p-6 space-y-6">

        <!-- Company & billing info -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p class="text-xs font-medium text-base-content/50 uppercase tracking-wide mb-2">Billed To</p>
            <p class="font-semibold text-base-content">{{ company?.name ?? '—' }}</p>
            <p class="text-sm text-base-content/60">{{ company?.regnumber ?? '' }}</p>
            <p class="text-sm text-base-content/60">{{ company?.email ?? '' }}</p>
          </div>
          <div>
            <p class="text-xs font-medium text-base-content/50 uppercase tracking-wide mb-2">Issued By</p>
            <p class="font-semibold text-base-content">Zimbabwe Electronic Procurement</p>
            <p class="text-sm text-base-content/60">Supplier Registration Authority</p>
            <p class="text-sm text-base-content/60">registrations@egp.gov.zw</p>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3 rounded-lg border border-base-200 bg-base-200/40 px-4 py-3 sm:grid-cols-2">
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-base-content/45">Registration session</p>
            <p class="mt-1 font-semibold text-base-content">{{ registrationSessionSummary }}</p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-base-content/45">Base fee currency</p>
            <p class="mt-1 font-semibold text-base-content">{{ baseCurrencyCode }}</p>
          </div>
        </div>

        <!-- Exchange rate notice -->
        <div v-if="invoice && invoice.exchangerate != 1" class="flex items-center gap-2 rounded-lg border border-amber-400 bg-amber-500 px-4 py-2.5 text-sm text-white">
          <Icon name="lucide:arrow-right-left" class="h-4 w-4 shrink-0" />
          <span>Exchange rate applied: <strong>1 {{ baseCurrencyCode }} = {{ invoice.exchangerate }} {{ invoice.currency?.code }}</strong></span>
        </div>

        <div class="divider my-0" />

        <!-- Line items -->
        <div class="min-w-0">
          <p class="text-xs font-medium text-base-content/50 uppercase tracking-wide mb-3">Line Items</p>
          <div class="overflow-x-auto">
          <table class="table table-sm min-w-[36rem] w-full">
            <thead>
              <tr class="text-xs text-base-content/40 uppercase">
                <th>#</th>
                <th>Category</th>
                <th class="text-right">Base Fee ({{ baseCurrencyCode }})</th>
                <th class="text-right">Amount ({{ currencyCode }})</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in invoice?.items ?? []" :key="item.id">
                <td class="font-mono text-xs text-base-content/50">{{ idx + 1 }}</td>
                <td>
                  <p class="font-medium text-base-content">{{ item.suppliercategory?.name ?? '—' }}</p>
                  <p class="text-xs text-base-content/50">{{ itemRegistrationSession(item) }}</p>
                </td>
                <td class="text-right text-sm text-base-content/60">{{ formatNum(item.base_fee) }}</td>
                <td class="text-right font-semibold text-sm">{{ currencyCode }} {{ formatNum(item.amount) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="border-t border-base-200">
                <td colspan="3" class="font-bold text-base-content text-right">Total Due</td>
                <td class="text-right text-lg font-bold text-primary">
                  {{ currencyCode }} {{ formatNum(invoice?.total) }}
                </td>
              </tr>
            </tfoot>
          </table>
          </div>
        </div>

        <!-- Payment bank accounts -->
        <div v-if="bankAccounts.length">
          <p class="text-xs font-medium text-base-content/50 uppercase tracking-wide mb-3">Bank Details</p>
          <div class="space-y-3">
            <div
              v-for="account in bankAccounts"
              :key="account.id"
              class="grid grid-cols-1 gap-x-6 gap-y-2 rounded-lg border border-base-200 bg-base-50 px-4 py-3 text-sm sm:grid-cols-3"
            >
              <div>
                <p class="text-xs text-base-content/40 uppercase tracking-wide">Bank</p>
                <p class="font-semibold text-base-content">{{ account.bank?.name ?? '—' }}</p>
              </div>
              <div>
                <p class="text-xs text-base-content/40 uppercase tracking-wide">Account Number</p>
                <p class="font-mono font-semibold text-base-content">{{ account.accountnumber }}</p>
              </div>
              <div v-if="account.branchname">
                <p class="text-xs text-base-content/40 uppercase tracking-wide">Branch</p>
                <p class="text-base-content">{{ account.branchname }}</p>
              </div>
              <div v-if="account.branchcode">
                <p class="text-xs text-base-content/40 uppercase tracking-wide">Branch Code</p>
                <p class="font-mono text-base-content">{{ account.branchcode }}</p>
              </div>
              <div v-if="account.swiftcode">
                <p class="text-xs text-base-content/40 uppercase tracking-wide">SWIFT</p>
                <p class="font-mono text-base-content">{{ account.swiftcode }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Payment instructions -->
        <div class="space-y-2 rounded-selector border border-base-300 bg-base-200/60 px-4 py-4 text-sm text-base-content/75">
          <div class="flex items-center gap-2 font-semibold">
            <Icon name="lucide:info" class="h-4 w-4 shrink-0" />
            Payment Instructions
          </div>
          <p>When making payment, use the reference below as the description or narration. Our system will automatically match the transaction and settle your invoice.</p>
          <div class="mt-1 flex items-center gap-3 rounded-selector border border-base-300 bg-base-100 px-4 py-2.5">
            <span class="shrink-0 text-xs text-base-content/50">Payment reference</span>
            <span class="font-mono text-base font-bold tracking-wider text-base-content">{{ invoice?.paymentreference ?? '—' }}</span>
          </div>
        </div>

        <div class="rounded-xl border-2 border-primary/25 bg-primary/5 p-5">
          <label class="flex cursor-pointer items-start gap-3">
            <input v-model="monitorBankPayment" type="checkbox" class="checkbox checkbox-primary mt-0.5" :disabled="intentBusy || !!activeIntent" />
            <span>
              <span class="block font-bold text-base-content">I intend to pay by bank and want automatic payment matching</span>
              <span class="mt-1 block text-sm leading-5 text-base-content/65">
                Tell us when and how you plan to pay. Monitoring starts 12 hours after that time, using
                <strong>{{ invoice?.paymentreference }}</strong>. Do not select this for online payments.
              </span>
            </span>
          </label>

          <div v-if="monitorBankPayment" class="mt-5 border-t border-primary/15 pt-5">
            <div v-if="intentLoading" class="flex items-center gap-2 text-sm text-base-content/60">
              <span class="loading loading-spinner loading-sm text-primary" /> Loading your monitoring plan…
            </div>

            <template v-else>
              <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div class="form-control sm:col-span-2">
                  <label class="label pb-1"><span class="label-text font-medium">When do you intend to make the payment?</span></label>
                  <input v-model="intentForm.intendedPaymentAt" type="datetime-local" :min="minimumPaymentTime" class="input input-bordered w-full" />
                  <p class="mt-1 text-xs text-base-content/50">Time is shown in Africa/Harare.</p>
                </div>

                <div class="form-control">
                  <label class="label pb-1"><span class="label-text font-medium">Payment origin</span></label>
                  <select v-model="intentForm.paymentScope" class="select select-bordered w-full" @change="intentForm.paymentMethod = ''">
                    <option value="" disabled>Select origin</option>
                    <option value="LOCAL">Local bank</option>
                    <option value="INTERNATIONAL">International bank</option>
                  </select>
                </div>

                <div class="form-control">
                  <label class="label pb-1"><span class="label-text font-medium">Payment method</span></label>
                  <select v-model="intentForm.paymentMethod" class="select select-bordered w-full" :disabled="!intentForm.paymentScope">
                    <option value="" disabled>Select method</option>
                    <option v-for="method in availableIntentMethods" :key="method.value" :value="method.value">{{ method.label }}</option>
                  </select>
                </div>

                <div class="form-control sm:col-span-2">
                  <label class="label pb-1"><span class="label-text font-medium">Source bank</span></label>
                  <select v-if="intentForm.paymentScope === 'LOCAL'" v-model="intentForm.sourceBank" class="select select-bordered w-full">
                    <option value="" disabled>Select bank</option>
                    <option v-for="bank in zimBanks" :key="bank" :value="bank">{{ bank }}</option>
                  </select>
                  <input v-else v-model.trim="intentForm.sourceBank" class="input input-bordered w-full" placeholder="Name of the sending bank" />
                </div>
              </div>

              <div role="alert" class="alert alert-warning mt-4 text-sm">
                <Icon name="lucide:clock-3" class="h-5 w-5" />
                <span v-if="intentForm.paymentScope === 'INTERNATIONAL'">International payments are checked every 2 hours for 7 days after monitoring starts, because they can take longer to reflect.</span>
                <span v-else>Local payments are checked every 15 minutes for 48 hours after monitoring starts.</span>
              </div>

              <div v-if="activeIntent && !intentDirty" class="alert alert-success mt-4 text-sm">
                <Icon name="lucide:circle-check" class="h-5 w-5" />
                <span>
                  Monitoring is scheduled to start on <strong>{{ formatIntentDate(activeIntent.matching_starts_at) }}</strong>.
                  You may continue and make the bank payment using the invoice reference above.
                </span>
              </div>
              <div v-if="intentError" class="alert alert-error mt-4 text-sm">
                <Icon name="lucide:circle-alert" class="h-5 w-5" />
                <span>{{ intentError }}</span>
              </div>

              <div class="mt-4 flex flex-wrap gap-3">
                <button type="button" class="btn btn-primary" :disabled="!intentFormComplete || intentSaving || !intentDirty" @click="scheduleMonitoring">
                  <span v-if="intentSaving" class="loading loading-spinner loading-xs" />
                  {{ activeIntent ? 'Update monitoring plan' : 'Start monitoring' }}
                </button>
                <button v-if="activeIntent?.status === 'MONITORING'" type="button" class="btn btn-ghost text-error" :disabled="intentSaving" @click="cancelMonitoring">
                  Cancel monitoring
                </button>
              </div>
            </template>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  application: { type: Object, required: true },
})

const { user } = useSanctumAuth()
const company = computed(() => user.value?.data?.company ?? null)
const { getBankPaymentIntent, saveBankPaymentIntent, cancelBankPaymentIntent } = usePayment()

const invoice = computed(() => props.application.invoice ?? null)
const currencyCode = computed(() => invoice.value?.currency?.code ?? props.application.currency?.code ?? '—')
const baseCurrencyCode = computed(() => invoice.value?.base_currency?.code ?? invoice.value?.primary_currency?.code ?? '—')
const invoiceSessions = computed(() => {
  const explicitSessions = invoice.value?.registration_sessions ?? []
  if (explicitSessions.length) return explicitSessions

  const sessions = (invoice.value?.items ?? []).map(item => (
    item.registration?.registrationsession
      ?? item.registration_session
      ?? (item.registration_year ? { year: item.registration_year } : null)
  )).filter(Boolean)

  return [...new Map(sessions.map(session => [session.id ?? session.year, session])).values()]
})
const registrationSessionSummary = computed(() => {
  if (!invoiceSessions.value.length) return 'Not available'
  return invoiceSessions.value
    .map(session => session.label ?? `${session.year} registration session`)
    .join(', ')
})
const bankAccounts = computed(() => invoice.value?.inventoryitem?.bankaccounttype?.bankaccounts ?? [])
const invoiceDate = computed(() => {
  const d = invoice.value?.invoice_date
  if (!d) return new Date().toLocaleDateString('en-ZW', { day: '2-digit', month: 'long', year: 'numeric' })
  return new Date(d).toLocaleDateString('en-ZW', { day: '2-digit', month: 'long', year: 'numeric' })
})

const monitorBankPayment = ref(false)
const intentLoading = ref(false)
const intentSaving = ref(false)
const intentError = ref('')
const activeIntent = ref(null)
const lastSavedFingerprint = ref('')
const intentForm = reactive({
  intendedPaymentAt: '',
  paymentScope: '',
  paymentMethod: '',
  sourceBank: '',
})
const zimBanks = ['AFC Commercial Bank', 'BancABC', 'CBZ Bank', 'CABS', 'Ecobank', 'FBC Bank', 'First Capital Bank', 'Nedbank', 'NMB Bank', 'POSB', 'Stanbic Bank', 'Steward Bank', 'ZB Bank']
const availableIntentMethods = computed(() => intentForm.paymentScope === 'LOCAL'
  ? [{ value: 'RTGS', label: 'RTGS' }, { value: 'ZIPIT', label: 'ZIPIT' }]
  : [{ value: 'INTERNATIONAL_TRANSFER', label: 'International transfer' }, { value: 'FOREIGN_DEPOSIT', label: 'Foreign bank deposit' }])
const minimumPaymentTime = computed(() => toDatetimeLocal(new Date(Date.now() + 5 * 60 * 1000)))
const intentFingerprint = computed(() => JSON.stringify(intentForm))
const intentDirty = computed(() => intentFingerprint.value !== lastSavedFingerprint.value)
const intentFormComplete = computed(() => Boolean(
  intentForm.intendedPaymentAt && intentForm.paymentScope && intentForm.paymentMethod && intentForm.sourceBank,
))
const intentBusy = computed(() => intentLoading.value || intentSaving.value)
const canProceed = computed(() => !monitorBankPayment.value || Boolean(activeIntent.value && !intentDirty.value))

function toDatetimeLocal(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = number => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function populateIntent(intent) {
  intentForm.intendedPaymentAt = toDatetimeLocal(intent.intended_payment_at)
  intentForm.paymentScope = intent.payment_scope
  intentForm.paymentMethod = intent.payment_method
  intentForm.sourceBank = intent.source_bank
  lastSavedFingerprint.value = JSON.stringify(intentForm)
}

async function loadIntent() {
  if (!invoice.value?.id) return
  intentLoading.value = true
  intentError.value = ''
  const result = await getBankPaymentIntent(invoice.value.id)
  intentLoading.value = false
  if (!result.status) {
    intentError.value = result.message
    return
  }
  if (result.data && !['CANCELLED', 'REVIEW_REQUIRED'].includes(result.data.status)) {
    activeIntent.value = result.data
    monitorBankPayment.value = true
    populateIntent(result.data)
  }
}

async function scheduleMonitoring() {
  if (!intentFormComplete.value || !invoice.value?.id) return
  intentSaving.value = true
  intentError.value = ''
  const result = await saveBankPaymentIntent(invoice.value.id, {
    intended_payment_at: new Date(`${intentForm.intendedPaymentAt}:00+02:00`).toISOString(),
    payment_scope: intentForm.paymentScope,
    payment_method: intentForm.paymentMethod,
    source_bank: intentForm.sourceBank,
  })
  intentSaving.value = false
  if (!result.status) {
    intentError.value = result.message
    return
  }
  activeIntent.value = result.data
  populateIntent(result.data)
}

async function cancelMonitoring() {
  if (!invoice.value?.id) return
  intentSaving.value = true
  intentError.value = ''
  const result = await cancelBankPaymentIntent(invoice.value.id)
  intentSaving.value = false
  if (!result.status) {
    intentError.value = result.message
    return
  }
  activeIntent.value = null
  monitorBankPayment.value = false
  Object.assign(intentForm, { intendedPaymentAt: '', paymentScope: '', paymentMethod: '', sourceBank: '' })
  lastSavedFingerprint.value = ''
}

function formatIntentDate(value) {
  return new Intl.DateTimeFormat('en-ZW', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Harare' }).format(new Date(value))
}

watch(() => invoice.value?.id, loadIntent, { immediate: true })
defineExpose({ canProceed })

function formatNum(val) {
  return new Intl.NumberFormat('en-ZW', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val ?? 0)
}

function itemRegistrationSession(item) {
  const session = item?.registration?.registrationsession
    ?? item?.registration_session
    ?? (item?.registration_year ? { year: item.registration_year } : null)
  return session?.label ?? (session?.year ? `Registration session: ${session.year}` : 'Registration session unavailable')
}

function printInvoice() {
  const inv = invoice.value
  const comp = company.value
  const cc = currencyCode.value
  const baseCurrency = baseCurrencyCode.value
  const date = invoiceDate.value
  const accounts = bankAccounts.value
  const sessions = registrationSessionSummary.value

  const lineItems = (inv?.items ?? []).map((item, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>
        <strong>${item.suppliercategory?.name ?? '—'}</strong>
        <br><span style="font-size:11px;color:#888;">${itemRegistrationSession(item)}</span>
      </td>
      <td style="text-align:right;">${formatNum(item.base_fee)}</td>
      <td style="text-align:right;"><strong>${cc} ${formatNum(item.amount)}</strong></td>
    </tr>`).join('')

  const bankRows = accounts.map(a => `
    <div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px 16px;margin-bottom:10px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
      <div><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;margin-bottom:2px;">Bank</div><strong>${a.bank?.name ?? '—'}</strong></div>
      <div><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;margin-bottom:2px;">Account Number</div><strong style="font-family:monospace;">${a.accountnumber}</strong></div>
      ${a.branchname ? `<div><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;margin-bottom:2px;">Branch</div>${a.branchname}</div>` : ''}
      ${a.branchcode ? `<div><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;margin-bottom:2px;">Branch Code</div><span style="font-family:monospace;">${a.branchcode}</span></div>` : ''}
      ${a.swiftcode ? `<div><div style="font-size:10px;color:#9ca3af;text-transform:uppercase;margin-bottom:2px;">SWIFT</div><span style="font-family:monospace;">${a.swiftcode}</span></div>` : ''}
    </div>`).join('')

  const exchangeNotice = inv?.exchangerate != 1
    ? `<div style="background:#f59e0b;color:#fff;border-radius:8px;padding:10px 14px;margin-bottom:16px;font-size:13px;">
        Exchange rate applied: <strong>1 ${baseCurrency} = ${inv.exchangerate} ${inv.currency?.code}</strong>
       </div>`
    : ''

  const logoUrl = `${window.location.origin}/img/logo.png`

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice ${inv?.invoice_number ?? ''}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; font-size: 13px; line-height: 1.5; }
    .page { max-width: 760px; margin: 0 auto; padding: 32px 24px; }
    .logo-bar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
    .logo-bar img { height: 48px; width: auto; object-fit: contain; }
    .logo-bar-meta { text-align: right; font-size: 11px; color: #6b7280; line-height: 1.6; }
    .logo-bar-meta strong { font-size: 13px; color: #111; }
    .header { background: #16a34a; color: #fff; border-radius: 10px 10px 0 0; padding: 24px; display: flex; justify-content: space-between; align-items: flex-start; }
    .header-title { font-size: 11px; text-transform: uppercase; letter-spacing: .08em; color: #bbf7d0; }
    .header-number { font-size: 26px; font-weight: 700; margin: 4px 0; }
    .header-date { font-size: 13px; color: #d1fae5; }
    .header-status { text-align: right; }
    .status-badge { display: inline-block; background: rgba(250,204,21,.2); color: #fef08a; border: 1px solid #fde047; border-radius: 999px; padding: 2px 10px; font-size: 11px; margin-top: 6px; }
    .body { border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 10px 10px; padding: 24px; }
    .section-label { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; color: #9ca3af; margin-bottom: 8px; }
    .billing { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 20px; }
    .billing p { margin: 1px 0; font-size: 13px; color: #374151; }
    .billing strong { color: #111; }
    .invoice-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; border: 1px solid #e5e7eb; background: #f9fafb; border-radius: 8px; padding: 10px 14px; margin-bottom: 16px; }
    .invoice-meta-value { color: #111827; font-weight: 600; margin-top: 2px; }
    hr { border: none; border-top: 1px solid #e5e7eb; margin: 16px 0; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead tr { background: #f9fafb; }
    th { padding: 8px 10px; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: #9ca3af; border-bottom: 1px solid #e5e7eb; }
    th:last-child, td:last-child { text-align: right; }
    th:nth-child(3), td:nth-child(3) { text-align: right; }
    td { padding: 8px 10px; border-bottom: 1px solid #f3f4f6; vertical-align: top; }
    tfoot td { border-top: 2px solid #e5e7eb; border-bottom: none; font-weight: 700; padding-top: 12px; }
    tfoot td:last-child { font-size: 16px; color: #16a34a; }
    .note { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 14px 16px; font-size: 12px; color: #1e40af; margin-top: 20px; }
    .note p { margin-bottom: 10px; }
    .ref-box { display: flex; align-items: center; gap: 16px; background: #fff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 10px 14px; }
    .ref-label { font-size: 10px; text-transform: uppercase; letter-spacing: .08em; color: #93c5fd; white-space: nowrap; }
    .ref-value { font-family: monospace; font-size: 16px; font-weight: 700; color: #1e3a8a; letter-spacing: .1em; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .page { padding: 0; }
    }
  </style>
</head>
<body>
<div class="page">
  <div class="logo-bar">
    <img src="${logoUrl}" alt="Logo" />
    <div class="logo-bar-meta">
      <strong>Zimbabwe Electronic Procurement</strong><br>
      Supplier Registration Authority<br>
      registrations@egp.gov.zw
    </div>
  </div>
  <div class="header">
    <div>
      <div class="header-title">Invoice</div>
      <div class="header-number">${inv?.invoice_number ?? '—'}</div>
      <div class="header-date">${date}</div>
    </div>
    <div class="header-status">
      <div class="header-title">Status</div>
      <div class="status-badge">Pending Payment</div>
    </div>
  </div>
  <div class="body">
    <div class="billing">
      <div>
        <div class="section-label">Billed To</div>
        <p><strong>${comp?.name ?? '—'}</strong></p>
        ${comp?.regnumber ? `<p>${comp.regnumber}</p>` : ''}
        ${comp?.email ? `<p>${comp.email}</p>` : ''}
      </div>
    </div>

    <div class="invoice-meta">
      <div>
        <div class="section-label" style="margin-bottom:0;">Registration Session</div>
        <div class="invoice-meta-value">${sessions}</div>
      </div>
      <div>
        <div class="section-label" style="margin-bottom:0;">Base Fee Currency</div>
        <div class="invoice-meta-value">${baseCurrency}</div>
      </div>
    </div>

    ${exchangeNotice}
    <hr>

    <div class="section-label" style="margin-bottom:10px;">Line Items</div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Category</th>
          <th>Base Fee (${baseCurrency})</th>
          <th>Amount (${cc})</th>
        </tr>
      </thead>
      <tbody>${lineItems}</tbody>
      <tfoot>
        <tr>
          <td colspan="3" style="text-align:right;">Total Due</td>
          <td>${cc} ${formatNum(inv?.total)}</td>
        </tr>
      </tfoot>
    </table>

    ${accounts.length ? `
    <hr>
    <div class="section-label" style="margin-bottom:10px;">Bank Details</div>
    ${bankRows}` : ''}

    <div class="note">
      <p><strong>Payment Instructions</strong></p>
      <p>When making payment, use the reference below as the description or narration. Our system will automatically match the transaction and settle your invoice.</p>
      <div class="ref-box">
        <span class="ref-label">Payment Reference</span>
        <span class="ref-value">${inv?.paymentreference ?? '—'}</span>
      </div>
    </div>
  </div>
</div>
<script>window.onload = function() { window.print(); }<\/script>
</body>
</html>`

  const w = window.open('', '_blank')
  w.document.write(html)
  w.document.close()
}
</script>
