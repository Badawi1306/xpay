-- XPay prototype schema. Apply this in Supabase SQL Editor.
-- This project is a product prototype; credit decisions and real payment rails are not implemented.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  xpay_id text unique default ('XPY-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  spending_limit bigint not null default 2500000,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  transaction_code text not null unique,
  product_name text not null,
  product_category text not null default 'Game',
  amount bigint not null check (amount >= 0),
  installment_count integer not null check (installment_count in (2,3,4,6)),
  installment_amount bigint not null check (installment_amount >= 0),
  status text not null default 'confirmed' check (status in ('confirmed','pending','failed')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.installments (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  sequence integer not null,
  due_date date not null,
  amount bigint not null check (amount >= 0),
  status text not null default 'scheduled' check (status in ('scheduled','paid','overdue')),
  created_at timestamptz not null default now(),
  unique(transaction_id, sequence)
);

create table if not exists public.user_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  reminders_enabled boolean not null default true,
  monthly_spending_cap bigint not null default 1000000,
  updated_at timestamptz not null default now()
);

create index if not exists transactions_user_created_idx
  on public.transactions (user_id, created_at desc);
create index if not exists installments_user_due_idx
  on public.installments (user_id, due_date);

create schema if not exists private;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $xpay$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$xpay$;

revoke all on function private.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure private.handle_new_user();

alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.installments enable row level security;
alter table public.user_preferences enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "Users read own transactions" on public.transactions;
create policy "Users read own transactions" on public.transactions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create own transactions" on public.transactions;
create policy "Users create own transactions" on public.transactions for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users read own installments" on public.installments;
create policy "Users read own installments" on public.installments for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users create own installments" on public.installments;
create policy "Users create own installments" on public.installments for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users read own preferences" on public.user_preferences;
create policy "Users read own preferences" on public.user_preferences for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users update own preferences" on public.user_preferences;
create policy "Users update own preferences" on public.user_preferences for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Explicit browser-role grants; RLS policies above still scope each row to its owner.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.transactions to authenticated;
grant select, insert on public.installments to authenticated;
grant select, update on public.user_preferences to authenticated;


-- Atomically record a prototype checkout and its repayment schedule.
-- This is a demo ledger only; it does not initiate a real payment or credit decision.
create or replace function public.create_xpay_transaction(
  p_transaction_code text,
  p_product_name text,
  p_product_category text,
  p_amount bigint,
  p_installment_count integer,
  p_installment_amount bigint,
  p_metadata jsonb default '{}'::jsonb
)
returns public.transactions
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_transaction public.transactions;
  v_first_due date;
  v_sequence integer;
  v_due_amount bigint;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if p_installment_count not in (2, 3, 4, 6) then
    raise exception 'Unsupported installment count';
  end if;
  if p_amount < 0 or p_installment_amount < 0 then
    raise exception 'Amount cannot be negative';
  end if;

  insert into public.transactions (
    user_id, transaction_code, product_name, product_category,
    amount, installment_count, installment_amount, status, metadata
  ) values (
    v_user_id, p_transaction_code, p_product_name, coalesce(p_product_category, 'Game'),
    p_amount, p_installment_count, p_installment_amount, 'confirmed', coalesce(p_metadata, '{}'::jsonb)
  ) returning * into v_transaction;

  -- The design's sample repayment schedule uses the 11th of the month.
  v_first_due := (date_trunc('month', current_date) + interval '10 days')::date;
  if v_first_due <= current_date then
    v_first_due := (v_first_due + interval '1 month')::date;
  end if;

  for v_sequence in 1..p_installment_count loop
    v_due_amount := case
      when v_sequence < p_installment_count then p_installment_amount
      else p_amount - (p_installment_amount * (p_installment_count - 1))
    end;
    insert into public.installments (
      transaction_id, user_id, sequence, due_date, amount, status
    ) values (
      v_transaction.id, v_user_id, v_sequence,
      (v_first_due + make_interval(months => v_sequence - 1))::date,
      greatest(v_due_amount, 0), 'scheduled'
    );
  end loop;

  return v_transaction;
end;
$$;

revoke all on function public.create_xpay_transaction(text, text, text, bigint, integer, bigint, jsonb) from public, anon;
grant execute on function public.create_xpay_transaction(text, text, text, bigint, integer, bigint, jsonb) to authenticated;
