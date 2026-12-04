# Mivo

PWA gratuite pour les jeunes de 16-18 ans en Belgique : découvrir et tester des métiers avant de choisir ses études. FR / NL / EN.

## Stack
- SvelteKit 3 + Svelte 5 (runes), TypeScript
- Tailwind CSS 4
- Paraglide (i18n, `messages/{fr,nl,en}.json`)
- `@vite-pwa/sveltekit` (installable, hors ligne)
- Adapter Vercel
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
