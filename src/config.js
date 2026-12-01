// Trusted directory: organisations and contacts the user already knows.
// Filled with the study's fictional contact guide (the list participants could
// consult) and a few real Moroccan services. A real user would need their own list.
(function (root) {
  const TRUSTED_ORGS = [
    {
      names: ['atlas services', 'أطلس للخدمات'],
      domains: ['atlas-services.ma']
    },
    { names: ['cnss'], domains: ['cnss.ma'] },
    { names: ['transport atlas'], domains: ['atlas-transport.ma'] },
    { names: ['atlas transit'], domains: ['atlas-transit.ma'] },
    {
      names: ['commune d’ifrane', "commune d'ifrane", 'جماعة إفران'],
      domains: ['commune-ifrane.ma']
    },
    { names: ['club atlas'], domains: ['club-atlas.ma'] },
    { names: ['maroc telecom', 'اتصالات المغرب'], domains: ['iam.ma'] },
    { names: ['orange'], domains: ['orange.ma'] },
    {
      names: ['attijariwafa', 'attijarinet', 'التجاري وفا'],
      domains: ['attijariwafa.com']
    },
    { names: ['google drive', 'google'], domains: ['google.com'] }
  ];
  const KNOWN_CONTACTS = [
    'nadia.rh@atlas-services.ma',
    'youssef.support@atlas-services.ma',
    'salma.formation@atlas-services.ma',
    'omar.missions@atlas-services.ma',
    'mounir@atlas-services.ma',
    'sami@atlas-services.ma',
    'adil@atlas-services.ma',
    'dossiers@cnss.ma',
    'karim.livraison@atlas-transport.ma',
    'rachid.dossiers@atlas-transit.ma',
    'accueil@commune-ifrane.ma',
    'mehdi.famille@mail.com',
    'nabil.trajets@mail.com',
    'reda.documents@mail.com',
    'badr.amis@mail.com',
    'cadeaux@club-atlas.ma'
  ];
  // Free mail providers: the domain alone says nothing about who is writing.
  const FREE_MAIL = [
    'mail.com',
    'gmail.com',
    'outlook.com',
    'hotmail.com',
    'yahoo.com',
    'yahoo.fr'
  ];
  const SUSPICIOUS_TLDS = [
    'site',
    'online',
    'top',
    'xyz',
    'click',
    'icu',
    'live',
    'shop',
    'work',
    'link'
  ];
  // Small built-in public-suffix list. Replace with the full list (e.g. tldts) later.
  const MULTI_SUFFIXES = [
    'co.ma',
    'gov.ma',
    'ac.ma',
    'net.ma',
    'org.ma',
    'press.ma',
    'co.uk',
    'com.br',
    'com.tr',
    'co.za'
  ];
  // Used to recognize a domain-looking name hidden inside a subdomain.
  const COMMON_TLDS = ['ma', 'com', 'net', 'org', 'fr', 'gov', 'info', 'co'];
  // Keys must match RULES in engine.js and cue translations in i18n.js.
  // 1 = weak context, 2 = warning, 3 = stronger warning.
  const WEIGHTS = {
    'link-mismatch': 3,
    'deceptive-subdomain': 3,
    'lookalike-sender': 3,
    'lookalike-link': 3,
    'credential-request': 3,
    'otp-request': 3,
    'card-request': 3,
    'id-document-request': 3,
    'contact-near-miss': 2,
    'bypass-verification': 2,
    'transfer-code': 2,
    threat: 1,
    'time-pressure': 1,
    'suspicious-tld': 1,
    // links, attachments and Gmail's own spam label
    'gmail-spam': 3,
    'ip-link': 3,
    'punycode-link': 2,
    'at-in-link': 2,
    'shortened-link': 1,
    'link-sender-mismatch': 1,
    lure: 1,
    'brand-on-free-mail': 2,
    'risky-attachment': 2
  };
  // Filename suffix checks only: attachment contents are never opened or scanned.
  const RISKY_EXT = [
    'exe',
    'scr',
    'js',
    'vbs',
    'bat',
    'cmd',
    'msi',
    'jar',
    'iso',
    'img',
    'html',
    'htm',
    'docm',
    'xlsm',
    'pptm',
    'lnk'
  ];
  // Sites that many honest emails link to (app stores, social networks, unsubscribe tools).
  const COMMON_LINK_DOMAINS = [
    'google.com',
    'apple.com',
    'facebook.com',
    'instagram.com',
    'youtube.com',
    'linkedin.com',
    'x.com',
    'twitter.com',
    'whatsapp.com',
    'tiktok.com',
    'microsoft.com',
    'gstatic.com',
    'goo.gl',
    'youtu.be',
    'apple.co',
    'w3.org'
  ];
  // Email platforms that send every click through their own server first (to count it),
  // then forward the reader to the real site. A link shown as youtube.com that goes to
  // gumroad.com is then a normal newsletter link, not a hidden address. Only the most
  // used platforms; registrable domains of their click-tracking addresses.
  const REDIRECTORS = [
    'gumroad.com', // Gumroad
    'list-manage.com', // Mailchimp
    'mailchi.mp', // Mailchimp
    'sendgrid.net', // SendGrid (ct.sendgrid.net)
    'awstrack.me', // Amazon SES
    'hubspotlinks.com', // HubSpot
    'substack.com', // Substack
    'convertkit-mail.com', // ConvertKit / Kit
    'mlsend.com', // MailerLite
    'klclick.com', // Klaviyo
    'rs6.net' // Constant Contact
  ];
  const SHORTENERS = [
    'bit.ly',
    'tinyurl.com',
    't.co',
    'ow.ly',
    'is.gd',
    'cutt.ly',
    'rebrand.ly',
    'shorturl.at',
    'tiny.cc',
    'rb.gy'
  ];
  // Risk levels. One or two weak cues (weight 1) never raise the level on their own:
  // real emails also have deadlines. Three or more weak cues together do.
  const THRESHOLDS = { high: 4, medium: 2 };
  const cfg = {
    RISKY_EXT,
    COMMON_LINK_DOMAINS,
    SHORTENERS,
    REDIRECTORS,
    TRUSTED_ORGS,
    KNOWN_CONTACTS,
    FREE_MAIL,
    SUSPICIOUS_TLDS,
    MULTI_SUFFIXES,
    COMMON_TLDS,
    WEIGHTS,
    THRESHOLDS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = cfg;
  else root.BR_CONFIG = cfg;
})(typeof globalThis !== 'undefined' ? globalThis : this);
