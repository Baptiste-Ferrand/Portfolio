const NBSP = '\u00a0'

/**
 * Pose les espaces insécables du français (avant : ; ? !, à l'intérieur des « » et dans les milliers)
 * dans tous les textes d'une structure. Les URL sont laissées telles quelles.
 */
export function frenchSpacing<T>(value: T): T {
  if (typeof value === 'string') {
    if (/^https?:/.test(value)) return value
    return value
      .replace(/ ([:;?!»])/g, `${NBSP}$1`)
      .replace(/« /g, `«${NBSP}`)
      .replace(/(\d) (?=\d{3}\b)/g, `$1${NBSP}`) as T
  }
  if (Array.isArray(value)) return value.map((item) => frenchSpacing(item)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, frenchSpacing(item)]),
    ) as T
  }
  return value
}
