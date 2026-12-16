import { execFileSync, spawn } from 'node:child_process'
import { existsSync, statfsSync, accessSync, constants, readFileSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createRequire } from 'node:module'
import { freemem, totalmem, release } from 'node:os'
import type { SceneSpec } from './contracts.ts'
import { outputRoot } from './contracts.ts'

const require = createRequire(import.meta.url)
const local = (name: string, path: string) => process.env['STUDIO_' + name] || resolve('.tools', path)
export const tools = {
  chrome: local('CHROME', 'C:/Program Files/Google/Chrome/Application/chrome.exe'),
  blender: local('BLENDER', 'blender-4.5.18-windows-x64/blender.exe'),
  ffmpeg: local('FFMPEG', 'ffmpeg-9.1-essentials_build/bin/ffmpeg.exe'),
  ffprobe: local('FFPROBE', 'ffmpeg-9.1-essentials_build/bin/ffprobe.exe'),
}
export function run(file: string, args: string[], timeout = 20000) {
  return execFileSync(file, args, {
    encoding: 'utf8',
    timeout,
    windowsHide: true,
    maxBuffer: 4000000,
  }).trim()
}
function tryRead(fn: () => string) {
  try {
    return fn()
  } catch {
    return null
  }
}
export function memory() {
  const gpu = tryRead(() =>
    run(
      'nvidia-smi',
      ['--query-gpu=name,driver_version,memory.used,memory.total', '--format=csv,noheader'],
      3000,
    ),
  )
  return { hostUsed: totalmem() - freemem(), gpu }
}
export function doctor() {
  const root = outputRoot(),
    disk = statfsSync(root)
  accessSync(root, constants.W_OK)
  const programs = Object.entries(tools).map(([name, file]) => {
    const version = existsSync(file)
      ? tryRead(() =>
          name === 'chrome'
            ? execFileSync(
                'powershell.exe',
                [
                  '-NoProfile',
                  '-Command',
                  '(Get-Item -LiteralPath ([Console]::In.ReadToEnd())).VersionInfo.ProductVersion',
                ],
                { input: file, encoding: 'utf8', windowsHide: true, timeout: 10000 },
              ).trim()
            : run(file, [name === 'blender' ? '--version' : '-version']).split(/\r?\n/)[0],
        )
      : null
    return { name, file, version }
  })
  const packages = ['ajv', 'three', 'typescript', '@types/node'].map((name) => ({
    name,
    version: tryRead(
      () => JSON.parse(readFileSync(resolve('node_modules', name, 'package.json'), 'utf8')).version,
    ),
  }))
  return {
    node: process.version,
    nodePath: process.execPath,
    npm: process.env.npm_config_user_agent,
    os: release(),
    programs,
    packages,
    freeBytes: disk.bavail * disk.bsize,
    ram: totalmem(),
    ...memory(),
    graphics: 'Confirmar WebGL 2 e EEVEE nos smokes. Memória é do sistema inteiro.',
    missing: [...programs, ...packages].filter((p) => !p.version).map((p) => p.name),
  }
}
export type Metrics = { times: number[]; angles: number[]; gpu: string; engine: string; color: string }
export type RendererAdapter = (dir: string, spec: SceneSpec) => Promise<Metrics>
export const blender: RendererAdapter = async (dir) => {
  const log = run(
    tools.blender,
    [
      '--background',
      '--factory-startup',
      '--disable-autoexec',
      '--python-exit-code',
      '1',
      '--python',
      resolve('integrations/blender/smoke.py'),
      '--',
      dir,
    ],
    600000,
  )
  writeFileSync(join(dir, 'blender.log'), log)
  return JSON.parse(readFileSync(join(dir, 'engine.json'), 'utf8'))
}
export const three: RendererAdapter = async (dir, spec) => {
  const build = resolve(require.resolve('three'), '..')
  const routes = new Map([
    ['/', ['text/html', readFileSync('integrations/three/smoke.html')]],
    ['/scene', ['application/json', Buffer.from(JSON.stringify(spec))]],
    ...['three.module.js', 'three.core.js'].map((name): [string, [string, Buffer]] => [
      '/' + name,
      ['text/javascript', readFileSync(join(build, name))],
    ]),
  ] as [string, [string, Buffer]][])
  const done = Promise.withResolvers<Metrics>()
  let origin = ''
  const server = createServer(async (req, res) => {
    try {
      if ('http://' + req.headers.host !== origin) {
        res.writeHead(403).end()
        return
      }
      const item = routes.get(req.url || '')
      if (req.method === 'GET' && item) {
        res.writeHead(200, { 'Content-Type': item[0] }).end(item[1])
        return
      }
      if (req.method !== 'POST' || req.url !== '/done' || req.headers.origin !== origin) {
        res.writeHead(404).end()
        return
      }
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 6000000) throw Error('Captura excedeu limite')
      }
      const { frames, error, ...metrics } = JSON.parse(body)
      if (error) throw Error(error)
      if (frames.length !== spec.video.durationFrames) throw Error('Captura incompleta')
      frames.forEach((data: string, i: number) =>
        writeFileSync(join(dir, String(i).padStart(4, '0') + '.png'), Buffer.from(data, 'base64')),
      )
      res.end('ok')
      done.resolve(metrics)
    } catch (err) {
      res.writeHead(400).end()
      done.reject(err)
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Servidor indisponível')
  origin = 'http://127.0.0.1:' + address.port
  const chrome = spawn(
    tools.chrome,
    [
      '--headless',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-extensions',
      '--user-data-dir=' + join(dir, 'profile'),
      origin,
    ],
    { windowsHide: true, stdio: 'ignore' },
  )
  chrome.on('error', done.reject)
  chrome.on('exit', (code) => done.reject(Error('Chrome encerrou antes da captura ' + code)))
  const timer = setTimeout(() => done.reject(Error('Tempo de captura excedido')), 60000)
  try {
    return await done.promise
  } finally {
    clearTimeout(timer)
    chrome.kill()
    server.closeAllConnections()
    server.close()
  }
}
