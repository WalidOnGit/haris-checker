// Mock mail client. The panel on the right is the real popup (popup.html) fed with the selected email.
(function () {
  const list = document.getElementById('list'),
    view = document.getElementById('view'),
    pop = document.getElementById('pop');
  const subj = document.getElementById('subject'),
    from = document.getElementById('from'),
    body = document.getElementById('body');
  let current = 0,
    ready = false;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  // Translate the selected demo record into engine input for the embedded popup.
  // Wait for BR_READY so the iframe has installed its message listener.
  function post() {
    if (!ready) return;
    const m = window.DEMO_EMAILS[current];
    pop.contentWindow.postMessage(
      {
        type: 'BR_EMAIL',
        email: {
          senderName: m.fromName,
          senderAddr: m.fromAddr,
          subject: m.subject,
          body: m.body.join('\n'),
          links: m.link ? [{ text: m.link.label, href: m.link.url }] : [],
          attachments: m.attachment ? [m.attachment] : []
        }
      },
      '*'
    );
  }
  // Draw the selected email, then send its data to the analysis panel.
  function show(i) {
    current = i;
    const m = window.DEMO_EMAILS[i];
    list
      .querySelectorAll('.item')
      .forEach((n, k) => n.classList.toggle('sel', k === i));
    const dir = m.lang === 'ar' ? 'rtl' : 'ltr';
    view.setAttribute('dir', dir);
    view.setAttribute('lang', m.lang);
    subj.textContent = m.subject;
    from.textContent = '';
    from.appendChild(el('b', null, m.fromName + ' '));
    from.appendChild(el('span', 'addr', '<' + m.fromAddr + '>'));
    body.textContent = '';
    m.body.forEach((p, k) => {
      body.appendChild(el('p', null, p));
      if (m.link && k === Math.min(1, m.body.length - 1)) {
        const a = el('a', null, m.link.label);
        a.href = '#';
        a.addEventListener('click', (e) => e.preventDefault());
        const wrap = el('p');
        wrap.setAttribute('dir', 'ltr');
        wrap.style.textAlign = dir === 'rtl' ? 'right' : 'left';
        wrap.appendChild(a);
        body.appendChild(wrap);
      }
    });
    if (m.attachment) body.appendChild(el('span', 'att', '📎 ' + m.attachment));
    post();
  }
  window.addEventListener('message', (ev) => {
    if (ev.data && ev.data.type === 'BR_READY') {
      ready = true;
      post();
    }
  });
  window.DEMO_EMAILS.forEach((m, i) => {
    const it = el('div', 'item');
    it.setAttribute('dir', m.lang === 'ar' ? 'rtl' : 'ltr');
    it.appendChild(el('div', 'f', m.fromName));
    it.appendChild(el('div', 's', m.subject));
    it.addEventListener('click', () => show(i));
    list.appendChild(it);
  });
  show(0);
})();
