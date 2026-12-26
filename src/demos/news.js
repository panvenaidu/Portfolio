// Held-out test results from github.com/panvenaidu/Fake-News-Detection
const RUNS = {
  'title+none': { name: 'BERT', accuracy: 82.39, f1: '0.7746' },
  'blind+resnet': { name: 'ResNet-50', accuracy: 81.16, f1: '0.6618' },
  'blind+deit': { name: 'DeiT III', accuracy: 83.13, f1: '0.7131' },
  'title+resnet': { name: 'BERT + ResNet-50', accuracy: 88.15, f1: '0.8264' },
  'title+deit': { name: 'BERT + DeiT III', accuracy: 90.73, f1: '0.8616' },
}
const DOTS = 1000

export default function mount(host) {
  const id = 'image-' + Math.random().toString(36).slice(2, 7)
  host.innerHTML = `
    <div class="news-controls">
      <fieldset>
        <legend>Title</legend>
        <label class="pick"><input type="checkbox" name="title" checked /><span>BERT</span></label>
      </fieldset>
      <fieldset>
        <legend>Image</legend>
        <label class="pick"><input type="radio" name="${id}" value="none" checked /><span>No image</span></label>
        <label class="pick"><input type="radio" name="${id}" value="resnet" /><span>ResNet-50</span></label>
        <label class="pick"><input type="radio" name="${id}" value="deit" /><span>DeiT III</span></label>
      </fieldset>
      <p class="news-score" aria-live="polite"><output></output><span></span></p>
    </div>
    <div class="dots" aria-hidden="true"></div>
    <p class="fine">
      The 1,000 dots stand for the held-out test set. Red dots show the share each model got wrong;
      their positions are random.
    </p>`

  const field = host.querySelector('.dots')
  field.append(...Array.from({ length: DOTS }, () => document.createElement('i')))
  // One fixed shuffle, so a better model visibly fixes some of the same mistakes.
  const order = [...field.children]
  let seed = 7
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647
    const j = seed % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }

  const title = host.querySelector('[name=title]')
  const images = [...host.querySelectorAll('[type=radio]')]
  const score = host.querySelector('output')
  const note = host.querySelector('.news-score span')
  let shown = 0
  let frame
  let settle

  function count(to) {
    cancelAnimationFrame(frame)
    const from = shown
    const start = performance.now()
    const step = now => {
      const t = Math.min(1, Math.max(0, now - start) / 500)
      shown = from + (to - from) * (1 - (1 - t) ** 3)
      score.textContent = shown.toFixed(2) + '%'
      if (t < 1) frame = requestAnimationFrame(step)
    }
    // Only count between two real scores, never up from zero.
    if (!shown || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      clearTimeout(settle)
      shown = to
      score.textContent = to.toFixed(2) + '%'
    } else {
      frame = requestAnimationFrame(step)
      // Land on the right number even if the tab is throttled.
      clearTimeout(settle)
      settle = setTimeout(() => step(start + 500), 560)
    }
  }

  function update() {
    const image = images.find(i => i.checked).value
    const run = RUNS[`${title.checked ? 'title' : 'blind'}+${image}`]
    field.classList.toggle('blind', !run)
    if (!run) {
      cancelAnimationFrame(frame)
      clearTimeout(settle)
      shown = 0
      score.textContent = '0 inputs'
      note.textContent = 'Give the model a title or an image.'
      return
    }
    const wrong = Math.round(DOTS * (1 - run.accuracy / 100))
    order.forEach((dot, i) => dot.classList.toggle('wrong', i < wrong))
    count(run.accuracy)
    note.textContent = `${run.name} test accuracy. Macro-F1 ${run.f1}.`
  }
  host.addEventListener('change', update)
  update()

  return ({ still, touched }) => {
    const pick = value => {
      if (touched()) return
      images.find(i => i.value === value).checked = true
      update()
    }
    if (still) return pick('deit')
    setTimeout(pick, 900, 'resnet')
    setTimeout(pick, 2100, 'deit')
  }
}
