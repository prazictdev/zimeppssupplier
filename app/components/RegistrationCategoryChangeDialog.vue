<template>
  <dialog ref="dialog" class="modal" @cancel.prevent="close">
    <div class="modal-box max-w-xl">
      <div class="flex items-start justify-between gap-4">
        <div><h2 class="text-xl font-bold">Change supplier category</h2><p class="mt-1 text-sm text-base-content/55">This change is permanent and can only be made once.</p></div>
        <button type="button" class="btn btn-circle btn-ghost btn-sm" @click="close"><Icon name="lucide:x" /></button>
      </div>

      <div class="mt-5 rounded-xl border border-warning/25 bg-warning/8 p-4 text-sm">
        <p><span class="text-base-content/55">Current category:</span> <strong>{{ registration?.suppliercategory?.name }}</strong></p>
        <p v-if="registration?.approval_status === 'APPROVED'" class="mt-1 text-base-content/65">Available until {{ formatDeadline(registration.category_change_deadline) }}, provided the certificate remains undownloaded.</p>
        <p v-else class="mt-1 text-base-content/65">Available after payment and until the application is approved.</p>
      </div>

      <form class="mt-5 space-y-4" @submit.prevent="submit">
        <label class="fieldset"><span class="fieldset-legend">Replacement category</span><select v-model="supplierCategoryId" class="select w-full" required><option :value="null" disabled>Select a different category</option><option v-for="category in replacementCategories" :key="category.id" :value="category.id">{{ category.code ? `${category.code} · ` : '' }}{{ category.name }}</option></select></label>
        <label v-if="supplierTypes.length" class="fieldset"><span class="fieldset-legend">Supplier type</span><select v-model="supplierTypeId" class="select w-full" required><option :value="null" disabled>Select supplier type</option><option v-for="type in supplierTypes" :key="type.id" :value="type.id">{{ type.name }}</option></select></label>
        <div v-if="error" role="alert" class="alert alert-error alert-soft text-sm"><Icon name="lucide:circle-alert" class="size-4" />{{ error }}</div>
        <div class="modal-action"><button type="button" class="btn" @click="close">Cancel</button><button type="submit" class="btn btn-warning" :disabled="saving || !supplierCategoryId || (supplierTypes.length && !supplierTypeId)"><span v-if="saving" class="loading loading-spinner loading-xs" />Change category</button></div>
      </form>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  </dialog>
</template>

<script setup>
const emit = defineEmits(['changed'])
const store = useRegistrationStore()
const client = useSupplierClient()
const dialog = ref(null)
const registration = ref(null)
const categories = ref([])
const supplierTypes = ref([])
const supplierCategoryId = ref(null)
const supplierTypeId = ref(null)
const saving = ref(false)
const error = ref('')
const replacementCategories = computed(() => categories.value.filter(category => category.id !== registration.value?.suppliercategory_id))

watch(supplierCategoryId, async (categoryId) => {
  supplierTypeId.value = null
  supplierTypes.value = []
  if (!categoryId) return
  try {
    const response = await client(`/api/supplier/v1/supplier-categories/${categoryId}/types`, { method: 'GET' })
    supplierTypes.value = response?.data ?? []
  } catch { error.value = 'Supplier types could not be loaded.' }
})

async function open(item) {
  registration.value = item
  supplierCategoryId.value = null
  supplierTypeId.value = null
  supplierTypes.value = []
  error.value = ''
  try {
    const response = await client('/api/supplier/v1/available-categories', { method: 'GET' })
    categories.value = response?.data ?? []
    dialog.value?.showModal()
  } catch { error.value = 'Categories could not be loaded.'; dialog.value?.showModal() }
}
function close() { dialog.value?.close() }
async function submit() {
  saving.value = true
  error.value = ''
  const result = await store.changeCategory(registration.value.id, {
    suppliercategory_id: supplierCategoryId.value,
    suppliertype_id: supplierTypeId.value,
  })
  saving.value = false
  if (!result.ok) { error.value = result.error; return }
  close()
  emit('changed', result.data)
}
function formatDeadline(value) {
  return value ? new Date(value).toLocaleString('en-ZW', { dateStyle: 'medium', timeStyle: 'short' }) : 'the end of the change window'
}
defineExpose({ open })
</script>
