/** Faux digest d'image Docker, stable pour une version donnée. `seed` distingue les démonstrations. */
export function imageDigest(version: number, seed: number): string {
  const hash = ((version * 7919 + seed * 104729 + 48611) * 2654435761) % 4294967296
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 5)
}
