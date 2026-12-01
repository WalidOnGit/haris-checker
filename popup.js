// Popup: asks the open Gmail tab for its analysis and draws it.
// Text that comes from the email is always inserted with textContent.
(function () {
  // falseAlarms: emails the user marked as "this warning is wrong" (objective O3).
  // myContacts: senders the user added to their known contacts by marking a warning as wrong.
  const DEFAULTS = { lang: 'auto', falseAlarms: [], myContacts: [] };
  const MAX_MARKS = 200;
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage;
  const params = new URLSearchParams(location.search);
  const app = document.getElementById('app');
  // last: most recent analysis; open: whether the explanation panel is expanded.
  let settings = Object.assign({}, DEFAULTS),
    last = null,
    lastEmail = null, // demo mode only: the raw email, so it can be analyzed again
    open = false,
    animated = null; // key of the last email whose score was animated
  // Motion is skipped when the system asks for reduced motion.
  const calm = () =>
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Isolate an address or a site inside a sentence (keeps Arabic text in order).
  // Hyphens become non-breaking hyphens so "marjane-promo.ma" never splits across lines.
  const iso = (x) => '\u2068' + String(x).replace(/-/g, '\u2011') + '\u2069';
  const personal = () => ({
    contacts: settings.myContacts || [],
    marks: settings.falseAlarms || []
  });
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
    const demo = document.getElementById('demoLink');
    demo.title = U.demo;
    demo.setAttribute('aria-label', U.demo);
    app.textContent = '';
    if (!result) return empty(U.emptyTitle, U.emptyText);
    // Cues the user quieted for this sender are shown in the details but not counted.
    const active = result.cues.filter((c) => !c.quieted);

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
        t === 'green' && active.length ? U.verdict.greenWeak : U.verdict[t]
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
      const at = Math.max(1, Math.min(99, result.percent)) + '%';
      meter.appendChild(pin);
      // Animate once per email (not on language switch or redraws): the number counts
      // up and the marker glides to its place in about 400 ms.
      if (animated !== result.key && !calm()) {
        animated = result.key;
        pin.style.insetInlineStart = '1%';
        const num = pct.firstChild,
          to = result.percent,
          t0 = performance.now();
        const ease = (x) => 1 - Math.pow(1 - x, 4);
        num.nodeValue = '0';
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 400);
          num.nodeValue = String(Math.round(to * ease(k)));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(() => {
          pin.style.insetInlineStart = at;
          requestAnimationFrame(step);
        });
      } else pin.style.insetInlineStart = at;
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
    // Signs the user said are normal for this sender, with a way to count them again.
    if (result.facts.quieted && result.facts.quieted.length) {
      const q = el('div', 'note calnote');
      q.appendChild(
        el(
          'p',
          null,
          U.cal.note(
            iso(result.facts.scope),
            result.facts.quieted
              .map((id) => (T.cues[id] || [id])[0])
              .join(lang === 'ar' ? '، ' : ', ')
          )
        )
      );
      const re = el('button', 'linkbtn', U.cal.reset);
      re.type = 'button';
      re.addEventListener('click', () =>
        saveData({
          falseAlarms: (settings.falseAlarms || []).map((m) =>
            m.scope === result.facts.scope
              ? Object.assign({}, m, { calib: false })
              : m
          )
        })
      );
      q.appendChild(re);
      score.appendChild(q);
    }
    if (active.length) {
      const c = active[0],
        reason = el('p', 'reason');
      reason.appendChild(el('span', null, (T.cues[c.id] || [c.id])[0]));
      score.appendChild(reason);
    }
    // --- what to do: always visible on orange and red ---
    // O3: when the warning may be a false alarm, say why and list what to verify,
    // using the "how to check" line of each cue found.
    const fa = result.falseAlarm || { possible: false, reasons: [] };
    if (t !== 'green' && fa.possible) {
      const todo = el('section', 'todo maybe');
      todo.appendChild(el('h2', null, U.fa.title));
      fa.reasons.forEach((r) => todo.appendChild(el('p', 'fa-why', U.fa[r])));
      todo.appendChild(el('p', 'fa-why', U.fa.verify));
      const ol = el('ol');
      [...new Set(active.map((c) => T.how[c.id]).filter(Boolean))].forEach(
        (s) => ol.appendChild(el('li', null, s))
      );
      if (fa.reasons.includes('known-sender'))
        ol.appendChild(el('li', null, U.fa.hacked));
      if (result.facts.myContact) todo.appendChild(el('p', 'fa-why', U.fa.mine));
      todo.appendChild(ol);
      app.appendChild(todo);
    } else if (t !== 'green') {
      const todo = el('section', 'todo ' + t);
      todo.appendChild(el('h2', null, T.advice));
      const ol = el('ol');
      // Icon-led steps: stop, check, report (icons come from CSS).
      ol.className = 'steps';
      T.steps.forEach((s, i) => ol.appendChild(el('li', 'st st' + (i + 1), s)));
      todo.appendChild(ol);
      app.appendChild(todo);
    }
    // --- one button opens the details ---
    // An accordion row: the details slide open below it (CSS grid-template-rows).
    const more = el('button', 'more');
    more.type = 'button';
    const label = el('span', 'more-label');
    more.appendChild(label);
    more.appendChild(el('span', 'chev'));
    const acc = el('div', 'acc');
    const parts = el('section', 'parts');
    parts.id = 'details';
    more.setAttribute('aria-controls', 'details');
    const setOpen = () => {
      label.textContent = open ? T.hide : T.why;
      more.setAttribute('aria-expanded', String(open));
      acc.classList.toggle('open', open);
      acc.inert = !open; // closed details are not reachable by keyboard or screen reader
    };
    setOpen();
    more.addEventListener('click', () => {
      open = !open;
      setOpen();
    });
    app.appendChild(more);
    // Each section combines descriptive facts with the rules assigned to it.
    SECTIONS.forEach((key) => {
      const all = result.cues.filter((c) => c.section === key);
      const cues = all.filter((c) => !c.quieted);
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
                  : x.redirector
                    ? I.redirectSite
                    : x.common
                      ? I.commonSite
                      : ''
              )
            );
          dl.classList.add('sites');
          body.appendChild(dl);
          // Click tracking: the link goes through the email platform first (a middleman).
          if (F.redirectors && F.redirectors.length)
            info(I.redirect(F.redirectors.map(iso).join(lang === 'ar' ? '، ' : ', ')));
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
      all.forEach((c) => {
        const [title, expl] = T.cues[c.id] || [c.id, ''];
        // Card tinted by strength: w3 strong (red), w2 warning (amber), w1 weak (neutral).
        const d = el(
          'div',
          'cue w' + Math.min(3, c.weight) + (c.quieted ? ' quiet' : '')
        );
        if (c.quieted) d.appendChild(el('span', 'qtag', U.cal.tag));
        d.appendChild(el('b', null, title));
        d.appendChild(el('p', null, expl));
        if (c.evidence) d.appendChild(el('span', 'ev', c.evidence));
        // O3: one concrete way to check this cue yourself.
        if (T.how[c.id]) {
          const how = el('p', 'how');
          how.appendChild(el('b', null, U.howLabel));
          how.appendChild(document.createTextNode(T.how[c.id]));
          d.appendChild(how);
        }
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
    // O3: "this warning is wrong", at the end of the details so the user sees the
    // cues and how to check them first. Only on warnings (orange, red, or grey with cues).
    const marked = (settings.falseAlarms || []).some((m) => m.key === result.key);
    if ((active.length && t !== 'green') || marked)
      parts.appendChild(markBox(result, U));
    acc.appendChild(parts);
    app.appendChild(acc);
  }
  // "This warning is wrong" (objective O3). Stored only in this browser
  // (chrome.storage.local), never sent anywhere. A mark keeps a hash of the email, who it
  // applies to (the sender's site, or the address for free mail), the cue ids, the
  // language, the index and the date; never the text or the subject. Marking:
  //  - adds the sender to the user's known contacts, unless a sender cue was found;
  //  - after QUIET_AFTER marks for the same sender, weak cues stop counting for it
  //    (engine.js, quietCues). Cues of weight 2 or 3 always count.
  function markBox(result, U) {
    const box = el('div', 'mark');
    const list = settings.falseAlarms || [];
    const contacts = settings.myContacts || [];
    const mine = list.find((m) => m.key === result.key);
    const F = result.facts;
    const addr = String(F.senderAddr || '').toLowerCase();
    const scope = F.scope || '';
    const hasWeak = result.cues.some((c) => c.weight < 2);
    const hasStrong = result.cues.some((c) => c.weight >= 2);
    // A sender with a warning about the sender itself (lookalike, near miss, brand on
    // free mail) is never added: that would trust the imitation.
    const canAdd =
      /@/.test(addr) &&
      !F.senderKnown &&
      !result.cues.some((c) => c.section === 'sender');
    const line = (text, cls) => box.appendChild(el('p', cls || null, text));
    if (mine) {
      line(U.mark.done, 'mark-done');
      if (mine.contact) line(U.mark.contactAdded(iso(mine.contact)));
      if (F.quieted && F.quieted.length)
        line(
          U.mark.quietNow(
            iso(scope),
            F.quieted.map((id) => (BR_I18N[langNow()].cues[id] || [id])[0])
              .join(langNow() === 'ar' ? '، ' : ', ')
          )
        );
      else if (hasWeak && !hasStrong && scope) line(U.mark.oneMore(iso(scope)));
      if (hasStrong) line(U.mark.strongStay);
      line(U.mark.local);
      const undo = el('button', 'linkbtn', U.mark.undo);
      undo.type = 'button';
      undo.addEventListener('click', () => {
        const rest = list.filter((m) => m.key !== result.key);
        const keep = mine.contact && rest.some((m) => m.contact === mine.contact);
        saveData({
          falseAlarms: rest,
          myContacts: keep
            ? contacts
            : contacts.filter((a) => a !== mine.contact)
        });
      });
      box.appendChild(undo);
    } else {
      line(U.mark.ask, 'mark-ask');
      line(U.mark.what(canAdd), 'mark-what');
      const btn = el('button', 'markbtn', U.mark.button);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        const rec = {
          key: result.key,
          date: new Date().toISOString().slice(0, 10),
          scope,
          cues: result.cues.map((c) => c.id),
          lang: result.lang,
          percent: result.percent,
          hint: !!(result.falseAlarm && result.falseAlarm.possible),
          calib: true
        };
        if (canAdd) rec.contact = addr;
        saveData({
          falseAlarms: [rec].concat(list).slice(0, MAX_MARKS),
          myContacts:
            canAdd && !contacts.includes(addr) ? contacts.concat(addr) : contacts
        });
      });
      box.appendChild(btn);
    }
    return box;
  }
  // Interface language currently shown.
  function langNow() {
    return document.documentElement.lang === 'ar' ? 'ar' : 'fr';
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
  // Save marks or contacts, then analyze the email again so the change shows at once.
  function saveData(patch) {
    Object.assign(settings, patch);
    if (hasChrome) chrome.storage.local.set(patch, refresh);
    else refresh();
  }
  function refresh() {
    if (params.has('embed')) {
      last = lastEmail ? BR_ENGINE.analyze(lastEmail, personal()) : null;
      return render();
    }
    askTab();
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
      document.getElementById('demoLink').hidden = true;
      document.body.style.width = '100%';
      window.addEventListener('message', (ev) => {
        if (!ev.data || ev.data.type !== 'BR_EMAIL') return;
        lastEmail = ev.data.email || null;
        last = lastEmail ? BR_ENGINE.analyze(lastEmail, personal()) : null;
        open = false;
        render();
      });
      window.parent.postMessage({ type: 'BR_READY' }, '*');
      return render();
    }
    askTab();
  }
  // Ask the Gmail tab for its analysis (it reads the user's marks and contacts itself).
  function askTab() {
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
