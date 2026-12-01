// Automated checks for Haris Checker. Exits with code 1 if any check fails.
// Usage: node tests/test.js [--verbose]
//  0. Word list: flexible spellings keep at least 2 letters after simplification.
//  1. Sentences: each Darija / mixed sentence gives exactly the expected cues.
//  2. Language: sentences are labelled fr / ar / dar / en correctly.
//  3. Parity: the Darija or mixed twin of a study email gives the same request and
//     pressure cues as its French version (same sender and link), and the same verdict.
//  4. Study emails: French/Arabic results match tests/fixtures/expected-tuning.json.
//  5. Incomplete analysis: a missing sender or text is never shown as safe.
//  6. Context: notifications vs requests, lookalike domains, IPv6 links, click tracking
//     through known email platforms.
//  7. Objective O3: every cue has a "how to check" line in French and Arabic; the
//     possible-false-alarm hint follows its rule, is the same in both languages,
//     never appears on a study phishing email; marks quiet weak cues per sender only
//     after two marks and never touch cues of weight 2 or 3; added contacts work.
// These fixtures are tuning data. tests/fixtures-heldout/ is for final evaluation only.
const fs = require('fs');
const path = require('path');
const { analyze } = require('../src/engine.js');
const D = require('../src/darija.js');
const verbose = process.argv.includes('--verbose');
const load = (f) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8'));
const TEXT_SECTIONS = ['request', 'pressure'];
const textCues = (r) =>
  r.cues
    .filter((c) => TEXT_SECTIONS.includes(c.section))
    .map((c) => c.id)
    .sort();
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
let fails = 0;
const report = (ok, label, detail) => {
  if (!ok) fails++;
  if (!ok || verbose)
    console.log(
      (ok ? '  ok   ' : '  FAIL ') + label + (detail ? '  ' + detail : '')
    );
};

// 0. Word list health: flexible spellings must keep at least 2 letters after simplification,
//    and the same simplified word should not belong to two concepts used by rules.
console.log('0. Word list');
const LEX = require('../src/darija-lexicon.js');
const owners = {};
let ok0 = 0,
  n0 = 0,
  warnings = [];
for (const [name, c] of Object.entries(LEX.concepts))
  for (const e of c.entries) {
    if (e.match !== 'flexible') continue;
    for (const w of e.text.split(/\s+/)) {
      const sk = D.skeleton(w);
      if (e.text.split(/\s+/).length === 1) {
        n0++;
        const ok = sk.length >= 2;
        ok0 += ok;
        report(
          ok,
          `${name} "${e.text}"`,
          `simplifies to "${sk}": too short, use Match = exact`
        );
        if (sk.length === 2) warnings.push(`${name} "${e.text}" -> "${sk}"`);
        (owners[sk] = owners[sk] || new Set()).add(name);
      }
    }
  }
const shared = Object.entries(owners).filter(
  ([, s]) => s.size > 1 && !s.has('MARKER')
);
for (const [sk, s] of shared)
  warnings.push(`"${sk}" is in ${[...s].join(' and ')}`);
console.log(`   ${ok0}/${n0} flexible spellings long enough`);
if (verbose && warnings.length)
  console.log(
    '   notes (2-letter or shared forms, check they are intended):\n     ' +
      warnings.join('\n     ')
  );

// 1. Sentences
console.log('1. Darija / mixed sentences');
const sentences = load('fixtures/darija-sentences.json');
let ok1 = 0;
for (const s of sentences) {
  const r = analyze({ subject: '', body: s.text });
  const got = textCues(r),
    want = s.expect.slice().sort();
  const ok = same(got, want);
  ok1 += ok;
  report(ok, s.id + ' ' + s.text, 'expected [' + want + '] got [' + got + ']');
}
console.log(`   ${ok1}/${sentences.length} sentences as expected`);

// 2. Language labels
console.log('2. Language detection');
const LANG = [
  ['3afak sift lina l code li wslek f SMS.', 'dar'],
  ['Salam Amine, chno khbarek?', 'dar'],
  ['Kanwjdo la paie dyal had chhar f Atlas Services.', 'dar'],
  ['Merci de déposer votre RIB dans le formulaire ci-dessous.', 'fr'],
  ['Nous préparons la paie du mois en cours.', 'fr'],
  ['Votre code de confirmation vous sera envoyé par SMS.', 'fr'],
  ['يرجى إيداع بيانكم في الاستمارة أدناه خلال 48 ساعة.', 'ar'],
  ['Please confirm your account details today.', 'en'],
  ['Bach tactiviwhom, ouvrez le lien li lte7t.', 'dar']
];
let ok2 = 0;
for (const [t, want] of LANG) {
  const got = D.sentenceLang(t).lang;
  ok2 += got === want;
  report(got === want, t, 'expected ' + want + ' got ' + got);
}
console.log(`   ${ok2}/${LANG.length} sentences labelled correctly`);

// 3. Parity with the French study emails
console.log(
  '3. Parity: Darija / mixed twin vs French original (request + pressure cues)'
);
const tuning = load('fixtures/tuning.json');
const twins = load('fixtures/darija-emails.json');
const fromFixture = (v, extra) =>
  Object.assign(
    {
      senderName: v.fromName,
      senderAddr: v.fromAddr,
      subject: v.subject,
      body: v.body.join('\n'),
      links: v.link ? [{ text: v.link.label, href: v.link.url }] : [],
      attachments: v.attachment ? [v.attachment] : []
    },
    extra || {}
  );
const flagged = (r) => r.risk !== 'low';
let ok3 = 0;
const rows = [];
for (const t of twins) {
  const base = tuning.find((s) => s.id === t.twin);
  const fr = analyze(fromFixture(base.fr, { lang: 'fr' }));
  const dar = analyze(
    fromFixture(base.fr, { subject: t.subject, body: t.body.join('\n') })
  );
  const a = textCues(fr),
    b = textCues(dar);
  const langOk =
    dar.facts.languages.includes('dar') &&
    (t.kind !== 'mix' || dar.facts.mixed);
  const ok = same(a, b) && flagged(fr) === flagged(dar) && langOk;
  ok3 += ok;
  rows.push({
    id: t.id,
    cls: base.cls,
    fr: fr.risk,
    dar: dar.risk,
    same: same(a, b),
    langs: dar.facts.languages.join('+') + (dar.facts.mixed ? ' (mixed)' : '')
  });
  report(
    ok,
    t.id,
    `FR [${a}] ${fr.risk} | ${t.kind.toUpperCase()} [${b}] ${dar.risk} | languages ${dar.facts.languages}${dar.facts.mixed ? ' mixed' : ''}`
  );
}
console.log(
  `   ${ok3}/${twins.length} twins give the same text cues and verdict class`
);
if (verbose) console.table(rows);

// 4. Regression on the original tuning set
console.log(
  '4. Study emails: French/Arabic results match expected-tuning.json'
);
const before = load('fixtures/expected-tuning.json').rows;
let ok4 = 0;
const now = [];
for (const s of tuning)
  for (const lang of ['fr', 'ar']) {
    const r = analyze(fromFixture(s[lang], { lang }));
    now.push({
      id: s.id + '-' + lang.toUpperCase(),
      risk: r.risk,
      total: r.total,
      cues: r.cues.map((c) => c.id)
    });
  }
for (const b of before) {
  const n = now.find((x) => x.id === b.id);
  const ok =
    n && n.risk === b.risk && n.total === b.total && same(n.cues, b.cues);
  ok4 += ok;
  report(
    ok,
    b.id,
    ok
      ? ''
      : `expected ${b.risk} [${b.cues}] got ${n && n.risk} [${n && n.cues}]`
  );
}
console.log(`   ${ok4}/${before.length} as expected`);

// 5. Missing information is never reported as safe
console.log('5. Incomplete analysis (sender or text missing)');
const INCOMPLETE = [
  // [label, email, expected status, expected missing, warning kept?]
  [
    'empty body',
    { senderAddr: 'info@iam.ma', subject: 'Important', body: '' },
    'incomplete',
    ['text'],
    false
  ],
  [
    'no sender address',
    {
      senderAddr: '',
      subject: 'Facture',
      body: 'Bonjour, votre facture du mois est disponible.'
    },
    'incomplete',
    ['sender'],
    false
  ],
  [
    'image-only phishing keeps its warning',
    {
      senderName: 'Banque',
      senderAddr: 'info@attijariwafa-securite.com',
      subject: 'Important',
      body: 'Voir ci-dessous'
    },
    'incomplete',
    ['text'],
    true
  ],
  [
    'normal email',
    {
      senderAddr: 'facturation@iam.ma',
      subject: 'Facture',
      body: 'Bonjour, votre facture du mois est disponible dans votre espace.'
    },
    'complete',
    [],
    false
  ]
];
let ok5 = 0;
for (const [label, e, status, missing, warned] of INCOMPLETE) {
  const r = analyze(e);
  const ok =
    r.status === status &&
    same(r.facts.missing, missing) &&
    (r.risk !== 'low') === warned;
  ok5 += ok;
  report(
    ok,
    label,
    `status ${r.status} missing [${r.facts.missing}] risk ${r.risk}`
  );
}
let complete = 0;
for (const s of tuning)
  for (const lang of ['fr', 'ar'])
    complete += analyze(fromFixture(s[lang], { lang })).status === 'complete';
const allComplete = complete === tuning.length * 2;
report(
  allComplete,
  'study emails are complete',
  `${complete}/${tuning.length * 2}`
);
console.log(
  `   ${ok5}/${INCOMPLETE.length} cases as expected; study emails complete: ${complete}/${tuning.length * 2}`
);

// 6. Context: a sensitive word alone is not a request (French and Arabic, same rule as Darija)
console.log('6. Context: notifications vs requests, lookalike domains, IPv6');
const CONTEXT = [
  // [text, expected text cues]
  ['Votre mot de passe a été modifié.', []],
  ['Saisissez votre mot de passe.', ['credential-request']],
  ['Envoyez-nous votre mot de passe.', ['credential-request']],
  ['Ne communiquez jamais votre mot de passe.', []],
  ['Votre mot de passe expire demain.', []],
  ['Réinitialisez votre mot de passe depuis votre espace client.', []],
  [
    'Si vous avez demandé la réinitialisation de votre mot de passe, ignorez ce message.',
    []
  ],
  ['Nous ne vous demandons pas votre mot de passe par e-mail.', []],
  ['Notre nouvelle adresse : 12 rue Allal Ben Abdellah, Casablanca.', []],
  [
    'Je t’écris depuis une nouvelle adresse, réponds-moi ici.',
    ['bypass-verification']
  ],
  ['تم تغيير كلمة المرور الخاصة بكم.', []],
  ['أدخلوا كلمة المرور الخاصة بكم في الصفحة.', ['credential-request']],
  ['أرسلوا لنا كلمة المرور الخاصة بكم.', ['credential-request']],
  ['لا تشاركوا كلمة المرور مع أي شخص أبدا.', []],
  ['كلمة المرور الخاصة بكم تنتهي غدا.', []],
  ['لا نطلب منكم كلمة المرور عبر البريد الإلكتروني.', []]
];
let ok6 = 0;
for (const [text, want] of CONTEXT) {
  const r = analyze({
    senderAddr: 'service@iam.ma',
    subject: 'Info',
    body: text
  });
  const got = textCues(r);
  const ok = same(got, want.slice().sort());
  ok6 += ok;
  report(ok, text, `expected [${want}] got [${got}]`);
}
const DOMAINS = [
  // [sender address, link href, expected cue id or null]
  ['service@attijarlwafa.com', null, 'lookalike-sender'],
  ['service@1am.ma', null, 'lookalike-sender'],
  ['support@g00gle.com', null, 'lookalike-sender'],
  ['service@attijariwafa.com', null, null],
  ['contact@iam.ma', null, null],
  ['ami@gmail.com', null, null],
  ['a@atlas-services.ma', 'https://attijarlwafa.com/login', 'lookalike-link'],
  ['a@atlas-services.ma', 'http://[2001:db8::1]/login', 'ip-link']
];
for (const [addr, href, want] of DOMAINS) {
  const r = analyze({
    senderName: 'Service client',
    senderAddr: addr,
    subject: 'Info',
    body: 'Bonjour, merci de consulter votre espace client pour les détails.',
    links: href ? [{ text: 'ici', href }] : []
  });
  const ids = r.cues.map((c) => c.id);
  const ok = want
    ? ids.includes(want)
    : !ids.some((i) => /lookalike|ip-link/.test(i));
  ok6 += ok;
  report(
    ok,
    addr + (href ? ' + ' + href : ''),
    `expected ${want} got [${ids}]`
  );
}
// Click tracking through a known email platform: explained, not flagged, unless the
// link text shows a protected organization.
const REDIRECTS = [
  // [label, sender, link text, link href, cue that must (true) or must not (false) appear]
  ['Gumroad newsletter', 'jiggypuff@creators.gumroad.com', 'https://www.youtube.com/watch?v=1', 'https://gumroad.com/l/x', false],
  ['Mailchimp newsletter', 'news@atlasshop.ma', 'atlasshop.ma/promo', 'https://atlasshop.us21.list-manage.com/track/click?u=1', false],
  ['bank name through SendGrid', 'info@promo-mail.ma', 'www.attijariwafa.com', 'https://ct.sendgrid.net/ls/click?upn=1', true],
  ['unknown middle site', 'news@atlasshop.ma', 'www.youtube.com', 'https://track.unknown-site.com/c', true]
];
for (const [label, addr, text, href, flagged] of REDIRECTS) {
  const r = analyze({
    senderName: 'News',
    senderAddr: addr,
    subject: 'Info',
    body: 'Bonjour, merci de consulter votre espace client pour les détails.',
    links: [{ text, href }]
  });
  const ids = r.cues.map((c) => c.id);
  const ok =
    ids.includes('link-mismatch') === flagged &&
    (flagged || !ids.includes('link-sender-mismatch'));
  ok6++;
  if (!ok) ok6--;
  report(ok, 'redirect: ' + label, `got [${ids}]`);
}
console.log(
  `   ${ok6}/${CONTEXT.length + DOMAINS.length + REDIRECTS.length} cases as expected`
);

// 7. Objective O3: helping users recognize false alarms
console.log('7. False alarms (objective O3)');
const T = require('../src/i18n.js');
const { RULES } = require('../src/engine.js');
let ok7 = 0,
  n7 = 0;
const check7 = (ok, label, detail) => {
  n7++;
  ok7 += ok;
  report(ok, label, detail);
};
// 7a. Texts: each rule has a title, an explanation and a "how to check" line in both languages.
for (const lang of ['fr', 'ar']) {
  const missing = Object.keys(RULES).filter(
    (id) =>
      !T[lang].cues[id] ||
      T[lang].cues[id].length < 2 ||
      !T[lang].how[id] ||
      !T[lang].how[id].trim()
  );
  check7(!missing.length, `${lang}: texts for all ${Object.keys(RULES).length} cues`, `missing [${missing}]`);
  const ui = T[lang].ui;
  check7(
    !!(ui.fa && ui.fa['weak-only'] && ui.fa['known-sender'] && ui.mark && ui.mark.button),
    `${lang}: false-alarm and mark texts`
  );
}
// 7b. The rule: [label, email, expected possible, expected reasons]
const KNOWN = 'salma.formation@atlas-services.ma';
const base = (o) =>
  Object.assign(
    {
      senderName: 'Test',
      senderAddr: 'info@exemple-boutique.ma',
      subject: 'Info',
      body: 'Bonjour, voici les informations demandées pour votre dossier.'
    },
    o
  );
const FA = [
  [
    'three weak cues, unknown sender',
    base({
      subject: 'Dernier jour',
      body: 'C’est le dernier jour pour participer. Le gagnant du tirage recevra un bon d’achat. Offre exclusive.',
      links: [{ text: 'Participer', href: 'https://click.mailing-partner.com/x' }]
    }),
    true,
    ['weak-only']
  ],
  [
    'known contact, risky attachment only',
    base({ senderAddr: KNOWN, attachments: ['planning.xlsm'] }),
    true,
    ['known-sender']
  ],
  [
    'known contact, but asks for an SMS code (strong cue)',
    base({
      senderAddr: KNOWN,
      body: 'Envoyez-moi le code reçu par SMS, c’est urgent, sinon le dossier sera bloqué.'
    }),
    false,
    []
  ],
  [
    'unknown sender, risky attachment (warning, not weak)',
    base({ attachments: ['facture.xlsm'] }),
    false,
    []
  ],
  ['no cue at all', base({}), false, []],
  [
    'one weak cue (green, no warning shown)',
    base({ body: 'Merci de répondre avant ce soir pour confirmer votre place à la réunion.' }),
    false,
    []
  ]
];
for (const [label, email, want, reasons] of FA) {
  const r = analyze(email);
  const ok =
    r.falseAlarm.possible === want && same(r.falseAlarm.reasons, reasons);
  check7(ok, label, `expected ${want} [${reasons}] got ${r.falseAlarm.possible} [${r.falseAlarm.reasons}] (${r.percent}%, [${r.cues.map((c) => c.id)}])`);
}
// 7c. Never on a study phishing email, in French or Arabic (tuning set).
let phishHinted = [];
for (const s of tuning)
  for (const lang of ['fr', 'ar']) {
    const r = analyze(fromFixture(s[lang], { lang }));
    if (s.cls === 'P' && r.falseAlarm.possible) phishHinted.push(s.id + '-' + lang);
  }
check7(!phishHinted.length, 'no hint on study phishing emails (FR and AR)', `[${phishHinted}]`);
// 7d. Same hint in French and Arabic for the O3 demo pairs.
global.window = global.window || {};
require('../demo/emails.js');
const demo = window.DEMO_EMAILS;
const demoIn = (m) => ({
  senderName: m.fromName,
  senderAddr: m.fromAddr,
  subject: m.subject,
  body: m.body.join('\n'),
  links: m.link ? [{ text: m.link.label, href: m.link.url }] : [],
  attachments: m.attachment ? [m.attachment] : []
});
for (const pair of ['FA-PROMO', 'FA-KNOWN']) {
  const fr = analyze(demoIn(demo.find((m) => m.id === pair + '-FR')));
  const ar = analyze(demoIn(demo.find((m) => m.id === pair + '-AR')));
  check7(
    fr.falseAlarm.possible &&
      ar.falseAlarm.possible &&
      same(fr.falseAlarm.reasons, ar.falseAlarm.reasons) &&
      same(fr.cues.map((c) => c.id), ar.cues.map((c) => c.id)),
    pair + ': same cues and hint in French and Arabic'
  );
}
// 7e. The key used to remember a mark is stable for the same email and differs otherwise.
const k1 = analyze(base({})).key,
  k2 = analyze(base({})).key,
  k3 = analyze(base({ subject: 'Autre' })).key;
check7(k1 === k2 && k1 !== k3 && /^[0-9a-f]{8}$/.test(k1), 'email key stable and distinct');
// 7f. Recalibration from marks: weak cues stop counting for a sender after 2 marks.
const promo = (lang) => demoIn(demo.find((m) => m.id === 'FA-PROMO-' + lang));
const markOf = (r) => ({ scope: r.facts.scope, cues: r.cues.map((c) => c.id) });
for (const lang of ['FR', 'AR']) {
  const r0 = analyze(promo(lang));
  const m = markOf(r0);
  const r1 = analyze(promo(lang), { marks: [m] });
  const r2 = analyze(promo(lang), { marks: [m, m] });
  check7(
    r1.percent === r0.percent && !r1.facts.quieted.length,
    lang + ': one mark changes nothing'
  );
  check7(
    r2.percent < 35 &&
      same(r2.facts.quieted.slice().sort(), m.cues.slice().sort()) &&
      r2.cues.length === r0.cues.length,
    lang + ': two marks quiet the weak cues (still listed, not scored)',
    `got ${r2.percent}% quieted [${r2.facts.quieted}]`
  );
  const r3 = analyze(promo(lang), {
    marks: [m, Object.assign({}, m, { calib: false })]
  });
  check7(r3.percent === r0.percent, lang + ': "count them again" undoes it');
}
const twoMarks = (() => {
  const m = markOf(analyze(promo('FR')));
  return [m, m];
})();
const strongSame = {
  senderAddr: 'promo@marjane-promo.ma',
  subject: 'Dernier jour',
  body: 'Entrez votre mot de passe sur la page. C’est le dernier jour, offre exclusive.',
  links: [{ text: 'ici', href: 'https://click.mailing-partner.com/m' }]
};
const s0 = analyze(strongSame),
  s1 = analyze(strongSame, { marks: twoMarks });
check7(
  s1.percent === s0.percent && !s1.facts.quieted.length,
  'same site, password request: never softened',
  `${s0.percent}% -> ${s1.percent}%`
);
const otherSite = analyze(
  Object.assign(promo('FR'), { senderAddr: 'news@autre-boutique.ma' }),
  { marks: twoMarks }
);
check7(!otherSite.facts.quieted.length, 'marks apply only to their sender site');
const fm = (addr) =>
  base({
    senderAddr: addr,
    subject: 'Dernier jour',
    body: 'C’est le dernier jour pour participer. Le gagnant du tirage recevra un bon d’achat. Offre exclusive.',
    links: [{ text: 'Participer', href: 'https://click.mailing-partner.com/x' }]
  });
const fmMarks = (() => {
  const m = markOf(analyze(fm('ami.club@gmail.com')));
  return [m, m];
})();
check7(
  analyze(fm('ami.club@gmail.com'), { marks: fmMarks }).facts.quieted.length > 0 &&
    !analyze(fm('autre@gmail.com'), { marks: fmMarks }).facts.quieted.length,
  'free mail: marks apply to the address, not to all gmail.com'
);
// 7g. Personal contacts: known sender, and near copies of them are caught.
const pc = { contacts: ['amine.b@gmail.com'] };
const known = analyze(base({ senderAddr: 'amine.b@gmail.com' }), pc);
const copy = analyze(base({ senderAddr: 'amine.b2@gmail.com' }), pc);
const noPc = analyze(base({ senderAddr: 'amine.b2@gmail.com' }));
check7(
  known.facts.senderKnown && known.facts.myContact,
  'added contact counts as a known sender'
);
check7(
  copy.cues.some((c) => c.id === 'contact-near-miss') &&
    !noPc.cues.some((c) => c.id === 'contact-near-miss'),
  'near copy of an added contact is flagged'
);
console.log(`   ${ok7}/${n7} checks as expected`);

console.log(fails ? `\n${fails} check(s) failed.` : '\nAll checks passed.');
process.exit(fails ? 1 : 0);
