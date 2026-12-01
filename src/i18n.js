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
          redirectSite: 'intermédiaire d’envoi',
          redirect: (p) =>
            'Les liens passent d’abord par ' +
            p +
            ', une plateforme d’envoi d’e-mails. Elle sert d’intermédiaire : elle compte votre clic, puis vous redirige vers le site final. C’est normal pour une newsletter, mais la destination finale n’est pas visible ici. En cas de doute, allez sur le site directement, sans le lien.',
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
        howLabel: 'Comment vérifier : ',
        // O3: possible false alarm (result.falseAlarm) and the "this warning is wrong" mark.
        fa: {
          title: 'Peut-être une fausse alerte',
          'weak-only':
            'Seuls des signes faibles ont été trouvés (délai, promesse, lien vers un autre site). Beaucoup de vrais messages en ont aussi.',
          'known-sender':
            'L’expéditeur est un contact ou un service connu, et aucun signe fort n’a été trouvé.',
          verify: 'Avant de décider, vérifiez :',
          hacked:
            'Un compte connu peut aussi être piraté : en cas de doute, confirmez par téléphone.',
          mine: 'Vous avez ajouté cet expéditeur à vos contacts connus.'
        },
        // "This warning is wrong": what happens is explained before and after the click.
        mark: {
          ask: 'Vous avez vérifié et le message est authentique ?',
          what: (addContact) =>
            (addContact
              ? 'Si vous le marquez, l’expéditeur est ajouté à vos contacts connus. '
              : '') +
            'Au 2e message de cet expéditeur marqué comme faux, les signes faibles qui reviennent (délai, promesse, lien vers un autre site) ne comptent plus pour lui. Les signes forts comptent toujours.',
          button: 'Cet avertissement est faux',
          done: 'Vous avez marqué cet avertissement comme faux.',
          contactAdded: (a) =>
            a +
            ' a été ajouté à vos contacts connus. Si une adresse presque identique vous écrit, Haris Checker vous préviendra.',
          oneMore: (s) =>
            'Si vous marquez un autre message de ' +
            s +
            ' comme faux, les signes faibles qui reviennent ne compteront plus pour cet expéditeur.',
          quietNow: (s, list) =>
            'Ces signes faibles ne comptent plus pour ' + s + ' : ' + list + '.',
          strongStay:
            'Ce message contient des signes forts : ils compteront toujours, même pour cet expéditeur.',
          local: 'Tout est gardé seulement dans ce navigateur.',
          undo: 'Annuler'
        },
        // Signs the user quieted for a sender (recalibration).
        cal: {
          note: (s, list) =>
            'Vous avez indiqué que ces signes sont normaux pour ' +
            s +
            ' : ' +
            list +
            '. Ils ne comptent plus dans l’indice.',
          reset: 'Les compter de nouveau',
          tag: 'Ne compte plus pour cet expéditeur (votre choix)'
        },
        demo: 'Démo : essayer sur les e-mails de l’étude',
        auto: 'Auto'
      },
      why: 'Pourquoi ?',
      hide: 'Masquer',
      advice: 'Que faire ?',
      steps: [
        'Ne cliquez pas et ne répondez pas tout de suite.',
        'Vérifiez avec un numéro ou un site que vous connaissez déjà.',
        'En cas de doute, signalez-le dans Gmail : menu ⋮ du message → « Signaler un hameçonnage ».'
      ],
      // O3: one concrete way to check each cue yourself (cue id -> text).
      how: {
        'link-mismatch':
          'Passez la souris sur le lien sans cliquer : la vraie adresse s’affiche en bas de l’écran. Comparez-la au texte du lien.',
        'deceptive-subdomain':
          'Lisez l’adresse jusqu’au premier « / » : le vrai site est le nom juste avant .com, .ma, .net…',
        'lookalike-sender':
          'Comparez l’adresse lettre par lettre avec un ancien message de ce service (1 et l, 0 et o, mots ajoutés).',
        'lookalike-link':
          'Ne cliquez pas : tapez vous-même l’adresse habituelle du service dans le navigateur.',
        'contact-near-miss':
          'Retrouvez un ancien message de ce contact et comparez les deux adresses. En cas de doute, appelez-le.',
        'credential-request':
          'Ouvrez le site vous-même (favori ou adresse tapée) et regardez si un message vous y attend.',
        'otp-request':
          'Relisez le SMS : il dit à quoi sert le code. Si vous n’avez rien demandé, ne le donnez pas.',
        'card-request':
          'Regardez dans votre espace client, ou appelez le service sur un numéro que vous connaissez, si un paiement est vraiment en attente.',
        'id-document-request':
          'Contactez l’organisme par son numéro ou son guichet officiel pour savoir si ce document est vraiment demandé.',
        'bypass-verification':
          'Faites justement ce que le message interdit : appelez la personne ou le service sur un numéro connu.',
        'transfer-code':
          'Appelez la personne sur son numéro habituel avant de donner un code de transfert.',
        threat:
          'Vérifiez la menace sur le site officiel ou auprès du service, pas avec les liens du message.',
        'time-pressure':
          'Prenez le temps de vérifier : un vrai service accepte que vous vérifiiez avant d’agir.',
        'suspicious-tld':
          'Cherchez vous-même le site officiel du service et comparez la fin de l’adresse.',
        'gmail-spam':
          'Si vous attendiez ce message, confirmez avec l’expéditeur par un autre moyen avant de l’ouvrir.',
        'ip-link':
          'Ne cliquez pas. Passez par le site officiel que vous connaissez.',
        'punycode-link':
          'Tapez vous-même l’adresse du site au lieu de cliquer sur le lien.',
        'at-in-link':
          'Regardez ce qui suit le @ dans l’adresse : c’est le vrai site. Est-ce celui que vous attendiez ?',
        'shortened-link':
          'Demandez le lien complet à l’expéditeur, ou passez par le site officiel.',
        'link-sender-mismatch':
          'Regardez si le site du lien est un prestataire connu de l’expéditeur (paiement, envoi d’e-mails). Sinon, passez par son site officiel.',
        lure:
          'Avez-vous vraiment participé à quelque chose ? Vérifiez sur le site officiel de l’organisme.',
        'risky-attachment':
          'N’ouvrez pas le fichier. Demandez à l’expéditeur, par téléphone, s’il l’a bien envoyé.',
        'brand-on-free-mail':
          'Comparez avec l’adresse officielle du service, indiquée sur son site.'
      },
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
        index: 'مستوى الخطورة',
        verdict: {
          red: 'هاد الرسالة ممكن تكون محاولة نصب',
          orange: 'كاينين بعض العلامات اللي خاصك تتأكد منها',
          green: 'ما لقينا حتى علامة على النصب',
          greenWeak: 'كاينين علامات قليلة، ولكن بقا منتبه',
          grey: 'التحليل ما كملش'
        },
        greyNote:
          'ما عندناش معلومات كافية باش نحكمو على هاد الرسالة. حتى إلا ما بان حتى تنبيه، ماشي بالضرورة الرسالة آمنة. تأكد منها بطريقة أخرى.',
        missing: {
          sender: 'ما قدرناش نقراو عنوان البريد الإلكتروني ديال المرسل.',
          text: 'هاد الرسالة فيها غير شوية ديال النص ولا ما فيها نص أصلاً. يمكن تكون صورة، وداكشي علاش ما فحصناش المحتوى ديالها.'
        },
        notRead:
          'الأداة ما كتقراش اللغة اللي مكتوبة بها هاد الرسالة. فحصنا غير المرسل والروابط.',
        langNames: {
          fr: 'الفرنسية',
          ar: 'العربية',
          dar: 'الدارجة بالحروف اللاتينية',
          en: 'الإنجليزية'
        },
        langs: (list, mixed) => {
          const L = list.map((l) => T.ar.ui.langNames[l] || l).join(' + ');
          return mixed
            ? 'هاد الرسالة فيها كثر من لغة: ' + L + '. كنقلبو على علامات النصب فكل وحدة فيهم.'
            : 'لغة الرسالة: ' + L + '. كنقلبو على علامات النصب فهاد اللغة.';
        },
        notReadShort: 'ما تفحصش',
        greenNote: 'هاد الشي ما كيضمنش أن الرسالة آمنة. إلا شكّيتي فيها، تأكد منها.',
        info: {
          checks: (n) =>
            'تدارو ' + n + ' ديال الفحوصات',
          name: 'الاسم اللي باين',
          site: 'الموقع ديال العنوان',
          nameOk: 'الاسم اللي باين كيتوافق مع الموقع ديال العنوان.',
          nameNo: 'الاسم اللي باين ما كيتوافقش مع الموقع ديال العنوان.',
          free: 'عنوان مجاني: أي واحد يقدر يفتح عنوان بهاد الاسم.',
          nLinks: (n) =>
            'كاين ' + n + ' رابط فالرسالة',
          senderSite: 'موقع المرسل',
          commonSite: 'موقع معروف',
          redirectSite: 'وسيط لإرسال الرسائل',
          redirect: (p) =>
            'الروابط كدوز أولا عبر ' + p + '، وهي منصة لإرسال الرسائل الإلكترونية. كتخدم كوسيط: كتحسب النقرة ديالك ومن بعد كتحولك للموقع النهائي. هاد الشي عادي فالنشرات الإخبارية، ولكن الموقع اللي غادي توصّل ليه ما باينش هنا. إلا شكّيتي، دخل للموقع مباشرة بلا ما تستعمل الرابط.',
          allSender: 'جميع الروابط كتاخذك لموقع المرسل أو لمواقع معروفة.',
          notSecure: 'كاين على الأقل رابط واحد ماشي آمن (\u2066http\u2069).',
          talks: 'الرسالة كاتهضر على',
          asked: 'وكتطلب منك تعطيها.',
          notAsked: 'ولكن ما كاتطلبش منك تعطيها.',
          topics: {
            password: 'كلمة السر',
            code: 'رمز التأكيد',
            card: 'البطاقة البنكية',
            payment: 'الأداء',
            identity: 'البطاقة الوطنية'
          },
          remind: 'تذكير: ما تعطي كلمة السر ولا رمز التأكيد ديالك حتى لشي واحد عبر البريد الإلكتروني.',
          noTopics: 'ما كاين حتى موضوع حساس (كلمة السر، الرمز، البطاقة البنكية أو الأداء).',
          risky: 'نوع خطير'
        },
        sections: {
          attachments: 'الملفات المرفقة',
          provider: 'تنبيه من \u2066Gmail\u2069',
          sender: 'المرسل',
          links: 'الروابط',
          request: 'شنو كاتطلب منك الرسالة',
          pressure: 'الضغط والوعود'
        },
        status: { ok: 'ما كاين حتى مشكل', warn: 'خاص التأكد', bad: 'مشبوه' },
        okText: {
          pressure: 'ما كاين لا تهديد لا استعجال بوقت قصير.'
        },
        noLinks: 'هاد الرسالة ما فيها حتى رابط.',
        from: 'العنوان',
        emptyTitle: 'حلّ رسالة فـ \u2066Gmail\u2069',
        emptyText: 'ومن بعد ضغط مرة أخرى على أيقونة الإضافة باش تشوف نتيجة التحليل.',
        howLabel: 'كيفاش تتأكد: ',
        fa: {
          title: 'يمكن يكون هاد التنبيه خاطئ',
          'weak-only':
            'لقينا غير علامات ضعيفة (وقت قصير، وعد، رابط لموقع آخر). حتى بزاف ديال الرسائل الحقيقية كيكونو فيهم بحال هاد العلامات.',
          'known-sender':
            'المرسل شخص أو خدمة كتعرفها، وما لقيناش حتى علامة قوية.',
          verify: 'قبل ما تقرر، تأكد من هاد الأمور:',
          hacked: 'حتى الحساب اللي كتعرفو يقدر يكون مخترق. إلا شكّيتي، تأكد مع صاحبو بالهاتف.',
          mine: 'نتا اللي ضفتي هاد المرسل لجهات الاتصال المعروفة عندك.'
        },
        mark: {
          ask: 'تأكدتي وطلع أن الرسالة صحيحة؟',
          what: (addContact) =>
            (addContact ? 'إلا علّمتي الرسالة على أنها تنبيه خاطئ، غادي نضيفو المرسل لجهات الاتصال المعروفة عندك. ' : '') + 'إلا علّمتي رسالة ثانية من نفس المرسل على أنها تنبيه خاطئ، العلامات الضعيفة اللي كتعاود (مهلة قصيرة، وعد، رابط لموقع آخر) ما غاديش تبقى كتتحسب عندو. أما العلامات القوية فغادي تبقى كتتحسب ديما.',
          button: 'هاد التنبيه خاطئ',
          done: 'سجلتي أن هاد التنبيه خاطئ.',
          contactAdded: (a) =>
            'زدنا ' + a + ' لجهات الاتصال المعروفة عندك. إلا راسلك عنوان كيشبه ليه بزاف، \u2066Haris Checker\u2069 غادي ينبهك.',
          oneMore: (s) =>
            'إلا علّمتي رسالة أخرى من ' + s + ' على أنها تنبيه خاطئ، العلامات الضعيفة اللي كتعاود ما غاديش تبقى كتتحسب عند هاد المرسل.',
          quietNow: (s, list) =>
            'هاد العلامات الضعيفة ما بقاتش كتتحسب عند ' + s + ': ' + list + '.',
          strongStay:
            'هاد الرسالة فيها علامات قوية، وغادي تبقى كتتحسب حتى مع هاد المرسل.',
          local: 'هاد المعلومات كاملة كتتحفظ غير فهاد المتصفح.',
          undo: 'تراجع'
        },
        cal: {
          note: (s, list) =>
            'قلتي لينا باللي هاد العلامات عادية عند ' + s + ': ' + list + '. دابا ما بقيناش كنحسبوها فمستوى الخطورة.',
          reset: 'عاود حسب هاد العلامات',
          tag: 'ما بقاتش كتتحسب عند هاد المرسل (حسب اختيارك)'
        },
        demo: 'تجربة: جرّب على رسائل الدراسة',
        auto: 'تلقائي'
      },
      why: 'علاش؟',
      hide: 'إخفاء',
      advice: 'شنو ندير؟',
      steps: [
        'ما تضغطش على الرابط وما تجاوبش دابا.',
        'تأكد باستعمال رقم هاتف أو موقع كتعرفو من قبل.',
        'إلا شكّيتي فيها، بلّغ عليها فـ \u2066Gmail\u2069: حلّ قائمة الرسالة (ثلاث نقط) واختار «الإبلاغ عن التصيّد الاحتيالي».'
      ],
      // O3: one concrete way to check each cue yourself (cue id -> text).
      how: {
        'link-mismatch':
          'دوز الفأرة فوق الرابط بلا ما تضغط عليه: العنوان الحقيقي غادي يبان لتحت فالشاشة. قارن بينو وبين النص اللي باين فالرابط.',
        'deceptive-subdomain':
          'قرا العنوان حتى لأول علامة «/»: الموقع الحقيقي هو الاسم اللي كيجي مباشرة قبل النهاية بحال \u2066.com\u2069 أو \u2066.ma\u2069 أو \u2066.net\u2069.',
        'lookalike-sender':
          'قارن العنوان حرف بحرف مع رسالة قديمة من نفس الخدمة. رد بالك من \u20661\u2069 و \u2066l\u2069، ومن \u20660\u2069 و \u2066o\u2069، ومن الكلمات الزايدة.',
        'lookalike-link':
          'ما تضغطش على الرابط. كتب بنفسك عنوان الموقع اللي كتعرف فالمتصفح.',
        'contact-near-miss':
          'قلب على رسالة قديمة من هاد الشخص وقارن بين العنوانين. إلا شكّيتي، عيط ليه.',
        'credential-request':
          'دخل للموقع بنفسك، من المفضلة أو بكتابة العنوان، وشوف واش كاينة شي رسالة كتسناك تما.',
        'otp-request':
          'عاود قرا الرسالة القصيرة \u2066SMS\u2069: غادي تلقى فيها علاش تصيفط ليك الرمز. إلا ما طلبتيهش، ما تعطيه لحتى واحد.',
        'card-request':
          'تأكد من الحساب ديالك، أو عيط للخدمة برقم كتعرفو، باش تعرف واش كاين شي أداء فعلا خاصك تخلصو.',
        'id-document-request':
          'تاصل بالإدارة بالرقم الرسمي ديالها أو سير للشباك ديالها باش تعرف واش فعلا محتاجين هاد الوثيقة.',
        'bypass-verification':
          'دير بالضبط الحاجة اللي الرسالة كاتمنعك منها: عيط للشخص أو للخدمة برقم كتعرفو.',
        'transfer-code':
          'عيط للشخص برقم الهاتف اللي ديما كتستعمل معاه قبل ما تعطيه رمز التحويل.',
        threat:
          'تأكد من التهديد فالموقع الرسمي أو مع الخدمة مباشرة، وما تستعملش الروابط اللي فالرسالة.',
        'time-pressure':
          'خد وقتك باش تتأكد. الخدمة الحقيقية ما عندها حتى مشكل إلا تأكدتي قبل ما تتصرف.',
        'suspicious-tld':
          'قلب بنفسك على الموقع الرسمي ديال الخدمة وقارن نهاية العنوان.',
        'gmail-spam':
          'إلا كنت كتسنى هاد الرسالة، تأكد مع المرسل بطريقة أخرى قبل ما تحلّها.',
        'ip-link':
          'ما تضغطش عليه. دخل من الموقع الرسمي اللي كتعرف.',
        'punycode-link':
          'كتب عنوان الموقع بنفسك عوض ما تضغط على الرابط.',
        'at-in-link':
          'شوف شنو كاين من بعد علامة @ فالعنوان: هداك هو الموقع الحقيقي. واش هو الموقع اللي كنت كتسنى؟',
        'shortened-link':
          'طلب من المرسل يعطيك الرابط كامل، أو دخل للموقع الرسمي مباشرة.',
        'link-sender-mismatch':
          'شوف واش الموقع ديال الرابط تابع لشركة معروفة كتخدم مع المرسل (مثلا فالأداء أو إرسال الرسائل). إلا ما كانش، دخل للموقع الرسمي ديالو مباشرة.',
        lure:
          'واش فعلا شاركتي فشي مسابقة أو نشاط؟ تأكد من الموقع الرسمي ديال الجهة.',
        'risky-attachment':
          'ما تحلّش الملف. تاصل بالمرسل بالهاتف وسولو واش هو اللي صيفطو فعلا.',
        'brand-on-free-mail':
          'قارن العنوان مع العنوان الرسمي ديال الخدمة اللي كاين فالموقع ديالها.'
      },
      cues: {
        'link-mismatch': [
          'الرابط كيخبي عنوان آخر',
          'النص اللي باين فالرابط كيبين موقع، ولكن الرابط كيوصلك لموقع آخر.'
        ],
        'deceptive-subdomain': [
          'عنوان الرابط فيه خدعة',
          'الاسم المعروف مكتوب فبداية العنوان، ولكن الموقع الحقيقي هو اللي كاين فالآخر.'
        ],
        'lookalike-sender': [
          'عنوان المرسل كيشبه عنوان خدمة معروفة',
          'الاسم اللي باين مألوف، ولكن العنوان ماشي هو العنوان الحقيقي ديال الخدمة.'
        ],
        'lookalike-link': [
          'الرابط كيشبه موقع معروف',
          'العنوان كيشبه الموقع اللي كتعرف، ولكن فيه كلمات زايدة.'
        ],
        'contact-near-miss': [
          'عنوان كيشبه بزاف عنوان شي واحد كتعرفو',
          'كاينين شي حروف مختلفين على العنوان المعتاد.'
        ],
        'credential-request': [
          'كيطلبو منك كلمة السر',
          'الخدمة الحقيقية ما كتطلبش منك كلمة السر عبر البريد الإلكتروني.'
        ],
        'otp-request': [
          'كيطلبو منك رمز وصلك فـ \u2066SMS\u2069',
          'هاد الرمز كيتستعمل لتأكيد الأداء أو تسجيل الدخول. ما تعطيه حتى لشي واحد.'
        ],
        'card-request': [
          'كيطلبو منك تخلّص بالبطاقة أو تعطيهم رقمها',
          'حتى مبلغ صغير يقدر يكون غير حيلة باش ياخدو معلومات البطاقة ديالك.'
        ],
        'id-document-request': [
          'كيطلبو منك تصيفط صورة البطاقة الوطنية',
          'الإدارة ما كتطلبش منك هاد الوثيقة غير برسالة إلكترونية عادية.'
        ],
        'bypass-verification': [
          'الرسالة كاتمنعك من التأكد',
          'الرسالة كاتقول ليك ما تعيطش، وما تهضرش مع شي حد، أو ما تستعملش الطريقة اللي متعود عليها باش تتأكد.'
        ],
        'transfer-code': [
          'كيطلبو منك رمز تحويل الفلوس',
          'أي واحد عندو هاد الرمز يقدر يسحب الفلوس.'
        ],
        threat: [
          'كيهددوك إلا ما درتيش اللي طلبو منك',
          'التهديد الهدف منو يخليك تتصرف بلا ما تفكر.'
        ],
        'time-pressure': ['مهلة قصيرة بزاف', 'الاستعجال الهدف منو يمنعك من أنك تتأكد.'],
        'suspicious-tld': [
          'عنوان الموقع غير معتاد',
          'هاد النهاية ديال العنوان (\u2066.shop\u2069 أو \u2066.site\u2069 أو \u2066.online\u2069...) ما كتستعملهاش بزاف الخدمات الرسمية.'
        ],
        'gmail-spam': [
          '\u2066Gmail\u2069 صنّف هاد الرسالة كرسالة مزعجة',
          '\u2066Gmail\u2069 حط هاد الرسالة فـ \u2066Spam\u2069. ما تخرجهاش من تما إلا ما كانش عندك سبب واضح.'
        ],
        'ip-link': [
          'الرابط كيوصلك لعنوان فيه غير الأرقام',
          'الخدمة الحقيقية كتستعمل اسم موقع، ماشي سلسلة ديال الأرقام.'
        ],
        'punycode-link': [
          'الرابط فيه حروف متخفية',
          'العنوان فيه حروف خاصة كتشبه للحروف العادية.'
        ],
        'at-in-link': [
          'عنوان الرابط فيه خدعة',
          'كلشي اللي كاين قبل علامة @ ما كيتحسبش: الموقع الحقيقي هو اللي كاين من بعدها.'
        ],
        'shortened-link': ['رابط قصير', 'الرابط القصير كيخبي الموقع الحقيقي اللي غادي يوصلك ليه.'],
        'link-sender-mismatch': [
          'الرابط ما كيوصلكش لموقع المرسل',
          'المرسل كيراسلك من موقع، ولكن كيوجهك لموقع آخر.'
        ],
        lure: [
          'وعد زوين بزاف باش يكون صحيح',
          'ربح أو هدية أو مكافأة بلا سبب واضح: هادي حيلة معروفة باش يجذبوك.'
        ],
        'risky-attachment': [
          'ملف مرفق ممكن يكون خطير',
          'هاد النوع ديال الملفات يقدر يثبت برنامج أو يحل صفحة مزورة لتسجيل الدخول.'
        ],
        'brand-on-free-mail': [
          '«خدمة» كاتراسلك من عنوان مجاني',
          'البنك أو الشركة ما كيراسلوكش عادة من \u2066Gmail.com\u2069 أو شي عنوان مجاني بحالو.'
        ]
      }
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = T;
  else root.BR_I18N = T;
})(typeof globalThis !== 'undefined' ? globalThis : this);
