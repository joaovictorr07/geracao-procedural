import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync, mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { smoke } from '../apps/cli/contracts.ts'
import { verify } from '../apps/cli/jobs.ts'

test('recusa job interrompido e artefato adulterado antes de chamar o decoder', async () => {
  const initial = process.cwd()
  const temp = mkdtempSync(join(tmpdir(), 'studio-test-'))
  const id = randomUUID()
  const dir = join(temp, 'renders', id)
  const files = new Set<string>()
  function save(name: string, content: string) {
    const file = join(dir, name)
    writeFileSync(file, content)
    files.add(file)
  }
  mkdirSync(dir, { recursive: true })
  try {
    process.chdir(temp)
    save('job.json', JSON.stringify({ id, gate: { technical: 'pending' } }))
    await assert.rejects(verify(id), /incompleto/)
    const scene = smoke('three')
    const metrics = {
      gpu: 'teste', engine: 'teste', times: Array(12).fill(1),
      angles: Array.from({ length: 12 }, (_, i) => Math.PI * i / 24),
    }
    save('scene.json', JSON.stringify(scene, null, 2))
    save('preview.mp4', 'arquivo divergente')
    for (let i = 0; i < 12; i++) save(String(i).padStart(4, '0') + '.png', String(i))
    save('job.json', JSON.stringify({ id, scene, metrics, gate: { technical: 'passed' }, outputs: [] }))
    await assert.rejects(verify(id), /Hash divergente/)
  } finally {
    process.chdir(initial)
    for (const file of files) unlinkSync(file)
    rmdirSync(dir)
    rmdirSync(join(temp, 'renders'))
    rmdirSync(temp)
  }
})
