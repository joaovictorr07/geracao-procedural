import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { memory, run, tools } from '../apps/cli/tools.ts'
import { jobDir } from '../apps/cli/jobs.ts'

const renderer = process.argv[2]
if (renderer !== 'three' && renderer !== 'blender') throw Error('Escolha three ou blender')
async function measure() {
  const samples = [memory()]
  const proc = spawn(process.execPath, ['apps/cli/main.ts', 'smoke', '--renderer', renderer], {
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  let out = ''
  proc.stdout.on('data', (data) => (out += data))
  const timer = setInterval(() => samples.push(memory()), 1500)
  try {
    const [code] = await once(proc, 'exit')
    if (code !== 0) throw Error('Smoke falhou')
  } finally {
    clearInterval(timer)
  }
  const { id } = JSON.parse(out),
    dir = jobDir(id)
  const job = JSON.parse(readFileSync(join(dir, 'job.json'), 'utf8'))
  writeFileSync(join(dir, 'host.json'), JSON.stringify(samples, null, 2))
  const times: number[] = job.metrics.times.slice().sort((a: number, b: number) => a - b)
  const gpuMiB = samples
    .flatMap((s) => (s.gpu ? [Number(s.gpu.split(',')[2]?.trim().split(' ')[0])] : []))
    .filter(Number.isFinite)
  console.log({
    id,
    gpu: job.metrics.gpu,
    elapsedMs: job.elapsedMs,
    meanMs: times.reduce((a, b) => a + b) / times.length,
    p50: times[Math.ceil(times.length / 2) - 1],
    p95: times[Math.ceil(times.length * 0.95) - 1],
    bytes: job.outputs.reduce((s: number, o: { bytes: number }) => s + o.bytes, 0),
    maxHostUsed: Math.max(...samples.map((s) => s.hostUsed)),
    maxNvidiaMiB: gpuMiB.length ? Math.max(...gpuMiB) : null,
  })
  const decoded = ['%04d.png', 'preview.mp4'].map((file) =>
    run(tools.ffmpeg, ['-v', 'error', '-i', join(dir, file), '-f', 'hash', '-hash', 'sha256', '-']),
  )
  writeFileSync(join(dir, 'decoded.json'), JSON.stringify(decoded))
  return { ...job, decoded }
}
const a = await measure(),
  b = await measure()
if (
  a.inputHash !== b.inputHash ||
  a.metrics.angles.some((angle: number, i: number) => Math.abs(angle - b.metrics.angles[i]) > 1e-6)
)
  throw Error('Entradas ou estados divergentes')
console.log(
  'Estados equivalentes. PNGs idênticos:',
  a.outputs.slice(2).filter((o: { sha256: string }, i: number) => o.sha256 === b.outputs[i + 2].sha256)
    .length,
)
console.log(
  'Pixels decodificados idênticos em PNG e MP4:',
  JSON.stringify(a.decoded) === JSON.stringify(b.decoded),
)
