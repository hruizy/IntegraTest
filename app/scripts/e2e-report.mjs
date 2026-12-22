// Informe breu: una línia per prova fallida.
export default class {
  done = 0; bad = 0; groups = new Map()
  onTestEnd(test, r) {
    if (r.status === 'skipped') return
    this.done++
    if (r.status === test.expectedStatus) return
    this.bad++
    const clean = (s) => (s || '').replace(/\x1b\[[\d;]*m/g, '')
    const at = r.errors[0]?.location
    const text = clean(r.errors[0]?.message).split('\n').filter((l) => l.trim() && !/^[-+] (Expected|Received) |^\s*[-+]?\s*(Array )?[[\]]+,?$/.test(l)).slice(0, 9).join('\n   ').slice(0, 1100)
    const key = `${text}${at ? `\n   línia ${at.line}` : ''}`
    this.groups.set(key, [...(this.groups.get(key) || []), test.titlePath().slice(1).join(' › ')])
  }
  onEnd(r) {
    for (const [k, v] of this.groups) console.log(`✗ ${v.slice(0, 5).join('\n✗ ')}${v.length > 5 ? `\n  … i ${v.length - 5} més` : ''}\n   ${k}\n`)
    console.log(`${r.status}: ${this.done - this.bad} bé, ${this.bad} malament, ${Math.round(r.duration / 1000)} s`)
  }
}
