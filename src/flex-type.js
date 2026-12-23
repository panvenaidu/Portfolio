// Type that always fills its line. Letters near the pointer widen along the
// font's width axis and the rest narrow, so the total never changes.
const MIN = 75
const MAX = 125
const STOPS = [75, 100, 125]
const probes = new Map()

function measure(char) {
  if (!probes.has(char)) {
    const probe = document.createElement('span')
    probe.textContent = char
    probe.style.cssText =
      'position:absolute;visibility:hidden;white-space:pre;font:800 1000px "Anek Latin Variable"'
    document.body.append(probe)
    probes.set(char, STOPS.map(stop => {
      probe.style.fontStretch = stop + '%'
      return probe.getBoundingClientRect().width / 1000
    }))
    probe.remove()
  }
  return probes.get(char)
}

const clamp = value => Math.min(MAX, Math.max(MIN, value))
function advance([narrow, normal, wide], stretch) {
  return stretch < 100
    ? narrow + ((normal - narrow) * (stretch - 75)) / 25
    : normal + ((wide - normal) * (stretch - 100)) / 25
}

export function flexType(el) {
  const words = [...el.children]
  const letters = words.flatMap(word => {
    const spans = [...word.textContent].map(char => {
      const span = document.createElement('span')
      span.textContent = char
      span.widths = measure(char)
      return span
    })
    word.replaceChildren(...spans)
    return [spans]
  })
  const stacked = matchMedia('(max-width: 700px)')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  let lines = []
  let box

  function layout() {
    box = el.getBoundingClientRect()
    const groups = stacked.matches ? letters.map((l, i) => [l, words[i]]) : [[letters.flat(), words[0]]]
    const gap = stacked.matches ? 0 : parseFloat(getComputedStyle(words[1]).marginLeft)
    lines = groups.map(([spans, word]) => {
      const size = parseFloat(getComputedStyle(word).fontSize)
      return { spans, room: (el.clientWidth - gap) / size - 0.004 }
    })
    draw()
  }

  // pull: 0 to 1, focus: 0 to 1 across the line
  const state = { focus: 0.5, pull: 0 }
  const goal = { focus: 0.5, pull: 0 }

  function draw() {
    for (const { spans, room } of lines) {
      const lift = spans.map((_, i) => {
        const distance = (i + 0.5) / spans.length - state.focus
        return state.pull * 62 * Math.exp(-(distance ** 2) / 0.022)
      })
      let low = 0
      let high = 130
      for (let i = 0; i < 18; i++) {
        const base = (low + high) / 2
        const total = spans.reduce((sum, s, n) => sum + advance(s.widths, clamp(base + lift[n])), 0)
        if (total > room) high = base
        else low = base
      }
      spans.forEach((s, n) => { s.style.fontStretch = clamp(low + lift[n]).toFixed(2) + '%' })
    }
  }

  let frame = 0
  function run() {
    state.focus += (goal.focus - state.focus) * 0.14
    state.pull += (goal.pull - state.pull) * 0.1
    draw()
    const settled = Math.abs(goal.focus - state.focus) < 0.001 && Math.abs(goal.pull - state.pull) < 0.002
    frame = settled ? 0 : requestAnimationFrame(run)
  }
  const wake = () => { if (!frame) frame = requestAnimationFrame(run) }

  layout()
  el.classList.add('ready')
  new ResizeObserver(layout).observe(el.parentElement)
  stacked.addEventListener('change', layout)
  if (calm.matches) return

  const area = el.closest('section, footer') ?? el
  let sweeping = false
  area.addEventListener('pointermove', event => {
    if (sweeping) return
    box = el.getBoundingClientRect()
    const away = Math.max(0, box.top - event.clientY, event.clientY - box.bottom)
    goal.focus = (event.clientX - box.left) / box.width
    if (state.pull < 0.05) state.focus = goal.focus
    goal.pull = Math.max(0, 1 - away / (box.height * 1.6))
    wake()
  }, { passive: true })
  area.addEventListener('pointerleave', () => { goal.pull = 0; wake() })

  if (el.dataset.flex === 'sweep') {
    // One pass across the name on arrival, so the letters give the trick away.
    sweeping = true
    state.focus = -0.2
    state.pull = 1
    const start = performance.now()
    const pass = now => {
      const t = Math.min(1, (now - start) / 1700)
      const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
      state.focus = -0.2 + eased * 1.4
      state.pull = 1
      draw()
      if (t < 1) return requestAnimationFrame(pass)
      state.pull = goal.pull = 0
      sweeping = false
    }
    requestAnimationFrame(pass)
  }
}
