// Rules engine. Pure code: no DOM, no network, no storage.
// The same file runs in the extension and in the Node test harness.
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const cfg = node ? require('./config.js') : root.BR_CONFIG;
  // Latin-script Darija layer (optional: the engine still works without it).
  const DAR = node ? require('./darija.js') : root.BR_DARIJA;

  // ---------- helpers ----------
  // Remove spelling variations that would otherwise hide Arabic keyword matches.
  function normalizeArabic(text) {
    return String(text || '')
      .replace(/[ً-ْٰ]/g, '') // diacritics
      .replace(/ـ/g, '') // tatweel
      .replace(/[أإآ]/g, 'ا') // alef
      .replace(/ى/g, 'ي'); // ya
  }
  // Shared comparison format for names, sentences, and rule keywords.
  function norm(text) {
    return normalizeArabic(text)
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }
  // 'ar', 'fr', 'en', or 'other' (a language the keyword rules cannot read).
  const STOP = {
    fr: [
      ' le ',
      ' la ',
      ' les ',
      ' des ',
      ' vous ',
      ' votre ',
      ' est ',
      ' pour ',
      ' dans ',
      ' et ',
      ' une ',
      ' nous '
    ],
    en: [
      ' the ',
      ' you ',
      ' your ',
      ' and ',
      ' for ',
      ' with ',
      ' is ',
      ' this ',
      ' to ',
      ' of ',
      ' has ',
      ' are '
    ]
  };
  // Heuristic only: compare Arabic characters, then French/English common words.
  // Short messages default to French on a tie; long unmatched text becomes other.
  function detectLang(text) {
    const s =
      ' ' +
      String(text || '')
        .toLowerCase()
        .replace(/\s+/g, ' ') +
      ' ';
    const ar = (s.match(/[\u0600-\u06FF]/g) || []).length;
    const la = (s.match(/[a-zà-ÿ]/g) || []).length;
    if (ar > la) return 'ar';
    const count = (l) =>
      STOP[l].reduce((n, w) => n + (s.split(w).length - 1), 0);
    const fr = count('fr'),
      en = count('en'),
      words = s.split(' ').length;
    if (words < 12) return fr >= en ? 'fr' : 'en';
    if (Math.max(fr, en) / words < 0.04) return 'other';
    return fr >= en ? 'fr' : 'en';
  }
  // Accept an address, URL, or bare domain; return its hostname, or null.
  function hostOf(value) {
    let v = String(value || '')
      .trim()
      .toLowerCase();
    if (!v) return null;
    if (v.includes('@') && !v.includes('/')) v = v.split('@').pop();
    try {
      const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//.test(v) ? v : 'https://' + v);
      return u.hostname.replace(/\.$/, '');
    } catch (e) {
      return null;
    }
  }
  function isIp(host) {
    return /^\d{1,3}(\.\d{1,3}){3}$|^\[[0-9a-f:.]+\]$/i.test(host || ''); // IPv4 or [IPv6]
  }
  /**
   * Reduce a host to the domain used for sender/link comparisons.
   * Example: login.example.co.ma -> example.co.ma.
   * Uses config.MULTI_SUFFIXES, not a complete public suffix database.
   */
  function getRegistrableDomain(value) {
    const host = hostOf(value);
    if (!host) return null;
    if (isIp(host)) return host;
    const labels = host.split('.');
    if (labels.length < 2) return host;
    const last2 = labels.slice(-2).join('.');
    if (cfg.MULTI_SUFFIXES.includes(last2) && labels.length >= 3)
      return labels.slice(-3).join('.');
    return last2;
  }
  function looksLikeUrl(text) {
    return /^(https?:\/\/)?[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(
      String(text || '').trim()
    );
  }
  function isRedirector(d) {
    return !!d && (cfg.REDIRECTORS || []).includes(d);
  }
  function trustedDomains() {
    return cfg.TRUSTED_ORGS.flatMap((o) => o.domains);
  }
  function isTrustedDomain(d) {
    return !!d && trustedDomains().includes(d);
  }
  function brandToken(domain) {
    return domain.split('.')[0];
  } // atlas-services.ma -> atlas-services
  function imitatedBrand(domain) {
    // An untrusted domain that contains a trusted brand name as a whole chunk,
    // or is a near copy of a trusted name.
    if (!domain || isTrustedDomain(domain)) return null;
    const sld = domain.split('.')[0];
    const chunks = sld.split('-');
    for (const t of trustedDomains()) {
      const tok = brandToken(t);
      const hit = tok.includes('-')
        ? sld === tok ||
          sld.startsWith(tok + '-') ||
          sld.endsWith('-' + tok) ||
          sld.includes('-' + tok + '-')
        : chunks.includes(tok);
      if (hit) return t;
      // A near copy of the whole name: attijarlwafa (l for i), 1am (1 for i), g00gle.
      if (sld !== tok) {
        if (homoglyph(sld) === homoglyph(tok)) return t;
        const tolerance = tok.length >= 10 ? 2 : tok.length >= 6 ? 1 : 0;
        if (tolerance && editDistance(sld, tok) <= tolerance) return t;
      }
    }
    return null;
  }
  // Characters that look alike in an address: 1, i, l and | ; 0 and o ; rn and m ; vv and w.
  function homoglyph(text) {
    return text
      .replace(/rn/g, 'm')
      .replace(/vv/g, 'w')
      .replace(/[1il|]/g, 'l')
      .replace(/0/g, 'o')
      .replace(/5/g, 's')
      .replace(/3/g, 'e');
  }
  // Levenshtein distance: minimum insertions, deletions, or substitutions.
  // Used to spot small changes to the local part of a known email address.
  function editDistance(a, b) {
    const m = a.length,
      n = b.length,
      d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(
          d[i - 1][j] + 1,
          d[i][j - 1] + 1,
          d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
    return d[m][n];
  }
  function sentences(text) {
    return String(text || '')
      .split(/(?<=[.!?؟\n])\s+|\n+/)
      .filter(Boolean);
  }
  const NEGATION =
    /\b(aucun|aucune|jamais|ne vous (sera|seront) (pas )?demand|sans (aucun )?frais)\b|\bne (vous )?demand|لن يطلب|لن نطلب|لا نطلب|لا يطلب|ابدا|لا توجد اي|لا يلزم|بدون اي/;
  // Below this many words the body is treated as unread (empty, or mostly an image).
  const MIN_BODY_WORDS = 5;
  // Prepare the email's sentences once: language per sentence and Darija reassurance clauses.
  function prepared(email) {
    if (!email._prep) {
      const list = sentences(email.subject + '. ' + email.body);
      email._prep = DAR
        ? DAR.prepare(list)
        : { sents: list.map((raw) => ({ raw, lang: null, reassure: [] })) };
    }
    return email._prep;
  }
  /**
   * Find a request or pressure cue.
   * 1. French/Arabic/English patterns, sentence by sentence, skipping reassurances
   *    ("no payment will be asked"). In a Darija sentence the check is done clause by
   *    clause, so a Darija reassurance also cancels a French word inside it.
   * 2. If nothing is found, the Darija rules for the same cue id (same weight).
   * Returns {evidence, match, lang, alt?, words?} or null.
   */
  function findRequest(email, patterns, cueId) {
    const prep = prepared(email);
    for (const s of prep.sents) {
      const units =
        s.lang === 'dar'
          ? s.raw
              .split(/(?<=[,;:–—])/)
              .map((t) => ({ t, skip: DAR.isReassurance(t) }))
          : [{ t: s.raw, skip: false }];
      for (const u of units) {
        const n = norm(u.t);
        if (u.skip || NEGATION.test(n)) continue;
        for (const p of patterns) {
          const m = n.match(p);
          if (m)
            return {
              evidence: s.raw.trim().slice(0, 140),
              match: m[0],
              lang: s.lang || detectLang(s.raw)
            };
        }
      }
    }
    return DAR && cueId ? DAR.findCue(prep, cueId) : null;
  }
  // A cue is one matched rule: stable translation id, configured weight, evidence.
  // For request/pressure cues, `found` adds the matched words and the sentence language.
  const cue = (id, evidence, found) =>
    Object.assign(
      { id, weight: cfg.WEIGHTS[id], evidence },
      found
        ? {
            match: found.match,
            lang: found.lang,
            alt: found.alt,
            words: found.words
          }
        : {}
    );
  const fromRequest = (id, f) => (f ? cue(id, f.evidence, f) : null);

  // ---------- rules: each one is (email) => Cue | null ----------
  // Each rule returns its first finding only, so repeated links do not multiply its weight.
  const RULES = {
    'link-mismatch'(e) {
      for (const l of e.links) {
        if (!looksLikeUrl(l.text)) continue;
        const shown = getRegistrableDomain(l.text),
          real = getRegistrableDomain(l.href);
        // A known email platform in the middle (click tracking) is explained, not flagged,
        // unless the text shows a protected organization (bank, administration…):
        // impersonating those through a mailing platform stays a strong sign.
        if (isRedirector(real) && !isTrustedDomain(shown)) continue;
        if (shown && real && shown !== real)
          return cue('link-mismatch', shown + ' → ' + real);
      }
      return null;
    },
    'deceptive-subdomain'(e) {
      for (const l of e.links) {
        const host = hostOf(l.href),
          reg = getRegistrableDomain(l.href);
        if (!host || !reg || host === reg) continue;
        const sub = host.slice(0, -(reg.length + 1));
        const subLabels = sub.split('.');
        const hidesBrand =
          trustedDomains().some((t) => sub === t || sub.endsWith('.' + t)) ||
          (subLabels.length >= 2 &&
            cfg.COMMON_TLDS.includes(subLabels[subLabels.length - 1]));
        if (hidesBrand && !isTrustedDomain(reg))
          return cue('deceptive-subdomain', host + ' → ' + reg);
      }
      return null;
    },
    'lookalike-sender'(e) {
      const d = getRegistrableDomain(e.senderAddr);
      if (!d || isTrustedDomain(d)) return null;
      const im = imitatedBrand(d);
      if (im) return cue('lookalike-sender', d + ' ≠ ' + im);
      if (cfg.FREE_MAIL.includes(d)) return null;
      const name = norm(e.senderName);
      for (const o of cfg.TRUSTED_ORGS)
        if (o.names.some((n) => name.includes(norm(n))))
          return cue('lookalike-sender', d + ' ≠ ' + o.domains[0]);
      return null;
    },
    'lookalike-link'(e) {
      for (const l of e.links) {
        const d = getRegistrableDomain(l.href),
          im = imitatedBrand(d);
        if (im) return cue('lookalike-link', d + ' ≠ ' + im);
      }
      return null;
    },
    'contact-near-miss'(e) {
      const a = String(e.senderAddr || '').toLowerCase();
      const known = knownContacts();
      if (!a.includes('@') || known.includes(a)) return null;
      const [loc, dom] = a.split('@');
      for (const k of known) {
        const [kl, kd] = k.split('@');
        if (kd === dom && editDistance(loc, kl) <= 2)
          return cue('contact-near-miss', a + ' ≠ ' + k);
      }
      return null;
    },
    'credential-request'(e) {
      const f = findRequest(
        e,
        [
          // An action on the password, not just the word: "votre mot de passe a été
          // modifié" or "expire demain" is a notification, not a request.
          /(saisi|entre[zr]|envoy|tape[zr]|indique[zr]|renseigne[zr]|confirme[zr]|communique[zr]|transmet|donne[zr]|fourni|verifie[zr]|vérifie[zr]|connect|(vous|nous|on) (vous )?demand|reponde[zr]|réponde[zr])[^.]{0,60}mot de passe/,
          /mot de passe[^.]{0,40}(a saisir|à saisir|sera demand|requis)/,
          /\b(enter|confirm|verify|update) (your )?password\b/,
          /(ادخل|ادخال|ارسل|ارسال|اكتب|اكد|سجل الدخول|سجلوا الدخول|تسجيل الدخول|ستطلب|سنطلب|نطلب|يطلب|تطلب|زود|اعط)[^.]{0,60}(كلمه المرور|كلمة المرور|كلمه السر|كلمة السر|القن السري)/,
          /(كلمه المرور|كلمة المرور|كلمه السر|كلمة السر|القن السري)[^.]{0,40}(المطلوب|ستطلب)/
        ],
        'credential-request'
      );
      return fromRequest('credential-request', f);
    },
    'otp-request'(e) {
      const f = findRequest(
        e,
        [
          /code[^.]{0,60}(sms|\d chiffres|de confirmation|de validation)/,
          /\b(send|share|give|reply with)[^.]{0,40}(verification|security) code\b/,
          /(sms)[^.]{0,40}code/,
          /رمز[^.]{0,60}(sms|نصيه|نصية|ارقام|التاكيد)|الرمز المكون/
        ],
        'otp-request'
      );
      return fromRequest('otp-request', f);
    },
    'card-request'(e) {
      const f = findRequest(
        e,
        [
          /(par|numero de (votre |la )?|votre) carte bancaire/,
          /numéro de (votre |la )?carte/,
          /(ادفع|يرجي الاداء|للاداء|سدد)[^.]{0,80}بالبطاقة البنكية|رقم بطاقت/
        ],
        'card-request'
      );
      return fromRequest('card-request', f);
    },
    'id-document-request'(e) {
      const f = findRequest(
        e,
        [
          /(photo|copie|scan)[^.]{0,60}(cin|carte nationale|piece d'identite|pièce d'identité)/,
          /صورة[^.]{0,60}(بطاقة التعريف|بطاقتك الوطنية|بطاقتكم الوطنية|البطاقة الوطنية)/
        ],
        'id-document-request'
      );
      return fromRequest('id-document-request', f);
    },
    'bypass-verification'(e) {
      const f = findRequest(
        e,
        [
          // "Je t'écris depuis une nouvelle adresse", not "Notre nouvelle adresse : 12 rue…"
          /ne m'appelle pas|n'en parle pas|(depuis|de|sur|avec|à|a|vers|voici) (une |ma |mon |cette |ce )?(nouvelle adresse|nouveau numero|nouveau numéro)|\b(ma|mon) (nouvelle adresse|nouveau numero|nouveau numéro)|ne peut pas etre traite en agence|ne peut pas être traité en agence|especes ne sont pas acceptees|espèces ne sont pas acceptées/,
          /لا تتصل بي|(من|عبر|على) عنوان جديد|عنواني الجديد|رقمي الجديد|من رقم جديد|لا تخبر|لا يمكن معالج|لا تقبل المساهمات نقدا/
        ],
        'bypass-verification'
      );
      return fromRequest('bypass-verification', f);
    },
    'transfer-code'(e) {
      const f = findRequest(
        e,
        [/code du transfert|code de transfert/, /رمز التحويل/],
        'transfer-code'
      );
      return fromRequest('transfer-code', f);
    },
    threat(e) {
      const f = findRequest(
        e,
        [
          /sera (suspendu|suspendue|annule|annulé|annulée|classe|classé|renvoye|renvoyé|perdue|bloque|bloqué)|seront (suspendu|bloqu|appliqu)|dernier rappel|resteront bloqu|sera attribu/,
          /سيتم (توقيف|تعليق|الغاء|حفظ|ارجاع)|تذكير اخير|ستبقي|سيعاد|سيلغي|ستمنح|ستضيع|لا تتوقف التغطية/
        ],
        'threat'
      );
      return fromRequest('threat', f);
    },
    'time-pressure'(e) {
      const f = findRequest(
        e,
        [
          /(sous|dans les) 24 ?h|24 heures|dans l'heure|avant ce soir|aujourd'hui seulement|avant minuit|immediatement|immédiatement|dernier jour/,
          /خلال 24 ساعه|خلال 24 ساعة|خلال ساعه|خلال ساعة|هذا المساء|اليوم فقط|منتصف الليل|فورا|اخر يوم/
        ],
        'time-pressure'
      );
      return fromRequest('time-pressure', f);
    },
    'suspicious-tld'(e) {
      const ds = [
        getRegistrableDomain(e.senderAddr),
        ...e.links.map((l) => getRegistrableDomain(l.href))
      ].filter(Boolean);
      for (const d of ds)
        if (cfg.SUSPICIOUS_TLDS.includes(d.split('.').pop()))
          return cue('suspicious-tld', d);
      return null;
    },
    // ----- links, attachments and Gmail's own spam label -----
    'gmail-spam'(e) {
      return e.flags && e.flags.spam ? cue('gmail-spam', 'Gmail: Spam') : null;
    },
    'ip-link'(e) {
      for (const l of e.links) {
        const h = hostOf(l.href);
        if (isIp(h)) return cue('ip-link', h);
      }
      return null;
    },
    'punycode-link'(e) {
      for (const l of e.links) {
        const h = hostOf(l.href);
        if (h && /(^|\.)xn--/.test(h)) return cue('punycode-link', h);
      }
      return null;
    },
    'at-in-link'(e) {
      for (const l of e.links) {
        if (/^https?:\/\/[^\/?#]*@/i.test(String(l.href || '')))
          return cue('at-in-link', String(l.href).slice(0, 80));
      }
      return null;
    },
    'shortened-link'(e) {
      for (const l of e.links) {
        const d = getRegistrableDomain(l.href);
        if (cfg.SHORTENERS.includes(d)) return cue('shortened-link', d);
      }
      return null;
    },
    'link-sender-mismatch'(e) {
      // None of the links goes to the sender's own site: the email sends you somewhere else.
      const sd = getRegistrableDomain(e.senderAddr);
      if (!sd || cfg.FREE_MAIL.includes(sd)) return null;
      const ds = [
        ...new Set(
          e.links.map((l) => getRegistrableDomain(l.href)).filter(Boolean)
        )
      ].filter(
        (d) =>
          !cfg.COMMON_LINK_DOMAINS.includes(d) &&
          !isTrustedDomain(d) &&
          !isRedirector(d) // the email's sending platform, not another site
      );
      const other = ds.filter((d) => d !== sd);
      return (other.length && other.length === ds.length) ||
        (other.length &&
          cfg.SUSPICIOUS_TLDS.includes(other[0].split('.').pop()))
        ? cue('link-sender-mismatch', sd + ' → ' + other[0])
        : null;
    },
    lure(e) {
      const f = findRequest(
        e,
        [
          /vous avez gagn|felicitations|félicitations|bonus (de|sans)|sans depot|sans dépôt|cadeau gratuit|offre exclusive|gagnant/,
          /لقد ربحت|مبروك|هدية مجانية|جائزة|عرض حصري/,
          /\b(you (have )?won|congratulations|free bonus|no deposit|exclusive bonus|claim your (prize|bonus|reward))\b/,
          /exclusieve bonus|zonder storting|gratis bonus/
        ],
        'lure'
      );
      return fromRequest('lure', f);
    },
    'risky-attachment'(e) {
      for (const a of e.attachments) {
        const ext = String(a || '')
          .toLowerCase()
          .split('.')
          .pop();
        if (cfg.RISKY_EXT.includes(ext))
          return cue('risky-attachment', String(a).slice(0, 80));
      }
      return null;
    },
    'brand-on-free-mail'(e) {
      const d = getRegistrableDomain(e.senderAddr);
      if (!d || !cfg.FREE_MAIL.includes(d)) return null;
      const name = norm(e.senderName);
      const hit =
        /\b(banque|bank|service client|support|securite|sécurité|security|paypal|microsoft|google|apple|netflix|amazon|dhl|poste)\b|بنك|خدمة الزبناء|الدعم/.exec(
          name
        );
      return hit
        ? cue('brand-on-free-mail', e.senderName + ' <' + d + '>')
        : null;
    }
  };

  // Run every detector independently; a failed detector does not cancel analysis.
  function runRules(email) {
    const cues = [];
    for (const [id, rule] of Object.entries(RULES)) {
      try {
        const c = rule(email);
        if (c) cues.push(c);
      } catch (err) {
        /* one broken rule must not stop the others */
      }
    }
    return cues;
  }
  // Weight >= 2 counts as a warning; lighter cues contribute one point each.
  function parts(cues) {
    return {
      warning: cues
        .filter((c) => c.weight >= 2)
        .reduce((s, c) => s + c.weight, 0),
      weak: cues.filter((c) => c.weight < 2).length
    };
  }
  // Categorical verdict for the harness. The popup uses riskPercent separately.
  function score(cues) {
    const { warning, weak } = parts(cues);
    if (warning === 0)
      return { risk: weak >= 3 ? 'medium' : 'low', total: weak }; // one or two weak cues are not proof
    const total = warning + weak;
    return {
      risk:
        total >= cfg.THRESHOLDS.high
          ? 'high'
          : total >= cfg.THRESHOLDS.medium
            ? 'medium'
            : 'low',
      total
    };
  }
  // Which part of the email each cue belongs to (used by the popup).
  const SECTION_OF = {
    'lookalike-sender': 'sender',
    'contact-near-miss': 'sender',
    'link-mismatch': 'links',
    'deceptive-subdomain': 'links',
    'lookalike-link': 'links',
    'credential-request': 'request',
    'otp-request': 'request',
    'card-request': 'request',
    'id-document-request': 'request',
    'transfer-code': 'request',
    'bypass-verification': 'request',
    threat: 'pressure',
    'time-pressure': 'pressure',
    lure: 'pressure',
    'gmail-spam': 'provider',
    'brand-on-free-mail': 'sender',
    'risky-attachment': 'attachments',
    'ip-link': 'links',
    'punycode-link': 'links',
    'at-in-link': 'links',
    'shortened-link': 'links',
    'link-sender-mismatch': 'links'
  };
  // Risk index 0-100. It grows with the weight of the cues found and levels off.
  // It is an index built from rules, not a measured probability.
  function riskPercent(cues) {
    const { warning, weak } = parts(cues);
    if (warning === 0) return [5, 13, 24, 45, 58, 66][Math.min(weak, 5)]; // 3 weak cues or more reach orange
    return Math.min(
      99,
      Math.round(100 * (1 - Math.exp(-(warning + weak) / 3.2)))
    );
  }
  // ---- Personal data (objective O3), kept in the browser and passed to analyze() ----
  // contacts: addresses the user added by marking a warning as wrong.
  // marks: the user's "this warning is wrong" marks ({scope, cues, calib}).
  let personal = { contacts: [], marks: [] };
  function knownContacts() {
    return cfg.KNOWN_CONTACTS.concat(personal.contacts);
  }
  // Who a mark applies to: the sender's site, or the full address for free mail
  // (otherwise one gmail.com sender would change the result for every gmail.com sender).
  function senderScope(addr) {
    const d = getRegistrableDomain(addr);
    if (!d) return '';
    return cfg.FREE_MAIL.includes(d) ? String(addr).toLowerCase().trim() : d;
  }
  // Recalibration: a weak cue (weight 1) stops counting for a sender once the user
  // has marked QUIET_AFTER warnings from that sender as wrong, each containing that cue.
  const QUIET_AFTER = 2;
  function quietCues(scope, marks) {
    const n = {};
    for (const m of marks || [])
      if (m && m.scope === scope && m.calib !== false)
        for (const id of new Set(m.cues || [])) n[id] = (n[id] || 0) + 1;
    return Object.keys(n).filter((id) => n[id] >= QUIET_AFTER);
  }
  // Objective O3. A warning may be a false alarm when nothing strong was found
  // (no cue of weight 3) and either every cue is weak or the sender is a known
  // contact or organization. Only warnings the user sees (orange or red) qualify.
  // This is a hint for the user, not a change of verdict: the score is unchanged.
  const ORANGE_FROM = 35; // same band as the popup and the badge
  function falseAlarmHint(cues, percent, senderKnown) {
    const reasons = [];
    if (percent < ORANGE_FROM || !cues.length || cues.some((c) => c.weight >= 3))
      return { possible: false, reasons };
    if (cues.every((c) => c.weight < 2)) reasons.push('weak-only');
    if (senderKnown) reasons.push('known-sender');
    return { possible: reasons.length > 0, reasons };
  }
  // Short identifier of an email (FNV-1a hash of sender, subject and start of the text),
  // so a "this warning is wrong" mark can be found again without storing the email.
  function emailKey(email) {
    const src = [email.senderAddr, email.subject, email.body.slice(0, 300)]
      .join('|')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    let h = 0x811c9dc5;
    for (let i = 0; i < src.length; i++) {
      h ^= src.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  }
  /**
   * Main entry point for Gmail, the demo, and Node tests.
   * Input: senderName, senderAddr, subject, body, links [{text, href}],
   * attachments [filename], optional flags {spam}, and lang.
   * Optional second argument: the user's own data {contacts, marks} (objective O3).
   * Output: {risk, total, percent, status, cues, lang, facts, falseAlarm, key}. Cues with
   * quieted: true are shown but not scored. Facts describe the email;
   * they do not add score unless a rule also produces a cue.
   */
  function analyze(input, mine) {
    personal = {
      contacts: ((mine && mine.contacts) || []).map((a) =>
        String(a).toLowerCase()
      ),
      marks: (mine && mine.marks) || []
    };
    // 1. Supply defaults so all callers use the same rule input shape.
    const email = {
      senderName: input.senderName || '',
      senderAddr: input.senderAddr || '',
      subject: input.subject || '',
      body: input.body || '',
      links: input.links || [],
      attachments: input.attachments || [],
      flags: input.flags || {}
    };
    // Language per sentence (French, Arabic, Latin-script Darija…).
    // The email's language is the main one.
    const langs = DAR ? DAR.languages(prepared(email)) : null;
    const darMain =
      !!langs && (langs.list[0] === 'dar' || (langs.share.dar || 0) >= 30);
    email.lang =
      input.lang ||
      (darMain ? 'dar' : detectLang(email.subject + ' ' + email.body));
    // 2. Collect evidence, rank strongest first, and assign display sections.
    const cues = runRules(email).sort((a, b) => b.weight - a.weight);
    const senderDomain = getRegistrableDomain(email.senderAddr);
    // Recalibration from the user's marks. Only weak cues, and only when the email has
    // no cue of weight 2 or 3: an email with a real warning sign is never softened.
    // A quieted cue is still shown, marked as quieted, but is left out of the score.
    const scope = senderScope(email.senderAddr);
    const quiet = scope ? quietCues(scope, personal.marks) : [];
    if (quiet.length && !cues.some((c) => c.weight >= 2))
      for (const c of cues) if (quiet.includes(c.id)) c.quieted = true;
    const active = cues.filter((c) => !c.quieted);
    const s = score(active);
    for (const c of cues)
      c.section =
        SECTION_OF[c.id] || (c.evidence === senderDomain ? 'sender' : 'links');
    // 3. Build descriptive facts for the popup, independently of the score.
    const facts = {
      senderName: email.senderName,
      senderAddr: email.senderAddr,
      senderDomain,
      scope,
      myContact: personal.contacts.includes(
        String(email.senderAddr).toLowerCase()
      ),
      senderKnown:
        knownContacts().includes(String(email.senderAddr).toLowerCase()) ||
        isTrustedDomain(senderDomain),
      links: email.links.map((l) => ({
        text: String(l.text || '').slice(0, 80),
        realDomain: getRegistrableDomain(l.href),
        shownDomain: looksLikeUrl(l.text) ? getRegistrableDomain(l.text) : null
      })),
      linkDomains: [
        ...new Set(
          email.links.map((l) => getRegistrableDomain(l.href)).filter(Boolean)
        )
      ]
    };
    // What the analysis could NOT check. Missing information is never treated as safe:
    // with nothing found, the popup shows "incomplete" instead of green.
    const words = (email.body.match(/[\p{L}\p{N}]+/gu) || []).length;
    facts.missing = [];
    if (!/@/.test(email.senderAddr)) facts.missing.push('sender');
    if (words < MIN_BODY_WORDS)
      facts.missing.push('text'); // empty, or an image with a few words
    else if (email.lang === 'other') facts.missing.push('language');
    facts.textRead = email.lang !== 'other' && words >= MIN_BODY_WORDS; // false: rules could not read the text
    // Languages found sentence by sentence, e.g. ['fr', 'dar'] for French mixed with Darija.
    // Mixing languages is normal in Morocco: it is shown as information, never scored.
    facts.languages = langs ? langs.list : [email.lang];
    facts.languageShare = langs ? langs.share : {};
    facts.mixed = !!langs && langs.mixed;
    // ---- extra information for the user (facts, not warnings) ----
    facts.freeMail = !!senderDomain && cfg.FREE_MAIL.includes(senderDomain);
    // Does the displayed name match the site of the address? (Mastercard <...@mastercard.com>)
    facts.nameMatchesDomain = null;
    if (senderDomain && !facts.freeMail) {
      const sld = senderDomain.split('.')[0].replace(/-/g, '');
      const tokens = norm(email.senderName)
        .split(/[^a-z0-9\u0600-\u06FF]+/)
        .filter((t) => t.length >= 3);
      const squashed = norm(email.senderName).replace(/[^a-z0-9]/g, '');
      facts.nameMatchesDomain =
        tokens.some((t) => sld.includes(t)) ||
        (sld.length >= 3 && squashed.includes(sld));
    }
    facts.linkCount = email.links.length;
    facts.linkSites = facts.linkDomains.map((d) => ({
      domain: d,
      sender: d === senderDomain,
      common: cfg.COMMON_LINK_DOMAINS.includes(d),
      redirector: isRedirector(d)
    }));
    // Email platforms the links pass through (shown to the user as a middleman).
    facts.redirectors = facts.linkSites
      .filter((x) => x.redirector)
      .map((x) => x.domain);
    facts.allLinksToSender =
      facts.linkSites.length > 0 &&
      facts.linkSites.every((x) => x.sender || x.common || x.redirector);
    facts.secureLinks =
      email.links.length > 0 &&
      email.links.every((l) => /^https:/i.test(l.href || ''));
    // Sensitive subjects the text talks about, whether or not it asks for them.
    const text = norm(email.subject + ' ' + email.body);
    const TOPICS = {
      password: /mot de passe|password|كلمة المرور|كلمة السر/,
      code: /code (de )?(verification|vérification|confirmation|securite|sécurité)|one-time (pass)?code|passcode|\botp\b|verification code|رمز التاكيد|رمز التحقق/,
      card: /carte bancaire|numero de carte|numéro de carte|card number|credit card|debit card|البطاقة البنكية/,
      payment:
        /paiement|payer|virement|payment|invoice|facture|\bpay\b|الاداء|الدفع|فاتورة/,
      identity:
        /\bcin\b|carte nationale|piece d'identite|pièce d'identité|passport|passeport|بطاقة التعريف/
    };
    facts.topics = Object.keys(TOPICS).filter((k) => TOPICS[k].test(text));
    if (DAR)
      for (const t of DAR.topics(prepared(email)))
        if (!facts.topics.includes(t)) facts.topics.push(t);
    facts.attachments = email.attachments.map((a) => ({
      name: String(a).slice(0, 80),
      risky: cfg.RISKY_EXT.includes(String(a).toLowerCase().split('.').pop())
    }));
    // How many checks were run for each part.
    facts.checks = {};
    for (const id of Object.keys(RULES)) {
      const sec = SECTION_OF[id] || 'links';
      facts.checks[sec] = (facts.checks[sec] || 0) + 1;
    }
    facts.quieted = cues.filter((c) => c.quieted).map((c) => c.id);
    const percent = riskPercent(active);
    return {
      risk: s.risk,
      total: s.total,
      percent,
      // 'complete', or 'incomplete' when the sender, the text or its language could not be read.
      // Separate from risk: warnings found in an incomplete email are kept.
      status: facts.missing.length ? 'incomplete' : 'complete',
      cues,
      lang: email.lang,
      facts,
      // O3: {possible, reasons: ['weak-only' | 'known-sender']}
      falseAlarm: falseAlarmHint(active, percent, facts.senderKnown),
      key: emailKey(email)
    };
  }

  // CommonJS for Node tests; BR_ENGINE global for browser script tags.
  const api = {
    analyze,
    falseAlarmHint,
    senderScope,
    quietCues,
    QUIET_AFTER,
    runRules,
    score,
    getRegistrableDomain,
    normalizeArabic,
    detectLang,
    RULES
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BR_ENGINE = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
