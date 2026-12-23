// A real counter-based one-time password (RFC 4226). The browser's Web Crypto
// plays the token here: the key is created non-extractable and stays inside it.
async function code(key, counter) {
  const message = new DataView(new ArrayBuffer(8))
  message.setBigUint64(0, BigInt(counter))
  const mac = new DataView(await crypto.subtle.sign('HMAC', key, message.buffer))
  const offset = mac.getUint8(19) & 15
  return String((mac.getUint32(offset) & 0x7fffffff) % 1e6).padStart(6, '0')
}

export default function mount(host) {
  const id = 'otp-' + Math.random().toString(36).slice(2, 7)
  host.innerHTML = `
    <div class="token">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="36" cy="60" r="22" /><path d="M58 60h52M92 60v18M108 60v13" /></svg>
      <p>Token</p>
      <p class="counter">Counter <output data-counter>0</output></p>
      <button type="button" class="button" data-make>Make a code</button>
      <button type="button" class="quiet" data-steal>Try to copy the key</button>
    </div>
    <div class="till">
      <p class="digits" aria-live="polite" aria-label="No code yet">${'<span>–</span>'.repeat(6)}</p>
      <form>
        <label for="${id}">Check in with your code</label>
        <div class="field"><input id="${id}" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}" title="Six digits" required /><button>Verify</button></div>
      </form>
      <p class="verdict" role="status">Make a code, then type it in. Each one works once.</p>
    </div>
    <p class="fine">Here your browser’s Web Crypto stands in for SoftHSM. The codes are real HMAC one-time passwords.</p>`

  const digits = host.querySelector('.digits')
  const input = host.querySelector('input')
  const verdict = host.querySelector('.verdict')
  const used = new Set()
  let counter = 0
  let made = false
  const key = crypto.subtle?.generateKey({ name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])

  function tell(text, mood = '') {
    verdict.textContent = text
    verdict.dataset.mood = mood
  }
  async function make() {
    if (!key) return tell('This browser only allows Web Crypto on a secure page.', 'bad')
    const next = await code(await key, counter)
    made = true
    digits.setAttribute('aria-label', [...next].join(' '))
    digits.replaceChildren(...[...next].map((digit, i) => {
      const span = document.createElement('span')
      span.textContent = digit
      span.style.animationDelay = i * 45 + 'ms'
      return span
    }))
    digits.classList.remove('spent')
    tell('Now type it in.')
  }

  host.querySelector('[data-make]').addEventListener('click', make)
  host.querySelector('[data-steal]').addEventListener('click', async () => {
    if (!key) return make()
    try {
      await crypto.subtle.exportKey('raw', await key)
      tell('The key came out. That should not happen.', 'bad')
    } catch (error) {
      tell(`Refused by your browser. ${error.name}: ${error.message || 'key is not extractable'}`, 'bad')
    }
  })
  host.querySelector('form').addEventListener('submit', async event => {
    event.preventDefault()
    if (!key) return make()
    const typed = input.value
    if (made && typed === (await code(await key, counter))) {
      used.add(typed)
      counter++
      made = false
      host.querySelector('[data-counter]').textContent = counter
      digits.classList.add('spent')
      tell('You’re in. That code is now spent, so try it again.', 'good')
    } else if (used.has(typed)) {
      tell('Already used. The counter has moved on.', 'bad')
    } else {
      tell(made ? 'That doesn’t match the token.' : 'Make a new code first.', 'bad')
    }
  })

  return make
}
