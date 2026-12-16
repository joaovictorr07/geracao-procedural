import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { digest, inside, outputRoot, smoke, validate } from './contracts.ts'
import type { Renderer, SceneSpec } from './contracts.ts'
import { three, blender, tools, run, doctor, memory } from './tools.ts'
import type { Metrics } from './tools.ts'

const frame = (i: number) => String(i).padStart(4, '0') + '.png'
const json = (data: unknown) => JSON.stringify(data, null, 2)
const adapters = { three, blender }
export function stateCheck(spec: SceneSpec, m: Metrics) {
  const count = spec.video.durationFrames
  if (
    !m.engine ||
    !m.gpu ||
    m.times.length !== count ||
    m.angles.length !== count ||
    m.times.some((t) => !Number.isFinite(t) || t < 0) ||
    m.angles.some(
      (a, i) =>
        !Number.isFinite(a) || Math.abs(a - (2 * Math.PI * spec.parameters.turns * i) / count) > 1e-6,
    )
  )
    throw Error('Estados ou medições inválidos')
}
function inspect(file: string, spec: SceneSpec) {
  const result = JSON.parse(
    run(tools.ffprobe, [
      '-v',
      'error',
      '-count_frames',
      '-show_streams',
      '-show_format',
      '-of',
      'json',
      file,
    ]),
  )
  const v = result.streams[0],
    { width, height, fps, durationFrames } = spec.video
  if (
    result.streams.length !== 1 ||
    v.codec_type !== 'video' ||
    v.codec_name !== 'h264' ||
    v.pix_fmt !== 'yuv420p' ||
    v.color_space !== 'bt709' ||
    v.color_transfer !== 'bt709' ||
    v.color_primaries !== 'bt709' ||
    v.width !== width ||
    v.height !== height ||
    v.avg_frame_rate !== fps.num + '/' + fps.den ||
    Number(v.nb_read_frames) !== durationFrames ||
    !(Math.abs(Number(result.format.duration) - (durationFrames * fps.den) / fps.num) < 0.001)
  )
    throw Error('Exportação fora do perfil')
  run(tools.ffmpeg, ['-v', 'error', '-xerror', '-i', file, '-f', 'null', '-'])
  return result
}
function outputs(dir: string, spec: SceneSpec) {
  const names = [
    'scene.json',
    'preview.mp4',
    ...Array.from({ length: spec.video.durationFrames }, (_, i) => frame(i)),
  ]
  return names.map((name) => {
    const data = readFileSync(inside(dir, name))
    return { name, sha256: digest(data), bytes: data.length }
  })
}
export function jobDir(id: string) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id)) throw Error('ID inválido')
  return inside(outputRoot(), id)
}
type QualityGate = { technical: 'pending' | 'passed' | 'failed'; visual: 'pending'; author: 'pending' }
type JobManifest = {
  id: string
  created: string
  scene: SceneSpec
  gate: QualityGate
  code: string
  environment: ReturnType<typeof doctor>
  metrics?: Metrics
  outputs?: ReturnType<typeof outputs>
  elapsedMs?: number
  error?: string
  after?: ReturnType<typeof memory>
  inputHash: string
}
export async function verify(id: string) {
  const dir = jobDir(id)
  const job: JobManifest = JSON.parse(readFileSync(inside(dir, 'job.json'), 'utf8'))
  if (job.id !== id || job.gate.technical !== 'passed' || !job.metrics) throw Error('Job incompleto')
  const spec = await validate(job.scene)
  if (
    json(spec) !== json(smoke(spec.renderer)) ||
    json(spec) !== readFileSync(inside(dir, 'scene.json'), 'utf8')
  )
    throw Error('Cena divergente')
  stateCheck(spec, job.metrics)
  if (json(outputs(dir, spec)) !== json(job.outputs)) throw Error('Hash divergente')
  inspect(inside(dir, 'preview.mp4'), spec)
  return { id, gate: job.gate }
}
export async function execute(renderer: Renderer) {
  const id = randomUUID(),
    dir = join(outputRoot(), id)
  mkdirSync(dir)
  const scene = smoke(renderer),
    start = performance.now()
  const sourceFiles = [
    'package-lock.json',
    'apps/cli/main.ts',
    'apps/cli/contracts.ts',
    'apps/cli/tools.ts',
    'apps/cli/jobs.ts',
    renderer === 'three' ? 'integrations/three/smoke.html' : 'integrations/blender/smoke.py',
  ]
  const environment = doctor()
  const code = digest(sourceFiles.map((f) => digest(readFileSync(f))).join(''))
  const inputHash = digest(
    json({ scene, code, programs: environment.programs, packages: environment.packages }),
  )
  const job: JobManifest = {
    id,
    scene,
    code,
    inputHash,
    created: new Date().toISOString(),
    environment,
    gate: { technical: 'pending', visual: 'pending', author: 'pending' },
  }
  const save = () => writeFileSync(join(dir, 'job.json'), json(job))
  save()
  try {
    const missing = environment.missing.filter((name) =>
      ['ajv', ...(renderer === 'three' ? ['chrome', 'three'] : ['blender'])].includes(name),
    )
    if (missing.length) throw Error('Dependências ausentes: ' + missing.join(', '))
    await validate(scene)
    writeFileSync(join(dir, 'scene.json'), json(scene))
    job.metrics = await adapters[renderer](dir, scene)
    stateCheck(scene, job.metrics)
    job.after = memory()
    save()
    if (environment.missing.some((x) => ['ffmpeg', 'ffprobe'].includes(x)))
      throw Error('FFmpeg ou FFprobe ausente')
    const file = join(dir, 'preview.mp4')
    run(tools.ffmpeg, [
      '-v',
      'error',
      '-xerror',
      '-nostdin',
      '-framerate',
      '24',
      '-i',
      join(dir, '%04d.png'),
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,colorspace=iall=bt709:itrc=srgb:all=bt709:range=tv',
      '-c:v',
      'libx264',
      '-crf',
      '16',
      '-x264-params',
      'colorprim=bt709:transfer=bt709:colormatrix=bt709',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-an',
      file,
    ])
    writeFileSync(join(dir, 'probe.json'), json(inspect(file, scene)))
    job.outputs = outputs(dir, scene)
    if (new Set(job.outputs.slice(2).map((x) => x.sha256)).size < 2) throw Error('Quadros constantes')
    job.gate.technical = 'passed'
    save()
    return await verify(id)
  } catch (err) {
    job.gate.technical = 'failed'
    job.error = String(err)
    throw Error(id + ' ' + job.error)
  } finally {
    job.elapsedMs = performance.now() - start
    save()
  }
}
