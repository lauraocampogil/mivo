// Technicien·ne son : la salle de concert. Brancher, faire la balance, régler le gain, tuer le larsen, protéger ses oreilles.
import { pick, type JobFactory } from '../types.ts';

export const technicienSon: JobFactory = (locale) => {
	const L = pick(locale);
	return {
		id: 'concert',
		job: 'technicien-son',
		href: '/jouer/technicien-son',
		bg: 0x2b2340,
		floor: { w: 18, d: 12, color: 0x3b3446, wall: 0x4a4258 },
		people: 'none',
		spots: [],
		stations: [
			{ id: 'scene', label: L('Micro sur scène', 'Micro op het podium', 'Stage mic'), x: -3, y: 2.6, z: -3.2 },
			{ id: 'retour', label: L('Retour', 'Monitor', 'Wedge'), x: -1, y: 1.6, z: -1.2 },
			{ id: 'ampli', label: L('Amplis', 'Versterkers', 'Amps'), x: -7.6, y: 2.6, z: -4.6 },
			{ id: 'console', label: L('Console de mixage', 'Mengtafel', 'Mixing desk'), x: 5.5, y: 1.8, z: 3.2 },
			{ id: 'bouchons', label: L('Bouchons d’oreilles', 'Oordopjes', 'Earplugs'), x: 8.2, y: 1.8, z: 0.2 }
		],
		build: (b) => {
			// stage
			b.box(12, 1, 6, 0x1f1b2a, -3, 0.5, -3);
			b.box(12, 0.06, 6, 0x2e2840, -3, 1.03, -3, false);
			// drum kit
			b.cyl(0.9, 0.9, 0.7, 0xc94b4b, -5, 1.5, -4.4);
			b.cyl(0.5, 0.5, 0.4, 0xe0e0e0, -6, 1.9, -3.6);
			b.cyl(0.5, 0.5, 0.4, 0xe0e0e0, -4, 1.9, -3.6);
			b.cyl(0.7, 0.7, 0.04, 0xe2b13c, -6.6, 2.6, -4.6);
			b.cyl(0.7, 0.7, 0.04, 0xe2b13c, -3.4, 2.7, -4.8);
			// mic stand
			b.box(0.08, 1.6, 0.08, 0x9aa3ad, -3, 1.8, -3.2);
			b.ball(0.16, 0x2b2f36, -3, 2.65, -3.2);
			// wedges
			b.box(1.2, 0.6, 0.9, 0x16131f, -1, 1.3, -1.2);
			b.box(1.2, 0.6, 0.9, 0x16131f, -5, 1.3, -1.2);
			// amp stacks and PA
			b.box(1.6, 2.4, 1.2, 0x16131f, -7.6, 2.2, -4.6);
			b.box(1.4, 3.4, 1.2, 0x16131f, 2.2, 2.7, -5);
			b.box(1.4, 3.4, 1.2, 0x16131f, -8.2, 2.7, -1.2);
			// lights truss
			b.box(12, 0.2, 0.2, 0x9aa3ad, -3, 3.8, -0.4);
			for (const [x, c] of [[-7, 0xff3d6e], [-4, 0x4dd2ff], [-1, 0xffe14d], [1.5, 0x8a5cff]] as const) b.glow(0.4, 0.4, 0.4, c, x, 3.55, -0.4);
			// FOH desk
			b.box(3.6, 1.1, 2, 0x16131f, 5.5, 0.55, 3.4);
			b.box(3.4, 0.12, 1.8, 0x2b2f36, 5.5, 1.16, 3.4);
			for (let i = 0; i < 10; i++) b.box(0.12, 0.08, 0.6, 0xd0d4da, 4.1 + i * 0.32, 1.25, 3.5);
			b.glow(1, 0.6, 0.06, 0x4dd2ff, 5.5, 1.6, 2.6);
			// earplug box on a crate
			b.box(1.2, 1.2, 1, 0x6b4f2e, 8.2, 0.6, 0.2);
			b.box(0.6, 0.3, 0.4, 0xffb347, 8.2, 1.35, 0.2);
			// crowd barrier and a few fans
			b.box(12, 1, 0.15, 0x9aa3ad, -3, 0.5, 1);
			b.person(-6, 2.6, 0);
			b.person(-3.5, 3, 2);
			b.person(-1, 2.4, 4);
			b.person(-2, -3.6, 5, 1);
		},
		maxOrders: 2,
		every: 14,
		patience: 70,
		par: 40,
		recipes: [
			{
				title: L('Balance : la chanteuse', 'Soundcheck: de zangeres', 'Soundcheck: the singer'),
				story: L('La chanteuse arrive pour sa balance. Le concert est dans une heure.', 'De zangeres komt voor haar soundcheck. Het concert begint over een uur.', 'The singer arrives for her soundcheck. The show is in an hour.'),
				steps: [
					{
						kind: 'choose',
						station: 'scene',
						act: L('Brancher le micro', 'De micro aansluiten', 'Plug in the mic'),
						q: L('Quel câble pour le micro ?', 'Welke kabel voor de micro?', 'Which cable for the mic?'),
						options: [
							{ label: L('XLR (3 broches)', 'XLR (3 pinnen)', 'XLR (3 pins)'), ok: true, why: L('Oui, le câble micro standard : il est symétrique, donc moins de bruit.', 'Ja, de standaard microkabel: gebalanceerd, dus minder ruis.', 'Yes, the standard mic cable: balanced, so less noise.') },
							{ label: L('HDMI', 'HDMI', 'HDMI'), ok: false, why: L('Ça, c’est pour la vidéo !', 'Dat is voor video!', 'That’s for video!') },
							{ label: L('USB du téléphone', 'USB van de gsm', 'Phone USB cable'), ok: false, why: L('Pas sur une console de concert.', 'Niet op een concertmengtafel.', 'Not on a concert desk.') }
						]
					},
					{ kind: 'do', station: 'console', act: L('Line check : le signal arrive ?', 'Line check: komt het signaal binnen?', 'Line check: is the signal in?') },
					{
						kind: 'choose',
						station: 'console',
						act: L('Régler le gain', 'De gain instellen', 'Set the gain'),
						q: L('Elle chante. Tu règles le gain pour que…', 'Ze zingt. Je stelt de gain zo in dat…', 'She sings. You set the gain so that…'),
						options: [
							{ label: L('Le témoin reste vert, un peu de jaune sur les notes fortes', 'Het lampje groen blijft, wat geel op luide noten', 'The meter stays green, a bit of yellow on loud notes'), ok: true, why: L('Parfait. Assez fort pour un son propre, sans saturer.', 'Perfect. Luid genoeg voor een zuiver geluid, zonder te oversturen.', 'Perfect. Loud enough for a clean sound, no clipping.') },
							{ label: L('Ça tape dans le rouge : plus c’est fort, mieux c’est', 'In het rood: hoe luider, hoe beter', 'Hitting red: louder is better'), ok: false, why: L('Le rouge, c’est la saturation : ça grésille et ça abîme le matériel.', 'Rood = oversturing: het kraakt en het materiaal lijdt eronder.', 'Red means clipping: it crackles and harms the gear.') },
							{ label: L('Le plus bas possible', 'Zo laag mogelijk', 'As low as possible'), ok: false, why: L('Trop bas : tu devras tout monter ensuite et on entendra du souffle.', 'Te laag: je moet alles later opdraaien en je hoort ruis.', 'Too low: you’ll push everything up later and hear hiss.') }
						]
					},
					{ kind: 'do', station: 'retour', act: L('Mettre sa voix dans son retour', 'Haar stem in haar monitor zetten', 'Send her voice to her wedge') },
					{ kind: 'do', station: 'scene', act: L('Elle valide : c’est bon !', 'Ze keurt goed: oké!', 'She approves: all good!') }
				]
			},
			{
				title: L('Larsen !', 'Feedback!', 'Feedback!'),
				story: L('Ça siffle très fort dans la salle !', 'Het fluit heel luid in de zaal!', 'A loud whistle fills the room!'),
				patience: 30,
				par: 15,
				steps: [
					{
						kind: 'choose',
						station: 'console',
						act: L('Arrêter le sifflement', 'Het gefluit stoppen', 'Stop the whistle'),
						q: L('Larsen ! Tu fais quoi ?', 'Feedback! Wat doe je?', 'Feedback! What do you do?'),
						options: [
							{ label: L('Baisser le retour et couper la fréquence qui siffle à l’égaliseur', 'De monitor zachter en de fluitende frequentie wegfilteren met de EQ', 'Lower the wedge and cut the ringing frequency on the EQ'), ok: true, why: L('Oui ! C’est le réflexe des pros.', 'Ja! Dat is de reflex van de pro’s.', 'Yes! That’s the pro reflex.') },
							{ label: L('Monter le volume pour couvrir', 'Luider zetten om het te overstemmen', 'Turn it up to cover it'), ok: false, why: L('Pire ! Le larsen vient justement d’un son trop fort qui boucle.', 'Erger! Feedback komt net van te luid geluid dat rondgaat.', 'Worse! Feedback comes from sound looping too loud.') },
							{ label: L('Couper toute la sono', 'De hele installatie uitzetten', 'Kill the whole PA'), ok: false, why: L('Radical… mais plus personne n’entend le concert.', 'Radicaal… maar niemand hoort het concert nog.', 'Radical… but nobody hears the show anymore.') }
						]
					},
					{ kind: 'do', station: 'retour', act: L('Éloigner le micro du retour', 'De micro weg van de monitor', 'Move the mic away from the wedge') }
				]
			},
			{
				title: L('Le concert', 'Het concert', 'The show'),
				story: L('Les portes ouvrent, la salle est pleine. C’est parti pour 2 heures.', 'De deuren gaan open, de zaal zit vol. Twee uur lang.', 'Doors open, the room is packed. Two hours to go.'),
				steps: [
					{
						kind: 'do',
						station: 'bouchons',
						act: L('Mettre tes bouchons d’oreilles', 'Oordopjes indoen', 'Put in your earplugs'),
						safety: true,
						why: L(
							'Stop ! Deux heures à 100 dB sans protection et tes oreilles peuvent siffler pour toujours. Les pros portent des bouchons.',
							'Stop! Twee uur aan 100 dB zonder bescherming en je oren kunnen voor altijd suizen. Pro’s dragen oordopjes.',
							'Stop! Two hours at 100 dB unprotected and your ears can ring forever. Pros wear earplugs.'
						)
					},
					{
						kind: 'choose',
						station: 'ampli',
						act: L('Allumer le matériel', 'De installatie aanzetten', 'Power up the gear'),
						q: L('Dans quel ordre tu allumes ?', 'In welke volgorde zet je alles aan?', 'In what order do you power up?'),
						options: [
							{ label: L('Console d’abord, amplis en dernier', 'Eerst de mengtafel, versterkers als laatste', 'Desk first, amps last'), ok: true, why: L('Oui. Sinon un gros « boum » part dans les enceintes.', 'Ja. Anders knalt er een « boem » door de luidsprekers.', 'Yes. Otherwise a big “thump” hits the speakers.') },
							{ label: L('Amplis d’abord', 'Eerst de versterkers', 'Amps first'), ok: false, why: L('Boum ! Les enceintes ont pris un coup.', 'Boem! De luidsprekers kregen een klap.', 'Thump! The speakers took a hit.') }
						]
					},
					{ kind: 'wait', station: 'console', act: L('Mixer le concert en direct', 'Het concert live mixen', 'Mix the show live'), secs: 7, window: 10 },
					{ kind: 'do', station: 'ampli', act: L('Éteindre : amplis en premier', 'Uitzetten: versterkers eerst', 'Shut down: amps first') }
				]
			},
			{
				title: L('La batterie sonne mal', 'De drum klinkt slecht', 'The drums sound off'),
				story: L('Le batteur : « Ma grosse caisse fait juste “boum”, on n’entend pas l’attaque ! »', 'De drummer: « Mijn basdrum doet alleen “boem”, je hoort de aanslag niet! »', 'Drummer: “My kick just goes boom, you can’t hear the attack!”'),
				steps: [
					{ kind: 'do', station: 'scene', act: L('Placer le micro dans la grosse caisse', 'De micro in de basdrum plaatsen', 'Place the mic in the kick drum') },
					{
						kind: 'choose',
						station: 'console',
						act: L('Corriger le son', 'Het geluid bijsturen', 'Fix the sound'),
						q: L('Pour entendre le « tac » de la grosse caisse, tu…', 'Om de « tik » van de basdrum te horen…', 'To hear the kick’s “click”, you…'),
						options: [
							{ label: L('Montes un peu les aigus, baisses un peu les bas-médiums', 'Iets meer hoog, iets minder laag-midden', 'Boost highs a bit, cut low-mids a bit'), ok: true, why: L('Oui, c’est de l’égalisation : on sculpte le son.', 'Ja, dat is equalizing: je beeldhouwt het geluid.', 'Yes, that’s EQ: you sculpt the sound.') },
							{ label: L('Montes juste le volume', 'Gewoon luider zetten', 'Just turn it up'), ok: false, why: L('Plus fort, mais toujours aussi « boum ».', 'Luider, maar nog steeds « boem ».', 'Louder, but still just “boom”.') }
						]
					},
					{ kind: 'do', station: 'retour', act: L('Envoyer la batterie dans son retour', 'De drum in zijn monitor zetten', 'Send the drums to his wedge') }
				]
			}
		],
		lines: {
			b_gone: L('Le groupe s’impatiente : le régisseur reprend la main.', 'De band wordt ongeduldig: de stagemanager neemt over.', 'The band gets impatient: the stage manager takes over.'),
			g_done: L('Réglé : {what}. Le son est propre.', 'Geregeld: {what}. Het geluid is zuiver.', 'Sorted: {what}. The sound is clean.')
		},
		intro: {
			kicker: L('Technicien·ne son', 'Geluidstechnicus', 'Sound engineer'),
			title: L('Ce soir, tu tiens la console.', 'Vanavond sta jij achter de mengtafel.', 'Tonight, you run the desk.'),
			text: L(
				'Balance de la chanteuse, batterie qui sonne mal, larsen en plein milieu… Tu branches, tu règles, tu sauves le concert. Avec les vraies règles du métier.',
				'Soundcheck van de zangeres, een drum die slecht klinkt, feedback middenin… Je sluit aan, stelt in en redt het concert. Met de echte regels van het vak.',
				'The singer’s soundcheck, drums that sound off, feedback mid-show… You plug in, tune and save the gig. With the real rules of the job.'
			),
			rule: L('Tes oreilles, c’est ton outil : bouchons pendant les concerts.', 'Je oren zijn je werkinstrument: oordopjes tijdens concerten.', 'Your ears are your tools: earplugs during shows.'),
			steps: [
				[L('Lis la demande', 'Lees de vraag', 'Read the request'), L('Chaque demande a ses étapes.', 'Elke vraag heeft haar stappen.', 'Each request has its steps.')],
				[L('Clique le matériel', 'Klik het materiaal', 'Click the gear'), L('Micro, console, retours, amplis.', 'Micro, mengtafel, monitors, versterkers.', 'Mic, desk, wedges, amps.')],
				[L('Réagis vite', 'Reageer snel', 'React fast'), L('Un larsen n’attend pas.', 'Feedback wacht niet.', 'Feedback won’t wait.')]
			],
			start: L('Entrer dans la salle', 'De zaal binnengaan', 'Enter the venue'),
			order: L('Demande', 'Vraag', 'Request'),
			real: L(
				'Technicien·ne son, ça s’apprend en haute école (INSAS, IAD, SAE…) ou en formation. On travaille souvent le soir et le week-end : concerts, théâtre, télé, studio.',
				'Geluidstechnicus leer je aan een hogeschool (RITCS, LUCA, SAE…) of via een opleiding. Je werkt vaak ’s avonds en in het weekend: concerten, theater, tv, studio.',
				'You learn sound engineering at a university college (INSAS, IAD, SAE…) or in training. Often evenings and weekends: gigs, theatre, TV, studio.'
			)
		}
	};
};
