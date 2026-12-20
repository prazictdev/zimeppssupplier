<template>
  <div class="h-full overflow-hidden bg-base-200/60">
    <div class="mx-auto flex h-full max-w-[1600px] gap-4 p-3 sm:p-4 lg:gap-6 lg:p-6">
      <!-- Floating sidebar -->
      <SetupWizardSidebar :steps="steps" :current-step="step" @go-to-step="step = $event" />

      <!-- Main content -->
      <div class="flex min-w-0 flex-1 flex-col gap-3 overflow-hidden lg:gap-4">

      <!-- Mobile step bar -->
      <div class="card card-border card-sm shrink-0 bg-base-100 shadow-sm lg:hidden">
        <div class="card-body flex-row items-center gap-3 px-4 py-3">
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
            <Icon :name="steps[step - 1].icon" class="h-4 w-4" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-bold text-base-content">{{ steps[step - 1].label }}</div>
            <div class="text-xs text-base-content/50">Step {{ step }} of {{ steps.length }}</div>
          </div>
          <span class="text-xs font-semibold text-success">{{ Math.round((step / steps.length) * 100) }}%</span>
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto rounded-2xl">
        <div :class="step === 2 ? 'w-full pb-2' : 'mx-auto max-w-5xl px-1 pb-2 sm:px-2 lg:px-4'">

          <!-- Server error -->
          <div v-if="serverError" role="alert" class="alert alert-error alert-soft mb-6">
            <Icon name="lucide:alert-circle" />
            <span>{{ serverError }}</span>
          </div>

          <SetupStepOne
            v-if="step === 1"
            ref="step1Ref"
            :form="form"
            :errors="errors"
            :provinces="provinces"
            :industries="industries"
            :customer-types="customerTypes"
          />

          <SetupStepTwo
            v-else-if="step === 2"
            ref="step2Ref"
            :company-id="savedCompanyId"
          />

          <SetupStepThree
            v-else-if="step === 3"
            ref="step3Ref"
            :company-id="savedCompanyId"
            :customertype-id="form.customertype_id"
            @completion-change="stepThreeComplete = $event"
          />

          <SetupStepFour
            v-else-if="step === 4"
            ref="step4Ref"
            :company-id="savedCompanyId"
          />

          <SetupAffirmativeGroups v-else-if="step === 5" ref="affirmativeGroupsRef" />

          <SetupStepComingSoon
            v-else
            :icon="steps[step - 1].icon"
            :label="steps[step - 1].label"
          />

        </div>
      </div>

      <!-- Validation errors modal -->
      <dialog id="setup_validation_modal" class="modal">
        <div class="modal-box max-w-sm">
          <div class="flex items-center gap-3 mb-4">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-error/10 text-error">
              <Icon name="lucide:alert-triangle" class="w-5 h-5" />
            </span>
            <div>
              <h3 class="font-bold text-base">Please correct the following</h3>
              <p class="text-xs text-base-content/50">Fix these errors before continuing.</p>
            </div>
          </div>
          <ul class="space-y-2 mb-6">
            <li v-for="(msg, idx) in validationErrors" :key="idx" class="flex items-start gap-2 text-sm text-base-content">
              <Icon name="lucide:circle-x" class="w-4 h-4 text-error shrink-0 mt-0.5" />
              {{ msg }}
            </li>
          </ul>
          <div class="modal-action mt-0">
            <button type="button" class="btn btn-primary w-full" onclick="document.getElementById('setup_validation_modal').close()">Got it</button>
          </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button>close</button></form>
      </dialog>

      <!-- Footer nav -->
      <div class="card card-border card-sm shrink-0 bg-base-100 shadow-lg shadow-base-content/5">
        <div class="card-body flex-row items-center justify-between gap-4 px-4 py-3 sm:px-5">
        <button v-if="step > 1" type="button" class="btn btn-ghost gap-2" @click="step--">
          <Icon name="lucide:arrow-left" class="w-4 h-4" />
          Back
        </button>
        <div v-else />

        <div class="flex items-center gap-3">
          <!-- Progress dots (mobile) -->
          <div class="lg:hidden flex gap-1">
            <span
              v-for="(_, idx) in steps"
              :key="idx"
              :class="['w-2 h-2 rounded-full', step === idx + 1 ? 'bg-green-500' : step > idx + 1 ? 'bg-green-300' : 'bg-base-300']"
            />
          </div>

          <p v-if="step === 4 && !step4Ref?.isStepComplete" class="text-sm text-base-content/50">
            Add at least one bank account to continue.
          </p>
          <p v-if="step === 2 && !step2Ref?.isStepComplete" class="text-xs text-base-content/60 sm:text-sm">
            Add at least one shareholder and allocate their shares to continue.
          </p>
          <p v-if="step === 3 && !stepThreeComplete" class="text-xs text-base-content/60 sm:text-sm">
            Upload all required documents to continue.
          </p>
          <button
            v-if="showNextButton"
            type="button"
            class="btn btn-success gap-2"
            :disabled="submitting || (step === 2 && !step2Ref?.isStepComplete) || (step === 4 && !step4Ref?.isStepComplete)"
            @click="nextStep"
          >
            <span v-if="submitting && step === 1" class="loading loading-spinner loading-xs"></span>
            <template v-else>
              Next
              <Icon name="lucide:arrow-right" class="w-4 h-4" />
            </template>
          </button>

          <template v-else-if="step === steps.length">
            <button
              type="button"
              class="btn btn-success gap-2"
              :disabled="submitting || !affirmativeGroupsRef?.canSubmit"
              @click="handleSubmit"
            >
              <span v-if="submitting">Saving...</span>
              <span v-else>Complete Setup</span>
              <Icon v-if="!submitting" name="lucide:check" class="w-4 h-4" />
            </button>
          </template>
        </div>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  layout: 'minimal',
  sanctum: { authenticated: true },
});

useHead({ title: 'Set Up Organisation' });

const { refreshIdentity, user } = useSanctumAuth();
const route = useRoute();
const { setupOrganisation, getCustomerTypesForSetup } = useOrganisationHelper();
const { getProvinces } = useProvinceHelper();
const { getCompanyIndustries } = useCompanyIndustryHelper();
const toast = useToast();

const steps = [
  { label: 'Organisation Details', sub: 'Name, contact & classification', icon: 'lucide:building-2' },
  { label: 'Directors & Shareholders', sub: 'Key people in your organisation', icon: 'lucide:users' },
  { label: 'Document Uploads', sub: 'Registration & compliance documents', icon: 'lucide:file-text' },
  { label: 'Banking Details', sub: 'Bank account information', icon: 'lucide:landmark' },
  { label: 'Affirmative Groups', sub: 'Group eligibility and supporting documents', icon: 'lucide:badge-check' },
];

const DRAFT_KEY = 'egp_setup_step1_draft';

const step = ref(1);
const submitting = ref(false);
const serverError = ref('');
const validationErrors = ref([]);
const savedCompanyId = ref(null);
const stepThreeComplete = ref(false);

// Shared data for StepOne
const customerTypes = ref([]);
const provinces = ref([]);
const industries = ref([]);

const _company = user.value?.data?.company;
const form = reactive({
  name: _company?.name ?? '',
  company_number: _company?.company_number ?? '',
  email: _company?.email ?? '',
  phone: _company?.phone ?? '',
  website: _company?.website ?? '',
  country: _company?.country ?? 'Zimbabwe',
  locality: _company?.locality ?? 'local',
  province_id: _company?.province_id ?? null,
  district_id: _company?.district_id ?? null,
  city: _company?.city ?? '',
  address: _company?.address ?? '',
  companyindustry_id: _company?.companyindustry_id ?? null,
  customertype_id: _company?.customertype_id ?? null,
  suppliergroup_id: _company?.suppliergroup_id ?? null,
});

watch(form, (val) => {
  if (savedCompanyId.value) return; // backend is source of truth once company exists
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...val })); } catch { /* storage unavailable */ }
}, { deep: true });

const errors = reactive({
  name: '',
  company_number: '',
  email: '',
  website: '',
  companyindustry_id: '',
  customertype_id: '',
  suppliergroup_id: '',
});

// Component refs
const step1Ref = ref(null);
const step2Ref = ref(null);
const step3Ref = ref(null);
const step4Ref = ref(null);
const affirmativeGroupsRef = ref(null);

const showNextButton = computed(() => (
  step.value < steps.length
  && (step.value !== 3 || stepThreeComplete.value)
));


const clearErrors = () => Object.keys(errors).forEach((k) => (errors[k] = ''));

const validateStep = () => {
  clearErrors();
  validationErrors.value = [];

  if (step.value === 1) {
    if (!form.name.trim()) { errors.name = 'Organisation name is required'; validationErrors.value.push(errors.name); }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { errors.email = 'Enter a valid email'; validationErrors.value.push(errors.email); }
    if (form.website && !/^https?:\/\/.+/.test(form.website)) { errors.website = 'Enter a valid URL (must start with http:// or https://)'; validationErrors.value.push(errors.website); }
    if (!form.companyindustry_id) { errors.companyindustry_id = 'Please select an industry'; validationErrors.value.push(errors.companyindustry_id); }
    if (!form.customertype_id) { errors.customertype_id = 'Please select a customer type'; validationErrors.value.push(errors.customertype_id); }
    if (!form.suppliergroup_id) { errors.suppliergroup_id = 'Please select a supplier group'; validationErrors.value.push(errors.suppliergroup_id); }
  }

  if (step.value === 3 && step3Ref.value) {
    const missing = step3Ref.value.missingDocs ?? [];
    missing.forEach((d) => {
      validationErrors.value.push(`"${d.document?.name}" is required and has not been uploaded.`);
    });
  }

  if (step.value === 2 && !step2Ref.value?.isStepComplete) {
    validationErrors.value.push('Add at least one shareholder and allocate their shares before continuing.');
  }

  return validationErrors.value.length === 0;
};

const nextStep = async () => {
  if (step.value === 4 && !step4Ref.value?.isStepComplete) return;
  if (!validateStep()) {
    document.getElementById('setup_validation_modal').showModal();
    return;
  }

  if (step.value === 1) {
    submitting.value = true;
    serverError.value = '';

    const payload = { ...form };
    if (!payload.company_number) delete payload.company_number;
    if (!payload.email) delete payload.email;
    if (!payload.phone) delete payload.phone;
    if (!payload.website) delete payload.website;

    const { ok, data, error, errors: fieldErrors } = await setupOrganisation(payload);
    submitting.value = false;

    if (!ok) {
      errors.company_number = fieldErrors?.company_number?.[0] ?? '';
      errors.companyindustry_id = fieldErrors?.companyindustry_id?.[0] ?? '';
      serverError.value = error || 'Failed to save organisation. Please try again.';
      return;
    }

    savedCompanyId.value = data?.data?.id ?? null;
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
  }

  step.value++;

};

watch(step, (currentStep) => {
  if (currentStep !== 3) stepThreeComplete.value = false;
  if (currentStep === 2) step2Ref.value?.load();
  if (currentStep === 3) step3Ref.value?.load();
  if (currentStep === 4) step4Ref.value?.load();
}, { flush: 'post' });

const handleSubmit = async () => {
  if (submitting.value) return;
  submitting.value = true;
  serverError.value = '';
  try {
    if (!await affirmativeGroupsRef.value?.save()) return;
    await refreshIdentity();
  } catch {
    serverError.value = 'Could not refresh your setup status. Please try again.';
    return;
  } finally {
    submitting.value = false;
  }
  if (user.value?.data?.is_bidder && !user.value?.data?.profile_complete) {
    step.value = user.value.data.setup_step || 1;
    return;
  }
  toast.success({ title: 'Setup complete', message: 'Your organisation profile has been saved.', position: 'topRight', layout: 2 });
  navigateTo('/dashboard');
};

onMounted(async () => {
 
  const [ctRes, pvRes, indRes] = await Promise.all([
    getCustomerTypesForSetup(),
    getProvinces(),
    getCompanyIndustries(),
  ]);
  customerTypes.value = ctRes.data?.data ?? [];
  provinces.value = pvRes.data?.data ?? [];
  industries.value = indRes.data?.data ?? [];

  // If the user already has a company (returning to complete setup), pre-populate
  const companyId = user.value?.data?.company_id;
  if (!companyId) {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
      if (draft) Object.assign(form, draft);
    } catch { /* corrupted storage — ignore */ }
  }
  if (companyId) {
    savedCompanyId.value = companyId;

    const c = user.value?.data?.company;
    if (c) {
      Object.assign(form, {
        name: c.name ?? '',
        company_number: c.company_number ?? '',
        email: c.email ?? '',
        phone: c.phone ?? '',
        website: c.website ?? '',
        country: c.country ?? 'Zimbabwe',
        locality: c.locality ?? 'local',
        province_id: c.province_id ?? null,
        district_id: c.district_id ?? null,
        city: c.city ?? '',
        address: c.address ?? '',
        companyindustry_id: c.companyindustry_id ?? null,
        customertype_id: c.customertype_id ?? null,
        suppliergroup_id: c.suppliergroup_id ?? null,
      });
    }

    const targetStep = parseInt(route.query.step) || user.value?.data?.setup_step || null;
    if (targetStep >= steps.length + 1) {
      navigateTo('/dashboard');
      return;
    }
    if (targetStep && targetStep > 1) {
      step.value = targetStep;
    }
  }
});
</script>
