-- Saveurs du Maroc : schéma Supabase pour la caisse (et plus tard l'ERP + commandes en ligne)
-- À exécuter dans Supabase > SQL Editor une fois le projet créé.
-- Montants en centimes (integer) pour éviter les erreurs d'arrondi.

create table settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Saveurs du Maroc',
  addr1 text, addr2 text, phone text, siret text, tva_num text, footer text,
  tables_count int not null default 10
);

create table staff (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  display_name text not null,
  role text not null check (role in ('patron', 'staff'))
);

create table categories (
  id text primary key,
  name text not null,
  goes_to_kitchen boolean not null default true,
  note text,
  position int not null default 0
);

create table products (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references categories(id),
  name text not null,
  description text,
  price_cents int not null check (price_cents >= 0),
  vat_takeaway numeric(4,1) not null default 10,   -- sur place : toujours 10 %
  options jsonb,                                   -- [{n:"Boisson", c:[["Café",0],["Thé",0]]}]
  active boolean not null default true,
  available_online boolean not null default false  -- pour les futures commandes en ligne
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  ticket_number int unique,                        -- attribué à l'encaissement, séquentiel
  channel text not null default 'caisse' check (channel in ('caisse', 'en_ligne', 'uber_eats')),
  type text not null check (type in ('place', 'emporter', 'livraison')),
  table_number int,
  client_name text,
  status text not null default 'open' check (status in ('open', 'paid', 'cancelled', 'void')),
  discount jsonb,
  total_cents int, total_ht_cents int, vat_breakdown jsonb,
  change_cents int default 0,
  created_by uuid references staff(id),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  cancel_reason text, cancelled_at timestamptz, cancelled_by uuid references staff(id),
  closure_id uuid,
  prev_hash text, hash text                        -- chaînage anti-modification
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id),
  name text not null,
  options_label text,
  note text,
  unit_price_cents int not null,
  qty int not null check (qty > 0),
  vat_takeaway numeric(4,1) not null default 10,
  goes_to_kitchen boolean not null default true,
  sent_to_kitchen boolean not null default false
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  method text not null check (method in ('cash', 'cb', 'tr', 'en_ligne')),
  amount_cents int not null,
  given_cents int,
  created_at timestamptz not null default now()
);

create table kitchen_tickets (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  label text not null,
  items jsonb not null,
  status text not null default 'new' check (status in ('new', 'prep', 'ready', 'done')),
  created_at timestamptz not null default now(),
  done_at timestamptz
);

create table closures (
  id uuid primary key default gen_random_uuid(),
  number int unique not null,
  closed_at timestamptz not null default now(),
  period_from timestamptz not null,
  first_ticket int, last_ticket int,
  stats jsonb not null,
  closed_by uuid references staff(id),
  prev_hash text, hash text
);
alter table orders add constraint orders_closure_fk foreign key (closure_id) references closures(id);

create table audit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  staff_id uuid references staff(id),
  action text not null,
  detail text
);

-- Sécurité : seuls les comptes du personnel accèdent aux données.
alter table settings enable row level security;
alter table staff enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table kitchen_tickets enable row level security;
alter table closures enable row level security;
alter table audit_log enable row level security;

create function is_staff() returns boolean language sql stable security definer set search_path = public as
  $$ select exists (select 1 from staff where user_id = auth.uid()) $$;
create function is_patron() returns boolean language sql stable security definer set search_path = public as
  $$ select exists (select 1 from staff where user_id = auth.uid() and role = 'patron') $$;

create policy staff_read on staff for select using (is_staff());
create policy cat_read on categories for select using (is_staff());
create policy cat_write on categories for all using (is_patron()) with check (is_patron());
create policy prod_read on products for select using (is_staff());
create policy prod_write on products for all using (is_patron()) with check (is_patron());
create policy settings_read on settings for select using (is_staff());
create policy settings_write on settings for update using (is_patron());
create policy orders_rw on orders for all using (is_staff()) with check (is_staff());
create policy items_rw on order_items for all using (is_staff()) with check (is_staff());
create policy pay_rw on payments for all using (is_staff()) with check (is_staff());
create policy kitchen_rw on kitchen_tickets for all using (is_staff()) with check (is_staff());
create policy closures_read on closures for select using (is_staff());
create policy closures_insert on closures for insert with check (is_patron());
create policy audit_insert on audit_log for insert with check (is_staff());
create policy audit_read on audit_log for select using (is_patron());

-- Un ticket encaissé ne peut plus être modifié (sauf annulation par le patron et rattachement à une clôture).
create function protect_paid_orders() returns trigger language plpgsql as $$
begin
  if old.status in ('paid', 'cancelled') then
    if new.total_cents is distinct from old.total_cents
       or new.ticket_number is distinct from old.ticket_number
       or new.hash is distinct from old.hash
       or new.paid_at is distinct from old.paid_at then
      raise exception 'Ticket % déjà encaissé : modification interdite', old.ticket_number;
    end if;
    if old.closure_id is not null and new.status is distinct from old.status then
      raise exception 'Ticket % déjà clôturé : annulation interdite', old.ticket_number;
    end if;
  end if;
  return new;
end $$;
create trigger orders_protect before update on orders for each row execute function protect_paid_orders();
create rule no_delete_paid as on delete to orders where old.status in ('paid', 'cancelled') do instead nothing;
