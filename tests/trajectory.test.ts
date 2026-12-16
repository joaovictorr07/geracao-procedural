import { test } from 'node:test'
import assert from 'node:assert/strict'
import { position, verifyMotion } from '../integrations/blender/trajectory.ts'
import type { Drop } from '../integrations/blender/trajectory.ts'

const item: Drop = { id: 'sample', origin: [1, 2, 0], release: 24 }
const trace = () => Array.from({ length: 240 }, (_, i) => ({ sample: position(item, i, 24) }))
test('repouso, queda livre vertical e perda permanente em 240 quadros', () => {
  const frames = trace()
  verifyMotion([item], frames, 24)
  assert.deepEqual(frames[24].sample, [1, 2, 0])
  assert.deepEqual(frames[48].sample, [1, 2, -4.905])
  for (let i = 26; i < frames.length; i++) {
    const a = (frames[i].sample[2] - 2 * frames[i-1].sample[2] + frames[i-2].sample[2]) * 24 ** 2
    assert.ok(Math.abs(a + 9.81) < 1e-8)
  }
})
test('rejeita impulso lateral, ascensão, reconstituição e amostras faltantes', () => {
  for (const i of [0, 1, 2]) {
    const frames = trace()
    frames[25].sample[i] += 1
    assert.throws(() => verifyMotion([item], frames, 24))
  }
  const frames = trace()
  frames[239].sample = item.origin
  assert.throws(() => verifyMotion([item], frames, 24))
  assert.throws(() => verifyMotion([item], [], 24))
})
