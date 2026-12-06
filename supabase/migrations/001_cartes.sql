-- Mivo : la carte sauvegardée de chaque utilisateur (une ligne par compte).
create table if not exists public.cartes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.cartes enable row level security;

-- chacun ne voit et ne modifie que sa propre carte
create policy "lire sa carte" on public.cartes for select using (auth.uid() = user_id);
create policy "créer sa carte" on public.cartes for insert with check (auth.uid() = user_id);
create policy "modifier sa carte" on public.cartes for update using (auth.uid() = user_id);
create policy "supprimer sa carte" on public.cartes for delete using (auth.uid() = user_id);
