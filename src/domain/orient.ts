import { coords, required, rules, tagRules } from './orient-rules'
import { type Service, towns } from './resources'
import { norm } from './text'

export { coords }
export const AREAS = rules.map(([key, , title]) => ({ key, title }))
export interface Situation { town: string; areas: string[]; tags: string[] }

/** Detecta municipi, àmbits i perfil per paraules clau. No interpreta negacions ni urgències. */
export function analyseSituation(text: string, town = ''): Situation {
  const w = norm(text)
  return {
    town: town || Object.keys(towns).find((k) => ` ${w} `.includes(` ${norm(towns[k]).replace(/ de mar$/, '')} `)) || '',
    areas: rules.filter(([, re]) => re.test(w)).map(([k]) => k),
    tags: tagRules.filter(([re]) => re.test(w)).map(([, s]) => s),
  }
}

/** Fins a tres serveis per a un àmbit. */
export function suggest(ctx: Situation, area: string, all: Service[]): Service[] {
  const pref = rules.find((t) => t[0] === area)?.[3].split(' ') || []
  const rank = (r: Service) => {
    const k = r.kind || r.id
    return pref.includes(k) ? 30 - pref.indexOf(k) : 0
  }
  return all
    .filter(
      (r) =>
        (!required[r.id] || ctx.tags.includes(required[r.id])) && r.kind !== 'social' &&
        (!['jovocup', 'jov', 'tast', 'pfi'].includes(r.kind as string) || ctx.tags.includes('jove')) &&
        (!['sioas', 'marpi', 'moli'].includes(r.kind as string) || ctx.tags.includes('discap') || ctx.areas.includes('mental')) &&
        (!ctx.town || r.town === 'CAT' || r.town === 'ES' || r.town.includes(ctx.town)) &&
        ((r.personal && r.needs.split(' ').includes(area)) || pref.includes(r.id) || pref.includes(r.kind as string)),
    )
    .map((r): [Service, number] => [
      r,
      (r.town === ctx.town ? 17 : 0) + rank(r) +
        ctx.tags.reduce((n, t) => n + (r.id === t ? 100 : r.people.split(' ').includes(t) ? 18 : norm(r.title).includes(t) ? 55 : 0), 0),
    ])
    .sort((a, b) => b[1] - a[1])
    .map(([r]) => r)
    .filter((r, i, rows) => rows.findIndex((x) => x.group === r.group) === i)
    .slice(0, 3)
}

/** Distància en línia recta entre nuclis urbans, en quilòmetres. */
export function distance(a: string, b: string) {
  const [x, y] = coords[a]
  const [u, v] = coords[b]
  const r = Math.PI / 180
  return 12742 * Math.asin(Math.sqrt(Math.sin(((x - u) * r) / 2) ** 2 + Math.cos(x * r) * Math.cos(u * r) * Math.sin(((y - v) * r) / 2) ** 2))
}
