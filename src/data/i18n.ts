import { Language } from '../types';

export interface Translations {
  nav: {
    all: string;
    search: string;
    cart: string;
    admin: string;
    close: string;
    searchPlaceholder: string;
  };
  hero: {
    shopNow: string;
  };
  catalog: {
    collectionTitle: string;
    featuredBadge: string;
    viewDetails: string;
    soldOut: string;
    inStock: string;
    emptySection: string;
    sizes: string;
    sizeGuide: string;
    colors: string;
    quantity: string;
    detailsToggle: string;
    addToCart: string;
    addedToCart: string;
    orderNow: string;
    currency: string;
  };
  editorial: {
    storyEyebrow: string;
    storyTitle: string;
    storyBody: string;
    storyPoint1: string;
    storyPoint2: string;
    storyPoint3: string;
    reviewsEyebrow: string;
    reviewsTitle: string;
  };
  checkout: {
    title: string;
    subtitle: string;
    fullName: string;
    fullNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    wilaya: string;
    selectWilaya: string;
    commune: string;
    communePlaceholder: string;
    deliveryType: string;
    homeDelivery: string;
    deskDelivery: string;
    notes: string;
    notesPlaceholder: string;
    subtotal: string;
    deliveryFee: string;
    total: string;
    submitOrder: string;
    submitting: string;
    successTitle: string;
    successDesc: string;
    confirmWhatsapp: string;
    continueShopping: string;
    requiredError: string;
    invalidPhoneError: string;
  };
  cart: {
    title: string;
    empty: string;
    remove: string;
    proceedCheckout: string;
    backToBag: string;
  };
  trust: {
    deliveryTitle: string;
    deliveryDesc: string;
    codTitle: string;
    codDesc: string;
    supportTitle: string;
    supportDesc: string;
  };
  footer: {
    contactTitle: string;
    serviceHours: string;
    navigationTitle: string;
    infoTitle: string;
    codPolicy: string;
    exchangePolicy: string;
    adminAccess: string;
    rights: string;
  };
  admin: {
    loginTitle: string;
    loginSubtitle: string;
    email: string;
    password: string;
    signIn: string;
    demoHint: string;
    wrongPassword: string;
    tooManyAttempts: string;
    forgotPassword: string;
    resetTitle: string;
    resetSubtitle: string;
    recoveryKey: string;
    newRecoveryKey: string;
    newPassword: string;
    sendReset: string;
    backToLogin: string;
    resetSuccessLocal: string;
    resetSentFirebase: string;
    invalidRecovery: string;
    logout: string;
    viewStore: string;
    tabs: {
      orders: string;
      products: string;
      sections: string;
      settings: string;
    };
    orders: {
      noOrders: string;
      allStatuses: string;
      call: string;
      whatsapp: string;
      deleteConfirm: string;
      statuses: {
        new: string;
        confirmed: string;
        shipped: string;
        delivered: string;
        cancelled: string;
      };
    };
    products: {
      addProduct: string;
      editProduct: string;
      titleFr: string;
      titleAr: string;
      titleEn: string;
      descFr: string;
      descAr: string;
      descEn: string;
      section: string;
      price: string;
      oldPrice: string;
      sizes: string;
      colors: string;
      addColor: string;
      photos: string;
      uploadPhotos: string;
      inStockLabel: string;
      save: string;
      cancel: string;
      deleteConfirm: string;
    };
    sections: {
      addSection: string;
      nameFr: string;
      nameAr: string;
      nameEn: string;
      save: string;
      deleteConfirm: string;
    };
    settings: {
      brandInfo: string;
      whatsappLabel: string;
      instagramLabel: string;
      announcementLabel: string;
      heroTitleLabel: string;
      wilayaRatesTitle: string;
      bulkHomeLabel: string;
      bulkDeskLabel: string;
      applyAll: string;
      saveSettings: string;
      savedToast: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    nav: {
      all: 'Tout voir',
      search: 'Rechercher',
      cart: 'Panier',
      admin: 'Admin',
      close: 'Fermer',
      searchPlaceholder: 'Rechercher une abaya, couleur...',
    },
    hero: {
      shopNow: 'Découvrir la collection',
    },
    catalog: {
      collectionTitle: 'La Collection',
      featuredBadge: 'Pièce Signature',
      viewDetails: 'Voir & Commander',
      soldOut: 'Épuisé',
      inStock: 'Disponible',
      emptySection: 'Aucun article dans cette section pour le moment.',
      sizes: 'Taille',
      sizeGuide: '38 (S) · 40 (M) · 42 (L) · 44 (XL) · 46 (XXL)',
      colors: 'Couleur',
      quantity: 'Quantité',
      detailsToggle: 'Détails de la coupe & tissu',
      addToCart: 'Ajouter au panier',
      addedToCart: 'Ajouté au panier',
      orderNow: 'Commander maintenant',
      currency: 'DZD',
    },
    checkout: {
      title: 'Commande Rapide (Paiement à la livraison)',
      subtitle: 'Remplissez vos coordonnées — confirmation rapide par téléphone ou WhatsApp.',
      fullName: 'Nom complet',
      fullNamePlaceholder: 'Entrez votre nom et prénom',
      phone: 'Numéro de téléphone',
      phonePlaceholder: '05 / 06 / 07 XX XX XX XX',
      wilaya: 'Wilaya (69 wilayas)',
      selectWilaya: 'Choisir votre wilaya...',
      commune: 'Commune / Adresse',
      communePlaceholder: 'Ex: Hydra, Alger',
      deliveryType: 'Mode de livraison',
      homeDelivery: 'À domicile',
      deskDelivery: 'Stop-Desk (Bureau)',
      notes: 'Remarque (optionnel)',
      notesPlaceholder: 'Ex: Appeler avant livraison',
      subtotal: 'Sous-total',
      deliveryFee: 'Livraison',
      total: 'Total à payer',
      submitOrder: 'Confirmer la commande',
      submitting: 'Envoi en cours...',
      successTitle: 'Merci ! Commande enregistrée',
      successDesc: 'Votre commande a bien été reçue. Vous pouvez aussi l’envoyer directement sur WhatsApp pour accélérer la confirmation.',
      confirmWhatsapp: 'Envoyer sur WhatsApp',
      continueShopping: 'Continuer mes achats',
      requiredError: 'Veuillez remplir le nom, téléphone, wilaya et commune.',
      invalidPhoneError: 'Veuillez saisir un numéro algérien valide (10 chiffres).',
    },
    cart: {
      title: 'Votre Panier',
      empty: 'Votre panier est vide pour le moment.',
      remove: 'Retirer',
      proceedCheckout: 'Finaliser la commande',
      backToBag: 'Retour au panier',
    },
    trust: {
      deliveryTitle: 'Livraison 69 Wilayas',
      deliveryDesc: 'À domicile ou en bureau Stop-Desk partout en Algérie',
      codTitle: 'Paiement à la livraison',
      codDesc: 'Vérifiez votre commande et payez uniquement à la réception',
      supportTitle: 'Service client réactif',
      supportDesc: 'Assistance directe par téléphone et WhatsApp',
    },
    footer: {
      contactTitle: 'Contacter OZEN Store',
      serviceHours: 'Disponible 7j/7 par téléphone & WhatsApp',
      navigationTitle: 'Collections',
      infoTitle: 'Informations',
      codPolicy: 'Paiement à la livraison (COD)',
      exchangePolicy: 'Échange de taille sous 48h',
      adminAccess: 'Accès Équipe',
      rights: 'Tous droits réservés.',
    },
    editorial: {
      storyEyebrow: 'LA MAISON OZEN',
      storyTitle: 'Une coupe structurée, pensée pour la femme moderne.',
      storyBody:
        'Inspirée du trench classique et adaptée à la pudeur quotidienne, notre Abaya Trench allie lignes nettes, finitions contrastées et confort toute la journée.',
      storyPoint1: 'Finitions tailleur & revers contrastés',
      storyPoint2: 'Tailles étudiées du 38 au 46',
      storyPoint3: 'Expédition rapide vers les 69 wilayas',
      reviewsEyebrow: 'ELLES PORTENT OZEN',
      reviewsTitle: 'Avis de nos clientes',
    },
    admin: {
      loginTitle: 'Espace Administration',
      loginSubtitle: 'Gérez vos commandes, produits, sections et tarifs de livraison.',
      email: 'Adresse e-mail',
      password: 'Mot de passe',
      signIn: 'Se connecter',
      demoHint: 'Connectez-vous avec votre compte administrateur OZEN.',
      wrongPassword: 'E-mail ou mot de passe incorrect.',
      tooManyAttempts: 'Trop de tentatives. Réessayez dans 60 secondes.',
      forgotPassword: 'Mot de passe oublié ?',
      resetTitle: 'Réinitialiser le mot de passe',
      resetSubtitle: 'Entrez votre e-mail et votre clé secrète de récupération.',
      recoveryKey: 'Clé secrète de récupération',
      newRecoveryKey: 'Nouvelle clé de récupération (optionnel)',
      newPassword: 'Nouveau mot de passe',
      sendReset: 'Réinitialiser',
      backToLogin: 'Retour à la connexion',
      resetSuccessLocal: 'Mot de passe mis à jour ! Vous pouvez vous connecter.',
      resetSentFirebase: 'Un e-mail de réinitialisation a été envoyé.',
      invalidRecovery: 'E-mail ou clé secrète incorrecte.',
      logout: 'Déconnexion',
      viewStore: 'Voir la boutique',
      tabs: {
        orders: 'Commandes',
        products: 'Produits',
        sections: 'Sections',
        settings: 'Paramètres',
      },
      orders: {
        noOrders: 'Aucune commande pour le moment.',
        allStatuses: 'Toutes',
        call: 'Appeler',
        whatsapp: 'WhatsApp',
        deleteConfirm: 'Supprimer cette commande ?',
        statuses: {
          new: 'Nouvelle',
          confirmed: 'Confirmée',
          shipped: 'Expédiée',
          delivered: 'Livrée',
          cancelled: 'Annulée',
        },
      },
      products: {
        addProduct: 'Ajouter un produit',
        editProduct: 'Modifier le produit',
        titleFr: 'Nom (FR)',
        titleAr: 'Nom (AR)',
        titleEn: 'Nom (EN)',
        descFr: 'Description (FR)',
        descAr: 'Description (AR)',
        descEn: 'Description (EN)',
        section: 'Section',
        price: 'Prix (DZD)',
        oldPrice: 'Ancien prix (optionnel)',
        sizes: 'Tailles (séparées par virgule)',
        colors: 'Couleurs',
        addColor: '+ Couleur',
        photos: 'Photos du produit',
        uploadPhotos: 'Choisir depuis la galerie',
        inStockLabel: 'En stock (Disponible)',
        save: 'Enregistrer',
        cancel: 'Annuler',
        deleteConfirm: 'Supprimer ce produit ?',
      },
      sections: {
        addSection: 'Ajouter une section',
        nameFr: 'Nom FR',
        nameAr: 'Nom AR',
        nameEn: 'Nom EN',
        save: 'Créer la section',
        deleteConfirm: 'Supprimer cette section ?',
      },
      settings: {
        brandInfo: 'Identité & Contact',
        whatsappLabel: 'Numéro WhatsApp / Téléphone',
        instagramLabel: 'Lien Instagram',
        announcementLabel: 'Bandeau d’annonce (FR / AR / EN)',
        heroTitleLabel: 'Titre Hero (FR / AR / EN)',
        wilayaRatesTitle: 'Tarifs de livraison (69 Wilayas)',
        bulkHomeLabel: 'Définir Domicile pour toutes',
        bulkDeskLabel: 'Définir Stop-Desk pour toutes',
        applyAll: 'Appliquer à toutes',
        saveSettings: 'Enregistrer les paramètres',
        savedToast: 'Paramètres enregistrés !',
      },
    },
  },
  ar: {
    nav: {
      all: 'الكل',
      search: 'بحث',
      cart: 'السلة',
      admin: 'الإدارة',
      close: 'إغلاق',
      searchPlaceholder: 'ابحثي عن عباية أو لون...',
    },
    hero: {
      shopNow: 'اكتشفي المجموعة',
    },
    catalog: {
      collectionTitle: 'المجموعة',
      featuredBadge: 'القطعة المميزة',
      viewDetails: 'التفاصيل والطلب',
      soldOut: 'نفذت الكمية',
      inStock: 'متوفر',
      emptySection: 'لا توجد منتجات في هذا القسم حالياً.',
      sizes: 'المقاس',
      sizeGuide: '38 (S) · 40 (M) · 42 (L) · 44 (XL) · 46 (XXL)',
      colors: 'اللون',
      quantity: 'الكمية',
      detailsToggle: 'تفاصيل القصة والقماش',
      addToCart: 'أضيفي إلى السلة',
      addedToCart: 'تمت الإضافة',
      orderNow: 'اطلبي الآن',
      currency: 'دج',
    },
    checkout: {
      title: 'طلب سريع (الدفع عند الاستلام)',
      subtitle: 'املئي معلوماتك وسنتصل بك لتأكيد الطلب في أقرب وقت.',
      fullName: 'الاسم الكامل',
      fullNamePlaceholder: 'أدخلي الاسم واللقب',
      phone: 'رقم الهاتف',
      phonePlaceholder: '05 / 06 / 07 XX XX XX XX',
      wilaya: 'الولاية (69 ولاية)',
      selectWilaya: 'اختاري الولاية...',
      commune: 'البلدية / العنوان',
      communePlaceholder: 'مثال: حيدرة، الجزائر',
      deliveryType: 'طريقة التوصيل',
      homeDelivery: 'توصيل للمنزل',
      deskDelivery: 'توصيل للمكتب',
      notes: 'ملاحظة (اختياري)',
      notesPlaceholder: 'مثال: الاتصال قبل التوصيل',
      subtotal: 'سعر المنتج',
      deliveryFee: 'التوصيل',
      total: 'المبلغ الإجمالي',
      submitOrder: 'تأكيد الطلب',
      submitting: 'جاري الإرسال...',
      successTitle: 'شكراً لك! تم تسجيل طلبك',
      successDesc: 'تم استلام طلبك بنجاح. يمكنك أيضاً إرساله عبر واتساب لتسريع التأكيد.',
      confirmWhatsapp: 'إرسال عبر واتساب',
      continueShopping: 'مواصلة التسوق',
      requiredError: 'يرجى ملء الاسم، رقم الهاتف، الولاية والبلدية.',
      invalidPhoneError: 'يرجى إدخال رقم هاتف جزائري صحيح (10 أرقام).',
    },
    cart: {
      title: 'سلة المشتريات',
      empty: 'السلة فارغة حالياً.',
      remove: 'حذف',
      proceedCheckout: 'إتمام الطلب',
      backToBag: 'العودة للسلة',
    },
    trust: {
      deliveryTitle: 'توصيل لـ 69 ولاية',
      deliveryDesc: 'توصيل سريع للمنزل أو لمكتب التوصيل عبر كامل التراب الوطني',
      codTitle: 'الدفع عند الاستلام',
      codDesc: 'افحصي طلبيتك وادفعي فقط عند الاستلام',
      supportTitle: 'خدمة زبائن سريعة',
      supportDesc: 'تواصل مباشر عبر الهاتف والواتساب',
    },
    footer: {
      contactTitle: 'تواصلي مع OZEN Store',
      serviceHours: 'متاحون طوال الأسبوع عبر الهاتف والواتساب',
      navigationTitle: 'الأقسام',
      infoTitle: 'معلومات',
      codPolicy: 'الدفع عند الاستلام',
      exchangePolicy: 'تبديل المقاس خلال 48 ساعة',
      adminAccess: 'بوابة الإدارة',
      rights: 'جميع الحقوق محفوظة.',
    },
    editorial: {
      storyEyebrow: 'دار أوزين · OZEN',
      storyTitle: 'قصة أنيقة ومصممة للمرأة العصرية.',
      storyBody:
        'مستوحاة من المعطف الكلاسيكي ومصممة للاحتشام اليومي، تجمع عباية الترانش بين الخطوط المتقنة، التفاصيل المتباينة والراحة طوال اليوم.',
      storyPoint1: 'تفصيل متقن وياقة متباينة أنيقة',
      storyPoint2: 'مقاسات مدروسة من 38 إلى 46',
      storyPoint3: 'توصيل سريع إلى 69 ولاية',
      reviewsEyebrow: 'آراء عميلاتنا',
      reviewsTitle: 'تجارب مع OZEN',
    },
    admin: {
      loginTitle: 'لوحة تحكم المتجر',
      loginSubtitle: 'إدارة الطلبات، المنتجات، الأقسام وأسعار التوصيل.',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      signIn: 'تسجيل الدخول',
      demoHint: 'سجلي الدخول بحساب إدارة متجر OZEN.',
      wrongPassword: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
      tooManyAttempts: 'محاولات كثيرة خاطئة. يرجى الانتظار 60 ثانية.',
      forgotPassword: 'نسيت كلمة المرور؟',
      resetTitle: 'استعادة كلمة المرور',
      resetSubtitle: 'أدخلي بريدك الإلكتروني ومفتاح الاستعادة السري لتعيين كلمة مرور جديدة.',
      recoveryKey: 'مفتاح الاستعادة السري',
      newRecoveryKey: 'مفتاح استعادة جديد (اختياري)',
      newPassword: 'كلمة المرور الجديدة',
      sendReset: 'تغيير كلمة المرور',
      backToLogin: 'العودة لتسجيل الدخول',
      resetSuccessLocal: 'تم تحديث كلمة المرور بنجاح! يمكنك تسجيل الدخول الآن.',
      resetSentFirebase: 'تم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني.',
      invalidRecovery: 'البريد الإلكتروني أو مفتاح الاستعادة غير صحيح.',
      logout: 'تسجيل الخروج',
      viewStore: 'عرض المتجر',
      tabs: {
        orders: 'الطلبات',
        products: 'المنتجات',
        sections: 'الأقسام',
        settings: 'الإعدادات',
      },
      orders: {
        noOrders: 'لا توجد طلبات حالياً.',
        allStatuses: 'الكل',
        call: 'اتصال',
        whatsapp: 'واتساب',
        deleteConfirm: 'هل تريدين حذف هذا الطلب؟',
        statuses: {
          new: 'جديد',
          confirmed: 'مؤكد',
          shipped: 'تم الشحن',
          delivered: 'تم التسليم',
          cancelled: 'ملغى',
        },
      },
      products: {
        addProduct: 'إضافة منتج جديد',
        editProduct: 'تعديل المنتج',
        titleFr: 'الاسم (فرنسية)',
        titleAr: 'الاسم (عربية)',
        titleEn: 'الاسم (إنجليزية)',
        descFr: 'الوصف (فرنسية)',
        descAr: 'الوصف (عربية)',
        descEn: 'الوصف (إنجليزية)',
        section: 'القسم',
        price: 'السعر (دج)',
        oldPrice: 'السعر القديم (اختياري)',
        sizes: 'المقاسات (مفصولة بفاصلة)',
        colors: 'الألوان',
        addColor: '+ لون',
        photos: 'صور المنتج',
        uploadPhotos: 'اختاري صوراً من الهاتف',
        inStockLabel: 'متوفر في المخزون',
        save: 'حفظ المنتج',
        cancel: 'إلغاء',
        deleteConfirm: 'هل تريدين حذف هذا المنتج؟',
      },
      sections: {
        addSection: 'إضافة قسم جديد',
        nameFr: 'الاسم فرنسية',
        nameAr: 'الاسم عربية',
        nameEn: 'الاسم إنجليزية',
        save: 'إنشاء القسم',
        deleteConfirm: 'حذف هذا القسم؟',
      },
      settings: {
        brandInfo: 'بيانات المتجر والتواصل',
        whatsappLabel: 'رقم الهاتف / واتساب',
        instagramLabel: 'رابط إنستغرام',
        announcementLabel: 'شريط الإعلان العلوي',
        heroTitleLabel: 'عنوان الواجهة الرئيسية',
        wilayaRatesTitle: 'أسعار التوصيل (69 ولاية)',
        bulkHomeLabel: 'سعر المنزل للكل',
        bulkDeskLabel: 'سعر المكتب للكل',
        applyAll: 'تطبيق على الكل',
        saveSettings: 'حفظ الإعدادات',
        savedToast: 'تم حفظ الإعدادات بنجاح!',
      },
    },
  },
  en: {
    nav: {
      all: 'Shop All',
      search: 'Search',
      cart: 'Bag',
      admin: 'Admin',
      close: 'Close',
      searchPlaceholder: 'Search abayas, colors...',
    },
    hero: {
      shopNow: 'Explore Collection',
    },
    catalog: {
      collectionTitle: 'The Collection',
      featuredBadge: 'Signature Piece',
      viewDetails: 'View & Order',
      soldOut: 'Sold Out',
      inStock: 'In Stock',
      emptySection: 'No pieces in this section yet.',
      sizes: 'Size',
      sizeGuide: '38 (S) · 40 (M) · 42 (L) · 44 (XL) · 46 (XXL)',
      colors: 'Color',
      quantity: 'Quantity',
      detailsToggle: 'Cut & fabric details',
      addToCart: 'Add to Bag',
      addedToCart: 'Added to Bag',
      orderNow: 'Order Now',
      currency: 'DZD',
    },
    checkout: {
      title: 'Quick Order (Cash on Delivery)',
      subtitle: 'Enter your details — fast confirmation by phone or WhatsApp.',
      fullName: 'Full Name',
      fullNamePlaceholder: 'Enter your full name',
      phone: 'Phone Number',
      phonePlaceholder: '05 / 06 / 07 XX XX XX XX',
      wilaya: 'Wilaya (69 provinces)',
      selectWilaya: 'Select your wilaya...',
      commune: 'Commune / Address',
      communePlaceholder: 'e.g. Hydra, Algiers',
      deliveryType: 'Delivery Method',
      homeDelivery: 'Home Delivery',
      deskDelivery: 'Stop-Desk Pickup',
      notes: 'Note (optional)',
      notesPlaceholder: 'e.g. Call before delivery',
      subtotal: 'Subtotal',
      deliveryFee: 'Delivery',
      total: 'Total Due',
      submitOrder: 'Confirm Order',
      submitting: 'Sending...',
      successTitle: 'Thank you! Order Received',
      successDesc: 'Your order is saved. You can also send it directly via WhatsApp for faster confirmation.',
      confirmWhatsapp: 'Send on WhatsApp',
      continueShopping: 'Continue Shopping',
      requiredError: 'Please fill in your name, phone, wilaya, and commune.',
      invalidPhoneError: 'Please enter a valid 10-digit Algerian phone number.',
    },
    cart: {
      title: 'Shopping Bag',
      empty: 'Your bag is currently empty.',
      remove: 'Remove',
      proceedCheckout: 'Proceed to Order',
      backToBag: 'Back to Bag',
    },
    trust: {
      deliveryTitle: '69 Wilayas Delivery',
      deliveryDesc: 'Fast home or stop-desk delivery across all of Algeria',
      codTitle: 'Cash on Delivery',
      codDesc: 'Inspect your order and pay only when it arrives',
      supportTitle: 'Direct Support',
      supportDesc: 'Responsive customer care via phone & WhatsApp',
    },
    footer: {
      contactTitle: 'Contact OZEN Store',
      serviceHours: 'Available 7 days a week via Phone & WhatsApp',
      navigationTitle: 'Collections',
      infoTitle: 'Information',
      codPolicy: 'Cash on Delivery (COD)',
      exchangePolicy: '48h Size Exchange',
      adminAccess: 'Team Portal',
      rights: 'All rights reserved.',
    },
    editorial: {
      storyEyebrow: 'MAISON OZEN',
      storyTitle: 'Tailored structure, crafted for modern modesty.',
      storyBody:
        'Inspired by the timeless trench silhouette and tailored for everyday modesty, the OZEN Trench Abaya pairs crisp contrast lapels with effortless drape.',
      storyPoint1: 'Tailored contrast lapels & cuffs',
      storyPoint2: 'Curated sizing from 38 to 46',
      storyPoint3: 'Fast delivery across all 69 wilayas',
      reviewsEyebrow: 'COMMUNITY',
      reviewsTitle: 'Client Impressions',
    },
    admin: {
      loginTitle: 'Store Admin',
      loginSubtitle: 'Manage orders, products, sections, and wilaya delivery rates.',
      email: 'Email Address',
      password: 'Password',
      signIn: 'Sign In',
      demoHint: 'Sign in with your OZEN Store administrator account.',
      wrongPassword: 'Incorrect email or password.',
      tooManyAttempts: 'Too many failed attempts. Please wait 60 seconds.',
      forgotPassword: 'Forgot password?',
      resetTitle: 'Reset Password',
      resetSubtitle: 'Enter your admin email and private recovery key.',
      recoveryKey: 'Private Recovery Key',
      newRecoveryKey: 'New Recovery Key (optional)',
      newPassword: 'New Password',
      sendReset: 'Reset Password',
      backToLogin: 'Back to Sign In',
      resetSuccessLocal: 'Password updated! You can now sign in.',
      resetSentFirebase: 'Password reset link sent to your email.',
      invalidRecovery: 'Incorrect email or recovery key.',
      logout: 'Sign Out',
      viewStore: 'View Store',
      tabs: {
        orders: 'Orders',
        products: 'Products',
        sections: 'Sections',
        settings: 'Settings',
      },
      orders: {
        noOrders: 'No orders yet.',
        allStatuses: 'All',
        call: 'Call',
        whatsapp: 'WhatsApp',
        deleteConfirm: 'Delete this order?',
        statuses: {
          new: 'New',
          confirmed: 'Confirmed',
          shipped: 'Shipped',
          delivered: 'Delivered',
          cancelled: 'Cancelled',
        },
      },
      products: {
        addProduct: 'Add Product',
        editProduct: 'Edit Product',
        titleFr: 'Title (FR)',
        titleAr: 'Title (AR)',
        titleEn: 'Title (EN)',
        descFr: 'Description (FR)',
        descAr: 'Description (AR)',
        descEn: 'Description (EN)',
        section: 'Section',
        price: 'Price (DZD)',
        oldPrice: 'Old Price (optional)',
        sizes: 'Sizes (comma-separated)',
        colors: 'Colors',
        addColor: '+ Color',
        photos: 'Product Photos',
        uploadPhotos: 'Choose from Gallery',
        inStockLabel: 'In Stock (Available)',
        save: 'Save Product',
        cancel: 'Cancel',
        deleteConfirm: 'Delete this product?',
      },
      sections: {
        addSection: 'Add Section',
        nameFr: 'Name FR',
        nameAr: 'Name AR',
        nameEn: 'Name EN',
        save: 'Create Section',
        deleteConfirm: 'Delete this section?',
      },
      settings: {
        brandInfo: 'Brand & Contact',
        whatsappLabel: 'Phone / WhatsApp Number',
        instagramLabel: 'Instagram URL',
        announcementLabel: 'Top Announcement Bar',
        heroTitleLabel: 'Hero Headline',
        wilayaRatesTitle: 'Delivery Rates (69 Wilayas)',
        bulkHomeLabel: 'Set All Home',
        bulkDeskLabel: 'Set All Stop-Desk',
        applyAll: 'Apply to All',
        saveSettings: 'Save Settings',
        savedToast: 'Settings saved!',
      },
    },
  },
};
