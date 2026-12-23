import { defineStore } from 'pinia'

export const usePaymentStore = defineStore('payment', () => {
  const channels = ref([])
  const onlineMethods = ref([])
  const pending = ref(false)
  const error = ref(null)
  const transactionStatus = ref(null)
  const verificationFindings = ref(null)

  let inFlight = null

  async function fetchChannels(force = false) {
    // Channels are admin-config static — keep them in the store across page
    // navigations to avoid the user staring at a spinner on every visit.
    if (!force && channels.value.length > 0) return channels.value

    // Coalesce concurrent requests — if two components mount at the same
    // time the second one waits on the first's response.
    if (inFlight) return inFlight

    const client = useSupplierClient()
    pending.value = true
    error.value = null

    inFlight = (async () => {
      try {
        const response = await client('/api/supplier/v1/payment/channels', { method: 'GET' })
        channels.value = response?.data ?? []
      } catch (err) {
        error.value = err
        channels.value = []
      } finally {
        pending.value = false
        inFlight = null
      }
      return channels.value
    })()

    return inFlight
  }

  async function fetchOnlineMethods(force = false) {
    if (!force && onlineMethods.value.length > 0) return onlineMethods.value

    const client = useSupplierClient()
    try {
      const response = await client('/api/supplier/v1/payment/online-methods', { method: 'GET' })
      onlineMethods.value = response?.data ?? []
    } catch {
      onlineMethods.value = []
    }

    return onlineMethods.value
  }

  const formatWalletAmount = (amount, currency) => `${currency || ''} ${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`.trim()

  async function initiateOnline(invoiceId, paymentMethodUuid = null, returnUrl = null) {
    const client = useSupplierClient()
    const body = {
      ...(paymentMethodUuid ? { payment_method_uuid: paymentMethodUuid } : {}),
      ...(returnUrl ? { return_url: returnUrl } : {}),
    }
    const url = `/api/supplier/v1/payment/invoices/${invoiceId}/online`
    try {
      return await client(url, { method: 'POST', body })
    } catch (err) {
      const quote = err?.data?.data
      if (quote?.required && import.meta.client) {
        const walletAmount = formatWalletAmount(quote.wallet_amount, quote.currency)
        const onlineAmount = formatWalletAmount(quote.online_amount, quote.currency)
        const message = `Settle invoice ${quote.invoice_number || ''} using ${walletAmount} from your wallet?${Number(quote.online_amount) > 0 ? ` The remaining ${onlineAmount} will be paid online.` : ''}`
        if (!window.confirm(message)) return { status: false, cancelled: true }

        try {
          return await client(url, { method: 'POST', body: { ...body, confirmed_wallet_amount: quote.wallet_amount } })
        } catch (confirmationError) {
          return { status: false, message: confirmationError?.data?.message ?? 'The wallet balance may have changed. Please try again.' }
        }
      }
      return { status: false, message: err?.data?.message ?? 'Failed to initiate payment.' }
    }
  }

  async function payRtgs(invoiceId, formData) {
    const client = useSupplierClient()
    try {
      return await client(`/api/supplier/v1/payment/invoices/${invoiceId}/rtgs`, {
        method: 'POST',
        body: formData,
      })
    } catch (err) {
      return { status: false, message: err?.data?.message ?? 'Failed to submit RTGS payment.' }
    }
  }

  async function payBank(invoiceId, data) {
    const client = useSupplierClient()
    try {
      return await client(`/api/supplier/v1/payment/invoices/${invoiceId}/bank`, {
        method: 'POST',
        body: data,
      })
    } catch (err) {
      return { status: false, message: err?.data?.message ?? 'Failed to submit bank payment.' }
    }
  }

  async function payZipit(invoiceId, data) {
    const client = useSupplierClient()
    try {
      return await client(`/api/supplier/v1/payment/invoices/${invoiceId}/zipit`, {
        method: 'POST',
        body: data,
      })
    } catch (err) {
      return { status: false, message: err?.data?.message ?? 'Failed to submit ZIPIT payment.' }
    }
  }

  async function initiatePaynow(invoiceData) {
    const client = useSupplierClient()
    try {
      return await client('/api/paymentgateway/initiate', {
        method: 'POST',
        body: invoiceData,
      })
    } catch (err) {
      return { status: false, message: err?.data?.message ?? 'Failed to initiate Paynow payment.' }
    }
  }

  async function verifyPaynow(data) {
    const client = useSupplierClient()
    try {
      return await client('/api/paymentgateway/update', {
        method: 'POST',
        body: data,
      })
    } catch (err) {
      return { status: false, message: err?.data?.message ?? 'Failed to verify Paynow payment.' }
    }
  }

  async function payWallet(invoice) {
    if (!invoice?.id || !import.meta.client) return { status: false, cancelled: true }
    const remaining = invoice.remaining_balance ?? Math.max(0, Number(invoice.total ?? 0) - (invoice.receipts ?? []).reduce((total, receipt) => total + Number(receipt.amount ?? 0), 0))
    const amount = formatWalletAmount(remaining, invoice.currency?.code ?? invoice.currency_code)
    if (!window.confirm(`Confirm payment of ${amount} from your wallet for invoice ${invoice.invoice_number || invoice.id}?`)) {
      return { status: false, cancelled: true }
    }

    const client = useSupplierClient()
    try {
      return await client(`/api/supplier/v1/payment/invoices/${invoice.id}/wallet`, {
        method: 'POST',
        body: { confirmed: true },
      })
    } catch (err) {
      return { status: false, message: err?.data?.message ?? 'Failed to process wallet payment.' }
    }
  }


  async function fetchTransactionStatus(invoiceId, paymentReference = null) {
    const client = useSupplierClient()
    try {
      const query = paymentReference
        ? `?${new URLSearchParams({ payment_reference: paymentReference })}`
        : ''
      const response = await client(`/api/supplier/v1/payment/invoices/${invoiceId}/status${query}`, { method: 'GET' })
      transactionStatus.value = response?.data ?? null
      return transactionStatus.value
    } catch {
      transactionStatus.value = null
      return null
    }
  }

  async function fetchTransactions() {
    const client = useSupplierClient()
    try {
      const response = await client('/api/supplier/v1/payment/transactions', { method: 'GET' })
      return { ok: true, data: response?.data ?? [], error: null }
    } catch (err) {
      return { ok: false, data: [], error: err?.data?.message ?? 'Failed to load your payments.' }
    }
  }

  // Why automated PRAZ CRM matching could not confirm a bank payment, and
  // which of the submitted details the supplier is allowed to correct.
  async function fetchVerificationFindings(transactionUuid) {
    const client = useSupplierClient()
    try {
      const response = await client(
        `/api/supplier/v1/payment/transactions/${transactionUuid}/verification`,
        { method: 'GET' },
      )
      verificationFindings.value = response?.data ?? null
      return verificationFindings.value
    } catch (err) {
      error.value = err
      verificationFindings.value = null
      return null
    }
  }

  async function submitVerificationCorrection(transactionUuid, payload) {
    const client = useSupplierClient()
    try {
      const response = await client(
        `/api/supplier/v1/payment/transactions/${transactionUuid}/correction`,
        { method: 'POST', body: payload },
      )
      verificationFindings.value = response?.data ?? verificationFindings.value
      return { status: true, message: response?.message, data: response?.data ?? null }
    } catch (err) {
      return {
        status: false,
        message: err?.data?.message ?? 'Failed to submit the corrected payment details.',
        errors: err?.data?.errors ?? null,
      }
    }
  }

  async function cancelVerification(transactionUuid) {
    const client = useSupplierClient()
    try {
      const response = await client(`/api/supplier/v1/payment/transactions/${transactionUuid}/verification`, { method: 'DELETE' })
      verificationFindings.value = response?.data ?? null
      return { status: true, message: response?.message, data: response?.data }
    } catch (err) {
      return { status: false, message: err?.data?.message ?? 'Failed to cancel bank payment verification.' }
    }
  }

  return {
    channels,
    onlineMethods,
    pending,
    error,
    transactionStatus,
    verificationFindings,
    fetchChannels,
    fetchOnlineMethods,
    initiateOnline,
    initiatePaynow,
    verifyPaynow,
    payBank,
    payRtgs,
    payZipit,
    payWallet,
    fetchTransactionStatus,
    fetchTransactions,
    fetchVerificationFindings,
    submitVerificationCorrection,
    cancelVerification,
  }
})
