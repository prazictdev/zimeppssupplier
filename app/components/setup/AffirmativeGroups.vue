<template>
  <section class="space-y-4" aria-labelledby="affirmative-groups-heading">
    <header class="rounded-box border border-base-300 bg-base-100 p-5">
      <h2 id="affirmative-groups-heading" class="text-xl font-bold">Affirmative groups</h2>
      <p class="mt-1 text-sm text-base-content/70">Select every group your organisation qualifies for, or choose none. Ownership is checked against the shareholders saved in step 2.</p>
    </header>

    <p v-if="loading" class="text-sm text-base-content/70">Loading affirmative groups…</p>
    <div v-else-if="loadError" class="alert alert-error" role="alert">
      <span>{{ loadError }}</span>
      <button class="btn btn-sm" type="button" @click="load">Retry</button>
    </div>
    <p v-else-if="declared" class="alert alert-success" role="status">Your affirmative group declaration has been saved.</p>
    <template v-else>
      <fieldset class="space-y-3" :disabled="saving">
        <legend class="sr-only">Choose affirmative groups</legend>
        <article v-for="group in groups" :key="group.uuid" class="rounded-box border border-base-300 bg-base-100 p-4">
          <label class="flex items-start gap-3">
            <input
              :checked="selected.includes(group.uuid)"
              :disabled="group.eligibility?.eligible === false"
              type="checkbox"
              class="checkbox checkbox-primary mt-0.5"
              @change="selectGroup(group, $event.target.checked)"
            />
            <span>
              <span class="flex flex-wrap items-center gap-2 font-semibold">
                {{ group.name }}
                <span v-if="autoSelected.includes(group.uuid)" class="badge badge-success badge-sm">Automatically selected</span>
              </span>
              <span v-if="group.description" class="mt-1 block text-sm text-base-content/70">{{ group.description }}</span>
            </span>
          </label>
          <ul class="mt-3 space-y-2 pl-9 text-sm">
            <li v-for="(rule, index) in group.requirements" :key="index">
              <template v-if="rule.type === 'ownership'">
                <span class="font-medium">{{ rule.label }}</span>
                <span class="text-base-content/70"> · At least {{ rule.minimum_percentage }}% ownership by {{ rule.gender ? `${rule.gender} ` : '' }}shareholders{{ rule.age_under ? ` aged under ${rule.age_under}` : '' }}</span>
              </template>
              <label v-else-if="selected.includes(group.uuid)" class="fieldset">
                <span class="fieldset-legend">{{ rule.label }}</span>
                <input type="file" class="file-input w-full" accept=".pdf,.png,.jpg,.jpeg" @change="setEvidence(group.uuid, index, $event.target.files[0])" />
                <span class="text-xs text-base-content/70">PDF, PNG or JPEG, up to 10 MB</span>
              </label>
              <span v-else>{{ rule.label }} <span class="text-base-content/70">· Document required</span></span>
            </li>
          </ul>
          <div v-if="group.eligibility?.eligible === false" role="alert" class="alert alert-warning alert-soft mt-3 text-sm">
            <Icon name="lucide:circle-alert" class="h-4 w-4 shrink-0" />
            <span>{{ group.eligibility.message }}</span>
          </div>
        </article>
        <p v-if="!groups.length" class="text-sm text-base-content/70">There are no active affirmative groups.</p>
        <label class="flex items-center gap-3 rounded-box border border-base-300 bg-base-100 p-4">
          <input :checked="none" type="checkbox" class="checkbox checkbox-primary" @change="selectNone($event.target.checked)" />
          <span class="font-medium">None of these groups apply</span>
        </label>
      </fieldset>
      <div v-if="errors.length" class="alert alert-error" role="alert">
        <ul class="list-disc space-y-1 pl-5">
          <li v-for="message in errors" :key="message">{{ message }}</li>
        </ul>
      </div>
    </template>
  </section>
</template>

<script setup>
const client = useSanctumClient();
const endpoint = '/api/supplier/v1/organisation/affirmative-groups';
const groups = ref([]);
const selected = ref([]);
const none = ref(false);
const declared = ref(false);
const loading = ref(true);
const loadError = ref('');
const saving = ref(false);
const errors = ref([]);
const evidence = reactive({});
const autoSelected = ref([]);
const canSubmit = computed(() => !loading.value && !loadError.value && (declared.value || none.value || selected.value.length > 0));

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    const { data } = await client(endpoint);
    groups.value = data.groups;
    declared.value = data.declared;
    if (!declared.value) {
      autoSelected.value = groups.value
        .filter(group => (
          group.eligibility?.eligible === true
          && group.requirements.some(requirement => requirement.type === 'ownership')
        ))
        .map(group => group.uuid);
      selected.value = [...autoSelected.value];
      none.value = !groups.value.length;
    }
  } catch (error) {
    loadError.value = error?.data?.message || 'Could not load affirmative groups.';
  } finally {
    loading.value = false;
  }
}

function selectGroup(group, checked) {
  errors.value = [];
  if (checked && group.eligibility?.eligible === false) {
    errors.value = [group.eligibility.message || `${group.name}: your saved shareholders do not meet the ownership requirement.`];
    return;
  }

  if (checked) {
    none.value = false;
    selected.value = [...selected.value, group.uuid];
  } else {
    selected.value = selected.value.filter(id => id !== group.uuid);
    autoSelected.value = autoSelected.value.filter(id => id !== group.uuid);
    delete evidence[group.uuid];
  }
}

function selectNone(checked) {
  none.value = checked;
  errors.value = [];
  if (checked) {
    selected.value = [];
    autoSelected.value = [];
    for (const uuid of Object.keys(evidence)) delete evidence[uuid];
  }
}

function setEvidence(uuid, index, file) {
  evidence[uuid] ??= {};
  evidence[uuid][index] = file;
}

async function save() {
  if (declared.value) return true;
  if (!canSubmit.value || saving.value) return false;

  const body = new FormData();
  body.append('no_groups', none.value ? '1' : '0');
  errors.value = [];
  for (const group of groups.value.filter(group => selected.value.includes(group.uuid))) {
    body.append('group_ids[]', group.uuid);
    body.append(`group_versions[${group.uuid}]`, group.version);
    for (const [index, rule] of group.requirements.entries()) {
      if (rule.type !== 'document') continue;
      const file = evidence[group.uuid]?.[index];
      if (!file || file.size > 10 * 1024 * 1024) {
        errors.value.push(`${group.name}: upload ${rule.label} (maximum 10 MB).`);
        continue;
      }
      body.append(`evidence[${group.uuid}][${index}]`, file);
    }
  }
  if (errors.value.length) return false;

  saving.value = true;
  try {
    await client(endpoint, { method: 'POST', body });
    declared.value = true;
    return true;
  } catch (error) {
    errors.value = Object.values(error?.data?.errors ?? {}).flat();
    if (!errors.value.length) errors.value.push(error?.data?.message || 'Could not save your declaration.');
    return false;
  } finally {
    saving.value = false;
  }
}

onMounted(load);
defineExpose({ canSubmit, save });
</script>
