import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { compileTemplate, parse } from '@vue/compiler-sfc'

const pageUrl = new URL('../app/pages/expressions-of-interest/[uuid].vue', import.meta.url)
const source = await readFile(fileURLToPath(pageUrl), 'utf8')

test('EOI response page exposes Bid Vault recovery', () => {
  assert.match(source, /Forgot your passphrase\? Use recovery code/)
  assert.match(source, /v-model\.trim="recoveryInput"/)
  assert.match(source, /@submit\.prevent="unlockWithRecovery"/)
  assert.match(source, /cryptoTools\.unlockVaultWithRecovery\(vaultRecord\.value, recoveryInput\.value\)/)
  assert.match(source, /vaultSession\.remember\(vaultRecord\.value, masterKey\.value, currentUserId\.value\)/)
})

test('EOI recovery code can be downloaded when a vault is created', () => {
  assert.match(source, /@click="downloadRecoveryCode"/)
  assert.match(source, /egp-bid-vault-recovery\.txt/)
})

test('EOI page template compiles after recovery controls are added', () => {
  const parsed = parse(source, { filename: fileURLToPath(pageUrl) })
  assert.equal(parsed.errors.length, 0)

  const compiled = compileTemplate({
    id: 'eoi-vault-recovery',
    filename: fileURLToPath(pageUrl),
    source: parsed.descriptor.template.content,
  })

  assert.equal(compiled.errors.length, 0)
})
