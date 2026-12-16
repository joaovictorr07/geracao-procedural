import {
  readdirSync,
  realpathSync,
  readFileSync,
  statSync,
  mkdirSync,
  writeFileSync,
  createReadStream,
  lstatSync,
} from 'node:fs'
import { resolve, join, posix } from 'node:path'
import { createHash } from 'node:crypto'

const source = realpathSync(process.argv[2] || '')
const dest = resolve('.private')
if (
  !process.argv[2] ||
  source.toLowerCase() === dest.toLowerCase() ||
  dest.toLowerCase().startsWith(source.toLowerCase() + '/') ||
  dest.toLowerCase().startsWith(source.toLowerCase() + '\\')
)
  throw Error('Informe uma raiz externa')
mkdirSync(dest, { recursive: true })
if (lstatSync(dest).isSymbolicLink()) throw Error('Destino indireto')
const files: { path: string; bytes: number; sha256: string }[] = []
const dirs: string[] = [],
  skipped: string[] = []
async function visit(dir: string) {
  for (const entry of readdirSync(join(source, dir), { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  )) {
    const path = posix.join(dir, entry.name)
    if (entry.isSymbolicLink() || ['.git', 'node_modules'].includes(entry.name)) {
      skipped.push(path)
      continue
    }
    if (entry.isDirectory()) {
      dirs.push(path)
      await visit(path)
      continue
    }
    if (!entry.isFile()) {
      skipped.push(path)
      continue
    }
    const full = join(source, path),
      before = statSync(full),
      hash = createHash('sha256')
    for await (const chunk of createReadStream(full)) hash.update(chunk)
    const after = statSync(full)
    if (before.size !== after.size || before.mtimeMs !== after.mtimeMs)
      throw Error('Fonte alterada durante leitura')
    files.push({ path, bytes: before.size, sha256: hash.digest('hex') })
  }
}
await visit('')
type Old = { path?: string; source?: string; destination?: string; sha256: string }
const reports = files
  .filter((f) => /\/INVENTARIO_(FINAL|ANTES_LIMPEZA)\.json$/i.test(f.path))
  .map((f) => {
    const data = JSON.parse(readFileSync(join(source, f.path), 'utf8').replace(/^\uFEFF/, ''))
    const old: Old[] = Array.isArray(data) ? data : data.files
    const base = posix.dirname(posix.dirname(f.path))
    const known = new Set<string>()
    const results = old.map((row) => {
      const name = row.path || row.source
      if (!name || !row.sha256) throw Error('Inventário sem caminho ou hash')
      const path = posix.join(base, name.replaceAll('\\', '/'))
      known.add(path)
      const now = files.find((x) => x.path === path)
      const matches = files.filter((x) => x.sha256 === row.sha256.toLowerCase()).map((x) => x.path)
      const status = matches.includes(path)
        ? 'igual'
        : now
          ? 'alterado'
          : matches.length
            ? 'mesmo hash em outro caminho'
            : 'ausente'
      return { path, status, matches }
    })
    const totals: Record<string, number> = {}
    for (const r of results) totals[r.status] = (totals[r.status] ?? 0) + 1
    const extras = files
      .filter((x) => x.path.startsWith(base + '/') && !known.has(x.path) && x.path !== f.path)
      .map((x) => x.path)
    return { inventory: f.path, results, totals, extras }
  })
const created = new Date().toISOString()
writeFileSync(
  join(dest, 'inventory-' + Date.now() + '.json'),
  JSON.stringify({ created, source, dirs, files, skipped, reports }, null, 2),
  { flag: 'wx' },
)
console.log({ files: files.length, dirs: dirs.length, skipped: skipped.length })
for (const r of reports) console.log(r.totals, 'fora do inventário', r.extras.length)
