-- Run in Supabase SQL Editor to enable the public partner directory and private legacy submission history.

create table if not exists public.portfolio_partners (
    id uuid primary key default gen_random_uuid(),
    name text not null check (char_length(btrim(name)) between 2 and 120),
    category text check (category is null or char_length(category) <= 80),
    translations jsonb not null default '{}'::jsonb,
    website_url text check (
        website_url is null
        or (char_length(website_url) <= 500 and website_url ~* '^https?://')
    ),
    description text not null default '' check (char_length(description) <= 500),
    logo_url text,
    sort_order integer not null default 0 check (sort_order between 0 and 9999),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create unique index if not exists portfolio_partners_name_unique
    on public.portfolio_partners (lower(btrim(name)));

create index if not exists portfolio_partners_public_order
    on public.portfolio_partners (is_active, sort_order, name);

create table if not exists public.portfolio_partnership_submissions (
    id uuid primary key default gen_random_uuid(),
    organization text not null check (char_length(btrim(organization)) between 2 and 120),
    contact_name text not null check (char_length(btrim(contact_name)) between 2 and 100),
    email text not null check (
        char_length(email) <= 254
        and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    ),
    whatsapp text check (whatsapp is null or char_length(whatsapp) <= 40),
    website_url text check (
        website_url is null
        or (char_length(website_url) <= 500 and website_url ~* '^https?://')
    ),
    partnership_type text not null check (char_length(btrim(partnership_type)) between 2 and 80),
    proposal text not null check (char_length(btrim(proposal)) between 20 and 3000),
    status text not null default 'pending'
        check (status in ('pending', 'reviewing', 'approved', 'rejected')),
    admin_note text check (admin_note is null or char_length(admin_note) <= 2000),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists portfolio_partnership_submissions_inbox
    on public.portfolio_partnership_submissions (created_at desc, status);

alter table public.portfolio_partners enable row level security;
alter table public.portfolio_partnership_submissions enable row level security;

revoke all on public.portfolio_partners from public, anon, authenticated;
grant select on public.portfolio_partners to anon, authenticated;
grant insert, update, delete on public.portfolio_partners to authenticated;

drop policy if exists "Active partners are public to read" on public.portfolio_partners;
create policy "Active partners are public to read"
    on public.portfolio_partners for select
    to anon, authenticated
    using (is_active);

drop policy if exists "Admins can read all partners" on public.portfolio_partners;
create policy "Admins can read all partners"
    on public.portfolio_partners for select
    to authenticated
    using (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can insert partners" on public.portfolio_partners;
create policy "Only portfolio admins can insert partners"
    on public.portfolio_partners for insert
    to authenticated
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update partners" on public.portfolio_partners;
create policy "Only portfolio admins can update partners"
    on public.portfolio_partners for update
    to authenticated
    using (public.is_portfolio_admin())
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete partners" on public.portfolio_partners;
create policy "Only portfolio admins can delete partners"
    on public.portfolio_partners for delete
    to authenticated
    using (public.is_portfolio_admin());

revoke all on public.portfolio_partnership_submissions from public, anon, authenticated;
grant select, update, delete on public.portfolio_partnership_submissions to authenticated;

drop policy if exists "Public can submit partnership requests" on public.portfolio_partnership_submissions;

drop policy if exists "Only portfolio admins can read partnership requests" on public.portfolio_partnership_submissions;
create policy "Only portfolio admins can read partnership requests"
    on public.portfolio_partnership_submissions for select
    to authenticated
    using (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update partnership requests" on public.portfolio_partnership_submissions;
create policy "Only portfolio admins can update partnership requests"
    on public.portfolio_partnership_submissions for update
    to authenticated
    using (public.is_portfolio_admin())
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete partnership requests" on public.portfolio_partnership_submissions;
create policy "Only portfolio admins can delete partnership requests"
    on public.portfolio_partnership_submissions for delete
    to authenticated
    using (public.is_portfolio_admin());
