export default defineNuxtRouteMiddleware((to) => {
  const gatedRoutes = ['/login', '/register']

  if (!gatedRoutes.includes(to.path)) return

  const { isRegistrationOpen, refreshLaunchTime } = useRegistrationLaunch()
  refreshLaunchTime()

  if (!isRegistrationOpen.value) {
    return navigateTo({ path: '/', query: { registration: 'opening-soon' } })
  }
})
