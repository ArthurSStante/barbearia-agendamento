# Projeto: Sistema de agendamento – Barbearia Navalha (portfólio)

## Objetivo
Sistema onde o cliente agenda um horário sozinho e o dono da barbearia
gerencia a agenda num painel. Projeto fictício para portfólio, com o mesmo
visual da landing page Barbearia Navalha (preto, dourado e branco,
tipografia serifada nos títulos).

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase: banco Postgres e login do admin (Supabase Auth, e-mail e senha)
- Deploy na Vercel
- Fuso horário: America/Sao_Paulo em todas as datas

## Páginas
- /agendar – fluxo do cliente em 5 passos:
  serviço → barbeiro (ou "qualquer um") → dia e horário livre →
  nome e WhatsApp → confirmação, com botão para enviar o resumo pelo WhatsApp
- /admin/login – login do dono
- /admin – agenda do dia e da semana por barbeiro; confirmar, concluir ou
  cancelar; bloquear horários; editar serviços, preços e barbeiros

## Banco de dados (tabelas)
- services: id, name, price, duration_min, active
- barbers: id, name, specialty, active
- appointments: id, service_id, barber_id, customer_name, customer_phone,
  starts_at, ends_at, status (pending | confirmed | done | canceled)
- blocked_slots: id, barber_id, starts_at, ends_at, reason
- Horário de funcionamento: terça a sexta 09h–20h, sábado 08h–18h,
  domingo e segunda fechado (pode ficar numa constante no código)

## Regras de negócio (obrigatórias)
- Nunca dois agendamentos ativos com o mesmo barbeiro no mesmo horário.
  Garantir isso no banco (exclusion constraint), não só no front-end.
- Não aceitar data no passado nem fora do horário de funcionamento.
- Horários livres respeitam a duração do serviço, em intervalos de 15 min.
- Visitantes nunca podem ler nome ou telefone de outros clientes.
  Ativar Row Level Security em todas as tabelas. A consulta de horários
  ocupados é feita no servidor e devolve só início e fim, sem dados pessoais.
- Só usuários logados acessam /admin.
- A service_role key só pode ser usada no servidor, nunca no navegador.

## Regras de código
- Mobile first. Testar em 375px, 768px e 1440px.
- Componentes pequenos em src/components; lógica de horários em src/lib.
- Validar formulários (nome obrigatório, WhatsApp com DDD).
- Textos em português do Brasil.
- Comentários curtos explicando as partes menos óbvias, porque o dono do
  projeto é júnior e precisa entender e manter o código.
- Aviso discreto no rodapé: "Projeto fictício para portfólio –
  desenvolvido por Arthur Stante".
