// Les 10 « Mivo » : le résultat partageable (comme un test de personnalité).
import type { Locale, Trait } from './professions.ts';

export type Shape = 'round' | 'pill' | 'cloud' | 'flower' | 'box' | 'spiky';
export type Eyes = 'big' | 'dots' | 'sleepy' | 'shades' | 'glasses';

export interface MivoType {
	id: string;
	name: string;
	traits: Trait[];
	color: string;
	shape: Shape;
	eyes: Eyes;
	text: Record<Locale, { title: string; desc: string }>;
}

export const mivoTypes: MivoType[] = [
	{
		id: 'lumi', name: 'Lumi', traits: ['people'], color: '#FFC93C', shape: 'round', eyes: 'big',
		text: {
			fr: { title: 'Celui qui illumine les autres', desc: 'Tu captes direct quand quelqu’un ne va pas. Les gens viennent te parler, même quand t’as rien demandé.' },
			nl: { title: 'Wie anderen laat stralen', desc: 'Je voelt meteen wanneer iemand het moeilijk heeft. Mensen komen naar je toe, ook als je niks vroeg.' },
			en: { title: 'The one who lights people up', desc: 'You instantly notice when someone’s not okay. People come talk to you, even when you didn’t ask.' }
		}
	},
	{
		id: 'brik', name: 'Brik', traits: ['hands'], color: '#FF6A2B', shape: 'box', eyes: 'dots',
		text: {
			fr: { title: 'Celui qui fait avec ses mains', desc: 'Les longues explications ? Non merci. Toi, tu préfères essayer, démonter et réparer.' },
			nl: { title: 'Wie het met de handen doet', desc: 'Lange uitleg? Nee bedankt. Jij probeert liever, haalt uit elkaar en herstelt.' },
			en: { title: 'The one who works with their hands', desc: 'Long explanations? No thanks. You’d rather try it, take it apart and fix it.' }
		}
	},
	{
		id: 'zeno', name: 'Zeno', traits: ['ideas'], color: '#19C7B4', shape: 'pill', eyes: 'sleepy',
		text: {
			fr: { title: 'Le cerveau calme', desc: 'Tu réfléchis avant d’agir, tu vois les erreurs avant tout le monde. Un peu flippant, honnêtement.' },
			nl: { title: 'Het kalme brein', desc: 'Je denkt na voor je iets doet en ziet fouten voor iedereen anders. Een beetje eng, eerlijk gezegd.' },
			en: { title: 'The calm brain', desc: 'You think before you act and spot mistakes before anyone else. Slightly scary, honestly.' }
		}
	},
	{
		id: 'pixa', name: 'Pixa', traits: ['create'], color: '#FF5FB8', shape: 'flower', eyes: 'big',
		text: {
			fr: { title: 'L’imagination en roue libre', desc: 'Une feuille blanche, c’est ton terrain de jeu. Tu inventes des trucs que personne n’avait vus.' },
			nl: { title: 'Fantasie op volle toeren', desc: 'Een wit blad is jouw speeltuin. Je verzint dingen die niemand eerder zag.' },
			en: { title: 'Imagination on overdrive', desc: 'A blank page is your playground. You invent things nobody had seen before.' }
		}
	},
	{
		id: 'mello', name: 'Mello', traits: ['people', 'hands'], color: '#6FD94A', shape: 'cloud', eyes: 'dots',
		text: {
			fr: { title: 'Celui qui prend soin', desc: 'Aider, oui, mais concrètement. Tu préfères agir que faire des grands discours.' },
			nl: { title: 'Wie voor anderen zorgt', desc: 'Helpen, ja, maar concreet. Je doet liever iets dan grote speeches te geven.' },
			en: { title: 'The one who takes care', desc: 'Helping, yes, but for real. You’d rather do something than give big speeches.' }
		}
	},
	{
		id: 'tavi', name: 'Tavi', traits: ['people', 'ideas'], color: '#A68BFF', shape: 'pill', eyes: 'glasses',
		text: {
			fr: { title: 'Celui qui explique', desc: 'T’as la patience d’expliquer trois fois la même chose. Et la troisième fois, ça marche.' },
			nl: { title: 'Wie uitlegt', desc: 'Je hebt het geduld om iets drie keer uit te leggen. En de derde keer lukt het.' },
			en: { title: 'The one who explains', desc: 'You have the patience to explain the same thing three times. And the third time, it works.' }
		}
	},
	{
		id: 'zaza', name: 'Zaza', traits: ['people', 'create'], color: '#FF3D6E', shape: 'flower', eyes: 'shades',
		text: {
			fr: { title: 'La personnalité de la scène', desc: 'Tu racontes, tu fais rire, tu embarques les gens dans tes idées. Le silence, très peu pour toi.' },
			nl: { title: 'De podiumpersoonlijkheid', desc: 'Je vertelt, je laat lachen, je neemt mensen mee in je ideeën. Stilte is niks voor jou.' },
			en: { title: 'The stage personality', desc: 'You tell stories, make people laugh, pull them into your ideas. Silence? Not your thing.' }
		}
	},
	{
		id: 'volt', name: 'Volt', traits: ['hands', 'ideas'], color: '#FFA51C', shape: 'spiky', eyes: 'big',
		text: {
			fr: { title: 'Celui qui trouve la panne', desc: 'Quand ça bug, on t’appelle. Tu comprends comment les choses marchent, puis tu les fais marcher.' },
			nl: { title: 'Wie de storing vindt', desc: 'Als iets hapert, bellen ze jou. Je snapt hoe dingen werken, en dan laat je ze werken.' },
			en: { title: 'The one who finds the fault', desc: 'When something breaks, they call you. You get how things work, then you make them work.' }
		}
	},
	{
		id: 'kobo', name: 'Kobo', traits: ['hands', 'create'], color: '#C77DFF', shape: 'box', eyes: 'sleepy',
		text: {
			fr: { title: 'L’artisan', desc: 'Tu veux que ce soit beau ET que ça tienne. Tu peux passer des heures sur un détail.' },
			nl: { title: 'De vakmens', desc: 'Je wilt dat het mooi is ÉN dat het werkt. Je kunt uren aan een detail zitten.' },
			en: { title: 'The craftsperson', desc: 'You want it to look good AND hold up. You can spend hours on one detail.' }
		}
	},
	{
		id: 'nova', name: 'Nova', traits: ['ideas', 'create'], color: '#00C2FF', shape: 'round', eyes: 'shades',
		text: {
			fr: { title: 'L’inventeur', desc: 'Tu as dix idées par jour et tu veux en construire au moins une. Le futur, c’est un peu ton truc.' },
			nl: { title: 'De uitvinder', desc: 'Je hebt tien ideeën per dag en wilt er minstens één bouwen. De toekomst is een beetje jouw ding.' },
			en: { title: 'The inventor', desc: 'Ten ideas a day, and you want to build at least one. The future is kind of your thing.' }
		}
	}
];

export const getMivoType = (id: string) => mivoTypes.find((t) => t.id === id);

/** Pick a type from trait scores: one dominant trait, or the top two. */
export function typeFromScores(scores: Record<Trait, number>): MivoType {
	const sorted = (Object.entries(scores) as [Trait, number][]).sort((a, b) => b[1] - a[1]);
	const [[first, a], [second, b]] = sorted;
	if (b === 0 || a >= b * 1.8) return mivoTypes.find((t) => t.traits.length === 1 && t.traits[0] === first)!;
	return mivoTypes.find((t) => t.traits.length === 2 && t.traits.includes(first) && t.traits.includes(second))!;
}
