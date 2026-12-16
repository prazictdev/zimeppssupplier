export function useCategoryChangeCounter() {
  const clock = ref(Date.now())
  let timer

  onMounted(() => {
    timer = window.setInterval(() => {
      clock.value = Date.now()
    }, 60_000)
  })

  onUnmounted(() => {
    if (timer) window.clearInterval(timer)
  })

  const remainingMilliseconds = (registration) => {
    if (!registration?.category_change_deadline) return null
    const deadline = new Date(registration.category_change_deadline).getTime()
    return Number.isFinite(deadline) ? deadline - clock.value : 0
  }

  const canChangeCategory = (registration) => {
    if (!registration?.can_change_category || Number(registration?.certificate_download_count ?? 0) > 0) return false
    const remaining = remainingMilliseconds(registration)
    return remaining === null || remaining > 0
  }

  const categoryChangeCounter = (registration) => {
    const remaining = remainingMilliseconds(registration)
    if (remaining === null) return '1 left'
    if (remaining <= 0) return 'Expired'

    const totalMinutes = Math.ceil(remaining / 60_000)
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  return { canChangeCategory, categoryChangeCounter }
}
