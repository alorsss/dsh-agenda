/**
 * dsh-agenda — host half.
 *
 * One profile plugin provides:
 *  - the JSON agenda document (`$DSH_HOME/agenda/agenda.json`),
 *  - a same-origin HTTP bridge for the sidebar panel (`/dsh-agenda/api/*`),
 *  - a subscribable iCalendar feed (`/dsh-agenda/calendar.ics`),
 *  - agent tools (`agenda_list`, `agenda_add`, `agenda_update`, `agenda_remove`, `agenda_brief`).
 *
 * The browser half lives in `lib/client.js` and fills `sidebar.panellist` + `main`.
 */
import { fileURLToPath } from 'node:url'
import {
  KINDS,
  PRIORITIES,
  STATUSES,
  applyOp,
  dataFile,
  dayOf,
  isOverdue,
  loadState,
  mutate,
  saveState,
  summarize,
} from './store.js'
import { parseICS, toICS } from './ics.js'

export const name = 'dsh-agenda'

/** Host services: tools are required, the HTTP bridge joins when a web server exists. */
export const inject = ['tools']

const PREFIX = '/dsh-agenda'
const API_STATE = `${PREFIX}/api/state`
const API_OP = `${PREFIX}/api/op`
const API_IMPORT = `${PREFIX}/api/import`
const ICS_PATH = `${PREFIX}/calendar.ics`
const MAX_BODY = 4 * 1024 * 1024

function localDay(date = new Date()) {
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function localTime(date = new Date()) {
  const pad = (number) => String(number).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function displayWhen(item) {
  if (!item.start) return '未排期'
  const day = item.start.slice(0, 10)
  if (item.allDay || item.start.length === 10) return day
  return `${day} ${item.start.slice(11, 16)}`
}

function itemLine(item, today) {
  const marks = []
  if (isOverdue(item, today)) marks.push('逾期')
  if (item.kind === 'workorder') {
    if (item.workOrder?.code) marks.push(item.workOrder.code)
    if (item.workOrder?.progress !== undefined) marks.push(`${item.workOrder.progress}%`)
    if (item.workOrder?.assignee) marks.push(`@${item.workOrder.assignee}`)
  }
  if (item.priority === 'urgent' || item.priority === 'high') marks.push(item.priority)
  return `- [${item.status}] ${displayWhen(item)} ${item.title}${marks.length ? ` (${marks.join(', ')})` : ''} id=${item.id}`
}

function byDay(items, day) {
  return items.filter((item) => dayOf(item) === day)
}

function openOrders(items) {
  return items.filter((item) => item.kind === 'workorder' && item.status !== 'done')
}

function briefText(state, day, nowLabel) {
  const items = state.items
  const today = byDay(items, day)
  const overdue = items.filter((item) => isOverdue(item, day))
  const orders = openOrders(items)
  const daily = Array.isArray(state.daily) ? state.daily : []
  const doneToday = new Set(Array.isArray(state.dailyDone?.[day]) ? state.dailyDone[day] : [])
  const lines = [`## ${day} 议程简报（生成于 ${nowLabel}）`]
  lines.push('')
  lines.push(`今日 ${today.length} 项：`)
  if (today.length === 0) lines.push('- 今天没有安排。')
  else for (const item of today) lines.push(itemLine(item, day))
  lines.push('')
  lines.push(`每日清单 ${daily.filter((task) => doneToday.has(task.id)).length}/${daily.length}：`)
  if (daily.length === 0) lines.push('- 没有每日任务。')
  else for (const task of daily) lines.push(`- [${doneToday.has(task.id) ? 'x' : ' '}] ${task.title}`)
  lines.push('')
  lines.push(`逾期 ${overdue.length} 项：`)
  if (overdue.length === 0) lines.push('- 没有逾期事项。')
  else for (const item of overdue) lines.push(itemLine(item, day))
  lines.push('')
  lines.push(`未完成工作单 ${orders.length} 张：`)
  if (orders.length === 0) lines.push('- 没有未完成工作单。')
  else for (const item of orders.slice(0, 30)) lines.push(itemLine(item, day))
  return lines.join('\n')
}

function json(res, status, body) {
  const text = JSON.stringify(body)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('content-length', Buffer.byteLength(text))
  res.end(text)
}

function text(res, status, body, contentType = 'text/plain; charset=utf-8') {
  res.statusCode = status
  res.setHeader('content-type', contentType)
  res.setHeader('cache-control', 'no-store')
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(new Error('body-too-large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function sameOrigin(req) {
  const origin = req.headers.origin
  if (typeof origin !== 'string' || origin === '') return true
  try {
    return new URL(origin).host === req.headers.host
  } catch {
    return false
  }
}

function originOf(req, protocol) {
  const host = req.headers.host
  if (typeof host !== 'string' || host === '') return ''
  return `${protocol === 'https:' ? 'https' : 'http'}://${host}`
}

/** Tool JSON schemas: the enforced subset is type/oneOf/properties/required/additionalProperties/items/enum/const. */
const ITEM_PROPERTIES = {
  kind: { type: 'string', enum: KINDS, description: 'agenda = calendar entry; workorder = tracked work order.' },
  title: { type: 'string', description: 'Short title (required).' },
  start: { type: 'string', description: 'Local start: YYYY-MM-DD or YYYY-MM-DDTHH:mm.' },
  end: { type: 'string', description: 'Optional local end: YYYY-MM-DD or YYYY-MM-DDTHH:mm.' },
  allDay: { type: 'boolean', description: 'All-day entry (date only).' },
  status: { type: 'string', enum: STATUSES },
  priority: { type: 'string', enum: PRIORITIES },
  category: { type: 'string', description: 'Free-form category, e.g. 会议 / 交付 / 巡检.' },
  color: { type: 'string', description: 'Hex colour #rrggbb used for the calendar chip, row and card.' },
  notes: { type: 'string' },
  remindMinutes: { type: 'integer', description: 'Alert lead time in minutes for the iCalendar feed; omit for none.' },
  code: { type: 'string', description: 'Work-order number.' },
  assignee: { type: 'string' },
  project: { type: 'string' },
  customer: { type: 'string' },
  progress: { type: 'integer', description: 'Work-order completion, 0-100.' },
}

function itemInput(args) {
  const item = {
    kind: args.kind,
    title: args.title,
    start: args.start,
    end: args.end,
    allDay: args.allDay,
    status: args.status,
    priority: args.priority,
    category: args.category,
    color: args.color,
    notes: args.notes,
    remindMinutes: args.remindMinutes,
  }
  if (args.kind === 'workorder' || args.code || args.assignee || args.project || args.customer || args.progress !== undefined) {
    item.workOrder = {
      code: args.code,
      assignee: args.assignee,
      project: args.project,
      customer: args.customer,
      progress: args.progress,
    }
  }
  return item
}

const textOutput = (extra = {}) => ({
  type: 'object',
  additionalProperties: false,
  properties: {
    text: { type: 'string' },
    ...extra,
  },
  required: ['text', ...Object.keys(extra)],
})

export const tools = [
  {
    name: 'agenda_list',
    description: 'List agenda entries and work orders from the user\'s DSH agenda (the same data the left-sidebar Agenda panel shows). Filter by kind, status, day range or free text. Returns a readable list with stable ids for agenda_update / agenda_remove.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        kind: { type: 'string', enum: ['all', ...KINDS] },
        status: { type: 'string', enum: ['all', ...STATUSES] },
        from: { type: 'string', description: 'Inclusive day, YYYY-MM-DD.' },
        to: { type: 'string', description: 'Inclusive day, YYYY-MM-DD.' },
        query: { type: 'string', description: 'Case-insensitive substring over title, notes, category and work-order fields.' },
        limit: { type: 'integer', description: 'Maximum rows, default 100.' },
      },
    },
    output: {
      schema: textOutput({
        total: { type: 'integer' },
        agenda: { type: 'integer' },
        workorder: { type: 'integer' },
        overdue: { type: 'integer' },
      }),
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    execute(args) {
      const today = localDay()
      const state = loadState()
      const kind = args.kind && args.kind !== 'all' ? args.kind : ''
      const status = args.status && args.status !== 'all' ? args.status : ''
      const from = typeof args.from === 'string' ? args.from : ''
      const to = typeof args.to === 'string' ? args.to : ''
      const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : ''
      const limit = Number.isFinite(args.limit) ? Math.max(1, Math.min(500, args.limit)) : 100
      const rows = state.items.filter((item) => {
        if (kind && item.kind !== kind) return false
        if (status && item.status !== status) return false
        const day = dayOf(item)
        if (from && day && day < from) return false
        if (to && day && day > to) return false
        if (query) {
          const haystack = [
            item.title, item.notes, item.category, item.workOrder?.code,
            item.workOrder?.assignee, item.workOrder?.project, item.workOrder?.customer,
          ].filter(Boolean).join(' ').toLowerCase()
          if (!haystack.includes(query)) return false
        }
        return true
      }).slice(0, limit)
      const counts = summarize(state, today)
      const text = rows.length === 0
        ? `没有符合条件的议程。共 ${counts.total} 条记录（议程 ${counts.agenda}，工作单 ${counts.workorder}，逾期 ${counts.overdue}）。`
        : [
            `共 ${rows.length} 条（议程 ${counts.agenda}，工作单 ${counts.workorder}，逾期 ${counts.overdue}）：`,
            ...rows.map((item) => itemLine(item, today)),
          ].join('\n')
      return { text, total: rows.length, agenda: counts.agenda, workorder: counts.workorder, overdue: counts.overdue }
    },
  },
  {
    name: 'agenda_add',
    description: 'Add one agenda entry or work order to the user\'s DSH agenda. `start` uses the user\'s local wall clock. Returns the new id.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['title'],
      properties: ITEM_PROPERTIES,
    },
    output: {
      schema: textOutput({
        id: { type: 'string' },
        kind: { type: 'string' },
      }),
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    execute(args) {
      const outcome = mutate({ op: 'add', item: itemInput(args) })
      if (!outcome.ok) throw new Error(`agenda_add failed: ${outcome.error}`)
      const item = outcome.result.item
      return {
        text: `已添加${item.kind === 'workorder' ? '工作单' : '议程'} #${item.id}：${displayWhen(item)} ${item.title}`,
        id: item.id,
        kind: item.kind,
      }
    },
  },
  {
    name: 'agenda_update',
    description: 'Update fields of one agenda entry or work order by id. Only supplied fields change. Returns the updated row.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['id'],
      properties: {
        id: { type: 'string' },
        kind: { type: 'string', enum: KINDS },
        title: { type: 'string' },
        start: { type: 'string' },
        end: { type: 'string' },
        allDay: { type: 'boolean' },
        status: { type: 'string', enum: STATUSES },
        priority: { type: 'string', enum: PRIORITIES },
        category: { type: 'string' },
        color: { type: 'string' },
        notes: { type: 'string' },
        remindMinutes: { type: 'integer' },
        code: { type: 'string' },
        assignee: { type: 'string' },
        project: { type: 'string' },
        customer: { type: 'string' },
        progress: { type: 'integer' },
      },
    },
    output: {
      schema: textOutput({ id: { type: 'string' } }),
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    execute(args) {
      const patch = itemInput(args)
      if (args.workOrder === undefined) delete patch.workOrder
      if (args.code !== undefined || args.assignee !== undefined || args.project !== undefined || args.customer !== undefined || args.progress !== undefined) {
        patch.workOrder = {
          code: args.code, assignee: args.assignee, project: args.project,
          customer: args.customer, progress: args.progress,
        }
      }
      for (const key of Object.keys(patch)) if (patch[key] === undefined) delete patch[key]
      const outcome = mutate({ op: 'update', id: args.id, patch })
      if (!outcome.ok) throw new Error(`agenda_update failed: ${outcome.error}`)
      const item = outcome.result.item
      return { text: `已更新 #${item.id}：${item.title}（${item.status}）`, id: item.id }
    },
  },
  {
    name: 'agenda_remove',
    description: 'Delete one agenda entry or work order by id.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['id'],
      properties: { id: { type: 'string' } },
    },
    output: {
      schema: textOutput({ id: { type: 'string' }, removed: { type: 'boolean' } }),
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    execute(args) {
      const outcome = mutate({ op: 'delete', id: args.id })
      if (!outcome.ok) throw new Error(`agenda_remove failed: ${outcome.error}`)
      return { text: `已删除 #${args.id}`, id: args.id, removed: true }
    },
  },
  {
    name: 'agenda_daily',
    description: 'Manage the recurring daily checklist: list today\'s tasks, add a task, toggle one for a day, or remove one. The panel shows the same checklist beside the calendar.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      required: ['action'],
      properties: {
        action: { type: 'string', enum: ['list', 'add', 'toggle', 'remove'] },
        id: { type: 'string', description: 'Daily task id, required for toggle and remove.' },
        title: { type: 'string', description: 'Task text, required for add.' },
        date: { type: 'string', description: 'Day whose checks are read or toggled, YYYY-MM-DD; defaults to today.' },
      },
    },
    output: {
      schema: textOutput({
        total: { type: 'integer' },
        done: { type: 'integer' },
        date: { type: 'string' },
      }),
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    execute(args) {
      const day = /^\d{4}-\d{2}-\d{2}$/.test(args.date || '') ? args.date : localDay()
      const state = loadState()
      if (args.action === 'add') {
        const outcome = mutate({ op: 'dailyAdd', title: args.title })
        if (!outcome.ok) throw new Error(`agenda_daily add failed: ${outcome.error}`)
        return { text: `已添加每日任务 #${outcome.result.id}：${outcome.result.task.title}`, total: 1, done: 0, date: day }
      }
      if (args.action === 'toggle' || args.action === 'remove') {
        if (!args.id) throw new Error(`agenda_daily ${args.action} requires id`)
        const outcome = mutate(args.action === 'toggle'
          ? { op: 'dailyToggle', id: args.id, date: day }
          : { op: 'dailyDelete', id: args.id })
        if (!outcome.ok) throw new Error(`agenda_daily ${args.action} failed: ${outcome.error}`)
        if (args.action === 'remove') return { text: `已删除每日任务 #${args.id}`, total: 0, done: 0, date: day }
        return {
          text: `每日任务 #${args.id} ${outcome.result.done ? '已完成' : '未完成'}（${day}）`,
          total: 1,
          done: outcome.result.done ? 1 : 0,
          date: day,
        }
      }
      const daily = Array.isArray(state.daily) ? state.daily : []
      const done = new Set(Array.isArray(state.dailyDone?.[day]) ? state.dailyDone[day] : [])
      const reached = daily.filter((task) => done.has(task.id)).length
      const lines = daily.length === 0
        ? ['没有每日任务。']
        : daily.map((task) => `- [${done.has(task.id) ? 'x' : ' '}] ${task.title} id=${task.id}`)
      return {
        text: [`每日清单 ${day}（${reached}/${daily.length}）：`, ...lines].join('\n'),
        total: daily.length,
        done: reached,
        date: day,
      }
    },
  },
  {
    name: 'agenda_brief',
    description: 'Produce a ready-to-send daily briefing from the DSH agenda: today\'s entries, overdue items, and every open work order. Use it for stand-ups and reminders.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        date: { type: 'string', description: 'Day to brief, YYYY-MM-DD; defaults to today.' },
      },
    },
    output: {
      schema: textOutput({
        date: { type: 'string' },
        today: { type: 'integer' },
        overdue: { type: 'integer' },
        openOrders: { type: 'integer' },
      }),
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    execute(args) {
      const day = /^\d{4}-\d{2}-\d{2}$/.test(args.date || '') ? args.date : localDay()
      const state = loadState()
      const today = byDay(state.items, day)
      const overdue = state.items.filter((item) => isOverdue(item, day))
      const orders = openOrders(state.items)
      return {
        text: briefText(state, day, `${localDay()} ${localTime()}`),
        date: day,
        today: today.length,
        overdue: overdue.length,
        openOrders: orders.length,
      }
    },
  },
]

async function handleHttp(req, res, protocol) {
  const url = new URL(req.url || '/', 'http://localhost')
  const pathname = url.pathname

  if (pathname === API_STATE && req.method === 'GET') {
    const state = loadState()
    json(res, 200, {
      ok: true,
      state,
      stats: summarize(state, localDay()),
      dataFile: dataFile(),
      icsUrl: originOf(req, protocol) ? `${originOf(req, protocol)}${ICS_PATH}` : ICS_PATH,
      serverTime: new Date().toISOString(),
    })
    return
  }

  if (pathname === API_OP && req.method === 'POST') {
    if (!sameOrigin(req)) {
      json(res, 403, { ok: false, error: 'cross-origin request rejected' })
      return
    }
    const body = await readBody(req)
    let request
    try {
      request = body.trim() ? JSON.parse(body) : null
    } catch {
      json(res, 400, { ok: false, error: 'invalid-json' })
      return
    }
    if (!request || typeof request !== 'object') {
      json(res, 400, { ok: false, error: 'invalid-request' })
      return
    }
    const outcome = mutate(request)
    if (!outcome.ok) {
      json(res, 400, { ok: false, error: outcome.error })
      return
    }
    json(res, 200, {
      ok: true,
      state: outcome.state,
      stats: summarize(outcome.state, localDay()),
      result: outcome.result,
      dataFile: dataFile(),
    })
    return
  }

  if (pathname === API_IMPORT && req.method === 'POST') {
    if (!sameOrigin(req)) {
      json(res, 403, { ok: false, error: 'cross-origin request rejected' })
      return
    }
    const body = await readBody(req)
    let request
    try {
      request = body.trim() ? JSON.parse(body) : {}
    } catch {
      json(res, 400, { ok: false, error: 'invalid-json' })
      return
    }
    const drafts = typeof request.ics === 'string' ? parseICS(request.ics) : []
    if (drafts.length === 0 && !Array.isArray(request.items)) {
      json(res, 200, { ok: true, state: loadState(), stats: summarize(loadState(), localDay()), result: { added: 0, skipped: 0 } })
      return
    }
    const outcome = mutate({ op: 'import', items: Array.isArray(request.items) ? request.items : drafts })
    if (!outcome.ok) {
      json(res, 400, { ok: false, error: outcome.error })
      return
    }
    json(res, 200, {
      ok: true,
      state: outcome.state,
      stats: summarize(outcome.state, localDay()),
      result: outcome.result,
      dataFile: dataFile(),
    })
    return
  }

  if (pathname === ICS_PATH && req.method === 'GET') {
    const state = loadState()
    const body = toICS(state.items, { name: 'DSH Agenda' })
    res.statusCode = 200
    res.setHeader('content-type', 'text/calendar; charset=utf-8')
    res.setHeader('content-disposition', 'inline; filename="dsh-agenda.ics"')
    res.setHeader('cache-control', 'no-store')
    res.end(body)
    return
  }

  if (pathname === `${PREFIX}/` || pathname === PREFIX) {
    res.statusCode = 200
    res.setHeader('content-type', 'text/html; charset=utf-8')
    res.setHeader('cache-control', 'no-store')
    res.end([
      '<!doctype html><meta charset="utf-8"><title>DSH Agenda</title>',
      '<style>body{font:15px/1.6 system-ui;margin:40px;max-width:720px}code{background:#8882;padding:2px 5px;border-radius:4px}</style>',
      '<h1>DSH Agenda</h1>',
      `<p>日历订阅地址：<code>${originOf(req, protocol)}${ICS_PATH}</code></p>`,
      `<p>JSON 数据：<code>${dataFile()}</code></p>`,
      '<p>在 DeepSeek Harness 左侧栏的「议程」面板中管理议程与工作单。</p>',
    ].join(''))
    return
  }

  json(res, 404, { ok: false, error: 'not-found' })
}

export function apply(ctx) {
  for (const tool of tools) ctx.tools.register(tool)

  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(
      () => webCtx.webServer.register({
        kind: 'prefix',
        path: PREFIX,
        handler: (req, res) => {
          Promise.resolve(handleHttp(req, res, webCtx.webServer.protocol)).catch((error) => {
            if (!res.headersSent) json(res, 500, { ok: false, error: String(error?.message || error) })
            else res.destroy()
          })
        },
      }),
      'dsh-agenda: http bridge',
    )
  })
}

/** Exported for tests and for other plugins that want the same document. */
export { applyOp, dataFile, loadState, saveState, summarize, toICS, parseICS }

/** Resolve this package directory (diagnostics only). */
export const packageRoot = fileURLToPath(new URL('..', import.meta.url))
