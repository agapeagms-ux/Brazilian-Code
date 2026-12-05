# Brazilian Cloud

Plataforma web de **Cloud Phone Android** (PT-BR / EN) focada em jogos AFK como Roblox, construída por etapas com **React, TypeScript, Vite e Supabase**.

---

## Status atual — Etapa 1 concluída (Dashboard & Contas)

### O que está implementado
- **Identidade visual Brazilian Cloud** (dark gaming roxo, azul e preto) totalmente responsiva para PC e celular.
- **Interface bilíngue (PT-BR / EN)** com persistência no `localStorage` e sincronização com `profiles.preferred_language` no Supabase.
- **Autenticação completa com Supabase Auth**: cadastro, login, logout, persistência de sessão e alteração de senha.
- **Modo demonstração local** automático quando `.env.local` não está configurado.
- **Navegação completa do painel**:
  - **Visão geral**: métricas reais da conta, atalhos rápidos, resumo de dispositivos e histórico real de sessões.
  - **Dispositivos**: busca, filtro por status, criação com trava contra duplo clique, renomeação, exclusão com confirmação e modal de detalhes.
  - **Uso**: leitura real da tabela `sessions` do Supabase (sem horas fictícias).
  - **Planos**: prévia dos futuros planos AFK (sem pagamentos nesta etapa).
  - **Perfil e configurações**: edição de nome de exibição, idioma preferido, dados de segurança da sessão e alteração de senha.
  - **Ajuda e suporte**: transparência do roadmap (Etapas 1–5) e perguntas frequentes.
- **Banco de dados seguro (`supabase/schema.sql`)**: tabelas `profiles`, `devices` e `sessions` com **RLS** e trigger que impede o navegador de alterar colunas gerenciadas pelo servidor (`status`, `provider_instance_id`, `last_seen_at`).

### Limites transparentes desta etapa
- Criar um dispositivo salva apenas o registro na sua conta.
- Ainda **não existe** máquina Android virtual ligada nem streaming WebRTC (Etapas 2, 3 e 4).
- Nenhum pagamento está ativo nesta etapa (Etapa 5).

---

## Estrutura de pastas

```text
brazilian-cloud/
├── index.html                  # HTML principal
├── package.json                # Dependências e scripts Vite/TypeScript
├── vercel.json                 # Configuração SPA para deploy gratuito na Vercel
├── vite.config.ts              # Configuração do Vite
├── .env.example                # Modelo de variáveis de ambiente
├── supabase/
│   └── schema.sql              # Tabelas, políticas RLS e triggers de segurança
└── src/
    ├── main.tsx                # Ponto de entrada React
    ├── App.tsx                 # Orquestrador principal do painel
    ├── styles.css              # CSS completo e responsivo
    ├── lib/
    │   └── supabase.ts         # Cliente Supabase
    ├── types/
    │   └── database.ts         # Tipos TypeScript (Profile, CloudDevice, DeviceSession)
    ├── i18n/
    │   └── translations.ts     # Traduções PT-BR e EN + formatadores
    ├── hooks/
    │   ├── useAuth.ts          # Sessão, perfil e segurança
    │   ├── useDevices.ts       # CRUD de dispositivos e leitura de sessões
    │   └── useLanguage.ts      # Idioma persistido
    ├── components/             # Sidebar, Topbar, StatCard, StatusBadge, DeviceRow e Modais
    └── pages/                  # Auth, Overview, Devices, Usage, Plans, Settings, Support
```

---

## Como colocar no GitHub e publicar grátis (Vercel)

### Opção 1 — Subir para o GitHub direto pelo navegador (sem precisar instalar Git)
1. Crie uma conta (ou faça login) em [github.com](https://github.com).
2. Clique em **New repository** (Novo repositório), dê o nome `brazilian-cloud` e clique em **Create repository**.
3. Na tela do repositório vazio, clique em **uploading an existing file**.
4. Arraste todos os arquivos e pastas de dentro de `brazilian-cloud/` (exceto `node_modules` ou `.env.local`, caso existam) e clique em **Commit changes**.

### Opção 2 — Subir via Git (quando tiver Git instalado no PC)
```bash
cd brazilian-cloud
git init
git add .
git commit -m "Etapa 1: Dashboard Brazilian Cloud completo"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/brazilian-cloud.git
git push -u origin main
```

### Publicar online gratuitamente na Vercel (com build automático)
1. Acesse [vercel.com](https://vercel.com) e entre com sua conta do **GitHub**.
2. Clique em **Add New → Project** e importe o repositório `brazilian-cloud`.
3. O framework **Vite** será detectado automaticamente (`npm run build` / saída `dist`).
4. *(Opcional — para contas reais)* Em **Environment Variables**, adicione:
   - `VITE_SUPABASE_URL` = URL do seu projeto Supabase
   - `VITE_SUPABASE_ANON_KEY` = chave `anon` / `publishable` do Supabase
   - **Nunca coloque a chave `service_role` no frontend ou em variáveis `VITE_`.**
5. Clique em **Deploy**. A Vercel compila tudo na nuvem e entrega o link HTTPS pronto para PC e celular!

---

## Como conectar o Supabase

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra **SQL Editor**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Vá em **Project Settings → API** e copie a **Project URL** e a chave pública (`anon` / `publishable`).
4. Localmente, copie `.env.example` para `.env.local` e preencha os valores (ou configure na Vercel).

## Rodar localmente (requer Node.js 20.19+ ou 22+)

```bash
npm install
npm run dev
```

Build de produção:
```bash
npm run build
```

---

## Próximas etapas
- **Etapa 2**: Backend API (Node.js) integrado ao Supabase (`service_role` apenas no servidor) para gerenciar ciclo de vida de instâncias e sessões.
- **Etapa 3**: Infraestrutura Android real (Anbox Cloud / Redroid) com isolamento de CPU, RAM e armazenamento.
- **Etapa 4**: Streaming WebRTC + controle remoto (toque, mouse, teclado) no navegador.
- **Etapa 5**: Planos, limites de tempo AFK, pagamentos e painel administrativo.
