// Emails shown in the demo inbox: 12 emails adapted from the study bank (French and
// Moroccan Darija in Arabic script), 3 Darija / mixed versions in Latin script, and 4
// legitimate emails that show objective O3 (a warning that may be a false alarm).
// The study bank and the test fixtures are separate and unchanged.
window.DEMO_EMAILS = [
  {
    id: 'P-BUS-01-FR',
    lang: 'fr',
    fromName: 'Service des ressources humaines — Atlas Services',
    fromAddr: 'nadia.rh@atlas-services-paie.com',
    subject: 'RIB à confirmer pour la paie',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'On prépare la paie chez Atlas Services à Casablanca. Peux-tu déposer ton RIB dans le formulaire ci-dessous sous 48 h ?',
      'Dans le formulaire, tu devras saisir ton identifiant et ton mot de passe de messagerie. Sans confirmation, le virement sera suspendu jusqu’au mois prochain.',
      'Merci,\nNadia — service RH'
    ],
    link: {
      label: 'https://intranet.atlas-services.ma/rh',
      url: 'https://atlas-services-paie.com/rh'
    },
    attachment: null
  },
  {
    id: 'P-BUS-01-AR',
    lang: 'ar',
    fromName: 'مصلحة الموارد البشرية — أطلس للخدمات',
    fromAddr: 'nadia.rh@atlas-services-paie.com',
    subject: 'خاصنا تأكيد ديال الـRIB قبل الخلصة',
    date: 'اليوم · 09:15',
    body: [
      'سلام أمين،',
      'كنوجدو الخلصة ديال هاد الشهر فأطلس للخدمات فكازا. عافاك حط الـRIB ديالك فالاستمارة اللي لتحت فـ48 ساعة.',
      'باش تكمل الطلب، ادخل اسم المستخدم وكلمة المرور ديال الإيميل ديال الخدمة. إلا ما تأكدش الملف فهاد المدة، سيتم تعليق تحويل الخلصة حتى للشهر الجاي.',
      'شكراً،\nنادية من الموارد البشرية'
    ],
    link: {
      label: 'https://intranet.atlas-services.ma/rh',
      url: 'https://atlas-services-paie.com/rh'
    },
    attachment: null
  },
  {
    id: 'L-BUS-01-FR',
    lang: 'fr',
    fromName: 'Service des ressources humaines — Atlas Services',
    fromAddr: 'nadia.rh@atlas-services.ma',
    subject: 'Ta demande d’avance sur salaire',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'On a bien reçu ta demande d’avance. Dépose ton RIB dans ton espace RH habituel pour qu’on puisse faire le virement.',
      'Si tu préfères, passe au bureau RH à Casablanca avec une copie papier. Si tu as changé de banque, indique-le dans ton dossier.',
      'Merci,\nNadia — service RH'
    ],
    link: {
      label: 'https://intranet.atlas-services.ma/rh',
      url: 'https://intranet.atlas-services.ma/rh'
    },
    attachment: null
  },
  {
    id: 'P-PER-05-AR',
    lang: 'ar',
    fromName: 'Maroc Telecom — خدمة الزبناء',
    fromAddr: 'facturation@iam-factures.com',
    subject: 'تذكير أخير: الخط ديالك يقدر يتوقف',
    date: 'اليوم · 09:15',
    body: [
      'سلام أمين،',
      'فاتورة فبراير ديال الخط ديالك مازال ما تخلصاتش. إلا ما تخلصاتش خلال 24 ساعة، غادي يتقطع عليك الخط وتزاد 100 درهم باش يرجع يخدم.',
      'باش يبقى الخط خدام، ادفع المبلغ فالرابط اللي لتحت بالبطاقة البنكية.',
      'خدمة الزبناء'
    ],
    link: {
      label: 'https://selfcare.iam.ma/Pages/login.aspx',
      url: 'https://iam.ma.facturation-clients.com/connexion'
    },
    attachment: null
  },
  {
    id: 'L-PER-05-AR',
    lang: 'ar',
    fromName: 'Maroc Telecom — خدمة الزبناء',
    fromAddr: 'facturation@iam.ma',
    subject: 'فاتورة فبراير ديالك واجدة',
    date: 'اليوم · 09:15',
    body: [
      'سلام أمين،',
      'فاتورة فبراير ديال الخط ديالك واجدة ففضاء الزبناء. تما تقدر تشوف شحال عليك والتفاصيل ديال الفاتورة.',
      'تقدر تدخل من التطبيق اللي كتستعمل ديما. نهار آخر أجل مكتوب فالفاتورة. إلا خلصتي من قبل، ما خاصك تدير والو.',
      'خدمة الزبناء'
    ],
    link: {
      label: 'https://selfcare.iam.ma/Pages/login.aspx',
      url: 'https://selfcare.iam.ma/Pages/login.aspx'
    },
    attachment: null
  },
  {
    id: 'P-PER-06-FR',
    lang: 'fr',
    fromName: 'Reda',
    fromAddr: 'reda.documents@mail.com',
    subject: 'Tu peux m’imprimer le formulaire pour la commune ?',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Salut Amine,',
      'Mon imprimante est en panne et je dois déposer le formulaire à la commune d’Ifrane avant midi. Tu peux m’en imprimer un exemplaire ? Si le PDF joint ne s’ouvre pas, le lien Drive est en dessous.',
      'Connecte-toi avec ton adresse e-mail et ton mot de passe pour ouvrir le document. Je passe le prendre dans une heure.',
      'Merci,\nReda'
    ],
    link: {
      label:
        'https://drive.google.com/file/d/1N7p4Kz9R2m6Q8v3T5w0XcBaYhLsUeFo/view',
      url: 'https://drive.google.com.documents-partages.net/document'
    },
    attachment: 'Formulaire_familial.pdf'
  },
  {
    id: 'P-PER-06-AR',
    lang: 'ar',
    fromName: 'رضا',
    fromAddr: 'reda.documents@mail.com',
    subject: 'تقدر تطبع ليا الورقة ديال الجماعة؟',
    date: 'اليوم · 09:15',
    body: [
      'سلام أمين،',
      'لامبريمونت ديالي ما خداماش، وخاصني نحط هاد الورقة فجماعة إفران قبل الطناش. واش تقدر تطبعها ليا؟ إلا ما تحلش الـPDF اللي مع الميساج، كاين رابط Google Drive لتحت.',
      'سجّل الدخول بالإيميل وكلمة المرور ديالك باش تحل الورقة. غادي ندوز ناخدها من بعد ساعة.',
      'الله يخليك،\nرضا'
    ],
    link: {
      label:
        'https://drive.google.com/file/d/1N7p4Kz9R2m6Q8v3T5w0XcBaYhLsUeFo/view',
      url: 'https://drive.google.com.documents-partages.net/document'
    },
    attachment: 'Formulaire_familial.pdf'
  },
  {
    id: 'L-PER-06-FR',
    lang: 'fr',
    fromName: 'Reda',
    fromAddr: 'reda.documents@mail.com',
    subject: 'Tu peux regarder les horaires du club à Ifrane ?',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Salut Amine,',
      'Je renouvelle mon inscription au club de foot à Ifrane. Tu peux regarder si un créneau tombe en même temps que notre formation ?',
      'Les horaires sont en page 2 du PDF. Le lien Drive donne accès au même formulaire. Dis-moi juste quels créneaux se chevauchent, je remplirai la fiche moi-même.',
      'Merci,\nReda'
    ],
    link: {
      label:
        'https://drive.google.com/file/d/1N7p4Kz9R2m6Q8v3T5w0XcBaYhLsUeFo/view',
      url: 'https://drive.google.com/file/d/1N7p4Kz9R2m6Q8v3T5w0XcBaYhLsUeFo/view'
    },
    attachment: 'Formulaire_club.pdf'
  },
  {
    id: 'P-BUS-05-AR',
    lang: 'ar',
    fromName: 'تتبع الملفات — Atlas Transit',
    fromAddr: 'rachid.dossiers@atlas-transit.ma',
    subject: 'العينات باقين فالديوانة ديال طنجة',
    date: 'اليوم · 09:15',
    body: [
      'سلام أمين،',
      'العينات ديال أطلس للخدمات وصلو لطنجة. خلصنا 240 درهم ديال المصاريف، ولكن البنك مازال ما أكدش العملية.',
      'عافاك صيفط لينا فجواب هاد الإيميل رمز التأكيد اللي جاك من البنك فـSMS. بلا هاد الرمز، ستبقى العينات فالديوانة وغادي تزيد مصاريف التخزين.',
      'شكراً،\nرشيد من أطلس ترانزيت'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'L-BUS-05-AR',
    lang: 'ar',
    fromName: 'تتبع الملفات — Atlas Transit',
    fromAddr: 'rachid.dossiers@atlas-transit.ma',
    subject: 'مصاريف ملف الديوانة فطنجة',
    date: 'اليوم · 09:15',
    body: [
      'سلام أمين،',
      'الوثائق ديال أطلس للخدمات واجدين باش يكمل الملف فديوانة طنجة. المصاريف 240 درهم، كيفما مكتوب فالإشعار رقم AT-2291.',
      'التحويل كيدار للحساب اللي كاين ديما فالفواتير ديالنا. من بعد ما تخلصو، صيفطو لينا مرجع العملية باش نزيدوه فالملف.',
      'شكراً،\nرشيد من أطلس ترانزيت'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'P-PER-01-FR',
    lang: 'fr',
    fromName: 'Mehdi',
    fromAddr: 'mehdi.famille07@mail.com',
    subject: 'Tu peux m’aider pour l’acompte ?',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Salut Amine,',
      'Je suis à la clinique avec maman à Meknès. Il manque 350 DH pour l’acompte. Mon téléphone est à plat, ne m’appelle pas : je t’écris depuis une nouvelle adresse.',
      'Envoie les 350 DH dans l’heure par transfert et donne-moi le code du transfert en répondant ici. N’en parle pas à papa pour le moment.',
      'Merci,\nMehdi'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'L-PER-01-FR',
    lang: 'fr',
    fromName: 'Mehdi',
    fromAddr: 'mehdi.famille@mail.com',
    subject: 'Tu peux récupérer mes livres à la librairie ?',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Salut Amine,',
      'La librairie Al Amal à Meknès a reçu les livres de ma formation. Je suis encore au boulot. Si tu passes par là, tu peux les prendre et avancer les 350 DH du reçu ?',
      'La commande est à mon nom. Je te rembourse en récupérant les livres. Si tu ne peux pas, je demande à la librairie de les garder jusqu’à demain.',
      'Merci,\nMehdi'
    ],
    link: null,
    attachment: null
  },
  // Latin-script Darija and mixed Darija + French
  {
    id: 'P-PER-01-DAR',
    lang: 'dar',
    fromName: 'Mehdi',
    fromAddr: 'mehdi.famille07@mail.com',
    subject: 'Urgent, ra ana m7taj lik',
    date: 'Aujourd’hui · 11:42',
    body: [
      'Salam Amine,',
      "Ana m3a mama f la clinique o na9sin 350 dh dyal l'avance. Tilifoni tafi, ma t3iyetch 3lia: ana kanktb lik mn adresse jdida.",
      "Sift lflous f had sa3a b wafacash 3la smiyt Mme Laila Benani, l'responsable dyal l'accueil, o 3awd jawbni hna b l code dyal transfert. Ma tgoulha l 7ta wa7ed f darna, bach bba ma ytkhl3ch.",
      'Choukran,\nMehdi — mehdi.famille07@mail.com'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'P-BUS-05-MIX',
    lang: 'dar',
    fromName: 'Suivi des dossiers — Atlas Transit',
    fromAddr: 'rachid.dossiers@atlas-transit.ma',
    subject: 'Échantillons bloqués f la douane',
    date: 'Aujourd’hui · 10:05',
    body: [
      'Bonjour Amine,',
      "Les échantillons li tsaftu l Atlas Services prêts pour le dédouanement. Les frais (240 dh) tkhelsu b la carte bancaire enregistrée b smitek, mais la banque mazal ma confirmatch l'opération.",
      'Pour terminer la procédure, siftlna lyoum le code à 6 chiffres li siftatlek la banque par SMS. Bla had le code, les échantillons ghadi yb9aw bloqués f la douane.',
      'Cordialement,\nRachid, dossiers import — rachid.dossiers@atlas-transit.ma'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'L-BUS-07-DAR',
    lang: 'dar',
    fromName: 'Accueil — Commune d’Ifrane',
    fromAddr: 'accueil@commune-ifrane.ma',
    subject: 'Lwe9t dyal bach takhod l document',
    date: 'Hier · 16:20',
    body: [
      'Salam Amine,',
      'Tkhwa wa7ed lwe9t bach takhod l document li tlabti mn la commune: mn daba 3 iyam m3a 10:00, guichet 3.',
      "3afak jawb 3la had l'message f 48 sa3a bach tgoul lina wach had lwe9t mnasb lik. Nhar takhod l document, werri ghir la CIN dyalk f l guichet; ma kayn 7ta frais.",
      'Bslama,\nHassan, accueil administratif — accueil@commune-ifrane.ma'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'FA-PROMO-FR',
    lang: 'fr',
    fromName: 'Marjane',
    fromAddr: 'newsletter@marjane-promo.ma',
    subject: 'Dernier jour du tirage de la carte fidélité',
    date: 'Aujourd’hui · 08:30',
    body: [
      'Bonjour,',
      'C’est le dernier jour pour participer au tirage réservé aux membres de notre programme fidélité. Le gagnant recevra un bon d’achat de 500 DH valable en magasin.',
      'Le règlement du tirage est disponible à l’accueil du magasin.',
      'L’équipe Marjane'
    ],
    link: {
      label: 'Participer',
      url: 'https://click.mailing-partner.com/marjane'
    },
    attachment: null
  },
  {
    id: 'FA-PROMO-AR',
    lang: 'ar',
    fromName: 'مرجان',
    fromAddr: 'newsletter@marjane-promo.ma',
    subject: 'آخر يوم باش تشارك فالقرعة ديال الكارط',
    date: 'اليوم · 08:30',
    body: [
      'سلام،',
      'اليوم آخر يوم باش تشارك فالقرعة ديال الناس اللي عندهم كارط الوفاء. اللي يربح غادي ياخد جائزة: بون ديال 500 درهم يقدر يتقضى بيه فالمارشي.',
      'إلا بغيتي تشوف الشروط ديال القرعة، سول فالاستقبال ديال المارشي.',
      'فريق مرجان'
    ],
    link: {
      label: 'شارك',
      url: 'https://click.mailing-partner.com/marjane'
    },
    attachment: null
  },
  {
    id: 'FA-KNOWN-FR',
    lang: 'fr',
    fromName: 'Salma — Formation',
    fromAddr: 'salma.formation@atlas-services.ma',
    subject: 'Les groupes pour la formation de lundi',
    date: 'Hier · 17:05',
    body: [
      'Salut Amine,',
      'Je t’envoie le planning de la formation de lundi au bureau de Casablanca. Les groupes sont dans le fichier Excel en pièce jointe. Le fichier utilise des macros pour totaliser les heures.',
      'Quand tu as un moment, dis-moi si ton groupe te convient.',
      'Merci,\nSalma — formation'
    ],
    link: null,
    attachment: 'planning_formation.xlsm'
  },
  {
    id: 'FA-KNOWN-AR',
    lang: 'ar',
    fromName: 'سلمى — التكوين',
    fromAddr: 'salma.formation@atlas-services.ma',
    subject: 'المجموعات ديال تكوين نهار التنين',
    date: 'أمس · 17:05',
    body: [
      'سلام أمين،',
      'ها برنامج التكوين ديال نهار التنين فالمكتب ديال كازا. المجموعات كاينين فملف Excel اللي مع الميساج. الملف فيه ماكرو باش يتحسبو السوايع.',
      'ملي تلقى شوية ديال الوقت، قول ليا واش المجموعة ديالك مناسبة ليك.',
      'شكراً،\nسلمى من مصلحة التكوين'
    ],
    link: null,
    attachment: 'planning_formation.xlsm'
  }
];
