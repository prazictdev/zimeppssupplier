import { usePaymentStore } from '~/stores/usePaymentStore'

export default function usePayment() {
  const paymentStore = usePaymentStore()

  const getChannels = () => paymentStore.fetchChannels()
  const getOnlineMethods = () => paymentStore.fetchOnlineMethods()

  const initiateOnline = (invoiceId, paymentMethodUuid, returnUrl) =>
    paymentStore.initiateOnline(invoiceId, paymentMethodUuid, returnUrl)

  const initiatePaynow = (invoiceData) =>
    paymentStore.initiatePaynow(invoiceData)

  const verifyPaynow = (data) =>
    paymentStore.verifyPaynow(data)

  const payRtgs = (invoiceId, formData) =>
    paymentStore.payRtgs(invoiceId, formData)

  const payBank = (invoiceId, data) =>
    paymentStore.payBank(invoiceId, data)

  const payZipit = (invoiceId, data) =>
    paymentStore.payZipit(invoiceId, data)

  const payWallet = (invoiceId) =>
    paymentStore.payWallet(invoiceId)

  const getBankPaymentIntent = (invoiceId) => paymentStore.fetchBankPaymentIntent(invoiceId)
  const saveBankPaymentIntent = (invoiceId, payload) => paymentStore.saveBankPaymentIntent(invoiceId, payload)
  const cancelBankPaymentIntent = (invoiceId) => paymentStore.cancelBankPaymentIntent(invoiceId)

  const getTransactionStatus = (invoiceId, paymentReference) =>
    paymentStore.fetchTransactionStatus(invoiceId, paymentReference)

  const listTransactions = () => paymentStore.fetchTransactions()

  const getVerificationFindings = (transactionUuid) =>
    paymentStore.fetchVerificationFindings(transactionUuid)

  const submitCorrection = (transactionUuid, payload) =>
    paymentStore.submitVerificationCorrection(transactionUuid, payload)

  return {
    channels: computed(() => paymentStore.channels),
    onlineMethods: computed(() => paymentStore.onlineMethods),
    pending: computed(() => paymentStore.pending),
    transactionStatus: computed(() => paymentStore.transactionStatus),
    verificationFindings: computed(() => paymentStore.verificationFindings),
    getChannels,
    getOnlineMethods,
    initiateOnline,
    initiatePaynow,
    verifyPaynow,
    payBank,
    payRtgs,
    payZipit,
    payWallet,
    getBankPaymentIntent,
    saveBankPaymentIntent,
    cancelBankPaymentIntent,
    getTransactionStatus,
    listTransactions,
    getVerificationFindings,
    submitCorrection,
  }
}
