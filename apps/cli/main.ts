import { doctor } from './tools.ts'
import { execute, verify } from './jobs.ts'
import { readScene, validate } from './contracts.ts'

async function main() {
  const [cmd, flag, value, ...extra] = process.argv.slice(2)
  if (cmd === 'doctor' && !flag) {
    const report = doctor()
    if (report.missing.length) process.exitCode = 2
    return report
  }
  if (value && !extra.length) {
    if (cmd === 'validate' && flag === '--scene') return validate(readScene(value))
    if (cmd === 'smoke' && flag === '--renderer' && (value === 'three' || value === 'blender'))
      return execute(value)
    if (cmd === 'verify' && flag === '--job') return verify(value)
  }
  throw Error(
    'Use doctor | validate --scene arquivo.json | smoke --renderer three|blender | verify --job UUID',
  )
}
try {
  console.log(JSON.stringify(await main(), null, 2))
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err))
  process.exitCode = 1
}
