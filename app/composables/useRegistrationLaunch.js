export function useRegistrationLaunch() {
  const config = useRuntimeConfig()
  const opensAt = computed(() => {
    const configuredDate = Date.parse(config.public.registrationOpensAt)

    return Number.isNaN(configuredDate)
      ? Date.parse('2026-12-21T00:00:00+02:00')
      : configuredDate
  })
  const now = useState('registration-launch-now', () => Date.now())
  const isRegistrationOpen = computed(() => now.value >= opensAt.value)
  const remainingMilliseconds = computed(() => Math.max(0, opensAt.value - now.value))

  const countdown = computed(() => {
    const totalSeconds = Math.floor(remainingMilliseconds.value / 1000)

    return {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    }
  })

  const refreshLaunchTime = () => {
    now.value = Date.now()
  }

  return {
    countdown,
    isRegistrationOpen,
    opensAt,
    refreshLaunchTime,
  }
}
