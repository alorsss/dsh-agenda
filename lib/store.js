/**
 * Agenda store — the single JSON document behind the sidebar panel, the HTTP bridge,
 * the agent tools and the iCalendar feed.
 *
 * The file lives outside any workspace so every session and the browser panel see the
 * same data: `$DSH_AGENDA_HOME/agenda.json`, defaulting to `$DSH_HOME/agenda/agenda.json`
 * (`~/.dsh/agenda/agenda.json`).
 *
 * Writes are atomic: a sibling `.tmp` file is written and renamed over the document, so a
 * reader never observes a half-written JSON body.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const KINDS = ['agenda', 'workorder']
export const STATUSES = ['todo', 'doing', 'done']
export const PRIORITIES = ['low', 'normal', 'high', 'urgent']
export const MAX_TITLE = 200
export const MAX_NOTES = 8000

/** Root directory of the agenda document. */
export function dataRoot() {
  const home = process.env.DSH_AGENDA_HOME
    || path.join(process.env.DSH_HOME || path.join(os.homedir(), '.dsh'), 'agenda')
  return home
}

/** Absolute path of the JSON document. */
export function dataFile() {
  return path.join(dataRoot(), 'agenda.json')
}

/** A fresh empty document. */
export function emptyState() {
  return { version: 1, updatedAt: new Date().toISOString(), items: [], daily: [], dailyDone: {} }
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Normalize one recurring daily task. */
function normalizeDaily(input, previous) {
  if (!isRecord(input)) return null
  const title = clampText(input.title ?? previous?.title, 120)
  if (title.length === 0) return null
  const now = new Date().toISOString()
  return {
    id: clampText(input.id ?? previous?.id, 80) || `dy_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    title,
    createdAt: previous?.createdAt ?? (typeof input.createdAt === 'string' ? input.createdAt : now),
    updatedAt: now,
  }
}

/** Keep only `YYYY-MM-DD -> [known daily ids]` entries. */
function normalizeDailyDone(raw, ids) {
  if (!isRecord(raw)) return {}
  const known = new Set(ids)
  const out = {}
  for (const [day, value] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(value)) continue
    const kept = [...new Set(value.filter((id) => typeof id === 'string' && known.has(id)))]
    if (kept.length > 0) out[day] = kept
  }
  return out
}

/** Normalize whatever is on disk into a usable document without throwing. */
export function normalizeState(raw) {
  if (!isRecord(raw)) return emptyState()
  const items = Array.isArray(raw.items) ? raw.items.map((item) => normalizeItem(item)).filter(Boolean) : []
  const daily = Array.isArray(raw.daily) ? raw.daily.map((entry) => normalizeDaily(entry)).filter(Boolean) : []
  const dailyDone = normalizeDailyDone(raw.dailyDone, daily.map((entry) => entry.id))
  return {
    version: 1,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    items,
    daily,
    dailyDone,
  }
}

/** Read the document; a missing or corrupt file yields an empty document. */
export function loadState(file = dataFile()) {
  try {
    const text = fs.readFileSync(file, 'utf8')
    return normalizeState(JSON.parse(text))
  } catch {
    return emptyState()
  }
}

/** Write the document atomically, creating the directory when needed. */
export function saveState(state, file = dataFile()) {
  const dailyDone = isRecord(state.dailyDone) ? state.dailyDone : {}
  const keptDays = Object.keys(dailyDone).sort().reverse().slice(0, 400)
  const next = {
    ...state,
    version: 1,
    updatedAt: new Date().toISOString(),
    daily: Array.isArray(state.daily) ? state.daily : [],
    dailyDone: Object.fromEntries(keptDays.map((day) => [day, dailyDone[day]])),
  }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`
  fs.writeFileSync(tmp, `${JSON.stringify(next, null, 2)}\n`, 'utf8')
  fs.renameSync(tmp, file)
  return next
}

/** New document-item identifier. */
export function newId() {
  return `ag_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function clampText(value, max) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

function oneOf(value, allowed) {
  return allowed.includes(value) ? value : undefined
}

/** `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm`; anything else becomes `''`. */
export function normalizeWhen(value) {
  if (typeof value !== 'string') return ''
  const text = value.trim()
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (dateOnly) return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}`
  const dateTime = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(text)
  if (dateTime) return `${dateTime[1]}-${dateTime[2]}-${dateTime[3]}T${dateTime[4]}:${dateTime[5]}`
  const parsed = new Date(text)
  if (Number.isNaN(parsed.getTime())) return ''
  const pad = (number) => String(number).padStart(2, '0')
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`
}

function normalizeProgress(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 0
  return Math.max(0, Math.min(100, Math.round(number)))
}

function normalizeRemind(value) {
  if (value === null || value === undefined || value === '' || value === 'none') return null
  const number = Number(value)
  if (!Number.isFinite(number) || number < 0) return null
  return Math.min(10080, Math.round(number))
}

function normalizeColor(value) {
  const text = typeof value === 'string' ? value.trim() : ''
  return /^#[0-9a-fA-F]{6}$/.test(text) ? text.toLowerCase() : ''
}

/**
 * Coerce one stored or caller-supplied item into the canonical shape.
 * @param input - raw item.
 * @param previous - the stored item being updated, when any.
 * @returns the canonical item, or `null` when a new item has no usable title.
 */
export function normalizeItem(input, previous) {
  if (!isRecord(input)) return null
  const title = clampText(input.title ?? previous?.title, MAX_TITLE)
  if (title.length === 0) return null
  const kind = oneOf(input.kind, KINDS) ?? previous?.kind ?? 'agenda'
  const status = oneOf(input.status, STATUSES) ?? previous?.status ?? 'todo'
  const priority = oneOf(input.priority, PRIORITIES) ?? previous?.priority ?? 'normal'
  const start = normalizeWhen(input.start ?? previous?.start ?? '')
  const allDay = input.allDay === undefined ? Boolean(previous?.allDay) : Boolean(input.allDay)
  let end = normalizeWhen(input.end ?? previous?.end ?? '')
  if (end && start && end < start) end = ''
  const now = new Date().toISOString()
  const notes = clampText(input.notes ?? previous?.notes, MAX_NOTES)
  const category = clampText(input.category ?? previous?.category, 60)
  const workOrderIn = isRecord(input.workOrder) ? input.workOrder : {}
  const previousOrder = isRecord(previous?.workOrder) ? previous.workOrder : {}
  const workOrder = kind === 'workorder'
    ? {
        code: clampText(workOrderIn.code ?? previousOrder.code, 60),
        assignee: clampText(workOrderIn.assignee ?? previousOrder.assignee, 60),
        project: clampText(workOrderIn.project ?? previousOrder.project, 120),
        customer: clampText(workOrderIn.customer ?? previousOrder.customer, 120),
        progress: normalizeProgress(workOrderIn.progress ?? previousOrder.progress ?? 0),
      }
    : undefined
  const uid = clampText(input.uid ?? previous?.uid, 200)
  const source = clampText(input.source ?? previous?.source, 20)
  return {
    id: clampText(input.id ?? previous?.id, 80) || newId(),
    kind,
    title,
    notes,
    start,
    end,
    allDay: allDay || (start.length === 10),
    status,
    priority,
    category,
    color: normalizeColor(input.color ?? previous?.color),
    remindMinutes: normalizeRemind(input.remindMinutes ?? previous?.remindMinutes),
    workOrder,
    uid: uid || undefined,
    source: source || undefined,
    createdAt: previous?.createdAt ?? (typeof input.createdAt === 'string' ? input.createdAt : now),
    updatedAt: now,
  }
}

function sortItems(items) {
  return [...items].sort((left, right) => {
    const a = left.start || '9999-12-31'
    const b = right.start || '9999-12-31'
    if (a !== b) return a < b ? -1 : 1
    const rank = { done: 2, doing: 0, todo: 1 }
    return (rank[left.status] ?? 3) - (rank[right.status] ?? 3)
  })
}

function cloneState(state) {
  return {
    ...state,
    items: sortItems(state.items),
    daily: Array.isArray(state.daily) ? [...state.daily] : [],
    dailyDone: isRecord(state.dailyDone) ? { ...state.dailyDone } : {},
  }
}

/**
 * Apply one mutation to a document.
 * Supported ops: `add`, `update`, `delete`, `status`, `import`, `replace`, `clear`,
 * plus `dailyAdd`, `dailyUpdate`, `dailyDelete`, `dailyToggle`.
 * @param state - current document.
 * @param op - `{ op, item?, id?, patch?, items?, title?, date? }`.
 * @returns `{ ok: true, state, result }` or `{ ok: false, error }`.
 */
export function applyOp(state, op) {
  if (!isRecord(op) || typeof op.op !== 'string') return { ok: false, error: 'invalid-op' }
  const items = [...state.items]
  const daily = Array.isArray(state.daily) ? [...state.daily] : []
  const dailyDone = isRecord(state.dailyDone) ? { ...state.dailyDone } : {}
  switch (op.op) {
    case 'add': {
      const item = normalizeItem(isRecord(op.item) ? op.item : {})
      if (!item) return { ok: false, error: 'title-required' }
      items.push(item)
      return { ok: true, state: cloneState({ ...state, items }), result: { id: item.id, item } }
    }
    case 'update': {
      const index = items.findIndex((entry) => entry.id === op.id)
      if (index < 0) return { ok: false, error: 'not-found' }
      const merged = { ...items[index], ...(isRecord(op.patch) ? op.patch : {}) }
      const item = normalizeItem(merged, items[index])
      if (!item) return { ok: false, error: 'title-required' }
      items[index] = item
      return { ok: true, state: cloneState({ ...state, items }), result: { id: item.id, item } }
    }
    case 'status': {
      const index = items.findIndex((entry) => entry.id === op.id)
      if (index < 0) return { ok: false, error: 'not-found' }
      const status = oneOf(op.status, STATUSES)
      if (!status) return { ok: false, error: 'invalid-status' }
      const current = items[index]
      const patch = { ...current, status }
      if (status === 'done' && current.kind === 'workorder') {
        patch.workOrder = { ...current.workOrder, progress: 100 }
      }
      const item = normalizeItem(patch, current)
      items[index] = item
      return { ok: true, state: cloneState({ ...state, items }), result: { id: item.id, item } }
    }
    case 'delete': {
      const index = items.findIndex((entry) => entry.id === op.id)
      if (index < 0) return { ok: false, error: 'not-found' }
      const [removed] = items.splice(index, 1)
      return { ok: true, state: cloneState({ ...state, items }), result: { id: removed.id, removed: true } }
    }
    case 'import': {
      const incoming = Array.isArray(op.items) ? op.items : []
      const byUid = new Set(items.map((entry) => entry.uid).filter(Boolean))
      const bySignature = new Set(items.map((entry) => `${entry.title}|${entry.start}`))
      let added = 0
      let skipped = 0
      for (const raw of incoming) {
        const candidate = normalizeItem({ ...raw, source: raw?.source || 'import' })
        if (!candidate) {
          skipped++
          continue
        }
        if (candidate.uid && byUid.has(candidate.uid)) {
          skipped++
          continue
        }
        const signature = `${candidate.title}|${candidate.start}`
        if (!candidate.uid && bySignature.has(signature)) {
          skipped++
          continue
        }
        items.push(candidate)
        if (candidate.uid) byUid.add(candidate.uid)
        bySignature.add(signature)
        added++
      }
      return {
        ok: true,
        state: cloneState({ ...state, items }),
        result: { added, skipped, total: items.length },
      }
    }
    case 'replace': {
      const list = Array.isArray(op.items) ? op.items : []
      const normalized = list.map((entry) => normalizeItem(entry)).filter(Boolean)
      return { ok: true, state: cloneState({ ...state, items: normalized }), result: { total: normalized.length } }
    }
    case 'dailyAdd': {
      const task = normalizeDaily({ title: op.title })
      if (!task) return { ok: false, error: 'title-required' }
      daily.push(task)
      return { ok: true, state: cloneState({ ...state, items, daily, dailyDone }), result: { id: task.id, task } }
    }
    case 'dailyUpdate': {
      const index = daily.findIndex((entry) => entry.id === op.id)
      if (index < 0) return { ok: false, error: 'not-found' }
      const task = normalizeDaily({ ...daily[index], title: op.title }, daily[index])
      if (!task) return { ok: false, error: 'title-required' }
      daily[index] = task
      return { ok: true, state: cloneState({ ...state, items, daily, dailyDone }), result: { id: task.id, task } }
    }
    case 'dailyDelete': {
      const index = daily.findIndex((entry) => entry.id === op.id)
      if (index < 0) return { ok: false, error: 'not-found' }
      const [removed] = daily.splice(index, 1)
      for (const [day, ids] of Object.entries(dailyDone)) {
        if (Array.isArray(ids) && ids.includes(removed.id)) {
          dailyDone[day] = ids.filter((id) => id !== removed.id)
          if (dailyDone[day].length === 0) delete dailyDone[day]
        }
      }
      return { ok: true, state: cloneState({ ...state, items, daily, dailyDone }), result: { id: removed.id, removed: true } }
    }
    case 'dailyToggle': {
      const task = daily.find((entry) => entry.id === op.id)
      if (!task) return { ok: false, error: 'not-found' }
      const day = typeof op.date === 'string' ? op.date : ''
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { ok: false, error: 'invalid-date' }
      const done = new Set(Array.isArray(dailyDone[day]) ? dailyDone[day] : [])
      if (done.has(task.id)) done.delete(task.id)
      else done.add(task.id)
      if (done.size > 0) dailyDone[day] = [...done]
      else delete dailyDone[day]
      return {
        ok: true,
        state: cloneState({ ...state, items, daily, dailyDone }),
        result: { id: task.id, date: day, done: done.has(task.id) },
      }
    }
    case 'clear':
      return {
        ok: true,
        state: cloneState({ ...state, items: [], daily: [], dailyDone: {} }),
        result: { cleared: state.items.length },
      }
    default:
      return { ok: false, error: 'unknown-op' }
  }
}

/** Read, mutate and persist in one step. */
export function mutate(op, file = dataFile()) {
  const current = loadState(file)
  const outcome = applyOp(current, op)
  if (!outcome.ok) return outcome
  outcome.state = saveState(outcome.state, file)
  return outcome
}

/** Day key (`YYYY-MM-DD`) of an item, or `''`. */
export function dayOf(item) {
  if (!item || typeof item.start !== 'string' || item.start.length < 10) return ''
  return item.start.slice(0, 10)
}

/** Whether an open item's day is before `today`. */
export function isOverdue(item, today) {
  if (!item || item.status === 'done') return false
  const day = dayOf(item)
  return day !== '' && day < today
}

/** Build counts used by the panel, tools and tests. */
export function summarize(state, today) {
  const items = state.items
  const open = items.filter((item) => item.status !== 'done')
  const daily = Array.isArray(state.daily) ? state.daily : []
  const doneToday = new Set(Array.isArray(state.dailyDone?.[today]) ? state.dailyDone[today] : [])
  return {
    total: items.length,
    agenda: items.filter((item) => item.kind === 'agenda').length,
    workorder: items.filter((item) => item.kind === 'workorder').length,
    todo: items.filter((item) => item.status === 'todo').length,
    doing: items.filter((item) => item.status === 'doing').length,
    done: items.filter((item) => item.status === 'done').length,
    today: items.filter((item) => dayOf(item) === today).length,
    overdue: open.filter((item) => isOverdue(item, today)).length,
    daily: daily.length,
    dailyDone: daily.filter((task) => doneToday.has(task.id)).length,
  }
}
