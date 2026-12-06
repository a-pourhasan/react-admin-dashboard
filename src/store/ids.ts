let fallbackSequence = 0

export function createRecordId(prefix: string) {
  const randomUUID = globalThis.crypto?.randomUUID
  if (randomUUID) return `${prefix}-${randomUUID.call(globalThis.crypto)}`

  fallbackSequence += 1
  return `${prefix}-${Date.now().toString(36)}-${fallbackSequence.toString(36)}`
}
