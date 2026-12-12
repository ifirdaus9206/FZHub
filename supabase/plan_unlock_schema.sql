-- ============================================================================
-- FZHub Auto-Unlock Schema (ToyyibPay -> Supabase profiles.plan_id)
-- Jalankan sekali di Supabase SQL Editor (https://supabase.com/dashboard)
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  plan_id text not null default 'free',
  plan_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  bill_code text unique not null,
  order_ref text,
  email text not null,
  customer_name text,
  phone text,
  project_id uuid,
  plan_id text not null,
  plan_label text,
  amount_sen integer not null check (amount_sen > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  toyyibpay_ref text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_payment_orders_email_status on public.payment_orders (lower(email), status);

-- Keselamatan RLS: pengguna hanya boleh BACA profil sendiri (TIDAK boleh ubah plan_id sendiri!)
alter table public.profiles enable row level security;
alter table public.payment_orders enable row level security;

drop policy if exists "users_read_own_profile" on public.profiles;
create policy "users_read_own_profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Trigger automatik: apabila pelanggan daftar akaun baru di Fz AI / Affiliate,
-- cipta baris profiles & terus buka plan_id jika mereka sudah bayar di fzhab.online!
create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_paid_plan text;
begin
  select po.plan_id
    into v_paid_plan
  from public.payment_orders po
  where lower(po.email) = lower(new.email)
    and po.status = 'paid'
  order by po.paid_at desc nulls last, po.created_at desc
  limit 1;

  insert into public.profiles (id, email, full_name, plan_id)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(v_paid_plan, 'free')
  )
  on conflict (id) do update
    set email = excluded.email,
        plan_id = case
          when excluded.plan_id <> 'free' then excluded.plan_id
          else public.profiles.plan_id
        end,
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_fz_profile on auth.users;
create trigger on_auth_user_created_fz_profile
  after insert on auth.users
  for each row execute function public.handle_new_user_profile();
