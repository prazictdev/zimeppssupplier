<template>
  <section
    v-if="!isRegistrationOpen"
    class="border-b border-emerald-950/25 bg-[#102557] text-white"
    aria-labelledby="registration-launch-title"
  >
    <div class="app-shell flex flex-col gap-4 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <div class="flex min-w-0 items-start gap-3">
        <span class="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-300/25">
          <Icon name="lucide:calendar-clock" class="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="registration-launch-title" class="text-sm font-black leading-5 sm:text-base">
            Supplier registration opens 21 December 2026
          </h2>
          <p class="mt-0.5 text-xs leading-5 text-blue-100/80 sm:text-sm">
            Login and account registration will become available when the countdown ends.
          </p>
        </div>
      </div>

      <div class="grid grid-cols-4 gap-1.5 sm:gap-2" role="timer" aria-live="off" :aria-label="countdownLabel">
        <div v-for="unit in countdownUnits" :key="unit.label" class="min-w-14 rounded-lg bg-white/10 px-2 py-1.5 text-center ring-1 ring-inset ring-white/10 sm:min-w-16">
          <span class="block tabular-nums text-lg font-black leading-5 text-white sm:text-xl">{{ unit.value }}</span>
          <span class="block text-[10px] font-medium text-blue-100/70">{{ unit.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const { countdown, isRegistrationOpen, refreshLaunchTime } = useRegistrationLaunch()
let countdownTimer

const countdownUnits = computed(() => [
  { label: 'Days', value: String(countdown.value.days).padStart(2, '0') },
  { label: 'Hours', value: String(countdown.value.hours).padStart(2, '0') },
  { label: 'Minutes', value: String(countdown.value.minutes).padStart(2, '0') },
  { label: 'Seconds', value: String(countdown.value.seconds).padStart(2, '0') },
])

const countdownLabel = computed(() => {
  const value = countdown.value

  return `${value.days} days, ${value.hours} hours, ${value.minutes} minutes and ${value.seconds} seconds until supplier registration opens`
})

onMounted(() => {
  refreshLaunchTime()
  countdownTimer = window.setInterval(refreshLaunchTime, 1000)
})

onBeforeUnmount(() => {
  window.clearInterval(countdownTimer)
})
</script>
