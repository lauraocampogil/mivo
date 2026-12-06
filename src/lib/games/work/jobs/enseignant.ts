// Enseignant·e : une journée de classe. Accrocher, expliquer, aider celui qui bloque, gérer une dispute, l'alarme incendie.
import { pick, type JobFactory } from '../types.ts';

export const enseignant: JobFactory = (locale) => {
	const L = pick(locale);
	return {
		id: 'classe',
		job: 'enseignant',
		href: '/jouer/enseignant',
		bg: 0xf4e7c9,
		floor: { w: 18, d: 12, color: 0xd9b48a, wall: 0xf5efe6 },
		people: 'none',
		spots: [],
		stations: [
			{ id: 'bureau', label: L('Ton bureau', 'Jouw bureau', 'Your desk'), x: 5.5, y: 1.6, z: -3.4 },
			{ id: 'tableau', label: L('Tableau', 'Bord', 'Board'), x: 0, y: 2.6, z: -5.7 },
			{ id: 'groupeA', label: L('Groupe du fond', 'Groep achteraan', 'Back group'), x: -4, y: 1.6, z: 2.4 },
			{ id: 'groupeB', label: L('Groupe près de la fenêtre', 'Groep bij het raam', 'Window group'), x: -5, y: 1.6, z: -2 },
			{ id: 'eleve', label: L('Inès', 'Inès', 'Inès'), x: 2, y: 2.2, z: 0.4 },
			{ id: 'porte', label: L('Porte', 'Deur', 'Door'), x: 7.6, y: 2.4, z: 3.6 }
		],
		build: (b) => {
			// board
			b.box(7, 2.2, 0.12, 0x2f5d4a, 0, 2.3, -5.9);
			b.box(7.4, 0.12, 0.3, 0x9b6b43, 0, 1.15, -5.8);
			b.box(1.6, 0.06, 0.02, 0xf4f4f4, -1.5, 2.8, -5.83, false);
			b.box(2.2, 0.06, 0.02, 0xf4f4f4, 0.8, 2.4, -5.83, false);
			// windows
			for (const z of [-3, 1]) b.box(0.08, 1.4, 2.2, 0x9fd3f0, -8.95, 2.4, z, false);
			// teacher desk
			b.box(3, 1, 1.4, 0x9b6b43, 5.5, 0.5, -3.6);
			b.box(0.8, 0.5, 0.06, 0x2b2f36, 5.8, 1.3, -3.9);
			b.box(0.9, 0.2, 0.6, 0xf4f1ea, 4.8, 1.1, -3.4);
			// student desks in groups, with students
			const desk = (x: number, z: number) => {
				b.box(1.6, 0.8, 1, 0xd0b082, x, 0.4, z);
				b.box(0.8, 0.5, 0.8, 0x3e7cb1, x, 0.25, z + 0.9);
			};
			[
				[-5, 2],
				[-3, 2],
				[-5, 3.3],
				[-3, 3.3],
				[-6, -2.4],
				[-4, -2.4],
				[2, 0],
				[0, 0],
				[0, 2.6],
				[2, 2.6]
			].forEach(([x, z]) => desk(x, z));
			[
				[-5, 2.9],
				[-3, 2.9],
				[-6, -1.5],
				[-4, -1.5],
				[0, 0.9],
				[0, 3.5],
				[2, 3.5]
			].forEach(([x, z], i) => b.person(x, z, i));
			b.person(2, 0.9, 1);
			// bookshelf and plant
			b.box(0.6, 2.4, 3, 0x9b6b43, -8.6, 1.2, 4);
			for (let i = 0; i < 3; i++) b.box(0.4, 0.5, 2.6, [0xe2725b, 0x3e7cb1, 0xf2c94c][i], -8.5, 0.6 + i * 0.75, 4);
			// door
			b.box(1.6, 2.8, 0.15, 0x8b6239, 7.6, 1.4, 4.9);
			b.box(0.15, 0.15, 0.2, 0xf2c94c, 7, 1.4, 4.8);
			// clock
			b.cyl(0.4, 0.4, 0.08, 0xffffff, 4.5, 3.1, -5.9, 18);
		},
		maxOrders: 2,
		every: 15,
		patience: 70,
		par: 40,
		recipes: [
			{
				title: L('Cours sur les fractions', 'Les over breuken', 'Lesson on fractions'),
				story: L('Deuxième heure, la classe est encore à moitié endormie.', 'Tweede lesuur, de klas is nog half wakker.', 'Second period, the class is half asleep.'),
				steps: [
					{
						kind: 'choose',
						station: 'bureau',
						act: L('Préparer l’accroche', 'De start voorbereiden', 'Prepare the hook'),
						q: L('Comment tu démarres le cours ?', 'Hoe start je de les?', 'How do you start the lesson?'),
						options: [
							{ label: L('Une question concrète : « Comment partager 3 pizzas entre 4 ? »', 'Een concrete vraag: « Hoe verdeel je 3 pizza’s over 4? »', 'A concrete question: “How do you share 3 pizzas between 4?”'), ok: true, why: L('Tout le monde a un avis sur les pizzas. La classe se réveille !', 'Iedereen heeft een mening over pizza. De klas wordt wakker!', 'Everyone has an opinion on pizza. The class wakes up!') },
							{ label: L('Lire le manuel pendant 20 minutes', '20 minuten uit het handboek lezen', 'Read the textbook for 20 minutes'), ok: false, why: L('Au bout de 5 minutes, plus personne n’écoute.', 'Na 5 minuten luistert niemand nog.', 'After 5 minutes, nobody’s listening.') },
							{ label: L('Une interro surprise', 'Een onverwachte toets', 'A surprise quiz'), ok: false, why: L('Sur une matière pas encore vue ? Panique générale.', 'Over leerstof die nog niet gezien is? Algemene paniek.', 'On something not taught yet? Total panic.') }
						]
					},
					{ kind: 'do', station: 'tableau', act: L('Expliquer avec un dessin', 'Uitleggen met een tekening', 'Explain with a drawing') },
					{ kind: 'do', station: 'groupeA', act: L('Faire travailler en groupes', 'In groepjes laten werken', 'Get groups working') },
					{
						kind: 'choose',
						station: 'eleve',
						act: L('Aider Inès', 'Inès helpen', 'Help Inès'),
						q: L('Inès lâche son crayon : « Je suis nulle en maths. »', 'Inès legt haar potlood neer: « Ik ben slecht in wiskunde. »', 'Inès drops her pencil: “I’m useless at maths.”'),
						options: [
							{ label: L('Tu t’assois à côté d’elle et tu repars d’un exemple qu’elle réussit', 'Je gaat naast haar zitten en vertrekt van een voorbeeld dat ze wel kan', 'Sit with her and start from an example she can do'), ok: true, why: L('Oui : elle reprend confiance, et elle trouve la suite toute seule.', 'Ja: ze krijgt weer vertrouwen en vindt de rest zelf.', 'Yes: she gets her confidence back and finds the rest herself.') },
							{ label: L('« Fais un effort »', '« Doe wat moeite »', '“Make an effort”'), ok: false, why: L('Elle se ferme. Elle faisait déjà un effort.', 'Ze klapt dicht. Ze deed al moeite.', 'She shuts down. She was already trying.') },
							{ label: L('Tu lui donnes la réponse', 'Je geeft haar het antwoord', 'Give her the answer'), ok: false, why: L('Elle a la réponse… mais elle n’a rien compris.', 'Ze heeft het antwoord… maar begrijpt niets.', 'She has the answer… but understood nothing.') }
						]
					},
					{ kind: 'wait', station: 'bureau', act: L('Corriger les exercices', 'De oefeningen verbeteren', 'Mark the exercises'), secs: 5, window: 14 }
				]
			},
			{
				title: L('Dispute au fond', 'Ruzie achteraan', 'Fight at the back'),
				story: L('Ça crie dans le groupe du fond. Deux élèves se lèvent.', 'Er wordt geroepen in de groep achteraan. Twee leerlingen staan op.', 'Shouting in the back group. Two students stand up.'),
				patience: 35,
				par: 15,
				steps: [
					{
						kind: 'choose',
						station: 'groupeA',
						act: L('Calmer la situation', 'De situatie kalmeren', 'Calm things down'),
						q: L('Deux élèves se disputent fort. Tu…', 'Twee leerlingen maken luid ruzie. Jij…', 'Two students are arguing loudly. You…'),
						options: [
							{ label: L('T’approches calmement, sépares, et en parles après le cours', 'Komt rustig dichterbij, zet ze uit elkaar en praat er na de les over', 'Walk over calmly, separate them, talk after class'), ok: true, why: L('Bien vu : tu protèges la classe et tu règles le fond du problème plus tard, à froid.', 'Goed gezien: je beschermt de klas en lost het later rustig op.', 'Well done: you protect the class and sort the real issue later, calmly.') },
							{ label: L('Cries plus fort qu’eux', 'Roept harder dan hen', 'Shout louder than them'), ok: false, why: L('Toute la classe s’énerve maintenant.', 'Nu is de hele klas opgewonden.', 'Now the whole class is wound up.') },
							{ label: L('Fais comme si tu n’avais rien vu', 'Doet alsof je niets zag', 'Pretend you saw nothing'), ok: false, why: L('Ça dégénère pendant la récré.', 'Het loopt uit de hand tijdens de speeltijd.', 'It blows up at break.') }
						]
					},
					{ kind: 'do', station: 'tableau', act: L('Relancer le cours', 'De les herstarten', 'Restart the lesson') }
				]
			},
			{
				title: L('Alarme incendie', 'Brandalarm', 'Fire alarm'),
				story: L('L’alarme sonne. Exercice ou pas, on évacue.', 'Het alarm gaat af. Oefening of niet, we evacueren.', 'The alarm goes off. Drill or not, you evacuate.'),
				patience: 40,
				par: 20,
				steps: [
					{ kind: 'do', station: 'groupeB', act: L('Faire laisser les sacs et mettre en rang', 'Tassen laten staan, in de rij', 'Leave bags, line up') },
					{
						kind: 'do',
						station: 'bureau',
						act: L('Prendre la liste des élèves', 'De klaslijst nemen', 'Take the class list'),
						safety: true,
						why: L(
							'Stop ! Sans la liste, impossible de vérifier dehors que personne n’est resté dans le bâtiment.',
							'Stop! Zonder lijst kan je buiten niet nagaan of er niemand achterbleef.',
							'Stop! Without the list, you can’t check outside that nobody stayed inside.'
						)
					},
					{ kind: 'do', station: 'porte', act: L('Sortir calmement, sans courir', 'Rustig naar buiten, niet lopen', 'Exit calmly, no running') }
				]
			},
			{
				title: L('Réunion avec un parent', 'Oudercontact', 'Parent meeting'),
				story: L('Le papa de Yanis s’inquiète de ses notes.', 'De papa van Yanis maakt zich zorgen over zijn punten.', 'Yanis’s dad is worried about his grades.'),
				steps: [
					{ kind: 'do', station: 'bureau', act: L('Préparer les points forts et à travailler', 'Sterke punten en werkpunten klaarleggen', 'Prepare strengths and areas to work on') },
					{
						kind: 'choose',
						station: 'porte',
						act: L('Accueillir le parent', 'De ouder ontvangen', 'Welcome the parent'),
						q: L('Le papa est tendu. Tu commences par…', 'De papa is gespannen. Je begint met…', 'The dad is tense. You start with…'),
						options: [
							{ label: L('Ce qui va bien, puis un plan concret', 'Wat goed gaat, dan een concreet plan', 'What’s going well, then a concrete plan'), ok: true, why: L('Il se détend et vous travaillez ensemble pour Yanis.', 'Hij ontspant en jullie werken samen voor Yanis.', 'He relaxes and you work together for Yanis.') },
							{ label: L('La liste de tout ce qui ne va pas', 'De lijst van alles wat niet goed gaat', 'A list of everything wrong'), ok: false, why: L('Il se braque. La réunion tourne au conflit.', 'Hij klapt dicht. Het gesprek wordt een conflict.', 'He gets defensive. It turns into a fight.') }
						]
					},
					{ kind: 'do', station: 'bureau', act: L('Noter ce que vous avez décidé', 'Noteren wat jullie beslisten', 'Write down what you agreed') }
				]
			}
		],
		lines: {
			b_gone: L('Tu n’as pas réagi à temps : un·e collègue a dû intervenir.', 'Je reageerde niet op tijd: een collega moest ingrijpen.', 'You didn’t react in time: a colleague had to step in.'),
			g_done: L('Géré : {what}. La classe avance.', 'Geregeld: {what}. De klas gaat vooruit.', 'Handled: {what}. The class moves on.')
		},
		intro: {
			kicker: L('Enseignant·e', 'Leerkracht', 'Teacher'),
			title: L('Ta classe, tes règles.', 'Jouw klas, jouw regels.', 'Your class, your rules.'),
			text: L(
				'Un cours à faire passer, une élève qui bloque, une dispute, l’alarme incendie… Tu gères la classe comme un·e vrai·e prof.',
				'Een les die moet landen, een leerling die vastzit, ruzie, het brandalarm… Je leidt de klas zoals een echte leerkracht.',
				'A lesson to get across, a student who’s stuck, a fight, the fire alarm… You run the class like a real teacher.'
			),
			rule: L('En cas d’alarme : la liste des élèves, toujours. On compte tout le monde dehors.', 'Bij alarm: altijd de klaslijst. Buiten tel je iedereen.', 'In an alarm: always the class list. You count everyone outside.'),
			steps: [
				[L('Lis la situation', 'Lees de situatie', 'Read the situation'), L('Chaque moment a ses étapes.', 'Elk moment heeft zijn stappen.', 'Each moment has its steps.')],
				[L('Choisis bien', 'Kies goed', 'Choose well'), L('Tes réactions changent tout.', 'Je reacties veranderen alles.', 'Your reactions change everything.')],
				[L('Garde le rythme', 'Hou het tempo', 'Keep the pace'), L('La sonnerie n’attend pas.', 'De bel wacht niet.', 'The bell won’t wait.')]
			],
			start: L('Entrer en classe', 'De klas binnengaan', 'Enter the classroom'),
			order: L('Situation', 'Situatie', 'Situation'),
			real: L(
				'Pour enseigner en secondaire inférieur ou en primaire : un bachelier en haute école (4 ans depuis la réforme). Pour le secondaire supérieur : un master avec une formation pédagogique.',
				'Om les te geven in het lager of eerste graad secundair: een bachelor aan een hogeschool. Voor de hogere graden: een master met een educatieve opleiding.',
				'To teach primary or lower secondary: a bachelor at a university college. For upper secondary: a master’s plus teacher training.'
			)
		}
	};
};
