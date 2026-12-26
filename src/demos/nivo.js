// A small Mac that runs Nivo. Search ranking and folder names are ported from
// NivoKit/Search.swift and NivoKit/FolderNaming.swift.
import './nivo.css'
import { APPS, byId, setup } from './mac-apps.js'

/* ---- NivoKit/Search.swift ---- */
const clean = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
function term(title) {
  const words = clean(title).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const initials = words.map(w => w[0]).join('')
  const caps = [...title.matchAll(/\p{Ll}(?=(\p{Lu}))/gu)].map(m => m[1]).join('')
  return { words, name: words.join(''), initials, boundaries: initials + clean(caps) }
}
// Optimal string alignment: a swapped pair counts as one typo.
function distance(a, b) {
  let last = Array.from({ length: b.length + 1 }, (_, i) => i)
  let older = last
  for (let i = 0; i < a.length; i++) {
    const row = [i + 1]
    for (let j = 0; j < b.length; j++) {
      let cost = Math.min(row[j] + 1, last[j + 1] + 1, last[j] + (a[i] === b[j] ? 0 : 1))
      if (i && j && a[i] === b[j - 1] && a[i - 1] === b[j]) cost = Math.min(cost, older[j - 1] + 1)
      row.push(cost)
    }
    older = last
    last = row
  }
  return last[b.length]
}
function score(t, q) {
  if (t.name === q) return 500
  if (t.name.startsWith(q)) return 400 - Math.min(40, t.name.length - q.length)
  if (q.length === 1) {
    if (t.boundaries.includes(q)) return 340 - Math.min(36, t.name.length)
    return t.name.includes(q) ? 240 : null
  }
  if (t.initials === q) return 360
  if (t.words.some(w => w.startsWith(q))) return 340
  if (t.name.includes(q)) return 300
  if (q.length > 64) return null
  if (q.length >= 3) {
    const threshold = q.length > 5 ? 2 : 1
    for (const candidate of [t.name, ...t.words]) {
      if (Math.abs(candidate.length - q.length) > threshold) continue
      const d = distance(q, candidate)
      if (d <= threshold) return 275 - 20 * d
    }
  }
  let i = 0
  for (const c of t.name) if (c === q[i]) i++
  return i === q.length ? 180 - Math.min(80, t.name.length) : null
}
APPS.forEach(app => { app.term = term(app.name) })
function find(query, usage) {
  const q = term(query).name
  if (!q) return []
  const lead = q.length === 1 && APPS.find(app => app.term.name.startsWith(q))
  const matches = APPS.flatMap(app => {
    const s = score(app.term, q)
    if (s === null) return []
    const boost = Math.min(24, Math.trunc(6 * Math.log2((usage[app.id] ?? 0) + 1)))
    return [{ app, score: s + boost + (app === lead ? 10 : 0) }]
  })
  const strong = matches.filter(m => m.score >= 300)
  return (strong.length ? strong : matches)
    .sort((a, b) => b.score - a.score || (a.app.term.name < b.app.term.name ? -1 : 1))
    .map(m => m.app)
}

/* ---- NivoKit/FolderNaming.swift ---- */
function suggest(apps) {
  const counts = {}
  for (const { kind } of apps) counts[kind] = (counts[kind] ?? 0) + 1
  const majority = Object.keys(counts).find(kind => counts[kind] > apps.length / 2)
  if (majority) return majority
  const fun = ['Video', 'Music & Audio', 'Entertainment']
  const kinds = Object.keys(counts)
  if (kinds.every(k => fun.includes(k))) return 'Entertainment'
  if (kinds.every(k => [...fun, 'Photography', 'News', 'Books'].includes(k))) return 'Media'
  return 'Folder'
}

// The standard layout from the real app: seven by five, with Other and Games.
const OTHER = ['Terminal', 'TextEdit', 'Preview', 'QuickTime Player', 'Dictionary', 'Stickies', 'Font Book', 'Activity Monitor', 'Disk Utility']
const GAMES = ['Chess', 'Games']
const DOCK = ['Finder', 'Nivo', 'Safari', 'Messages', 'Mail', 'Maps', 'Photos', 'Calendar', 'Notes', 'Music', 'Terminal', 'System Settings']
const startingLayout = () => {
  const loose = APPS.map(app => app.id).filter(id => ![...OTHER, ...GAMES, 'Finder'].includes(id))
  const folders = [{ id: 'other', name: 'Other', apps: [...OTHER], custom: true }, { id: 'games', name: 'Games', apps: [...GAMES] }]
  loose.splice(30, 0, ...folders)
  return loose
}

const HINT = matchMedia('(pointer: coarse)').matches
  ? 'Pinch the screen with two fingers to open Nivo, and spread to close it. Tap an app to launch it.'
  : 'Pinch on your trackpad over the screen to open Nivo, and spread to close it. Drag one app onto another to make a folder.'
const APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>'
const LIGHTS = { close: 'M3.500 3.500l5 5M8.500 3.500l-5 5', minimize: 'M2.800 6h6.400', expand: 'M4 6.800V8h1.200M8 5.200V4H6.800' }

const lerp = (a, b, t) => a + (b - a) * t
const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n))
const smooth = t => t * t * (3 - 2 * t)

export default function mount(host) {
  host.innerHTML = `
    <div class="macbook">
      <div class="lid"><div class="display">
        <div class="scene">
          <div class="wall"></div>
          <div class="menubar">
            <span class="apple">${APPLE}</span><b data-front>Finder</b>
            <span class="menus" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span></span>
            <span class="status"><button type="button" data-do="toggle" aria-label="Show or hide Nivo"><svg viewBox="0 0 12 12" aria-hidden="true">${[1, 5, 9].flatMap(y => [1, 5, 9].map(x => `<rect x="${x - 0.5}" y="${y - 0.5}" width="3" height="3" rx=".8"/>`)).join('')}</svg></button>
              <svg class="wifi" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 4.200a10 10 0 0 1 14 0M3.400 6.800a6.600 6.600 0 0 1 9.200 0M5.800 9.300a3.200 3.200 0 0 1 4.400 0"/></svg>
              <svg class="battery" viewBox="0 0 26 12" aria-hidden="true"><rect x=".6" y=".6" width="21.800" height="10.800" rx="3.200"/><rect class="charge" x="2.300" y="2.300" width="16" height="7.400" rx="1.800"/><path d="M24 4.200v3.600"/></svg>
              <time data-time></time></span>
          </div>
          <div class="windows"></div>
          <nav class="dock" aria-label="Dock"></nav>
        </div>
        <div class="launcher">
          <input type="search" aria-label="Search apps" placeholder="App Library" autocomplete="off" spellcheck="false" />
          <div class="apps"></div>
          <p class="none" hidden>No apps match. Clear the search to see them all.</p>
          <div class="folder" hidden>
            <input aria-label="Folder name" maxlength="24" />
            <div class="apps"></div>
          </div>
        </div>
        <div class="genie" aria-hidden="true"></div>
        <div class="notch" aria-hidden="true"></div>
      </div></div>
      <div class="base" aria-hidden="true"></div>
    </div>
    <div class="nivo-keys">
      <button type="button" class="button" data-do="toggle" data-label>Close Nivo</button>
      <button type="button" class="quiet" data-do="typo">Search with a typo</button>
      <button type="button" class="quiet" data-do="group">Drop Music on Podcasts</button>
      <button type="button" class="quiet" data-do="undo" hidden>Undo</button>
    </div>
    <p class="fine nivo-note" role="status">${HINT}</p>
    <p class="fine">macOS, its apps and their icons belong to Apple. This is a drawing of a Mac, not the real thing.</p>`

  const $ = selector => host.querySelector(selector)
  const screen = $('.display')
  const launcher = $('.launcher')
  const grid = $('.launcher > .apps')
  const search = $('.launcher > input')
  const folder = $('.folder')
  const folderName = $('.folder input')
  const windows = $('.windows')
  const dock = $('.dock')
  const note = $('.nivo-note')
  const undo = $('[data-do=undo]')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const usage = {}
  const history = []
  const settings = { magnify: true, effect: 'Genie' }
  let items = startingLayout()
  let opened = null
  let openness = 1

  const tell = text => { note.textContent = text }
  const animate = (el, frames, options) =>
    el.animate(frames, { easing: 'cubic-bezier(.2,.8,.2,1)', ...options, duration: calm.matches ? 1 : options.duration })

  /* ---------- Nivo ---------- */
  const picture = app => `<img src="${app.icon}" alt="" draggable="false" loading="lazy" />`
  function tile(item) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'app'
    if (typeof item === 'string') {
      const app = byId(item)
      button.dataset.app = item
      button.innerHTML = `${picture(app)}<span>${app.name}</span>`
    } else {
      button.dataset.folder = item.id
      button.innerHTML = `<i class="bundle">${item.apps.slice(0, 9).map(id => picture(byId(id))).join('')}</i><span></span>`
      button.lastElementChild.textContent = item.name
    }
    return button
  }
  function render(settled) {
    const query = search.value.trim()
    const shown = query ? find(query, usage).map(app => app.id) : items
    grid.replaceChildren(...shown.map(tile))
    grid.classList.toggle('found', Boolean(query))
    $('.none').hidden = shown.length > 0
    undo.hidden = !history.length
    if (settled) grid.querySelector(`[data-folder="${settled}"]`)?.classList.add('landed')
  }

  // Opening follows the fingers: 0 is the desktop, 1 is the launcher.
  let moves = 0
  function setOpen(value, moving) {
    moves++
    openness = clamp(value)
    screen.classList.toggle('moving', Boolean(moving))
    screen.classList.toggle('shut', openness === 0)
    screen.style.setProperty('--open', openness)
    const shut = openness < 0.5
    launcher.inert = shut
    $('.scene').inert = !shut
    if (shut) closeFolder()
    $('[data-label]').textContent = shut ? 'Open Nivo' : 'Close Nivo'
  }
  let settle
  screen.addEventListener('wheel', event => {
    // Browsers report a trackpad pinch as a wheel event with ctrlKey set.
    if (!event.ctrlKey) return
    event.preventDefault()
    setOpen(openness + event.deltaY * 0.018, true)
    clearTimeout(settle)
    settle = setTimeout(() => setOpen(openness > 0.5 ? 1 : 0), 140)
  }, { passive: false })

  // Two fingers on a touchscreen
  const touches = new Map()
  let grip
  const spread = () => {
    const [a, b] = [...touches.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  screen.addEventListener('touchmove', event => { if (event.touches.length > 1) event.preventDefault() }, { passive: false })
  screen.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (touches.size === 2) grip = { size: spread(), from: openness }
  })
  screen.addEventListener('pointermove', event => {
    if (!touches.has(event.pointerId)) return
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (touches.size === 2 && grip) setOpen(grip.from + (grip.size - spread()) / 140, true)
  })
  const lift = event => {
    touches.delete(event.pointerId)
    if (grip && touches.size < 2) {
      grip = null
      setOpen(openness > 0.5 ? 1 : 0)
    }
  }
  screen.addEventListener('pointerup', lift)
  screen.addEventListener('pointercancel', lift)

  function openFolder(id) {
    opened = items.find(item => item.id === id)
    if (!opened) return
    folderName.value = opened.name
    $('.folder .apps').replaceChildren(...opened.apps.map(tile))
    folder.hidden = false
  }
  function closeFolder() {
    if (!opened) return
    const name = folderName.value.trim()
    if (name && name !== opened.name) {
      opened.name = name
      opened.custom = true
    }
    const { id } = opened
    opened = null
    folder.hidden = true
    render()
    grid.querySelector(`[data-folder="${id}"]`)?.focus({ preventScroll: true })
  }
  function drop(app, target) {
    history.push(structuredClone(items))
    if (history.length > 50) history.shift()
    let into = items.find(item => item.id === target)
    if (into) into.apps.push(app)
    else {
      into = { id: 'folder-' + target, apps: [target, app] }
      items[items.indexOf(target)] = into
    }
    if (!into.custom) into.name = suggest(into.apps.map(byId))
    items = items.filter(item => item !== app)
    render(into.id)
    tell(into.custom ? `${app} is now in “${into.name}”.` : `Nivo named the folder “${into.name}” from what’s inside. Open it to rename it.`)
  }

  // Dragging icons is for mice and trackpads, so a finger can still scroll the page.
  let drag
  grid.addEventListener('pointerdown', event => {
    const app = event.target.closest('[data-app]')
    if (!app || event.pointerType === 'touch' || event.button || search.value) return
    drag = { app, x: event.clientX, y: event.clientY }
  })
  addEventListener('pointermove', event => {
    if (!drag) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.live && Math.hypot(dx, dy) < 6) return
    drag.live = true
    drag.app.classList.add('dragging')
    drag.app.style.translate = `${dx}px ${dy}px`
    const under = document.elementFromPoint(event.clientX, event.clientY)?.closest('.app')
    drag.over?.classList.remove('over')
    drag.over = under && under !== drag.app && grid.contains(under) ? under : null
    drag.over?.classList.add('over')
  })
  const release = () => {
    if (!drag) return
    const { app, over, live } = drag
    drag = null
    if (!live) return
    app.classList.remove('dragging')
    app.style.translate = ''
    grid.addEventListener('click', stopClick, { capture: true, once: true })
    setTimeout(() => grid.removeEventListener('click', stopClick, { capture: true }))
    if (over) drop(app.dataset.app, over.dataset.app ?? over.dataset.folder)
  }
  const stopClick = event => event.stopPropagation()
  addEventListener('pointerup', release)
  addEventListener('pointercancel', release)

  launcher.addEventListener('click', event => {
    const app = event.target.closest('.app')
    if (app?.dataset.app) return open(app.dataset.app)
    if (app) return openFolder(app.dataset.folder)
    if (event.target.closest('input, .folder')) return
    if (opened) closeFolder()
    else setOpen(0)
  })
  search.addEventListener('input', () => render())
  search.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return
    const first = grid.querySelector('.app')
    if (search.value.trim() && first) open(first.dataset.app)
  })
  folderName.addEventListener('keydown', event => { if (event.key === 'Enter') closeFolder() })

  /* ---------- Dock ---------- */
  const running = new Map() // app id → its window
  const extras = [] // running apps that don't live in the Dock
  const small = matchMedia('(max-width: 700px)')
  function renderDock() {
    const fixed = small.matches ? ['Finder', 'Nivo', 'Safari', 'Mail', 'Notes'] : DOCK
    const extra = small.matches ? extras.slice(-1) : extras
    const parked = [...running.values()].filter(win => win.parked)
    const button = (id, icon, label, kind = 'dock') =>
      `<button type="button" data-${kind}="${id}" aria-label="${label}" class="${running.has(id) || id === 'Nivo' || id === 'Finder' ? 'running' : ''}"><img src="${icon}" alt="" draggable="false" /><span>${label}</span></button>`
    dock.innerHTML = `${fixed.map(id => button(id, id === 'Nivo' ? '/mac/nivo.webp' : byId(id).icon, id)).join('')}
      <hr />${extra.map(id => button(id, byId(id).icon, id)).join('')}
      ${parked.map(win => `<button type="button" class="parked" data-parked="${win.app.id}" aria-label="Restore ${win.app.name}"><i></i><img src="${win.app.icon}" alt="" /><span>${win.app.name}</span></button>`).join('')}
      <button type="button" data-dock="Trash" aria-label="Trash"><img src="/mac/trash.webp" alt="" draggable="false" /><span>Trash</span></button>`
  }
  const inDock = id => dock.querySelector(`[data-dock="${id}"]`)
  // Icons swell under the pointer and push their neighbours aside.
  dock.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !settings.magnify || calm.matches) return
    dock.classList.add('swelling')
    const reach = dock.querySelector('button').offsetHeight * 2.6
    for (const icon of dock.querySelectorAll('button')) {
      const box = icon.getBoundingClientRect()
      const away = Math.abs(event.clientX - box.left - box.width / 2)
      icon.style.setProperty('--grow', away < reach ? (Math.cos((away / reach) * Math.PI) + 1) / 2 : 0)
    }
  })
  dock.addEventListener('pointerleave', () => {
    dock.classList.remove('swelling')
    dock.querySelectorAll('button').forEach(icon => icon.style.removeProperty('--grow'))
  })
  dock.addEventListener('click', event => {
    const icon = event.target.closest('button')
    if (!icon) return
    if (icon.dataset.parked) return restore(running.get(icon.dataset.parked), event.shiftKey)
    const id = icon.dataset.dock
    if (id === 'Nivo') return setOpen(1)
    if (id === 'Trash') return tell('The Trash is empty.')
    open(id)
  })
  function bounce(icon) {
    if (!icon) return
    animate(icon.querySelector('img'), [
      { translate: '0 0', easing: 'cubic-bezier(.2,.7,.4,1)' }, { translate: '0 -62%', easing: 'cubic-bezier(.6,0,.8,.3)' },
      { translate: '0 0', easing: 'cubic-bezier(.2,.7,.4,1)' }, { translate: '0 -34%', easing: 'cubic-bezier(.6,0,.8,.3)' }, { translate: '0 0' },
    ], { duration: 900, easing: 'linear' })
  }

  /* ---------- Windows ---------- */
  let top = 1
  const visible = () => [...running.values()].filter(win => !win.parked).sort((a, b) => a.z - b.z)
  function updateFront() {
    const front = visible().at(-1)
    for (const win of running.values()) win.el.classList.toggle('front', win === front)
    $('[data-front]').textContent = front?.app.name ?? 'Finder'
    screen.classList.toggle('filled', Boolean(front?.full))
  }
  function focus(win) {
    win.z = ++top
    win.el.style.zIndex = win.z
    updateFront()
  }
  // A box in the screen's own coordinates
  function box(el) {
    const a = el.getBoundingClientRect()
    const b = screen.getBoundingClientRect()
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }
  }

  function open(id) {
    const app = byId(id)
    if (!app) return
    usage[id] = (usage[id] ?? 0) + 1
    const fromNivo = openness > 0.5
    if (fromNivo) {
      setOpen(0)
      search.value = ''
      render()
    }
    const existing = running.get(id)
    if (existing) return existing.parked ? restore(existing) : focus(existing)

    const el = document.createElement('section')
    el.className = 'appwin'
    el.dataset.window = id
    el.setAttribute('aria-label', app.name)
    el.innerHTML = `<header><span class="lights">${Object.entries(LIGHTS).map(([action, path]) =>
      `<button type="button" class="${action}" data-window-do="${action}" aria-label="${action[0].toUpperCase() + action.slice(1)} ${app.name}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="${path}"/></svg></button>`).join('')}</span><b>${app.name}</b></header><div class="appbody"></div>`
    const [w, h] = small.matches ? [Math.min(94, app.w * 1.9), Math.min(72, app.h * 1.05)] : [app.w, app.h]
    const step = running.size % 5
    Object.assign(el.style, { width: w + '%', height: h + '%', left: clamp((100 - w) / 2 + step * 2 - 4, 2, 98 - w) + '%', top: clamp((88 - h) / 2 + 2 + step * 2.4, 6, Math.max(6, 90 - h)) + '%' })
    const win = { app, el, z: 0, parked: false, full: false }
    running.set(id, win)
    if (!DOCK.includes(id)) {
      extras.push(id)
      if (extras.length > 3 && !running.has(extras[0])) extras.shift()
    }
    windows.append(el)
    setup(app, el.querySelector('.appbody'), mac)
    renderDock()
    bounce(inDock(id))
    focus(win)
    const body = el.querySelector('.appbody')
    body.tabIndex = -1
    body.focus({ preventScroll: true })
    animate(el, [{ opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1 }], { duration: 320, delay: fromNivo ? 220 : 120, fill: 'backwards' })
    tell(`${app.name} is open. Use the red, yellow and green buttons to close, minimize or expand it.`)
  }

  function close(win) {
    running.delete(win.app.id)
    win.el.inert = true
    animate(win.el, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.92 }], { duration: 190, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => win.el.remove())
    const at = extras.indexOf(win.app.id)
    if (at >= 0) extras.splice(at, 1)
    renderDock()
    updateFront()
    tell(`${win.app.name} is closed.`)
  }

  function expand(win) {
    const before = box(win.el)
    win.full = !win.full
    win.el.classList.toggle('full', win.full)
    win.el.querySelector('.expand').setAttribute('aria-label', `${win.full ? 'Shrink' : 'Expand'} ${win.app.name}`)
    focus(win)
    const after = box(win.el)
    const px = b => ({ left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' })
    animate(win.el, [px(before), px(after)], { duration: 520, easing: 'cubic-bezier(.3,.1,.1,1)' })
  }

  // The genie: the window is cut into thin strips. Each one narrows and slants
  // toward the Dock icon as it slides down, which bends the edges into a funnel.
  function genie(win, target, backwards, slow) {
    if (calm.matches || settings.effect === 'Scale') {
      const from = box(win.el)
      const to = box(target)
      const shrunk = { transform: `translate(${to.x + to.w / 2 - from.x - from.w / 2}px, ${to.y + to.h / 2 - from.y - from.h / 2}px) scale(${to.w / from.w})`, opacity: 0.2 }
      const frames = [{ transform: 'none', opacity: 1 }, shrunk]
      return animate(win.el, backwards ? frames.reverse() : frames, { duration: slow ? 2400 : 380, easing: 'cubic-bezier(.4,0,.3,1)' }).finished
    }
    const W = box(win.el)
    const T = box(target)
    const layer = $('.genie')
    const model = win.el.cloneNode(true)
    // A live page can't be copied, so its strip shows blank paper.
    model.querySelectorAll('iframe').forEach(frame => { const paper = document.createElement('div'); paper.className = 'paper-page'; frame.replaceWith(paper) })
    // Finer strips look smoother, but busy windows cost more to copy.
    const count = Math.round(clamp(Math.min(W.h / 7, 4200 / model.querySelectorAll('*').length), 22, 60))
    const typed = win.el.querySelectorAll('textarea, input')
    model.querySelectorAll('textarea, input').forEach((field, i) => { field.value = typed[i].value })
    model.removeAttribute('data-window')
    model.style.cssText = `left:0;top:0;width:${W.w}px;height:${W.h}px;position:absolute;visibility:visible`
    const strips = Array.from({ length: count }, (_, i) => {
      const strip = document.createElement('div')
      strip.style.cssText = `width:${W.w}px;height:${W.h / count + 0.6}px`
      const copy = model.cloneNode(true)
      copy.style.top = (-i * W.h) / count + 'px'
      strip.append(copy)
      return strip
    })
    layer.replaceChildren(...strips)
    win.el.style.visibility = 'hidden'
    const length = slow ? 3200 : 520
    const reach = Math.max(1, T.y - W.y)
    return new Promise(done => {
      let start
      let drawn = 0
      const frame = now => {
        // Start the clock once the copies are on screen, so no frames are lost.
        if (drawn++ < 2) start = now
        const p = clamp((now - start) / length)
        const t = backwards ? 1 - p : p
        const bend = smooth(clamp(t / 0.45))
        const slide = clamp((t - 0.2) / 0.8) ** 1.7
        const high = W.h / count
        const curve = { left: [], right: [] }
        const edges = y => {
          const pull = smooth(clamp((y - W.y) / reach)) * bend
          return [lerp(W.x, T.x, pull), lerp(W.x + W.w, T.x + T.w, pull)]
        }
        for (let i = 0; i < count; i++) {
          const y = W.y + i * high + slide * (T.y + T.h - W.y)
          const [left, right] = edges(y)
          const [nextLeft, nextRight] = edges(y + high)
          const middle = (left + right) / 2
          const slant = ((nextLeft + nextRight) / 2 - middle) / high
          // Cut each strip a touch wide, then trim the whole shape to one clean curve.
          const width = Math.max(right - left, nextRight - nextLeft) + 1
          strips[i].style.transform = `matrix(${width / W.w}, 0, ${slant}, 1, ${middle - width / 2}, ${y})`
          curve.left.push(`${left}px ${y}px`)
          curve.right.unshift(`${right}px ${y}px`)
        }
        const end = Math.min(T.y + T.h * 0.8, W.y + W.h + slide * (T.y + T.h - W.y))
        const [endLeft, endRight] = edges(end)
        const keep = points => points.filter(point => parseFloat(point.split(' ')[1]) < end)
        layer.style.clipPath = `polygon(${[...keep(curve.left), `${endLeft}px ${end}px`, `${endRight}px ${end}px`, ...keep(curve.right)].join()})`
        if (p < 1) return requestAnimationFrame(frame)
        layer.replaceChildren()
        layer.style.clipPath = ''
        win.el.style.visibility = ''
        done()
      }
      requestAnimationFrame(frame)
    })
  }
  async function minimize(win, slow) {
    if (win.busy) return
    win.busy = true
    if (win.full) { win.full = false; win.el.classList.remove('full') }
    win.parked = true
    renderDock()
    updateFront()
    const target = dock.querySelector(`[data-parked="${win.app.id}"]`)
    target.classList.add('arriving')
    await genie(win, target, false, slow)
    win.el.hidden = true
    target.classList.remove('arriving')
    win.busy = false
    tell(`${win.app.name} is in the Dock, next to the Trash. Click it to bring it back.`)
  }
  async function restore(win, slow) {
    if (win.busy) return
    win.busy = true
    const target = dock.querySelector(`[data-parked="${win.app.id}"]`) ?? inDock(win.app.id)
    win.el.hidden = false
    win.parked = false
    focus(win)
    target.classList.add('arriving')
    await genie(win, target, true, slow)
    win.busy = false
    renderDock()
  }

  windows.addEventListener('click', event => {
    const light = event.target.closest('[data-window-do]')
    if (!light) return
    const win = running.get(light.closest('.appwin').dataset.window)
    if (!win || win.busy) return
    if (light.dataset.windowDo === 'close') close(win)
    if (light.dataset.windowDo === 'minimize') minimize(win, event.shiftKey)
    if (light.dataset.windowDo === 'expand') expand(win)
  })
  windows.addEventListener('dblclick', event => {
    if (event.target.closest('.appwin > header') && !event.target.closest('button')) expand(running.get(event.target.closest('.appwin').dataset.window))
  })
  let grab
  windows.addEventListener('pointerdown', event => {
    const el = event.target.closest('.appwin')
    if (!el) return
    const win = running.get(el.dataset.window)
    if (!win) return
    if (!el.classList.contains('front')) focus(win)
    if (win.full || !event.target.closest('.appwin > header') || event.target.closest('button')) return
    grab = { el, x: event.clientX, y: event.clientY, from: box(el), room: screen.getBoundingClientRect() }
    screen.classList.add('grabbing')
  })
  addEventListener('pointermove', event => {
    if (!grab) return
    const { el, from, room } = grab
    // Keep the title bar reachable, below the menu bar and above the Dock.
    el.style.left = (clamp(from.x + event.clientX - grab.x, -from.w * 0.7, room.width - from.w * 0.3) / room.width) * 100 + '%'
    el.style.top = (clamp(from.y + event.clientY - grab.y, room.height * 0.045, room.height * 0.88) / room.height) * 100 + '%'
  })
  const letGo = () => { grab = null; screen.classList.remove('grabbing') }
  addEventListener('pointerup', letGo)
  addEventListener('pointercancel', letGo)

  const mac = { open, settings, running: () => [...running.keys()] }

  /* ---------- Menu bar and keys ---------- */
  const time = $('[data-time]')
  const tick = () => {
    const now = new Date()
    time.textContent = `${now.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '')}  ${now.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' })}`
  }
  tick()
  setInterval(tick, 10000)

  host.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    // Escape steps back one level at a time.
    const front = visible().at(-1)
    if (opened) closeFolder()
    else if (openness > 0.5 && search.value) { search.value = ''; render() }
    else if (openness > 0.5) setOpen(0)
    else if (front?.full) expand(front)
  })

  let typing
  function type(text) {
    clearInterval(typing)
    setOpen(1)
    closeFolder()
    let i = 0
    typing = setInterval(() => {
      search.value = text.slice(0, ++i)
      render()
      if (i < text.length) return
      clearInterval(typing)
      const [best] = find(text, usage)
      tell(`“${text}” still finds ${best.name}. Click it to open it.`)
    }, 90)
  }
  host.addEventListener('click', event => {
    const action = event.target.closest('[data-do]')?.dataset.do
    if (!action) return
    clearInterval(typing)
    if (action === 'toggle') setOpen(openness < 0.5 ? 1 : 0)
    if (action === 'typo') type('calender')
    if (action === 'group') {
      setOpen(1)
      closeFolder()
      search.value = ''
      if (items.includes('Music') && items.includes('Podcasts')) drop('Music', 'Podcasts')
      else { render(); tell('Music is already in a folder. Press Undo to take it out.') }
    }
    if (action === 'undo' && history.length) {
      closeFolder()
      items = history.pop()
      search.value = ''
      render()
      tell('Undone. The real app remembers up to 50 layout changes.')
    }
  })
  small.addEventListener('change', renderDock)
  renderDock()
  setOpen(1)
  render()

  // Start on the desktop, then open, so visitors see what a launcher does.
  return ({ still }) => {
    if (still) return
    setOpen(0)
    const mine = moves
    setTimeout(() => { if (moves === mine) setOpen(1) }, 900)
  }
}
