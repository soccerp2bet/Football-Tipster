-- Football Tipster: conteggio visualizzazioni uniche per giocata
-- Eseguire una sola volta nel Supabase SQL Editor.

create table if not exists public.play_views (
  play_id uuid not null references public.plays(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (play_id, user_id)
);

alter table public.play_views enable row level security;

drop policy if exists "Gli utenti autenticati possono leggere le visualizzazioni" on public.play_views;
create policy "Gli utenti autenticati possono leggere le visualizzazioni"
on public.play_views
for select
to authenticated
using (true);

drop policy if exists "Ogni utente registra solo la propria visualizzazione" on public.play_views;
create policy "Ogni utente registra solo la propria visualizzazione"
on public.play_views
for insert
to authenticated
with check (auth.uid() = user_id);

grant select, insert on public.play_views to authenticated;
