export const pt = {
  app: {
    name: 'FindMyPharmacy',
    tagline: 'Encontre farmácias próximas em segundos',
    description:
      'Pesquise por código ZIP ou localização atual. Resultados confiáveis com distância clara e etiquetas patrocinadas.'
  },
  nav: {
    home: 'Início',
    findPharmacy: 'Buscar farmácia',
    medications: 'Medicamentos',
    doctors: 'Médicos',
    admin: 'Admin',
    language: 'Idioma'
  },
  home: {
    title: 'Encontre a farmácia certa perto de você',
    subtitle:
      'Comece por ZIP ou localização. O FindMyPharmacy classifica por proximidade, qualidade e prioridade patrocinada transparente.',
    cta: 'Iniciar busca',
    phase2: 'Módulo de medicamentos em breve',
    phase3: 'Busque médicos registrados por ZIP ou nome usando dados públicos.',
    doctorsReady: 'Disponível',
    doctorsCta: 'Abrir módulo'
  },
  search: {
    zipLabel: 'Código ZIP',
    zipPlaceholder: 'Digite um ZIP dos Estados Unidos',
    searchButton: 'Buscar farmácias',
    geolocationButton: 'Usar minha localização atual',
    geolocationLoading: 'Obtendo sua localização...',
    noResults: 'Nenhuma farmácia encontrada para esta busca.',
    invalidZip: 'Informe um código ZIP válido dos Estados Unidos.',
    zipNotFound: 'Não foi possível encontrar dados para esse ZIP neste momento.',
    geoError: 'Não foi possível acessar sua localização. Você pode buscar por ZIP.',
    searchTypeDisabled: 'Este modo de busca está desativado nas configurações da plataforma.',
    outsideUsGeo: 'Sua localização está fora da geografia dos EUA suportada.',
    unexpectedError: 'Não foi possível concluir a busca. Tente novamente.',
    locationPermissionDenied:
      'Permissão de localização negada. Busque manualmente com ZIP.',
    locationUnavailable:
      'A localização parece desativada. Ative o GPS ou busque por ZIP.',
    resultsTitle: 'Farmácias próximas',
    loading: 'Buscando farmácias próximas...',
    sponsored: 'Patrocinado',
    prioritized: 'Priorizado',
    detail: 'Ver detalhes',
    openMap: 'Abrir mapa',
    contact: 'Contato',
    distance: 'Distância',
    distanceUnit: 'mi',
    source: 'Fonte de dados',
    fallbackTip: 'Se a localização falhar, mude para busca por ZIP.',
    mapAlt: 'Mapa com marcadores de farmácias'
  },
  pharmacyDetail: {
    title: 'Detalhes da farmácia',
    coordinates: 'Coordenadas',
    phone: 'Telefone',
    hours: 'Horário',
    website: 'Site',
    source: 'Fonte',
    back: 'Voltar para busca'
  },
  admin: {
    title: 'Painel administrativo',
    loginTitle: 'Login admin',
    username: 'Usuário',
    email: 'E-mail',
    password: 'Senha',
    login: 'Entrar',
    loginError: 'Credenciais inválidas.',
    ranking: 'Configuração de ranking',
    distanceWeight: 'Peso de distância',
    sponsorWeight: 'Peso de prioridade patrocinada',
    qualityWeight: 'Peso de qualidade dos dados',
    sponsorRadius: 'Raio de influência patrocinada (milhas)',
    save: 'Salvar alterações',
    saveSuccess: 'Configuração atualizada.',
    sponsoredTitle: 'Farmácias patrocinadas',
    markSponsored: 'Marcar como patrocinada',
    removeSponsored: 'Remover patrocínio',
    audit: 'Auditoria',
    action: 'Ação',
    actor: 'Autor',
    date: 'Data',
    logout: 'Sair'
  },
  settings: {
    menu: 'Configurações',
    title: 'Configurações',
    centralizeHint: 'Configurações centraliza ranking, busca de farmácias, idioma, visibilidade e parâmetros de integração futura.',
    backToAdmin: 'Voltar ao admin',
    save: 'Salvar settings',
    saving: 'Salvando...',
    saveSuccess: 'Settings atualizados.',
    defaultSearchRadiusMiles: 'Raio padrão de busca (milhas)',
    maxResults: 'Máximo de resultados',
    maxDistanceMiles: 'Distância máxima permitida (milhas)',
    defaultSortOrder: 'Ordenação padrão',
    sortScoreDesc: 'Score (maior para menor)',
    sortDistanceAsc: 'Distância (mais próximo primeiro)',
    tieBreakerRule: 'Regra de desempate',
    tieDistanceThenQuality: 'Distância e depois qualidade',
    tieQualityThenDistance: 'Qualidade e depois distância',
    embeddedMapBehavior: 'Comportamento do mapa embutido',
    mapEnabled: 'Ativado',
    mapLazy: 'Carregamento tardio',
    mapDisabled: 'Desativado',
    distanceWeight: 'Peso de distância',
    sponsorPriorityWeight: 'Peso de prioridade patrocinada',
    dataQualityWeight: 'Peso de qualidade dos dados',
    sponsorInfluenceRadius: 'Raio de influência patrocinada (milhas)',
    sponsoredEnabled: 'Ativar farmácias patrocinadas',
    enforceUsGeoValidation: 'Validar geografia dos Estados Unidos',
    showPhone: 'Mostrar telefone',
    showHours: 'Mostrar horário',
    showSource: 'Mostrar fonte',
    showSponsoredBadge: 'Mostrar badge patrocinado',
    enableZipSearch: 'Habilitar busca por ZIP',
    enableCoordsSearch: 'Habilitar busca por localização',
    defaultLanguage: 'Idioma padrão',
    enabledLanguages: 'Idiomas habilitados',
    externalAppBaseUrl: 'URL base de futura app externa',
    externalAppPlaceholder: 'https://external-app.example.com',
    integrationAuthMode: 'Modo de autenticação da integração',
    integrationApiVersion: 'Versão da API de integração',
    webhookEnabled: 'Habilitar webhook futuro',
    authNone: 'Nenhum',
    authApiKey: 'API Key',
    authToken: 'Token'
  },
  doctors: {
    title: 'Buscar médicos registrados',
    subtitle: 'Busque médicos por CEP ou nome usando dados públicos do NPPES.',
    apiKeyLabel: 'Chave API',
    modeZip: 'Por CEP',
    modeName: 'Por nome',
    zipLabel: 'CEP',
    zipPlaceholder: 'Informe um CEP dos Estados Unidos',
    radiusLabel: 'Raio (milhas)',
    nameLabel: 'Nome do médico',
    namePlaceholder: 'Exemplo: John Smith',
    optionalZipLabel: 'CEP (opcional)',
    search: 'Buscar médicos',
    searching: 'Buscando médicos...',
    empty: 'Nenhum médico encontrado para esta busca.',
    source: 'Fonte',
    distance: 'Distância',
    distanceUnit: 'mi',
    invalidInput: 'Verifique os valores informados.',
    authRequired: 'Uma chave API válida é necessária para consultar conectores de médicos.',
    providerError: 'Falha na consulta ao provedor de médicos. Tente novamente.',
    zipcodeNotFound: 'Não foi possível geocodificar o CEP.'
  },  future: {
    comingSoon: 'Em breve',
    medicationsDescription:
      'Este módulo fornecerá informações estruturadas de medicamentos dos EUA a partir de fontes oficiais confiáveis.',
    doctorsDescription:
      'Este módulo permitirá buscar médicos registrados e futuros fluxos de conexão.'
  },
  common: {
    loading: 'Carregando...',
    error: 'Algo deu errado.',
    required: 'Campo obrigatório',
    yes: 'Sim',
    no: 'Não'
  }
} as const;













