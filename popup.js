// Popup: asks the open Gmail tab for its analysis and draws it.
// Text that comes from the email is always inserted with textContent.
(function () {
  const DEFAULTS = { lang: 'auto' };
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage;
  const params = new URLSearchParams(location.search);
  const app = document.getElementById('app');
  // last: most recent analysis; open: whether the explanation panel is expanded.
  let settings = Object.assign({}, DEFAULTS),
    last = null,
    open = false;
  // Build elements without interpreting email text as HTML.
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  // Display bands match background.js: green <35, orange <70, then red.
  const tone = (p) => (p >= 70 ? 'red' : p >= 35 ? 'orange' : 'green');
  const SECTIONS = [
    'provider',
    'sender',
    'links',
    'attachments',
    'request',
    'pressure'
  ];

  // Section color reflects its strongest cue, independently of the overall index.
  function sectionTone(cues) {
    if (!cues.length) return 'green';
    return cues.some((c) => c.weight >= 3) ? 'red' : 'orange';
  }
  // Rebuild the popup from settings and last; auto language selects Arabic or French.
  function render() {
    const result = last;
    const lang =
      settings.lang === 'auto'
        ? result && result.lang === 'ar'
          ? 'ar'
          : 'fr'
        : settings.lang;
    const T = BR_I18N[lang],
      U = T.ui;
    document.documentElement.lang = lang;
    document.documentElement.dir = T.dir;
    document
      .querySelectorAll('.seg button')
      .forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset.lang === settings.lang))
      );
    document.querySelector('.seg [data-lang="auto"]').textContent = U.auto;
    app.textContent = '';
    if (!result) return empty(U.emptyTitle, U.emptyText);

    // Grey = incomplete: nothing found, but the sender or the text could not be read.
    // Missing information is not shown as green. Warnings found are always kept.
    const missing = result.facts.missing || [];
    const t =
      result.status === 'incomplete' && tone(result.percent) === 'green'
        ? 'grey'
        : tone(result.percent);
    // --- score ---
    const score = el('section', 'score ' + t);
    const top = el('div', 'score-top');
    const pct = el('div', 'pct', t === 'grey' ? '?' : String(result.percent));
    if (t !== 'grey') pct.appendChild(el('small', null, '%'));
    pct.setAttribute('dir', 'ltr');
    const txt = el('div', 'score-txt');
    txt.appendChild(el('div', 'score-label', U.index));
    txt.appendChild(
      el(
        'div',
        'verdict',
        t === 'green' && result.cues.length ? U.verdict.greenWeak : U.verdict[t]
      )
    );
    top.appendChild(pct);
    top.appendChild(txt);
    score.appendChild(top);
    const meter = el('div', 'meter');
    meter.setAttribute('role', 'img');
    meter.setAttribute(
      'aria-label',
      t === 'grey' ? U.verdict.grey : U.index + ' ' + result.percent + '%'
    );
    ['green', 'orange', 'red'].forEach((z) => {
      const i = el('i');
      if (z === t) i.className = 'on';
      meter.appendChild(i);
    });
    if (t !== 'grey') {
      const pin = el('span', 'pin');
      pin.style.insetInlineStart =
        Math.max(1, Math.min(99, result.percent)) + '%';
      meter.appendChild(pin);
    }
    score.appendChild(meter);
    if (t === 'green') score.appendChild(el('p', 'note', U.greenNote));
    if (t === 'grey') score.appendChild(el('p', 'note', U.greyNote));
    // Say exactly what could not be checked, also when warnings were found.
    missing.forEach((m) =>
      score.appendChild(
        el('p', 'note warnnote', m === 'language' ? U.notRead : U.missing[m])
      )
    );
    // Which languages were read (shown when the email is Darija or mixes languages).
    const L = result.facts.languages || [];
    if (result.facts.textRead && (result.facts.mixed || L.includes('dar')))
      score.appendChild(
        el('p', 'note langnote', U.langs(L, result.facts.mixed))
      );
    app.appendChild(score);

    // main reason, in one line
    if (result.cues.length) {
      const c = result.cues[0],
        reason = el('p', 'reason');
      reason.appendChild(el('span', null, (T.cues[c.id] || [c.id])[0]));
      score.appendChild(reason);
    }
    // --- what to do: always visible on orange and red ---
    if (t !== 'green') {
      const todo = el('section', 'todo ' + t);
      todo.appendChild(el('h2', null, T.advice));
      const ol = el('ol');
      T.steps.forEach((s) => ol.appendChild(el('li', null, s)));
      todo.appendChild(ol);
      app.appendChild(todo);
    }
    // --- one button opens the details ---
    const more = el('button', 'more', T.why);
    more.type = 'button';
    more.setAttribute('aria-expanded', String(open));
    const parts = el('section', 'parts');
    parts.hidden = !open;
    more.textContent = open ? T.hide : T.why;
    more.addEventListener('click', () => {
      open = !open;
      parts.hidden = !open;
      more.textContent = open ? T.hide : T.why;
      more.setAttribute('aria-expanded', String(open));
    });
    app.appendChild(more);
    // Each section combines descriptive facts with the rules assigned to it.
    SECTIONS.forEach((key) => {
      const cues = result.cues.filter((c) => c.section === key);
      if (key === 'provider' && !cues.length) return;
      if (key === 'attachments' && !result.facts.attachments.length) return;
      const unread =
        !result.facts.textRead &&
        (key === 'request' || key === 'pressure') &&
        !cues.length;
      const st = unread ? 'grey' : sectionTone(cues);
      const part = el('div', 'part ' + st);
      const head = el('div', 'part-head');
      head.appendChild(
        el('span', 'dot', st === 'green' ? '✓' : st === 'grey' ? '?' : '!')
      );
      head.appendChild(el('span', 'part-name', U.sections[key]));
      head.appendChild(
        el(
          'span',
          'pill',
          st === 'grey'
            ? U.notReadShort
            : U.status[st === 'green' ? 'ok' : st === 'orange' ? 'warn' : 'bad']
        )
      );
      const body = el('div', 'part-body');
      const F = result.facts,
        I = U.info;
      const row = (dl, k, v, mono) => {
        dl.appendChild(el('dt', null, k));
        dl.appendChild(el('dd', mono ? 'mono' : null, v));
      };
      const info = (text, kind) => {
        const p = el('p', 'info ' + (kind || ''));
        p.appendChild(
          el('span', 'tick', kind === 'good' ? '✓' : kind === 'bad' ? '!' : '•')
        );
        p.appendChild(el('span', null, text));
        body.appendChild(p);
      };
      if (key === 'sender' && F.senderAddr) {
        const dl = el('dl', 'fact');
        if (F.senderName) row(dl, I.name, F.senderName);
        row(dl, U.from, F.senderAddr, true);
        if (F.senderDomain) row(dl, I.site, F.senderDomain, true);
        body.appendChild(dl);
        if (F.nameMatchesDomain === true && !cues.length)
          info(I.nameOk, 'good');
        if (F.nameMatchesDomain === false && !cues.length) info(I.nameNo);
        if (F.freeMail) info(I.free);
      }
      if (key === 'links') {
        if (!F.linkCount) info(U.noLinks);
        else {
          info(I.nLinks(F.linkCount));
          const dl = el('dl', 'fact');
          F.linkSites
            .slice(0, 6)
            .forEach((x) =>
              row(
                dl,
                x.domain,
                x.sender && !cues.length
                  ? I.senderSite
                  : x.common
                    ? I.commonSite
                    : ''
              )
            );
          dl.classList.add('sites');
          body.appendChild(dl);
          if (F.allLinksToSender && !cues.length) info(I.allSender, 'good');
          if (!F.secureLinks) info(I.notSecure);
        }
      }
      if (key === 'attachments') {
        const dl = el('dl', 'fact sites');
        F.attachments.forEach((a) => row(dl, a.name, a.risky ? I.risky : ''));
        body.appendChild(dl);
      }
      if (key === 'request' && F.textRead) {
        if (F.topics.length) {
          const asked = cues.length > 0;
          const sep = lang === 'ar' ? '، ' : ', ';
          info(
            I.talks +
              (lang === 'ar' ? ': ' : ' : ') +
              F.topics.map((t) => I.topics[t]).join(sep) +
              sep +
              (asked ? I.asked : I.notAsked),
            asked ? 'bad' : ''
          );
          if (F.topics.some((t) => t === 'password' || t === 'code'))
            info(I.remind);
        } else info(I.noTopics, 'good');
      }
      cues.forEach((c) => {
        const [title, expl] = T.cues[c.id] || [c.id, ''];
        const d = el('div', 'cue');
        d.appendChild(el('b', null, title));
        d.appendChild(el('p', null, expl));
        if (c.evidence) d.appendChild(el('span', 'ev', c.evidence));
        body.appendChild(d);
      });
      if (!cues.length && key === 'pressure' && F.textRead)
        info(U.okText.pressure, 'good');
      if (F.checks[key])
        body.appendChild(el('p', 'checks', I.checks(F.checks[key])));
      part.appendChild(head);
      if (body.childNodes.length) part.appendChild(body);
      parts.appendChild(part);
    });
    app.appendChild(parts);
  }
  function empty(title, text) {
    const e = el('div', 'empty');
    const im = el('img');
    im.src = 'icons/logo256.png';
    im.alt = '';
    im.width = 64;
    im.height = 64;
    e.appendChild(im);
    e.appendChild(el('h2', null, title));
    e.appendChild(el('p', null, text));
    app.appendChild(e);
  }

  // Merge a preference change, persist it when Chrome is available, and redraw.
  function save(patch) {
    Object.assign(settings, patch);
    if (hasChrome) chrome.storage.local.set(patch);
    render();
  }
  document
    .querySelectorAll('.seg button')
    .forEach((b) =>
      b.addEventListener('click', () => save({ lang: b.dataset.lang }))
    );
  document.getElementById('demoLink').addEventListener('click', (e) => {
    e.preventDefault();
    if (hasChrome && chrome.tabs)
      chrome.tabs.create({ url: chrome.runtime.getURL('demo/demo.html') });
  });

  // Two input paths: iframe messages in the demo, or BR_GET to the active tab.
  function loadResult() {
    // Demo mode: the demo inbox embeds this popup and posts the selected email to it.
    if (params.has('embed')) {
      document.getElementById('foot').hidden = true;
      document.body.style.width = '100%';
      window.addEventListener('message', (ev) => {
        if (!ev.data || ev.data.type !== 'BR_EMAIL') return;
        last = ev.data.email ? BR_ENGINE.analyze(ev.data.email) : null;
        open = false;
        render();
      });
      window.parent.postMessage({ type: 'BR_READY' }, '*');
      return render();
    }
    if (!(hasChrome && chrome.tabs)) return render();
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || !tabs[0]) return render();
      chrome.tabs.sendMessage(tabs[0].id, { type: 'BR_GET' }, (resp) => {
        void chrome.runtime.lastError; // no content script on this page: show the empty state
        last = resp && resp.result ? resp.result : null;
        render();
      });
    });
  }
  // Read preferences before the first analysis is displayed.
  if (hasChrome)
    chrome.storage.local.get(DEFAULTS, (s) => {
      settings = s;
      loadResult();
    });
  else loadResult();
})();
