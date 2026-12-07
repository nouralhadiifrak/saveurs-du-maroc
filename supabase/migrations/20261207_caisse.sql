-- Saveurs du Maroc · base de la caisse (synchronisée depuis la tablette, hors ligne d'abord)
-- Montants en centimes. Chaque ligne garde l'objet complet de la caisse dans "data" (jsonb),
-- avec quelques colonnes extraites pour les rapports et le futur ERP.

create schema if not exists private;

-- Comptes autorisés (ajoutés à la main : un compte = une tablette du restaurant)
create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  label text,
  created_at timestamptz not null default now()
);

create or replace function private.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where user_id = (select auth.uid()))
$$;
revoke all on function private.is_member() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_member() to authenticated;

create or replace function private.touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

create table public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.categories (
  id text primary key,
  position int not null default 0,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.products (
  id text primary key,
  category_id text,
  name text not null,
  price_cents int check (price_cents is null or price_cents >= 0),
  active boolean not null default true,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.orders (
  id text primary key,
  ticket_number int unique,
  status text not null check (status in ('open', 'paid', 'cancelled', 'void')),
  type text,
  table_number int,
  total_cents int,
  created_at timestamptz,
  paid_at timestamptz,
  z_id text,
  hash text,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.kitchen_tickets (
  id text primary key,
  order_id text,
  status text not null,
  created_at timestamptz,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.closures (
  id text primary key,
  number int unique not null,
  closed_at timestamptz not null,
  total_cents int,
  hash text,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create table public.audit_log (
  id text primary key,
  at timestamptz not null,
  role text,
  action text not null,
  detail text,
  created_at timestamptz not null default now()
);

create index on public.categories (updated_at);
create index on public.products (updated_at);
create index on public.orders (updated_at);
create index on public.orders (paid_at);
create index on public.kitchen_tickets (updated_at);
create index on public.kitchen_tickets (order_id);
create index on public.audit_log (at);

create trigger settings_touch before insert or update on public.settings for each row execute function private.touch();
create trigger categories_touch before insert or update on public.categories for each row execute function private.touch();
create trigger products_touch before insert or update on public.products for each row execute function private.touch();
create trigger orders_touch before insert or update on public.orders for each row execute function private.touch();
create trigger kitchen_touch before insert or update on public.kitchen_tickets for each row execute function private.touch();

-- Un ticket encaissé ne change plus ; seul le patron peut l'annuler avant la clôture Z.
create or replace function private.protect_orders() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.status in ('paid', 'cancelled') then
    if new.ticket_number is distinct from old.ticket_number
       or new.total_cents is distinct from old.total_cents
       or new.paid_at is distinct from old.paid_at
       or new.hash is distinct from old.hash
       or new.data -> 'items' is distinct from old.data -> 'items'
       or new.data -> 'payments' is distinct from old.data -> 'payments'
       or new.data -> 'totals' is distinct from old.data -> 'totals' then
      raise exception 'Ticket % déjà encaissé : modification interdite', old.ticket_number;
    end if;
    if new.status is distinct from old.status
       and not (old.status = 'paid' and new.status = 'cancelled' and old.z_id is null) then
      raise exception 'Ticket % : changement de statut interdit', old.ticket_number;
    end if;
    if old.z_id is not null and new.z_id is distinct from old.z_id then
      raise exception 'Ticket % déjà clôturé', old.ticket_number;
    end if;
  end if;
  return new;
end $$;
create trigger orders_protect before update on public.orders for each row execute function private.protect_orders();

-- Sécurité : RLS partout, accès réservé aux comptes de la table members.
alter table public.members enable row level security;
alter table public.settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.kitchen_tickets enable row level security;
alter table public.closures enable row level security;
alter table public.audit_log enable row level security;

revoke all on public.members, public.settings, public.categories, public.products, public.orders,
  public.kitchen_tickets, public.closures, public.audit_log from anon;
grant select on public.members to authenticated;
grant select, insert, update on public.settings, public.categories, public.products, public.kitchen_tickets to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert on public.closures, public.audit_log to authenticated;

create policy members_self on public.members for select to authenticated using (user_id = (select auth.uid()));

create policy settings_select on public.settings for select to authenticated using ((select private.is_member()));
create policy settings_insert on public.settings for insert to authenticated with check ((select private.is_member()));
create policy settings_update on public.settings for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));

create policy categories_select on public.categories for select to authenticated using ((select private.is_member()));
create policy categories_insert on public.categories for insert to authenticated with check ((select private.is_member()));
create policy categories_update on public.categories for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));

create policy products_select on public.products for select to authenticated using ((select private.is_member()));
create policy products_insert on public.products for insert to authenticated with check ((select private.is_member()));
create policy products_update on public.products for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));

create policy orders_select on public.orders for select to authenticated using ((select private.is_member()));
create policy orders_insert on public.orders for insert to authenticated with check ((select private.is_member()));
create policy orders_update on public.orders for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));
create policy orders_delete_open on public.orders for delete to authenticated using ((select private.is_member()) and status = 'open');

create policy kitchen_select on public.kitchen_tickets for select to authenticated using ((select private.is_member()));
create policy kitchen_insert on public.kitchen_tickets for insert to authenticated with check ((select private.is_member()));
create policy kitchen_update on public.kitchen_tickets for update to authenticated using ((select private.is_member())) with check ((select private.is_member()));

create policy closures_select on public.closures for select to authenticated using ((select private.is_member()));
create policy closures_insert on public.closures for insert to authenticated with check ((select private.is_member()));

create policy audit_select on public.audit_log for select to authenticated using ((select private.is_member()));
create policy audit_insert on public.audit_log for insert to authenticated with check ((select private.is_member()));
