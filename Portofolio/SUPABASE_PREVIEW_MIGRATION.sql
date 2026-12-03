-- Run once in Supabase SQL Editor to separate certification logos from proofs.
-- Existing image files remain linked as logos; existing PDFs remain certificate proofs.

alter table public.portfolio_items
    add column if not exists image_type text not null default 'image',
    add column if not exists logo_url text,
    add column if not exists certificate_url text,
    add column if not exists certificate_type text not null default 'image';

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conrelid = 'public.portfolio_items'::regclass
          and conname = 'portfolio_items_image_type_check'
    ) then
        alter table public.portfolio_items
            add constraint portfolio_items_image_type_check
            check (image_type in ('image', 'pdf'));
    end if;
end
$$;

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conrelid = 'public.portfolio_items'::regclass
          and conname = 'portfolio_items_certificate_type_check'
    ) then
        alter table public.portfolio_items
            add constraint portfolio_items_certificate_type_check
            check (certificate_type in ('image', 'pdf'));
    end if;
end
$$;

update public.portfolio_items
set image_type = case
    when image_url ~* '\.pdf([?#].*)?$' then 'pdf'
    else 'image'
end
where image_url is not null;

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
        when image_type = 'pdf' or image_url ~* '\.pdf([?#].*)?$' then 'pdf'
        else certificate_type
    end,
    image_url = null,
    image_type = 'image'
where kind = 'certification'
  and (image_url is not null or certificate_url is not null or logo_url is null);

create table if not exists public.portfolio_providers (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    logo_url text,
    sort_order integer not null default 0,
    created_at timestamptz not null default now()
);

create unique index if not exists portfolio_providers_name_unique
    on public.portfolio_providers (lower(name));

alter table public.portfolio_items
    add column if not exists provider_id uuid;

do $$
begin
    if not exists (
        select 1
        from pg_constraint
        where conrelid = 'public.portfolio_items'::regclass
          and conname = 'portfolio_items_provider_id_fkey'
    ) then
        alter table public.portfolio_items
            add constraint portfolio_items_provider_id_fkey
            foreign key (provider_id)
            references public.portfolio_providers(id)
            on delete set null;
    end if;
end
$$;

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

alter table public.portfolio_providers enable row level security;
revoke all on public.portfolio_providers from anon, authenticated;
grant select on public.portfolio_providers to anon, authenticated;
grant insert, update, delete on public.portfolio_providers to authenticated;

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

create table if not exists public.portfolio_site_settings (
    id text primary key check (id = 'main'),
    content jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now()
);

alter table public.portfolio_site_settings enable row level security;
revoke all on public.portfolio_site_settings from anon, authenticated;
grant select on public.portfolio_site_settings to anon, authenticated;
grant insert, update on public.portfolio_site_settings to authenticated;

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

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'portfolio-assets',
    'portfolio-assets',
    true,
    10485760,
    array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = 10485760,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio images are public to read" on storage.objects;
drop policy if exists "Portfolio files are public to read" on storage.objects;
create policy "Portfolio files are public to read"
    on storage.objects for select
    to anon, authenticated
    using (bucket_id = 'portfolio-assets');

drop policy if exists "Only portfolio admins can upload images" on storage.objects;
drop policy if exists "Only portfolio admins can upload portfolio files" on storage.objects;
create policy "Only portfolio admins can upload portfolio files"
    on storage.objects for insert
    to authenticated
    with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update images" on storage.objects;
drop policy if exists "Only portfolio admins can update portfolio files" on storage.objects;
create policy "Only portfolio admins can update portfolio files"
    on storage.objects for update
    to authenticated
    using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin())
    with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete images" on storage.objects;
drop policy if exists "Only portfolio admins can delete portfolio files" on storage.objects;
create policy "Only portfolio admins can delete portfolio files"
    on storage.objects for delete
    to authenticated
    using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
