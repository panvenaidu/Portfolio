// The apps on the demo Mac. Each entry says how its window looks and behaves.
const esc = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// name, icon file, category used for folder names, window width and height (% of the screen)
const LIST = [
  ['App Store', 'app-store', 'Productivity', 66, 70], ['Safari', 'safari', 'Browsers', 74, 78],
  ['Mail', 'mail', 'Communication', 64, 66], ['Contacts', 'contacts', 'Productivity', 50, 56],
  ['Calendar', 'calendar', 'Productivity', 64, 72], ['Reminders', 'reminders', 'Productivity', 54, 60],
  ['Notes', 'notes', 'Productivity', 62, 64], ['FaceTime', 'facetime', 'Communication', 56, 60],
  ['Messages', 'messages', 'Communication', 56, 62], ['Maps', 'maps', 'Travel', 68, 72],
  ['Find My', 'findmy', 'Utilities', 58, 62], ['Photo Booth', 'photo-booth', 'Photography', 46, 60],
  ['Image Playground', 'image-playground', 'Design', 48, 60], ['Photos', 'photos', 'Photography', 64, 68],
  ['Music', 'music', 'Music & Audio', 62, 66], ['Podcasts', 'podcasts', 'Music & Audio', 62, 66],
  ['TV', 'tv', 'Video', 62, 66], ['Voice Memos', 'voicememos', 'Music & Audio', 52, 58],
  ['Weather', 'weather', 'Weather', 56, 72], ['News', 'news', 'News', 62, 66],
  ['Stocks', 'stocks', 'Finance', 58, 62], ['Books', 'books', 'Books', 60, 64],
  ['Clock', 'clock', 'Utilities', 56, 48], ['Calculator', 'calculator', 'Utilities', 21, 60],
  ['Freeform', 'freeform', 'Productivity', 62, 66], ['Home', 'home', 'Lifestyle', 58, 62],
  ['Siri', 'siri', 'Utilities', 34, 34], ['iPhone Mirroring', 'iphone-mirroring', 'Utilities', 24, 68],
  ['Passwords', 'passwords', 'Utilities', 48, 54], ['System Settings', 'system-settings', 'Utilities', 54, 72],
  ['Journal', 'journal', 'Lifestyle', 54, 60], ['Phone', 'phone', 'Communication', 54, 60],
  ['Shortcuts', 'shortcuts', 'Utilities', 58, 62],
  ['Terminal', 'terminal', 'Developer Tools', 54, 54], ['TextEdit', 'textedit', 'Productivity', 46, 56],
  ['Preview', 'preview', 'Photography', 60, 68], ['QuickTime Player', 'quicktime-player', 'Video', 48, 52],
  ['Dictionary', 'dictionary', 'Reference', 46, 52], ['Stickies', 'stickies', 'Productivity', 24, 34],
  ['Font Book', 'font-book', 'Utilities', 58, 62], ['Activity Monitor', 'activity-monitor', 'Utilities', 52, 56],
  ['Disk Utility', 'disk-utility', 'Utilities', 54, 54], ['Chess', 'chess', 'Games', 40, 72],
  ['Games', 'games', 'Games', 60, 64], ['Finder', 'finder', 'Utilities', 62, 64],
]
export const APPS = LIST.map(([name, file, kind, w, h]) => ({ id: name, name, icon: `/mac/${file}.webp`, kind, w, h }))
export const byId = id => APPS.find(app => app.id === id)
export const SITES = { 'playvalorix.vercel.app': 'Valorix', 'urop-research-project.vercel.app': 'Fake News Research' }

/* Window layouts */
const side = (groups, active) => `<aside>${groups.map(([title, items]) => `
  ${title ? `<h5>${title}</h5>` : ''}${items.map(i => `<p${i === active ? ' class="on"' : ''}>${i}</p>`).join('')}`).join('')}</aside>`
const empty = (title, text = '') => `<div class="empty"><strong>${title}</strong>${text ? `<p>${text}</p>` : ''}</div>`
const split = (groups, active, main) => ({ html: `${side(groups, active)}<div class="pane">${main}</div>`, sidebar: true })

// Apps with no data on a new Mac show the empty screens you would see there.
const QUIET = {
  'App Store': [[['', ['Discover', 'Arcade', 'Create', 'Work', 'Play', 'Develop', 'Categories', 'Updates']]], 'Discover', empty('Cannot Connect to the App Store', 'This demo Mac isn’t signed in.')],
  FaceTime: [[['', ['All Calls', 'Missed']]], 'All Calls', empty('No Recents', 'The camera stays off in this demo.')],
  'Find My': [[['', ['People', 'Devices', 'Items']]], 'People', empty('Location Services Off', 'This demo never asks where you are.')],
  Music: [[['', ['Search', 'Home', 'New', 'Radio']], ['Library', ['Recently Added', 'Artists', 'Albums', 'Songs']], ['Playlists', ['All Playlists']]], 'Recently Added', empty('Add Music to Your Library', 'Songs and albums you add will appear here.')],
  Podcasts: [[['', ['Search', 'Home', 'New', 'Top Charts']], ['Library', ['Recently Updated', 'Shows', 'Saved', 'Downloaded', 'Latest Episodes']]], 'Shows', empty('No Shows', 'Shows you follow will appear here.')],
  TV: [[['', ['Search', 'Home', 'Store']], ['Library', ['Recently Added', 'Movies', 'TV Shows', 'Downloaded']]], 'Recently Added', empty('Your Library Is Empty', 'Movies and shows you buy will appear here.')],
  'Voice Memos': [[['', ['All Recordings', 'Favorites', 'Recently Deleted']]], 'All Recordings', empty('No Recordings', 'The microphone stays off in this demo.')],
  News: [[['', ['Search', 'Today', 'News+', 'Sports']], ['Favorites', ['Technology', 'Science']], ['Library', ['Saved Stories', 'History']]], 'Today', empty('You’re Not Connected', 'Turn on Wi-Fi to read the news.')],
  Stocks: [[['', ['Business News', 'My Symbols']]], 'My Symbols', empty('No Symbols', 'Search to add companies to your watchlist.')],
  Books: [[['', ['Search', 'Home', 'Book Store', 'Audiobook Store']], ['Library', ['All', 'Want to Read', 'Finished', 'PDFs']]], 'All', empty('Your Library Is Empty', 'Books and PDFs you add will appear here.')],
  Freeform: [[['', ['All Boards', 'Recents', 'Shared', 'Favorites', 'Recently Deleted']]], 'All Boards', empty('No Boards', 'Boards you create will appear here.')],
  Home: [[['', ['Home', 'Climate', 'Lights', 'Security']], ['Rooms', ['Default Room']]], 'Home', empty('No Accessories', 'For a house that responds, see my Smart Home project.')],
  Passwords: [[['', ['All', 'Passkeys', 'Codes', 'Wi-Fi', 'Security', 'Deleted']]], 'All', empty('Passwords Is Locked', 'Nothing is stored on this demo Mac.')],
  Journal: [[['', ['All Entries', 'Bookmarked', 'Recently Deleted']]], 'All Entries', empty('Start Journaling', 'Entries you write will appear here.')],
  Phone: [[['', ['Recents', 'Contacts', 'Keypad', 'Voicemail']]], 'Recents', empty('No Recents', 'Calls you make and receive will appear here.')],
  Shortcuts: [[['', ['Gallery', 'All Shortcuts', 'Recently Deleted']], ['Shortcuts', ['Quick Actions', 'Menu Bar', 'Share Sheet']]], 'All Shortcuts', empty('No Shortcuts', 'Shortcuts you create will appear here.')],
  Games: [[['', ['Home', 'Arcade', 'Play Together', 'Library']]], 'Library', empty('No Games Yet', 'Chess is in the same folder.')],
  Dictionary: [[['', ['All', 'Dictionary', 'Thesaurus', 'Apple', 'Wikipedia']]], 'All', empty('Type a Word to Look Up', 'Definitions will appear here.')],
}
const PLAIN = {
  'Photo Booth': '<div class="dark-pane">Camera is off<small>This demo never uses your camera.</small></div>',
  'QuickTime Player': '<div class="dark-pane">No File Open<small>Open a movie to play it here.</small></div>',
  'iPhone Mirroring': '<div class="dark-pane">iPhone Not Found<small>Bring your iPhone nearby and lock it.</small></div>',
  'Image Playground': empty('Describe an Image', 'Image creation isn’t available on this demo Mac.'),
  Siri: '<div class="siri"><i></i><strong>What can I help with?</strong></div>',
}

const NOTES = [
  ['Why I built Nivo', 'I loved opening Launchpad on my Mac. I’d pinch my thumb and three fingers together, swipe through the pages, and click the app I wanted.\n\nWhen Apple replaced it in macOS Tahoe, I missed that full-screen grid. So I built Nivo to bring it back.'],
  ['Things to try', 'Pinch on the trackpad to open Nivo.\n\nDrag Music onto Podcasts.\n\nSearch for “calender”.\n\nHold Shift while you minimize a window.'],
]

const setups = {
  Safari(el, mac) {
    el.innerHTML = `
      <div class="safari-bar">
        <button type="button" data-home aria-label="Start page">‹</button>
        <form><input aria-label="Address" placeholder="Search or enter website name" autocomplete="off" spellcheck="false" /></form>
      </div>
      <div class="web"></div>`
    const web = el.querySelector('.web')
    const address = el.querySelector('input')
    function start() {
      address.value = ''
      web.innerHTML = `<div class="start"><h4>Favorites</h4><div>${Object.entries(SITES).map(([host, title]) =>
        `<button type="button" data-site="${host}"><i>${title[0]}</i>${title}</button>`).join('')}</div></div>`
    }
    function go(host) {
      address.value = host
      if (!SITES[host]) {
        web.innerHTML = empty('Safari Can’t Open the Page', 'This demo only opens Panvee’s own sites. Try one from Favorites.')
        return
      }
      const frame = document.createElement('iframe')
      frame.title = SITES[host]
      frame.src = `https://${host}/`
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups')
      web.replaceChildren(frame)
      fit()
    }
    // Lay the site out at desktop width, then scale it to the window.
    function fit() {
      const frame = web.querySelector('iframe')
      if (!frame) return
      const scale = Math.min(1, web.clientWidth / (web.clientWidth < 420 ? 420 : 1180))
      frame.style.cssText = `width:${100 / scale}%;height:${100 / scale}%;transform:scale(${scale})`
    }
    new ResizeObserver(fit).observe(web)
    el.addEventListener('click', event => {
      const site = event.target.closest('[data-site]')
      if (site) go(site.dataset.site)
      if (event.target.closest('[data-home]')) start()
    })
    el.querySelector('form').addEventListener('submit', event => {
      event.preventDefault()
      go(address.value.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '').toLowerCase())
    })
    start()
  },

  Mail(el) {
    el.innerHTML = `${side([['Favorites', ['Inbox', 'Drafts', 'Sent']], ['On This Mac', ['Junk', 'Trash', 'Archive']]], 'Drafts')}
      <form class="pane compose">
        <p><span>To:</span> panveenaidu5@gmail.com</p>
        <label><span>Subject:</span><input name="subject" autocomplete="off" /></label>
        <textarea aria-label="Message" placeholder="Write to Panvee"></textarea>
        <button class="blue">Send</button>
      </form>`
    el.querySelector('form').addEventListener('submit', event => {
      event.preventDefault()
      const subject = encodeURIComponent(el.querySelector('input').value)
      const body = encodeURIComponent(el.querySelector('textarea').value)
      location.href = `mailto:panveenaidu5@gmail.com?subject=${subject}&body=${body}`
    })
  },

  Contacts(el) {
    el.innerHTML = `${side([['', ['All Contacts']], ['P', ['Panvee Naidu']]], 'Panvee Naidu')}
      <div class="pane card"><i>PN</i><h4>Panvee Naidu</h4><p>Software engineer</p>
        <dl><div><dt>email</dt><dd><a href="mailto:panveenaidu5@gmail.com">panveenaidu5@gmail.com</a></dd></div>
        <div><dt>GitHub</dt><dd><a href="https://github.com/panvenaidu" target="_blank" rel="noopener">panvenaidu</a></dd></div>
        <div><dt>home</dt><dd>Guntur, India</dd></div></dl></div>`
  },

  Calendar(el) {
    const today = new Date()
    let shown = new Date(today.getFullYear(), today.getMonth(), 1)
    const render = () => {
      const first = new Date(shown)
      first.setDate(1 - shown.getDay())
      const days = Array.from({ length: 42 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), first.getDate() + i))
      el.innerHTML = `<div class="cal-head"><h4><b>${shown.toLocaleDateString('en', { month: 'long' })}</b> ${shown.getFullYear()}</h4>
        <button type="button" data-step="-1" aria-label="Previous month">‹</button><button type="button" data-step="0">Today</button><button type="button" data-step="1" aria-label="Next month">›</button></div>
        <div class="cal">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<b>${d}</b>`).join('')}${days.map(d =>
          `<span class="${d.getMonth() === shown.getMonth() ? '' : 'other'}${d.toDateString() === today.toDateString() ? ' today' : ''}"><i>${d.getDate()}</i></span>`).join('')}</div>`
    }
    el.addEventListener('click', event => {
      const step = event.target.closest('[data-step]')?.dataset.step
      if (step === undefined) return
      shown = +step ? new Date(shown.getFullYear(), shown.getMonth() + +step, 1) : new Date(today.getFullYear(), today.getMonth(), 1)
      render()
    })
    render()
  },

  Reminders(el) {
    el.innerHTML = `${side([['', ['Today', 'Scheduled', 'All', 'Flagged']], ['My Lists', ['Reminders']]], 'Reminders')}
      <div class="pane todo"><h4>Reminders</h4><div class="items"></div>
      <form><input aria-label="New reminder" placeholder="New Reminder" autocomplete="off" /></form></div>`
    const items = el.querySelector('.items')
    const add = text => {
      const label = document.createElement('label')
      label.innerHTML = `<input type="checkbox" /><span>${esc(text)}</span>`
      items.append(label)
    }
    ;['Pinch to open Nivo', 'Drag one app onto another', 'Email Panvee'].forEach(add)
    el.querySelector('form').addEventListener('submit', event => {
      event.preventDefault()
      const input = event.target.querySelector('input')
      if (input.value.trim()) add(input.value.trim())
      input.value = ''
    })
  },

  Notes(el) {
    const notes = NOTES.map(note => [...note])
    let at = 0
    el.innerHTML = '<aside class="list"></aside><div class="pane note"><h4></h4><div contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Note"></div></div>'
    const body = el.querySelector('[contenteditable]')
    const render = () => {
      el.querySelector('aside').innerHTML = `<h5>Notes</h5>${notes.map(([title, text], i) =>
        `<button type="button" data-note="${i}" class="${i === at ? 'on' : ''}"><b>${title}</b><small>${esc(text.slice(0, 34))}…</small></button>`).join('')}`
      el.querySelector('h4').textContent = notes[at][0]
      body.textContent = notes[at][1]
    }
    el.addEventListener('click', event => {
      const note = event.target.closest('[data-note]')
      if (!note) return
      at = +note.dataset.note
      render()
    })
    body.addEventListener('input', () => { notes[at][1] = body.innerText })
    render()
  },

  Messages(el) {
    el.innerHTML = `${side([['', ['Panvee Naidu']]], 'Panvee Naidu')}
      <div class="pane chat"><div class="bubbles"></div>
      <form><input aria-label="Message" placeholder="iMessage" autocomplete="off" /></form></div>`
    const bubbles = el.querySelector('.bubbles')
    el.querySelector('form').addEventListener('submit', event => {
      event.preventDefault()
      const input = event.target.querySelector('input')
      const text = input.value.trim()
      if (!text) return
      const bubble = document.createElement('p')
      bubble.textContent = text
      bubbles.append(bubble)
      bubbles.querySelector('small')?.remove()
      const status = document.createElement('small')
      const link = document.createElement('a')
      link.href = `mailto:panveenaidu5@gmail.com?body=${encodeURIComponent(text)}`
      link.textContent = 'Email it to me instead'
      status.append('Not Delivered. This is a demo. ', link)
      bubbles.append(status)
      input.value = ''
      bubbles.scrollTop = bubbles.scrollHeight
    })
  },

  Maps(el) {
    el.innerHTML = `<iframe class="fill" title="Map of Guntur, India" src="https://www.openstreetmap.org/export/embed.html?bbox=80.38%2C16.26%2C80.50%2C16.35&layer=mapnik"></iframe>`
  },

  Weather(el) {
    el.classList.add('sky')
    el.innerHTML = '<p class="loading">Loading the weather in Guntur…</p>'
    const looks = code => code < 1 ? ['☀️', 'Clear'] : code < 3 ? ['🌤️', 'Partly Cloudy'] : code < 4 ? ['☁️', 'Cloudy'] : code < 50 ? ['🌫️', 'Fog'] : code < 70 ? ['🌧️', 'Rain'] : code < 80 ? ['🌨️', 'Snow'] : code < 95 ? ['🌦️', 'Showers'] : ['⛈️', 'Thunderstorms']
    fetch('https://api.open-meteo.com/v1/forecast?latitude=16.31&longitude=80.44&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKolkata&forecast_days=7')
      .then(response => { if (!response.ok) throw new Error(response.status); return response.json() })
      .then(({ current, hourly, daily }) => {
        const icon = (code, day = 1) => (code < 3 && !day ? '🌙' : looks(code)[0])
        const from = Math.max(0, hourly.time.findIndex(t => t >= current.time.slice(0, 13)))
        const deg = n => Math.round(n) + '°'
        el.innerHTML = `<div class="now"><h4>Guntur</h4><strong>${deg(current.temperature_2m)}</strong><p>${looks(current.weather_code)[1]}</p><p>H:${deg(daily.temperature_2m_max[0])} L:${deg(daily.temperature_2m_min[0])}</p></div>
          <div class="hours">${Array.from({ length: 9 }, (_, i) => { const at = from + i; return `<p>${i ? new Date(hourly.time[at]).toLocaleTimeString('en', { hour: 'numeric' }) : 'Now'}<span>${icon(hourly.weather_code[at], hourly.is_day[at])}</span><b>${deg(hourly.temperature_2m[at])}</b></p>` }).join('')}</div>
          <div class="days">${daily.time.map((day, i) => `<p><b>${i ? new Date(day + 'T12:00').toLocaleDateString('en', { weekday: 'short' }) : 'Today'}</b><span>${looks(daily.weather_code[i])[0]}</span><span>${deg(daily.temperature_2m_min[i])}</span><b>${deg(daily.temperature_2m_max[i])}</b></p>`).join('')}</div>
          <small>Live data from <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a></small>`
      })
      .catch(() => { el.innerHTML = '<p class="loading">Weather Unavailable. Close this window and try again.</p>' })
  },

  Photos(el) {
    const photos = [['/portrait.webp', 'Portrait of Panvee Naidu'], ['/assets/nivo-preview.webp', 'Nivo on macOS'], ['/assets/valorix-preview.jpg', 'The Valorix home page']]
    el.innerHTML = `${side([['Photos', ['Library', 'Favorites', 'Recently Saved']], ['Albums', ['All Albums', 'Screenshots']]], 'Library')}
      <div class="pane photos">${photos.map(([src, alt]) => `<button type="button"><img src="${src}" alt="${alt}" loading="lazy" /></button>`).join('')}</div>`
    const pane = el.querySelector('.photos')
    pane.addEventListener('click', event => {
      const photo = event.target.closest('button')
      if (!photo) return
      pane.classList.toggle('one')
      pane.querySelectorAll('button').forEach(b => b.classList.toggle('chosen', b === photo && pane.classList.contains('one')))
    })
  },

  Clock(el) {
    const cities = [['Guntur', 'Asia/Kolkata'], ['Cupertino', 'America/Los_Angeles'], ['London', 'Europe/London'], ['Tokyo', 'Asia/Tokyo']]
    el.classList.add('clocks')
    el.innerHTML = cities.map(([city]) => `<div><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" />
      ${Array.from({ length: 12 }, (_, i) => `<path class="tick" d="M50 6v7" transform="rotate(${i * 30} 50 50)" />`).join('')}
      <path class="hand h" d="M50 52V27" /><path class="hand m" d="M50 52V14" /><path class="hand s" d="M50 58V12" /></svg><b>${city}</b><span></span></div>`).join('')
    const tick = () => {
      if (!el.isConnected) return clearInterval(timer)
      const now = new Date()
      cities.forEach(([, zone], i) => {
        const at = new Date(now.toLocaleString('en-US', { timeZone: zone }))
        const [h, m, s] = [at.getHours(), at.getMinutes(), at.getSeconds()]
        const set = (hand, angle) => el.children[i].querySelector(hand).setAttribute('transform', `rotate(${angle} 50 50)`)
        set('.h', (h % 12) * 30 + m / 2)
        set('.m', m * 6 + s / 10)
        set('.s', s * 6)
        el.children[i].querySelector('span').textContent = now.toLocaleTimeString('en', { timeZone: zone, hour: 'numeric', minute: '2-digit' })
      })
    }
    const timer = setInterval(tick, 1000)
    setTimeout(tick)
  },

  Calculator(el) {
    el.classList.add('calc')
    const keys = ['AC', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '=']
    el.innerHTML = `<output>0</output><div>${keys.map(k => `<button type="button" class="${'÷×−+='.includes(k) ? 'op' : 'AC±%'.includes(k) ? 'fn' : ''}${k === '0' ? ' wide' : ''}">${k}</button>`).join('')}</div>`
    const out = el.querySelector('output')
    let entry = '0'
    let total = null
    let pending = null
    let fresh = true
    const sums = { '÷': (a, b) => a / b, '×': (a, b) => a * b, '−': (a, b) => a - b, '+': (a, b) => a + b }
    const show = n => {
      const value = Number(n)
      out.textContent = !Number.isFinite(value) ? 'Error' : typeof n === 'string' && n.endsWith('.') ? n : String(+value.toPrecision(9))
    }
    function press(key) {
      if (/\d/.test(key)) { entry = fresh || entry === '0' ? key : (entry + key).slice(0, 12); fresh = false }
      else if (key === '.') { entry = fresh ? '0.' : entry.includes('.') ? entry : entry + '.'; fresh = false }
      else if (key === 'AC') { entry = '0'; total = pending = null; fresh = true }
      else if (key === '±') entry = String(-entry)
      else if (key === '%') entry = String(entry / 100)
      else {
        if (pending && !fresh) total = sums[pending](total, +entry)
        else if (!pending || !fresh) total = +entry
        pending = key === '=' ? null : key
        entry = String(total)
        fresh = true
      }
      show(entry)
    }
    el.addEventListener('click', event => { const key = event.target.closest('button'); if (key) press(key.textContent) })
    el.tabIndex = -1
    el.addEventListener('keydown', event => {
      const key = { '/': '÷', '*': '×', '-': '−', Enter: '=', c: 'AC' }[event.key] ?? event.key
      if (keys.includes(key)) { event.preventDefault(); press(key) }
    })
  },

  'System Settings'(el, mac) {
    const root = document.documentElement
    const panes = {
      Appearance: () => `<h4>Appearance</h4><div class="looks">${['Light', 'Dark'].map(look =>
        `<button type="button" data-look="${look}" class="${(root.dataset.theme === 'dark') === (look === 'Dark') ? 'on' : ''}"><i class="${look}"></i>${look}</button>`).join('')}</div><p>This changes the whole website too.</p>`,
      'Desktop & Dock': () => `<h4>Desktop &amp; Dock</h4>
        <label class="row">Magnification<input type="checkbox" role="switch" data-set="magnify" ${mac.settings.magnify ? 'checked' : ''} /></label>
        <label class="row">Minimize windows using<select data-set="effect"><option ${mac.settings.effect === 'Genie' ? 'selected' : ''}>Genie</option><option ${mac.settings.effect === 'Scale' ? 'selected' : ''}>Scale</option></select></label>`,
      About: () => '<h4>About</h4><p>A MacBook drawn in HTML and CSS for this portfolio. Nivo itself runs on macOS 26 or later.</p>',
    }
    let at = 'Appearance'
    const render = () => {
      el.innerHTML = `<aside>${Object.keys(panes).map(name => `<button type="button" data-pane="${name}" class="${name === at ? 'on' : ''}">${name}</button>`).join('')}</aside><div class="pane settings">${panes[at]()}</div>`
    }
    el.addEventListener('click', event => {
      const pane = event.target.closest('[data-pane]')
      const look = event.target.closest('[data-look]')
      if (look && (root.dataset.theme === 'dark') !== (look.dataset.look === 'Dark')) document.querySelector('.theme').click()
      if (pane) at = pane.dataset.pane
      if (pane || look) render()
    })
    el.addEventListener('change', event => {
      const { set } = event.target.dataset
      if (set) mac.settings[set] = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    })
    render()
  },

  Terminal(el, mac) {
    el.classList.add('term')
    el.innerHTML = '<div class="lines"></div><form><label><span>visitor@macbook ~ %</span><input aria-label="Command" autocomplete="off" autocapitalize="off" spellcheck="false" /></label></form>'
    const lines = el.querySelector('.lines')
    const input = el.querySelector('input')
    const print = text => {
      const line = document.createElement('p')
      line.textContent = text
      lines.append(line)
      el.scrollTop = el.scrollHeight
    }
    print('Type help to see what works here.')
    const commands = {
      help: () => 'help   ls   open <app>   swift test   whoami   date   echo   clear',
      ls: () => APPS.slice(0, 12).map(app => app.name.replace(/ /g, '\\ ') + '.app').join('   ') + '   …',
      whoami: () => 'visitor',
      date: () => new Date().toString(),
      clear: () => { lines.replaceChildren(); return '' },
    }
    el.querySelector('form').addEventListener('submit', event => {
      event.preventDefault()
      const command = input.value.trim()
      input.value = ''
      print('visitor@macbook ~ % ' + command)
      if (!command) return
      let reply
      if (command.startsWith('echo ')) reply = command.slice(5)
      else if (command === 'swift test') reply = '✔ Test run with 49 tests in 0 suites passed after 0.250 seconds.  (recorded from Nivo’s real test run)'
      else if (command.startsWith('open ')) {
        const wanted = command.slice(5).replace(/^-a\s+/, '').replace(/["\\]|\.app$/g, '').toLowerCase()
        const app = APPS.find(a => a.name.toLowerCase() === wanted)
        if (app) mac.open(app.id)
        reply = app ? '' : `Unable to find application named '${wanted}'`
      } else reply = Object.hasOwn(commands, command) ? commands[command]() : `zsh: command not found: ${command.split(' ')[0]}`
      if (reply) print(reply)
    })
    el.addEventListener('click', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }) })
  },

  TextEdit(el) { el.innerHTML = '<textarea class="paper" aria-label="Document" placeholder="Start typing"></textarea>' },
  Stickies(el) { el.innerHTML = '<textarea class="sticky" aria-label="Sticky note">Pinch to open Nivo.\nSpread to close it.</textarea>' },
  Preview(el) { el.innerHTML = '<div class="viewer"><img src="/assets/nivo-preview.webp" alt="Nivo open on a Mac, showing a seven by five grid of apps" /></div>' },
  'Font Book'(el) {
    el.innerHTML = `${side([['', ['All Fonts', 'My Fonts']], ['Families', ['Anek Latin']]], 'Anek Latin')}
      <div class="pane specimen"><h4>Anek Latin</h4><p>ABCDEFGHIJKLM<br />NOPQRSTUVWXYZ<br />abcdefghijklm<br />nopqrstuvwxyz<br />1234567890</p><small>The typeface this website is set in, by Ek Type.</small></div>`
  },
  'Activity Monitor'(el, mac) {
    const running = ['Nivo', 'Dock', 'WindowServer', ...mac.running()]
    el.innerHTML = `<table><thead><tr><th>Process Name</th><th>Status</th></tr></thead><tbody>${[...new Set(running)].map(name => `<tr><td>${name}</td><td>Running</td></tr>`).join('')}</tbody></table>`
  },
  'Disk Utility'(el) {
    el.innerHTML = `${side([['Internal', ['Macintosh HD']]], 'Macintosh HD')}<div class="pane disk"><img src="/mac/disk-utility.webp" alt="" /><h4>Macintosh HD</h4><p>APFS Volume Group</p><div class="bar-used"></div><p>Nothing here is a real disk.</p></div>`
  },
  Finder(el, mac) {
    el.innerHTML = `${side([['Favorites', ['Applications', 'Desktop', 'Documents', 'Downloads']], ['Locations', ['Macintosh HD']]], 'Applications')}
      <div class="pane files">${APPS.filter(app => app.id !== 'Finder').map(app => `<button type="button" data-open="${app.id}"><img src="${app.icon}" alt="" loading="lazy" /><span>${app.name}</span></button>`).join('')}</div>`
    el.addEventListener('click', event => { const file = event.target.closest('[data-open]'); if (file) mac.open(file.dataset.open) })
  },

  Chess(el) {
    el.classList.add('chess')
    const glyphs = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
    let board = [...'rnbqkbnrpppppppp' + '.'.repeat(32) + 'PPPPPPPPRNBQKBNR']
    let white = true
    let from = null
    let over = false
    const isWhite = piece => piece !== '.' && piece === piece.toUpperCase()
    // Standard piece moves. No castling, en passant or check warnings.
    function allowed(a, b) {
      const piece = board[a]
      const target = board[b]
      if (target !== '.' && isWhite(target) === isWhite(piece)) return false
      const [ar, ac, br, bc] = [a >> 3, a & 7, b >> 3, b & 7]
      const [dr, dc] = [br - ar, bc - ac]
      const clear = () => {
        const [sr, sc] = [Math.sign(dr), Math.sign(dc)]
        for (let r = ar + sr, c = ac + sc; r !== br || c !== bc; r += sr, c += sc) if (board[r * 8 + c] !== '.') return false
        return true
      }
      const straight = !dr || !dc
      const diagonal = Math.abs(dr) === Math.abs(dc)
      switch (piece.toLowerCase()) {
        case 'p': {
          const ahead = isWhite(piece) ? -1 : 1
          if (!dc && target === '.') return dr === ahead || (dr === 2 * ahead && ar === (isWhite(piece) ? 6 : 1) && clear())
          return Math.abs(dc) === 1 && dr === ahead && target !== '.'
        }
        case 'n': return Math.abs(dr * dc) === 2
        case 'k': return Math.abs(dr) < 2 && Math.abs(dc) < 2
        case 'b': return diagonal && clear()
        case 'r': return straight && clear()
        default: return (straight || diagonal) && clear()
      }
    }
    const render = () => {
      el.innerHTML = `<div class="board">${board.map((piece, i) => `<button type="button" data-at="${i}" aria-label="${'abcdefgh'[i & 7]}${8 - (i >> 3)}${piece === '.' ? '' : ' ' + (isWhite(piece) ? 'white ' : 'black ') + piece}"
        class="${((i >> 3) + i) % 2 ? 'dark' : ''}${i === from ? ' from' : ''}${from !== null && allowed(from, i) ? ' can' : ''}${isWhite(piece) ? ' white' : ''}">${piece === '.' ? '' : glyphs[piece.toLowerCase()] + '\uFE0E'}</button>`).join('')}</div>
        <p>${over ? `${white ? 'Black' : 'White'} wins` : `${white ? 'White' : 'Black'} to move`}</p>`
    }
    el.addEventListener('click', event => {
      const square = event.target.closest('[data-at]')
      if (!square || over) return
      const at = +square.dataset.at
      if (from !== null && allowed(from, at)) {
        if (board[at].toLowerCase() === 'k') over = true
        board[at] = /p/i.test(board[from]) && (at < 8 || at > 55) ? (white ? 'Q' : 'q') : board[from]
        board[from] = '.'
        from = null
        white = !white
      } else from = board[at] !== '.' && isWhite(board[at]) === white ? at : null
      render()
    })
    render()
  },
}

// Fills a window. Returns true when the app has a sidebar.
export function setup(app, el, mac) {
  if (setups[app.id]) setups[app.id](el, mac)
  else if (QUIET[app.id]) el.innerHTML = split(...QUIET[app.id]).html
  else el.innerHTML = PLAIN[app.id] ?? empty(app.name)
  return Boolean(el.querySelector(':scope > aside'))
}
