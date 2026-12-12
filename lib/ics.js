/**
 * Minimal iCalendar (RFC 5545) reader and writer for the agenda document.
 *
 * The writer emits floating local times for timed items and `VALUE=DATE` for all-day
 * items, which Google Calendar, Outlook and Apple Calendar all accept. The reader accepts
 * folded lines, `VALUE=DATE`, `TZID` parameters, UTC (`Z`) stamps and escaped text.
 */

const pad = (number) => String(number).padStart(2, '0')

function dateKeyOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function stampOf(date) {
  return `${dateKeyOf(date).replace(/-/g, '')}T${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

function utcStampOf(date = new Date()) {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
}

/** Escape one value for a content line. */
export function escapeText(value) {
  return String(value ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

/** Undo content-line escaping. */
export function unescapeText(value) {
  return String(value ?? '')
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
}

/** Fold a content line at 73 characters with a leading space continuation. */
function fold(line) {
  if (line.length <= 73) return line
  const parts = []
  let rest = line
  let first = true
  while (rest.length > 0) {
    const limit = first ? 73 : 72
    parts.push((first ? '' : ' ') + rest.slice(0, limit))
    rest = rest.slice(limit)
    first = false
  }
  return parts.join('\r\n')
}

function parseNaive(value) {
  // 20261115T093000 / 20261115T0930 / 20261115
  const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?$/.exec(value.trim())
  if (!match) return ''
  const [, year, month, day, hour, minute] = match
  if (hour === undefined) return `${year}-${month}-${day}`
  return `${year}-${month}-${day}T${hour}:${minute}`
}

function parseUtc(value) {
  const match = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})?Z$/.exec(value.trim())
  if (!match) return ''
  const [, year, month, day, hour, minute, second] = match
  const date = new Date(Date.UTC(
    Number(year), Number(month) - 1, Number(day),
    Number(hour), Number(minute), Number(second ?? 0),
  ))
  if (Number.isNaN(date.getTime())) return ''
  return stampOf(date)
}

function unescapeProperty(value) {
  return unescapeText(value.replace(/\\N/gi, '\n'))
}

/** Split `NAME;PARAM=x;VALUE=DATE:value` into its parts. */
function parseLine(line) {
  const colon = line.indexOf(':')
  if (colon < 0) return null
  const left = line.slice(0, colon)
  const value = line.slice(colon + 1)
  const segments = left.split(';')
  const name = segments.shift().toUpperCase()
  const params = {}
  for (const segment of segments) {
    const eq = segment.indexOf('=')
    if (eq < 0) continue
    params[segment.slice(0, eq).toUpperCase()] = segment.slice(eq + 1)
  }
  return { name, params, value }
}

/**
 * Parse an iCalendar document into agenda item drafts.
 * @param text - raw `.ics` contents.
 * @returns item drafts accepted by the store, one per VEVENT.
 */
export function parseICS(text) {
  if (typeof text !== 'string' || text.trim() === '') return []
  const unfolded = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '')
  const lines = unfolded.split('\n')
  const drafts = []
  let block = null
  for (const rawLine of lines) {
    const line = rawLine.trimEnd()
    if (line === 'BEGIN:VEVENT') {
      block = {}
      continue
    }
    if (line === 'END:VEVENT') {
      if (block) {
        const draft = eventToDraft(block)
        if (draft) drafts.push(draft)
      }
      block = null
      continue
    }
    if (!block) continue
    const parsed = parseLine(line)
    if (!parsed) continue
    if (parsed.name === 'DTSTART') block.start = parsed
    else if (parsed.name === 'DTEND') block.end = parsed
    else if (parsed.name === 'SUMMARY') block.summary = unescapeProperty(parsed.value)
    else if (parsed.name === 'DESCRIPTION') block.description = unescapeProperty(parsed.value)
    else if (parsed.name === 'LOCATION') block.location = unescapeProperty(parsed.value)
    else if (parsed.name === 'UID') block.uid = parsed.value.trim()
    else if (parsed.name === 'CATEGORIES') block.categories = unescapeProperty(parsed.value)
    else if (parsed.name === 'COLOR') block.color = parsed.value.trim()
    else if (parsed.name === 'STATUS') block.status = parsed.value.trim().toUpperCase()
    else if (parsed.name === 'PRIORITY') block.priority = Number(parsed.value)
  }
  return drafts
}

function eventToDraft(block) {
  if (!block.summary || !block.start) return null
  if (block.status === 'CANCELLED') return null
  const startValue = block.start.params.VALUE === 'DATE'
    ? parseNaive(block.start.value.slice(0, 8))
    : (block.start.value.endsWith('Z') ? parseUtc(block.start.value) : parseNaive(block.start.value))
  if (!startValue) return null
  const endValue = block.end
    ? (block.end.params.VALUE === 'DATE'
      ? parseNaive(block.end.value.slice(0, 8))
      : (block.end.value.endsWith('Z') ? parseUtc(block.end.value) : parseNaive(block.end.value)))
    : ''
  const priority = block.priority >= 1 && block.priority <= 2
    ? 'urgent'
    : block.priority >= 3 && block.priority <= 4
      ? 'high'
      : block.priority >= 6 && block.priority <= 9
        ? 'low'
        : 'normal'
  const notes = [block.description, block.location].filter(Boolean).join('\n')
  return {
    kind: 'agenda',
    title: block.summary.slice(0, 200),
    notes,
    start: startValue,
    end: endValue && endValue !== startValue ? endValue : '',
    allDay: block.start.params.VALUE === 'DATE',
    status: 'todo',
    priority,
    category: block.categories ? block.categories.split(',').map((part) => part.trim()).filter(Boolean)[0] || '' : '',
    color: /^#[0-9a-fA-F]{6}$/.test(block.color || '') ? block.color.toLowerCase() : '',
    uid: block.uid || undefined,
    source: 'import',
  }
}

function nextDay(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  const date = new Date(year, month - 1, day + 1)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Serialize agenda items as an iCalendar feed.
 * @param items - stored items.
 * @param options - `{ name?, now? }`.
 * @returns the VCALENDAR body.
 */
export function toICS(items, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date()
  const name = options.name || 'DSH Agenda'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DeepSeek Harness//dsh-agenda 1.0//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeText(name)}`,
    'X-WR-TIMEZONE:local',
  ]
  const stamped = utcStampOf(now)
  const ordered = [...items]
    .filter((item) => item && typeof item.start === 'string' && item.start.length >= 10)
    .sort((left, right) => (left.start < right.start ? -1 : left.start > right.start ? 1 : 0))
  for (const item of ordered) {
    lines.push('BEGIN:VEVENT')
    lines.push(`UID:${escapeText(item.uid || `${item.id}@dsh-agenda`)}`)
    lines.push(`DTSTAMP:${stamped}`)
    if (item.allDay || item.start.length === 10) {
      lines.push(`DTSTART;VALUE=DATE:${item.start.replace(/-/g, '')}`)
      const end = item.end && item.end.length >= 10 ? item.end : nextDay(item.start)
      lines.push(`DTEND;VALUE=DATE:${end.replace(/-/g, '')}`)
    } else {
      lines.push(`DTSTART:${item.start.replace(/-/g, '').replace(':', '')}00`)
      if (item.end && item.end.length > 10) {
        lines.push(`DTEND:${item.end.replace(/-/g, '').replace(':', '')}00`)
      } else if (item.end && item.end.length === 10) {
        lines.push(`DTEND;VALUE=DATE:${item.end.replace(/-/g, '')}`)
      }
    }
    lines.push(`SUMMARY:${escapeText(item.title)}`)
    const description = [
      item.notes,
      item.category ? `分类: ${item.category}` : '',
      item.workOrder?.code ? `工单号: ${item.workOrder.code}` : '',
      item.workOrder?.project ? `项目: ${item.workOrder.project}` : '',
      item.workOrder?.assignee ? `负责人: ${item.workOrder.assignee}` : '',
      item.workOrder?.progress !== undefined ? `进度: ${item.workOrder.progress}%` : '',
      `状态: ${item.status}`,
      `优先级: ${item.priority}`,
    ].filter(Boolean).join('\n')
    if (description) lines.push(`DESCRIPTION:${escapeText(description)}`)
    if (item.category) lines.push(`CATEGORIES:${escapeText(item.category)}`)
    if (item.color) {
      lines.push(`COLOR:${item.color}`)
      lines.push(`X-DSH-COLOR:${item.color}`)
    }
    lines.push('STATUS:CONFIRMED')
    lines.push(`X-DSH-STATUS:${item.status}`)
    lines.push(`X-DSH-KIND:${item.kind}`)
    if (typeof item.remindMinutes === 'number') {
      lines.push('BEGIN:VALARM')
      lines.push(`TRIGGER:-PT${item.remindMinutes}M`)
      lines.push('ACTION:DISPLAY')
      lines.push(`DESCRIPTION:${escapeText(item.title)}`)
      lines.push('END:VALARM')
    }
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return `${lines.map(fold).join('\r\n')}\r\n`
}
