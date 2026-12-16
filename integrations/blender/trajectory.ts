// Coordenadas de mundo Blender, em metros. O eixo Z aponta para cima.
export type Position = [number, number, number]
export type Drop = { id: string; release: number; origin: Position }

function seconds(frame: number, release: number, fps: number) {
  if (![frame, release, fps].every(Number.isSafeInteger) || frame < 0 || release < 0 || fps < 1)
    throw Error('Tempo de queda inválido')
  return Math.max(0, frame - release) / fps
}

export function position(drop: Drop, frame: number, fps: number): Position {
  const t = seconds(frame, drop.release, fps)
  const [x, y, z] = drop.origin
  return [x, y, z - 0.5 * 9.81 * t * t]
}

// Lê centros efetivamente avaliados pelo Blender, inclusive após saírem do campo.
export function verifyMotion(drops: Drop[], frames: Record<string, Position>[], fps: number) {
  if (!drops.length || !frames.length || new Set(drops.map(d => d.id)).size !== drops.length)
    throw Error('Amostras ausentes ou identificadores repetidos')
  for (const drop of drops) {
    if (drop.release >= frames.length - 1) throw Error('Sem amostra após soltura')
    for (const [i, frame] of frames.entries()) {
      const expected = position(drop, i, fps)
      const p = frame[drop.id]
      if (!p || p.length !== 3 || expected.some((v,k) =>
        !Number.isFinite(v) || !Number.isFinite(p[k]) || Math.abs(p[k] - v) > 0.0001))
        throw Error('Trajetória divergente no quadro ' + i + ' em ' + drop.id)
      if (i > drop.release && p[2] >= frames[i-1][drop.id][2])
        throw Error('Perda de material revertida')
    }
  }
}
