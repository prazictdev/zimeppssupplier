<template>
  <template v-if="walletBalances.length">
    <div class="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-[0_8px_28px_rgba(23,33,27,0.05)] sm:hidden">
      <NuxtLink
        v-for="wallet in walletBalances"
        :key="`mobile-${wallet.bankaccounttype_id}-${wallet.currency_id}`"
        to="/supplierstatement"
        class="flex min-w-0 items-center gap-3 border-b border-base-300 px-4 py-3.5 transition-colors last:border-b-0 active:bg-base-200"
      >
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
          {{ wallet.currency_symbol ?? wallet.currency_code?.charAt(0) }}
        </span>
        <span class="min-w-0 flex-1">
          <span class="block text-sm font-semibold">{{ wallet.currency_code }} balance</span>
          <span class="mt-0.5 block truncate text-xs text-base-content/50">{{ wallet.bankaccounttype_name }}</span>
        </span>
        <span class="shrink-0 text-right">
          <span class="block text-base font-bold tabular-nums">{{ formatAmount(wallet.balance) }}</span>
          <span class="mt-0.5 block text-[0.6875rem] text-base-content/45">Available</span>
        </span>
        <Icon name="lucide:chevron-right" class="h-4 w-4 shrink-0 text-base-content/30" aria-hidden="true" />
      </NuxtLink>
    </div>

    <div class="hidden min-w-0 gap-3 sm:grid sm:grid-cols-2 xl:grid-cols-4">
      <NuxtLink
        v-for="wallet in walletBalances"
        :key="`${wallet.bankaccounttype_id}-${wallet.currency_id}`"
        to="/supplierstatement"
        class="card card-border bg-base-100"
      >
        <div class="card-body gap-3 p-4">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <p class="truncate text-2xl font-bold tabular-nums">{{ formatAmount(wallet.balance) }}</p>
              <p class="mt-1 text-sm font-medium text-base-content/65">{{ wallet.currency_code }} balance</p>
            </div>
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-field bg-base-200 font-bold text-primary">
              {{ wallet.currency_symbol ?? wallet.currency_code?.charAt(0) }}
            </span>
          </div>
          <div class="border-t border-base-300 pt-3 text-xs">
            <span class="min-w-0 truncate text-base-content/55">{{ wallet.bankaccounttype_name }}</span>
          </div>
        </div>
      </NuxtLink>
    </div>
  </template>

  <div v-else class="card card-border bg-base-100">
    <div class="card-body items-center py-9 text-center">
      <Icon name="lucide:wallet-cards" class="h-7 w-7 text-base-content/25" />
      <p class="text-sm font-medium">No wallet balances available</p>
      <p class="text-xs text-base-content/50">Balances will appear after your accounts are created.</p>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({ wallets: { type: Array, required: true } })
const walletBalances = computed(() => props.wallets ?? [])

function formatAmount(amount) {
  return new Intl.NumberFormat('en-ZW', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount ?? 0)
}
</script>
