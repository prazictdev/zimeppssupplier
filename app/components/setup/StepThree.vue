<template>
  <div class="rounded-2xl border border-base-200 bg-base-100 shadow-sm overflow-hidden">
    <div class="flex items-center gap-3 border-b border-base-200 bg-base-50 px-6 py-4">
      <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
        <Icon name="lucide:file-text" class="w-5 h-5" />
      </span>
      <div>
        <h2 class="text-sm font-bold text-base-content">Document Uploads</h2>
        <p class="text-xs text-base-content/50">Upload the required registration and compliance documents for your organisation.</p>
      </div>
    </div>

    <div class="p-6">
      <div v-if="docsLoading" class="flex justify-center py-16">
        <span class="loading loading-spinner loading-md text-primary"></span>
      </div>

      <div v-else-if="loadError" role="alert" class="alert alert-error alert-soft">
        <Icon name="lucide:circle-alert" class="h-5 w-5 shrink-0" />
        <span>{{ loadError }}</span>
        <button type="button" class="btn btn-sm" @click="load">Retry</button>
      </div>

      <div v-else-if="!requiredDocs.length" class="text-center py-12">
        <Icon name="lucide:check-circle" class="w-12 h-12 text-success mx-auto mb-3" />
        <p class="text-base-content/60 text-sm">No documents are required for your customer type.</p>
      </div>

      <div v-else class="space-y-4">

        <!-- Requirement group selector -->
        <div v-if="requirementGroups.length" class="flex flex-col gap-1">
          <label class="text-sm font-semibold text-base-content" for="doc-group-select">Select your document group</label>
          <select
            id="doc-group-select"
            v-model="selectedGroupId"
            class="select select-bordered w-full max-w-sm"
          >
            <option :value="null">— All documents —</option>
            <option
              v-for="group in requirementGroups"
              :key="group.id"
              :value="group.id"
              :disabled="!group.document_count"
            >
              {{ group.name }}{{ group.document_count ? '' : ' — no documents configured' }}
            </option>
          </select>
        </div>

        <!-- Upload progress summary -->
        <div :class="['alert text-sm', allDocumentsUploaded ? 'alert-success' : 'alert-warning']">
          <Icon :name="allDocumentsUploaded ? 'lucide:check-circle' : 'lucide:alert-circle'" class="w-4 h-4 shrink-0" />
          <span v-if="allDocumentsUploaded">All required documents uploaded — you can proceed.</span>
          <span v-else>{{ missingDocs.length }} of {{ activeDocs.length }} document(s) still required before you can proceed.</span>
        </div>
        <div
          v-for="doc in activeDocs"
          :key="doc.id"
          class="rounded-xl border border-base-200 overflow-hidden"
        >
          <!-- Doc header -->
          <div class="flex items-center justify-between gap-3 px-4 py-3 bg-base-50 border-b border-base-200">
            <div class="flex items-center gap-2 min-w-0">
              <Icon name="lucide:file" class="w-4 h-4 shrink-0 text-base-content/40" />
              <span class="text-sm font-semibold truncate">{{ doc.document?.name }}</span>
              <span class="badge badge-xs badge-ghost shrink-0">{{ doc.locality }}</span>
            </div>
            <span v-if="uploadedMap[doc.document_id]" class="badge badge-sm badge-success shrink-0">
              <Icon name="lucide:check" class="w-3 h-3 mr-0.5" /> Uploaded
            </span>
            <span v-else class="badge badge-sm badge-ghost shrink-0">Required</span>
          </div>

          <!-- Uploaded file row -->
          <div v-if="uploadedMap[doc.document_id]" class="flex flex-wrap items-center gap-3 px-4 py-3 text-sm sm:flex-nowrap">
            <Icon name="lucide:paperclip" class="w-4 h-4 text-base-content/40 shrink-0" />
            <span class="truncate text-base-content/70">{{ uploadedMap[doc.document_id].file_name }}</span>
            <span class="text-xs text-base-content/40 shrink-0">{{ formatBytes(uploadedMap[doc.document_id].file_size) }}</span>
            <div class="ml-auto flex shrink-0 items-center gap-1">
              <button
                v-if="uploadedMap[doc.document_id].file_url"
                type="button"
                class="btn btn-ghost btn-xs"
                @click="viewDocument(uploadedMap[doc.document_id])"
              >
                <Icon name="lucide:eye" class="h-3.5 w-3.5" />
                View Document
              </button>
              <button
                type="button"
                class="btn btn-ghost btn-xs text-error"
                :disabled="uploadingId === doc.document_id"
                @click="removeDoc(doc.document_id)"
              >
                <Icon name="lucide:trash-2" class="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>

          <!-- Upload area -->
          <div class="px-4 py-4">
            <div
              :class="[
                'flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-4 py-6 transition-all',
                uploadingId === doc.document_id
                  ? 'border-primary/40 bg-primary/5'
                  : 'border-base-300'
              ]"
            >
              <span v-if="uploadingId === doc.document_id" class="loading loading-spinner loading-sm text-primary"></span>
              <Icon v-else name="lucide:upload-cloud" class="w-7 h-7 text-base-content/30" />
              <div class="text-center">
                <p class="text-sm font-medium text-base-content">
                  {{ uploadedMap[doc.document_id] ? 'Replace the uploaded document' : 'Choose a document to upload' }}
                </p>
                <p class="mt-1 text-xs text-base-content/50">PDF, JPG, PNG or DOC &middot; max 10 MB</p>
              </div>
              <button
                type="button"
                class="btn btn-outline btn-sm gap-2"
                :disabled="uploadingId === doc.document_id"
                @click="openFilePicker(doc.document_id)"
              >
                <Icon name="lucide:upload" class="h-4 w-4" />
                {{ uploadedMap[doc.document_id] ? 'Replace document' : 'Upload document' }}
              </button>
              <input
                :id="`file-${doc.document_id}`"
                type="file"
                class="hidden"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                :disabled="uploadingId === doc.document_id"
                @change="(e) => handleFileChange(e, doc.document_id, doc.locality)"
              />
            </div>
            <p v-if="uploadErrors[doc.document_id]" class="mt-1 text-xs text-error">{{ uploadErrors[doc.document_id] }}</p>
          </div>
        </div>
      </div>
    </div>

    <dialog id="company_document_preview_modal" class="modal" @close="clearDocumentPreview">
      <div class="modal-box flex h-[85vh] w-[calc(100%-2rem)] max-w-6xl flex-col overflow-hidden p-0">
        <div class="flex shrink-0 items-center justify-between gap-4 border-b border-base-200 px-5 py-4">
          <div class="min-w-0">
            <h3 class="font-bold text-base-content">Uploaded document</h3>
            <p class="truncate text-xs text-base-content/50">{{ documentPreview.name }}</p>
          </div>
          <button type="button" class="btn btn-ghost btn-circle btn-sm" aria-label="Close document preview" @click="closeDocumentPreview">
            <Icon name="lucide:x" class="h-5 w-5" />
          </button>
        </div>
        <iframe
          v-if="documentPreview.url"
          :src="documentPreview.url"
          :title="documentPreview.name || 'Uploaded document preview'"
          class="min-h-0 w-full flex-1 bg-base-200"
          referrerpolicy="no-referrer"
        />
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>
  </div>
</template>

<script setup>
const props = defineProps({
  companyId: { type: Number, default: null },
  customertypeId: { type: Number, default: null },
});
const emit = defineEmits(['completion-change']);

const {
  getDocumentRequirementGroups,
  getRequiredDocuments,
  getUploadedDocuments,
  uploadDocument,
  removeDocument,
} = useOrganisationHelper();

const docsLoading = ref(false);
const docsLoaded = ref(false);
const loadError = ref('');
const requiredDocs = ref([]);
const uploadedDocs = ref([]);
const uploadingId = ref(null);
const uploadErrors = reactive({});
const selectedGroupId = ref(null);
const requirementGroups = ref([]);
const documentPreview = reactive({ url: '', name: '' });
const selectedGroupStorageKey = computed(() => (
  props.companyId && props.customertypeId
    ? `zepps:setup-document-group:${props.companyId}:${props.customertypeId}`
    : null
));

const restoreSelectedGroup = () => {
  if (!import.meta.client || !selectedGroupStorageKey.value) return undefined;

  try {
    const savedSelection = JSON.parse(localStorage.getItem(selectedGroupStorageKey.value) ?? 'null');
    return savedSelection?.groupId;
  } catch {
    return undefined;
  }
};

watch(selectedGroupId, (groupId) => {
  if (!import.meta.client || !selectedGroupStorageKey.value) return;

  try {
    localStorage.setItem(selectedGroupStorageKey.value, JSON.stringify({ groupId }));
  } catch {
    // Browser storage may be unavailable or disabled.
  }
});

const uploadedMap = computed(() =>
  Object.fromEntries(uploadedDocs.value.map((d) => [d.document_id, d]))
);

const activeDocs = computed(() => {
  if (selectedGroupId.value === null) return requiredDocs.value;
  return requiredDocs.value.filter(
    (d) => d.documentrequirementgroup_id === selectedGroupId.value
  );
});

// Docs in the active group not yet uploaded — used for validation and the progress banner
const missingDocs = computed(() =>
  activeDocs.value.filter((d) => !uploadedMap.value[d.document_id])
);

const allDocumentsUploaded = computed(() =>
  docsLoaded.value
  && !docsLoading.value
  && !loadError.value
  && missingDocs.value.length === 0
  && (activeDocs.value.length > 0 || requiredDocs.value.length === 0)
);

watch(allDocumentsUploaded, (isComplete) => {
  emit('completion-change', isComplete);
}, { immediate: true });

const formatBytes = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
};

const openFilePicker = (documentId) => {
  document.getElementById(`file-${documentId}`)?.click();
};

const viewDocument = async (record) => {
  if (!record?.file_url) return;

  documentPreview.url = record.file_url;
  documentPreview.name = record.file_name || 'Uploaded document';
  await nextTick();
  document.getElementById('company_document_preview_modal')?.showModal();
};

const closeDocumentPreview = () => {
  document.getElementById('company_document_preview_modal')?.close();
};

const clearDocumentPreview = () => {
  documentPreview.url = '';
  documentPreview.name = '';
};

const load = async () => {
  if (!props.companyId || !props.customertypeId) return;
  docsLoading.value = true;
  docsLoaded.value = false;
  loadError.value = '';
  const [reqRes, upRes, groupRes] = await Promise.all([
    getRequiredDocuments(props.customertypeId),
    getUploadedDocuments(props.companyId),
    getDocumentRequirementGroups(),
  ]);

  if (!reqRes.ok || !upRes.ok) {
    requiredDocs.value = [];
    uploadedDocs.value = [];
    loadError.value = reqRes.error || upRes.error || 'Could not verify the required documents. Please try again.';
    docsLoading.value = false;
    docsLoaded.value = true;
    return;
  }

  requiredDocs.value = reqRes.data?.data ?? [];
  uploadedDocs.value = upRes.data?.data ?? [];

  const documentCounts = requiredDocs.value.reduce((counts, document) => {
    const groupId = document.documentrequirementgroup_id;
    if (groupId) counts[groupId] = (counts[groupId] ?? 0) + 1;
    return counts;
  }, {});
  const groupsFromDocuments = requiredDocs.value
    .map((document) => document.documentrequirementgroup)
    .filter(Boolean)
    .filter((group, index, groups) => groups.findIndex((candidate) => candidate.id === group.id) === index);
  const allGroups = groupRes.ok ? (groupRes.data?.data ?? []) : groupsFromDocuments;
  requirementGroups.value = allGroups.map((group) => ({
    ...group,
    document_count: documentCounts[group.id] ?? 0,
  }));

  const savedGroupId = restoreSelectedGroup();
  const savedGroup = savedGroupId === null
    ? null
    : requirementGroups.value.find((group) => (
      group.document_count > 0 && String(group.id) === String(savedGroupId)
    ));

  if (savedGroupId === null) {
    selectedGroupId.value = null;
  } else if (savedGroup) {
    selectedGroupId.value = savedGroup.id;
  } else if (!requirementGroups.value.some((group) => group.id === selectedGroupId.value && group.document_count > 0)) {
    selectedGroupId.value = requirementGroups.value.find((group) => group.document_count > 0)?.id ?? null;
  }
  docsLoading.value = false;
  docsLoaded.value = true;
};

const handleFileChange = async (event, documentId, locality) => {
  const file = event.target.files?.[0];
  if (!file) return;
  uploadErrors[documentId] = '';
  uploadingId.value = documentId;
  const { ok, error } = await uploadDocument(props.companyId, documentId, file, locality, selectedGroupId.value);
  if (ok) {
    await load();
  } else {
    uploadErrors[documentId] = error;
  }
  uploadingId.value = null;
  event.target.value = '';
};

const removeDoc = async (documentId) => {
  const record = uploadedMap.value[documentId];
  if (!record) return;
  uploadingId.value = documentId;
  const { ok, error } = await removeDocument(props.companyId, record.id);
  if (ok) {
    uploadedDocs.value = uploadedDocs.value.filter((d) => d.document_id !== documentId);
  } else {
    uploadErrors[documentId] = error;
  }
  uploadingId.value = null;
};

defineExpose({ load, allDocumentsUploaded, missingDocs });
</script>
