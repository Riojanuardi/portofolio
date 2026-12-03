-- Run in Supabase SQL Editor after SUPABASE_SETUP.sql and the existing migrations.

create table if not exists public.portfolio_work_media (
    id uuid primary key default gen_random_uuid(),
    experience_id uuid not null references public.portfolio_items(id) on delete cascade,
    title text not null check (char_length(btrim(title)) between 2 and 120),
    caption text not null default '' check (char_length(caption) <= 1000),
    alt_text text not null check (char_length(btrim(alt_text)) between 2 and 180),
    translations jsonb not null default '{}'::jsonb,
    media_url text not null,
    media_type text not null check (media_type in ('image', 'video')),
    sort_order integer not null default 0 check (sort_order between 0 and 9999),
    is_published boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists portfolio_work_media_public_order
    on public.portfolio_work_media (is_published, sort_order, created_at desc);

create index if not exists portfolio_work_media_experience
    on public.portfolio_work_media (experience_id, sort_order);

create or replace function public.ensure_portfolio_work_media_experience()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if not exists (
        select 1
        from public.portfolio_items
        where id = new.experience_id
          and kind = 'experience'
    ) then
        raise exception 'Work media must reference an experience item.';
    end if;
    return new;
end;
$$;

drop trigger if exists portfolio_work_media_experience_check on public.portfolio_work_media;
create trigger portfolio_work_media_experience_check
    before insert or update of experience_id on public.portfolio_work_media
    for each row execute function public.ensure_portfolio_work_media_experience();

alter table public.portfolio_work_media enable row level security;
revoke all on public.portfolio_work_media from public, anon, authenticated;
grant select on public.portfolio_work_media to anon, authenticated;
grant insert, update, delete on public.portfolio_work_media to authenticated;

drop policy if exists "Published work media are public to read" on public.portfolio_work_media;
create policy "Published work media are public to read"
    on public.portfolio_work_media for select
    to anon, authenticated
    using (is_published);

drop policy if exists "Admins can view all work media" on public.portfolio_work_media;
create policy "Admins can view all work media"
    on public.portfolio_work_media for select
    to authenticated
    using (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can insert work media" on public.portfolio_work_media;
create policy "Only portfolio admins can insert work media"
    on public.portfolio_work_media for insert
    to authenticated
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update work media" on public.portfolio_work_media;
create policy "Only portfolio admins can update work media"
    on public.portfolio_work_media for update
    to authenticated
    using (public.is_portfolio_admin())
    with check (public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete work media" on public.portfolio_work_media;
create policy "Only portfolio admins can delete work media"
    on public.portfolio_work_media for delete
    to authenticated
    using (public.is_portfolio_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
    'portfolio-videos',
    'portfolio-videos',
    true,
    52428800,
    array['video/mp4', 'video/webm']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio videos are public to read" on storage.objects;
create policy "Portfolio videos are public to read"
    on storage.objects for select
    to anon, authenticated
    using (bucket_id = 'portfolio-videos');

drop policy if exists "Only portfolio admins can upload videos" on storage.objects;
create policy "Only portfolio admins can upload videos"
    on storage.objects for insert
    to authenticated
    with check (bucket_id = 'portfolio-videos' and public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can update videos" on storage.objects;
create policy "Only portfolio admins can update videos"
    on storage.objects for update
    to authenticated
    using (bucket_id = 'portfolio-videos' and public.is_portfolio_admin())
    with check (bucket_id = 'portfolio-videos' and public.is_portfolio_admin());

drop policy if exists "Only portfolio admins can delete videos" on storage.objects;
create policy "Only portfolio admins can delete videos"
    on storage.objects for delete
    to authenticated
    using (bucket_id = 'portfolio-videos' and public.is_portfolio_admin());
