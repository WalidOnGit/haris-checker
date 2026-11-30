// All popup text, in French and Arabic. One entry per cue id.
// Kept here rather than in _locales/ because the popup switches language live
// (Auto / FR / ع); Chrome's _locales only follow the browser's language.
// _locales/ holds just the extension's name and description.
(function (root) {
  // Per language: dir controls layout, ui supplies labels/fact text, cues maps
  // engine rule ids to [title, explanation]. Some labels are formatting functions.
  const T = {
    fr: {
      dir: 'ltr',
      ui: {
        index: 'Indice de risque',
        verdict: {
          red: 'Ce message ressemble à une arnaque',
          orange: 'Des signes sont à vérifier',
          green: 'Aucun signe d’arnaque trouvé',
          greenWeak: 'Peu de signes, restez attentif',
          grey: 'Analyse incomplète'
        },
        greyNote:
          'Pas assez d’informations pour juger ce message. L’absence d’alerte ne veut pas dire qu’il est sûr : vérifiez par un autre moyen.',
        // What could not be read (facts.missing). 'language' uses notRead.
        missing: {
          sender: 'L’adresse de l’expéditeur n’a pas pu être lue.',
          text: 'Le message contient peu ou pas de texte (peut-être une image) : son contenu n’a pas été vérifié.'
        },
        notRead:
          'Le texte est dans une langue que l’outil ne lit pas (ni français, ni arabe, ni darija, ni anglais). Seuls l’expéditeur et les liens ont été vérifiés.',
        // Languages found sentence by sentence. Information only: mixing languages is not a warning.
        langNames: {
          fr: 'français',
          ar: 'arabe',
          dar: 'darija (lettres latines)',
          en: 'anglais'
        },
        langs: (list, mixed) =>
          (mixed ? 'Message mixte : ' : 'Message en ') +
          list.map((l) => T.fr.ui.langNames[l] || l).join(' + ') +
          '. Les signes sont vérifiés dans chaque langue.',
        notReadShort: 'Non vérifié',
        greenNote:
          'Cela ne garantit pas que le message est sûr. En cas de doute, vérifiez.',
        info: {
          checks: (n) => n + ' vérifications faites',
          name: 'Nom affiché',
          site: 'Site de l’adresse',
          nameOk: 'Le nom affiché correspond au site de l’adresse.',
          nameNo: 'Le nom affiché ne correspond pas au site de l’adresse.',
          free: 'Adresse gratuite : n’importe qui peut en créer une à ce nom.',
          nLinks: (n) =>
            n + (n > 1 ? ' liens dans le message' : ' lien dans le message'),
          senderSite: 'site de l’expéditeur',
          commonSite: 'site courant',
          allSender:
            'Tous les liens mènent au site de l’expéditeur ou à des sites courants.',
          notSecure: 'Au moins un lien n’est pas sécurisé (http).',
          talks: 'Le message parle de',
          asked: 'et vous le demande.',
          notAsked: 'mais ne vous demande pas de le donner.',
          topics: {
            password: 'mot de passe',
            code: 'code de vérification',
            card: 'carte bancaire',
            payment: 'paiement',
            identity: 'pièce d’identité'
          },
          remind:
            'Rappel : ne donnez jamais un mot de passe ou un code par e-mail.',
          noTopics:
            'Aucun sujet sensible (mot de passe, code, carte, paiement).',
          risky: 'type dangereux'
        },
        sections: {
          attachments: 'Pièces jointes',
          provider: 'Avis de Gmail',
          sender: 'Expéditeur',
          links: 'Liens',
          request: 'Ce qu’on vous demande',
          pressure: 'Pression et promesses'
        },
        status: { ok: 'Rien à signaler', warn: 'À vérifier', bad: 'Suspect' },
        okText: {
          pressure: 'Pas de menace ni de délai très court.'
        },
        noLinks: 'Ce message ne contient pas de lien.',
        from: 'Adresse',
        emptyTitle: 'Ouvrez un e-mail dans Gmail',
        emptyText:
          'Puis cliquez de nouveau sur l’extension pour voir l’analyse.',
        auto: 'Auto'
      },
      why: 'Pourquoi ?',
      hide: 'Masquer',
      advice: 'Que faire ?',
      steps: [
        'Ne cliquez pas et ne répondez pas tout de suite.',
        'Vérifiez avec un numéro ou un site que vous connaissez déjà.',
        'En cas de doute, signalez le message.'
      ],
      cues: {
        'link-mismatch': [
          'Le lien cache une autre adresse',
          'Le texte du lien montre un site, mais le lien mène ailleurs.'
        ],
        'deceptive-subdomain': [
          'Adresse de lien trompeuse',
          'Le nom connu est placé au début de l’adresse, mais le vrai site est celui de la fin.'
        ],
        'lookalike-sender': [
          'L’adresse de l’expéditeur imite un service connu',
          'Le nom affiché est familier, mais l’adresse n’est pas la vraie.'
        ],
        'lookalike-link': [
          'Le lien imite un site connu',
          'L’adresse ressemble au site habituel, avec des mots ajoutés.'
        ],
        'contact-near-miss': [
          'Adresse presque identique à celle d’un contact',
          'Quelques caractères diffèrent de l’adresse habituelle.'
        ],
        'credential-request': [
          'On vous demande votre mot de passe',
          'Un vrai service ne demande jamais votre mot de passe par e-mail.'
        ],
        'otp-request': [
          'On vous demande un code reçu par SMS',
          'Ce code sert à valider un paiement ou une connexion. Ne le donnez à personne.'
        ],
        'card-request': [
          'On vous demande de payer par carte ou de donner son numéro',
          'Un petit montant sert souvent à récupérer les données de la carte.'
        ],
        'id-document-request': [
          'On vous demande une photo de votre pièce d’identité',
          'Une administration ne demande pas cela par simple e-mail.'
        ],
        'bypass-verification': [
          'On vous empêche de vérifier',
          'Le message vous dit de ne pas appeler, de ne pas en parler ou de ne pas passer par le canal habituel.'
        ],
        'transfer-code': [
          'On vous demande le code d’un transfert d’argent',
          'Avec ce code, n’importe qui peut retirer l’argent.'
        ],
        threat: [
          'Menace si vous n’agissez pas',
          'La menace sert à vous faire agir sans réfléchir.'
        ],
        'time-pressure': [
          'Délai très court',
          'L’urgence sert à vous empêcher de vérifier.'
        ],
        'suspicious-tld': [
          'Adresse de site inhabituelle',
          'Cette fin d’adresse (.shop, .site, .online…) est rare pour un service officiel.'
        ],
        'gmail-spam': [
          'Gmail a classé ce message comme spam',
          'Gmail l’a rangé dans le dossier Spam. Ne le sortez pas sans raison.'
        ],
        'ip-link': [
          'Le lien mène à une adresse en chiffres',
          'Un vrai service utilise un nom de site, pas une suite de chiffres.'
        ],
        'punycode-link': [
          'Le lien utilise des caractères déguisés',
          'L’adresse contient des lettres spéciales qui imitent des lettres normales.'
        ],
        'at-in-link': [
          'Adresse de lien piégée',
          'Tout ce qui est avant le signe @ est ignoré : le vrai site est après.'
        ],
        'shortened-link': [
          'Lien raccourci',
          'Un lien raccourci cache sa vraie destination.'
        ],
        'link-sender-mismatch': [
          'Le lien ne mène pas au site de l’expéditeur',
          'L’expéditeur écrit depuis un site, mais vous envoie vers un autre.'
        ],
        lure: [
          'Promesse trop belle',
          'Bonus, cadeau ou gain annoncé sans raison : c’est un appât courant.'
        ],
        'risky-attachment': [
          'Pièce jointe dangereuse',
          'Ce type de fichier peut installer un programme ou ouvrir une fausse page de connexion.'
        ],
        'brand-on-free-mail': [
          'Un « service » qui écrit depuis une adresse gratuite',
          'Une banque ou une entreprise n’écrit pas depuis gmail.com ou une adresse de ce type.'
        ]
      }
    },
    ar: {
      dir: 'rtl',
      ui: {
        index: 'مستوى الخطر',
        verdict: {
          red: 'هذه الرسالة تشبه النصب',
          orange: 'توجد علامات يجب التأكد منها',
          green: 'لم نجد أي علامة نصب',
          greenWeak: 'علامات قليلة، ابق منتبها',
          grey: 'التحليل غير مكتمل'
        },
        greyNote:
          'المعلومات غير كافية للحكم على هذه الرسالة. عدم وجود تنبيه لا يعني أنها آمنة: تأكد بطريقة أخرى.',
        missing: {
          sender: 'لم نتمكن من قراءة عنوان المرسل.',
          text: 'في الرسالة نص قليل أو لا يوجد نص (ربما صورة)، لذلك لم نفحص محتواها.'
        },
        notRead:
          'هذه الرسالة مكتوبة بلغة لا تقرؤها الأداة. تم فحص المرسل والروابط فقط.',
        langNames: {
          fr: 'الفرنسية',
          ar: 'العربية',
          dar: 'الدارجة بحروف لاتينية',
          en: 'الإنجليزية'
        },
        langs: (list, mixed) =>
          (mixed ? 'رسالة مختلطة: ' : 'لغة الرسالة: ') +
          list.map((l) => T.ar.ui.langNames[l] || l).join(' + ') +
          '. العلامات تُفحص في كل لغة.',
        notReadShort: 'لم يُفحص',
        greenNote: 'هذا لا يعني أن الرسالة آمنة مئة في المئة. إذا شككت، تأكد.',
        info: {
          checks: (n) => 'عدد الفحوص: ' + n,
          name: 'الاسم',
          site: 'موقع العنوان',
          nameOk: 'الاسم يطابق موقع العنوان.',
          nameNo: 'الاسم لا يطابق موقع العنوان.',
          free: 'عنوان مجاني: أي شخص يمكنه فتح عنوان بهذا الاسم.',
          nLinks: (n) => 'عدد الروابط في الرسالة: ' + n,
          senderSite: 'موقع المرسل',
          commonSite: 'موقع معروف',
          allSender: 'كل الروابط تأخذك إلى موقع المرسل أو إلى مواقع معروفة.',
          notSecure: 'يوجد رابط غير آمن (http).',
          talks: 'الرسالة تتكلم عن',
          asked: 'وتطلبه منك.',
          notAsked: 'لكنها لا تطلبه منك.',
          topics: {
            password: 'كلمة السر',
            code: 'رمز التأكيد',
            card: 'البطاقة البنكية',
            payment: 'الأداء',
            identity: 'البطاقة الوطنية'
          },
          remind: 'تذكير: لا تعط أبدا كلمة السر أو رمزا عبر البريد الإلكتروني.',
          noTopics: 'لا تتكلم عن كلمة السر ولا رمز ولا بطاقة ولا أداء.',
          risky: 'نوع خطير'
        },
        sections: {
          attachments: 'الملفات المرفقة',
          provider: 'رأي Gmail',
          sender: 'المرسل',
          links: 'الروابط',
          request: 'ماذا يطلبون منك',
          pressure: 'الضغط والوعود'
        },
        status: { ok: 'لا مشكلة', warn: 'للتأكد', bad: 'مشبوه' },
        okText: {
          pressure: 'لا تهديد ولا استعجال.'
        },
        noLinks: 'لا يوجد رابط في هذه الرسالة.',
        from: 'العنوان',
        emptyTitle: 'افتح رسالة في Gmail',
        emptyText: 'ثم اضغط على الأيقونة مرة أخرى لترى النتيجة.',
        auto: 'تلقائي'
      },
      why: 'لماذا؟',
      hide: 'إخفاء',
      advice: 'ماذا أفعل؟',
      steps: [
        'لا تضغط على الرابط ولا تجب الآن.',
        'تأكد عن طريق رقم هاتف أو موقع تعرفه من قبل.',
        'إذا شككت، بلّغ عن الرسالة.'
      ],
      cues: {
        'link-mismatch': [
          'الرابط يخفي عنوانا آخر',
          'المكتوب في الرابط موقع، لكن الرابط يأخذك إلى موقع آخر.'
        ],
        'deceptive-subdomain': [
          'عنوان الرابط خادع',
          'الاسم المعروف مكتوب في أول العنوان، لكن الموقع الحقيقي هو المكتوب في آخره.'
        ],
        'lookalike-sender': [
          'عنوان المرسل يقلد خدمة معروفة',
          'الاسم معروف، لكن العنوان ليس العنوان الحقيقي.'
        ],
        'lookalike-link': [
          'الرابط يقلد موقعا معروفا',
          'العنوان يشبه الموقع الحقيقي مع كلمات زائدة.'
        ],
        'contact-near-miss': [
          'عنوان يشبه كثيرا عنوان شخص تعرفه',
          'بعض الحروف مختلفة عن العنوان الحقيقي.'
        ],
        'credential-request': [
          'يطلبون منك كلمة السر',
          'الخدمة الحقيقية لا تطلب كلمة السر عبر البريد الإلكتروني.'
        ],
        'otp-request': [
          'يطلبون منك رمزا وصلك في SMS',
          'هذا الرمز يُستعمل لتأكيد أداء أو دخول. لا تعطه لأي أحد.'
        ],
        'card-request': [
          'يطلبون منك الأداء بالبطاقة أو رقمها',
          'المبلغ الصغير حيلة لأخذ معلومات البطاقة.'
        ],
        'id-document-request': [
          'يطلبون منك صورة البطاقة الوطنية',
          'الإدارة لا تطلب هذا عبر بريد إلكتروني عادي.'
        ],
        'bypass-verification': [
          'الرسالة تمنعك من التأكد',
          'تطلب منك ألا تتصل، أو ألا تخبر أحدا، أو ألا تستعمل الطريقة العادية.'
        ],
        'transfer-code': [
          'يطلبون منك رمز تحويل المال',
          'من عنده هذا الرمز يستطيع سحب المال.'
        ],
        threat: [
          'تهديد إذا لم تفعل ما يطلبون',
          'التهديد هدفه أن تتصرف بدون تفكير.'
        ],
        'time-pressure': ['وقت قصير جدا', 'الاستعجال هدفه ألا تتأكد.'],
        'suspicious-tld': [
          'عنوان موقع غير عادي',
          'هذه النهاية (.shop أو .site أو .online) قليلة عند الخدمات الرسمية.'
        ],
        'gmail-spam': [
          'Gmail وضع هذه الرسالة في Spam',
          'Gmail اعتبرها رسالة غير مرغوب فيها. لا تخرجها من هناك بدون سبب.'
        ],
        'ip-link': [
          'الرابط يأخذك إلى عنوان من أرقام فقط',
          'الخدمة الحقيقية تستعمل اسم موقع، لا أرقاما.'
        ],
        'punycode-link': [
          'الرابط فيه حروف مقلدة',
          'العنوان فيه حروف خاصة تشبه الحروف العادية.'
        ],
        'at-in-link': [
          'عنوان الرابط خادع',
          'كل ما قبل علامة @ لا يُحسب: الموقع الحقيقي هو ما بعدها.'
        ],
        'shortened-link': ['رابط قصير', 'الرابط القصير يخفي الموقع الحقيقي.'],
        'link-sender-mismatch': [
          'الرابط لا يأخذك إلى موقع المرسل',
          'المرسل يكتب من موقع، لكنه يرسلك إلى موقع آخر.'
        ],
        lure: [
          'وعد أحسن من اللازم',
          'هدية أو ربح أو مكافأة بدون سبب: هذه حيلة معروفة.'
        ],
        'risky-attachment': [
          'ملف مرفق خطير',
          'هذا النوع من الملفات يمكن أن يثبّت برنامجا أو يفتح صفحة دخول مزورة.'
        ],
        'brand-on-free-mail': [
          '«خدمة» تكتب من عنوان مجاني',
          'البنك أو الشركة لا يكتبان من gmail.com أو عنوان مثله.'
        ]
      }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
  else root.BR_I18N = T;
})(typeof globalThis !== 'undefined' ? globalThis : this);
