import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc'
import { computed, reactive, ref } from 'vue'

const filename = 'submission-keys.vue'
const source = await readFile(new URL('../app/pages/' + filename, import.meta.url), 'utf8')
const { descriptor, errors } = parse(source, { filename })
const usd = { id: 1, code: 'USD', unit_fee: 25, exchange_rate: 1 }
const zig = { id: 2, code: 'ZiG', unit_fee: 673, exchange_rate: 26.92 }

test('the licence purchase dialog compiles with the CRM rate and invoice total', () => {
  assert.deepEqual(errors, [])
  const id = 'submission-key-currency'
  const script = compileScript(descriptor, { id })
  const result = compileTemplate({
    id, filename, source: descriptor.template.content,
    compilerOptions: { bindingMetadata: script.bindings },
  })
  assert.deepEqual(result.errors, [])
  assert.match(result.code, /zigQuote\.exchange_rate/)
  assert.match(result.code, /selectedQuote\.unit_fee \* .*applyForm\.quantity/)
})

test('a changed price refreshes the selected quote without automatically resubmitting', async () => {
  let currencies = [usd, zig]
  const purchases = []
  const helper = {
    list: async () => ({ ok: true, data: { data: { bidder_type: 'DOMESTIC', settlement_currencies: currencies } } }),
    apply: async (payload) => {
      purchases.push({ ...payload })
      currencies = [usd, { ...zig, unit_fee: 675, exchange_rate: 27 }]
      return { ok: false, error: 'The licence price has changed.' }
    },
  }
  const stub = () => ({})
  const page = runInNewContext(descriptor.scriptSetup.content + '\n;({ fetchAll, applyForm, confirmApply, selectedQuote, zigQuote, applyError })', {
    ref, reactive, computed, onMounted: stub, definePageMeta: stub, useHead: stub,
    useBidderSubmissionKeyHelper: () => helper, useBidResponse: stub, useBidCrypto: stub,
    useBidVaultSession: stub, useBrowserSubmissionKey: stub, useToast: stub,
    useSanctumAuth: stub, useCheckPermission: stub, useRoute: stub,
  })
  await page.fetchAll()
  Object.assign(page.applyForm, { quantity: 2, currency_id: zig.id })
  await page.confirmApply()
  assert.deepEqual(purchases, [{ quantity: 2, currency_id: zig.id, quoted_unit_fee: 673, notes: null }])
  assert.equal(page.applyError.value, 'The licence price has changed.')
  assert.equal(page.selectedQuote.value.unit_fee, 675)
  assert.equal(page.zigQuote.value.exchange_rate, 27)

  currencies = [usd]
  await page.fetchAll()
  assert.equal(page.applyForm.currency_id, null)
  await page.confirmApply()
  assert.equal(purchases.length, 1)
})
