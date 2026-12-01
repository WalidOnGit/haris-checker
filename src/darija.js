// Latin-script Darija layer. Pure code: no DOM, no network, no storage.
// Reads the Darija word list (src/darija-lexicon.js, generated from the workbook in the
// source repository) and answers two questions:
//   1. Which language is each sentence in (fr, en, ar, dar = Latin-script Darija, other)?
//   2. Does a Darija sentence contain a cue (same cue ids and weights as French/Arabic)?
(function (root) {
  const LEX =
    typeof module !== 'undefined' && module.exports
      ? require('./darija-lexicon.js')
      : root.BR_DARIJA_LEXICON;

  // ---------- spelling ----------
  // Lowercase, drop accents and apostrophes: used for exact matches.
  function plain(t) {
    return String(t || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/['’`]/g, '');
  }
  // Numbers with a unit stay numbers: "24h", "48", "200dh".
  // Digits inside words are letters: "3afak", "7ta".
  const NUMBER = /^\d+(h|mn|min|j|dh|dhs|mad|e|er|eme|k|go|%)?$/;
  /**
   * Spelling-tolerant form of a Latin-script Darija word: the consonant skeleton.
   * kh=5, ch=sh=x, gh, 7=h, 9=q=c=k, 3 kept as its own letter, vowels removed, doubles merged.
   * Example: khassek, 5assk, khask -> ĥsk ; ytbloka, ytbloqua -> ytblk.
   */
  function skeleton(t) {
    let s = plain(t);
    if (!s || NUMBER.test(s)) return s;
    return s
      .replace(/ph/g, 'f')
      .replace(/ch|sh|x/g, 'ŝ')
      .replace(/kh|5/g, 'ĥ')
      .replace(/gh/g, 'ġ')
      .replace(/dj/g, 'j')
      .replace(/[78]/g, 'h')
      .replace(/[9qc]/g, 'k')
      .replace(/3/g, 'ɛ')
      .replace(/2/g, 'ʔ')
      .replace(/[aeiou]/g, '')
      .replace(/(.)\1+/g, '$1');
  }
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Which prefixes and endings each part of speech may carry around the listed spelling.
  const AFFIX = {
    verb: ['(?:[wm]?[kġ]?[tny]{0,2})', '.{0,4}'], // ka-t-sift-ilna, gha-y-tbloka, ma-t-3ti-ch
    imperative: ['w?', '.{0,3}'], // khlles, khllsi, w-khllso
    passive: ['ġ?', '.{0,3}'], // ytbloka, gha-ytbloka (not kaytbloka: habitual, not a threat)
    noun: ['(?:[wbfdl]{0,2})', '.{0,2}'], // l-flous, f-l-compte
    word: ['', '']
  };

  // ---------- compile the word list ----------
  // Each entry becomes a list of token tests; multi-word entries must match consecutive tokens.
  function compileEntry(e) {
    const words = e.text.split(/\s+/).filter(Boolean);
    const tests = words.map((w) => {
      if (e.match === 'exact') {
        const p = plain(w);
        return (tok) => tok.plain === p;
      }
      const sk = skeleton(w);
      const [pre, post] = AFFIX[e.part] || AFFIX.word;
      const re = new RegExp('^' + pre + esc(sk) + post + '$');
      return (tok) => !!tok.skel && re.test(tok.skel);
    });
    return { tests, darija: e.darija, text: e.text };
  }
  const CONCEPTS = {};
  for (const [name, c] of Object.entries(LEX.concepts))
    CONCEPTS[name] = { topic: c.topic, entries: c.entries.map(compileEntry) };
  const RULES = LEX.rules;
  // Single-word entries marked "Counts as Darija" help recognise a Darija sentence.
  const DARIJA_TESTS = Object.values(CONCEPTS)
    .flatMap((c) => c.entries)
    .filter((e) => e.darija && e.tests.length === 1);

  // ---------- tokens and sentences ----------
  function tokenize(text) {
    const out = [];
    for (const m of String(text || '').matchAll(/[\p{L}\p{N}]+/gu)) {
      out.push({
        raw: m[0],
        start: m.index,
        end: m.index + m[0].length,
        plain: plain(m[0]),
        skel: /[؀-ۿ]/.test(m[0]) ? '' : skeleton(m[0])
      });
    }
    return out;
  }
  // Common French words: a Darija sentence that has several of them is code-switched.
  const FR_WORDS = new Set([
    'le',
    'la',
    'les',
    'des',
    'du',
    'de',
    'vous',
    'votre',
    'vos',
    'est',
    'sont',
    'pour',
    'dans',
    'et',
    'une',
    'un',
    'nous',
    'je',
    'il',
    'avec',
    'sur',
    'pas',
    'ne',
    'que',
    'qui',
    'ce',
    'cette',
    'au',
    'aux',
    'merci',
    'bonjour',
    'cordialement',
    'par',
    'en'
  ]);
  const EN_WORDS = new Set(
    'the you your and for with is this to of has are please'.split(' ')
  );
  const DIGIT_LETTER = (t) =>
    /[a-z]/.test(t.plain) && /[2379]/.test(t.plain) && !NUMBER.test(t.plain);

  /**
   * Language of one sentence. Darija if it has at least two Darija signs
   * (common Darija word, a word written with 3/7/9, or a Darija verb/noun from the list),
   * or one sign and no French word. `fr` counts French function words so a
   * Darija sentence full of French is reported as code-switched.
   */
  function sentenceLang(text, tokens) {
    // Email and web addresses say nothing about the language: a name inside an address
    // ("salma@…", "facturation@…") must not make a signature line Darija.
    const clean = String(text).replace(
      /[^\s@]+@[^\s@]+|\b(?:https?:\/\/|www\.)\S+/gi,
      ' '
    );
    tokens = clean !== String(text) ? tokenize(clean) : tokens || tokenize(text);
    text = clean;
    const ar = (String(text).match(/[؀-ۿ]/g) || []).length;
    const la = (String(text).match(/[a-zA-ZÀ-ÿ]/g) || []).length;
    if (ar > la) return { lang: 'ar', dar: 0, fr: 0 };
    let dar = 0,
      fr = 0,
      en = 0;
    for (const t of tokens) {
      if (CONCEPTS.MARKER.entries.some((e) => e.tests[0](t))) dar++;
      else if (DIGIT_LETTER(t)) dar++;
      else if (DARIJA_TESTS.some((e) => e.tests[0](t))) dar++;
      if (FR_WORDS.has(t.plain)) fr++;
      if (EN_WORDS.has(t.plain)) en++;
    }
    let lang;
    if (dar >= 2 || (dar === 1 && fr === 0 && tokens.length >= 2)) lang = 'dar';
    else if (!tokens.length || la === 0) lang = 'other';
    else if (fr + en === 0) lang = tokens.length < 6 ? 'fr' : 'other';
    else lang = fr >= en ? 'fr' : 'en';
    return { lang, dar, fr };
  }

  // All places where a concept appears: [{from, to}] token indices (inclusive).
  function hits(tokens, name) {
    const c = CONCEPTS[name];
    if (!c) return [];
    const out = [];
    for (let i = 0; i < tokens.length; i++)
      // Longest entries first, so "7ta chi wa7ed" wins over a shorter overlap.
      for (const e of c.sorted ||
        (c.sorted = c.entries
          .slice()
          .sort((a, b) => b.tests.length - a.tests.length))) {
        if (i + e.tests.length > tokens.length) continue;
        if (e.tests.every((test, k) => test(tokens[i + k]))) {
          out.push({
            from: i,
            to: i + e.tests.length - 1,
            concept: name,
            entry: e
          });
          break;
        }
      }
    return out;
  }
  // Try one rule alternative: one hit per slot, different tokens, all within `window` words.
  function matchAlt(tokens, alt) {
    if (alt.unless.some((n) => hits(tokens, n).length)) return null;
    const options = alt.slots.map((slot) =>
      slot.flatMap((n) => hits(tokens, n))
    );
    if (options.some((o) => !o.length)) return null;
    let best = null;
    const pick = (k, chosen) => {
      if (k === options.length) {
        const from = Math.min(...chosen.map((h) => h.from)),
          to = Math.max(...chosen.map((h) => h.to));
        // Max span counts each matched word group as one word ("7ta wa7ed" = 1).
        const extra = chosen.reduce((n, h) => n + (h.to - h.from), 0);
        if (to - from + 1 > alt.window + extra) return;
        if (!best || to - from < best.to - best.from)
          best = { from, to, parts: chosen.slice() };
        return;
      }
      for (const h of options[k]) {
        if (chosen.some((c) => !(h.to < c.from || h.from > c.to))) continue; // tokens must differ
        chosen.push(h);
        pick(k + 1, chosen);
        chosen.pop();
      }
    };
    pick(0, []);
    return best;
  }
  // Clauses: parts of a sentence between commas, semicolons, colons or dashes.
  function clauses(sentence) {
    const out = [];
    const re = /[^,;:–—]+/g;
    let m;
    while ((m = re.exec(sentence)))
      if (m[0].trim())
        out.push({ text: m[0], start: m.index, end: m.index + m[0].length });
    return out;
  }
  const REASSURANCE = RULES.filter((r) => r.cue === '(reassurance)');
  // A clause that says "we will never ask…" / "do not give the code to anyone".
  function isReassurance(text) {
    const toks = tokenize(text);
    return REASSURANCE.some((alt) => matchAlt(toks, alt));
  }

  /**
   * Prepare an email once: split into sentences, detect each sentence's language,
   * and mark reassurance clauses inside Darija sentences.
   */
  function prepare(sentenceList) {
    const sents = sentenceList.map((raw) => {
      const tokens = tokenize(raw);
      const info = sentenceLang(raw, tokens);
      const reassure =
        info.lang === 'dar'
          ? clauses(raw)
              .filter((c) => isReassurance(c.text))
              .map((c) => [c.start, c.end])
          : [];
      return {
        raw,
        tokens,
        lang: info.lang,
        darSigns: info.dar,
        frWords: info.fr,
        reassure
      };
    });
    return { sents };
  }
  // Is a character range of a sentence inside one of its reassurance clauses?
  function inReassurance(sent, start, end) {
    return sent.reassure.some(([a, b]) => start >= a && end <= b);
  }

  /**
   * Find a Darija cue. Returns the first Darija sentence where one of the cue's rule
   * alternatives matches outside a reassurance clause:
   * {evidence, match, lang: 'dar', alt, words: [{text, concept, fr}]} or null.
   */
  function findCue(prep, cueId) {
    const alts = RULES.filter((r) => r.cue === cueId);
    if (!alts.length) return null;
    for (const s of prep.sents) {
      if (s.lang !== 'dar') continue;
      for (const alt of alts) {
        const m = matchAlt(s.tokens, alt);
        if (!m) continue;
        const start = s.tokens[m.from].start,
          end = s.tokens[m.to].end;
        if (
          m.parts.some((p) =>
            inReassurance(s, s.tokens[p.from].start, s.tokens[p.to].end)
          )
        )
          continue;
        return {
          evidence: s.raw.trim().slice(0, 140),
          match: s.raw.slice(start, end),
          lang: 'dar',
          alt: cueId + '/' + alt.alt,
          words: m.parts.map((p) => ({
            text: s.tokens
              .slice(p.from, p.to + 1)
              .map((t) => t.raw)
              .join(' '),
            concept: p.concept
          }))
        };
      }
    }
    return null;
  }
  // Sensitive topics mentioned in Darija sentences (password, code, card, payment, identity).
  function topics(prep) {
    const out = new Set();
    for (const s of prep.sents) {
      if (s.lang !== 'dar') continue;
      for (const [name, c] of Object.entries(CONCEPTS))
        if (c.topic && hits(s.tokens, name).length) out.add(c.topic);
    }
    return [...out];
  }
  /**
   * Language summary of an email: share of words per language, and whether it mixes
   * languages (two languages with a real sentence each, or a Darija sentence with French words).
   */
  function languages(prep) {
    const words = {};
    let codeSwitch = false;
    for (const s of prep.sents) {
      if (s.tokens.length < 3) continue; // greetings and signatures do not decide the language
      words[s.lang] = (words[s.lang] || 0) + s.tokens.length;
      if (s.lang === 'dar' && s.frWords >= 2) codeSwitch = true;
    }
    delete words.other;
    const list = Object.keys(words).sort((a, b) => words[b] - words[a]);
    const total = list.reduce((n, l) => n + words[l], 0);
    return {
      list,
      share: Object.fromEntries(
        list.map((l) => [l, total ? Math.round((100 * words[l]) / total) : 0])
      ),
      mixed: list.length > 1 || codeSwitch,
      codeSwitch
    };
  }

  const api = {
    skeleton,
    plain,
    tokenize,
    sentenceLang,
    prepare,
    findCue,
    topics,
    languages,
    isReassurance,
    hits,
    CONCEPTS,
    RULES
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BR_DARIJA = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
