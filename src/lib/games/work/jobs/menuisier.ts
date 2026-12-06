// Menuisier·ère : l'atelier. Mesurer deux fois, couper une fois, protections obligatoires, poncer du gros au fin.
import { pick, type JobFactory } from '../types.ts';

export const menuisier: JobFactory = (locale) => {
	const L = pick(locale);
	const ppe = {
		kind: 'do' as const,
		station: 'epi',
		act: L('Lunettes et casque antibruit', 'Bril en gehoorbescherming', 'Goggles and ear defenders'),
		safety: true,
		why: L(
			'Stop ! Jamais de scie sans lunettes ni protection auditive. Un éclat dans l’œil, ça arrive en une seconde.',
			'Stop! Nooit zagen zonder bril en gehoorbescherming. Een splinter in je oog gebeurt in een seconde.',
			'Stop! Never saw without goggles and ear protection. A splinter in the eye happens in a second.'
		)
	};
	const cut = (secs: number) => ({ kind: 'wait' as const, station: 'scie', act: L('Couper à la scie', 'Zagen', 'Cut with the saw'), secs, window: 12 });
	const sand = {
		kind: 'choose' as const,
		station: 'ponceuse',
		act: L('Poncer', 'Schuren', 'Sand'),
		q: L('Quels grains de papier de verre, dans quel ordre ?', 'Welke korrels schuurpapier, in welke volgorde?', 'Which sandpaper grits, in what order?'),
		options: [
			{ label: L('80, puis 120, puis 180', '80, dan 120, dan 180', '80, then 120, then 180'), ok: true, why: L('Du gros au fin : chaque grain efface les rayures du précédent.', 'Van grof naar fijn: elke korrel wist de krassen van de vorige.', 'Coarse to fine: each grit removes the previous scratches.') },
			{ label: L('180, puis 80', '180, dan 80', '180, then 80'), ok: false, why: L('À l’envers : le 80 laisse des rayures que plus rien n’enlève.', 'Omgekeerd: de 80 laat krassen achter die niets meer wegwerkt.', 'Backwards: the 80 leaves scratches nothing removes.') },
			{ label: L('Juste du 40, ça va plus vite', 'Enkel 40, dat gaat sneller', 'Just 40, it’s faster'), ok: false, why: L('Le bois sera tout griffé.', 'Het hout wordt helemaal bekrast.', 'The wood will be all scratched.') }
		]
	};
	const deliver = { kind: 'do' as const, station: 'livraison', act: L('Livrer au client', 'Leveren aan de klant', 'Deliver to the client') };

	return {
		id: 'atelier',
		job: 'menuisier',
		href: '/jouer/menuisier',
		bg: 0xe9e1d0,
		floor: { w: 18, d: 12, color: 0xc9b89a, wall: 0xefe6d6 },
		people: 'customer',
		spots: [
			{ x: 8.2, z: 5.2 },
			{ x: 6, z: 5.4 }
		],
		stations: [
			{ id: 'etabli', label: L('Établi', 'Werkbank', 'Workbench'), x: -4, y: 1.6, z: -4.6 },
			{ id: 'epi', label: L('Protections', 'Bescherming', 'Safety gear'), x: -8.3, y: 2.2, z: -0.8 },
			{ id: 'scie', label: L('Scie circulaire', 'Cirkelzaag', 'Table saw'), x: 2.5, y: 1.6, z: -4.2 },
			{ id: 'ponceuse', label: L('Ponceuse', 'Schuurmachine', 'Sander'), x: 6.6, y: 1.6, z: -1.6 },
			{ id: 'montage', label: L('Table de montage', 'Montagetafel', 'Assembly table'), x: -1, y: 1.4, z: 1.2 },
			{ id: 'finition', label: L('Finition', 'Afwerking', 'Finishing'), x: -6, y: 1.4, z: 3.6 },
			{ id: 'livraison', label: L('Camionnette', 'Bestelwagen', 'Van'), x: 7, y: 2, z: 3.2 }
		],
		build: (b) => {
			// workbench with tools on the wall
			b.box(5, 1, 1.6, 0xa77b4f, -4, 0.5, -4.8);
			b.box(5.2, 0.15, 1.8, 0x8b6239, -4, 1.07, -4.8);
			b.box(5, 1.8, 0.06, 0xc7a77f, -4, 2.6, -5.95, false);
			for (let i = 0; i < 6; i++) b.box(0.12, 0.8, 0.1, i % 2 ? 0x9aa3ad : 0xe2725b, -6 + i * 0.8, 2.6, -5.85);
			// wood stack
			for (let i = 0; i < 5; i++) b.box(5, 0.22, 0.6, i % 2 ? 0xd9b48a : 0xc99f6f, -6, 0.15 + i * 0.24, -2.4);
			// table saw
			b.box(3, 1, 2, 0x5a6470, 2.5, 0.5, -4.4);
			b.box(3.2, 0.1, 2.2, 0x9aa3ad, 2.5, 1.05, -4.4, false);
			b.cyl(0.45, 0.45, 0.05, 0xe0e0e0, 2.5, 1.2, -4.4, 20);
			// sander bench
			b.box(2.6, 1, 1.4, 0xa77b4f, 6.6, 0.5, -1.6);
			b.box(0.8, 0.5, 0.5, 0xf2c94c, 6.6, 1.25, -1.6);
			// safety gear rack
			b.box(0.2, 1.6, 1.6, 0x8b6239, -8.85, 2, -0.8);
			b.box(0.3, 0.3, 0.6, 0x2b2f36, -8.6, 2.4, -1.2);
			b.box(0.3, 0.4, 0.4, 0xf2c94c, -8.6, 1.8, -0.4);
			// assembly table with a half-built cabinet
			b.box(4, 0.9, 2.4, 0xa77b4f, -1, 0.45, 1.2);
			b.box(1.6, 1.2, 0.8, 0xd9b48a, -1.5, 1.5, 1.2);
			b.box(0.3, 0.3, 0.6, 0x2b2f36, 0.4, 1.05, 1.4);
			// finishing corner
			b.box(2.4, 0.8, 1.6, 0x8b6239, -6, 0.4, 3.6);
			b.cyl(0.3, 0.3, 0.5, 0x6b8f3a, -6.6, 1.05, 3.4);
			// the van at the door
			b.box(4.2, 2, 2.2, 0xf7f7f5, 7, 1.2, 3.6);
			b.box(1.4, 1, 2.22, 0x5fa8d3, 8.4, 1.8, 3.6);
			b.cyl(0.4, 0.4, 2.3, 0x2b2f36, 5.8, 0.4, 3.6, 12);
			b.cyl(0.4, 0.4, 2.3, 0x2b2f36, 8.2, 0.4, 3.6, 12);
			// sawdust
			b.box(1.4, 0.04, 1, 0xe9d6b4, 3.4, 0.14, -2.8, false);
			b.person(-4, -3.4, 1);
		},
		maxOrders: 2,
		every: 15,
		patience: 80,
		par: 45,
		recipes: [
			{
				title: L('Étagère de 80 cm', 'Plank van 80 cm', '80 cm shelf'),
				story: L('« Une étagère de 80 cm pour mon salon, en pin. »', '« Een plank van 80 cm voor mijn woonkamer, in grenen. »', '“An 80 cm pine shelf for my living room.”'),
				steps: [
					{
						kind: 'choose',
						station: 'etabli',
						act: L('Mesurer et tracer', 'Meten en aftekenen', 'Measure and mark'),
						q: L('Le client veut 80 cm. Tu traces…', 'De klant wil 80 cm. Je tekent af…', 'The client wants 80 cm. You mark…'),
						options: [
							{ label: L('80 cm, et je mesure deux fois', '80 cm, en ik meet twee keer', '80 cm, and I measure twice'), ok: true, why: L('« Mesure deux fois, coupe une fois » : la règle des menuisiers.', '« Twee keer meten, één keer zagen »: de regel van elke schrijnwerker.', '“Measure twice, cut once”: the carpenter’s rule.') },
							{ label: L('À l’œil, ça ira', 'Op het oog, dat gaat wel', 'By eye, it’ll do'), ok: false, why: L('Raté de 3 cm : la planche est bonne pour la poubelle.', '3 cm ernaast: de plank kan de vuilbak in.', '3 cm off: the plank is ruined.') },
							{ label: L('8 cm', '8 cm', '8 cm'), ok: false, why: L('Ça fait une étagère pour une souris !', 'Dat is een plankje voor een muis!', 'That’s a shelf for a mouse!') }
						]
					},
					ppe,
					cut(3),
					sand,
					{ kind: 'do', station: 'montage', act: L('Pré-percer puis visser', 'Voorboren en dan schroeven', 'Pre-drill then screw') },
					deliver
				]
			},
			{
				title: L('Table basse en chêne', 'Eiken salontafel', 'Oak coffee table'),
				story: L('« Une table basse en chêne massif, avec une finition à l’huile. »', '« Een salontafel in massieve eik, afgewerkt met olie. »', '“A solid oak coffee table with an oil finish.”'),
				steps: [
					ppe,
					cut(4),
					{
						kind: 'choose',
						station: 'montage',
						act: L('Assembler les pieds', 'De poten verbinden', 'Join the legs'),
						q: L('Tu fixes les pieds comment ?', 'Hoe bevestig je de poten?', 'How do you attach the legs?'),
						options: [
							{ label: L('Tenon-mortaise et colle à bois', 'Pen-en-gat en houtlijm', 'Mortise and tenon with wood glue'), ok: true, why: L('L’assemblage classique : solide pour des dizaines d’années.', 'De klassieke verbinding: tientallen jaren stevig.', 'The classic joint: solid for decades.') },
							{ label: L('Avec du scotch', 'Met plakband', 'With tape'), ok: false, why: L('Elle ne tiendra pas une tasse de café.', 'Die houdt nog geen kop koffie.', 'It won’t hold a cup of coffee.') },
							{ label: L('Des clous plantés de travers', 'Schuin ingeslagen nagels', 'Nails hammered at an angle'), ok: false, why: L('Le chêne va fendre.', 'De eik zal splijten.', 'The oak will split.') }
						]
					},
					sand,
					{ kind: 'wait', station: 'finition', act: L('Huiler et laisser sécher', 'Oliën en laten drogen', 'Oil it and let it dry'), secs: 5, window: 14 },
					deliver
				]
			},
			{
				title: L('Porte qui frotte', 'Deur die schuurt', 'Sticking door'),
				story: L('« Ma porte de chambre frotte par terre depuis l’hiver. »', '« Mijn slaapkamerdeur schuurt over de vloer sinds de winter. »', '“My bedroom door has been rubbing the floor since winter.”'),
				steps: [
					{ kind: 'do', station: 'etabli', act: L('Repérer où ça frotte', 'Zoeken waar het schuurt', 'Find where it rubs') },
					{
						kind: 'choose',
						station: 'etabli',
						act: L('Comprendre la cause', 'De oorzaak begrijpen', 'Find the cause'),
						q: L('Pourquoi une porte en bois frotte en hiver ?', 'Waarom schuurt een houten deur in de winter?', 'Why does a wooden door stick in winter?'),
						options: [
							{ label: L('Le bois gonfle avec l’humidité', 'Hout zet uit door vocht', 'Wood swells with humidity'), ok: true, why: L('Oui, le bois « travaille ». On rabote juste ce qu’il faut.', 'Ja, hout « werkt ». Je schaaft net genoeg af.', 'Yes, wood “moves”. You plane just enough off.') },
							{ label: L('La porte a rétréci', 'De deur is gekrompen', 'The door shrank'), ok: false, why: L('C’est l’inverse : elle a gonflé.', 'Omgekeerd: ze is uitgezet.', 'The opposite: it swelled.') }
						]
					},
					ppe,
					{ kind: 'do', station: 'ponceuse', act: L('Raboter le bas de la porte', 'De onderkant afschaven', 'Plane the bottom edge') },
					deliver
				]
			}
		],
		lines: {
			b_gone: L('Le client a appelé un autre atelier : {what} perdu.', 'De klant belde een ander atelier: {what} verloren.', 'The client called another workshop: {what} lost.'),
			g_done: L('Livré : {what}. Du beau travail !', 'Geleverd: {what}. Mooi werk!', 'Delivered: {what}. Beautiful work!')
		},
		intro: {
			kicker: L('Menuisier·ère', 'Schrijnwerker', 'Carpenter'),
			title: L('L’atelier sent le bois.', 'Het atelier ruikt naar hout.', 'The workshop smells of wood.'),
			text: L(
				'Des clients commandent des meubles. Tu mesures, tu coupes, tu ponces, tu assembles et tu livres. Avec les vraies règles de l’atelier.',
				'Klanten bestellen meubels. Je meet, zaagt, schuurt, monteert en levert. Met de echte regels van het atelier.',
				'Clients order furniture. You measure, cut, sand, assemble and deliver. With the real workshop rules.'
			),
			rule: L('Lunettes et casque avant chaque coupe. On ne joue pas avec une scie.', 'Bril en gehoorbescherming voor elke zaagsnede. Met een zaag speel je niet.', 'Goggles and ear defenders before every cut. You don’t mess with a saw.'),
			steps: [
				[L('Lis la commande', 'Lees de bestelling', 'Read the order'), L('Chaque meuble a ses étapes.', 'Elk meubel heeft zijn stappen.', 'Each piece has its steps.')],
				[L('Clique la machine', 'Klik de machine', 'Click the machine'), L('Établi, scie, ponceuse…', 'Werkbank, zaag, schuurmachine…', 'Bench, saw, sander…')],
				[L('Livre à temps', 'Lever op tijd', 'Deliver on time'), L('Le client attend son meuble.', 'De klant wacht op zijn meubel.', 'The client is waiting.')]
			],
			start: L('Ouvrir l’atelier', 'Het atelier openen', 'Open the workshop'),
			order: L('Commande', 'Bestelling', 'Order'),
			real: L(
				'Menuisier·ère, ça s’apprend en technique de qualification, en alternance (IFAPME, EFP, Syntra) ou en promotion sociale. Le métier recrute beaucoup en Belgique.',
				'Schrijnwerker leer je in het technisch of beroepssecundair, via duaal leren (Syntra) of in het volwassenenonderwijs. Er is veel vraag naar in België.',
				'You learn carpentry in technical/vocational school, through apprenticeships (IFAPME, EFP, Syntra) or adult education. Very much in demand in Belgium.'
			)
		}
	};
};
