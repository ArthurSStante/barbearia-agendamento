# Barbearia Navalha – Sistema de agendamento

Sistema de agendamento online para uma barbearia: o **cliente marca o horário sozinho** em poucos toques e o **dono gerencia a agenda** num painel protegido por login.

**🔗 Site no ar:** <https://barbearia-agendamento-topaz.vercel.app>

| Página | Link |
|---|---|
| Agendamento do cliente | [/agendar](https://barbearia-agendamento-topaz.vercel.app/agendar) |
| Painel do dono (pede login) | [/admin](https://barbearia-agendamento-topaz.vercel.app/admin) |

> **Projeto fictício para portfólio** – desenvolvido por Arthur Stante. A barbearia não existe; os dados de serviços e barbeiros são de exemplo. Ele segue o mesmo visual da landing page Barbearia Navalha (preto, dourado e branco, títulos com fonte serifada).

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como funciona a segurança](#como-funciona-a-segurança)
- [Regras de negócio](#regras-de-negócio)
- [Como rodar localmente](#como-rodar-localmente)
- [Scripts](#scripts)
- [Testes](#testes)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Caminho de um agendamento](#caminho-de-um-agendamento)
- [Deploy na Vercel](#deploy-na-vercel)

---

## Funcionalidades

### Cliente – `/agendar`

Fluxo em 5 passos, pensado primeiro para o celular:

1. **Serviço** – lista com preço e duração.
2. **Barbeiro** – um específico ou **"qualquer um"** (mostra mais horários livres e sorteia entre os barbeiros disponíveis).
3. **Dia e horário** – só dias de funcionamento nos próximos 14 dias; horários livres de 15 em 15 min, separados em manhã, tarde e noite.
4. **Nome e WhatsApp** – validação na hora (nome obrigatório, WhatsApp com DDD e máscara `(11) 98765-4321`).
5. **Confirmação** – resumo do agendamento e botão para **enviar o resumo pelo WhatsApp** da barbearia.

Se duas pessoas tentarem o mesmo horário ao mesmo tempo, a segunda é avisada e volta para a lista atualizada.

### Dono – `/admin`

- **Login** com e-mail e senha (`/admin/login`). Só entra quem foi marcado como admin no banco.
- **Agenda do dia ou da semana**, com uma coluna por barbeiro, filtro por barbeiro e total previsto do dia.
- **Confirmar, concluir ou cancelar** agendamentos (cancelar libera o horário para outros clientes).
- **Bloquear horários** (almoço, folga…) de um barbeiro ou de todos; avisa se já houver clientes no período.
- **Editar serviços, preços e barbeiros**, criar novos e ativar/desativar (sem apagar o histórico).

---

## Tecnologias

| Camada | Ferramenta |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions, Cache Components, Proxy) |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS 4 |
| Banco de dados | [Supabase](https://supabase.com) (Postgres) |
| Login | Supabase Auth (e-mail e senha) com `@supabase/ssr` |
| Testes | [Vitest](https://vitest.dev) |
| Deploy | Vercel |

Todas as datas usam o fuso **America/Sao_Paulo**, mesmo com o servidor rodando em UTC.

---

## Como funciona a segurança

O navegador nunca é tratado como confiável. Cada regra importante é garantida em **três camadas**:

```
NAVEGADOR                  SERVIDOR (Next.js)                 BANCO (Supabase)
validação para a UX   ──►  Server Actions validam de novo ──►  GRANT + RLS + trigger + constraint
```

- **Row Level Security (RLS) em todas as tabelas.** O visitante só lê serviços e barbeiros ativos e só pode **criar** agendamentos como "pendente". Ele **nunca** lê nome ou telefone de outros clientes.
- **Horários ocupados sem dados pessoais.** A função `get_busy_slots` devolve só barbeiro, início e fim.
- **Painel protegido em camadas:** o `src/proxy.ts` (o antigo *middleware*) barra quem não é admin; `requireAdmin()` confere de novo em cada página e ação; e o RLS só libera os dados para quem tem `app_metadata.role = "admin"`.
- **Sem `service_role` no app.** O site usa só a chave pública + a sessão do usuário; quem decide o que cada um pode ver é o banco. A `service_role` key nunca vai para o navegador.
- **Papel de admin à prova de usuário.** O `app_metadata` só pode ser alterado por SQL/servidor, então criar uma conta não dá acesso ao painel.

---

## Regras de negócio

Garantidas no banco (trigger `validate_appointment` e constraints), não só na tela:

- **Nunca dois agendamentos ativos com o mesmo barbeiro no mesmo horário** – *exclusion constraint* com `tstzrange` (`appointments_no_overlap`).
- Não aceita **data no passado** nem **fora do horário de funcionamento**.
- Horários começam em **intervalos de 15 min** e o fim é calculado pela **duração do serviço** (o cliente não escolhe).
- Não aceita horário que caia num **bloqueio**.
- Status segue um fluxo fixo: `pending → confirmed → done`, e `pending/confirmed → canceled`.

**Horário de funcionamento** (em `src/lib/business-hours.ts` e repetido no trigger do banco):

| Dia | Horário |
|---|---|
| Terça a sexta | 09h às 20h |
| Sábado | 08h às 18h |
| Domingo e segunda | Fechado |

---

## Como rodar localmente

### Pré-requisitos

- Node.js 20.9 ou mais novo (desenvolvido com Node 24)
- Uma conta gratuita no [Supabase](https://supabase.com)

### 1. Clonar e instalar

```bash
git clone https://github.com/ArthurSStante/barbearia-agendamento.git
cd barbearia-agendamento
npm install
```

### 2. Criar o banco no Supabase

1. Crie um projeto no Supabase.
2. Abra **SQL Editor → New query**, cole todo o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
   Isso cria as tabelas, a exclusion constraint, o trigger, as policies de RLS, as permissões e os dados de exemplo (8 serviços e 3 barbeiros).
   O arquivo pode ser rodado de novo sem apagar dados.
3. Confira em **Table Editor** as tabelas `services`, `barbers`, `appointments` e `blocked_slots`.

### 3. Configurar as variáveis de ambiente

```bash
cp .env.local.example .env.local
```

Preencha com os dados de **Project Settings → API** do Supabase:

| Variável | Onde é usada |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (anon / publishable). Pode ir para o navegador: o RLS protege as tabelas. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Opcional:** o app não usa hoje; fica reservada para scripts de manutenção no servidor. **Nunca** use o prefixo `NEXT_PUBLIC_` nela. |
| `APP_TIMEZONE` | **Opcional:** só referência. O fuso usado pelo código é a constante `TIMEZONE` em `src/lib/business-hours.ts`. |

### 4. Criar o usuário admin

1. No Supabase, vá em **Authentication → Users → Add user → Create new user**, informe e-mail e senha e marque **Auto Confirm User**.
2. No **SQL Editor**, marque esse usuário como admin (troque o e-mail):

   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
   where email = 'seu-email@exemplo.com';
   ```

   Deve aparecer **"1 row affected"**.
3. Recomendado: em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up**.

### 5. Rodar

```bash
npm run dev
```

- Cliente: <http://localhost:3000/agendar>
- Painel: <http://localhost:3000/admin>

---

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento em `localhost:3000` |
| `npm run build` | Build de produção |
| `npm start` | Roda o build de produção |
| `npm run lint` | Verifica o código com ESLint |
| `npm test` | Roda os testes uma vez |
| `npm run test:watch` | Roda os testes e repete a cada alteração |

---

## Testes

A lógica que não depende do banco fica em `src/lib` como **funções puras**, testadas com Vitest (32 testes):

| Arquivo | O que é testado |
|---|---|
| `slots.test.ts` | Horário já ocupado, serviço que não cabe antes do fechamento, data no passado, dia fechado, horário bloqueado, "qualquer um", fuso de São Paulo |
| `customer.test.ts` | Validação de nome e WhatsApp com DDD, máscara e remoção do `+55` |
| `agenda-range.test.ts` | Períodos de dia e semana do painel |
| `appointment-status.test.ts` | Mudanças de status permitidas |
| `admin-forms.test.ts` | Formulários de serviço, barbeiro e bloqueio |

```bash
npm test
```

---

## Estrutura de pastas

```
supabase/
  schema.sql              Banco completo: tabelas, constraint, trigger, RLS, permissões e dados de exemplo
src/
  proxy.ts                Protege /admin (no Next 16 o "middleware" se chama proxy)
  app/
    layout.tsx            Fontes, cabeçalho e rodapé de todas as páginas
    globals.css           Paleta da marca (preto, dourado, creme)
    agendar/              Página do cliente + Server Actions (horários livres e criar agendamento)
    admin/                Painel + Server Actions (status, bloqueios, serviços, barbeiros, sair)
    admin/login/          Tela e ação de login
  components/
    booking/              Um componente por passo do agendamento + BookingFlow (o "cérebro")
    admin/                Abas, agenda, bloqueios, formulários de serviço e barbeiro
    ui/                   Classes de botão e de campo de formulário
  lib/
    slots.ts              Cálculo dos horários livres (função pura)
    dates.ts              Conversões de fuso para São Paulo
    business-hours.ts     Horário de funcionamento e intervalo de 15 min
    customer.ts           Validação e máscara do nome e WhatsApp
    appointment-status.ts Fluxo de status
    agenda-range.ts       Período da agenda (dia/semana)
    admin-forms.ts        Validação dos formulários do painel
    catalog.ts            Leituras públicas (serviços, barbeiros, horários ocupados)
    admin-data.ts         Leituras do painel
    auth.ts               requireAdmin()
    supabase/             Clientes do Supabase (público, com sessão e para o proxy)
```

---

## Caminho de um agendamento

1. **`/agendar`** busca serviços e barbeiros ativos no servidor (chave pública + RLS).
2. O cliente escolhe serviço e barbeiro (só estado no navegador).
3. No passo 3, a Server Action `fetchAvailableSlots` chama `get_busy_slots` no banco (só horários) e calcula os horários livres com `getAvailableSlots`.
4. No passo 4, o formulário é validado no navegador e a Server Action `createBooking` **valida tudo de novo**, confere se o horário **ainda** está livre e, em "qualquer um", sorteia um barbeiro livre.
5. O `insert` passa pelo **GRANT**, pelo **RLS** (só `pending`), pelo **trigger** (passado, funcionamento, 15 min, bloqueio, calcula o fim) e pela **exclusion constraint** (sem sobreposição). Se outro cliente pegou o horário antes, o banco recusa e a tela volta para o passo 3.
6. O cliente vê a confirmação e pode enviar o resumo pelo WhatsApp.
7. No **`/admin`**, o proxy e o `requireAdmin()` conferem o login; o RLS libera nome e telefone só para o admin, e o agendamento aparece na coluna do barbeiro como **Aguardando**, pronto para ser confirmado.

---

## Deploy na Vercel

1. Importe o repositório em [vercel.com/new](https://vercel.com/new).
2. Em **Environment Variables**, cadastre `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   Só as duas `NEXT_PUBLIC_…` são necessárias, com o tipo **Config** (a Vercel não aceita o tipo *Secret* com o prefixo `NEXT_PUBLIC_`, que já é público por definição). Não envie a `SUPABASE_SERVICE_ROLE_KEY`.
3. Faça o deploy. O banco continua no Supabase; nada muda no `schema.sql`.
4. Se cadastrar ou trocar variáveis depois, faça um **Redeploy**: valores `NEXT_PUBLIC_…` são gravados durante o build.

Versão publicada: <https://barbearia-agendamento-topaz.vercel.app>

---

**Projeto fictício para portfólio – desenvolvido por Arthur Stante.**
[Ver portfólio](https://meu-portfolio-eta-ten.vercel.app/)
