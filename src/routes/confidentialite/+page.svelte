<script lang="ts">
	import { getLocale } from '#lib/paraglide/runtime.js';
	import type { Locale } from '#lib/data/professions.ts';

	// Écrit pour des ados : court, clair, honnête. À faire relire par un·e juriste avant le lancement.
	const T = {
		fr: {
			title: 'Tes données, en clair',
			updated: 'Mis à jour le 6 décembre 2026',
			blocks: [
				['Sans compte, tout reste chez toi', 'Tes réponses au test, ton Mivo, tes métiers et tes scores restent dans ton navigateur. Nous ne les voyons pas.'],
				['Avec un compte (optionnel)', 'Si tu sauvegardes ta carte avec Google ou ton email, nous gardons ton email et ta progression pour que tu la retrouves sur un autre appareil. Rien d’autre.'],
				['Ce que nous ne faisons jamais', 'Pas de pub. Pas de revente de données. Pas de profil marketing. Les écoles et les partenaires ne voient jamais tes réponses personnelles.'],
				['Les emails', 'Si tu demandes ton résultat par email, nous l’envoyons via notre prestataire d’emails, juste pour ça.'],
				['Tu as moins de 13 ans ?', 'Demande à un parent avant de créer un compte. Le test, lui, marche sans compte.'],
				['Tout effacer', 'Écris-nous à hello@mivo.be et nous supprimons ton compte et ta carte. Sans compte, vide simplement les données du site dans ton navigateur.']
			]
		},
		nl: {
			title: 'Jouw gegevens, duidelijk uitgelegd',
			updated: 'Bijgewerkt op 6 december 2026',
			blocks: [
				['Zonder account blijft alles bij jou', 'Je antwoorden, je Mivo, je beroepen en je scores blijven in je browser. Wij zien ze niet.'],
				['Met een account (optioneel)', 'Als je je kaart bewaart met Google of je e-mail, houden we je e-mail en je voortgang bij zodat je ze op een ander toestel terugvindt. Niets anders.'],
				['Wat we nooit doen', 'Geen reclame. Geen doorverkoop van gegevens. Geen marketingprofiel. Scholen en partners zien nooit je persoonlijke antwoorden.'],
				['E-mails', 'Als je je resultaat per e-mail vraagt, versturen we het via onze e-maildienst, enkel daarvoor.'],
				['Jonger dan 13?', 'Vraag het aan een ouder voor je een account maakt. De test werkt ook zonder account.'],
				['Alles wissen', 'Mail ons op hello@mivo.be en we verwijderen je account en je kaart. Zonder account wis je gewoon de sitegegevens in je browser.']
			]
		},
		en: {
			title: 'Your data, in plain words',
			updated: 'Updated 6 December 2026',
			blocks: [
				['No account: everything stays with you', 'Your answers, your Mivo, your jobs and your scores stay in your browser. We don’t see them.'],
				['With an account (optional)', 'If you save your card with Google or your email, we keep your email and progress so you can find them on another device. Nothing else.'],
				['What we never do', 'No ads. No selling data. No marketing profile. Schools and partners never see your personal answers.'],
				['Emails', 'If you ask for your result by email, we send it through our email provider, only for that.'],
				['Under 13?', 'Ask a parent before creating an account. The test works without one.'],
				['Delete everything', 'Email hello@mivo.be and we delete your account and card. Without an account, just clear the site’s data in your browser.']
			]
		}
	};
	const t = T[getLocale() as Locale];
</script>

<svelte:head><title>{t.title} · Mivo</title></svelte:head>

<section class="mx-auto flex w-full max-w-3xl flex-col gap-8 py-6">
	<div class="flex flex-col gap-3">
		<h1 class="text-5xl leading-none md:text-6xl">{t.title}</h1>
		<p class="opacity-75">{t.updated}</p>
	</div>
	<div class="surface flex flex-col gap-6 rounded-[28px] p-7 md:p-10">
		{#each t.blocks as [h, p] (h)}
			<div class="flex flex-col gap-1.5">
				<h2 class="font-sans! text-xl font-bold">{h}</h2>
				<p class="text-lg leading-relaxed text-[#3d3a45]">{p}</p>
			</div>
		{/each}
	</div>
</section>
