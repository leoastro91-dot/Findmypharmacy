export const es = {
  app: {
    name: 'FindMyPharmacy',
    tagline: 'Encuentra farmacias cercanas en segundos',
    description:
      'Busca por código postal o tu ubicación actual. Resultados confiables con distancia clara y etiquetas de patrocinio.'
  },
  nav: {
    home: 'Inicio',
    findPharmacy: 'Buscar farmacia',
    medications: 'Medicamentos',
    doctors: 'Médicos',
    admin: 'Admin',
    language: 'Idioma'
  },
  home: {
    title: 'Encuentra la farmacia adecuada cerca de ti',
    subtitle:
      'Comienza por ZIP o ubicación. FindMyPharmacy ordena por cercanía, calidad y prioridad patrocinada transparente.',
    cta: 'Comenzar búsqueda',
    phase2: 'Módulo de medicamentos próximamente',
    phase3: 'Consulta médicos registrados por ZIP o nombre con datos públicos.',
    doctorsReady: 'Disponible',
    doctorsCta: 'Abrir módulo'
  },
  search: {
    zipLabel: 'Código ZIP',
    zipPlaceholder: 'Ingresa un ZIP de Estados Unidos',
    searchButton: 'Buscar farmacias',
    geolocationButton: 'Usar mi ubicación actual',
    geolocationLoading: 'Obteniendo tu ubicación...',
    noResults: 'No se encontraron farmacias para esta búsqueda.',
    invalidZip: 'Ingresa un código ZIP válido de Estados Unidos.',
    zipNotFound: 'No se pudo encontrar información para ese ZIP en este momento.',
    geoError: 'No se pudo acceder a tu ubicación. Puedes buscar por ZIP.',
    searchTypeDisabled: 'Este modo de búsqueda está deshabilitado en la configuración.',
    outsideUsGeo: 'Tu ubicación está fuera de la geografía soportada de Estados Unidos.',
    unexpectedError: 'No pudimos completar la búsqueda. Inténtalo nuevamente.',
    locationPermissionDenied:
      'Permiso de ubicación denegado. Busca manualmente con ZIP.',
    locationUnavailable:
      'La ubicación parece desactivada. Activa GPS o busca por ZIP.',
    resultsTitle: 'Farmacias cercanas',
    loading: 'Buscando farmacias cercanas...',
    sponsored: 'Patrocinado',
    prioritized: 'Priorizado',
    detail: 'Ver detalle',
    openMap: 'Abrir mapa',
    contact: 'Contacto',
    distance: 'Distancia',
    distanceUnit: 'mi',
    source: 'Fuente de datos',
    fallbackTip: 'Si falla la ubicación, cambia a búsqueda por ZIP.',
    mapAlt: 'Mapa con marcadores de farmacias'
  },
  pharmacyDetail: {
    title: 'Detalle de farmacia',
    coordinates: 'Coordenadas',
    phone: 'Teléfono',
    hours: 'Horario',
    website: 'Sitio web',
    source: 'Fuente',
    back: 'Volver a búsqueda'
  },
  admin: {
    title: 'Panel administrativo',
    loginTitle: 'Ingreso admin',
    username: 'Usuario',
    email: 'Correo',
    password: 'Contraseña',
    login: 'Entrar',
    loginError: 'Credenciales inválidas.',
    ranking: 'Configuración de ranking',
    distanceWeight: 'Peso de distancia',
    sponsorWeight: 'Peso de prioridad patrocinada',
    qualityWeight: 'Peso de calidad de datos',
    sponsorRadius: 'Radio de influencia patrocinada (millas)',
    save: 'Guardar cambios',
    saveSuccess: 'Configuración actualizada.',
    sponsoredTitle: 'Farmacias patrocinadas',
    markSponsored: 'Marcar como patrocinada',
    removeSponsored: 'Quitar patrocinio',
    audit: 'Auditoría',
    action: 'Acción',
    actor: 'Actor',
    date: 'Fecha',
    logout: 'Cerrar sesión'
  },
  settings: {
    menu: 'Configuración',
    title: 'Configuración',
    centralizeHint: 'Configuración centraliza ranking, búsqueda de farmacias, idiomas, visibilidad y parámetros de integración futura.',
    backToAdmin: 'Volver a admin',
    save: 'Guardar settings',
    saving: 'Guardando...',
    saveSuccess: 'Settings actualizados.',
    defaultSearchRadiusMiles: 'Radio de búsqueda por defecto (millas)',
    maxResults: 'Cantidad máxima de resultados',
    maxDistanceMiles: 'Distancia máxima permitida (millas)',
    defaultSortOrder: 'Orden por defecto',
    sortScoreDesc: 'Score (de mayor a menor)',
    sortDistanceAsc: 'Distancia (más cercano primero)',
    tieBreakerRule: 'Regla de desempate',
    tieDistanceThenQuality: 'Distancia y luego calidad',
    tieQualityThenDistance: 'Calidad y luego distancia',
    embeddedMapBehavior: 'Comportamiento de mapa embebido',
    mapEnabled: 'Habilitado',
    mapLazy: 'Carga diferida',
    mapDisabled: 'Deshabilitado',
    distanceWeight: 'Peso de distancia',
    sponsorPriorityWeight: 'Peso de prioridad patrocinada',
    dataQualityWeight: 'Peso de calidad de datos',
    sponsorInfluenceRadius: 'Radio de influencia patrocinada (millas)',
    sponsoredEnabled: 'Activar farmacias patrocinadas',
    enforceUsGeoValidation: 'Validación geográfica obligatoria de Estados Unidos',
    showPhone: 'Mostrar teléfono',
    showHours: 'Mostrar horario',
    showSource: 'Mostrar fuente de datos',
    showSponsoredBadge: 'Mostrar badge patrocinado',
    enableZipSearch: 'Habilitar búsqueda por ZIP',
    enableCoordsSearch: 'Habilitar búsqueda por ubicación',
    defaultLanguage: 'Idioma por defecto',
    enabledLanguages: 'Idiomas habilitados',
    externalAppBaseUrl: 'URL base de futura app externa',
    externalAppPlaceholder: 'https://external-app.example.com',
    integrationAuthMode: 'Modo de auth de integración',
    integrationApiVersion: 'Versión API de integración',
    webhookEnabled: 'Habilitar webhook de integración futura',
    authNone: 'Ninguno',
    authApiKey: 'API Key',
    authToken: 'Token'
  },
  doctors: {
    title: 'Buscar médicos registrados',
    subtitle: 'Busca médicos por código ZIP o nombre usando datos públicos de NPPES.',
    apiKeyLabel: 'API key',
    modeZip: 'Por ZIP',
    modeName: 'Por nombre',
    zipLabel: 'Código ZIP',
    zipPlaceholder: 'Ingresa un ZIP de Estados Unidos',
    radiusLabel: 'Radio (millas)',
    nameLabel: 'Nombre del médico',
    namePlaceholder: 'Ejemplo: John Smith',
    optionalZipLabel: 'Código ZIP (opcional)',
    search: 'Buscar médicos',
    searching: 'Buscando médicos...',
    empty: 'No se encontraron médicos para esta búsqueda.',
    source: 'Fuente',
    distance: 'Distancia',
    distanceUnit: 'mi',
    invalidInput: 'Verifica los valores ingresados.',
    authRequired: 'Se requiere una API key válida para consultar conectores de médicos.',
    providerError: 'Falló la consulta al proveedor de médicos. Intenta nuevamente.',
    zipcodeNotFound: 'No se pudo geocodificar el código ZIP.'
  },  future: {
    comingSoon: 'Próximamente',
    medicationsDescription:
      'Este módulo ofrecerá información estructurada de medicamentos en EE. UU. usando fuentes oficiales confiables.',
    doctorsDescription:
      'Este módulo permitirá buscar médicos registrados y futuros flujos de conexión.'
  },
  common: {
    loading: 'Cargando...',
    error: 'Ocurrió un error.',
    required: 'Campo obligatorio',
    yes: 'Sí',
    no: 'No'
  }
} as const;












