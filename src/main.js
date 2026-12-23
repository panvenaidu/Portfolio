import { flexType } from './flex-type.js'

const root = document.documentElement

/* Header: clear over the opening panel, solid once you scroll back up. */
const bar = document.querySelector('.bar')
let last = scrollY
function onScroll() {
  const y = scrollY
  bar.classList.toggle('solid', y > 80)
  if (Math.abs(y - last) > 6) {
    bar.classList.toggle('away', y > last && y > 200)
    last = y
  }
}
addEventListener('scroll', onScroll, { passive: true })
bar.addEventListener('focusin', () => bar.classList.remove('away'))
onScroll()

/* Theme */
const theme = document.querySelector('.theme')
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark')
theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark'
  if (dark) root.dataset.theme = 'dark'
  else delete root.dataset.theme
  theme.setAttribute('aria-pressed', dark)
  try {
    localStorage.setItem('pn-theme', dark ? 'dark' : 'light')
  } catch {}
})

/* Guntur time */
const clock = document.querySelector('[data-clock]')
const format = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata',
})
const tick = () => { clock.textContent = format.format(new Date()) }
tick()
setInterval(tick, 15000)

/* Copy email */
const copy = document.querySelector('[data-copy]')
copy.addEventListener('click', async () => {
  const label = 'Copy email'
  try {
    await navigator.clipboard.writeText(copy.dataset.copy)
    copy.textContent = 'Copied'
  } catch {
    copy.textContent = copy.dataset.copy
  }
  setTimeout(() => { copy.textContent = label }, 2000)
})

/* Runs fn the first time el scrolls into view. */
const once = (el, fn, options) => {
  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    seen.disconnect()
    fn()
  }, options)
  seen.observe(el)
}

/* Footer: the page lifts off a still panel, as long as the panel fits the screen. */
const contact = document.querySelector('.contact')
const panel = contact.querySelector('.contact-panel')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const fit = () => contact.classList.toggle('reveal', !calm.matches && panel.offsetHeight <= innerHeight + 1)
new ResizeObserver(fit).observe(panel)
addEventListener('resize', fit)
calm.addEventListener('change', fit)
fit()
// Tabbing to a link that is still covered brings the whole footer into view.
contact.addEventListener('focusin', event => {
  if (!event.target.matches(':focus-visible')) return
  if (contact.getBoundingClientRect().top > 1) contact.scrollIntoView({ behavior: 'instant' })
})

// Watch the moving window, since the panel itself is always on screen.
const signature = document.querySelector('.signature')
once(contact, () => signature.classList.add('drawn'), { threshold: 0.35 })

document.fonts.load('800 100px "Anek Latin Variable"').then(() => {
  document.querySelectorAll('[data-flex]').forEach(flexType)
})

/* Project demos. Each one loads once, either when it gets close or when the page is idle. */
const demos = {
  nivo: () => import('./demos/nivo.js'),
  news: () => import('./demos/news.js'),
  house: () => import('./demos/house.js'),
  valorix: () => import('./demos/valorix.js'),
}
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const hosts = [...document.querySelectorAll('[data-demo]')]
const loading = new Map()
function load(host) {
  if (!loading.has(host)) loading.set(host, demos[host.dataset.demo]().then(({ default: mount }) => {
    const intro = mount(host)
    let touched = false
    const stop = () => { touched = true }
    host.addEventListener('pointerdown', stop, { once: true })
    host.addEventListener('keydown', stop, { once: true })
    host.addEventListener('change', stop, { once: true })
    // The opening move shows that the demo is live. It gives way to the visitor.
    once(host, () => { if (!touched) intro({ still, touched: () => touched }) }, { threshold: 0.25 })
  }))
  return loading.get(host)
}
hosts.forEach(host => once(host, () => load(host), { rootMargin: '800px' }))

/* Demos make the page taller. Load them all early, and before any jump to a
   section, so nothing moves while someone is scrolling. */
const loadAll = () => Promise.allSettled(hosts.map(load))
const whenIdle = window.requestIdleCallback ?? (run => setTimeout(run, 200))
if (document.readyState === 'complete') whenIdle(loadAll)
else addEventListener('load', () => whenIdle(loadAll), { once: true })

const section = hash => hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)))
document.addEventListener('click', async event => {
  const link = event.target.closest('a[href*="#"]')
  if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (link.origin !== location.origin || link.pathname !== location.pathname) return
  const target = section(link.hash)
  if (!target || link.matches('.skip')) return
  event.preventDefault()
  await loadAll()
  if (location.hash !== link.hash) history.pushState(null, '', link.hash)
  target.scrollIntoView()
})
// Arriving at a section from another page: settle on it once the page has its full height.
if (section(location.hash)) {
  let moved = false
  const move = () => { moved = true }
  for (const type of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(type, move, { once: true, passive: true })
  const font = document.fonts.load('400 1em "Anek Latin Variable"')
  Promise.allSettled([loadAll(), font]).then(() => new Promise(requestAnimationFrame)).then(() => { if (!moved) section(location.hash)?.scrollIntoView({ behavior: 'instant' }) })
}
