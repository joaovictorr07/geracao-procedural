import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { run } from '../apps/cli/tools.ts'
import { stateCheck, jobDir } from '../apps/cli/jobs.ts'
import { validate, sampleAt, readScene, smoke, digest, inside } from '../apps/cli/contracts.ts'

const scene = smoke('three')
test('manifesto válido nos dois motores', async () => {
  assert.deepEqual(await validate(readScene('tests/neutral.json')), scene)
  await validate(smoke('blender'))
})
test('rejeita propriedades executáveis, recursos e tempos inválidos', async () => {
  for (const fields of [
    { script: 'echo' },
    { seed: -1 },
    { renderer: 'outro' },
    { assets: ['../arquivo'] },
    { assets: ['externo'] },
    { video: { ...scene.video, width: 321 } },
    { video: { ...scene.video, fps: { num: 1, den: 0 } } },
    { parameters: { turns: 0, extra: true } },
    { timeline: { events: [{ frame: 12, type: 'turn' }] } },
  ])
    await assert.rejects(validate({ ...scene, ...fields }), /data|admite|evento/)
})
test('arredondamento absoluto sem drift', () => {
  const fps = { num: 24, den: 1 }
  assert.equal(sampleAt(1, fps, 44100), 1838n)
  assert.equal(sampleAt(2, fps, 44100), 3675n)
  assert.equal(sampleAt(240, fps, 44100), 441000n)
  assert.equal(sampleAt(30000, { num: 30000, den: 1001 }, 48000), 48048000n)
  assert.throws(() => sampleAt(-1, fps, 44100))
})
test('bloqueia fuga de raiz e IDs malformados', () => {
  assert.throws(() => inside('tests', '../package.json'), /raiz/)
  assert.throws(() => jobDir('../outro'), /ID/)
})
test('controle de estados e sensibilidade da assinatura', () => {
  const metrics = {
    angles: Array.from({ length: 12 }, (_, i) => (Math.PI * i) / 24),
    times: Array(12).fill(1),
    engine: 'teste',
    gpu: 'teste',
    color: 'sRGB',
  }
  stateCheck(scene, metrics)
  metrics.angles[4] += 0.01
  assert.throws(() => stateCheck(scene, metrics))
  assert.notEqual(digest(JSON.stringify(scene)), digest(JSON.stringify({ ...scene, seed: 2 })))
})
test('áreas privadas ignoradas e fontes sem referência cruzada', () => {
  for (const path of [
    '.private/inventory.json',
    'renders/job.json',
    '.tools/bin',
    'projects/private.json',
    'PLANO-BASE-PROCEDURAL-ART-STUDIO.md',
  ])
    assert.ok(run('git', ['check-ignore', '--no-index', path]))
  for (const dir of ['apps/cli', 'integrations/three', 'integrations/blender']) {
    for (const f of readdirSync(dir).filter((f) => /\.(ts|py|html)$/.test(f))) {
      assert.doesNotMatch(readFileSync(dir + '/' + f, 'utf8'), /projects[\\/]|gnigma|viral-studio/i)
    }
  }
})
