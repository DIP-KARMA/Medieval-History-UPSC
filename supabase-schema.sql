-- Optional future cloud-sync foundation.
-- This SQL alone does NOT enable Google sign-in or sync in the website.
-- Configure Supabase Auth, Row Level Security, and client-side sync separately.
create table if not exists public.user_flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  deck_name text not null,
  card_data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.user_flashcards enable row level security;
create policy "Users can read their own cards"
on public.user_flashcards for select using (auth.uid() = user_id);
create policy "Users can insert their own cards"
on public.user_flashcards for insert with check (auth.uid() = user_id);
create policy "Users can update their own cards"
on public.user_flashcards for update using (auth.uid() = user_id);
create policy "Users can delete their own cards"
on public.user_flashcards for delete using (auth.uid() = user_id);
