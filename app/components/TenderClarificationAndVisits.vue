<template>
  <section v-if="deadline || visits.length" class="card card-border bg-base-100">
    <div class="card-body gap-4 p-5">
      <h2 class="font-bold">Clarifications and site visits</h2>
      <div v-if="deadline">
        <h3 class="text-sm font-semibold">Deadline for clarification questions</h3>
        <p class="text-sm text-base-content/75">{{ formatDeadline(deadline) }} CAT</p>
      </div>
      <div v-if="visits.length">
        <h3 class="text-sm font-semibold">Site visits</h3>
        <ul class="mt-1 divide-y divide-base-300 text-sm">
          <li v-for="(visit, index) in visits" :key="index" class="space-y-1 py-2">
            <p class="font-medium">{{ visit.address }}, {{ visit.city }}</p>
            <p class="text-base-content/75">{{ visit.date }} at {{ visit.time }} CAT</p>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps({
  deadline: { type: String, default: null },
  visits: { type: Array, default: () => [] },
});

const formatter = new Intl.DateTimeFormat('en-ZW', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Harare',
});
const formatDeadline = value => formatter.format(new Date(value));
</script>
