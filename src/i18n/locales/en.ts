export const en = {
  app: {
    name: 'FindMyPharmacy',
    tagline: 'Find nearby pharmacies in seconds',
    description:
      'Search by ZIP code or your current location. Trusted results with clear distance and sponsored labels.'
  },
  nav: {
    home: 'Home',
    findPharmacy: 'Find Pharmacy',
    medications: 'Medications',
    doctors: 'Doctors',
    admin: 'Admin',
    language: 'Language'
  },
  home: {
    title: 'Find the right pharmacy near you',
    subtitle:
      'Start by ZIP code or location. FindMyPharmacy ranks results by proximity, quality, and transparent sponsored priority.',
    cta: 'Start searching',
    phase2: 'Medications module coming soon',
    phase3: 'Search registered doctors by ZIP code or name using public data.',
    doctorsReady: 'Available',
    doctorsCta: 'Open module'
  },
  search: {
    zipLabel: 'ZIP code',
    zipPlaceholder: 'Enter a U.S. ZIP code',
    searchButton: 'Search pharmacies',
    geolocationButton: 'Use my current location',
    geolocationLoading: 'Locating your position...',
    noResults: 'No pharmacies were found for this search.',
    invalidZip: 'Please enter a valid U.S. ZIP code.',
    zipNotFound: 'We could not find data for that ZIP code right now.',
    geoError: 'We could not access your location. You can search by ZIP code instead.',
    searchTypeDisabled: 'This search mode is currently disabled by platform settings.',
    outsideUsGeo: 'Your location is outside supported U.S. geography.',
    unexpectedError: 'We could not complete the search. Please try again.',
    locationPermissionDenied:
      'Location permission was denied. Search manually using ZIP code.',
    locationUnavailable:
      'Location services appear disabled. Please enable GPS or search by ZIP code.',
    resultsTitle: 'Nearby pharmacies',
    loading: 'Searching nearby pharmacies...',
    sponsored: 'Sponsored',
    prioritized: 'Prioritized',
    detail: 'View details',
    openMap: 'Open map',
    contact: 'Contact',
    distance: 'Distance',
    distanceUnit: 'mi',
    source: 'Data source',
    fallbackTip: 'If location fails, switch to ZIP search.',
    mapAlt: 'Map with pharmacy markers'
  },
  pharmacyDetail: {
    title: 'Pharmacy details',
    coordinates: 'Coordinates',
    phone: 'Phone',
    hours: 'Hours',
    website: 'Website',
    source: 'Source',
    back: 'Back to search'
  },
  admin: {
    title: 'Admin Panel',
    loginTitle: 'Admin login',
    username: 'Username',
    email: 'Email',
    password: 'Password',
    login: 'Sign in',
    loginError: 'Invalid credentials.',
    ranking: 'Ranking configuration',
    distanceWeight: 'Distance weight',
    sponsorWeight: 'Sponsor priority weight',
    qualityWeight: 'Data quality weight',
    sponsorRadius: 'Sponsor influence radius (miles)',
    save: 'Save changes',
    saveSuccess: 'Configuration updated.',
    sponsoredTitle: 'Sponsored pharmacies',
    markSponsored: 'Mark as sponsored',
    removeSponsored: 'Remove sponsorship',
    audit: 'Audit log',
    action: 'Action',
    actor: 'Actor',
    date: 'Date',
    logout: 'Sign out'
  },
  settings: {
    menu: 'Settings',
    title: 'Settings',
    centralizeHint: 'Settings centralizes all ranking, pharmacy search behavior, language, visibility, and future integration parameters.',
    backToAdmin: 'Back to admin',
    save: 'Save settings',
    saving: 'Saving...',
    saveSuccess: 'Settings updated successfully.',
    defaultSearchRadiusMiles: 'Default search radius (miles)',
    maxResults: 'Maximum results',
    maxDistanceMiles: 'Maximum allowed distance (miles)',
    defaultSortOrder: 'Default sort order',
    sortScoreDesc: 'Score (high to low)',
    sortDistanceAsc: 'Distance (nearest first)',
    tieBreakerRule: 'Tie-break rule',
    tieDistanceThenQuality: 'Distance then data quality',
    tieQualityThenDistance: 'Data quality then distance',
    embeddedMapBehavior: 'Embedded map behavior',
    mapEnabled: 'Enabled',
    mapLazy: 'Lazy load',
    mapDisabled: 'Disabled',
    distanceWeight: 'Distance weight',
    sponsorPriorityWeight: 'Sponsor priority weight',
    dataQualityWeight: 'Data quality weight',
    sponsorInfluenceRadius: 'Sponsor influence radius (miles)',
    sponsoredEnabled: 'Enable sponsored pharmacies',
    enforceUsGeoValidation: 'Enforce United States geographic validation',
    showPhone: 'Show phone',
    showHours: 'Show hours',
    showSource: 'Show data source',
    showSponsoredBadge: 'Show sponsored badge',
    enableZipSearch: 'Enable ZIP search',
    enableCoordsSearch: 'Enable location search',
    defaultLanguage: 'Default language',
    enabledLanguages: 'Enabled languages',
    externalAppBaseUrl: 'Future external app base URL',
    externalAppPlaceholder: 'https://external-app.example.com',
    integrationAuthMode: 'Integration auth mode',
    integrationApiVersion: 'Integration API version',
    webhookEnabled: 'Enable future webhook integration',
    authNone: 'None',
    authApiKey: 'API Key',
    authToken: 'Token'
  },
  doctors: {
    title: 'Find Registered Doctors',
    subtitle: 'Search doctors by ZIP code or name using NPPES public registry data.',
    apiKeyLabel: 'API key',
    modeZip: 'By ZIP',
    modeName: 'By name',
    zipLabel: 'ZIP code',
    zipPlaceholder: 'Enter a U.S. ZIP code',
    radiusLabel: 'Radius (miles)',
    nameLabel: 'Doctor name',
    namePlaceholder: 'Example: John Smith',
    optionalZipLabel: 'ZIP code (optional)',
    search: 'Search doctors',
    searching: 'Searching doctors...',
    empty: 'No doctors found for this query.',
    source: 'Source',
    distance: 'Distance',
    distanceUnit: 'mi',
    invalidInput: 'Please check your search values.',
    authRequired: 'A valid API key is required to query doctor connectors.',
    providerError: 'Doctor provider request failed. Please try again.',
    zipcodeNotFound: 'ZIP code could not be geocoded.'
  },  future: {
    comingSoon: 'Coming soon',
    medicationsDescription:
      'This module will provide structured U.S. medication information from trusted official sources.',
    doctorsDescription:
      'This module will support searching registered doctors and future connection workflows.'
  },
  common: {
    loading: 'Loading...',
    error: 'Something went wrong.',
    required: 'Required field',
    yes: 'Yes',
    no: 'No'
  }
} as const;









