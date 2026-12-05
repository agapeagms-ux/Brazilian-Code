import type { DeviceStatus, Language, SessionStatus } from '../types/database'

export const translations = {
  pt: {
    // Brand & Navigation
    brandTagline: 'SUA NUVEM. SEU JOGO.',
    workspaceLabel: 'ESPAÇO DE TRABALHO',
    dashboard: 'Painel',
    overview: 'Visão geral',
    devices: 'Dispositivos',
    usage: 'Uso',
    plans: 'Planos',
    settings: 'Perfil e configurações',
    settingsShort: 'Perfil',
    support: 'Ajuda e suporte',
    openMenu: 'Abrir menu',
    closeMenu: 'Fechar menu',
    guestUser: 'Visitante',
    demoAccount: 'Modo demonstração',
    logout: 'Sair',
    language: 'Idioma',

    // Auth
    authEyebrow: 'PLATAFORMA DE CLOUD PHONE',
    login: 'Entrar',
    signup: 'Criar conta',
    authSubtitle: 'Acesse seus dispositivos Android na nuvem pelo navegador.',
    name: 'Nome completo',
    namePlaceholder: 'Seu nome',
    email: 'E-mail',
    emailPlaceholder: 'voce@email.com',
    password: 'Senha',
    passwordPlaceholder: 'Mínimo de 6 caracteres',
    showPassword: 'Mostrar senha',
    hidePassword: 'Ocultar senha',
    haveAccount: 'Já tem uma conta?',
    noAccount: 'Ainda não tem uma conta?',
    signIn: 'Acessar painel',
    createAccount: 'Criar minha conta',
    signing: 'Aguarde...',
    authError: 'Não foi possível autenticar. Confira seus dados e tente novamente.',
    authErrInvalidCredentials: 'E-mail ou senha incorretos. Confira seus dados e tente novamente.',
    authErrEmailNotConfirmed: 'Confirme seu e-mail pelo link enviado antes de entrar.',
    authErrUserExists: 'Já existe uma conta cadastrada com este e-mail.',
    authErrRateLimit: 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.',
    forgotPassword: 'Esqueci minha senha',
    resetTitle: 'Recuperar senha',
    resetSubtitle: 'Informe seu e-mail para receber o link de redefinição de senha.',
    sendResetLink: 'Enviar link de recuperação',
    resetSent: 'Se existir uma conta com este e-mail, você receberá um link para redefinir sua senha.',
    backToLogin: 'Voltar para o login',
    signUpSuccess:
      'Conta criada! Se a confirmação de e-mail estiver ativada no Supabase, verifique sua caixa de entrada.',
    loadingSession: 'Verificando sessão...',

    // Banners & Notices
    demoBannerTitle: 'Modo demonstração local',
    demoBannerHint:
      'Sem credenciais do Supabase em .env.local. As alterações ficam salvas apenas nesta sessão do navegador e não criam máquinas Android reais.',
    dismiss: 'Fechar aviso',
    deviceCreatedDemo: 'Registro de dispositivo adicionado ao modo demonstração.',
    deviceCreatedCloud: 'Registro de dispositivo salvo na sua conta.',
    deviceRenamed: 'Nome do dispositivo atualizado.',
    deviceDeleted: 'Registro de dispositivo removido.',
    profileSaved: 'Perfil atualizado com sucesso.',
    profileSavedDemo: 'Preferências atualizadas localmente no modo demonstração.',
    passwordUpdated: 'Senha atualizada com sucesso.',

    // Overview
    overviewEyebrow: 'BRAZILIAN CLOUD / VISÃO GERAL',
    welcome: 'Bem-vindo de volta',
    welcomeSubtitle:
      'Gerencie seus registros de Cloud Phone Android e acompanhe a evolução da sua conta.',
    statTotal: 'Total de dispositivos',
    statTotalNote: 'Registros na conta',
    statOnline: 'Dispositivos online',
    statOnlineNote: 'Ativos agora',
    statHours: 'Tempo utilizado',
    statHoursNote: 'Sessões registradas',
    statPlan: 'Plano atual',
    statPlanValue: 'Desenvolvimento',
    statPlanNote: 'Ver planos futuros',
    myDevices: 'Meus dispositivos',
    myDevicesEyebrow: 'INSTÂNCIAS ANDROID',
    viewAll: 'Gerenciar todos',
    addDevice: 'Adicionar dispositivo',
    emptyDevicesTitle: 'Nenhum dispositivo cadastrado',
    emptyDevicesHint:
      'Crie seu primeiro registro de Cloud Phone Android. A virtualização real será conectada nas próximas etapas.',
    createFirstDevice: 'Adicionar primeiro dispositivo',
    recentActivity: 'Atividade recente',
    recentActivityEyebrow: 'HISTÓRICO DE SESSÕES',
    noActivity:
      'Nenhuma sessão remota registrada ainda. O histórico aparecerá aqui quando a infraestrutura Android estiver ativa.',
    securityTitle: 'Ambiente protegido por conta',
    securityHint:
      'Cada conta acessa somente seus próprios dispositivos e sessões graças às políticas de segurança RLS no Supabase.',
    securityFoot: 'ISOLAMENTO POR CONTA (RLS) ATIVO',
    phaseBannerTitle: 'Etapa 1 ativa — Dashboard e gerenciamento de registros',
    phaseBannerText:
      'Nesta fase você gerencia sua conta e seus registros de dispositivos. O provisionamento de Android real e o streaming WebRTC entram nas Etapas 2, 3 e 4.',

    // Devices Page
    devicesEyebrow: 'GERENCIAMENTO DE INSTÂNCIAS',
    devicesTitle: 'Meus dispositivos',
    devicesSubtitle:
      'Cadastre, renomeie, inspecione ou remova seus registros de dispositivos virtuais.',
    searchPlaceholder: 'Buscar por nome do dispositivo...',
    filterAll: 'Todos',
    noMatchesTitle: 'Nenhum dispositivo encontrado',
    noMatchesHint: 'Tente limpar a busca ou selecionar outro filtro de status.',
    clearFilters: 'Limpar filtros',
    deviceSubLabel: 'Registro Android virtual (sem VM conectada)',
    actionDetails: 'Detalhes',
    actionRename: 'Renomear',
    actionDelete: 'Excluir',
    loadingDevices: 'Carregando dispositivos...',
    loadError: 'Não foi possível carregar seus dispositivos agora.',
    mutationError: 'Não foi possível concluir a operação. Tente novamente.',

    // Modals
    modalEyebrow: 'ANDROID CLOUD',
    addModalTitle: 'Novo dispositivo',
    deviceNameLabel: 'Nome do dispositivo',
    deviceNamePlaceholder: 'Ex.: Roblox AFK 01',
    deviceNameHint: 'Entre 1 e 40 caracteres.',
    addModalNote:
      'Nesta etapa, o cadastro salva apenas o registro do dispositivo no banco de dados. Nenhuma máquina Android virtual real é ligada ainda.',
    cancel: 'Cancelar',
    saving: 'Salvando...',
    saveDevice: 'Criar dispositivo',
    renameModalTitle: 'Renomear dispositivo',
    saveChanges: 'Salvar alterações',
    deleteModalTitle: 'Excluir dispositivo',
    deleteModalWarning:
      'Tem certeza que deseja remover este registro? Esta ação não pode ser desfeita.',
    confirmDelete: 'Excluir registro',
    deleting: 'Excluindo...',
    detailsModalTitle: 'Detalhes do dispositivo',
    detailId: 'ID do registro',
    detailStatus: 'Status atual',
    detailCreated: 'Criado em',
    detailLastSeen: 'Última atividade',
    detailInstance: 'Instância no provedor',
    detailNotProvisioned: 'Ainda não provisionada (Etapas 2–3)',
    detailNever: 'Nunca conectado',
    detailRuntimeNote:
      'O controle remoto e o sistema AFK 24/7 serão habilitados após a integração do backend e da infraestrutura Android.',
    close: 'Fechar',

    // Status labels
    statusOffline: 'Desligado',
    statusOnline: 'Online',
    statusProvisioning: 'Preparando',
    statusConnecting: 'Conectando',
    statusStopping: 'Encerrando',
    statusError: 'Erro',

    // Usage Page
    usageEyebrow: 'CONSUMO E HISTÓRICO',
    usageTitle: 'Uso e sessões',
    usageSubtitle:
      'Acompanhe o histórico real de sessões e o tempo acumulado dos seus dispositivos na nuvem.',
    usageSessionsCount: 'Total de sessões',
    usageActiveNow: 'Sessões ativas',
    usageTotalTime: 'Tempo total registrado',
    usageMetricNote: 'Baseado na tabela real de sessões',
    usageTableTitle: 'Histórico de sessões',
    usageTableEyebrow: 'REGISTROS DO SUPABASE',
    usageColDevice: 'Dispositivo',
    usageColStatus: 'Status',
    usageColStarted: 'Início',
    usageColEnded: 'Término',
    usageEmptyTitle: 'Nenhuma sessão registrada',
    usageEmptyHint:
      'Não exibimos horas fictícias. Assim que o backend de sessões (Etapa 2) e o streaming (Etapa 4) forem ativados, cada sessão AFK aparecerá aqui.',
    unknownDevice: 'Dispositivo removido',
    sessionRequested: 'Solicitada',
    sessionStarting: 'Iniciando',
    sessionActive: 'Ativa',
    sessionStopping: 'Encerrando',
    sessionCompleted: 'Concluída',
    sessionFailed: 'Falhou',

    // Plans Page
    plansEyebrow: 'ESTRUTURA DE PLANOS',
    plansTitle: 'Planos futuros',
    plansSubtitle:
      'Prévia dos planos pensados para deixar jogos como Roblox rodando AFK com preço acessível no Brasil.',
    plansNoticeTitle: 'Sem cobranças nesta etapa',
    plansNoticeText:
      'A plataforma está em desenvolvimento gratuito. Nenhum pagamento está ativo agora — os limites abaixo são a referência de arquitetura para a Etapa 5.',
    planBadgeSoon: 'Em breve',
    planBadgePopular: 'Foco AFK',
    planCtaDisabled: 'Disponível na Etapa 5',
    planFreeName: 'Gratuito / Testes',
    planFreePrice: 'R$ 0',
    planFreeDesc: 'Para conhecer o painel e testar a plataforma durante a fase inicial.',
    planStarterName: 'Starter AFK',
    planStarterPrice: 'A definir',
    planStarterDesc: 'Ideal para manter 1 conta rodando AFK em jogos leves.',
    planGamerName: 'Gamer AFK',
    planGamerPrice: 'A definir',
    planGamerDesc: 'Mais memória e estabilidade para sessões longas em jogos do Roblox.',
    planProName: 'Multi-Instância Pro',
    planProPrice: 'A definir',
    planProDesc: 'Para jogadores que precisam gerenciar vários Androids virtuais ao mesmo tempo.',
    planSpecDevices: 'Dispositivos simultâneos',
    planSpecMemory: 'RAM / vCPU alvo',
    planSpecStorage: 'Armazenamento individual',
    planSpecAfk: 'Modo AFK na nuvem',
    planSpecAfkVal: '24/7 remoto (Etapas 3–4)',
    planSpecAfkLimited: 'Sessões limitadas para teste',

    // Settings / Profile Page
    settingsEyebrow: 'CONTA E PREFERÊNCIAS',
    settingsTitle: 'Perfil e configurações',
    settingsSubtitle:
      'Gerencie seu nome de exibição, idioma padrão e segurança da sua conta Brazilian Cloud.',
    profileCardTitle: 'Dados do perfil',
    profileCardEyebrow: 'INFORMAÇÕES PESSOAIS',
    displayNameLabel: 'Nome de exibição',
    displayNamePlaceholder: 'Como você quer ser chamado',
    accountEmailLabel: 'E-mail da conta',
    preferredLanguageLabel: 'Idioma preferido',
    saveProfile: 'Salvar perfil',
    accountCardTitle: 'Sessão e segurança',
    accountCardEyebrow: 'AUTENTICAÇÃO SUPABASE',
    accountModeLabel: 'Modo de conexão',
    accountModeCloud: 'Conectado ao Supabase (RLS ativo)',
    accountModeDemo: 'Modo demonstração local (sem backend)',
    accountIdLabel: 'ID do usuário',
    accountCreatedLabel: 'Conta criada em',
    passwordCardTitle: 'Alterar senha',
    passwordCardEyebrow: 'SEGURANÇA DA CONTA',
    newPasswordLabel: 'Nova senha',
    confirmPasswordLabel: 'Confirmar nova senha',
    updatePassword: 'Atualizar senha',
    passwordMismatch: 'As senhas digitadas não coincidem.',
    passwordTooShort: 'A nova senha deve ter pelo menos 6 caracteres.',
    passwordDemoHint:
      'Conecte um projeto Supabase em .env.local para ativar alteração de senha e contas reais.',
    signOutButton: 'Sair da conta',

    // Support Page
    supportEyebrow: 'CENTRAL DE AJUDA',
    supportTitle: 'Ajuda e roadmap',
    supportSubtitle:
      'Entenda o estado atual do Brazilian Cloud, o roteiro técnico e respostas para as dúvidas mais comuns.',
    roadmapTitle: 'Etapas de desenvolvimento',
    roadmapEyebrow: 'TRANSPARÊNCIA DO PROJETO',
    stageDone: 'Em andamento / Etapa atual',
    stageNext: 'Próxima etapa',
    stagePlanned: 'Planejada',
    stage1Title: 'Etapa 1 — Dashboard e contas',
    stage1Desc:
      'Interface PT/EN, autenticação Supabase com RLS, perfil, configurações e gestão completa de registros de dispositivos.',
    stage2Title: 'Etapa 2 — API Backend (Node.js)',
    stage2Desc:
      'Servidor próprio autenticado para orquestrar instâncias, sessões, quotas e credenciais de provedor com segurança.',
    stage3Title: 'Etapa 3 — Infraestrutura Android real',
    stage3Desc:
      'Provisionamento de instâncias Android reais (ex.: Anbox Cloud ou Redroid) com CPU, RAM e armazenamento isolados.',
    stage4Title: 'Etapa 4 — Streaming WebRTC e controle remoto',
    stage4Desc:
      'Transmissão de tela com baixa latência no navegador (PC e celular) com toque, mouse, teclado e modo AFK 24/7.',
    stage5Title: 'Etapa 5 — Planos, limites e pagamentos',
    stage5Desc:
      'Medição de uso por plano, controle de recursos, pagamentos acessíveis e painel administrativo.',
    faqTitle: 'Perguntas frequentes',
    faqEyebrow: 'DÚVIDAS COMUNS',
    faq1Q: 'Já consigo abrir o Roblox no dispositivo criado agora?',
    faq1A:
      'Ainda não. Nesta Etapa 1 o painel cria apenas o registro seguro no banco de dados. Os celulares Android virtuais reais serão ativados nas Etapas 2, 3 e 4.',
    faq2Q: 'O modo AFK funciona com meu PC ou celular desligado?',
    faq2A:
      'Sim, esse é o objetivo principal da arquitetura: quando a infraestrutura Android estiver ativa (Etapa 3), o jogo rodará no servidor remoto independentemente do seu aparelho.',
    faq3Q: 'Outros usuários conseguem ver meus dispositivos?',
    faq3A:
      'Não. O banco PostgreSQL no Supabase usa Row Level Security (RLS), garantindo que cada conta leia e modifique apenas os próprios registros.',

    // Footer
    footerNote: 'Plataforma de Cloud Phone Android em desenvolvimento por etapas.',
  },
  en: {
    // Brand & Navigation
    brandTagline: 'YOUR CLOUD. YOUR GAME.',
    workspaceLabel: 'WORKSPACE',
    dashboard: 'Dashboard',
    overview: 'Overview',
    devices: 'Devices',
    usage: 'Usage',
    plans: 'Plans',
    settings: 'Profile & settings',
    settingsShort: 'Profile',
    support: 'Help & support',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    guestUser: 'Guest user',
    demoAccount: 'Demo mode',
    logout: 'Sign out',
    language: 'Language',

    // Auth
    authEyebrow: 'CLOUD PHONE PLATFORM',
    login: 'Sign in',
    signup: 'Create account',
    authSubtitle: 'Access your Android cloud devices right from your browser.',
    name: 'Full name',
    namePlaceholder: 'Your name',
    email: 'Email',
    emailPlaceholder: 'you@email.com',
    password: 'Password',
    passwordPlaceholder: 'At least 6 characters',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    haveAccount: 'Already have an account?',
    noAccount: "Don't have an account?",
    signIn: 'Open dashboard',
    createAccount: 'Create my account',
    signing: 'Please wait...',
    authError: 'Authentication failed. Check your details and try again.',
    authErrInvalidCredentials: 'Incorrect email or password. Please check your details and try again.',
    authErrEmailNotConfirmed: 'Please confirm your email address using the link we sent before signing in.',
    authErrUserExists: 'An account with this email already exists.',
    authErrRateLimit: 'Too many attempts. Please wait a moment and try again.',
    forgotPassword: 'Forgot password?',
    resetTitle: 'Reset password',
    resetSubtitle: 'Enter your email address to receive a password reset link.',
    sendResetLink: 'Send reset link',
    resetSent: 'If an account exists for that email, a password reset link has been sent.',
    backToLogin: 'Back to sign in',
    signUpSuccess:
      'Account created! If email confirmation is enabled in Supabase, check your inbox.',
    loadingSession: 'Checking session...',

    // Banners & Notices
    demoBannerTitle: 'Local demo mode',
    demoBannerHint:
      'No Supabase credentials found in .env.local. Changes only live in this browser session and do not create real Android VMs.',
    dismiss: 'Dismiss notice',
    deviceCreatedDemo: 'Device record added in local demo mode.',
    deviceCreatedCloud: 'Device record saved to your account.',
    deviceRenamed: 'Device name updated.',
    deviceDeleted: 'Device record deleted.',
    profileSaved: 'Profile updated successfully.',
    profileSavedDemo: 'Preferences updated locally in demo mode.',
    passwordUpdated: 'Password updated successfully.',

    // Overview
    overviewEyebrow: 'BRAZILIAN CLOUD / OVERVIEW',
    welcome: 'Welcome back',
    welcomeSubtitle:
      'Manage your Android Cloud Phone records and track your account status.',
    statTotal: 'Total devices',
    statTotalNote: 'Account records',
    statOnline: 'Devices online',
    statOnlineNote: 'Active right now',
    statHours: 'Time used',
    statHoursNote: 'Recorded sessions',
    statPlan: 'Current plan',
    statPlanValue: 'Development',
    statPlanNote: 'View upcoming plans',
    myDevices: 'My devices',
    myDevicesEyebrow: 'ANDROID INSTANCES',
    viewAll: 'Manage all',
    addDevice: 'Add device',
    emptyDevicesTitle: 'No devices registered yet',
    emptyDevicesHint:
      'Create your first Android Cloud Phone record. Real Android virtualization will be connected in upcoming phases.',
    createFirstDevice: 'Add your first device',
    recentActivity: 'Recent activity',
    recentActivityEyebrow: 'SESSION HISTORY',
    noActivity:
      'No remote sessions recorded yet. Your history will appear here once the Android infrastructure is connected.',
    securityTitle: 'Account-isolated environment',
    securityHint:
      'Each user can only access their own devices and sessions thanks to Supabase Row Level Security (RLS).',
    securityFoot: 'ACCOUNT ISOLATION (RLS) ENABLED',
    phaseBannerTitle: 'Phase 1 active — Dashboard & device record management',
    phaseBannerText:
      'In this phase you manage your account and device records. Real Android VM provisioning and WebRTC streaming arrive in Phases 2, 3, and 4.',

    // Devices Page
    devicesEyebrow: 'INSTANCE MANAGEMENT',
    devicesTitle: 'My devices',
    devicesSubtitle:
      'Create, rename, inspect, or remove your virtual Android device records.',
    searchPlaceholder: 'Search by device name...',
    filterAll: 'All',
    noMatchesTitle: 'No matching devices',
    noMatchesHint: 'Try clearing your search query or switching the status filter.',
    clearFilters: 'Clear filters',
    deviceSubLabel: 'Virtual Android record (no VM connected yet)',
    actionDetails: 'Details',
    actionRename: 'Rename',
    actionDelete: 'Delete',
    loadingDevices: 'Loading devices...',
    loadError: 'Could not load your devices right now.',
    mutationError: 'Could not complete the operation. Please try again.',

    // Modals
    modalEyebrow: 'ANDROID CLOUD',
    addModalTitle: 'New device',
    deviceNameLabel: 'Device name',
    deviceNamePlaceholder: 'e.g. Roblox AFK 01',
    deviceNameHint: 'Between 1 and 40 characters.',
    addModalNote:
      'In this phase, this only saves a device record in the database. No real Android VM is started yet.',
    cancel: 'Cancel',
    saving: 'Saving...',
    saveDevice: 'Create device',
    renameModalTitle: 'Rename device',
    saveChanges: 'Save changes',
    deleteModalTitle: 'Delete device',
    deleteModalWarning:
      'Are you sure you want to remove this device record? This action cannot be undone.',
    confirmDelete: 'Delete record',
    deleting: 'Deleting...',
    detailsModalTitle: 'Device details',
    detailId: 'Record ID',
    detailStatus: 'Current status',
    detailCreated: 'Created at',
    detailLastSeen: 'Last seen',
    detailInstance: 'Provider instance',
    detailNotProvisioned: 'Not provisioned yet (Phases 2–3)',
    detailNever: 'Never connected',
    detailRuntimeNote:
      'Remote control and 24/7 AFK execution will be enabled once the backend and Android runtime are integrated.',
    close: 'Close',

    // Status labels
    statusOffline: 'Offline',
    statusOnline: 'Online',
    statusProvisioning: 'Provisioning',
    statusConnecting: 'Connecting',
    statusStopping: 'Stopping',
    statusError: 'Error',

    // Usage Page
    usageEyebrow: 'CONSUMPTION & HISTORY',
    usageTitle: 'Usage & sessions',
    usageSubtitle:
      'Track real session history and accumulated runtime for your cloud devices.',
    usageSessionsCount: 'Total sessions',
    usageActiveNow: 'Active sessions',
    usageTotalTime: 'Total recorded time',
    usageMetricNote: 'Calculated from real session records',
    usageTableTitle: 'Session history',
    usageTableEyebrow: 'SUPABASE RECORDS',
    usageColDevice: 'Device',
    usageColStatus: 'Status',
    usageColStarted: 'Started',
    usageColEnded: 'Ended',
    usageEmptyTitle: 'No sessions recorded yet',
    usageEmptyHint:
      'We do not fabricate usage hours. Once the session backend (Phase 2) and streaming (Phase 4) are live, every AFK session will appear here.',
    unknownDevice: 'Removed device',
    sessionRequested: 'Requested',
    sessionStarting: 'Starting',
    sessionActive: 'Active',
    sessionStopping: 'Stopping',
    sessionCompleted: 'Completed',
    sessionFailed: 'Failed',

    // Plans Page
    plansEyebrow: 'TIER ARCHITECTURE',
    plansTitle: 'Upcoming plans',
    plansSubtitle:
      'Preview of affordable tiers designed to keep games like Roblox running AFK without keeping your PC or phone on.',
    plansNoticeTitle: 'No billing in this phase',
    plansNoticeText:
      'The platform is currently in free development. No real payments are active yet — the tiers below outline the target structure for Phase 5.',
    planBadgeSoon: 'Coming soon',
    planBadgePopular: 'AFK Focus',
    planCtaDisabled: 'Available in Phase 5',
    planFreeName: 'Free / Preview',
    planFreePrice: '$0',
    planFreeDesc: 'Explore the dashboard and test the platform during early development.',
    planStarterName: 'Starter AFK',
    planStarterPrice: 'TBD',
    planStarterDesc: 'Ideal for keeping 1 account running AFK on lighter games.',
    planGamerName: 'Gamer AFK',
    planGamerPrice: 'TBD',
    planGamerDesc: 'Extra memory and stability for long AFK sessions in Roblox games.',
    planProName: 'Multi-Instance Pro',
    planProPrice: 'TBD',
    planProDesc: 'Built for players managing multiple virtual Android devices at once.',
    planSpecDevices: 'Concurrent devices',
    planSpecMemory: 'Target RAM / vCPU',
    planSpecStorage: 'Dedicated storage',
    planSpecAfk: 'Cloud AFK mode',
    planSpecAfkVal: '24/7 remote (Phases 3–4)',
    planSpecAfkLimited: 'Limited test sessions',

    // Settings / Profile Page
    settingsEyebrow: 'ACCOUNT & PREFERENCES',
    settingsTitle: 'Profile & settings',
    settingsSubtitle:
      'Manage your display name, preferred language, and Brazilian Cloud account security.',
    profileCardTitle: 'Profile details',
    profileCardEyebrow: 'PERSONAL INFORMATION',
    displayNameLabel: 'Display name',
    displayNamePlaceholder: 'How you want to be addressed',
    accountEmailLabel: 'Account email',
    preferredLanguageLabel: 'Preferred language',
    saveProfile: 'Save profile',
    accountCardTitle: 'Session & security',
    accountCardEyebrow: 'SUPABASE AUTH',
    accountModeLabel: 'Connection mode',
    accountModeCloud: 'Connected to Supabase (RLS enabled)',
    accountModeDemo: 'Local demo mode (no backend)',
    accountIdLabel: 'User ID',
    accountCreatedLabel: 'Account created',
    passwordCardTitle: 'Change password',
    passwordCardEyebrow: 'ACCOUNT SECURITY',
    newPasswordLabel: 'New password',
    confirmPasswordLabel: 'Confirm new password',
    updatePassword: 'Update password',
    passwordMismatch: 'Passwords do not match.',
    passwordTooShort: 'New password must be at least 6 characters.',
    passwordDemoHint:
      'Connect a Supabase project in .env.local to enable password changes and real accounts.',
    signOutButton: 'Sign out',

    // Support Page
    supportEyebrow: 'HELP CENTER',
    supportTitle: 'Help & roadmap',
    supportSubtitle:
      'Understand the current status of Brazilian Cloud, our engineering roadmap, and answers to common questions.',
    roadmapTitle: 'Development phases',
    roadmapEyebrow: 'PROJECT TRANSPARENCY',
    stageDone: 'In progress / Current phase',
    stageNext: 'Up next',
    stagePlanned: 'Planned',
    stage1Title: 'Phase 1 — Dashboard & accounts',
    stage1Desc:
      'PT/EN UI, Supabase Auth with RLS, profile & settings, and full device record management.',
    stage2Title: 'Phase 2 — Backend API (Node.js)',
    stage2Desc:
      'Authenticated backend service to orchestrate instances, sessions, quotas, and provider secrets securely.',
    stage3Title: 'Phase 3 — Real Android infrastructure',
    stage3Desc:
      'Provisioning real virtual Android instances (e.g., Anbox Cloud or Redroid) with isolated CPU, RAM, and storage.',
    stage4Title: 'Phase 4 — WebRTC streaming & remote control',
    stage4Desc:
      'Low-latency browser video stream (desktop & mobile) with touch, mouse, keyboard, and 24/7 AFK operation.',
    stage5Title: 'Phase 5 — Plans, metering & billing',
    stage5Desc:
      'Usage metering per tier, resource controls, affordable payments, and admin panel.',
    faqTitle: 'Frequently asked questions',
    faqEyebrow: 'COMMON QUESTIONS',
    faq1Q: 'Can I launch Roblox on a created device right now?',
    faq1A:
      'Not yet. In Phase 1, creating a device only saves a secure database record. Real virtual Android devices come online in Phases 2, 3, and 4.',
    faq2Q: 'Will AFK mode work when my PC or phone is turned off?',
    faq2A:
      'Yes, that is the core goal of the architecture: once the Android runtime is active (Phase 3), the game runs remotely regardless of your local device.',
    faq3Q: 'Can other users view my devices?',
    faq3A:
      'No. Supabase PostgreSQL Row Level Security (RLS) ensures each account can only read and manage its own records.',

    // Footer
    footerNote: 'Android Cloud Phone platform built step by step.',
  },
} as const

export type TranslationSet = (typeof translations)[Language]

export function getDeviceStatusLabel(status: DeviceStatus, t: TranslationSet): string {
  const labels: Record<DeviceStatus, string> = {
    offline: t.statusOffline,
    online: t.statusOnline,
    provisioning: t.statusProvisioning,
    connecting: t.statusConnecting,
    stopping: t.statusStopping,
    error: t.statusError,
  }
  return labels[status]
}

export function getSessionStatusLabel(status: SessionStatus, t: TranslationSet): string {
  const labels: Record<SessionStatus, string> = {
    requested: t.sessionRequested,
    starting: t.sessionStarting,
    active: t.sessionActive,
    stopping: t.sessionStopping,
    completed: t.sessionCompleted,
    failed: t.sessionFailed,
  }
  return labels[status]
}

export function formatDateTime(iso: string | null, language: Language, fallback: string): string {
  if (!iso) return fallback
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return fallback
  return new Intl.DateTimeFormat(language === 'pt' ? 'pt-BR' : 'en-US', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}

export function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  if (hours === 0 && mins === 0) return '00h'
  if (hours === 0) return `${mins}m`
  if (mins === 0) return `${String(hours).padStart(2, '0')}h`
  return `${hours}h ${mins}m`
}
