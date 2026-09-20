-- ===== ENUMS =====
create type public.client_type as enum ('mariee','invitee');
create type public.appointment_status as enum ('en_attente','confirme','en_cours','termine','annule','no_show');
create type public.payment_type as enum ('acompte','paiement_complet');

-- ===== PROFILES =====
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile" on public.profiles for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- ===== SALON SETTINGS =====
create table public.salon_settings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  salon_name text not null default 'Glam Room',
  phone text,
  address text,
  instagram text,
  logo_url text,
  reminders_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id)
);
grant select, insert, update, delete on public.salon_settings to authenticated;
grant all on public.salon_settings to service_role;
alter table public.salon_settings enable row level security;
create policy "own salon" on public.salon_settings for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ===== CLIENTS =====
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  photo_url text,
  type public.client_type not null default 'invitee',
  wedding_date date,
  trial_date timestamptz,
  wedding_location text,
  guest_count integer,
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.clients to authenticated;
grant all on public.clients to service_role;
alter table public.clients enable row level security;
create policy "own clients" on public.clients for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ===== SERVICES =====
create table public.services (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  price numeric(10,2) not null default 0,
  duration_minutes integer not null default 60,
  active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.services to authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "own services" on public.services for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ===== APPOINTMENTS =====
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  price numeric(10,2) not null default 0,
  deposit numeric(10,2) not null default 0,
  remaining numeric(10,2) generated always as (greatest(price - deposit, 0)) stored,
  status public.appointment_status not null default 'en_attente',
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint deposit_not_greater check (deposit >= 0 and price >= 0 and deposit <= price)
);
create index appointments_date_idx on public.appointments (owner_id, appointment_date, start_time);
grant select, insert, update, delete on public.appointments to authenticated;
grant all on public.appointments to service_role;
alter table public.appointments enable row level security;
create policy "own appointments" on public.appointments for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ===== PAYMENTS =====
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  amount numeric(10,2) not null default 0,
  payment_type public.payment_type not null default 'acompte',
  payment_date date not null default current_date,
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;
create policy "own payments" on public.payments for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ===== INSPIRATION PHOTOS =====
create table public.inspiration_photos (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text,
  category text not null default 'autres',
  image_url text not null,
  storage_path text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.inspiration_photos to authenticated;
grant all on public.inspiration_photos to service_role;
alter table public.inspiration_photos enable row level security;
create policy "own photos" on public.inspiration_photos for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ===== BUSINESS HOURS =====
create table public.business_hours (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  opening_time time not null default '09:00',
  closing_time time not null default '18:00',
  is_open boolean not null default true,
  unique (owner_id, day_of_week)
);
grant select, insert, update, delete on public.business_hours to authenticated;
grant all on public.business_hours to service_role;
alter table public.business_hours enable row level security;
create policy "own hours" on public.business_hours for all to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- ===== updated_at trigger =====
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger t_clients_upd before update on public.clients for each row execute function public.touch_updated_at();
create trigger t_services_upd before update on public.services for each row execute function public.touch_updated_at();
create trigger t_appointments_upd before update on public.appointments for each row execute function public.touch_updated_at();
create trigger t_salon_upd before update on public.salon_settings for each row execute function public.touch_updated_at();

-- ===== NEW USER BOOTSTRAP + DEMO DATA =====
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := new.id;
  s_mariee uuid; s_brushing uuid; s_chignon uuid; s_beaute uuid;
  c_amel uuid; c_sarah uuid; c_lina uuid; c_yasmine uuid; c_nour uuid;
  a1 uuid; a2 uuid; a3 uuid; a4 uuid; a5 uuid;
  d integer;
begin
  insert into public.profiles (id, email, full_name)
  values (uid, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));

  insert into public.salon_settings (owner_id, salon_name, phone, address, instagram)
  values (uid, 'Glam Room', '+213 555 00 00 00', 'Alger, Algérie', '@glamroom');

  for d in 0..6 loop
    insert into public.business_hours (owner_id, day_of_week, opening_time, closing_time, is_open)
    values (uid, d, '09:00', '18:00', d <> 5);
  end loop;

  insert into public.services (owner_id, name, price, duration_minutes, is_demo) values
    (uid,'Coiffure Mariée',15000,90,true) returning id into s_mariee;
  insert into public.services (owner_id, name, price, duration_minutes, is_demo) values
    (uid,'Brushing',3000,45,true) returning id into s_brushing;
  insert into public.services (owner_id, name, price, duration_minutes, is_demo) values
    (uid,'Chignon',10000,60,true) returning id into s_chignon;
  insert into public.services (owner_id, name, price, duration_minutes, is_demo) values
    (uid,'Mise en beauté',8000,60,true) returning id into s_beaute;

  insert into public.clients (owner_id, full_name, phone, type, wedding_date, trial_date, wedding_location, guest_count, notes, is_demo)
  values (uid,'Amel Benali','+213661234567','mariee', current_date + 25, (current_date + 10)::timestamptz + interval '14 hours','Hôtel Renaissance',4,'Chignon bas, voile, couronne',true)
  returning id into c_amel;
  insert into public.clients (owner_id, full_name, phone, type, is_demo)
  values (uid,'Sarah Benali','+213662345678','invitee',true) returning id into c_sarah;
  insert into public.clients (owner_id, full_name, phone, type, wedding_date, wedding_location, guest_count, is_demo)
  values (uid,'Lina Khaldi','+213663456789','mariee', current_date + 60,'Salle des fêtes El Djazair',6,true) returning id into c_lina;
  insert into public.clients (owner_id, full_name, phone, type, is_demo)
  values (uid,'Yasmine Arabi','+213664567890','invitee',true) returning id into c_yasmine;
  insert into public.clients (owner_id, full_name, phone, type, is_demo)
  values (uid,'Nour Saidi','+213665678901','invitee',true) returning id into c_nour;

  insert into public.appointments (owner_id, client_id, service_id, appointment_date, start_time, end_time, price, deposit, status, notes, is_demo)
  values (uid,c_amel,s_mariee,current_date,'14:00','15:30',15000,10000,'confirme','Chignon bas + voile',true) returning id into a1;
  insert into public.appointments (owner_id, client_id, service_id, appointment_date, start_time, end_time, price, deposit, status, notes, is_demo)
  values (uid,c_sarah,s_brushing,current_date,'16:30','17:15',3000,0,'en_attente',null,true) returning id into a2;
  insert into public.appointments (owner_id, client_id, service_id, appointment_date, start_time, end_time, price, deposit, status, notes, is_demo)
  values (uid,c_lina,s_chignon,current_date + 1,'10:00','11:00',10000,5000,'confirme','Essai coiffure',true) returning id into a3;
  insert into public.appointments (owner_id, client_id, service_id, appointment_date, start_time, end_time, price, deposit, status, notes, is_demo)
  values (uid,c_yasmine,s_beaute,current_date + 2,'11:00','12:00',8000,3000,'en_attente',null,true) returning id into a4;
  insert into public.appointments (owner_id, client_id, service_id, appointment_date, start_time, end_time, price, deposit, status, notes, is_demo)
  values (uid,c_nour,s_brushing,current_date - 3,'09:30','10:15',3000,3000,'termine','Préparation à l''hôtel',true) returning id into a5;

  insert into public.payments (owner_id, appointment_id, client_id, amount, payment_type, payment_date, is_demo) values
    (uid,a1,c_amel,10000,'acompte',current_date,true),
    (uid,a3,c_lina,5000,'acompte',current_date,true),
    (uid,a4,c_yasmine,3000,'acompte',current_date - 1,true),
    (uid,a5,c_nour,3000,'paiement_complet',current_date - 3,true);

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();