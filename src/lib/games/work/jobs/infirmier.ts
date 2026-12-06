// Infirmier·ère aux urgences : hygiène des mains, constantes, priorités, la règle des « 5 B » pour les médicaments.
import { pick, type JobFactory } from '../types.ts';

export const infirmier: JobFactory = (locale) => {
	const L = pick(locale);
	const gelIn = {
		kind: 'do' as const,
		station: 'gel',
		act: L('Désinfecter les mains', 'Handen ontsmetten', 'Sanitise your hands'),
		safety: true,
		why: L(
			'Stop ! Hygiène des mains avant chaque patient : c’est la règle n°1 à l’hôpital. C’est comme ça qu’on évite les infections.',
			'Stop! Handhygiëne voor elke patiënt: regel nummer 1 in het ziekenhuis. Zo vermijd je infecties.',
			'Stop! Hand hygiene before every patient: rule number one in hospitals. That’s how infections are avoided.'
		)
	};
	const gelOut = {
		...gelIn,
		act: L('Désinfecter les mains (après)', 'Handen ontsmetten (na)', 'Sanitise your hands (after)'),
		why: L('Et après le patient aussi ! Sinon tu emmènes ses microbes chez le suivant.', 'En na de patiënt ook! Anders neem je zijn microben mee naar de volgende.', 'After the patient too! Otherwise you carry their germs to the next one.')
	};
	const vitals = { kind: 'do' as const, station: 'moniteur', act: L('Prendre les constantes', 'Parameters meten', 'Check vital signs') };
	const triage = (ok: number, whyOk: string) => ({
		kind: 'choose' as const,
		station: 'tri',
		act: L('Donner une priorité', 'Prioriteit geven', 'Set a priority'),
		q: L('Quelle priorité pour ce patient ?', 'Welke prioriteit voor deze patiënt?', 'What priority for this patient?'),
		options: [
			{ label: L('Rouge : tout de suite', 'Rood: meteen', 'Red: right now'), ok: ok === 0, why: ok === 0 ? whyOk : L('Rouge, c’est quand la vie est en danger immédiat.', 'Rood is bij direct levensgevaar.', 'Red is for immediate danger to life.') },
			{ label: L('Orange : dans les 10 minutes', 'Oranje: binnen 10 minuten', 'Orange: within 10 minutes'), ok: ok === 1, why: ok === 1 ? whyOk : L('Pas si urgent, ou au contraire plus urgent. Regarde bien les signes.', 'Niet zo dringend, of net dringender. Kijk goed naar de tekens.', 'Not that urgent, or even more urgent. Look at the signs.') },
			{ label: L('Jaune : dans l’heure', 'Geel: binnen het uur', 'Yellow: within the hour'), ok: ok === 2, why: ok === 2 ? whyOk : L('Ce n’est pas la bonne priorité ici.', 'Dat is hier niet de juiste prioriteit.', 'That’s not the right priority here.') },
			{ label: L('Vert : peut attendre', 'Groen: kan wachten', 'Green: can wait'), ok: ok === 3, why: ok === 3 ? whyOk : L('Trop risqué de le faire attendre !', 'Te riskant om te laten wachten!', 'Too risky to make them wait!') }
		]
	});

	return {
		id: 'urgences',
		job: 'infirmier',
		href: '/jouer/infirmier',
		bg: 0xdbeef3,
		floor: { w: 18, d: 12, color: 0xe6ecef, wall: 0xf4f8fa },
		people: 'patient',
		spots: [
			{ x: 3.5, z: 4.6 },
			{ x: 5.8, z: 4.6 },
			{ x: 8.1, z: 4.6 }
		],
		stations: [
			{ id: 'gel', label: L('Gel hydroalcoolique', 'Handgel', 'Hand gel'), x: -8.4, y: 2, z: -1 },
			{ id: 'tri', label: L('Accueil et tri', 'Onthaal en triage', 'Triage desk'), x: 6, y: 1.6, z: 1.8 },
			{ id: 'moniteur', label: L('Moniteur', 'Monitor', 'Monitor'), x: -6.6, y: 2.4, z: -4.4 },
			{ id: 'box', label: L('Box de soins', 'Behandelbox', 'Care bay'), x: -3, y: 1.2, z: -3.2 },
			{ id: 'pharma', label: L('Pharmacie', 'Apotheek', 'Pharmacy'), x: 2.6, y: 2.8, z: -5 },
			{ id: 'medecin', label: L('Médecin', 'Arts', 'Doctor'), x: 6.5, y: 2.2, z: -3.8 }
		],
		build: (b) => {
			// green stripe on the walls
			b.box(18, 0.3, 0.05, 0x7cc4a4, 0, 1.2, -5.98, false);
			b.box(0.05, 0.3, 12, 0x7cc4a4, -8.98, 1.2, 0, false);
			// bed with curtain rail
			b.box(2, 0.7, 3.6, 0xdfe3e8, -3, 0.65, -3.4);
			b.box(1.9, 0.25, 3.4, 0xffffff, -3, 1.1, -3.4);
			b.box(1.4, 0.25, 0.7, 0xcfe0ff, -3, 1.3, -4.7);
			b.box(0.08, 3, 0.08, 0xb9bec5, -5, 1.5, -1.4);
			b.box(0.08, 0.08, 4.4, 0xb9bec5, -5, 3, -3.6);
			b.box(0.06, 2.2, 3, 0x9fd3c6, -5.05, 1.9, -4.4);
			// monitor on a pole
			b.box(0.12, 2.4, 0.12, 0x9aa3ad, -6.6, 1.2, -4.4);
			b.box(1, 0.8, 0.2, 0x2b2f36, -6.6, 2.4, -4.4);
			b.glow(0.8, 0.6, 0.05, 0x34d17a, -6.6, 2.4, -4.28);
			// pharmacy cabinet
			b.box(2.6, 3, 1, 0xf7f7f5, 2.6, 1.5, -5.4);
			for (let i = 0; i < 3; i++) b.box(2.4, 0.06, 0.9, 0xc7ccd2, 2.6, 0.9 + i * 0.8, -5.3);
			b.box(0.4, 0.4, 0.06, 0x34a36b, 2.6, 2.9, -4.88);
			// doctor's desk
			b.box(3, 1, 1.4, 0xe9e5dc, 6.5, 0.5, -4.4);
			b.box(1, 0.7, 0.1, 0x2b2f36, 6.5, 1.4, -4.8);
			// gel dispenser and sink
			b.box(0.2, 0.6, 0.4, 0xf7f7f5, -8.85, 1.8, -1);
			b.box(1, 0.9, 1.4, 0xf7f7f5, -8.4, 0.45, 1.5);
			// triage desk and waiting chairs
			b.box(3.4, 1.2, 1.4, 0xe9e5dc, 6, 0.6, 1.8);
			b.box(1, 0.6, 0.1, 0x2b2f36, 6.4, 1.6, 1.5);
			for (let i = 0; i < 4; i++) b.box(1, 0.5, 1, 0x3e7cb1, 2.5 + i * 2.3, 0.45, 5.6);
			// crash cart
			b.box(1, 1.2, 0.8, 0xe0243f, 0, 0.7, -5.2);
			b.person(6.5, -3.2, 3);
		},
		maxOrders: 3,
		every: 12,
		patience: 75,
		par: 40,
		recipes: [
			{
				title: L('Douleur à la poitrine', 'Pijn op de borst', 'Chest pain'),
				story: L('Homme, 58 ans : ça serre dans la poitrine depuis 20 minutes, il transpire.', 'Man, 58: drukkende pijn op de borst sinds 20 minuten, hij zweet.', 'Man, 58: tight chest pain for 20 minutes, sweating.'),
				steps: [
					gelIn,
					vitals,
					{
						kind: 'choose',
						station: 'box',
						act: L('Décider quoi faire', 'Beslissen wat te doen', 'Decide what to do'),
						q: L('Tension un peu haute, pouls rapide. Tu fais quoi en premier ?', 'Bloeddruk wat hoog, snelle pols. Wat doe je eerst?', 'Blood pressure a bit high, fast pulse. What first?'),
						options: [
							{ label: L('Un ECG, et je préviens le médecin', 'Een ECG, en ik verwittig de arts', 'An ECG, and I alert the doctor'), ok: true, why: L('Oui : douleur thoracique = ECG tout de suite. Ça peut être le cœur.', 'Ja: pijn op de borst = meteen een ECG. Het kan het hart zijn.', 'Yes: chest pain = ECG right away. It could be the heart.') },
							{ label: L('Un verre d’eau et il attend', 'Een glas water en hij wacht', 'A glass of water and he waits'), ok: false, why: L('Trop dangereux : ça peut être un infarctus.', 'Te gevaarlijk: het kan een hartaanval zijn.', 'Too dangerous: it could be a heart attack.') },
							{ label: L('Je le renvoie chez son généraliste', 'Ik stuur hem naar zijn huisarts', 'I send him to his GP'), ok: false, why: L('Non, il doit être vu ici, et vite.', 'Nee, hij moet hier gezien worden, en snel.', 'No, he must be seen here, and fast.') }
						]
					},
					{ kind: 'do', station: 'medecin', act: L('Prévenir le médecin', 'De arts verwittigen', 'Alert the doctor') },
					gelOut
				]
			},
			{
				title: L('Cheville au foot', 'Enkel bij voetbal', 'Football ankle'),
				story: L('Fille, 17 ans : elle s’est tordu la cheville au match, elle marche en boitant.', 'Meisje, 17: enkel verzwikt tijdens de match, ze loopt mank.', 'Girl, 17: twisted her ankle at a match, limping.'),
				steps: [
					gelIn,
					{ kind: 'do', station: 'box', act: L('Examiner la cheville', 'De enkel onderzoeken', 'Examine the ankle') },
					triage(3, L('Oui : elle marche, ça va. Vert, elle peut attendre un peu.', 'Ja: ze kan stappen. Groen, ze kan even wachten.', 'Yes: she can walk. Green, she can wait a bit.')),
					{ kind: 'do', station: 'box', act: L('Glace et jambe surélevée', 'IJs en been omhoog', 'Ice and raise the leg') },
					gelOut
				]
			},
			{
				title: L('Fièvre et toux', 'Koorts en hoest', 'Fever and cough'),
				story: L('Femme, 34 ans : 39 °C depuis deux jours. Le médecin a prescrit du paracétamol.', 'Vrouw, 34: al twee dagen 39 °C. De arts schreef paracetamol voor.', 'Woman, 34: 39 °C for two days. The doctor prescribed paracetamol.'),
				steps: [
					gelIn,
					vitals,
					{
						kind: 'choose',
						station: 'pharma',
						act: L('Préparer le médicament', 'Medicatie klaarmaken', 'Prepare the medicine'),
						q: L('Avant de donner le paracétamol, tu vérifies…', 'Voor je de paracetamol geeft, controleer je…', 'Before giving the paracetamol, you check…'),
						options: [
							{ label: L('Le bon patient, le bon médicament, la bonne dose, la bonne voie, le bon moment', 'Juiste patiënt, medicatie, dosis, toedieningsweg en tijdstip', 'Right patient, drug, dose, route and time'), ok: true, why: L('Parfait, c’est la règle des « 5 B ». On vérifie aussi son bracelet.', 'Perfect, dat zijn de « 5 J’s ». Je checkt ook haar polsbandje.', 'Perfect, that’s the “5 rights”. You check her wristband too.') },
							{ label: L('Rien, le médecin l’a dit', 'Niks, de arts heeft het gezegd', 'Nothing, the doctor said so'), ok: false, why: L('Une erreur de patient ou de dose, ça arrive vite. On vérifie toujours.', 'Een fout in patiënt of dosis is snel gebeurd. Altijd controleren.', 'Wrong patient or dose happens fast. Always check.') },
							{ label: L('Juste la couleur du comprimé', 'Alleen de kleur van de pil', 'Just the pill colour'), ok: false, why: L('Beaucoup de comprimés se ressemblent. Lis l’étiquette !', 'Veel pillen lijken op elkaar. Lees het etiket!', 'Lots of pills look alike. Read the label!') }
						]
					},
					{ kind: 'do', station: 'box', act: L('Donner le médicament', 'De medicatie geven', 'Give the medicine') },
					gelOut
				]
			},
			{
				title: L('Ne respire pas bien', 'Ademt moeilijk', 'Struggling to breathe'),
				story: L('Homme, 70 ans : il respire très vite, ses lèvres deviennent bleues.', 'Man, 70: ademt heel snel, zijn lippen worden blauw.', 'Man, 70: breathing very fast, lips turning blue.'),
				patience: 45,
				steps: [
					gelIn,
					triage(0, L('Oui : lèvres bleues = le manque d’oxygène met sa vie en danger. Rouge, tout de suite.', 'Ja: blauwe lippen = zuurstoftekort, levensgevaar. Rood, meteen.', 'Yes: blue lips = not enough oxygen, life in danger. Red, right now.')),
					{ kind: 'do', station: 'moniteur', act: L('Oxygène et saturation', 'Zuurstof en saturatie', 'Oxygen and saturation') },
					{ kind: 'do', station: 'medecin', act: L('Appeler le médecin en urgence', 'De arts dringend roepen', 'Call the doctor urgently') },
					gelOut
				]
			}
		],
		lines: {
			b_gone: L('Le patient a attendu trop longtemps : un·e collègue a dû le prendre.', 'De patiënt wachtte te lang: een collega moest hem overnemen.', 'The patient waited too long: a colleague had to take over.'),
			g_done: L('Patient pris en charge : {what}.', 'Patiënt verzorgd: {what}.', 'Patient cared for: {what}.')
		},
		intro: {
			kicker: L('Infirmier·ère', 'Verpleegkundige', 'Nurse'),
			title: L('Garde aux urgences.', 'Dienst op spoed.', 'A shift in A&E.'),
			text: L(
				'Les patients arrivent. Tu prends leurs constantes, tu décides qui passe en premier, tu prépares les médicaments sans erreur. Et tu ne sautes jamais l’hygiène des mains.',
				'Patiënten komen binnen. Je meet hun parameters, beslist wie eerst gaat en maakt medicatie klaar zonder fouten. En je slaat de handhygiëne nooit over.',
				'Patients come in. You check their vitals, decide who goes first and prepare medicine without mistakes. And you never skip hand hygiene.'
			),
			rule: L('Avant et après chaque patient : gel hydroalcoolique. Toujours.', 'Voor en na elke patiënt: handgel. Altijd.', 'Before and after every patient: hand gel. Always.'),
			steps: [
				[L('Lis le dossier', 'Lees het dossier', 'Read the file'), L('Chaque patient a ses étapes.', 'Elke patiënt heeft zijn stappen.', 'Every patient has their steps.')],
				[L('Décide', 'Beslis', 'Decide'), L('Priorités, médicaments : comme en vrai.', 'Prioriteiten, medicatie: zoals in het echt.', 'Priorities, medicine: like the real thing.')],
				[L('Ne fais pas attendre', 'Laat niet wachten', 'Don’t keep them waiting'), L('Les cas graves d’abord.', 'Ernstige gevallen eerst.', 'Serious cases first.')]
			],
			start: L('Commencer la garde', 'De dienst starten', 'Start the shift'),
			order: L('Patient', 'Patiënt', 'Patient'),
			real: L(
				'Aux urgences, on trie les patients par couleur selon la gravité. Infirmier·ère, c’est un bachelier de 4 ans en haute école. On travaille en équipe, de jour comme de nuit.',
				'Op spoed worden patiënten per kleur getrieerd volgens de ernst. Verpleegkundige is een bachelor van 4 jaar aan een hogeschool. Je werkt in team, dag en nacht.',
				'In A&E, patients are sorted by colour according to severity. Nursing is a 4-year bachelor at a university college. You work in a team, day and night.'
			)
		}
	};
};
