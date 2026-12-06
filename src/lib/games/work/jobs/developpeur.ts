// Développeur·euse : l'open space. Reproduire le bug, corriger, tester, code review, déployer. Jamais en prod sans tests.
import { pick, type JobFactory } from '../types.ts';

export const developpeur: JobFactory = (locale) => {
	const L = pick(locale);
	const tests = {
		kind: 'wait' as const,
		station: 'tests',
		act: L('Lancer les tests', 'De tests draaien', 'Run the tests'),
		secs: 4,
		window: 14,
		safety: true,
		why: L(
			'Stop ! Jamais en production sans tests. Tu aurais pu casser le panier de milliers de clients.',
			'Stop! Nooit naar productie zonder tests. Je had het winkelmandje van duizenden klanten kunnen breken.',
			'Stop! Never ship to production without tests. You could have broken checkout for thousands of users.'
		)
	};
	const review = { kind: 'do' as const, station: 'collegue', act: L('Code review avec Sarah', 'Code review met Sarah', 'Code review with Sarah') };
	const deploy = { kind: 'do' as const, station: 'serveur', act: L('Déployer', 'Deployen', 'Deploy') };

	return {
		id: 'bureau',
		job: 'developpeur',
		href: '/jouer/developpeur',
		bg: 0xe3e8f4,
		floor: { w: 18, d: 12, color: 0xc9ced8, wall: 0xf2f4f8 },
		people: 'none',
		spots: [],
		stations: [
			{ id: 'tickets', label: L('Tickets', 'Tickets', 'Tickets'), x: -5, y: 2.8, z: -5.7 },
			{ id: 'poste', label: L('Ton ordi', 'Jouw computer', 'Your computer'), x: -3, y: 1.8, z: -1 },
			{ id: 'tests', label: L('Tests automatiques', 'Automatische tests', 'Automated tests'), x: 3, y: 2.6, z: -5.3 },
			{ id: 'collegue', label: L('Sarah, ta collègue', 'Sarah, je collega', 'Sarah, your colleague'), x: 2, y: 2.4, z: 1.6 },
			{ id: 'serveur', label: L('Serveur', 'Server', 'Server'), x: -7.8, y: 2.2, z: 3.4 },
			{ id: 'produit', label: L('Product owner', 'Product owner', 'Product owner'), x: 6.5, y: 2.4, z: 3 }
		],
		build: (b) => {
			// ticket board with sticky notes
			b.box(5, 2, 0.1, 0xf7f7f5, -5, 2.6, -5.9);
			[0xffe14d, 0xff8fab, 0x7cd6ff, 0x9be29b].forEach((c, i) => {
				for (let j = 0; j < 3; j++) b.box(0.6, 0.6, 0.04, c, -6.6 + i * 1.1, 3.2 - j * 0.7, -5.82, false);
			});
			// desks with screens
			const desk = (x: number, z: number, screen = 0x2b2f36) => {
				b.box(2.8, 0.1, 1.4, 0xe9e5dc, x, 1, z);
				b.box(0.1, 1, 0.1, 0x9aa3ad, x - 1.2, 0.5, z);
				b.box(0.1, 1, 0.1, 0x9aa3ad, x + 1.2, 0.5, z);
				b.box(1.2, 0.75, 0.08, screen, x, 1.5, z - 0.45);
				b.box(0.8, 0.5, 0.8, 0x3e7cb1, x, 0.5, z + 1);
			};
			desk(-3, -1);
			b.glow(1.1, 0.65, 0.02, 0x4dd2ff, -3, 1.5, -1.4);
			desk(2, 1);
			b.glow(1.1, 0.65, 0.02, 0x9be29b, 2, 1.5, 0.6);
			desk(6.5, 2.4);
			// CI screen on the wall
			b.box(3, 1.8, 0.1, 0x16131f, 3, 2.6, -5.9);
			b.glow(1.2, 0.3, 0.04, 0x34d17a, 2.4, 3, -5.82);
			b.glow(1.2, 0.3, 0.04, 0x34d17a, 2.4, 2.5, -5.82);
			b.glow(1.2, 0.3, 0.04, 0xffe14d, 2.4, 2, -5.82);
			// server rack
			b.box(1.4, 3, 1.2, 0x2b2f36, -7.8, 1.5, 3.4);
			for (let i = 0; i < 6; i++) b.glow(0.1, 0.1, 0.02, i % 3 ? 0x34d17a : 0x4dd2ff, -7.3, 0.6 + i * 0.4, 4.02);
			// sofa corner, plant, coffee
			b.box(3, 0.8, 1.2, 0xe2725b, -5, 0.5, 4.6);
			b.box(3, 0.8, 0.4, 0xe2725b, -5, 1, 5.1);
			b.cyl(0.35, 0.28, 0.6, 0xc65d3b, 8, 0.3, -4.8);
			b.cone(0.7, 1.6, 0x5e8f3a, 8, 1.4, -4.8);
			b.box(1.4, 1, 0.8, 0x2b2f36, 6.5, 0.5, -5.2);
			b.person(2, 2.2, 3);
			b.person(6.5, 3.6, 0);
		},
		maxOrders: 2,
		every: 14,
		patience: 75,
		par: 40,
		recipes: [
			{
				title: L('Bug : le bouton Payer', 'Bug: de knop Betalen', 'Bug: the Pay button'),
				story: L('Des clients écrivent : « Je clique sur Payer et rien ne se passe ! »', 'Klanten schrijven: « Ik klik op Betalen en er gebeurt niets! »', 'Users write in: “I click Pay and nothing happens!”'),
				steps: [
					{ kind: 'do', station: 'tickets', act: L('Lire le ticket', 'Het ticket lezen', 'Read the ticket') },
					{
						kind: 'choose',
						station: 'poste',
						act: L('Trouver le bug', 'De bug vinden', 'Find the bug'),
						q: L('Tu commences par…', 'Je begint met…', 'You start by…'),
						options: [
							{ label: L('Reproduire le bug chez moi', 'De bug bij mij reproduceren', 'Reproducing the bug myself'), ok: true, why: L('Oui : si tu ne vois pas le bug, tu ne sauras jamais si tu l’as corrigé.', 'Ja: als je de bug niet ziet, weet je nooit of je hem opgelost hebt.', 'Yes: if you can’t see the bug, you’ll never know you fixed it.') },
							{ label: L('Réécrire tout le site', 'De hele site herschrijven', 'Rewriting the whole site'), ok: false, why: L('Trois mois de travail pour un bouton…', 'Drie maanden werk voor één knop…', 'Three months of work for one button…') },
							{ label: L('Supprimer le bouton', 'De knop verwijderen', 'Deleting the button'), ok: false, why: L('Plus de bug… mais plus de ventes non plus.', 'Geen bug meer… maar ook geen verkoop.', 'No more bug… and no more sales.') }
						]
					},
					{ kind: 'do', station: 'poste', act: L('Corriger le code', 'De code verbeteren', 'Fix the code') },
					tests,
					review,
					deploy
				]
			},
			{
				title: L('Nouvelle fonction : mode sombre', 'Nieuwe functie: donkere modus', 'New feature: dark mode'),
				story: L('Les utilisateurs veulent un mode sombre dans l’app.', 'Gebruikers willen een donkere modus in de app.', 'Users want a dark mode in the app.'),
				steps: [
					{ kind: 'do', station: 'produit', act: L('Comprendre le besoin', 'De vraag begrijpen', 'Understand the need') },
					{
						kind: 'choose',
						station: 'poste',
						act: L('Coder le mode sombre', 'De donkere modus coderen', 'Code dark mode'),
						q: L('Comment tu gères les couleurs ?', 'Hoe beheer je de kleuren?', 'How do you handle the colours?'),
						options: [
							{ label: L('Des variables CSS, une par couleur', 'CSS-variabelen, één per kleur', 'CSS variables, one per colour'), ok: true, why: L('Propre : on change les variables et toute l’app suit.', 'Proper: je past de variabelen aan en de hele app volgt.', 'Clean: change the variables and the whole app follows.') },
							{ label: L('Recopier chaque couleur à la main partout', 'Elke kleur overal met de hand kopiëren', 'Copy every colour by hand everywhere'), ok: false, why: L('Tu vas en oublier, et le prochain changement prendra des jours.', 'Je vergeet er, en de volgende aanpassing duurt dagen.', 'You’ll miss some, and the next change will take days.') }
						]
					},
					tests,
					review,
					deploy
				]
			},
			{
				title: L('Le site est lent', 'De site is traag', 'The site is slow'),
				story: L('La page d’accueil met 8 secondes à s’afficher sur mobile.', 'De homepage doet er 8 seconden over op mobiel.', 'The homepage takes 8 seconds to load on mobile.'),
				steps: [
					{
						kind: 'choose',
						station: 'poste',
						act: L('Analyser', 'Analyseren', 'Investigate'),
						q: L('Tu commences par…', 'Je begint met…', 'You start by…'),
						options: [
							{ label: L('Mesurer ce qui est lent (outils de performance)', 'Meten wat traag is (performance-tools)', 'Measuring what’s slow (performance tools)'), ok: true, why: L('Oui : on mesure avant d’optimiser. Résultat : des images de 5 Mo.', 'Ja: eerst meten, dan optimaliseren. Resultaat: afbeeldingen van 5 MB.', 'Yes: measure before optimising. Result: 5 MB images.') },
							{ label: L('Acheter un plus gros serveur', 'Een grotere server kopen', 'Buying a bigger server'), ok: false, why: L('Cher, et ça ne change rien : le problème est sur le téléphone.', 'Duur, en het helpt niets: het probleem zit op de gsm.', 'Expensive, and useless: the problem is on the phone.') },
							{ label: L('Tout réécrire dans un autre langage', 'Alles herschrijven in een andere taal', 'Rewriting everything in another language'), ok: false, why: L('Des mois de travail sans savoir si ça aide.', 'Maanden werk zonder te weten of het helpt.', 'Months of work without knowing if it helps.') }
						]
					},
					{ kind: 'do', station: 'poste', act: L('Compresser les images', 'Afbeeldingen comprimeren', 'Compress the images') },
					tests,
					deploy
				]
			},
			{
				title: L('Panne en production', 'Storing in productie', 'Production outage'),
				story: L('Le site affiche une erreur pour tout le monde depuis 3 minutes.', 'De site toont al 3 minuten een fout voor iedereen.', 'The site has shown an error to everyone for 3 minutes.'),
				patience: 40,
				par: 18,
				steps: [
					{
						kind: 'choose',
						station: 'serveur',
						act: L('Remettre le site en ligne', 'De site terug online zetten', 'Get the site back up'),
						q: L('Le site est tombé après le dernier déploiement. D’abord…', 'De site viel uit na de laatste deploy. Eerst…', 'The site went down after the last deploy. First…'),
						options: [
							{ label: L('Revenir à la version d’avant (rollback)', 'Terug naar de vorige versie (rollback)', 'Roll back to the previous version'), ok: true, why: L('Oui : le site revient en 30 secondes. On cherche la cause au calme.', 'Ja: de site is binnen 30 seconden terug. De oorzaak zoek je rustig.', 'Yes: the site is back in 30 seconds. You look for the cause calmly.') },
							{ label: L('Corriger en direct sur le serveur', 'Live op de server verbeteren', 'Hot-fix it live on the server'), ok: false, why: L('Sous stress, sans tests ? Tu risques d’empirer les choses.', 'Onder stress, zonder tests? Je maakt het misschien erger.', 'Under stress, untested? You might make it worse.') }
						]
					},
					{ kind: 'do', station: 'tickets', act: L('Écrire ce qui s’est passé', 'Opschrijven wat er gebeurde', 'Write up what happened') }
				]
			}
		],
		lines: {
			b_gone: L('Trop lent : la demande est passée à un·e autre dev.', 'Te traag: de vraag ging naar een andere developer.', 'Too slow: the task went to another dev.'),
			g_done: L('En ligne : {what}. Ça marche !', 'Live: {what}. Het werkt!', 'Live: {what}. It works!')
		},
		intro: {
			kicker: L('Développeur·euse', 'Developer', 'Developer'),
			title: L('Un bug en prod, un café, c’est parti.', 'Een bug in productie, een koffie, en gaan.', 'A bug in prod, a coffee, let’s go.'),
			text: L(
				'Des bugs, une nouvelle fonction, un site lent, une panne… Tu les règles comme une vraie équipe tech : reproduire, corriger, tester, relire, déployer.',
				'Bugs, een nieuwe functie, een trage site, een storing… Je lost ze op zoals een echt techteam: reproduceren, verbeteren, testen, nalezen, deployen.',
				'Bugs, a new feature, a slow site, an outage… You handle them like a real tech team: reproduce, fix, test, review, deploy.'
			),
			rule: L('Jamais en production sans tests. Même quand ça presse.', 'Nooit naar productie zonder tests. Ook niet als het dringend is.', 'Never to production without tests. Even in a rush.'),
			steps: [
				[L('Lis le ticket', 'Lees het ticket', 'Read the ticket'), L('Chaque tâche a ses étapes.', 'Elke taak heeft haar stappen.', 'Each task has its steps.')],
				[L('Décide', 'Beslis', 'Decide'), L('Comme une vraie dev.', 'Zoals een echte developer.', 'Like a real dev.')],
				[L('Déploie proprement', 'Deploy proper', 'Ship it clean'), L('Tests, review, en ligne.', 'Tests, review, live.', 'Tests, review, live.')]
			],
			start: L('Ouvrir son ordi', 'De computer openen', 'Open your laptop'),
			order: L('Ticket', 'Ticket', 'Ticket'),
			real: L(
				'Développeur·euse, ça s’apprend en bachelier (informatique de gestion, développement), à l’université, ou en formation intensive (BeCode, Interface3, 19). Beaucoup d’offres en Belgique.',
				'Developer word je via een bachelor (toegepaste informatica), aan de universiteit, of via een intensieve opleiding (BeCode, 19). Veel vacatures in België.',
				'You become a developer through a bachelor (applied computing), university, or an intensive bootcamp (BeCode, Interface3, 19). Lots of openings in Belgium.'
			)
		}
	};
};
