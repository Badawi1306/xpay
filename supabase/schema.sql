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


-- Monthly installment repayment ledger for the XPay prototype.
alter table public.installments
  add column if not exists paid_at timestamptz,
  add column if not exists payment_method text,
  add column if not exists payment_reference text;

create table if not exists public.installment_payments (
  id uuid primary key default gen_random_uuid(),
  installment_id uuid not null references public.installments(id) on delete cascade,
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount bigint not null check (amount >= 0),
  payment_method text not null check (payment_method in (
    'qris','bca_va','mandiri_va','bri_va','bsi_va','bni_va',
    'bank_jago','neobank','permata_va','gopay','dana'
  )),
  payment_reference text not null unique,
  status text not null default 'demo_paid' check (status in ('demo_paid')),
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists installment_payments_user_paid_idx
  on public.installment_payments (user_id, paid_at desc);
create index if not exists installment_payments_installment_idx
  on public.installment_payments (installment_id, paid_at desc);

alter table public.installment_payments enable row level security;

drop policy if exists "Users read own installment payments" on public.installment_payments;
create policy "Users read own installment payments"
  on public.installment_payments for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users create own installment payments" on public.installment_payments;
create policy "Users create own installment payments"
  on public.installment_payments for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own installments for payment" on public.installments;
create policy "Users update own installments for payment"
  on public.installments for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke update on public.installments from authenticated;
grant update (status, paid_at, payment_method, payment_reference)
  on public.installments to authenticated;

grant usage on schema public to authenticated;
grant select, insert on public.installment_payments to authenticated;

create or replace function public.pay_xpay_installment(
  p_installment_id uuid,
  p_payment_method text
)
returns public.installment_payments
language plpgsql
security invoker
set search_path = ''
as $xpay$
declare
  v_user_id uuid := auth.uid();
  v_installment public.installments;
  v_payment public.installment_payments;
  v_reference text;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_payment_method not in (
    'qris','bca_va','mandiri_va','bri_va','bsi_va','bni_va',
    'bank_jago','neobank','permata_va','gopay','dana'
  ) then
    raise exception 'Unsupported payment method';
  end if;

  select *
    into v_installment
    from public.installments
   where id = p_installment_id
     and user_id = v_user_id
   for update;

  if not found then
    raise exception 'Installment not found';
  end if;

  if v_installment.status = 'paid' then
    raise exception 'This installment has already been paid';
  end if;

  if v_installment.status not in ('scheduled','overdue') then
    raise exception 'This installment cannot be paid';
  end if;

  v_reference := 'XPY-DEMO-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));

  update public.installments
     set status = 'paid',
         paid_at = now(),
         payment_method = p_payment_method,
         payment_reference = v_reference
   where id = p_installment_id
     and user_id = v_user_id;

  insert into public.installment_payments (
    installment_id, transaction_id, user_id, amount,
    payment_method, payment_reference, status, paid_at
  ) values (
    v_installment.id, v_installment.transaction_id, v_user_id, v_installment.amount,
    p_payment_method, v_reference, 'demo_paid', now()
  )
  returning * into v_payment;

  return v_payment;
end;
$xpay$;

revoke all on function public.pay_xpay_installment(uuid, text) from public, anon;
grant execute on function public.pay_xpay_installment(uuid, text) to authenticated;
