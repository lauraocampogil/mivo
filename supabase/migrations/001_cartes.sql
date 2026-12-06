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

-- Liste d'attente Mivo Live (écoles) : n'importe qui peut s'inscrire, personne ne peut lire depuis le site.
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null,
  source text not null default 'ecoles',
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
create policy "s'inscrire" on public.waitlist for insert with check (true);
