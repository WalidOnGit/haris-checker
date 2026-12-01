// Runs inside Gmail. It never changes the page: it only answers the popup
// and keeps the small badge on the extension icon up to date.
(function () {
  // The user's own data (objective O3): contacts added and "this warning is wrong" marks.
  // Read fresh from browser storage for every analysis, so a new mark applies at once.
  function withPersonal(cb) {
    try {
      chrome.storage.local.get({ myContacts: [], falseAlarms: [] }, (s) =>
        cb({ contacts: s.myContacts || [], marks: s.falseAlarms || [] })
      );
    } catch (e) {
      cb({ contacts: [], marks: [] });
    }
  }
  // Extract and analyze on demand; null means no readable expanded message.
  function analyseCurrent(mine) {
    const msg = BR_GMAIL.currentMessage();
    if (!msg) return null;
    const ex = BR_GMAIL.extractEmail(msg);
    return ex ? BR_ENGINE.analyze(ex.email, mine) : null;
  }
  // The service worker owns Chrome action APIs; send only the numeric index.
  function updateBadge() {
    withPersonal((mine) => {
      const r = analyseCurrent(mine);
      try {
        chrome.runtime.sendMessage({
          type: 'BR_BADGE',
          percent: r ? r.percent : null,
          status: r ? r.status : null
        });
      } catch (e) {}
    });
  }
  // Request/response contract used by popup.js: BR_GET -> {ok, result}.
  // Returning true keeps the channel open while storage is read.
  chrome.runtime.onMessage.addListener((m, _sender, reply) => {
    if (!m || m.type !== 'BR_GET') return;
    withPersonal((mine) => reply({ ok: true, result: analyseCurrent(mine) }));
    return true;
  });
  // Re-check the open email whenever Gmail shows a new one (or its text finishes loading),
  // and when the user's marks or contacts change.
  BR_GMAIL.observeEmailOpen(updateBadge);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && (changes.falseAlarms || changes.myContacts))
      updateBadge();
  });
})();
