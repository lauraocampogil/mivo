# Mivo

PWA gratuite pour les jeunes de 16-18 ans en Belgique : découvrir et tester des métiers avant de choisir ses études. FR / NL / EN.

## Stack
- SvelteKit 3 + Svelte 5 (runes), TypeScript
- Tailwind CSS 4
- Paraglide (i18n, `messages/{fr,nl,en}.json`)
- `@vite-pwa/sveltekit` (installable, hors ligne)
- Adapter Cloudflare (Workers) — build : `npm run build`, déploiement : `npx wrangler deploy`
- Supabase : à venir (compte optionnel, stats anonymes pour les sponsors)

## Lancer en local
```sh
npm install
npm run dev
```

## Structure
- `src/lib/components/Mivo.svelte` : la mascotte (humeurs, accessoires, auras)
- `src/lib/data/professions.ts` : fiches métier (FR/NL/EN). Les infos « études » sont à vérifier avant le lancement.
- `src/lib/state/progress.svelte.ts` : progression gardée sur l'appareil (localStorage)
- `src/routes/` : accueil, `/descubrir` (swipe), `/mapa` (carte de résultats)

## Feuille de route MVP
- [x] Accueil, Découvrir (10 métiers), Ma carte, PWA, 3 langues
- [ ] Simulation complète : infirmier·ère
- [ ] Simulations : électricien·ne, enseignant·e
- [ ] Carte partageable (story Instagram / TikTok)
- [ ] Compte optionnel (Google / Apple) avec Supabase
- [ ] Page écoles + liste d'attente écoles

## Comptes (optionnel) : Supabase

Sans configuration, Mivo marche sans compte. Pour activer « Garde ta carte » (Google + lien par email) :

1. Crée un projet sur supabase.com.
2. SQL Editor → colle et lance `supabase/migrations/001_cartes.sql`.
3. Authentication → Providers → active **Email** et **Google** (client ID / secret depuis Google Cloud Console, URL de redirection = celle que Supabase affiche).
4. Authentication → URL Configuration → ajoute l’URL du site (et `http://localhost:5173` pour le dev).
5. Copie `.env.example` en `.env` et mets l’URL et la clé `anon` du projet (Settings → API).
6. Résultat par email : crée une clé sur resend.com, puis
   `supabase functions deploy send-result` et `supabase secrets set RESEND_API_KEY=... MAIL_FROM="Mivo <hello@ton-domaine>"`.
