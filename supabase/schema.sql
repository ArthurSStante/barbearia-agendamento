-- =====================================================================
-- Barbearia Navalha – schema do banco (Supabase / Postgres)
-- Rode este arquivo inteiro no Supabase → SQL Editor.
-- Pode rodar de novo sem quebrar nada: ele não apaga dados existentes.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. EXTENSÃO
-- btree_gist permite usar "=" em uuid dentro de um índice GiST.
-- Precisamos disso para a exclusion constraint (seção 3).
-- ---------------------------------------------------------------------
create extension if not exists btree_gist with schema extensions;


-- ---------------------------------------------------------------------
-- 2. TABELAS
-- ---------------------------------------------------------------------

-- Serviços oferecidos (corte, barba...). "active = false" esconde do cliente
-- sem apagar, para não quebrar agendamentos antigos que apontam para ele.
create table if not exists public.services (
  id           uuid primary key default gen_random_uuid(),
  name         text not null unique,
  price        numeric(10, 2) not null check (price >= 0),
  duration_min integer not null check (duration_min > 0),
  active       boolean not null default true
);

create table if not exists public.barbers (
  id        uuid primary key default gen_random_uuid(),
  name      text not null unique,
  specialty text,
  active    boolean not null default true
);

create table if not exists public.appointments (
  id             uuid primary key default gen_random_uuid(),
  service_id     uuid not null references public.services (id),
  barber_id      uuid not null references public.barbers (id),
  customer_name  text not null
                 check (char_length(btrim(customer_name)) between 2 and 80),
  -- Só dígitos, com DDD: 10 ou 11 dígitos (ex.: 11987654321).
  customer_phone text not null check (customer_phone ~ '^[0-9]{10,11}$'),
  -- timestamptz guarda o instante exato; a conversão para o horário de
  -- São Paulo é feita na hora de validar e de mostrar.
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  status         text not null default 'pending'
                 check (status in ('pending', 'confirmed', 'done', 'canceled')),
  created_at     timestamptz not null default now(),
  check (ends_at > starts_at)
);

-- Horários que o dono bloqueia (almoço, folga, médico...).
create table if not exists public.blocked_slots (
  id        uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.barbers (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at   timestamptz not null,
  reason    text,
  check (ends_at > starts_at)
);

-- Índices para deixar rápidas as buscas por dia/barbeiro.
create index if not exists appointments_starts_at_idx on public.appointments (starts_at);
create index if not exists blocked_slots_barber_time_idx on public.blocked_slots (barber_id, starts_at);


-- ---------------------------------------------------------------------
-- 3. EXCLUSION CONSTRAINT – nunca dois agendamentos no mesmo horário
-- Lê-se: "não pode existir outra linha com o MESMO barbeiro (=) cujo
-- intervalo de tempo SE SOBREPONHA (&&) a este", ignorando cancelados.
-- '[)' = o início conta e o fim não, então 10:00–10:40 e 10:40–11:20
-- podem coexistir (um termina exatamente quando o outro começa).
-- Mesmo que dois clientes cliquem ao mesmo tempo, o banco recusa o segundo.
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'appointments_no_overlap'
  ) then
    alter table public.appointments
      add constraint appointments_no_overlap
      exclude using gist (
        barber_id with =,
        tstzrange(starts_at, ends_at, '[)') with &&
      )
      where (status <> 'canceled');
  end if;
end $$;


-- ---------------------------------------------------------------------
-- 4. FUNÇÃO is_admin()
-- O admin é um usuário do Supabase Auth com app_metadata.role = 'admin'.
-- app_metadata só pode ser alterado pelo servidor/SQL, nunca pelo próprio
-- usuário. Assim, se alguém criar uma conta sozinho, NÃO vira admin.
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;


-- ---------------------------------------------------------------------
-- 5. VALIDAÇÃO DO AGENDAMENTO (trigger)
-- Roda automaticamente antes de cada INSERT/UPDATE em appointments.
-- Garante no banco as regras que o front-end também vai checar:
--   - serviço e barbeiro existem e estão ativos
--   - ends_at é calculado pela duração do serviço (o cliente não escolhe)
--   - não pode ser no passado
--   - começa em múltiplo de 15 min (09:00, 09:15, 09:30...)
--   - dentro do horário de funcionamento (horário de São Paulo)
--   - não cai em cima de um horário bloqueado
-- "security definer" = roda com permissão do dono da função, para conseguir
-- ler blocked_slots mesmo quando quem insere é um visitante sem acesso.
-- ---------------------------------------------------------------------
create or replace function public.validate_appointment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_duration   integer;
  v_local_start timestamp;  -- horário "de parede" em São Paulo
  v_local_end   timestamp;
  v_dow        integer;     -- dia da semana: 0 = domingo ... 6 = sábado
  v_open       time;
  v_close      time;
begin
  -- Em UPDATE que só muda o status (confirmar, concluir, cancelar),
  -- não revalida horário. Senão não daria para concluir um atendimento
  -- que já passou.
  if tg_op = 'UPDATE'
     and new.starts_at  = old.starts_at
     and new.barber_id  = old.barber_id
     and new.service_id = old.service_id then
    return new;
  end if;

  select s.duration_min into v_duration
  from public.services s
  where s.id = new.service_id and s.active;
  if v_duration is null then
    raise exception 'Serviço inválido ou inativo.';
  end if;

  if not exists (select 1 from public.barbers b where b.id = new.barber_id and b.active) then
    raise exception 'Barbeiro inválido ou inativo.';
  end if;

  new.ends_at := new.starts_at + make_interval(mins => v_duration);

  if new.starts_at <= now() then
    raise exception 'Não é possível agendar no passado.';
  end if;

  v_local_start := new.starts_at at time zone 'America/Sao_Paulo';
  v_local_end   := new.ends_at   at time zone 'America/Sao_Paulo';

  if extract(minute from v_local_start)::integer % 15 <> 0
     or extract(second from v_local_start) <> 0 then
    raise exception 'O horário deve começar em intervalos de 15 minutos.';
  end if;

  -- Mesmo horário de funcionamento da constante no código (src/lib).
  -- Se mudar lá, mude aqui também.
  v_dow := extract(dow from v_local_start)::integer;
  if v_dow between 2 and 5 then        -- terça a sexta
    v_open := '09:00'; v_close := '20:00';
  elsif v_dow = 6 then                 -- sábado
    v_open := '08:00'; v_close := '18:00';
  else                                 -- domingo e segunda
    raise exception 'A barbearia não abre neste dia.';
  end if;

  if v_local_start::time < v_open
     or v_local_end::date <> v_local_start::date
     or v_local_end::time > v_close then
    raise exception 'Horário fora do funcionamento da barbearia.';
  end if;

  if exists (
    select 1 from public.blocked_slots bs
    where bs.barber_id = new.barber_id
      and tstzrange(bs.starts_at, bs.ends_at, '[)')
          && tstzrange(new.starts_at, new.ends_at, '[)')
  ) then
    raise exception 'Este horário está bloqueado para o barbeiro.';
  end if;

  return new;
end;
$$;

drop trigger if exists appointments_validate on public.appointments;
create trigger appointments_validate
  before insert or update on public.appointments
  for each row execute function public.validate_appointment();


-- ---------------------------------------------------------------------
-- 6. HORÁRIOS OCUPADOS (sem dados pessoais)
-- Devolve só barbeiro, início e fim dos agendamentos ativos e bloqueios
-- num intervalo de datas. Nunca devolve nome nem telefone.
-- É assim que a tela /agendar descobre os horários livres, já que
-- visitantes não podem ler a tabela appointments diretamente.
-- ---------------------------------------------------------------------
create or replace function public.get_busy_slots(
  p_from      timestamptz,
  p_to        timestamptz,
  p_barber_id uuid default null   -- null = todos os barbeiros
)
returns table (barber_id uuid, starts_at timestamptz, ends_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select a.barber_id, a.starts_at, a.ends_at
  from public.appointments a
  where a.status <> 'canceled'
    and a.starts_at < p_to and a.ends_at > p_from
    and (p_barber_id is null or a.barber_id = p_barber_id)
  union all
  select b.barber_id, b.starts_at, b.ends_at
  from public.blocked_slots b
  where b.starts_at < p_to and b.ends_at > p_from
    and (p_barber_id is null or b.barber_id = p_barber_id)
  order by 2;
$$;

-- Por padrão qualquer um pode executar funções; deixamos explícito quem pode.
revoke all on function public.get_busy_slots(timestamptz, timestamptz, uuid) from public;
grant execute on function public.get_busy_slots(timestamptz, timestamptz, uuid) to anon, authenticated;
-- A função do trigger não deve ser chamada diretamente por ninguém.
revoke all on function public.validate_appointment() from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 7. ROW LEVEL SECURITY (RLS)
-- Com RLS ligado, a tabela começa FECHADA para todo mundo (exceto a
-- service_role, usada só no servidor). Cada "policy" abre uma porta
-- específica. "anon" = visitante; "authenticated" = usuário logado.
-- ---------------------------------------------------------------------
alter table public.services      enable row level security;
alter table public.barbers       enable row level security;
alter table public.appointments  enable row level security;
alter table public.blocked_slots enable row level security;

-- services: visitante vê só os ativos; admin vê e edita tudo.
drop policy if exists "Público lê serviços ativos" on public.services;
create policy "Público lê serviços ativos" on public.services
  for select to anon, authenticated
  using (active);

drop policy if exists "Admin gerencia serviços" on public.services;
create policy "Admin gerencia serviços" on public.services
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- barbers: mesma ideia dos serviços.
drop policy if exists "Público lê barbeiros ativos" on public.barbers;
create policy "Público lê barbeiros ativos" on public.barbers
  for select to anon, authenticated
  using (active);

drop policy if exists "Admin gerencia barbeiros" on public.barbers;
create policy "Admin gerencia barbeiros" on public.barbers
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- appointments: visitante só pode CRIAR (como "pending"), nunca ler,
-- alterar ou apagar. Por isso nome e telefone ficam protegidos.
drop policy if exists "Visitante cria agendamento pendente" on public.appointments;
create policy "Visitante cria agendamento pendente" on public.appointments
  for insert to anon, authenticated
  with check (status = 'pending');

drop policy if exists "Admin gerencia agendamentos" on public.appointments;
create policy "Admin gerencia agendamentos" on public.appointments
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- blocked_slots: só o admin. Visitantes enxergam os bloqueios apenas
-- como "ocupado", via get_busy_slots().
drop policy if exists "Admin gerencia bloqueios" on public.blocked_slots;
create policy "Admin gerencia bloqueios" on public.blocked_slots
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));


-- ---------------------------------------------------------------------
-- 7.1 PERMISSÕES (GRANT)
-- Projetos novos do Supabase não liberam as tabelas para a API sozinhos.
-- O GRANT diz QUAIS operações cada papel pode tentar; o RLS acima decide
-- QUAIS LINHAS ele alcança. As duas camadas precisam deixar passar.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

-- Visitante: lê serviços/barbeiros e cria agendamento (nada mais).
grant select on public.services, public.barbers to anon;
grant insert on public.appointments to anon;

-- Usuário logado: as policies só deixam o admin passar das portas públicas.
grant select, insert, update, delete
  on public.services, public.barbers, public.appointments, public.blocked_slots
  to authenticated;

-- service_role (só no servidor) ignora o RLS e precisa de acesso total.
grant all
  on public.services, public.barbers, public.appointments, public.blocked_slots
  to service_role;


-- ---------------------------------------------------------------------
-- 8. DADOS DE EXEMPLO (mesmos da landing page)
-- "on conflict do nothing" evita duplicar se rodar o arquivo de novo.
-- ---------------------------------------------------------------------
insert into public.services (name, price, duration_min) values
  ('Corte masculino',     60,  40),
  ('Barba completa',      45,  30),
  ('Corte + barba',       95,  70),
  ('Degradê na navalha',  70,  50),
  ('Barboterapia',        65,  40),
  ('Sobrancelha',         25,  15),
  ('Pezinho',             20,  15),
  ('Platinado / luzes',  180, 150)
on conflict (name) do nothing;

insert into public.barbers (name, specialty) values
  ('Rafael Moreira', 'Fundador · cortes clássicos'),
  ('Diego Santana',  'Degradê e desenhos'),
  ('Lucas Andrade',  'Barba e coloração')
on conflict (name) do nothing;


-- ---------------------------------------------------------------------
-- 9. TORNAR O SEU USUÁRIO ADMIN (rodar DEPOIS de criar o usuário)
-- Crie o usuário em Authentication → Users → Add user e depois rode só
-- este comando, trocando o e-mail. Ele está comentado de propósito.
-- ---------------------------------------------------------------------
-- update auth.users
-- set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
-- where email = 'seu-email@exemplo.com';
