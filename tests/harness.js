// Runs the engine on a fixture file and prints hits / false alarms by language.
// Usage: node tests/harness.js tests/fixtures/tuning.json [--detail]
const fs = require('fs');
const { analyze } = require('../src/engine.js');
const file = process.argv[2],
  detail = process.argv.includes('--detail'),
  quiet = process.argv.includes('--quiet');
const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
// Fixtures store French/Arabic variants; adapt each to the engine input shape.
const toEmail = (s, lang) => {
  const v = s[lang];
  return {
    senderName: v.fromName,
    senderAddr: v.fromAddr,
    subject: v.subject,
    body: v.body.join('\n'),
    links: v.link ? [{ text: v.link.label, href: v.link.url }] : [],
    attachments: v.attachment ? [v.attachment] : [],
    lang
  };
};
// Group categorical verdicts by language and class (P = phishing, L = legitimate).
// This harness reports results; it does not assert thresholds or fail on misclassification.
const stats = {};
const rows = [];
for (const s of bank)
  for (const lang of ['fr', 'ar']) {
    const r = analyze(toEmail(s, lang));
    const k = lang + s.cls;
    stats[k] = stats[k] || { n: 0, high: 0, medium: 0, low: 0 };
    stats[k].n++;
    stats[k][r.risk]++;
    rows.push({
      id: s.id + '-' + lang.toUpperCase(),
      cls: s.cls,
      risk: r.risk,
      total: r.total,
      cues: r.cues.map((c) => c.id)
    });
  }
if (detail)
  for (const r of rows)
    console.log(
      r.id.padEnd(12),
      r.cls,
      r.risk.padEnd(6),
      String(r.total).padStart(2),
      r.cues.join(', ')
    );
const out = {
  file,
  versions: rows.length,
  byCell: stats,
  rows: quiet ? undefined : rows
};
for (const lang of ['fr', 'ar']) {
  const P = stats[lang + 'P'],
    L = stats[lang + 'L'];
  console.log(
    `${lang.toUpperCase()}  phishing flagged medium/high: ${P.high + P.medium}/${P.n} (high ${P.high})   legitimate flagged high: ${L.high}/${L.n}, medium: ${L.medium}/${L.n}`
  );
}
if (process.argv.includes('--json'))
  fs.writeFileSync(
    process.argv[process.argv.indexOf('--json') + 1],
    JSON.stringify(out, null, 1)
  );
