// DOM test: mount the panel in jsdom, drive the tabs/dialog/mutations against a stubbed host bridge.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { JSDOM } from 'jsdom'
import React from 'react'

const dom = new JSDOM('<!doctype html><html lang="fr"><body><div id="root"></div></body></html>', {
  url: 'http://127.0.0.1:49976/',
  pretendToBeVisual: true,
})
const { window } = dom

const bind = (name) => Object.defineProperty(globalThis, name, { value: window[name], configurable: true, writable: true })
for (const name of ['document', 'navigator', 'location', 'localStorage', 'HTMLElement', 'Element', 'Node', 'MouseEvent', 'KeyboardEvent', 'InputEvent', 'Blob', 'File', 'FileReader', 'getComputedStyle', 'URL']) {
  if (window[name] !== undefined) bind(name)
}
bind('window', window)
window.HTMLElement.prototype.attachEvent = () => {}
window.HTMLElement.prototype.detachEvent = () => {}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

// React DOM must observe the jsdom window at module initialization.
const { createRoot } = await import('react-dom/client')
const { act } = await import('react-dom/test-utils')

// ---- host bridge stub -------------------------------------------------------
let serverState = { version: 1, updatedAt: new Date().toISOString(), items: [], daily: [], dailyDone: {} }
const calls = []
let nextId = 1
function applyServer(op) {
  calls.push(op)
  const items = [...serverState.items]
  const daily = [...serverState.daily]
  const dailyDone = { ...serverState.dailyDone }
  if (op.op === 'add') {
    items.push({
      id: `srv_${nextId++}`,
      kind: op.item.kind || 'agenda',
      title: op.item.title,
      notes: op.item.notes || '',
      start: op.item.start || '',
      end: op.item.end || '',
      allDay: Boolean(op.item.allDay),
      status: op.item.status || 'todo',
      priority: op.item.priority || 'normal',
      category: op.item.category || '',
      color: op.item.color || '',
      workOrder: op.item.kind === 'workorder' ? { ...op.item.workOrder } : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  } else if (op.op === 'update') {
    const index = items.findIndex((item) => item.id === op.id)
    if (index >= 0) items[index] = { ...items[index], ...op.patch, updatedAt: new Date().toISOString() }
  } else if (op.op === 'status') {
    const index = items.findIndex((item) => item.id === op.id)
    if (index >= 0) items[index] = { ...items[index], status: op.status }
  } else if (op.op === 'delete') {
    const index = items.findIndex((item) => item.id === op.id)
    if (index >= 0) items.splice(index, 1)
  } else if (op.op === 'dailyAdd') {
    daily.push({ id: `dy_${nextId++}`, title: op.title, createdAt: new Date().toISOString() })
  } else if (op.op === 'dailyDelete') {
    const index = daily.findIndex((task) => task.id === op.id)
    if (index >= 0) daily.splice(index, 1)
  } else if (op.op === 'dailyToggle') {
    const done = new Set(Array.isArray(dailyDone[op.date]) ? dailyDone[op.date] : [])
    if (done.has(op.id)) done.delete(op.id)
    else done.add(op.id)
    if (done.size > 0) dailyDone[op.date] = [...done]
    else delete dailyDone[op.date]
  } else if (op.op === 'clear') {
    items.length = 0
    daily.length = 0
  }
  serverState = { ...serverState, items, daily, dailyDone }
  return serverState
}
const json = (body) => ({ ok: true, json: async () => body, text: async () => JSON.stringify(body) })
globalThis.fetch = async (url, options = {}) => {
  const path = String(url)
  if (path.endsWith('/api/state')) return json({ ok: true, state: serverState, icsUrl: 'http://127.0.0.1:49976/dsh-agenda/calendar.ics', dataFile: 'C:/Users/pc/.dsh/agenda/agenda.json' })
  if (path.endsWith('/api/op')) {
    const state = applyServer(JSON.parse(options.body))
    return json({ ok: true, state, result: {} })
  }
  return { ok: false, status: 404, json: async () => null }
}

// ---- bundle -----------------------------------------------------------------
const source = fs.readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
let factory = null
window.__ModuleLoader__ = { load: (spec) => { factory = spec.factory } }
const cjsRequire = createRequire(import.meta.url)
const requireShim = (name) => (name === 'react' ? React : cjsRequire(name))
// eslint-disable-next-line no-new-func
new Function('require', source)(requireShim)
const bundle = factory(requireShim)

let dictionaries = null
const registrations = []
const ctx = {
  effect: (fn) => fn(),
  locale: {
    register: (_ns, dict) => { dictionaries = dict },
    bind: () => (key, params) => {
      const template = dictionaries.fr[key] ?? dictionaries.en[key] ?? key
      return params ? template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match)) : template
    },
  },
  slots: {
    inject: (_name, callback) => callback(),
    register: (options, component) => { registrations.push({ options, component }); return () => {} },
  },
}
bundle.apply(ctx)
const main = registrations.find((entry) => entry.options.name === 'main')

const t = (key, params) => {
  const template = dictionaries.fr[key] ?? key
  return params ? template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match)) : template
}

const root = createRoot(document.getElementById('root'))
const flush = () => act(async () => { await Promise.resolve(); await new Promise((resolve) => setTimeout(resolve, 0)) })
await act(async () => { root.render(React.createElement(main.component, { t })) })
await flush()

const text = () => document.getElementById('root').textContent
const findButton = (label) => [...document.querySelectorAll('button')].find((button) => button.textContent.includes(label))
const click = async (element) => {
  assert.ok(element, 'target control exists')
  await act(async () => {
    element.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }))
  })
  await flush()
}
const setInput = async (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  await act(async () => {
    setter.call(input, value)
    input.dispatchEvent(new window.InputEvent('input', { bubbles: true, data: value, inputType: 'insertText' }))
  })
}
const setTextarea = async (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
  await act(async () => {
    setter.call(input, value)
    input.dispatchEvent(new window.InputEvent('input', { bubbles: true, data: value, inputType: 'insertText' }))
  })
}

const submit = async (dialogElement) => {
  await act(async () => {
    dialogElement.querySelector('form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
  })
  await flush()
}

assert.match(text(), /Agenda et ordres de travail/)
assert.match(text(), /Calendrier/)
assert.ok(document.querySelector('.dsa-cal-grid'))
assert.equal(document.querySelector('.dsa-cal-head span').textContent, 'dim', 'week starts on Sunday')
assert.ok(document.querySelector('.dsa-cell-lunar'), 'lunar labels render')
assert.ok(document.querySelector('.dsa-countdown'), 'countdown renders')

// Daily checklist: add a task and check it for the selected day.
const dailyInput = document.querySelector('.dsa-daily-add input')
await setInput(dailyInput, 'Boire de l’eau')
await act(async () => {
  document.querySelector('.dsa-daily-add').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))
})
await flush()
assert.ok(calls.some((call) => call.op === 'dailyAdd' && call.title === 'Boire de l’eau'))
assert.match(text(), /Boire de l’eau/)
const dailyCheck = document.querySelector('.dsa-daily-row .dsa-check')
await click(dailyCheck)
assert.ok(calls.some((call) => call.op === 'dailyToggle' && call.id))

// Agenda tab, then create an entry.
await click(findButton('Agenda'))
assert.match(text(), /Aucune entrée/)
await click(findButton('Nouvelle entrée'))
const dialog = document.querySelector('.dsa-dialog')
assert.ok(dialog, 'create dialog opens')
const titleInput = dialog.querySelector('input')
await setInput(titleInput, 'Réunion équipe')
await setInput(dialog.querySelector('input[type="time"]'), '10:30')
await click(dialog.querySelector('.dsa-swatch[aria-label="#16a34a"]'))
await submit(dialog)
const addCall = calls.find((call) => call.op === 'add' && call.item.title === 'Réunion équipe')
assert.ok(addCall, 'entry add is posted')
assert.equal(addCall.item.color, '#16a34a')
assert.match(text(), /Réunion équipe/)

// Toggle done through the row checkbox.
const checkbox = document.querySelector('.dsa-row .dsa-check')
await click(checkbox)
assert.ok(calls.some((call) => call.op === 'status' && call.status === 'done'))

// Work orders tab: create one and bump progress.
await click(findButton('Ordres'))
await click(findButton('Nouvel ordre'))
const orderDialog = document.querySelector('.dsa-dialog')
assert.ok(orderDialog)
await setInput(orderDialog.querySelector('input'), 'Ordre test')
await setInput(orderDialog.querySelector('input[placeholder="WO-1024"]'), 'WO-2001')
await submit(orderDialog)
assert.ok(calls.some((call) => call.op === 'add' && call.item.kind === 'workorder'))
assert.match(text(), /WO-2001/)

// Agenda tab search narrows the list.
await click(findButton('Agenda'))
const search = document.querySelector('.dsa-search input')
await setInput(search, 'zzz')
await flush()
assert.match(text(), /Aucun résultat/)

// Subscription view shows the feed URL and the host state.
await click(findButton('Abonnement'))
assert.match(text(), /Abonnement calendrier/)
assert.ok(document.querySelector('.dsa-url input').value.includes('/dsh-agenda/calendar.ics'))
assert.match(text(), /Fichier de données/)

await act(async () => { root.unmount() })
console.log('ok: jsdom mount, create, toggle, search, subscription view')
