-- Run this in your Supabase SQL editor (supabase.com → your project → SQL Editor)

create table if not exists submissions (
  id           text primary key,
  created_at   timestamptz default now(),
  name         text,
  answers      jsonb,
  scores       jsonb,
  completed    boolean default false,
  shuffle_order jsonb
);

-- Row Level Security: only your service role key can read/write
-- (the anon key is used to read individual rows by ID from the form page)
alter table submissions enable row level security;

-- Allow anyone to read a single submission by ID (for loading the form page and results page)
create policy "Public read by id"
  on submissions for select
  using (true);

-- Only the service role can insert or update
-- (your API routes use the service role key, so this is enforced automatically)
