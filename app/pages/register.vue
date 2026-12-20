<template>
  <main class="bg-[#f5faf7] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
    <section class="mx-auto grid w-full max-w-6xl overflow-hidden border border-[#cfe1d9] bg-base-100 shadow-xl shadow-[#263b70]/8 lg:grid-cols-[0.72fr_1.28fr]">
      <aside class="relative hidden overflow-hidden bg-[#087443] px-6 py-8 text-white sm:px-9 lg:flex lg:flex-col lg:justify-between lg:px-10 lg:py-12">
        <div class="pointer-events-none absolute -right-14 -top-14 opacity-10" aria-hidden="true">
          <Icon name="lucide:landmark" class="h-56 w-56" />
        </div>

        <div class="relative">
          <div class="flex h-12 w-12 items-center justify-center border border-white/25 bg-white/10">
            <Icon name="lucide:building-2" class="h-6 w-6" />
          </div>
          <h1 class="mt-6 max-w-sm text-3xl font-bold leading-tight sm:text-4xl">
            Open your supplier workspace.
          </h1>
          <p class="mt-4 max-w-md text-sm leading-6 text-white/80 sm:text-base">
            Create your personal account first. After email verification, you can add your organisation and complete its procurement registration.
          </p>
        </div>

        <ol class="relative mt-9 space-y-5 lg:mt-14">
          <li class="grid grid-cols-[2rem_1fr] gap-3">
            <span class="flex h-8 w-8 items-center justify-center rounded-full bg-white font-bold text-[#087443]">1</span>
            <div>
              <p class="font-semibold">Create your account</p>
              <p class="mt-1 text-sm leading-5 text-white/70">Enter your personal and sign-in details.</p>
            </div>
          </li>
          <li class="grid grid-cols-[2rem_1fr] gap-3 text-white/75">
            <span class="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 text-sm font-semibold">2</span>
            <div>
              <p class="font-semibold text-white/90">Add your organisation</p>
              <p class="mt-1 text-sm leading-5">Provide the company details after activation.</p>
            </div>
          </li>
          <li class="grid grid-cols-[2rem_1fr] gap-3 text-white/75">
            <span class="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 text-sm font-semibold">3</span>
            <div>
              <p class="font-semibold text-white/90">Complete registration</p>
              <p class="mt-1 text-sm leading-5">Select categories, upload documents and submit.</p>
            </div>
          </li>
        </ol>

        <div class="relative mt-9 flex gap-3 border-t border-white/20 pt-6 text-sm leading-5 text-white/75 lg:mt-12">
          <Icon name="lucide:shield-check" class="mt-0.5 h-5 w-5 shrink-0 text-white" />
          <p>Your details are protected and used only to establish your procurement account.</p>
        </div>
      </aside>

      <div class="px-5 py-7 sm:px-9 sm:py-10 lg:px-12 lg:py-12">
        <div v-if="!successMessage" class="flex flex-col gap-3 border-b border-base-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p class="text-sm font-semibold text-[#087443]">Supplier account</p>
            <h2 class="mt-1 text-2xl font-bold tracking-tight text-base-content sm:text-3xl">Create your account</h2>
            <p class="mt-2 max-w-xl text-sm leading-6 text-base-content/60">Use an email address you can access now. We will send you an activation link.</p>
          </div>
          <NuxtLink to="/login" class="btn btn-ghost btn-sm shrink-0 self-start text-[#087443]">
            Sign in instead
          </NuxtLink>
        </div>

        <div v-if="successMessage" class="flex min-h-[34rem] flex-col items-center justify-center text-center">
          <div class="flex h-16 w-16 items-center justify-center rounded-full bg-success/12 text-success">
            <Icon name="lucide:mail-check" class="h-8 w-8" />
          </div>
          <h2 class="mt-6 text-3xl font-bold tracking-tight">Check your inbox</h2>
          <p class="mt-3 max-w-md text-sm leading-6 text-base-content/65">
            We sent an activation link to <strong class="text-base-content">{{ registeredEmail }}</strong>. Open it to continue setting up your supplier workspace.
          </p>
          <div class="mt-7 flex flex-col gap-3 sm:flex-row">
            <button class="btn btn-outline" :disabled="resending" @click="handleResend">
              <span v-if="resending" class="loading loading-spinner loading-sm" />
              {{ resending ? 'Sending link' : 'Resend activation link' }}
            </button>
            <NuxtLink to="/login" class="btn btn-primary">Go to sign in</NuxtLink>
          </div>
        </div>

        <form v-else class="mt-7 space-y-8" novalidate @submit.prevent="handleSubmit">
          <div v-if="serverError" role="alert" class="alert alert-error alert-soft">
            <Icon name="lucide:circle-alert" class="h-5 w-5" />
            <span>{{ serverError }}</span>
          </div>

          <section aria-labelledby="personal-details-heading">
            <div class="flex items-center gap-3">
              <span class="flex h-9 w-9 items-center justify-center bg-[#e3f2eb] text-[#087443]">
                <Icon name="lucide:user-round" class="h-5 w-5" />
              </span>
              <div>
                <h3 id="personal-details-heading" class="font-bold text-base-content">Your details</h3>
                <p class="text-xs text-base-content/55">Tell us who will manage this supplier account.</p>
              </div>
            </div>

            <div class="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
              <fieldset class="fieldset">
                <legend class="fieldset-legend">First name <span class="text-error">*</span></legend>
                <label :class="['input w-full gap-3', errors.name ? 'input-error' : '']">
                  <Icon name="lucide:user" class="h-4 w-4 text-base-content/35" />
                  <input v-model.trim="form.name" type="text" placeholder="Tariro" autocomplete="given-name" />
                </label>
                <p v-if="errors.name" class="mt-1 text-xs text-error">{{ errors.name }}</p>
              </fieldset>

              <fieldset class="fieldset">
                <legend class="fieldset-legend">Middle name <span class="font-normal text-base-content/45">Optional</span></legend>
                <label :class="['input w-full gap-3', errors.middlename ? 'input-error' : '']">
                  <Icon name="lucide:user" class="h-4 w-4 text-base-content/35" />
                  <input v-model.trim="form.middlename" type="text" placeholder="Kudzai" autocomplete="additional-name" />
                </label>
                <p v-if="errors.middlename" class="mt-1 text-xs text-error">{{ errors.middlename }}</p>
              </fieldset>

              <fieldset class="fieldset sm:col-span-2">
                <legend class="fieldset-legend">Last name <span class="text-error">*</span></legend>
                <label :class="['input w-full gap-3', errors.lastname ? 'input-error' : '']">
                  <Icon name="lucide:user" class="h-4 w-4 text-base-content/35" />
                  <input v-model.trim="form.lastname" type="text" placeholder="Moyo" autocomplete="family-name" />
                </label>
                <p v-if="errors.lastname" class="mt-1 text-xs text-error">{{ errors.lastname }}</p>
              </fieldset>

              <fieldset class="fieldset">
                <legend class="fieldset-legend">Email address <span class="text-error">*</span></legend>
                <label :class="['input w-full gap-3', errors.email ? 'input-error' : '']">
                  <Icon name="lucide:mail" class="h-4 w-4 text-base-content/35" />
                  <input v-model.trim="form.email" type="email" placeholder="name@company.co.zw" autocomplete="email" />
                </label>
                <p v-if="errors.email" class="mt-1 text-xs text-error">{{ errors.email }}</p>
              </fieldset>

              <fieldset class="fieldset">
                <legend class="fieldset-legend">Phone number <span class="font-normal text-base-content/45">Optional</span></legend>
                <label :class="['input w-full gap-3', errors.phone ? 'input-error' : '']">
                  <Icon name="lucide:phone" class="h-4 w-4 text-base-content/35" />
                  <input v-model.trim="form.phone" type="tel" placeholder="+263 77 123 4567" autocomplete="tel" />
                </label>
                <p v-if="errors.phone" class="mt-1 text-xs text-error">{{ errors.phone }}</p>
              </fieldset>

              <fieldset class="fieldset sm:col-span-2">
                <legend class="fieldset-legend">Gender <span class="text-error">*</span></legend>
                <select v-model="form.gender" :class="['select w-full', errors.gender ? 'select-error' : '']" autocomplete="sex">
                  <option value="" disabled>Select gender</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
                <p v-if="errors.gender" class="mt-1 text-xs text-error">{{ errors.gender }}</p>
              </fieldset>
            </div>
          </section>

          <section aria-labelledby="account-security-heading" class="border-t border-base-200 pt-7">
            <div class="flex items-center gap-3">
              <span class="flex h-9 w-9 items-center justify-center bg-[#eef0f8] text-[#263b70]">
                <Icon name="lucide:lock-keyhole" class="h-5 w-5" />
              </span>
              <div>
                <h3 id="account-security-heading" class="font-bold text-base-content">Secure your account</h3>
                <p class="text-xs text-base-content/55">Use at least eight characters and keep your password private.</p>
              </div>
            </div>

            <div class="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
              <fieldset class="fieldset">
                <legend class="fieldset-legend">Password <span class="text-error">*</span></legend>
                <label :class="['input w-full gap-3', errors.password ? 'input-error' : '']">
                  <Icon name="lucide:key-round" class="h-4 w-4 text-base-content/35" />
                  <input v-model="form.password" :type="showPasswords ? 'text' : 'password'" placeholder="At least 8 characters" autocomplete="new-password" />
                  <button type="button" class="btn btn-ghost btn-circle btn-xs" :aria-label="showPasswords ? 'Hide passwords' : 'Show passwords'" @click="showPasswords = !showPasswords">
                    <Icon :name="showPasswords ? 'lucide:eye-off' : 'lucide:eye'" class="h-4 w-4" />
                  </button>
                </label>
                <p v-if="errors.password" class="mt-1 text-xs text-error">{{ errors.password }}</p>
              </fieldset>

              <fieldset class="fieldset">
                <legend class="fieldset-legend">Confirm password <span class="text-error">*</span></legend>
                <label :class="['input w-full gap-3', errors.password_confirmation ? 'input-error' : '']">
                  <Icon name="lucide:key-round" class="h-4 w-4 text-base-content/35" />
                  <input v-model="form.password_confirmation" :type="showPasswords ? 'text' : 'password'" placeholder="Repeat your password" autocomplete="new-password" />
                </label>
                <p v-if="errors.password_confirmation" class="mt-1 text-xs text-error">{{ errors.password_confirmation }}</p>
              </fieldset>
            </div>
          </section>

          <section class="border-t border-base-200 pt-7" aria-labelledby="human-verification-heading">
            <h3 id="human-verification-heading" class="font-bold text-base-content">Human verification</h3>
            <p class="mt-1 text-xs text-base-content/55">This check helps us prevent automated account creation.</p>
            <div class="mt-4 max-w-md">
              <TurnstileWidget
                v-if="turnstileSiteKey"
                action="registration"
                :site-key="turnstileSiteKey"
                :reset-key="turnstileResetKey"
                @verified="handleTurnstileVerified"
                @expired="handleTurnstileExpired"
                @error="handleTurnstileError"
              />
              <p v-if="turnstileError" class="mt-1 text-xs text-error" role="alert" aria-live="polite">{{ turnstileError }}</p>
            </div>
          </section>

          <div class="flex flex-col-reverse gap-3 border-t border-base-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p class="max-w-sm text-xs leading-5 text-base-content/50">By creating an account, you confirm that the information supplied is accurate.</p>
            <button type="submit" class="btn btn-primary min-w-44" :disabled="submitting || !turnstileToken">
              <span v-if="submitting" class="loading loading-spinner loading-sm" />
              {{ submitting ? 'Creating account' : 'Create account' }}
            </button>
          </div>
        </form>
      </div>
    </section>
    <Loader :loading="submitting" />
  </main>
</template>

<script setup>
import TurnstileWidget from '~/components/TurnstileWidget.client.vue'

definePageMeta({
  layout: 'auth',
  sanctum: { guestOnly: true },
})

useHead({ title: 'Create supplier account' })

const config = useRuntimeConfig()
const { register, resendActivation } = useAuthHelper()
const toast = useToast()

const submitting = ref(false)
const resending = ref(false)
const successMessage = ref('')
const serverError = ref('')
const registeredEmail = ref('')
const showPasswords = ref(false)
const turnstileSiteKey = config.public.turnstileSiteKey
const turnstileToken = ref('')
const turnstileError = ref(turnstileSiteKey ? '' : 'Human verification is not configured.')
const turnstileResetKey = ref(0)

const form = reactive({
  name: '',
  middlename: '',
  lastname: '',
  email: '',
  phone: '',
  gender: '',
  password: '',
  password_confirmation: '',
})

const errors = reactive({
  name: '',
  middlename: '',
  lastname: '',
  email: '',
  phone: '',
  gender: '',
  password: '',
  password_confirmation: '',
})

const clearErrors = () => Object.keys(errors).forEach((key) => (errors[key] = ''))

const handleTurnstileVerified = (token) => {
  turnstileToken.value = token
  turnstileError.value = ''
}

const handleTurnstileExpired = () => {
  turnstileToken.value = ''
  turnstileError.value = 'Human verification expired. Please verify again.'
}

const handleTurnstileError = () => {
  turnstileToken.value = ''
  turnstileError.value = 'Human verification could not load. Please refresh and try again.'
}

const resetTurnstile = () => {
  turnstileToken.value = ''
  turnstileResetKey.value += 1
}

const handleSubmit = async () => {
  clearErrors()
  serverError.value = ''

  if (!turnstileToken.value) {
    turnstileError.value = 'Complete the human verification before creating your account.'
    return
  }

  submitting.value = true

  try {
    const valid = await RegisterSchema.validate(form, { abortEarly: false })
    const { ok, data, error } = await register({
      ...valid,
      turnstile_token: turnstileToken.value,
    })

    resetTurnstile()

    if (ok) {
      registeredEmail.value = form.email
      successMessage.value = data?.message || 'Registration successful. Please check your email to activate your account.'
    } else {
      serverError.value = error || 'Registration failed. Please try again.'
    }
  } catch (error) {
    if (error?.inner?.length) {
      error.inner.forEach((entry) => {
        if (entry.path && Object.prototype.hasOwnProperty.call(errors, entry.path)) {
          errors[entry.path] = entry.message
        }
      })
    } else if (error?.path && Object.prototype.hasOwnProperty.call(errors, error.path)) {
      errors[error.path] = error.message
    } else {
      serverError.value = error.message || 'An unexpected error occurred.'
    }
  } finally {
    submitting.value = false
  }
}

const handleResend = async () => {
  resending.value = true
  const { ok } = await resendActivation(registeredEmail.value)
  resending.value = false

  if (ok) {
    toast.success({ title: 'Activation link sent', message: 'A new activation link has been sent.', position: 'topRight', layout: 2 })
  } else {
    toast.error({ title: 'Link not sent', message: 'The activation link could not be resent.', position: 'topRight', layout: 2 })
  }
}
</script>
