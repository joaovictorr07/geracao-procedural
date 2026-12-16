import { readFileSync, realpathSync, statSync, lstatSync, mkdirSync } from 'node:fs'
import { resolve, relative, isAbsolute, sep } from 'node:path'
import { createHash } from 'node:crypto'

export function inside(root: string, path: string) {
  const check = (p: string) => {
    const rel = relative(realpathSync(root), p)
    if (
      isAbsolute(rel) ||
      rel === '..' ||
      rel.startsWith('..' + sep) ||
      rel.split(sep).some((s) => s.includes(':'))
    )
      throw Error('Caminho fora da raiz autorizada')
    return p
  }
  return check(realpathSync(check(resolve(root, path))))
}
export function outputRoot() {
  const dir = resolve('renders')
  mkdirSync(dir, { recursive: true })
  if (lstatSync(dir).isSymbolicLink()) throw Error('Saída indireta')
  return inside(process.cwd(), 'renders')
}
export function digest(data: string | Buffer) {
  return createHash('sha256').update(data).digest('hex')
}
export function sampleAt(frame: number, fps: { num: number; den: number }, hz: number) {
  if (
    ![frame, fps.num, fps.den, hz].every(Number.isSafeInteger) ||
    frame < 0 ||
    fps.num <= 0 ||
    fps.den <= 0 ||
    hz <= 0
  )
    throw Error('Tempo inválido')
  const n = BigInt(frame) * BigInt(hz) * BigInt(fps.den),
    d = BigInt(fps.num)
  return (2n * n + d) / (2n * d)
}
export type Renderer = 'three' | 'blender'
export type SceneSpec = {
  schemaVersion: 1
  sceneId: string
  renderer: Renderer
  seed: number
  video: { width: number; height: number; fps: { num: number; den: number }; durationFrames: number }
  timeline: { events: { frame: number; type: 'turn' }[] }
  assets: string[]
  parameters: { turns: number }
}
export const smoke = (renderer: Renderer): SceneSpec => ({
  schemaVersion: 1,
  sceneId: 'neutral-cube',
  renderer,
  seed: 0,
  video: { width: 320, height: 180, fps: { num: 24, den: 1 }, durationFrames: 12 },
  timeline: { events: [] },
  assets: [],
  parameters: { turns: 0.25 },
})
const integer = (minimum = 1, maximum = 1000000) => ({ type: 'integer', minimum, maximum })
const object = (properties: Record<string, unknown>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})
const parameters = object({ turns: { type: 'number', minimum: 0, maximum: 10 } })
export const schema = object({
  schemaVersion: { const: 1 },
  sceneId: { const: 'neutral-cube' },
  renderer: { enum: ['three', 'blender'] },
  seed: integer(0, 4294967295),
  video: object({
    width: integer(2, 8192),
    height: integer(2, 8192),
    fps: object({ num: integer(), den: integer() }),
    durationFrames: integer(),
  }),
  timeline: object({
    events: { type: 'array', items: object({ frame: integer(0), type: { const: 'turn' } }) },
  }),
  assets: { type: 'array', uniqueItems: true, items: { type: 'string', pattern: '^[a-z0-9_-]{1,64}$' } },
  parameters,
})
export async function validate(data: unknown): Promise<SceneSpec> {
  const { Ajv } = await import('ajv')
  const ajv = new Ajv({ strict: true })
  if (!ajv.validate<SceneSpec>(schema, data)) throw Error(ajv.errorsText())
  const { width, height, durationFrames } = data.video
  if (width % 2 || height % 2 || data.timeline.events.some((e) => e.frame >= durationFrames))
    throw Error('Dimensão ímpar ou evento fora da cena')
  if (data.assets.length) throw Error('A cena neutra não admite recursos externos')
  return data
}
export function readScene(path: string) {
  const file = inside(process.cwd(), path)
  if (
    relative(process.cwd(), file)
      .split(sep)
      .some((s) => s.startsWith('.') || s === 'node_modules')
  )
    throw Error('Área reservada')
  if (!file.endsWith('.json') || statSync(file).size > 1000000) throw Error('Manifesto JSON inválido')
  return JSON.parse(readFileSync(file, 'utf8'))
}
