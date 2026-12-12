// Standalone smoke test: store, ICS round-trip, and tool-schema acceptance.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { applyOp, emptyState, summarize } from '../lib/store.js'
import { parseICS, toICS } from '../lib/ics.js'
import { tools } from '../lib/index.js'

const dir = mkdtempSync(join(tmpdir(), 'dsh-agenda-test-'))
process.env.DSH_AGENDA_HOME = dir

const start = emptyState()
let outcome = applyOp(start, {
  op: 'add',
  item: {
    kind: 'agenda',
    title: '产品评审',
    start: '2026-11-15T09:30',
    category: '会议',
    priority: 'high',
    color: '#16a34a',
    remindMinutes: 30,
  },
})
assert.equal(outcome.ok, true)
const agendaId = outcome.result.id
assert.equal(outcome.state.items.length, 1)

outcome = applyOp(outcome.state, {
  op: 'add',
  item: {
    kind: 'workorder',
    title: '修复登录异常',
    start: '2026-11-15',
    status: 'doing',
    workOrder: { code: 'WO-1024', assignee: '张三', project: '门户', progress: 40 },
  },
})
assert.equal(outcome.ok, true)
const orderId = outcome.result.id
assert.equal(outcome.result.item.workOrder.progress, 40)

outcome = applyOp(outcome.state, {
  op: 'update',
  id: orderId,
  patch: { workOrder: { progress: 70 }, status: 'doing' },
})
assert.equal(outcome.ok, true)
assert.equal(outcome.result.item.workOrder.progress, 70)
assert.equal(outcome.result.item.workOrder.code, 'WO-1024', 'partial workOrder keeps other fields')
assert.equal(outcome.result.item.color, '', 'no colour means the kind default')

const daily = applyOp(outcome.state, { op: 'dailyAdd', title: '晨间复盘' })
assert.equal(daily.ok, true)
const dailyId = daily.result.id
outcome = applyOp(daily.state, { op: 'dailyAdd', title: '喝水 2L' })
outcome = applyOp(outcome.state, { op: 'dailyToggle', id: dailyId, date: '2026-11-15' })
assert.equal(outcome.result.done, true)
assert.deepEqual(outcome.state.dailyDone['2026-11-15'], [dailyId])
outcome = applyOp(outcome.state, { op: 'dailyToggle', id: dailyId, date: '2026-11-15' })
assert.equal(outcome.result.done, false)
assert.equal(outcome.state.dailyDone['2026-11-15'], undefined)
outcome = applyOp(outcome.state, { op: 'dailyToggle', id: dailyId, date: '2026-11-15' })
outcome = applyOp(outcome.state, { op: 'dailyDelete', id: dailyId })
assert.equal(outcome.state.daily.length, 1)
assert.equal(outcome.state.dailyDone['2026-11-15'], undefined, 'deleting a task clears its checks')

const counts = summarize(outcome.state, '2026-11-15')
assert.deepEqual(counts, {
  total: 2, agenda: 1, workorder: 1, todo: 1, doing: 1, done: 0, today: 2, overdue: 0,
  daily: 1, dailyDone: 0,
})

const ics = toICS(outcome.state.items, { name: 'Test', now: new Date('2026-11-14T10:00:00Z') })
assert.match(ics, /BEGIN:VCALENDAR/)
assert.match(ics, /DTSTART:20261115T093000/)
assert.match(ics, /DTSTART;VALUE=DATE:20261115/)
assert.match(ics, /BEGIN:VALARM/)
assert.match(ics, /COLOR:#16a34a/)

const drafts = parseICS(ics)
assert.equal(drafts.length, 2)
const parsedAgenda = drafts.find((draft) => draft.title === '产品评审')
assert.equal(parsedAgenda.start, '2026-11-15T09:30')
assert.equal(parsedAgenda.color, '#16a34a')
const parsedOrder = drafts.find((draft) => draft.title === '修复登录异常')
assert.equal(parsedOrder.allDay, true)

outcome = applyOp(outcome.state, { op: 'import', items: drafts })
assert.equal(outcome.ok, true)
assert.equal(outcome.result.added, 2, 'uid-dedupe treats regenerated entries as new imports once')
outcome = applyOp(outcome.state, { op: 'import', items: drafts })
assert.equal(outcome.result.added, 0, 're-import is skipped')

// Every tool schema must pass the harness subset. Point DSH_TOOLS_SHARED at your
// installed @deepseek-ai/dsh-tools shared chunk to enable this cross-check; without
// it the suite still verifies the store, ICS round-trip and tool registration.
if (process.env.DSH_TOOLS_SHARED) {
  const shared = await import(process.env.DSH_TOOLS_SHARED)
  for (const tool of tools) {
    shared.l(tool.parameters)
    shared.l(tool.output.schema)
  }
}
assert.equal(tools.length, 6)

rmSync(dir, { recursive: true, force: true })
console.log(`ok: ${tools.length} tools, ics round-trip, store ops`)
