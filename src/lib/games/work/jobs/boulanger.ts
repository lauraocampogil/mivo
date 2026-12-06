// Boulanger·ère : le fournil au petit matin. Pétrir, laisser pousser, grigner, cuire… et servir sans faire attendre.
import { pick, type JobFactory } from '../types.ts';

export const boulanger: JobFactory = (locale) => {
	const L = pick(locale);
	const wash = {
		kind: 'do' as const,
		station: 'lavabo',
		act: L('Se laver les mains', 'Handen wassen', 'Wash your hands'),
		safety: true,
		why: L(
			'Stop ! On ne touche jamais la pâte sans s’être lavé les mains. L’hygiène, c’est la base au fournil.',
			'Stop! Je raakt het deeg nooit aan zonder je handen te wassen. Hygiëne is de basis in de bakkerij.',
			'Stop! You never touch the dough without washing your hands. Hygiene comes first in a bakery.'
		)
	};
	const knead = { kind: 'wait' as const, station: 'petrin', act: L('Pétrir la pâte', 'Het deeg kneden', 'Knead the dough'), secs: 3, window: 12 };
	const proof = {
		kind: 'wait' as const,
		station: 'pousse',
		act: L('Laisser pousser', 'Laten rijzen', 'Let it rise'),
		secs: 5,
		window: 9,
		late: L('Trop poussé ! La pâte s’est affaissée.', 'Te lang gerezen! Het deeg is ingezakt.', 'Over-proofed! The dough collapsed.')
	};
	const bake = (secs: number) => ({
		kind: 'wait' as const,
		station: 'four',
		act: L('Cuire au four', 'Bakken in de oven', 'Bake in the oven'),
		secs,
		window: 5,
		late: L('Brûlé ! C’est resté trop longtemps au four.', 'Verbrand! Het bleef te lang in de oven.', 'Burnt! It stayed in the oven too long.')
	});
	const serve = { kind: 'do' as const, station: 'comptoir', act: L('Servir le client', 'De klant bedienen', 'Serve the customer') };

	return {
		id: 'boulangerie',
		job: 'boulanger',
		href: '/jouer/boulanger',
		bg: 0xf6dfc2,
		floor: { w: 18, d: 12, color: 0xd8c3a5, wall: 0xf3eadb },
		people: 'customer',
		spots: [
			{ x: 1.5, z: 5.2 },
			{ x: 4.5, z: 5.2 },
			{ x: 7.5, z: 5.2 }
		],
		stations: [
			{ id: 'lavabo', label: L('Lavabo', 'Lavabo', 'Sink'), x: -8.3, y: 1.6, z: 1.5 },
			{ id: 'petrin', label: L('Pétrin', 'Kneedmachine', 'Mixer'), x: -6.5, y: 2.2, z: -4.6 },
			{ id: 'plan', label: L('Plan de travail', 'Werkbank', 'Workbench'), x: -2.5, y: 1.4, z: -0.5 },
			{ id: 'pousse', label: L('Chambre de pousse', 'Rijskast', 'Proofing cabinet'), x: 1.5, y: 2.8, z: -5 },
			{ id: 'four', label: L('Four', 'Oven', 'Oven'), x: -2, y: 3.2, z: -5 },
			{ id: 'trancheuse', label: L('Trancheuse', 'Snijmachine', 'Bread slicer'), x: 6, y: 1.8, z: -4.8 },
			{ id: 'comptoir', label: L('Comptoir', 'Toonbank', 'Counter'), x: 4.5, y: 1.6, z: 3 }
		],
		build: (b) => {
			// brick oven
			b.box(5, 3.2, 1.6, 0xb5553c, -2, 1.6, -5.1);
			b.box(5.2, 0.3, 1.8, 0x8c3f2c, -2, 3.3, -5.1);
			b.glow(3.2, 1, 0.1, 0xff8a3d, -2, 1.5, -4.25);
			b.box(0.12, 1.4, 0.12, 0x6b6f76, -0.6, 4, -5.6);
			// mixer
			b.cyl(0.9, 0.7, 1.2, 0xdfe3e8, -6.5, 1, -4.6);
			b.box(0.5, 1.8, 0.5, 0xc7ccd2, -7.3, 1.4, -4.9);
			b.box(1.4, 0.3, 0.5, 0xc7ccd2, -6.8, 2.3, -4.9);
			// proofing cabinet and racks
			b.box(2.2, 3, 1.4, 0xe8ecef, 1.5, 1.5, -5.1);
			b.box(1.9, 2.6, 0.06, 0xbfe4f2, 1.5, 1.6, -4.38);
			// slicer
			b.box(1.4, 1, 1, 0xdfe3e8, 6, 1.4, -4.8);
			b.box(2.4, 0.9, 1.4, 0x9b6b43, 6, 0.45, -4.8);
			// workbench with flour
			b.box(5, 1, 2.2, 0x9b6b43, -2.5, 0.5, -0.5);
			b.box(5.1, 0.12, 2.3, 0xe9dcc4, -2.5, 1.06, -0.5);
			b.ball(0.35, 0xf1e3c6, -3.4, 1.3, -0.4);
			b.ball(0.3, 0xf1e3c6, -2.2, 1.28, -0.7);
			b.box(0.9, 0.3, 0.6, 0xf6f1e7, -1, 1.25, -0.2);
			// sink
			b.box(1, 1, 1.4, 0xf7f7f5, -8.4, 0.9, 1.5);
			b.box(0.1, 0.5, 0.1, 0x9aa3ad, -8.7, 1.6, 1.5);
			// flour sacks
			b.box(1.2, 1, 0.8, 0xe9dcc4, -8, 0.5, -2.2);
			b.box(1.2, 1, 0.8, 0xe2d2b6, -8, 1.5, -2.3);
			// counter with display case
			b.box(9, 1.2, 1.4, 0x9b6b43, 4.5, 0.6, 3);
			b.box(9, 0.8, 1.3, 0xbfe4f2, 4.5, 1.6, 3);
			for (let i = 0; i < 7; i++) b.box(0.9, 0.25, 0.3, 0xd9a05b, 1 + i * 1.15, 1.35, 3);
			b.box(1, 0.5, 0.8, 0x2b2f36, 8.3, 2.25, 3);
			// shelves with bread
			b.box(4, 2.6, 0.5, 0x9b6b43, 5.5, 1.3, -1.5);
			for (let i = 0; i < 5; i++) b.cyl(0.18, 0.18, 1.4, 0xd9a05b, 4 + i * 0.75, 2.2, -1.5, 8);
		},
		maxOrders: 3,
		every: 11,
		patience: 70,
		par: 40,
		recipes: [
			{
				title: L('Baguette tradition', 'Stokbrood', 'Baguette'),
				story: L('« Une tradition bien cuite, s’il vous plaît ! »', '« Een goed gebakken stokbrood, alstublieft! »', '“A well-baked baguette, please!”'),
				steps: [
					knead,
					{ kind: 'do', station: 'plan', act: L('Façonner la baguette', 'Het stokbrood vormen', 'Shape the baguette') },
					proof,
					{
						kind: 'choose',
						station: 'plan',
						act: L('Grigner', 'Insnijden', 'Score it'),
						q: L('Juste avant le four, tu fais quoi à la baguette ?', 'Vlak voor de oven: wat doe je met het stokbrood?', 'Right before the oven, what do you do to the baguette?'),
						options: [
							{ label: L('Des entailles avec une lame', 'Insnijden met een mesje', 'Slash it with a blade'), ok: true, why: L('Oui ! Ça s’appelle grigner : la vapeur sort par là, et ça fait les « grignes ».', 'Ja! Zo kan de stoom ontsnappen en krijg je die mooie insnijdingen.', 'Yes! That’s scoring: steam escapes there and gives those nice ridges.') },
							{ label: L('Rien, direct au four', 'Niks, meteen de oven in', 'Nothing, straight in'), ok: false, why: L('Sans entailles, la baguette éclate n’importe où.', 'Zonder insnijdingen scheurt het brood overal open.', 'Without slashes, the bread bursts anywhere.') },
							{ label: L('La piquer avec une fourchette', 'Prikken met een vork', 'Prick it with a fork'), ok: false, why: L('Ça, c’est pour la pâte à tarte !', 'Dat is voor taartdeeg!', 'That’s for pie crust!') }
						]
					},
					bake(7),
					serve
				]
			},
			{
				title: L('Croissants', 'Croissants', 'Croissants'),
				story: L('« Six croissants au beurre pour le bureau. »', '« Zes botercroissants voor op kantoor. »', '“Six butter croissants for the office.”'),
				steps: [
					wash,
					{
						kind: 'choose',
						station: 'plan',
						act: L('Tourer la pâte', 'Het deeg toeren', 'Laminate the dough'),
						q: L('Pour un croissant bien feuilleté, tu…', 'Voor een mooi gelaagde croissant…', 'For a flaky croissant, you…'),
						options: [
							{ label: L('Plies la pâte avec le beurre, plusieurs fois', 'Vouw je het deeg met de boter, meerdere keren', 'Fold the dough with butter, several times'), ok: true, why: L('Exact : ça s’appelle « tourer ». Chaque tour crée des couches de beurre.', 'Juist: dat heet « toeren ». Elke toer maakt lagen boter.', 'Exactly: that’s laminating. Each fold makes layers of butter.') },
							{ label: L('Mélanges le beurre dans la pâte', 'Meng je de boter door het deeg', 'Mix the butter into the dough'), ok: false, why: L('Là, tu fais une brioche, pas des couches feuilletées.', 'Dan maak je brioche, geen bladerlagen.', 'That’s brioche, not flaky layers.') },
							{ label: L('Remplaces le beurre par de l’huile', 'Vervang je de boter door olie', 'Use oil instead of butter'), ok: false, why: L('L’huile ne fait pas de couches. Et le client a dit « au beurre » !', 'Olie maakt geen lagen. En de klant zei « boter »!', 'Oil makes no layers. And they said “butter”!') }
						]
					},
					{ kind: 'do', station: 'plan', act: L('Rouler en croissants', 'Croissants oprollen', 'Roll the croissants') },
					proof,
					{ kind: 'do', station: 'plan', act: L('Dorer à l’œuf', 'Insmeren met ei', 'Egg wash') },
					bake(6),
					serve
				]
			},
			{
				title: L('Pain complet tranché', 'Gesneden volkorenbrood', 'Sliced wholemeal'),
				story: L('« Un complet, tranché, merci ! »', '« Een volkoren, gesneden, dank je! »', '“One wholemeal, sliced, thanks!”'),
				steps: [wash, knead, proof, bake(8), { kind: 'do', station: 'trancheuse', act: L('Trancher (une fois refroidi)', 'Snijden (afgekoeld)', 'Slice it (once cooled)') }, serve]
			},
			{
				title: L('Question allergie', 'Vraag over allergie', 'Allergy question'),
				story: L('« Il y a des noix dans votre pain aux céréales ? Je suis allergique. »', '« Zitten er noten in uw meergranenbrood? Ik ben allergisch. »', '“Any nuts in your multigrain bread? I’m allergic.”'),
				patience: 40,
				par: 15,
				steps: [
					{
						kind: 'choose',
						station: 'comptoir',
						act: L('Répondre au client', 'De klant antwoorden', 'Answer the customer'),
						q: L('Le client est allergique aux fruits à coque. Tu…', 'De klant is allergisch voor noten. Jij…', 'The customer is allergic to nuts. You…'),
						options: [
							{ label: L('Vérifies la fiche allergènes du produit', 'Kijkt de allergenenfiche na', 'Check the allergen sheet'), ok: true, why: L('Oui. En Belgique, la boulangerie doit pouvoir informer sur les 14 allergènes.', 'Ja. In België moet de bakker kunnen informeren over de 14 allergenen.', 'Yes. In Belgium, bakeries must be able to inform about the 14 allergens.') },
							{ label: L('Dis « je crois pas »', 'Zegt « ik denk het niet »', 'Say “I don’t think so”'), ok: false, why: L('Jamais au hasard : une allergie peut être grave.', 'Nooit gokken: een allergie kan ernstig zijn.', 'Never guess: an allergy can be serious.') },
							{ label: L('Lui proposes de goûter', 'Laat hem proeven', 'Offer a taste'), ok: false, why: L('Surtout pas ! Il pourrait faire une réaction.', 'Zeker niet! Hij kan een reactie krijgen.', 'Absolutely not! He could have a reaction.') }
						]
					},
					serve
				]
			}
		],
		lines: {
			g_done: L('Servi : {what}. Le client repart avec le sourire.', 'Bediend: {what}. De klant vertrekt met een glimlach.', 'Served: {what}. The customer leaves smiling.'),
			b_gone: L('Le client en a eu marre d’attendre : {what} perdu.', 'De klant had genoeg van het wachten: {what} verloren.', 'The customer got tired of waiting: {what} lost.')
		},
		intro: {
			kicker: L('Boulanger·ère', 'Bakker', 'Baker'),
			title: L('4 h du matin, le fournil.', '4 uur ’s ochtends, de bakkerij.', '4 a.m., the bakery.'),
			text: L(
				'Les clients arrivent, la file s’allonge. Pétris, laisse pousser, enfourne au bon moment et sers sans faire attendre. Plusieurs commandes en même temps, comme en vrai.',
				'De klanten komen binnen, de rij wordt langer. Kneed, laat rijzen, bak op het juiste moment en bedien zonder te laten wachten. Meerdere bestellingen tegelijk, zoals in het echt.',
				'Customers come in, the line gets longer. Knead, let it rise, bake at the right time and serve without making anyone wait. Several orders at once, like the real thing.'
			),
			rule: L('Hygiène d’abord : mains lavées avant de toucher la pâte. Et sors le pain du four à temps !', 'Hygiëne eerst: handen wassen voor je het deeg aanraakt. En haal het brood op tijd uit de oven!', 'Hygiene first: wash your hands before touching dough. And take the bread out in time!'),
			steps: [
				[L('Lis le ticket', 'Lees het ticket', 'Read the ticket'), L('Chaque commande a ses étapes.', 'Elke bestelling heeft haar stappen.', 'Each order has its steps.')],
				[L('Clique le poste', 'Klik de post', 'Click the station'), L('Pétrin, four, comptoir…', 'Kneedmachine, oven, toonbank…', 'Mixer, oven, counter…')],
				[L('Gère le temps', 'Beheer de tijd', 'Watch the time'), L('Pendant que ça cuit, prépare la suite.', 'Terwijl het bakt, bereid je de rest voor.', 'While it bakes, prep the next one.')]
			],
			start: L('Ouvrir la boulangerie', 'De bakkerij openen', 'Open the bakery'),
			order: L('Commande', 'Bestelling', 'Order'),
			real: L(
				'Un·e boulanger·ère commence souvent vers 3-4 h. La baguette cuit environ 20 minutes à 240 °C, et la pâte pousse plusieurs heures. On l’apprend en alternance (IFAPME, EFP, Syntra) ou en école hôtelière.',
				'Een bakker begint vaak rond 3-4 uur. Een stokbrood bakt zo’n 20 minuten op 240 °C, en het deeg rijst urenlang. Je leert het via duaal leren (Syntra) of in een hotelschool.',
				'Bakers often start around 3-4 a.m. A baguette bakes about 20 minutes at 240 °C, and dough rises for hours. You learn it through apprenticeships (IFAPME, EFP, Syntra) or catering school.'
			)
		}
	};
};
