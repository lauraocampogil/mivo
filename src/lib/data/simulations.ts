// Simulations « une journée dans la peau de… ».
// ⚠️ Contenu à faire relire par un·e professionnel·le du métier avant le lancement.

import type { Locale } from './professions.ts';
import type { Hat } from '#lib/components/Mivo.svelte';

type L = Record<Locale, string>;

export interface Choice {
	text: L;
	good: boolean;
	feedback: L;
}

interface BaseStep {
	time: string;
	title: L;
	text: L;
	/** seconds to answer; when it runs out the step counts as missed */
	timer?: number;
}

export type Step =
	| (BaseStep & { kind: 'intro' })
	| (BaseStep & { kind: 'choice'; part: string; choices: Choice[] })
	| (BaseStep & {
			kind: 'order';
			part: string;
			items: { id: string; label: L; detail: L }[];
			answer: string[];
			success: L;
			fail: L;
	  })
	| (BaseStep & {
			kind: 'pick';
			part: string;
			items: { id: string; label: L }[];
			answer: string[];
			success: L;
			fail: L;
	  });

export interface Simulation {
	id: string;
	professionId: string;
	hat: Hat;
	/** what you're responsible for: drops on every mistake, someone takes over at 0 (nobody dies) */
	stakes: { label: L; takeover: L };
	parts: { id: string; label: L }[];
	steps: Step[];
	reality: L;
}

import { moreSimulations } from './simulations-more.ts';
import { sixSimulations } from './simulations-six.ts';

const baseSimulations: Simulation[] = [
	{
		id: 'infirmier',
		professionId: 'infirmier',
		hat: 'enfermero',
		stakes: {
			label: { fr: 'État de tes patients', nl: 'Toestand van je patiënten', en: 'Your patients’ condition' },
			takeover: {
				fr: 'L’état de tes patients s’est aggravé. Le médecin reprend la main et stabilise tout le monde. Ça arrive aussi aux pros : on apprend, on recommence.',
				nl: 'De toestand van je patiënten is verslechterd. De arts neemt het over en stabiliseert iedereen. Dat overkomt ook pro’s: je leert, je begint opnieuw.',
				en: 'Your patients got worse. The doctor takes over and stabilises everyone. It happens to pros too: you learn, you go again.'
			}
		},
		parts: [
			{ id: 'care', label: { fr: 'Le contact avec les patients', nl: 'Het contact met patiënten', en: 'Being with patients' } },
			{ id: 'urgent', label: { fr: 'Décider vite quand c’est urgent', nl: 'Snel beslissen bij spoed', en: 'Deciding fast when it’s urgent' } },
			{ id: 'precision', label: { fr: 'La précision avec les médicaments', nl: 'Nauwkeurig werken met medicatie', en: 'Being precise with medication' } }
		],
		steps: [
			{
				kind: 'intro',
				time: '07:00',
				title: { fr: 'Ton service commence', nl: 'Je dienst begint', en: 'Your shift starts' },
				text: {
					fr: 'Tu es infirmier·ère au 3e étage d’un hôpital bruxellois. 8 patients, une collègue, et un café qui refroidit déjà.',
					nl: 'Je bent verpleegkundige op de 3e verdieping van een Brussels ziekenhuis. 8 patiënten, één collega, en een koffie die al afkoelt.',
					en: 'You’re a nurse on the 3rd floor of a Brussels hospital. 8 patients, one colleague, and a coffee that’s already going cold.'
				}
			},
			{
				kind: 'choice',
				part: 'care',
				time: '07:15',
				timer: 25,
				title: { fr: 'La relève', nl: 'De overdracht', en: 'The handover' },
				text: {
					fr: 'L’infirmière de nuit te dit : « M. Peeters, chambre 12, a mal dormi et il a chaud. » Tu fais quoi en premier ?',
					nl: 'De nachtverpleegkundige zegt: “Meneer Peeters, kamer 12, heeft slecht geslapen en heeft het warm.” Wat doe je eerst?',
					en: 'The night nurse tells you: “Mr Peeters, room 12, slept badly and feels hot.” What do you do first?'
				},
				choices: [
					{
						text: { fr: 'Je vais prendre sa température et je la note', nl: 'Ik ga zijn temperatuur meten en noteer het', en: 'I go take his temperature and write it down' },
						good: true,
						feedback: {
							fr: 'Exact. D’abord on mesure, ensuite on décide. C’est 80 % du métier.',
							nl: 'Juist. Eerst meten, dan beslissen. Dat is 80% van de job.',
							en: 'Exactly. Measure first, then decide. That’s 80% of the job.'
						}
					},
					{
						text: { fr: 'Je lui donne un médicament de l’armoire', nl: 'Ik geef hem een medicijn uit de kast', en: 'I give him a pill from the cabinet' },
						good: false,
						feedback: {
							fr: 'Wow, doucement. On ne donne jamais un médicament sans prescription ni vérification.',
							nl: 'Rustig aan. Je geeft nooit medicatie zonder voorschrift of controle.',
							en: 'Whoa, slow down. You never give medication without a prescription and a check.'
						}
					},
					{
						text: { fr: 'J’attends que le médecin passe à 10 h', nl: 'Ik wacht tot de arts om 10 uur langskomt', en: 'I wait for the doctor’s round at 10' },
						good: false,
						feedback: {
							fr: 'Trois heures d’attente pour de la fièvre ? Le médecin voudra des infos. C’est toi qui les récoltes.',
							nl: 'Drie uur wachten met koorts? De arts wil info. Jij verzamelt die.',
							en: 'Three hours with a fever? The doctor will want info. You’re the one who collects it.'
						}
					}
				]
			},
			{
				kind: 'order',
				part: 'urgent',
				time: '09:40',
				timer: 20,
				title: { fr: 'Trois sonnettes en même temps', nl: 'Drie bellen tegelijk', en: 'Three call bells at once' },
				text: {
					fr: 'Touche les patients dans l’ordre où tu vas les voir, du plus urgent au moins urgent.',
					nl: 'Tik de patiënten aan in de volgorde waarin je ze bezoekt, van dringend naar minst dringend.',
					en: 'Tap the patients in the order you’ll see them, from most to least urgent.'
				},
				items: [
					{
						id: 'janssens',
						label: { fr: 'M. Janssens, ch. 8', nl: 'Meneer Janssens, k. 8', en: 'Mr Janssens, room 8' },
						detail: { fr: 'Voudrait un verre d’eau', nl: 'Wil graag een glas water', en: 'Would like a glass of water' }
					},
					{
						id: 'dubois',
						label: { fr: 'Mme Dubois, ch. 3', nl: 'Mevrouw Dubois, k. 3', en: 'Mrs Dubois, room 3' },
						detail: { fr: 'Douleur dans la poitrine, elle transpire', nl: 'Pijn op de borst, ze zweet', en: 'Chest pain, she’s sweating' }
					},
					{
						id: 'lea',
						label: { fr: 'Léa, ch. 5', nl: 'Léa, k. 5', en: 'Léa, room 5' },
						detail: { fr: 'Opérée hier, douleur à 6 sur 10', nl: 'Gisteren geopereerd, pijn 6 op 10', en: 'Had surgery yesterday, pain at 6 out of 10' }
					}
				],
				answer: ['dubois', 'lea', 'janssens'],
				success: {
					fr: 'Parfait. Douleur thoracique d’abord, toujours. M. Janssens survivra à 5 minutes sans eau.',
					nl: 'Perfect. Pijn op de borst eerst, altijd. Meneer Janssens overleeft 5 minuten zonder water.',
					en: 'Perfect. Chest pain first, always. Mr Janssens will survive 5 minutes without water.'
				},
				fail: {
					fr: 'Pas tout à fait. Une douleur dans la poitrine avec de la sueur, c’est l’urgence n°1. Ensuite la douleur de Léa, puis l’eau.',
					nl: 'Niet helemaal. Pijn op de borst met zweten is spoed nummer 1. Dan Léa’s pijn, dan het water.',
					en: 'Not quite. Chest pain with sweating is urgency number 1. Then Léa’s pain, then the water.'
				}
			},
			{
				kind: 'pick',
				part: 'precision',
				time: '11:00',
				timer: 30,
				title: { fr: 'Le plateau de médicaments', nl: 'Het medicatieblad', en: 'The medication tray' },
				text: {
					fr: 'Le médecin a prescrit à M. Peeters : paracétamol 1 g. Sélectionne tout ce que tu fais ou prends, et seulement ça.',
					nl: 'De arts schreef meneer Peeters voor: paracetamol 1 g. Selecteer alles wat je doet of neemt, en enkel dat.',
					en: 'The doctor prescribed Mr Peeters: paracetamol 1 g. Select everything you do or take, and only that.'
				},
				items: [
					{ id: 'bracelet', label: { fr: 'Vérifier son bracelet d’identification', nl: 'Zijn identificatiebandje controleren', en: 'Check his ID wristband' } },
					{ id: 'para1g', label: { fr: 'Paracétamol 1 g', nl: 'Paracetamol 1 g', en: 'Paracetamol 1 g' } },
					{ id: 'para500', label: { fr: 'Paracétamol 500 mg', nl: 'Paracetamol 500 mg', en: 'Paracetamol 500 mg' } },
					{ id: 'ibu', label: { fr: 'Ibuprofène 400 mg', nl: 'Ibuprofen 400 mg', en: 'Ibuprofen 400 mg' } },
					{ id: 'water', label: { fr: 'Un verre d’eau', nl: 'Een glas water', en: 'A glass of water' } },
					{ id: 'note', label: { fr: 'Noter l’heure dans son dossier', nl: 'Het uur noteren in zijn dossier', en: 'Write the time in his file' } }
				],
				answer: ['bracelet', 'para1g', 'water', 'note'],
				success: {
					fr: 'Impeccable. Bon patient, bon médicament, bonne dose, et c’est noté. Les infirmier·ères vérifient tout, tout le temps.',
					nl: 'Perfect. Juiste patiënt, juist medicijn, juiste dosis, en genoteerd. Verpleegkundigen controleren alles, altijd.',
					en: 'Spot on. Right patient, right drug, right dose, and it’s written down. Nurses check everything, all the time.'
				},
				fail: {
					fr: 'Presque. Il fallait : vérifier le bracelet, paracétamol 1 g (pas 500 mg, pas d’ibuprofène), de l’eau, et noter l’heure.',
					nl: 'Bijna. Het moest: bandje controleren, paracetamol 1 g (geen 500 mg, geen ibuprofen), water, en het uur noteren.',
					en: 'Almost. You needed: check the wristband, paracetamol 1 g (not 500 mg, no ibuprofen), water, and write the time down.'
				}
			},
			{
				kind: 'choice',
				part: 'care',
				time: '14:30',
				timer: 30,
				title: { fr: 'Avant l’opération', nl: 'Voor de operatie', en: 'Before surgery' },
				text: {
					fr: 'Yasmine, 17 ans, se fait opérer dans une heure. Elle te dit : « J’ai trop peur, je veux rentrer chez moi. » Tu réponds :',
					nl: 'Yasmine, 17, wordt over een uur geopereerd. Ze zegt: “Ik ben echt bang, ik wil naar huis.” Je antwoordt:',
					en: 'Yasmine, 17, has surgery in an hour. She tells you: “I’m so scared, I want to go home.” You say:'
				},
				choices: [
					{
						text: { fr: '« T’inquiète, c’est rien du tout. »', nl: '“Maak je geen zorgen, het is niks.”', en: '“Don’t worry, it’s nothing.”' },
						good: false,
						feedback: {
							fr: 'Gentil, mais elle ne se sent pas écoutée. Pour elle, ce n’est pas « rien ».',
							nl: 'Lief, maar ze voelt zich niet gehoord. Voor haar is het niet “niks”.',
							en: 'Kind, but she doesn’t feel heard. To her, it’s not “nothing”.'
						}
					},
					{
						text: {
							fr: '« C’est normal d’avoir peur. Tu veux que je t’explique comment ça va se passer ? »',
							nl: '“Het is normaal om bang te zijn. Zal ik uitleggen hoe het zal verlopen?”',
							en: '“It’s normal to be scared. Want me to explain how it’s going to go?”'
						},
						good: true,
						feedback: {
							fr: 'Oui. Écouter, expliquer, rassurer. Les patients s’en souviennent longtemps.',
							nl: 'Ja. Luisteren, uitleggen, geruststellen. Patiënten onthouden dat lang.',
							en: 'Yes. Listen, explain, reassure. Patients remember that for a long time.'
						}
					},
					{
						text: { fr: '« Je dois y aller, j’ai d’autres patients. »', nl: '“Ik moet gaan, ik heb nog patiënten.”', en: '“I have to go, I have other patients.”' },
						good: false,
						feedback: {
							fr: 'Vrai, t’es débordé·e. Mais deux minutes d’écoute peuvent tout changer pour elle.',
							nl: 'Klopt, je hebt het druk. Maar twee minuten luisteren kan alles veranderen voor haar.',
							en: 'True, you’re swamped. But two minutes of listening can change everything for her.'
						}
					}
				]
			}
		],
		reality: {
			fr: 'Dans la vraie vie : horaires de jour, de nuit et de week-end, beaucoup de temps debout, et un métier où on trouve du travail très facilement en Belgique.',
			nl: 'In het echt: dag-, nacht- en weekenddiensten, veel rechtstaan, en een job waarmee je in België heel makkelijk werk vindt.',
			en: 'In real life: day, night and weekend shifts, lots of time on your feet, and a job where finding work in Belgium is very easy.'
		}
	}
];

export const simulations: Simulation[] = [...baseSimulations, ...moreSimulations, ...sixSimulations];

export const getSimulation = (id: string) => simulations.find((s) => s.id === id);

/** jobs that have a real playable game (not just questions) */
export const games: Record<string, string> = {
	'controleur-aerien': '/jouer/controleur-aerien',
	electricien: '/jouer/electricien',
	boulanger: '/jouer/boulanger',
	infirmier: '/jouer/infirmier',
	'technicien-son': '/jouer/technicien-son',
	menuisier: '/jouer/menuisier',
	enseignant: '/jouer/enseignant',
	developpeur: '/jouer/developpeur'
};

/** where "try this job" goes: the game if there is one, else the step-by-step simulation */
export function playPath(professionId: string): string | null {
	if (games[professionId]) return games[professionId];
	return null;
}
