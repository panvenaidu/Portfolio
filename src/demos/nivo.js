// A small Nivo. Search ranking and folder names are ported from
// NivoKit/Search.swift and NivoKit/FolderNaming.swift.
const APPS = [
  ['Browser', 'Browsers'], ['Mail', 'Communication'], ['Contacts', 'Productivity'], ['Calendar', 'Productivity'],
  ['Reminders', 'Productivity'], ['Notes', 'Productivity'], ['Messages', 'Communication'],
  ['Maps', 'Travel'], ['Photos', 'Photography'], ['Camera', 'Photography'], ['Music', 'Music & Audio'],
  ['Podcasts', 'Music & Audio'], ['Video', 'Video'], ['Voice Memos', 'Music & Audio'],
  ['Weather', 'Weather'], ['News', 'News'], ['Stocks', 'Finance'], ['Books', 'Books'],
  ['Clock', 'Utilities'], ['Calculator', 'Utilities'], ['Terminal', 'Developer Tools'],
  ['Code Editor', 'Developer Tools'], ['Chess', 'Games'], ['Rocket Run', 'Games'], ['Passwords', 'Utilities'],
  ['System Settings', 'Utilities'], ['Whiteboard', 'Productivity'], ['Home', 'Lifestyle'],
].map(([name, kind], i) => ({ id: name, name, kind, tint: i }))
// The nine tiles of Nivo's own icon
const TINTS = ['#e8453c', '#f0892b', '#dd9f00', '#3dae52', '#3fa9f0', '#3552e0', '#7a55e0', '#c052e8', '#e64a78']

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

const HINT = matchMedia('(pointer: coarse)').matches
  ? 'Pinch the screen with two fingers to open it, and spread to close. Tap an app to launch it.'
  : 'Pinch on your trackpad over the screen to open it, and spread to close. Drag one app onto another to make a folder.'
const byId = id => APPS.find(app => app.id === id)
const icon = app => `<i style="--tint:${TINTS[app.tint % 9]}">${app.name[0]}</i>`

export default function mount(host) {
  host.innerHTML = `
    <div class="mac">
      <div class="desk" aria-hidden="true">
        <div class="window"><b></b><p></p></div>
      </div>
      <div class="launcher">
        <input type="search" aria-label="Search apps" placeholder="Search apps" autocomplete="off" spellcheck="false" />
        <div class="apps"></div>
        <p class="none" hidden>No apps match. Clear the search to see them all.</p>
      </div>
      <div class="folder" hidden>
        <input aria-label="Folder name" maxlength="24" />
        <div class="apps"></div>
      </div>
    </div>
    <div class="nivo-keys">
      <button type="button" class="button" data-do="toggle">Close Nivo</button>
      <button type="button" class="quiet" data-do="typo">Search with a typo</button>
      <button type="button" class="quiet" data-do="group">Drop Chess on Rocket Run</button>
      <button type="button" class="quiet" data-do="undo" hidden>Undo</button>
    </div>
    <p class="fine nivo-note" role="status">${HINT}</p>`

  const $ = selector => host.querySelector(selector)
  const mac = $('.mac')
  const launcher = $('.launcher')
  const grid = $('.launcher .apps')
  const search = $('.launcher input')
  const folder = $('.folder')
  const folderName = $('.folder input')
  const note = $('.nivo-note')
  const undo = $('[data-do=undo]')
  const toggle = $('[data-do=toggle]')
  const usage = {}
  const history = []
  // An item is an app id, or a folder of them.
  let items = APPS.map(app => app.id)
  let opened = null
  let openness = 1

  const tell = text => { note.textContent = text }

  function tile(item) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'app'
    if (typeof item === 'string') {
      const app = byId(item)
      button.dataset.app = item
      button.innerHTML = `${icon(app)}<span>${app.name}</span>`
    } else {
      button.dataset.folder = item.id
      button.innerHTML = `<i class="bundle">${item.apps.slice(0, 9).map(id => icon(byId(id))).join('')}</i><span></span>`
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

  /* Opening follows the fingers: 0 is the desktop, 1 is the launcher. */
  let moves = 0
  function setOpen(value, moving) {
    moves++
    openness = Math.min(1, Math.max(0, value))
    mac.classList.toggle('moving', Boolean(moving))
    mac.style.setProperty('--open', openness)
    const shut = openness < 0.5
    launcher.inert = shut
    if (shut) closeFolder()
    toggle.textContent = shut ? 'Open Nivo' : 'Close Nivo'
  }
  let settle
  mac.addEventListener('wheel', event => {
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
  mac.addEventListener('touchmove', event => { if (event.touches.length > 1) event.preventDefault() }, { passive: false })
  mac.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') return
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (touches.size === 2) grip = { size: spread(), from: openness }
  })
  mac.addEventListener('pointermove', event => {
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
  mac.addEventListener('pointerup', lift)
  mac.addEventListener('pointercancel', lift)

  function launch(id) {
    usage[id] = (usage[id] ?? 0) + 1
    $('.window b').textContent = id
    mac.classList.add('launched')
    search.value = ''
    closeFolder()
    setOpen(0)
    render()
    tell(`${id} is open. Pinch, or press Open Nivo, to go back.`)
  }

  /* Folders */
  function openFolder(id) {
    opened = items.find(item => item.id === id)
    if (!opened) return
    folderName.value = opened.name
    $('.folder .apps').replaceChildren(...opened.apps.map(tile))
    folder.hidden = false
    launcher.inert = true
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
    launcher.inert = openness < 0.5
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
    tell(`Nivo named the folder “${into.name}” from what’s inside. Open it to rename it.`)
  }

  // Dragging is for mice and trackpads, so a finger can still scroll the page.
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

  mac.addEventListener('click', event => {
    const app = event.target.closest('.app')
    if (app?.dataset.app) return launch(app.dataset.app)
    if (app) return openFolder(app.dataset.folder)
    if (opened && !event.target.closest('.folder')) return closeFolder()
    if (event.target.closest('input')) return
    if (!opened && openness < 0.5) setOpen(1)
  })
  search.addEventListener('input', () => render())
  search.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return
    const first = grid.querySelector('.app')
    if (search.value.trim() && first) launch(first.dataset.app)
  })
  folderName.addEventListener('keydown', event => { if (event.key === 'Enter') closeFolder() })
  host.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return
    // Escape steps back one level at a time, as it does in the app.
    if (opened) closeFolder()
    else if (search.value) { search.value = ''; render() }
    else setOpen(0)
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
      tell(`“${text}” still finds ${best.name}. Press Return in the search field to open it.`)
    }, 90)
  }
  host.querySelector('.nivo-keys').addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.do
    if (!action) return
    clearInterval(typing)
    if (action === 'toggle') setOpen(openness < 0.5 ? 1 : 0)
    if (action === 'typo') type('calender')
    if (action === 'group') {
      setOpen(1)
      closeFolder()
      search.value = ''
      if (items.includes('Chess') && items.includes('Rocket Run')) drop('Chess', 'Rocket Run')
      else { render(); tell('Chess is already in a folder. Press Undo to take it out.') }
    }
    if (action === 'undo' && history.length) {
      closeFolder()
      items = history.pop()
      search.value = ''
      render()
      tell('Undone. The real app remembers up to 50 layout changes.')
    }
  })
  setOpen(1)
  render()

  // Start on the desktop, then open, so visitors see what a launcher does.
  return ({ still }) => {
    if (still) return
    setOpen(0)
    const mine = moves
    setTimeout(() => { if (moves === mine) setOpen(1) }, 700)
  }
}
