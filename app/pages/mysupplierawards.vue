<template>
  <main class="app-shell space-y-6 p-4 sm:p-6">
    <header class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-sm font-medium uppercase tracking-wider text-primary">Procurement outcomes</p>
        <h1 class="text-2xl font-bold sm:text-3xl">My award notices</h1>
        <p class="mt-1 text-sm text-base-content/60">Review proposed awards and lodge a challenge during the applicable standstill period.</p>
      </div>
      <button class="btn btn-outline btn-sm" :disabled="loading" @click="load(page)"><Icon name="lucide:refresh-cw" class="h-4 w-4" /> Refresh</button>
    </header>

    <div v-if="error" class="alert alert-error"><Icon name="lucide:alert-triangle" class="h-5 w-5" /><span>{{ error }}</span></div>
    <div v-if="notice" class="alert alert-success"><Icon name="lucide:check-circle-2" class="h-5 w-5" /><span>{{ notice }}</span></div>

    <div v-if="loading" class="flex min-h-52 items-center justify-center"><span class="loading loading-spinner loading-lg text-primary" /></div>
    <div v-else-if="awards.length === 0" class="card border border-dashed border-base-300 bg-base-100"><div class="card-body items-center py-14 text-center"><Icon name="lucide:trophy" class="h-12 w-12 text-base-content/20" /><h2 class="card-title">No award notices yet</h2><p class="text-sm text-base-content/60">Published notices for tenders in which your organisation submitted a bid will appear here.</p></div></div>

    <section v-else class="grid gap-4">
      <article v-for="award in awards" :key="award.uuid" class="card border border-base-200 bg-base-100 shadow-sm">
        <div class="card-body gap-4 p-5">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p class="text-xs uppercase tracking-wide text-base-content/45">{{ award.tender?.entity?.name || 'Procuring entity' }}</p>
              <h2 class="text-lg font-semibold">{{ award.tender?.title }}</h2>
              <p class="mt-1 font-mono text-sm">{{ award.is_winner ? formatMoney(award.amount, award.currency_code) : 'Bid outcome notice' }}</p>
            </div>
            <span class="badge badge-lg" :class="award.status === 'FINALIZED' ? 'badge-success' : 'badge-warning'">{{ pretty(award.status) }}</span>
          </div>

          <div class="grid gap-2 text-sm sm:grid-cols-2">
            <p><span class="text-base-content/50">Your outcome:</span> <strong :class="award.is_winner ? 'text-success' : ''">{{ award.is_winner ? 'Awarded' : 'Not awarded' }}</strong></p>
            <p><span class="text-base-content/50">Published:</span> {{ formatDate(award.published_at) }}</p>
            <p v-if="award.standstill_ends_at" class="sm:col-span-2"><span class="text-base-content/50">Standstill ends:</span> {{ formatDate(award.standstill_ends_at) }}</p>
          </div>

          <div v-if="award.status === 'PUBLISHED' && countdownSeconds(award) > 0" class="rounded-box border border-warning/30 bg-warning/10 p-4">
            <p class="text-xs font-semibold uppercase tracking-wide text-warning-content/70">{{ award.is_winner ? 'Standstill period' : 'Challenge window' }}</p>
            <p class="mt-1 text-lg font-semibold tabular-nums">{{ countdownLabel(award) }}</p>
            <p class="text-xs text-base-content/55">{{ award.is_winner ? 'Acceptance opens when this counter reaches zero.' : 'Lodge any challenge before this counter reaches zero.' }}</p>
            <a v-if="!award.is_winner && award.letter?.url" :href="award.letter.url" target="_blank" rel="noopener" class="btn btn-warning btn-sm mt-3"><Icon name="lucide:download" class="h-4 w-4" />Download rejection letter</a>
          </div>

          <div v-else-if="award.status === 'PUBLISHED' && !award.is_winner && !award.challenge" class="alert alert-info">
            <Icon name="lucide:clock-alert" class="h-5 w-5" />
            <span>The challenge window has closed.</span>
          </div>

          <div v-if="award.is_winner && award.awarded_scopes?.length" class="overflow-x-auto rounded-box border border-base-200">
            <table class="table table-sm"><thead><tr><th>{{ award.award_basis === 'PRODUCT' ? 'Product / service' : 'Lot' }}</th><th class="text-right">Award value</th></tr></thead><tbody><tr v-for="scope in award.awarded_scopes" :key="scope.key"><td class="font-medium">{{ scope.name }}</td><td class="text-right">{{ formatMoney(scope.amount, scope.currency_code) }}</td></tr></tbody></table>
          </div>

          <div v-if="award.contract_fee && Number(award.contract_fee.amount) > 0" class="rounded-box border border-info/25 bg-info/5 p-4 text-sm">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><p class="font-semibold">Contract administration fee</p><p class="text-xs text-base-content/55">{{ award.contract_fee.source }}</p></div><div class="sm:text-right"><p class="font-semibold">{{ formatMoney(award.contract_fee.amount, award.contract_fee.currency_code) }}</p><span class="badge badge-sm" :class="award.contract_fee.invoice?.status === 'PAID' ? 'badge-success' : 'badge-warning'">{{ pretty(award.contract_fee.invoice?.status || 'Invoice pending') }}</span></div></div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <a v-if="award.is_winner && award.letter?.url" :href="award.letter.url" target="_blank" rel="noopener" class="btn btn-outline btn-sm"><Icon name="lucide:download" class="h-4 w-4" />Download award letter</a>
            <span v-if="award.acceptance" class="badge badge-success badge-lg"><Icon name="lucide:badge-check" class="h-4 w-4" />Award accepted {{ formatDate(award.acceptance.accepted_at) }}</span>
          </div>

          <form v-if="award.can_accept" class="rounded-box border border-success/25 bg-success/5 p-4" @submit.prevent="submitAcceptance(award)">
            <h3 class="font-semibold">Accept award</h3><p class="mt-1 text-sm text-base-content/60">Download the award letter, sign it, then upload the signed copy.</p>
            <div class="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end"><label class="fieldset flex-1"><span class="fieldset-legend">Signed award letter</span><input type="file" accept=".pdf,.jpg,.jpeg,.png" class="file-input w-full" required @change="setAcceptanceFile(award.tender.uuid, $event)" /></label><button type="submit" class="btn btn-success" :disabled="submitting === award.tender.uuid || !acceptanceFiles[award.tender.uuid]"><span v-if="submitting === award.tender.uuid" class="loading loading-spinner loading-sm" /><Icon v-else name="lucide:upload" class="h-4 w-4" />Upload and accept</button></div>
          </form>

          <div v-if="award.challenge" class="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm">
            <div class="flex items-center justify-between gap-2"><strong>Your challenge</strong><span class="badge badge-sm">{{ pretty(award.challenge.status) }}</span></div>
            <p class="mt-2 whitespace-pre-line">{{ award.challenge.grounds }}</p>
            <p v-if="award.challenge.decision" class="mt-2"><strong>Decision:</strong> {{ award.challenge.decision }}</p>
          </div>

          <form v-else-if="canChallenge(award)" class="rounded-lg border border-base-200 bg-base-200/20 p-4" @submit.prevent="submitChallenge(award)">
            <label class="fieldset"><span class="fieldset-legend">Grounds for challenge</span><textarea v-model.trim="challengeGrounds[award.tender.uuid]" class="textarea textarea-bordered min-h-24 w-full" maxlength="10000" required placeholder="State the facts and legal or procedural grounds clearly." /></label>
            <div class="mt-3 flex justify-end"><button class="btn btn-warning btn-sm" type="submit" :disabled="submitting === award.tender.uuid"><span v-if="submitting === award.tender.uuid" class="loading loading-spinner loading-xs" /><Icon v-else name="lucide:scale" class="h-4 w-4" /> Lodge challenge</button></div>
          </form>
        </div>
      </article>
    </section>

    <div v-if="lastPage > 1" class="join flex justify-center">
      <button class="btn join-item" :disabled="page <= 1 || loading" @click="load(page - 1)">Previous</button>
      <button class="btn join-item btn-disabled">Page {{ page }} of {{ lastPage }}</button>
      <button class="btn join-item" :disabled="page >= lastPage || loading" @click="load(page + 1)">Next</button>
    </div>
  </main>
</template>

<script setup>
definePageMeta({ layout: 'default' })
useHead({ title: 'My Awards' })

const { listAwards, lodgeChallenge, acceptAward } = useSupplierAwards()
const { presignAndUpload } = useS3Upload()
const awards = ref([])
const page = ref(1)
const lastPage = ref(1)
const loading = ref(true)
const submitting = ref(null)
const error = ref('')
const notice = ref('')
const challengeGrounds = reactive({})
const acceptanceFiles = reactive({})
const clock = ref(Date.now())
let countdownTimer

function pretty(value) { return String(value || '—').replaceAll('_', ' ') }
function formatDate(value) { return value ? new Date(value).toLocaleString('en-ZW', { dateStyle: 'medium', timeStyle: 'short' }) : '—' }
function formatMoney(value, currency) { const amount = Number(value); return Number.isFinite(amount) ? `${currency || 'USD'} ${amount.toLocaleString('en-ZW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—' }
function canChallenge(award) { return award.status === 'PUBLISHED' && countdownSeconds(award) > 0 }
function countdownSeconds(award) { return Math.max(0, Number(award.standstill_remaining_seconds || 0) - Math.floor((clock.value - Number(award._loadedAt || clock.value)) / 1000)) }
function countdownLabel(award) { const seconds = countdownSeconds(award); const days = Math.floor(seconds / 86400); const hours = Math.floor((seconds % 86400) / 3600); const minutes = Math.floor((seconds % 3600) / 60); const remainder = seconds % 60; return `${days}d ${hours}h ${minutes}m ${remainder}s` }
function messageFrom(exception, fallback) { return exception?.data?.message || exception?.response?._data?.message || exception?.message || fallback }

async function load(targetPage = 1) {
  loading.value = true
  error.value = ''
  try {
    const response = await listAwards(targetPage)
    const paginator = response?.data ?? {}
    const loadedAt = Date.now()
    awards.value = (paginator.data ?? []).map(award => ({ ...award, _loadedAt: loadedAt }))
    page.value = Number(paginator.current_page ?? targetPage)
    lastPage.value = Number(paginator.last_page ?? 1)
  } catch (exception) {
    error.value = messageFrom(exception, 'Award notices could not be loaded.')
  } finally { loading.value = false }
}

async function submitChallenge(award) {
  submitting.value = award.tender.uuid
  error.value = ''
  notice.value = ''
  try {
    await lodgeChallenge(award.tender.uuid, challengeGrounds[award.tender.uuid])
    notice.value = 'Your challenge was lodged and the procuring entity has been notified.'
    delete challengeGrounds[award.tender.uuid]
    await load(page.value)
  } catch (exception) {
    error.value = messageFrom(exception, 'The challenge could not be lodged.')
  } finally { submitting.value = null }
}

function setAcceptanceFile(uuid, event) {
  const [file] = event.target.files || []
  if (file) acceptanceFiles[uuid] = file
  else delete acceptanceFiles[uuid]
}

async function submitAcceptance(award) {
  submitting.value = award.tender.uuid
  error.value = ''
  notice.value = ''
  try {
    const file = acceptanceFiles[award.tender.uuid]
    const upload = await presignAndUpload(file, 'award-acceptances')
    if (!upload.ok) throw new Error(upload.error)
    await acceptAward(award.tender.uuid, { disk: 's3', path: upload.data.file_key, filename: upload.data.file_name, mime_type: upload.data.mime_type, size: upload.data.file_size })
    notice.value = 'Your signed award acceptance was uploaded.'
    delete acceptanceFiles[award.tender.uuid]
    await load(page.value)
  } catch (exception) {
    error.value = messageFrom(exception, 'The signed award acceptance could not be uploaded.')
  } finally { submitting.value = null }
}

onMounted(() => { load(); countdownTimer = window.setInterval(() => { clock.value = Date.now() }, 1000) })
onUnmounted(() => window.clearInterval(countdownTimer))
</script>
