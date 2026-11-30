// Service worker: keeps no state. It only paints the badge on the extension icon
// so the risk level is visible before the user clicks.
const COLOR = (p) => (p >= 70 ? '#C62F2F' : p >= 35 ? '#D9820B' : '#1E8A4C');
// BR_BADGE comes from the Gmail content script; sender.tab scopes updates per tab.
// A null percent clears the badge when no message is available.
// An incomplete analysis with nothing found shows a grey "?" instead of nothing.
chrome.runtime.onMessage.addListener((m, sender) => {
  if (!m || m.type !== 'BR_BADGE' || !sender.tab) return;
  const tabId = sender.tab.id;
  if (m.percent == null) {
    chrome.action.setBadgeText({ tabId, text: '' });
    return;
  }
  if (m.status === 'incomplete' && m.percent < 35) {
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#7A8594' });
    chrome.action.setBadgeText({ tabId, text: '?' });
    return;
  }
  chrome.action.setBadgeBackgroundColor({ tabId, color: COLOR(m.percent) });
  chrome.action.setBadgeText({ tabId, text: m.percent >= 35 ? '!' : '' }); // nothing shown on low risk
});
