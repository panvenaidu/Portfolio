// The same nine devices, topics and wattages as 0_mqtt_simulator.py in panvenaidu/smart-home-mqtt
const DEVICES = {
  'living room light': { type: 'light', on: false, watts: 18, alias: /living( room)? (light|lamp)/ },
  'kitchen light': { type: 'light', on: false, watts: 15, alias: /kitchen (light|lamp)/ },
  'bedroom light': { type: 'light', on: false, watts: 12, alias: /bed ?room (light|lamp)/ },
  'smart tv': { type: 'appliance', on: false, watts: 120, alias: /\b(tv|television)\b/ },
  'coffee machine': { type: 'appliance', on: false, watts: 900, alias: /coffee/ },
  refrigerator: { type: 'appliance', on: true, watts: 100, alias: /fridge|refrigerator/ },
  'bedroom fan': { type: 'appliance', on: false, watts: 45, alias: /\bfan\b/ },
  thermostat: { type: 'climate', on: true, watts: 35, temp: 72, alias: /thermostat|temperature/ },
  'security camera': { type: 'security', on: true, watts: 25, alias: /camera/ },
}
const TRY = ['Turn on the bedroom light and the fan', 'Start the coffee machine', 'Turn everything off']

const DRAWING = `
<svg viewBox="0 0 640 440" role="group" aria-label="House with nine devices">
  <circle class="moon" cx="566" cy="56" r="22" />
  <path class="stars" d="M40 60h.01M118 28h.01M232 40h.01M470 34h.01M612 128h.01M24 168h.01M520 104h.01" />
  <path class="roof" d="M44 138 320 40 596 138z" />
  <rect class="shell" x="60" y="134" width="520" height="280" />
  <rect class="room" data-room="bedroom light" x="70" y="144" width="290" height="126" />
  <rect class="room" x="370" y="144" width="200" height="126" />
  <rect class="room" data-room="living room light" x="70" y="280" width="270" height="126" />
  <rect class="room" data-room="kitchen light" x="350" y="280" width="220" height="126" />
  <path class="ground" d="M0 414h640" />
  <g class="furniture">
    <path d="M90 270v-44h8v18h108a14 14 0 0 1 14 14v12h-8v-8H98v8z" /><rect x="102" y="230" width="34" height="13" rx="5" />
    <path d="M104 372v-18a10 10 0 0 1 10-10h84a10 10 0 0 1 10 10v18zM88 372a8 8 0 0 1 16 0v6h104v-6a8 8 0 0 1 16 0v28h-6v6h-8v-6H102v6h-8v-6h-6z" />
    <rect x="244" y="386" width="76" height="20" />
    <path d="M362 356h122v50h-6v-42H362z" /><rect x="362" y="364" width="116" height="42" opacity=".55" />
    <path d="M392 270v-10h64v10zM400 260v-10h64v10zM408 250v-10h64v10zM500 270v-78h44v78z" opacity=".55" />
  </g>
  <g class="device" data-device="bedroom light"><rect class="hit" x="222" y="196" width="46" height="74" /><path class="body" d="M243 270v-34h4v34zM234 212h22l8 26h-38z" /></g>
  <g class="device" data-device="bedroom fan"><rect class="hit" x="122" y="144" width="116" height="48" /><path class="body" d="M178 144h4v18h-4z" /><g class="blades"><rect class="body" x="132" y="160" width="96" height="6" rx="3" /></g><circle class="body" cx="180" cy="163" r="7" /></g>
  <g class="device" data-device="thermostat"><rect class="hit" x="414" y="166" width="60" height="60" /><circle class="body" cx="444" cy="196" r="23" /><text x="444" y="203" text-anchor="middle">72°</text></g>
  <g class="device" data-device="living room light"><rect class="hit" x="182" y="280" width="56" height="54" /><path class="body" d="M208 280h4v20h-4zM199 300h22l12 20h-46z" /></g>
  <g class="device" data-device="smart tv"><rect class="hit" x="236" y="332" width="92" height="56" /><rect class="body screen" x="242" y="336" width="80" height="46" rx="3" /></g>
  <g class="device" data-device="kitchen light"><rect class="hit" x="426" y="280" width="56" height="54" /><path class="body" d="M452 280h4v14h-4zM440 294h28l6 14h-40z" /></g>
  <g class="device" data-device="coffee machine"><rect class="hit" x="366" y="312" width="56" height="46" /><path class="steam" d="M389 322q-5-6 0-11t0-11M399 322q-5-6 0-11t0-11" /><path class="body" d="M374 356v-30h40v9h-26v14h26v7z" /><rect class="body" x="395" y="338" width="13" height="10" rx="2" /></g>
  <g class="device" data-device="refrigerator"><rect class="hit" x="496" y="302" width="68" height="104" /><path class="body" d="M502 312a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v28h-56zM502 344h56v62h-56z" /><path class="handle" d="M509 320v14M509 350v18" /></g>
  <g class="device" data-device="security camera"><rect class="hit" x="8" y="284" width="54" height="50" /><path class="beam" d="M24 316 0 414h62z" /><path class="body" d="M60 292v18l-14-3 1-8zM22 296l28 5-4 18-28-6z" /><circle class="led" cx="24" cy="306" r="3" /></g>
</svg>`

export default function mount(host) {
  const id = 'command-' + Math.random().toString(36).slice(2, 7)
  host.innerHTML = `
    <div class="house-stage">${DRAWING}
      <p class="watts"><output></output> being used</p>
    </div>
    <div class="house-desk">
      <form>
        <label for="${id}">Tell the house what to do</label>
        <div class="field"><input id="${id}" type="text" autocomplete="off" spellcheck="false" placeholder="Turn on the kitchen light" /><button>Send</button></div>
      </form>
      <div class="tries">${TRY.map(t => `<button type="button">${t}</button>`).join('')}</div>
      <div class="log" role="log" aria-label="Messages published to the broker"><p class="log-empty">Messages to the broker show up here.</p></div>
    </div>`

  const home = structuredClone(Object.fromEntries(
    Object.entries(DEVICES).map(([name, { alias, ...rest }]) => [name, rest]),
  ))
  const input = host.querySelector('input')
  const log = host.querySelector('.log')
  const total = host.querySelector('output')

  function render() {
    for (const [name, device] of Object.entries(home)) {
      const g = host.querySelector(`[data-device="${name}"]`)
      g.classList.toggle('on', device.on)
      g.setAttribute('aria-pressed', device.on)
      host.querySelector(`[data-room="${name}"]`)?.classList.toggle('lit', device.on)
    }
    host.querySelector('[data-device=thermostat] text').textContent = home.thermostat.temp + '°'
    const watts = Object.values(home).reduce((sum, d) => sum + (d.on ? d.watts : 0), 0)
    total.textContent = watts.toLocaleString('en') + ' W'
  }

  function say(topic, payload) {
    log.querySelector('.log-empty')?.remove()
    const line = document.createElement('p')
    const left = document.createElement('span')
    left.textContent = topic
    line.append(left)
    if (payload) {
      const right = document.createElement('b')
      right.textContent = payload
      line.append(right)
    }
    log.prepend(line)
    while (log.children.length > 5) log.lastChild.remove()
  }

  function set(name, on) {
    home[name].on = on
    say(`home/${home[name].type}/${name}`, on ? 'ON' : 'OFF')
    render()
  }

  // Splits a compound command and handles each instruction on its own.
  function obey(command) {
    let action
    let understood = 0
    for (const part of command.toLowerCase().split(/\band\b|\bthen\b|[,.;]/)) {
      if (/\b(off|stop|disable|kill)\b/.test(part)) action = false
      else if (/\b(on|start|enable|make|brew)\b/.test(part)) action = true
      const temp = part.match(/(\d{2})/)
      if (temp && /thermostat|temperature|degrees|°/.test(part)) {
        home.thermostat.temp = Math.min(90, Math.max(50, +temp[1]))
        say('home/climate/thermostat', `{"temp": ${home.thermostat.temp}}`)
        render()
        understood++
        continue
      }
      if (action === undefined) continue
      const names = Object.keys(DEVICES)
      let found = names.filter(name => DEVICES[name].alias.test(part))
      if (/\b(everything|all)\b/.test(part)) found = /light/.test(part) ? names.filter(n => home[n].type === 'light') : names
      else if (/\blights\b/.test(part) && !found.length) found = names.filter(n => home[n].type === 'light')
      found.forEach(name => { if (home[name].on !== action || found.length < 4) set(name, action) })
      understood += found.length
    }
    if (!understood) say('I didn’t catch that. Try “turn on the tv” or “set the temperature to 68”.')
  }

  host.querySelector('form').addEventListener('submit', event => {
    event.preventDefault()
    const command = input.value.trim() || input.placeholder
    obey(command)
    input.value = ''
  })
  host.querySelector('.tries').addEventListener('click', event => {
    const button = event.target.closest('button')
    if (button) obey(button.textContent)
  })
  host.querySelectorAll('.device').forEach(g => {
    const name = g.dataset.device
    g.setAttribute('role', 'button')
    g.setAttribute('tabindex', '0')
    g.setAttribute('aria-label', name)
    g.addEventListener('click', () => set(name, !home[name].on))
    g.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      set(name, !home[name].on)
    })
  })
  render()

  return ({ still, touched }) => {
    const command = 'Turn on the living room light and the tv'
    if (still) return obey(command)
    let i = 0
    const type = setInterval(() => {
      if (touched()) {
        clearInterval(type)
        if (input.value === command.slice(0, i)) input.value = ''
        return
      }
      input.value = command.slice(0, ++i)
      if (i < command.length) return
      clearInterval(type)
      setTimeout(() => {
        if (touched()) return
        obey(command)
        input.value = ''
      }, 350)
    }, 38)
  }
}
