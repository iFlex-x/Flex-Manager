/** ISO → مقدار مورد انتظار input[type=datetime-local] (زمان محلی) */
export function toLocalInput(iso?: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

export function nowLocalInput(): string {
  return toLocalInput(new Date().toISOString())
}

/** مقدار input محلی → ISO معتبر */
export function fromLocalInput(value: string): string {
  if (!value) return new Date().toISOString()
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
}
