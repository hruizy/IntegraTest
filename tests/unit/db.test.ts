import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { expect, it } from 'vitest'

it('obre una base de la versió 1 sense perdre dades', async () => {
  const old = new Dexie('integratest3')
  old.version(1).stores({ profiles: 'id', notes: '[pid+id], pid', queue: '[pid+id], pid' })
  await old.table('profiles').put({ id: 'p', name: 'Prova' })
  await old.table('notes').put({ pid: 'p', id: 'n', title: 'Nota' })
  old.close()
  const { db, rows } = await import('../../src/data/db')
  expect(await rows('notes', 'p')).toEqual([{ id: 'n', title: 'Nota' }])
  expect(db.tables.map((t) => t.name)).not.toContain('queue')
  expect((await db.profiles.get('p'))?.name).toBe('Prova')
})
