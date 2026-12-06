// Où étudier : écoles et centres de formation par métier (première liste, vérifiée en décembre 2026).
// Sources : sites des écoles, ARES/AEQES, student.be, efp.be, skeyes.be.
// Flandre : à brancher plus tard sur l'API-portaal Onderwijs en Vorming (onderwijsaanbod).
// Wallonie-Bruxelles : en attente d'un accès aux données ARES / mesetudes.be.

export type SchoolKind = 'he' | 'arts' | 'alternance' | 'private' | 'employer' | 'hogeschool';

export interface School {
	name: string;
	city?: string;
	kind: SchoolKind;
	/** programme name, in the school's own language */
	programme: string;
	url?: string;
}

export const schools: Record<string, School[]> = {
	infirmier: [
		{ name: 'HEFF – Haute École Francisco Ferrer', city: 'Bruxelles', kind: 'he', programme: 'Bachelier infirmier responsable de soins généraux' },
		{ name: 'HELMo – Haute École Libre Mosane', city: 'Liège', kind: 'he', programme: 'Bachelier infirmier responsable de soins généraux', url: 'https://www.helmo.be' },
		{ name: 'Hénallux – Haute École de Namur-Liège-Luxembourg', city: 'Namur', kind: 'he', programme: 'Bachelier infirmier responsable de soins généraux' },
		{ name: 'Erasmushogeschool Brussel', city: 'Brussel', kind: 'hogeschool', programme: 'Bachelor in de verpleegkunde', url: 'https://www.erasmushogeschool.be' }
	],
	ergotherapeute: [
		{ name: 'HE Vinci – Haute École Léonard de Vinci', city: 'Woluwe-Saint-Lambert', kind: 'he', programme: 'Bachelier en ergothérapie', url: 'https://www.vinci.be' },
		{ name: 'Collège d’ergothérapie de Bruxelles (HE2B + HELB)', city: 'Bruxelles (campus Érasme)', kind: 'he', programme: 'Bachelier en ergothérapie', url: 'https://he2b.be' },
		{ name: 'HEPL – Haute École de la Province de Liège', city: 'Liège', kind: 'he', programme: 'Bachelier en ergothérapie', url: 'https://www.hepl.be' },
		{ name: 'HELHa – Haute École Louvain en Hainaut', city: 'Hainaut', kind: 'he', programme: 'Bachelier en ergothérapie', url: 'https://www.helha.be' },
		{ name: 'HEPH-Condorcet', city: 'Hainaut', kind: 'he', programme: 'Bachelier en ergothérapie' }
	],
	'technicien-son': [
		{ name: 'INSAS', city: 'Bruxelles', kind: 'arts', programme: 'Bachelier Son (3 ans)', url: 'https://insas.be' },
		{ name: 'IAD – Institut des Arts de Diffusion', city: 'Louvain-la-Neuve', kind: 'arts', programme: 'Masters en son (studio, sono, cinéma), après un bachelier', url: 'https://www.iad-arts.be' },
		{ name: 'ESRA', city: 'Bruxelles', kind: 'private', programme: 'Bachelor Ingénieur du son (3 ans)' }
	],
	comptable: [
		{ name: 'EPHEC', city: 'Bruxelles', kind: 'he', programme: 'Bachelier en comptabilité', url: 'https://www.ephec.be' },
		{ name: 'HELB – Haute École Libre de Bruxelles', city: 'Anderlecht', kind: 'he', programme: 'Bachelier en comptabilité' },
		{ name: 'HEFF – Haute École Francisco Ferrer', city: 'Bruxelles', kind: 'he', programme: 'Bachelier en comptabilité' },
		{ name: 'HELMo – Haute École Libre Mosane', city: 'Liège', kind: 'he', programme: 'Bachelier en comptabilité', url: 'https://www.helmo.be' },
		{ name: 'HELHa – Haute École Louvain en Hainaut', city: 'Mons', kind: 'he', programme: 'Bachelier en comptabilité', url: 'https://www.helha.be' }
	],
	developpeur: [
		{ name: 'HE2B – ESI', city: 'Bruxelles', kind: 'he', programme: 'Bachelier en informatique – développement d’applications', url: 'https://he2b.be' },
		{ name: 'HE Vinci – Haute École Léonard de Vinci', city: 'Bruxelles', kind: 'he', programme: 'Bachelier en informatique – développement d’applications', url: 'https://www.vinci.be' },
		{ name: 'EPHEC', city: 'Bruxelles', kind: 'he', programme: 'Bachelier en informatique – développement d’applications', url: 'https://www.ephec.be' },
		{ name: 'HELMo – Haute École Libre Mosane', city: 'Liège', kind: 'he', programme: 'Bachelier en informatique – développement d’applications', url: 'https://www.helmo.be' },
		{ name: 'Erasmushogeschool Brussel', city: 'Brussel', kind: 'hogeschool', programme: 'Bachelor in de toegepaste informatica', url: 'https://www.erasmushogeschool.be' }
	],
	enseignant: [
		{ name: 'HEFF – Haute École Francisco Ferrer', city: 'Bruxelles', kind: 'he', programme: 'Formation initiale des enseignants (4 ans, avec une université)' },
		{ name: 'HE Vinci – Haute École Léonard de Vinci', city: 'Bruxelles', kind: 'he', programme: 'Formation initiale des enseignants (4 ans, avec une université)', url: 'https://www.vinci.be' },
		{ name: 'EPHEC', city: 'Bruxelles', kind: 'he', programme: 'Formation initiale des enseignants (4 ans, avec une université)', url: 'https://www.ephec.be' }
	],
	electricien: [
		{ name: 'efp – centre de formation en alternance', city: 'Bruxelles', kind: 'alternance', programme: 'Électricien·ne en alternance, dès 15 ans', url: 'https://www.efp.be' },
		{ name: 'IFAPME', city: 'Wallonie', kind: 'alternance', programme: 'Formations en alternance' },
		{ name: 'CEFA', city: 'Bruxelles et Wallonie', kind: 'alternance', programme: 'Secondaire en alternance (école + entreprise)' }
	],
	boulanger: [
		{ name: 'efp – centre de formation en alternance', city: 'Uccle (Bruxelles)', kind: 'alternance', programme: 'Boulanger·ère-pâtissier·ère : apprentissage dès 15 ans (3 ans)', url: 'https://www.efp.be' },
		{ name: 'IFAPME', city: 'Wallonie', kind: 'alternance', programme: 'Formations en alternance' },
		{ name: 'CEFA', city: 'Bruxelles et Wallonie', kind: 'alternance', programme: 'Secondaire en alternance (école + entreprise)' }
	],
	menuisier: [
		{ name: 'efp – centre de formation en alternance', city: 'Bruxelles', kind: 'alternance', programme: 'Plus de 80 métiers en alternance : vérifie l’offre menuiserie', url: 'https://www.efp.be' },
		{ name: 'IFAPME', city: 'Wallonie', kind: 'alternance', programme: 'Formations en alternance' },
		{ name: 'CEFA', city: 'Bruxelles et Wallonie', kind: 'alternance', programme: 'Secondaire en alternance (école + entreprise)' }
	],
	'controleur-aerien': [
		{ name: 'skeyes', city: 'Belgique', kind: 'employer', programme: 'Sélection puis formation payée par skeyes', url: 'https://atco.skeyes.be' }
	]
};
