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

  const payWallet = (invoice) =>
    paymentStore.payWallet(invoice)

  const getTransactionStatus = (invoiceId, paymentReference) =>
    paymentStore.fetchTransactionStatus(invoiceId, paymentReference)

  const listTransactions = () => paymentStore.fetchTransactions()

  const getVerificationFindings = (transactionUuid) =>
    paymentStore.fetchVerificationFindings(transactionUuid)

  const submitCorrection = (transactionUuid, payload) =>
    paymentStore.submitVerificationCorrection(transactionUuid, payload)
  const cancelVerification = (transactionUuid) => paymentStore.cancelVerification(transactionUuid)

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
    getTransactionStatus,
    listTransactions,
    getVerificationFindings,
    submitCorrection,
    cancelVerification,
  }
}
