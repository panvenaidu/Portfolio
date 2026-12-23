const MAPS = ['Ascent', 'Haven', 'Lotus', 'Sunset']
const SAMPLE = [
  ['Haven', 14, 17, false], ['Ascent', 19, 15, true], ['Lotus', 11, 18, false],
  ['Sunset', 22, 16, true], ['Ascent', 17, 17, false], ['Haven', 24, 13, true],
  ['Lotus', 20, 15, true],
]
const KEEP = 10

export default function mount(host) {
  const name = 'result-' + Math.random().toString(36).slice(2, 7)
  host.innerHTML = `
    <dl class="tallies" aria-live="polite">
      <div><dt>Win rate</dt><dd data-rate></dd></div>
      <div><dt>Kills per death</dt><dd data-ratio></dd></div>
    </dl>
    <figure class="kills">
      <div class="columns"></div>
      <div class="maps" aria-hidden="true"></div>
      <figcaption>Kills per match, oldest first. Solid columns are wins, outlined ones losses. The first seven are sample matches.</figcaption>
    </figure>
    <form class="match">
      <label>Map<select name="map">${MAPS.map(m => `<option>${m}</option>`).join('')}</select></label>
      <label>Kills<input name="kills" type="number" inputmode="numeric" min="0" max="50" value="26" required /></label>
      <label>Deaths<input name="deaths" type="number" inputmode="numeric" min="0" max="50" value="12" required /></label>
      <fieldset>
        <legend>Result</legend>
        <label class="pick"><input type="radio" name="${name}" value="win" checked /><span>Win</span></label>
        <label class="pick"><input type="radio" name="${name}" value="loss" /><span>Loss</span></label>
      </fieldset>
      <button class="button">Log match</button>
    </form>`

  const matches = SAMPLE.map(([map, kills, deaths, win]) => ({ map, kills, deaths, win }))
  const columns = host.querySelector('.columns')
  const form = host.querySelector('form')

  function render(fresh) {
    const recent = matches.slice(-KEEP)
    const top = Math.max(30, ...recent.map(m => m.kills))
    columns.replaceChildren(...recent.map((m, i) => {
      const column = document.createElement('div')
      column.className = `column ${m.win ? 'win' : 'loss'}`
      column.style.setProperty('--h', m.kills / top)
      if (fresh && i === recent.length - 1) column.classList.add('fresh')
      column.innerHTML = `<b>${m.kills}</b><i></i>`
      column.setAttribute('role', 'img')
      column.setAttribute('aria-label', `${m.map}, ${m.kills} kills, ${m.deaths} deaths, ${m.win ? 'win' : 'loss'}`)
      return column
    }))
    host.querySelector('.maps').innerHTML = recent.map(m => `<span>${m.map}</span>`).join('')
    const sum = key => matches.reduce((total, m) => total + Number(m[key]), 0)
    host.querySelector('[data-rate]').textContent = Math.round((sum('win') / matches.length) * 100) + '%'
    host.querySelector('[data-ratio]').textContent = (sum('kills') / Math.max(1, sum('deaths'))).toFixed(2)
  }

  function add(map, kills, deaths, win) {
    matches.push({ map, kills, deaths, win })
    columns.classList.remove('rise')
    render(true)
  }
  form.addEventListener('submit', event => {
    event.preventDefault()
    const data = new FormData(form)
    add(data.get('map'), +data.get('kills'), +data.get('deaths'), data.get(name) === 'win')
    // Roll a believable next score, so logging a few in a row is quick.
    form.elements.map.value = MAPS[Math.floor(Math.random() * MAPS.length)]
    form.elements.kills.value = 8 + Math.floor(Math.random() * 20)
    form.elements.deaths.value = 9 + Math.floor(Math.random() * 11)
  })
  render()

  return ({ still }) => { if (!still) columns.classList.add('rise') }
}
