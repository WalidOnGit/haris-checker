// Extractor layer: the ONLY file that knows Gmail's page structure.
// The selectors are Gmail's class names, checked on a live inbox in November 2026.
// They are not a public API: if Gmail changes them, only this file needs updating.
(function (root) {
  const SEL = {
    message: 'div.adn',
    body: 'div.a3s',
    sender: 'span.gD',
    subject: 'h2.hP'
  };

  // Read link metadata without visiting or resolving its destination over the network.
  function realHref(a) {
    // Gmail keeps the original href; if it was rewritten, the target is in ?q=
    const safe = a.getAttribute('data-saferedirecturl');
    try {
      if (!a.href && safe) return new URL(safe).searchParams.get('q') || safe;
    } catch (e) {}
    return a.href;
  }
  // Gmail shows real attachments and link previews (YouTube videos, web pages) as the
  // same kind of card under the message, both with a span.aV3 title. A preview card
  // links to an outside site and its title is not a file name, so it is skipped.
  function attachmentNames(msg) {
    const own = /(^|\.)(google\.com|googleusercontent\.com)$/;
    return Array.from(msg.querySelectorAll('span.aV3'))
      .filter((n) => {
        const card =
          n.closest('.aZo, .aQy, .aQH > div, [download_url]') || n.parentElement;
        const outside = Array.from(
          (card && card.querySelectorAll('a[href]')) || []
        ).some((a) => {
          try {
            return !own.test(new URL(a.href, location.href).hostname);
          } catch (e) {
            return false;
          }
        });
        const name = n.textContent.trim();
        // A file name ends with an extension (.pdf, .xlsm…); a page title usually does not.
        return !outside && /\.[a-z0-9]{1,6}$/i.test(name);
      })
      .map((n) => n.textContent.trim());
  }
  function currentMessage() {
    const msgs = Array.from(document.querySelectorAll(SEL.message)).filter(
      (m) => m.querySelector(SEL.body)
    );
    return msgs.length ? msgs[msgs.length - 1] : null; // last expanded message in the thread
  }
  // Convert Gmail DOM nodes into the plain email shape expected by BR_ENGINE.
  // mount and anchors retain DOM references for callers; the engine receives email only.
  // Return null if Gmail no longer exposes the expected structure.
  function extractEmail(msg) {
    try {
      const body = msg.querySelector(SEL.body);
      if (!body) return null;
      const s = msg.querySelector(SEL.sender);
      const subj = document.querySelector(SEL.subject);
      const anchors = Array.from(body.querySelectorAll('a[href]'));
      return {
        email: {
          senderName: s ? s.getAttribute('name') || s.textContent || '' : '',
          senderAddr: s ? s.getAttribute('email') || '' : '',
          subject: subj ? subj.textContent : '',
          body: body.innerText || '',
          links: anchors
            .map((a) => ({ text: a.textContent.trim(), href: realHref(a) }))
            .filter((l) => /^https?:/i.test(l.href || '')),
          attachments: attachmentNames(msg),
          flags: {
            spam:
              /^#spam(\/|$)/.test(location.hash) ||
              /in(%3A|:)spam/i.test(location.hash)
          }
        },
        mount: body,
        anchors
      };
    } catch (e) {
      return null;
    }
  }
  // Gmail navigates without full reloads. Debounce DOM changes for 400 ms,
  // then notify only when the selected message key changes. The key includes the
  // body's text length, so a body that finishes loading later is analysed again.
  function observeEmailOpen(cb) {
    let lastKey = null,
      timer = null;
    const check = () => {
      const msg = currentMessage();
      const body = msg && msg.querySelector(SEL.body);
      const key = msg
        ? (msg.getAttribute('data-message-id') ||
            msg.getAttribute('data-legacy-message-id') ||
            (msg.innerText || '').slice(0, 200)) +
          '|' +
          (body ? (body.innerText || '').length : 0)
        : null;
      if (key === lastKey) return;
      lastKey = key;
      cb(msg);
    };
    new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(check, 400);
    }).observe(document.body, { childList: true, subtree: true });
    check();
  }
  root.BR_GMAIL = { extractEmail, observeEmailOpen, currentMessage, SEL };
})(typeof globalThis !== 'undefined' ? globalThis : this);
