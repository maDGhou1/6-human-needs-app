-- Run this in your Supabase SQL editor (supabase.com → your project → SQL Editor)
-- Safe to run multiple times

create table if not exists submissions (
  id           text primary key,
  created_at   timestamptz default now(),
  name         text,
  answers      jsonb,
  scores       jsonb,
  completed    boolean default false,
  shuffle_order jsonb
);

-- Row Level Security
alter table submissions enable row level security;

-- Drop existing policies first (safe to re-run)
drop policy if exists "Public read by id" on submissions;
drop policy if exists "Service role insert" on submissions;
drop policy if exists "Service role update" on submissions;

-- Allow anyone to read any submission by ID (needed for form page + results page)
create policy "Public read by id"
  on submissions for select
  using (true);

-- Allow insert from any authenticated or anon request (your API routes handle auth)
create policy "Allow insert"
  on submissions for insert
  with check (true);

-- Allow update from any request (your API routes handle auth)
create policy "Allow update"
  on submissions for update
  using (true);
