<template>
  <div v-if="walletBalances.length" class="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
    <NuxtLink
      v-for="wallet in walletBalances"
      :key="`${wallet.bankaccounttype_id}-${wallet.currency_id}`"
      to="/supplierstatement"
      class="card card-border bg-base-100"
    >
      <div class="card-body gap-2 p-3 sm:gap-3 sm:p-4">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="truncate text-lg font-bold tabular-nums sm:text-2xl">{{ formatAmount(wallet.balance) }}</p>
            <p class="mt-0.5 text-xs font-medium text-base-content/65 sm:mt-1 sm:text-sm">{{ wallet.currency_code }} balance</p>
          </div>
          <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-field bg-base-200 text-sm font-bold text-primary sm:h-9 sm:w-9 sm:text-base">
            {{ wallet.currency_symbol ?? wallet.currency_code?.charAt(0) }}
          </span>
        </div>
        <div class="border-t border-base-300 pt-2 text-[0.6875rem] sm:pt-3 sm:text-xs">
          <span class="min-w-0 truncate text-base-content/55">{{ wallet.bankaccounttype_name }}</span>
        </div>
      </div>
    </NuxtLink>
  </div>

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
