create table if not exists public.portfolio_providers (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    logo_url text,
    sort_order integer not null default 0,
    created_at timestamptz not null default now()
);

create unique index if not exists portfolio_providers_name_unique
    on public.portfolio_providers (lower(name));

create table if not exists public.portfolio_site_settings (
    id text primary key check (id = 'main'),
    content jsonb not null default '{}'::jsonb,
    content_en jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_items (
    id uuid primary key default gen_random_uuid(),
    kind text not null check (kind in ('skill', 'experience', 'certification')),
    title text not null,
    organization text,
    description text not null default '',
    translations jsonb not null default '{}'::jsonb,
    period text,
    category text,
    skill_level smallint check (skill_level between 0 and 100),
    image_url text,
    image_type text not null default 'image' check (image_type in ('image', 'pdf')),
    logo_url text,
    certificate_url text,
    certificate_type text not null default 'image' check (certificate_type in ('image', 'pdf')),
    provider_id uuid references public.portfolio_providers(id) on delete set null,
    sort_order integer not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_admins (
    user_id uuid primary key references auth.users(id) on delete cascade,
    created_at timestamptz not null default now()
);

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.portfolio_admins
        where user_id = auth.uid()
    );
$$;

revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;

alter table public.portfolio_items enable row level security;
alter table public.portfolio_admins enable row level security;
alter table public.portfolio_providers enable row level security;
alter table public.portfolio_site_settings enable row level security;

revoke all on public.portfolio_items from anon, authenticated;
grant select on public.portfolio_items to anon, authenticated;
grant insert, update, delete on public.portfolio_items to authenticated;
revoke all on public.portfolio_providers from anon, authenticated;
grant select on public.portfolio_providers to anon, authenticated;
grant insert, update, delete on public.portfolio_providers to authenticated;
revoke all on public.portfolio_site_settings from anon, authenticated;
grant select on public.portfolio_site_settings to anon, authenticated;
grant insert, update on public.portfolio_site_settings to authenticated;
revoke all on public.portfolio_admins from anon, authenticated;
grant select on public.portfolio_admins to authenticated;

drop policy if exists "Portfolio is public to read" on public.portfolio_items;
create policy "Portfolio is public to read"
    on public.portfolio_items for select
    to anon, authenticated
    using (true);

drop policy if exists "Only portfolio admins can insert" on public.portfolio_items;
create policy "Only portfolio admins can insert"
    on public.portfolio_items for insert
    to authenticated
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update" on public.portfolio_items;
create policy "Only portfolio admins can update"
    on public.portfolio_items for update
    to authenticated
    using (public.is_portfolio_admin())
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete" on public.portfolio_items;
create policy "Only portfolio admins can delete"
    on public.portfolio_items for delete
    to authenticated
    using (public.is_portfolio_admin());

drop policy if exists "Portfolio providers are public to read" on public.portfolio_providers;
create policy "Portfolio providers are public to read"
    on public.portfolio_providers for select
    to anon, authenticated
    using (true);

drop policy if exists "Only portfolio admins can insert providers" on public.portfolio_providers;
create policy "Only portfolio admins can insert providers"
    on public.portfolio_providers for insert
    to authenticated
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update providers" on public.portfolio_providers;
create policy "Only portfolio admins can update providers"
    on public.portfolio_providers for update
    to authenticated
    using (public.is_portfolio_admin())
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete providers" on public.portfolio_providers;
create policy "Only portfolio admins can delete providers"
    on public.portfolio_providers for delete
    to authenticated
    using (public.is_portfolio_admin());

drop policy if exists "Portfolio site settings are public to read" on public.portfolio_site_settings;
create policy "Portfolio site settings are public to read"
    on public.portfolio_site_settings for select
    to anon, authenticated
    using (true);

drop policy if exists "Only portfolio admins can insert site settings" on public.portfolio_site_settings;
create policy "Only portfolio admins can insert site settings"
    on public.portfolio_site_settings for insert
    to authenticated
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update site settings" on public.portfolio_site_settings;
create policy "Only portfolio admins can update site settings"
    on public.portfolio_site_settings for update
    to authenticated
    using (public.is_portfolio_admin())
    with check (public.is_portfolio_admin());

drop policy if exists "Admins can view their own access" on public.portfolio_admins;
create policy "Admins can view their own access"
    on public.portfolio_admins for select
    to authenticated
    using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-assets', 'portfolio-assets', true, 10485760, array['image/png', 'image/jpeg', 'image/webp', 'application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio images are public to read" on storage.objects;
create policy "Portfolio images are public to read"
    on storage.objects for select
    to anon, authenticated
    using (bucket_id = 'portfolio-assets');

drop policy if exists "Only portfolio admins can upload images" on storage.objects;
create policy "Only portfolio admins can upload images"
    on storage.objects for insert
    to authenticated
    with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update images" on storage.objects;
create policy "Only portfolio admins can update images"
    on storage.objects for update
    to authenticated
    using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin())
    with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete images" on storage.objects;
create policy "Only portfolio admins can delete images"
    on storage.objects for delete
    to authenticated
    using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

insert into public.portfolio_items
    (kind, title, organization, description, period, category, skill_level, image_url, image_type, sort_order)
select seed.kind, seed.title, seed.organization, seed.description, seed.period, seed.category, seed.skill_level, seed.image_url, 'image', seed.sort_order
from (values
    ('experience', 'BestPath-Network', 'BestPath-Network', 'Manajemen dan pemeliharaan website.', '2023 – Sekarang', 'Website', null, 'img/BPN.png', 1),
    ('experience', 'PT ASDP Indonesia Ferry — Merak', 'PT ASDP Indonesia Ferry', 'Instalasi dan manajemen perangkat jaringan.', '2024', 'Networking', null, 'img/ASDP.png', 2),
    ('experience', 'Hotel Aryaduta', 'Hotel Aryaduta', 'Instalasi dan manajemen jaringan.', '2024', 'Networking', null, 'img/Aryaduta.jpeg', 3),
    ('experience', 'Supermall Karawaci', 'Supermall Karawaci', 'Pemeliharaan jaringan.', '2024', 'Networking', null, 'img/Supermall.png', 4),
    ('experience', 'Multimatics', 'Multimatics', 'Trainer IT Networking.', '2024', 'Training', null, 'img/Multimatict.png', 5),
    ('experience', 'Badan Siber dan Sandi Negara', 'Badan Siber dan Sandi Negara', 'Instalasi, migrasi, dan pemeliharaan data center.', '2024 – 2025', 'Data Center', null, 'img/BSSN.png', 6),
    ('certification', 'Networking Essentials', 'Cisco', 'Cisco Networking Essentials.', null, null, null, 'img/Netes.jpeg', 1),
    ('certification', 'CCNAv7: ITN', 'Cisco', 'Introduction to Networks.', null, null, null, 'img/ITN.jpeg', 2),
    ('certification', 'CCNAv7: SRWE', 'Cisco', 'Switching, Routing, and Wireless Essentials.', null, null, null, 'img/SRWE.jpeg', 3),
    ('certification', 'CCNAv7: ENSA', 'Cisco', 'Enterprise Networking, Security, and Automation.', null, null, null, 'img/Ensa.jpeg', 4),
    ('certification', 'RCNA RS', 'Ruijie', 'Ruijie Certified Network Associate — Routing & Switching.', null, null, null, 'img/RCNA.png', 5),
    ('certification', 'RCNA WLAN', 'Ruijie', 'Ruijie Certified Network Associate — WLAN.', null, null, null, 'img/RCNA.png', 6),
    ('certification', 'Fortinet Cybersecurity Fundamentals', 'Fortinet', 'Fortinet Cybersecurity Fundamentals.', null, null, null, 'img/FCF.png', 7),
    ('certification', 'Fortinet Cybersecurity Associate', 'Fortinet', 'Fortinet Cybersecurity Associate.', null, null, null, 'img/FCA.png', 8),
    ('certification', 'Ruckus ICX Implementer', 'Ruckus', 'Ruckus ICX Implementer.', null, null, null, 'img/RICXI.png', 9),
    ('certification', 'MTCNA', 'MikroTik', 'MikroTik Certified Network Associate.', null, null, null, 'img/MTCNA.png', 10),
    ('certification', 'MTCRE', 'MikroTik', 'MikroTik Certified Routing Engineer.', null, null, null, 'img/MTCRE.png', 11),
    ('certification', 'MTCINE', 'MikroTik', 'MikroTik Certified Internetworking Engineer.', null, null, null, 'img/MTCINE.png', 12)
) as seed(kind, title, organization, description, period, category, skill_level, image_url, sort_order)
where not exists (select 1 from public.portfolio_items);

insert into public.portfolio_providers (name, logo_url, sort_order)
select min(btrim(organization)),
       case lower(min(btrim(organization)))
           when 'cisco' then 'img/Cisco.png'
           when 'ruijie' then 'img/Ruijie.jpeg'
           when 'fortinet' then 'img/Fortinet.png'
           when 'ruckus' then 'img/Ruckus.png'
           when 'mikrotik' then 'img/Mikrotik.png'
           else null
       end,
       row_number() over (order by lower(min(btrim(organization))))::integer
from public.portfolio_items
where kind = 'certification'
  and nullif(btrim(organization), '') is not null
group by lower(btrim(organization))
having not exists (
    select 1
    from public.portfolio_providers existing
    where lower(existing.name) = lower(min(btrim(organization)))
);

update public.portfolio_items item
set provider_id = provider.id
from public.portfolio_providers provider
where item.kind = 'certification'
  and item.provider_id is null
  and lower(btrim(item.organization)) = lower(provider.name);

update public.portfolio_items
set certificate_url = coalesce(
        certificate_url,
        image_url,
        case
            when logo_url like 'img/%'
                 and logo_url not in ('img/Cisco.png', 'img/Ruijie.jpeg', 'img/Fortinet.png', 'img/Ruckus.png', 'img/Mikrotik.png')
                then logo_url
            else null
        end
    ),
    logo_url = coalesce(
        case
            when logo_url in ('img/Cisco.png', 'img/Ruijie.jpeg', 'img/Fortinet.png', 'img/Ruckus.png', 'img/Mikrotik.png')
                then logo_url
            when image_url is null and logo_url not like 'img/%'
                then logo_url
            else null
        end,
        case lower(coalesce(organization, ''))
            when 'cisco' then 'img/Cisco.png'
            when 'ruijie' then 'img/Ruijie.jpeg'
            when 'fortinet' then 'img/Fortinet.png'
            when 'ruckus' then 'img/Ruckus.png'
            when 'mikrotik' then 'img/Mikrotik.png'
            else null
        end
    ),
    certificate_type = case
        when certificate_url is not null then
            case when certificate_url ~* '\.pdf([?#].*)?$' then 'pdf' else certificate_type end
        when image_url ~* '\.pdf([?#].*)?$'
             or (image_url is null and logo_url ~* '\.pdf([?#].*)?$') then 'pdf'
        else certificate_type
    end,
    image_url = null,
    image_type = 'image'
where kind = 'certification';

update public.portfolio_items
set certificate_url = coalesce(
        certificate_url,
        case
            when image_type = 'pdf' or image_url ~* '\.pdf([?#].*)?$' then image_url
            else null
        end
    ),
    logo_url = coalesce(
        logo_url,
        case
            when image_url is not null
                 and image_type <> 'pdf'
                 and image_url !~* '\.pdf([?#].*)?$' then image_url
            else null
        end,
        case lower(coalesce(organization, ''))
            when 'cisco' then 'img/Cisco.png'
            when 'ruijie' then 'img/Ruijie.jpeg'
            when 'fortinet' then 'img/Fortinet.png'
            when 'ruckus' then 'img/Ruckus.png'
            when 'mikrotik' then 'img/Mikrotik.png'
            else null
        end
    ),
    certificate_type = case
        when certificate_url is not null then
            case when certificate_url ~* '\.pdf([?#].*)?$' then 'pdf' else certificate_type end
        when image_type = 'pdf' or image_url ~* '\.pdf([?#].*)?$' then 'pdf'
        else certificate_type
    end,
    image_url = null,
    image_type = 'image'
where kind = 'certification';
