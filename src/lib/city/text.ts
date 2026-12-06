// Textes de Mivo City (la home).
import type { Locale } from '#lib/data/professions.ts';

type T = Record<string, string>;
export const text: Record<Locale, T> = {
	fr: {
		sub: 'Une ville entière de métiers à essayer. Entre dans un bâtiment, joue 2 minutes, et vois si c’est fait pour toi.',
		cta: 'Jouer à la tour de contrôle',
		cta_s: 'Les autres bâtiments ouvrent bientôt.',
		play: 'Jouer',
		soon: 'Bientôt',
		soon_s: 'On construit ce jeu. Repasse vite !',
		hint: 'Clique sur un bâtiment',
		airport: 'Aéroport',
		hospital: 'Hôpital',
		bakery: 'Boulangerie',
		studio: 'Studio d’enregistrement',
		site: 'Chantier',
		school: 'École',
		workshop: 'Atelier',
		office: 'Bureaux',
		how_title: 'Comment ça marche',
		how_1_t: 'Tu joues',
		how_1_s: '2 minutes dans la peau d’un·e pro, avec les vrais gestes du métier.',
		how_2_t: 'Tu découvres ton Mivo',
		how_2_s: 'Dix personnalités. Une seule te ressemble, et tu vas vouloir l’envoyer à tes potes.',
		how_3_t: 'Tu sais où l’apprendre',
		how_3_s: 'Pour chaque métier, les écoles et formations en Belgique.',
		how_2_cta: 'Trouver mon Mivo'
	},
	nl: {
		sub: 'Een hele stad vol beroepen om uit te proberen. Stap een gebouw binnen, speel 2 minuten, en ontdek of het iets voor jou is.',
		cta: 'Speel in de verkeerstoren',
		cta_s: 'De andere gebouwen openen binnenkort.',
		play: 'Spelen',
		soon: 'Binnenkort',
		soon_s: 'We bouwen dit spel. Kom snel terug!',
		hint: 'Klik op een gebouw',
		airport: 'Luchthaven',
		hospital: 'Ziekenhuis',
		bakery: 'Bakkerij',
		studio: 'Opnamestudio',
		site: 'Bouwwerf',
		school: 'School',
		workshop: 'Werkplaats',
		office: 'Kantoren',
		how_title: 'Zo werkt het',
		how_1_t: 'Je speelt',
		how_1_s: '2 minuten in de huid van een pro, met de echte handelingen van het beroep.',
		how_2_t: 'Je ontdekt je Mivo',
		how_2_s: 'Tien persoonlijkheden. Eén lijkt op jou, en die wil je naar je vrienden sturen.',
		how_3_t: 'Je weet waar je het leert',
		how_3_s: 'Voor elk beroep: de scholen en opleidingen in België.',
		how_2_cta: 'Vind mijn Mivo'
	},
	en: {
		sub: 'A whole town of jobs to try. Walk into a building, play for 2 minutes, and see if it’s for you.',
		cta: 'Play in the control tower',
		cta_s: 'The other buildings open soon.',
		play: 'Play',
		soon: 'Soon',
		soon_s: 'We’re building this game. Come back soon!',
		hint: 'Click a building',
		airport: 'Airport',
		hospital: 'Hospital',
		bakery: 'Bakery',
		studio: 'Recording studio',
		site: 'Building site',
		school: 'School',
		workshop: 'Workshop',
		office: 'Offices',
		how_title: 'How it works',
		how_1_t: 'You play',
		how_1_s: '2 minutes in a pro’s shoes, doing the real moves of the job.',
		how_2_t: 'You find your Mivo',
		how_2_s: 'Ten personalities. Only one is like you, and you’ll want to send it to your friends.',
		how_3_t: 'You know where to learn it',
		how_3_s: 'For every job, the schools and courses in Belgium.',
		how_2_cta: 'Find my Mivo'
	}
};

/** which job each building is, and where it leads when it's open */
export const BUILDINGS: Record<string, { job: string; href?: string }> = {
	airport: { job: 'controleur-aerien', href: '/jouer/controleur-aerien' },
	hospital: { job: 'infirmier' },
	bakery: { job: 'boulanger' },
	studio: { job: 'technicien-son' },
	site: { job: 'electricien' },
	school: { job: 'enseignant' },
	workshop: { job: 'menuisier' },
	office: { job: 'developpeur' }
};
