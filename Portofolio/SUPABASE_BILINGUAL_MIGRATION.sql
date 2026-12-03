-- Run after the base, partnership, and work-media migrations.
-- Adds optional English translations while preserving Indonesian source content.

alter table public.portfolio_items
    add column if not exists translations jsonb not null default '{}'::jsonb;

alter table public.portfolio_site_settings
    add column if not exists content_en jsonb not null default '{}'::jsonb;

alter table public.portfolio_partners
    add column if not exists translations jsonb not null default '{}'::jsonb;

alter table public.portfolio_work_media
    add column if not exists translations jsonb not null default '{}'::jsonb;
