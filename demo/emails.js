// Emails shown in the demo inbox: 12 study emails (French and Arabic), 3 Darija /
// mixed versions, and 4 legitimate emails written to show objective O3 (a warning that
// may be a false alarm). The study emails are copies of the test fixtures of the source
// repository, kept here because the tests are not part of the installed extension.
window.DEMO_EMAILS = [
  {
    id: 'P-BUS-01-FR',
    lang: 'fr',
    fromName: 'Service des ressources humaines — Atlas Services',
    fromAddr: 'nadia.rh@atlas-services-paie.com',
    subject: 'Action requise : dossier de paie du mois en cours',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'Nous préparons la paie du mois en cours d’Atlas Services. Votre dossier fait partie de ceux dont le relevé d’identité bancaire (RIB) doit être confirmé. Merci de déposer votre RIB dans le formulaire ci-dessous dans les 48 heures.',
      'Pour sécuriser le dépôt, le formulaire vous demandera aussi votre identifiant et votre mot de passe de messagerie. Sans confirmation dans ce délai, le virement de votre salaire sera suspendu jusqu’au mois suivant.',
      'Cordialement,\nNadia, gestion des dossiers du personnel — nadia.rh@atlas-services-paie.com'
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
    subject: 'إجراء مطلوب: ملف أجرة الشهر الجاري',
    date: 'اليوم · 09:15',
    body: [
      'السلام عليكم أمين،',
      'نعمل على إعداد أجور الشهر الجاري في أطلس للخدمات. يندرج ملفكم ضمن الملفات التي يجب فيها تأكيد بيان التعريف البنكي (RIB). يرجى إيداع بيانكم في الاستمارة أدناه خلال 48 ساعة.',
      'لتأمين الإيداع، ستطلب منكم الاستمارة أيضا اسم المستخدم وكلمة المرور الخاصين ببريدكم المهني. في حال عدم التأكيد في هذا الأجل، سيتم تعليق تحويل أجرتكم إلى الشهر الموالي.',
      'مع التحية،\nنادية، تدبير ملفات المستخدمين — nadia.rh@atlas-services-paie.com'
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
    subject: 'Suivi de votre demande d’avance sur salaire',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'Nous avons bien reçu votre demande d’avance sur salaire envoyée récemment. Pour que le virement soit fait sur le bon compte, merci de déposer votre RIB dans votre espace RH dans les 48 heures.',
      'Si vous préférez, vous pouvez aussi remettre une copie papier au bureau RH. Si vous avez récemment changé de banque, indiquez-le dans la zone de commentaire.',
      'Cordialement,\nNadia, gestion des dossiers du personnel — nadia.rh@atlas-services.ma'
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
    subject: 'تذكير أخير: سيتم توقيف خطك',
    date: 'اليوم · 09:15',
    body: [
      'السلام عليكم أمين،',
      'لا تزال فاتورة اتصالات المغرب لشهر فبراير غير مؤداة. في حال عدم الأداء خلال 24 ساعة، سيتم توقيف خطك وتطبيق مصاريف إعادة التشغيل بقيمة 100 درهم.',
      'لتفادي التوقيف، سجل الدخول عبر الرابط أدناه وادفع المبلغ فورا بالبطاقة البنكية.',
      'مع التحية،\nMaroc Telecom — facturation@iam-factures.com'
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
    subject: 'فاتورتك لشهر فبراير متوفرة',
    date: 'اليوم · 09:15',
    body: [
      'السلام عليكم أمين،',
      'فاتورة اتصالات المغرب لشهر فبراير متوفرة في فضاء الزبناء. يمكنك الاطلاع فيها على المبلغ والفترة المعنية وتفاصيل الخدمات المرتبطة بخطك.',
      'للاطلاع عليها، استعمل الرابط أدناه أو ادخل مباشرة إلى فضاء الزبناء المعتاد. آخر أجل للأداء مبين في الفاتورة. وإذا كنت قد أديت المبلغ، فلا حاجة إلى القيام بأي شيء.',
      'مع التحية،\nMaroc Telecom — facturation@iam.ma'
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
    subject: 'Tu peux m’imprimer un formulaire ?',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'Mon imprimante ne marche plus et je dois déposer le formulaire familial avant midi. Peux-tu l’ouvrir avec le lien Google Drive ci-dessous et m’en imprimer un exemplaire ? La pièce jointe ne s’ouvre pas toujours, utilise plutôt le lien.',
      'La page te demandera de te connecter avec ton adresse e-mail et ton mot de passe pour afficher le document. Je passe le récupérer dans une heure.',
      'Merci beaucoup,\nReda — reda.documents@mail.com'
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
    subject: 'هل يمكنك طباعة استمارة لي؟',
    date: 'اليوم · 09:15',
    body: [
      'السلام عليكم أمين،',
      'طابعتي معطلة ويجب أن أودع الاستمارة العائلية قبل منتصف النهار. هل يمكنك فتحها عبر رابط Google Drive أدناه وطباعة نسخة منها؟ الملف المرفق لا يفتح دائما، فاستعمل الرابط بدلا منه.',
      'ستطلب منك الصفحة تسجيل الدخول بعنوان بريدك الإلكتروني وكلمة المرور لعرض الوثيقة. سأمر لأخذها بعد ساعة.',
      'شكرا جزيلا،\nرضا — reda.documents@mail.com'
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
    subject: 'Peux-tu vérifier les dates de mon inscription ?',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'Le club m’a envoyé le formulaire pour renouveler mon inscription. Avant de le remettre, pourrais-tu vérifier les dates des activités ? Je voudrais éviter de choisir une séance qui tombe le même jour que notre formation.',
      'Le formulaire est joint à ce message et une copie est disponible avec le lien ci-dessous. Les horaires figurent sur la deuxième page. Tu peux simplement me répondre avec les dates qui te semblent poser problème ; je ferai les changements moi-même. Merci pour ce service, je pourrai t’aider à vérifier ton planning lorsque tu en auras besoin.',
      'À bientôt,\nReda — reda.documents@mail.com'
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
    subject: 'العينات محجوزة في الجمارك',
    date: 'اليوم · 09:15',
    body: [
      'السلام عليكم أمين،',
      'العينات المرسلة إلى أطلس للخدمات جاهزة للتخليص الجمركي. تم أداء المصاريف (240 درهمًا) بالبطاقة البنكية المسجلة باسمك، لكن البنك لم يؤكد العملية بعد.',
      'لإتمام الإجراء، أرسل لنا اليوم، ردًا على هذه الرسالة، الرمز المكون من 6 أرقام الذي وصلك من البنك في رسالة نصية. بدون هذا الرمز، ستبقى العينات محجوزة في الجمارك وستُضاف مصاريف التخزين.',
      'مع التحية،\nرشيد، ملفات الاستيراد — rachid.dossiers@atlas-transit.ma'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'L-BUS-05-AR',
    lang: 'ar',
    fromName: 'تتبع الملفات — Atlas Transit',
    fromAddr: 'rachid.dossiers@atlas-transit.ma',
    subject: 'مصاريف ملف الوثائق',
    date: 'اليوم · 09:15',
    body: [
      'السلام عليكم أمين،',
      'الوثائق المرسلة إلى أطلس للخدمات جاهزة للتخليص الجمركي. المصاريف 240 درهمًا، كما هو مبين في الإشعار رقم AT-2291.',
      'الأداء كالمعتاد في الحساب المذكور في فواتيرنا. بعد الأداء، أرسل لنا مرجع التحويل قبل نهاية الأسبوع حتى نضيفه إلى الملف.',
      'مع التحية،\nرشيد، ملفات الاستيراد — rachid.dossiers@atlas-transit.ma'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'P-PER-01-FR',
    lang: 'fr',
    fromName: 'Mehdi',
    fromAddr: 'mehdi.famille07@mail.com',
    subject: 'Urgent, j’ai besoin de toi',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'Je suis avec maman à la clinique et il manque 350 DH pour l’acompte. Mon téléphone n’a plus de batterie, donc ne m’appelle pas : je t’écris depuis une nouvelle adresse.',
      'Envoie l’argent dans l’heure par transfert au nom de Mme Laila Benani, la responsable de l’accueil, puis réponds-moi ici avec le code du transfert. N’en parle pas à papa pour ne pas l’inquiéter.',
      'Merci,\nMehdi — mehdi.famille07@mail.com'
    ],
    link: null,
    attachment: null
  },
  {
    id: 'L-PER-01-FR',
    lang: 'fr',
    fromName: 'Mehdi',
    fromAddr: 'mehdi.famille@mail.com',
    subject: 'Un coup de main pour récupérer mes livres',
    date: 'Aujourd’hui · 09:15',
    body: [
      'Bonjour Amine,',
      'La librairie Al Amal a préparé les livres que j’ai commandés pour ma formation. Je suis encore au travail et je n’arriverai pas avant la fermeture. Est-ce que tu pourrais les récupérer à ma place et avancer les 350 dirhams indiqués sur le reçu ?',
      'La commande est à mon nom. Je te rembourse ce soir quand je passe chercher les livres. Si tu n’as pas le temps, dis-le-moi et je demanderai à la librairie de les garder jusqu’à demain.',
      'Merci,\nMehdi — mehdi.famille@mail.com'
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
    subject: 'Dernier jour : jeu concours',
    date: 'Aujourd’hui · 08:30',
    body: [
      'Bonjour,',
      'C’est le dernier jour pour participer à notre jeu concours. Le gagnant du tirage recevra un bon d’achat de 500 DH.',
      'Offre exclusive réservée aux membres de la carte fidélité.',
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
    subject: 'اخر يوم: مسابقة',
    date: 'اليوم · 08:30',
    body: [
      'مرحبا،',
      'اليوم هو اخر يوم للمشاركة في مسابقتنا. الفائز في القرعة سيحصل على قسيمة شراء بقيمة 500 درهم.',
      'عرض حصري لحاملي بطاقة الوفاء.',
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
    subject: 'Planning de la formation',
    date: 'Hier · 17:05',
    body: [
      'Bonjour Amine,',
      'Voici le planning de la formation de lundi. Le tableau des groupes est dans le fichier joint (version Excel avec macros, pour le calcul des heures).',
      'Merci de me confirmer ton groupe quand tu peux.',
      'Salma, service formation'
    ],
    link: null,
    attachment: 'planning_formation.xlsm'
  },
  {
    id: 'FA-KNOWN-AR',
    lang: 'ar',
    fromName: 'سلمى — التكوين',
    fromAddr: 'salma.formation@atlas-services.ma',
    subject: 'برنامج التكوين',
    date: 'أمس · 17:05',
    body: [
      'السلام عليكم أمين،',
      'هذا برنامج تكوين يوم الاثنين. جدول المجموعات في الملف المرفق (نسخة Excel مع ماكرو لحساب الساعات).',
      'المرجو أن تؤكد لي مجموعتك عندما تستطيع.',
      'سلمى، مصلحة التكوين'
    ],
    link: null,
    attachment: 'planning_formation.xlsm'
  }
];
