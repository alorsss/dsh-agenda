// Render test: load the browser bundle, run apply() against a stub client tree,
// and server-render the main panel in every bundled locale.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const source = fs.readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8')
let factory = null
globalThis.window = {
  __ModuleLoader__: {
    load(spec) {
      assert.equal(spec.id, 'dsh-agenda')
      factory = spec.factory
    },
  },
  open() {},
}

const fakeStorage = new Map()
const define = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true })
define('localStorage', {
  getItem: (key) => (fakeStorage.has(key) ? fakeStorage.get(key) : null),
  setItem: (key, value) => fakeStorage.set(key, String(value)),
  removeItem: (key) => fakeStorage.delete(key),
})
define('navigator', { language: 'fr-FR', clipboard: { writeText: async () => {} } })
define('location', { origin: 'http://127.0.0.1:49976' })
define('document', {
  documentElement: { lang: 'fr' },
  addEventListener() {},
  removeEventListener() {},
  body: { appendChild() {} },
  createElement: () => ({ style: {}, select() {}, remove() {} }),
  execCommand: () => true,
})
define('fetch', async () => {
  throw new Error('offline')
})

const cjsRequire = createRequire(import.meta.url)
const requireShim = (name) => {
  if (name === 'react') return React
  return cjsRequire(name)
}

// eslint-disable-next-line no-new-func
new Function('require', source)(requireShim)
assert.ok(factory, 'bundle registered a factory')

const exportsObject = factory(requireShim)
assert.equal(exportsObject.name, 'dsh-agenda')
assert.deepEqual(exportsObject.inject, ['slots', 'locale'])

let dictionaries = null
const registrations = []
const ctx = {
  effect(fn) {
    const dispose = fn()
    return typeof dispose === 'function' ? dispose : () => {}
  },
  locale: {
    register(ns, dict) {
      assert.equal(ns, 'dsh-agenda')
      dictionaries = dict
    },
    bind(ns) {
      return (key, params) => {
        const template = dictionaries.fr[key] ?? dictionaries.en[key] ?? dictionaries.zh[key] ?? key
        if (!params) return template
        return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
      }
    },
  },
  slots: {
    inject(name, callback) {
      callback()
      return () => {}
    },
    register(options, component) {
      registrations.push({ options, component })
      return () => {}
    },
  },
}
exportsObject.apply(ctx)
assert.equal(registrations.length, 2)
const panel = registrations.find((entry) => entry.options.name === 'sidebar.panellist')
const main = registrations.find((entry) => entry.options.name === 'main')
assert.equal(panel.options.id, 'dsh-agenda')
assert.equal(main.options.key, 'dsh-agenda')
assert.equal(panel.options.order, -5)

const t = (key, params) => {
  const template = dictionaries.fr[key] ?? key
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
}

const today = new Date()
const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
fakeStorage.set('dsh-agenda:state:v1', JSON.stringify({
  version: 1,
  items: [
    { id: 'a1', kind: 'agenda', title: 'Réunion produit', start: `${todayKey}T10:00`, status: 'todo', priority: 'high', color: '#16a34a' },
    { id: 'a2', kind: 'workorder', title: 'WO-1', start: todayKey, allDay: true, status: 'doing', priority: 'normal', workOrder: { code: 'WO-1', progress: 40 } },
  ],
  daily: [{ id: 'd1', title: 'Boire de l’eau' }, { id: 'd2', title: 'Réviser' }],
  dailyDone: { [todayKey]: ['d1'] },
}))

for (const [lang, needle, firstDay, secondDay] of [
  ['fr', 'Agenda et ordres de travail', '>dim<', '>lun<'],
  ['zh', '议程与工作单', '>日<', '>一<'],
  ['en', 'Agenda &amp; work orders', '>Sun<', '>Mon<'],
]) {
  document.documentElement.lang = lang
  const localized = (key, params) => {
    const template = dictionaries[lang][key] ?? dictionaries.en[key] ?? key
    if (!params) return template
    return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
  }
  const html = renderToStaticMarkup(React.createElement(main.component, { t: localized }))
  assert.ok(html.includes(needle), `${lang} heading renders`)
  assert.ok(html.includes('dsa-cal-grid'), `${lang} calendar grid renders`)
  assert.ok(!/undefined|NaN/.test(html), `${lang} output has no undefined/NaN`)
  assert.ok(html.includes('dsa-stat'), `${lang} stats render`)
  assert.ok(html.includes('dsa-cell-lunar'), `${lang} lunar labels render`)
  assert.ok(html.includes('dsa-countdown'), `${lang} countdown renders`)
  assert.ok(html.includes('dsa-daily'), `${lang} daily checklist renders`)
  assert.ok(html.includes('Boire de l’eau'), `${lang} daily task renders`)
  assert.ok(html.includes('dsa-day-lunar') || html.includes('Lunaire') || html.includes('农历'), `${lang} lunar date renders in the day panel`)
  assert.ok(html.indexOf(firstDay) >= 0 && html.indexOf(firstDay) < html.indexOf(secondDay), `${lang} week starts on Sunday`)
}

// Sidebar glyph renders standalone.
const glyph = renderToStaticMarkup(React.createElement(panel.component, { size: 20, active: false }))
assert.ok(glyph.includes('<svg'))

console.log('ok: apply() registrations + SSR in fr/zh/en')
