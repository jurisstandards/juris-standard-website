-- Run this ONCE in the Supabase SQL Editor.
-- Adds columns so the admin panel can show the complete submission + uploaded files.

alter table public.firm_applications
  add column if not exists documents jsonb default '{}'::jsonb,
  add column if not exists submission_details jsonb default '{}'::jsonb;

-- Private storage bucket for uploaded photos / documents
-- (the app also creates it automatically on first upload)
insert into storage.buckets (id, name, public)
values ('submission-documents', 'submission-documents', false)
on conflict (id) do nothing;
