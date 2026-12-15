<template>
  <NuxtLayout v-if="isForbidden" name="default">
    <PermissionDenied :message="message" @back="goBack" @clear="goDashboard" />
  </NuxtLayout>

  <main v-else class="flex min-h-screen items-center justify-center bg-base-200 p-6">
    <section class="w-full max-w-xl rounded-3xl border border-base-300 bg-base-100 p-10 text-center shadow-sm">
      <Icon name="lucide:triangle-alert" class="mx-auto h-12 w-12 text-error" />
      <h1 class="mt-5 text-2xl font-bold">Something went wrong</h1>
      <p class="mt-3 text-sm text-base-content/65">{{ message }}</p>
      <button class="btn btn-success mt-7 text-white" :disabled="recovering" @click="primaryAction">
        <span v-if="recovering" class="loading loading-spinner loading-sm" />
        {{ chunkFailure ? 'Update and reload' : 'Return to dashboard' }}
      </button>
    </section>
  </main>
</template>

<script setup>
import { isChunkLoadError, recoverFromChunkLoadError } from '~/utils/chunkRecovery';

const props = defineProps({
  error: {
    type: Object,
    required: true,
  },
})

const statusCode = computed(() => props.error?.statusCode ?? props.error?.status ?? 500)
const isForbidden = computed(() => statusCode.value === 403)
const chunkFailure = computed(() => isChunkLoadError(props.error))
const recovering = ref(false)
const message = computed(() => chunkFailure.value
  ? 'A newer version of the supplier portal is available. The page will update and reload.'
  : props.error?.data?.message ?? props.error?.message ?? 'The request could not be completed.')

const goDashboard = () => clearError({ redirect: '/dashboard' })
const recoverChunk = async (force = false) => {
  recovering.value = true
  const started = await recoverFromChunkLoadError(props.error, { force })
  if (!started) recovering.value = false
}
const primaryAction = () => chunkFailure.value ? recoverChunk(true) : goDashboard()
const goBack = () => {
  clearError()
  if (window.history.length > 1) window.history.back()
  else navigateTo('/dashboard')
}

onMounted(() => {
  if (chunkFailure.value) recoverChunk()
})
</script>
