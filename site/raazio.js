// Raazio consent banner: one web component, no dependencies.
// Usage: <script src="raazio.js"></script>
//        <raazio-consent site="my-shop" policy-url="/privacy"></raazio-consent>

(() => {
  const KEY = 'raazio-consent';
  const VERSION = '0.1.0';

  const TEXT = {
    en: {
      title: 'Your data, your choice',
      body: 'We use your personal data only for the purposes you allow. You can change or withdraw your consent at any time.',
      necessary: ['Necessary', 'Needed for the site to work. Always on.'],
      analytics: ['Analytics', 'Helps us see which pages are used.'],
      marketing: ['Marketing', 'Lets us show you offers that fit you.'],
      accept: 'Accept all',
      reject: 'Reject all',
      choose: 'Choose',
      save: 'Save my choice',
      policy: 'Privacy notice',
      saved: 'Your choice is saved.'
    },
    hi: {
      title: 'आपका डेटा, आपकी मर्ज़ी',
      body: 'हम आपका निजी डेटा सिर्फ़ उन्हीं कामों के लिए इस्तेमाल करते हैं जिनकी आप अनुमति देते हैं। आप अपनी सहमति कभी भी बदल या वापस ले सकते हैं।',
      necessary: ['ज़रूरी', 'साइट चलाने के लिए ज़रूरी। हमेशा चालू।'],
      analytics: ['एनालिटिक्स', 'हमें दिखाता है कि कौन-से पेज देखे जाते हैं।'],
      marketing: ['मार्केटिंग', 'आपके काम के ऑफ़र दिखाने के लिए।'],
      accept: 'सब स्वीकार करें',
      reject: 'सब अस्वीकार करें',
      choose: 'चुनें',
      save: 'मेरी पसंद सेव करें',
      policy: 'प्राइवेसी नोटिस',
      saved: 'आपकी पसंद सेव हो गई।'
    }
  };

  const PURPOSES = ['necessary', 'analytics', 'marketing'];

  const store = {
    get() {
      try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
    },
    set(v) {
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked */ }
    },
    clear() {
      try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
    }
  };

  const id = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

  const css = `
    :host{all:initial;font:15px/1.5 var(--raazio-font,system-ui,sans-serif);color:var(--raazio-ink,#111)}
    .box{background:var(--raazio-bg,#fff);border:1px solid var(--raazio-line,#111);border-radius:var(--raazio-radius,14px);padding:18px;max-width:560px;box-shadow:0 10px 30px rgba(0,0,0,.12)}
    :host(:not([mode=inline])) .box{position:fixed;left:16px;right:16px;bottom:16px;margin:auto;z-index:2147483000}
    h2{font-size:18px;margin:0 0 6px}
    p{margin:0 0 14px}
    .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    button{font:inherit;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--raazio-ink,#111);background:transparent;color:inherit;cursor:pointer}
    button.main{background:var(--raazio-accent,#00a86b);border-color:var(--raazio-accent,#00a86b);color:#fff}
    button:focus-visible{outline:3px solid var(--raazio-accent,#00a86b);outline-offset:2px}
    a{color:inherit}
    label{display:flex;gap:10px;padding:10px 0;border-top:1px solid rgba(0,0,0,.1)}
    label small{display:block;opacity:.75}
    input{width:20px;height:20px;accent-color:var(--raazio-accent,#00a86b);flex:none;margin-top:2px}
    .list{margin-bottom:12px}
    .done{font-weight:600}
  `;

  class RaazioConsent extends HTMLElement {
    static get observedAttributes() { return ['lang']; }

    connectedCallback() {
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      this.picking = false;
      const saved = store.get();
      if (saved && this.getAttribute('mode') !== 'inline') { this.hidden = true; return; }
      this.render();
    }

    attributeChangedCallback() { if (this.shadowRoot) this.render(); }

    get t() { return TEXT[this.getAttribute('lang')] || TEXT.en; }

    render(msg) {
      const t = this.t;
      const policy = this.getAttribute('policy-url');
      const saved = store.get();
      const on = p => p === 'necessary' || (saved ? saved.purposes.includes(p) : false);
      const list = PURPOSES.map(p => `
        <label><input type="checkbox" name="${p}" ${on(p) ? 'checked' : ''} ${p === 'necessary' ? 'disabled' : ''}>
        <span><b>${t[p][0]}</b><small>${t[p][1]}</small></span></label>`).join('');
      this.shadowRoot.innerHTML = `<style>${css}</style>
        <div class="box" role="dialog" aria-label="${t.title}">
          <h2>${t.title}</h2>
          <p>${t.body}${policy ? ` <a href="${policy}">${t.policy}</a>` : ''}</p>
          ${this.picking ? `<div class="list">${list}</div>` : ''}
          ${msg ? `<p class="done">${msg}</p>` : ''}
          <div class="row">
            ${this.picking
              ? `<button class="main" data-a="save">${t.save}</button>`
              : `<button class="main" data-a="accept">${t.accept}</button>
                 <button data-a="reject">${t.reject}</button>
                 <button data-a="choose">${t.choose}</button>`}
          </div>
        </div>`;
      this.shadowRoot.querySelectorAll('button').forEach(b => b.addEventListener('click', () => this.act(b.dataset.a)));
    }

    act(a) {
      if (a === 'choose') { this.picking = true; return this.render(); }
      let purposes = ['necessary'];
      if (a === 'accept') purposes = [...PURPOSES];
      if (a === 'save') {
        purposes = PURPOSES.filter(p => p === 'necessary' || this.shadowRoot.querySelector(`input[name=${p}]`).checked);
      }
      this.record(purposes);
    }

    record(purposes) {
      const entry = {
        id: id(),
        site: this.getAttribute('site') || location.hostname,
        purposes,
        lang: this.getAttribute('lang') || 'en',
        notice: this.getAttribute('notice-version') || '1',
        kit: VERSION,
        at: new Date().toISOString()
      };
      store.set(entry);
      const endpoint = this.getAttribute('endpoint');
      if (endpoint) {
        fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(entry), keepalive: true }).catch(() => {});
      }
      this.dispatchEvent(new CustomEvent('raazio:consent', { detail: entry, bubbles: true, composed: true }));
      this.picking = false;
      if (this.getAttribute('mode') === 'inline') this.render(this.t.saved);
      else this.hidden = true;
    }

    reopen() {
      this.hidden = false;
      this.picking = true;
      this.render();
    }
  }

  if (!customElements.get('raazio-consent')) customElements.define('raazio-consent', RaazioConsent);

  window.Raazio = {
    get: () => store.get(),
    allows: p => !!(store.get() && store.get().purposes.includes(p)),
    withdraw() {
      store.clear();
      document.querySelectorAll('raazio-consent').forEach(el => el.reopen());
    }
  };
})();
