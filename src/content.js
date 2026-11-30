// Runs inside Gmail. It never changes the page: it only answers the popup
// and keeps the small badge on the extension icon up to date.
(function () {
  // Extract and analyze on demand; null means no readable expanded message.
  function analyseCurrent() {
    const msg = BR_GMAIL.currentMessage();
    if (!msg) return null;
    const ex = BR_GMAIL.extractEmail(msg);
    return ex ? BR_ENGINE.analyze(ex.email) : null;
  }
  // The service worker owns Chrome action APIs; send only the numeric index.
  function updateBadge() {
    const r = analyseCurrent();
    try {
      chrome.runtime.sendMessage({
        type: 'BR_BADGE',
        percent: r ? r.percent : null,
        status: r ? r.status : null
      });
    } catch (e) {}
  }
  // Request/response contract used by popup.js: BR_GET -> {ok, result}.
  chrome.runtime.onMessage.addListener((m, _sender, reply) => {
    if (m && m.type === 'BR_GET') reply({ ok: true, result: analyseCurrent() });
  });
  // Re-check the open email whenever Gmail shows a new one (or its text finishes loading).
  BR_GMAIL.observeEmailOpen(updateBadge);
})();
