<template>
  <aside class="card card-border hidden h-full w-72 shrink-0 overflow-hidden bg-base-100 shadow-xl shadow-base-content/5 lg:flex">
    <div class="card-body gap-0 p-0">
      <header class="border-b border-base-200 px-5 pb-5 pt-6">
        <div class="flex items-start gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
            <Icon name="lucide:clipboard-check" class="h-5 w-5" />
          </span>
          <div class="min-w-0">
            <h1 class="text-base font-bold leading-5 text-base-content">Organisation setup</h1>
            <p class="mt-1 text-xs leading-5 text-base-content/55">Complete your supplier profile to activate the account.</p>
          </div>
        </div>
        <div class="mt-5 flex items-center justify-between text-xs">
          <span class="font-semibold text-base-content">Step {{ currentStep }} of {{ steps.length }}</span>
          <span class="text-base-content/50">{{ progress }}% complete</span>
        </div>
        <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-base-200">
          <div class="h-full rounded-full bg-success transition-[width] duration-300" :style="{ width: `${progress}%` }" />
        </div>
      </header>

      <nav class="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3" aria-label="Organisation setup progress">
        <button
          v-for="(s, idx) in steps"
          :key="idx"
          type="button"
          :class="[
            'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left',
            currentStep === idx + 1
              ? 'bg-success text-success-content shadow-sm'
              : currentStep > idx + 1
              ? 'text-base-content hover:bg-base-200'
              : 'cursor-default text-base-content/40'
          ]"
          :disabled="currentStep < idx + 1"
          :aria-current="currentStep === idx + 1 ? 'step' : undefined"
          @click="currentStep > idx + 1 ? $emit('go-to-step', idx + 1) : null"
        >
          <span
            :class="[
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold',
              currentStep === idx + 1
                ? 'border-success-content/20 bg-success-content/15 text-success-content'
                : currentStep > idx + 1
                ? 'border-success/20 bg-success/10 text-success'
                : 'border-base-300 bg-base-100 text-base-content/35'
            ]"
          >
            <Icon v-if="currentStep > idx + 1" name="lucide:check" class="h-4 w-4" />
            <Icon v-else :name="s.icon" class="h-4 w-4" />
          </span>
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold">{{ s.label }}</span>
            <span
              class="mt-0.5 block truncate text-xs"
              :class="currentStep === idx + 1 ? 'text-success-content/75' : 'text-base-content/45'"
            >
              {{ s.sub }}
            </span>
          </span>
          <Icon
            v-if="currentStep === idx + 1"
            name="lucide:chevron-right"
            class="ml-auto h-4 w-4 shrink-0 text-success-content/70"
          />
        </button>
      </nav>

      <footer class="border-t border-base-200 px-5 py-4">
        <p class="flex items-center gap-2 text-xs leading-5 text-base-content/50">
          <Icon name="lucide:cloud-check" class="h-4 w-4 shrink-0 text-success" />
          Your progress is saved after every step.
        </p>
      </footer>
    </div>
  </aside>
</template>

<script setup>
const props = defineProps({
  steps: { type: Array, required: true },
  currentStep: { type: Number, required: true },
});
defineEmits(['go-to-step']);

const progress = computed(() => Math.round((props.currentStep / props.steps.length) * 100));
</script>
