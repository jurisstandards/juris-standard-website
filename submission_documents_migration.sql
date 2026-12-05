-- Run this ONCE in the Supabase SQL Editor.
-- Adds columns so the admin panel can show the complete submission + uploaded files.

alter table public.firm_applications
  add column if not exists documents jsonb default '{}'::jsonb,
  add column if not exists submission_details jsonb default '{}'::jsonb;

-- 1. Private storage bucket for applicant submission uploads (photos, logos, CVs, documents)
insert into storage.buckets (id, name, public)
values ('submission-documents', 'submission-documents', false)
on conflict (id) do nothing;

-- 2. Public storage bucket for approved & admin-curated public photos and logos
insert into storage.buckets (id, name, public)
values ('public-media', 'public-media', true)
on conflict (id) do update set public = true;
