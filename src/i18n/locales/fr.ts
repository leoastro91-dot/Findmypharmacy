export const fr = {
  app: {
    name: 'FindMyPharmacy',
    tagline: 'Trouvez des pharmacies proches en quelques secondes',
    description:
      'Recherchez par code postal ou position actuelle. Résultats fiables avec distance claire et labels sponsorisés.'
  },
  nav: {
    home: 'Accueil',
    findPharmacy: 'Trouver une pharmacie',
    medications: 'Médicaments',
    doctors: 'Médecins',
    admin: 'Admin',
    language: 'Langue'
  },
  home: {
    title: 'Trouvez la bonne pharmacie près de chez vous',
    subtitle:
      'Commencez par code ZIP ou géolocalisation. FindMyPharmacy classe par proximité, qualité et priorité sponsorisée transparente.',
    cta: 'Commencer la recherche',
    phase2: 'Module médicaments bientôt disponible',
    phase3: 'Recherchez des médecins enregistrés par code ZIP ou nom avec des données publiques.',
    doctorsReady: 'Disponible',
    doctorsCta: 'Ouvrir le module'
  },
  search: {
    zipLabel: 'Code ZIP',
    zipPlaceholder: 'Entrez un code ZIP des États-Unis',
    searchButton: 'Rechercher des pharmacies',
    geolocationButton: 'Utiliser ma position actuelle',
    geolocationLoading: 'Localisation en cours...',
    noResults: 'Aucune pharmacie trouvée pour cette recherche.',
    invalidZip: 'Veuillez saisir un code ZIP américain valide.',
    zipNotFound: 'Nous n\'avons pas pu trouver de données pour ce code ZIP pour le moment.',
    geoError:
      'Impossible d’accéder à votre position. Utilisez la recherche manuelle par ZIP.',
    searchTypeDisabled: 'Ce mode de recherche est désactivé dans les paramètres de la plateforme.',
    outsideUsGeo: 'Votre position est en dehors de la zone géographique américaine prise en charge.',
    unexpectedError: 'La recherche n’a pas pu être terminée. Veuillez réessayer.',
    locationPermissionDenied:
      'Autorisation de géolocalisation refusée. Recherchez manuellement avec ZIP.',
    locationUnavailable:
      'La géolocalisation semble désactivée. Activez le GPS ou recherchez par ZIP.',
    resultsTitle: 'Pharmacies proches',
    loading: 'Recherche de pharmacies proches...',
    sponsored: 'Sponsorisé',
    prioritized: 'Priorisé',
    detail: 'Voir détail',
    openMap: 'Ouvrir la carte',
    contact: 'Contacter',
    distance: 'Distance',
    distanceUnit: 'mi',
    source: 'Source des données',
    fallbackTip: 'Si la géolocalisation échoue, utilisez la recherche ZIP.',
    mapAlt: 'Carte avec marqueurs de pharmacies'
  },
  pharmacyDetail: {
    title: 'Détails de la pharmacie',
    coordinates: 'Coordonnées',
    phone: 'Téléphone',
    hours: 'Horaires',
    website: 'Site web',
    source: 'Source',
    back: 'Retour à la recherche'
  },
  admin: {
    title: 'Panneau admin',
    loginTitle: 'Connexion admin',
    username: 'Nom d’utilisateur',
    email: 'E-mail',
    password: 'Mot de passe',
    login: 'Se connecter',
    loginError: 'Identifiants invalides.',
    ranking: 'Configuration du classement',
    distanceWeight: 'Poids de distance',
    sponsorWeight: 'Poids de priorité sponsorisée',
    qualityWeight: 'Poids de qualité des données',
    sponsorRadius: 'Rayon d’influence sponsorisée (miles)',
    save: 'Enregistrer les modifications',
    saveSuccess: 'Configuration mise à jour.',
    sponsoredTitle: 'Pharmacies sponsorisées',
    markSponsored: 'Marquer comme sponsorisée',
    removeSponsored: 'Retirer le sponsoring',
    audit: 'Journal d’audit',
    action: 'Action',
    actor: 'Acteur',
    date: 'Date',
    logout: 'Se déconnecter'
  },
  settings: {
    menu: 'Paramètres',
    title: 'Paramètres',
    centralizeHint: 'Les paramètres centralisent le classement, la recherche de pharmacies, la langue, la visibilité et l’intégration future.',
    backToAdmin: 'Retour admin',
    save: 'Enregistrer settings',
    saving: 'Enregistrement...',
    saveSuccess: 'Settings mis à jour.',
    defaultSearchRadiusMiles: 'Rayon de recherche par défaut (miles)',
    maxResults: 'Nombre maximal de résultats',
    maxDistanceMiles: 'Distance maximale autorisée (miles)',
    defaultSortOrder: 'Ordre par défaut',
    sortScoreDesc: 'Score (du plus élevé au plus bas)',
    sortDistanceAsc: 'Distance (le plus proche d’abord)',
    tieBreakerRule: 'Règle de départage',
    tieDistanceThenQuality: 'Distance puis qualité',
    tieQualityThenDistance: 'Qualité puis distance',
    embeddedMapBehavior: 'Comportement de la carte intégrée',
    mapEnabled: 'Activé',
    mapLazy: 'Chargement différé',
    mapDisabled: 'Désactivé',
    distanceWeight: 'Poids de distance',
    sponsorPriorityWeight: 'Poids de priorité sponsorisée',
    dataQualityWeight: 'Poids de qualité des données',
    sponsorInfluenceRadius: 'Rayon d’influence sponsorisée (miles)',
    sponsoredEnabled: 'Activer les pharmacies sponsorisées',
    enforceUsGeoValidation: 'Validation géographique États-Unis obligatoire',
    showPhone: 'Afficher le téléphone',
    showHours: 'Afficher les horaires',
    showSource: 'Afficher la source',
    showSponsoredBadge: 'Afficher le badge sponsorisé',
    enableZipSearch: 'Activer la recherche ZIP',
    enableCoordsSearch: 'Activer la recherche par position',
    defaultLanguage: 'Langue par défaut',
    enabledLanguages: 'Langues activées',
    externalAppBaseUrl: 'URL de base de la future app externe',
    externalAppPlaceholder: 'https://external-app.example.com',
    integrationAuthMode: 'Mode auth intégration',
    integrationApiVersion: 'Version API intégration',
    webhookEnabled: 'Activer le webhook d’intégration future',
    authNone: 'Aucun',
    authApiKey: 'API Key',
    authToken: 'Token'
  },
  doctors: {
    title: 'Rechercher des médecins inscrits',
    subtitle: 'Recherchez des médecins par code postal ou nom avec les données publiques NPPES.',
    apiKeyLabel: 'Clé API',
    modeZip: 'Par code postal',
    modeName: 'Par nom',
    zipLabel: 'Code postal',
    zipPlaceholder: 'Saisissez un code postal US',
    radiusLabel: 'Rayon (miles)',
    nameLabel: 'Nom du médecin',
    namePlaceholder: 'Exemple: John Smith',
    optionalZipLabel: 'Code postal (optionnel)',
    search: 'Rechercher des médecins',
    searching: 'Recherche de médecins...',
    empty: 'Aucun médecin trouvé pour cette recherche.',
    source: 'Source',
    distance: 'Distance',
    distanceUnit: 'mi',
    invalidInput: 'Vérifiez les valeurs saisies.',
    authRequired: 'Une clé API valide est requise pour interroger les connecteurs médecins.',
    providerError: 'Échec de la requête au fournisseur médecins. Réessayez.',
    zipcodeNotFound: 'Le code postal n\'a pas pu être géocodé.'
  },  future: {
    comingSoon: 'Bientôt disponible',
    medicationsDescription:
      'Ce module fournira des informations structurées sur les médicaments aux États-Unis à partir de sources officielles fiables.',
    doctorsDescription:
      'Ce module permettra la recherche de médecins enregistrés et des flux de connexion futurs.'
  },
  common: {
    loading: 'Chargement...',
    error: 'Une erreur est survenue.',
    required: 'Champ requis',
    yes: 'Oui',
    no: 'Non'
  }
} as const;













