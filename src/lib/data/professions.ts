// Contenu des fiches métier (Descubrir).
// ⚠️ Les infos « études » sont un premier jet à vérifier avec le SIEP / mesetudes.be / onderwijskiezer.be avant le lancement.

export type Locale = 'fr' | 'nl' | 'en';
export type Trait = 'people' | 'hands' | 'ideas' | 'create';

export interface ProfessionText {
	name: string;
	tagline: string;
	day: [string, string, string];
	studies: string;
}

export interface Profession {
	id: string;
	traits: Trait[];
	/** a full simulation exists (or is planned for the MVP) */
	simulation?: boolean;
	text: Record<Locale, ProfessionText>;
}

export const professions: Profession[] = [
	{
		id: 'infirmier',
		traits: ['people', 'hands'],
		simulation: true,
		text: {
			fr: {
				name: 'Infirmier·ère',
				tagline: 'Soigner, rassurer et garder la tête froide quand tout s’accélère.',
				day: ['Faire le tour des patients le matin', 'Préparer et donner les médicaments', 'Réagir vite quand une alarme sonne'],
				studies: 'Bachelier en soins infirmiers (4 ans, haute école)'
			},
			nl: {
				name: 'Verpleegkundige',
				tagline: 'Zorgen, geruststellen en kalm blijven als alles snel gaat.',
				day: ['’s Ochtends de patiënten rondgaan', 'Medicatie klaarzetten en geven', 'Snel reageren als er een alarm afgaat'],
				studies: 'Bachelor in de verpleegkunde (4 jaar, hogeschool)'
			},
			en: {
				name: 'Nurse',
				tagline: 'Caring, reassuring, and keeping a cool head when things speed up.',
				day: ['Morning rounds with your patients', 'Preparing and giving medication', 'Reacting fast when an alarm goes off'],
				studies: 'Bachelor in nursing (4 years, university college)'
			}
		}
	},
	{
		id: 'electricien',
		traits: ['hands', 'ideas'],
		simulation: true,
		text: {
			fr: {
				name: 'Électricien·ne',
				tagline: 'Sans toi, pas de lumière, pas de wifi, pas de chargeur.',
				day: ['Lire un plan et tirer des câbles', 'Installer un tableau électrique', 'Trouver la panne que personne ne trouve'],
				studies: 'Secondaire technique ou professionnel en électricité, ou alternance (IFAPME, EFP)'
			},
			nl: {
				name: 'Elektricien',
				tagline: 'Zonder jou geen licht, geen wifi, geen oplader.',
				day: ['Een plan lezen en kabels trekken', 'Een elektriciteitskast installeren', 'De storing vinden die niemand vindt'],
				studies: 'Secundair onderwijs elektriciteit (tso/bso) of duaal leren (Syntra)'
			},
			en: {
				name: 'Electrician',
				tagline: 'No you, no light, no wifi, no phone charger.',
				day: ['Reading a plan and pulling cables', 'Installing a fuse box', 'Finding the fault nobody else can find'],
				studies: 'Technical or vocational secondary in electricity, or a work-study programme'
			}
		}
	},
	{
		id: 'enseignant',
		traits: ['people', 'ideas'],
		simulation: true,
		text: {
			fr: {
				name: 'Enseignant·e',
				tagline: 'Expliquer une chose à 25 personnes qui pensent toutes à autre chose.',
				day: ['Préparer un cours qui ne fait pas dormir', 'Gérer une classe un peu trop vivante', 'Aider l’élève qui décroche'],
				studies: 'Formation d’enseignant en haute école ou à l’université'
			},
			nl: {
				name: 'Leerkracht',
				tagline: 'Iets uitleggen aan 25 mensen die allemaal aan iets anders denken.',
				day: ['Een les voorbereiden die niet saai is', 'Een iets te levendige klas in goede banen leiden', 'De leerling helpen die afhaakt'],
				studies: 'Educatieve bachelor of master (hogeschool of universiteit)'
			},
			en: {
				name: 'Teacher',
				tagline: 'Explaining one thing to 25 people who are all thinking about something else.',
				day: ['Preparing a lesson that doesn’t put anyone to sleep', 'Handling a slightly too lively class', 'Helping the student who’s falling behind'],
				studies: 'Teacher training at a university college or university'
			}
		}
	},
	{
		id: 'developpeur',
		traits: ['ideas', 'create'],
		text: {
			fr: {
				name: 'Développeur·se web',
				tagline: 'Tu construis les sites et les apps que tout le monde utilise.',
				day: ['Coder une nouvelle fonctionnalité', 'Chercher pourquoi ça ne marche pas (souvent)', 'Montrer ton travail à l’équipe'],
				studies: 'Bachelier en informatique (haute école) ou formation courte (Bruxelles Formation, BeCode)'
			},
			nl: {
				name: 'Webontwikkelaar',
				tagline: 'Je bouwt de sites en apps die iedereen gebruikt.',
				day: ['Een nieuwe functie programmeren', 'Uitzoeken waarom iets niet werkt (vaak)', 'Je werk aan het team tonen'],
				studies: 'Bachelor toegepaste informatica of graduaat programmeren'
			},
			en: {
				name: 'Web developer',
				tagline: 'You build the sites and apps everyone uses.',
				day: ['Coding a new feature', 'Figuring out why it doesn’t work (often)', 'Showing your work to the team'],
				studies: 'Bachelor in applied computer science, or a short bootcamp'
			}
		}
	},
	{
		id: 'technicien-son',
		traits: ['hands', 'create'],
		text: {
			fr: {
				name: 'Technicien·ne du son',
				tagline: 'Concerts, films, podcasts : si ça sonne bien, c’est grâce à toi.',
				day: ['Installer micros et enceintes', 'Régler le son pendant un concert', 'Monter et mixer un enregistrement'],
				studies: 'Bachelier en son ou en audiovisuel (haute école, école supérieure des arts)'
			},
			nl: {
				name: 'Geluidstechnicus',
				tagline: 'Concerten, films, podcasts: als het goed klinkt, is het dankzij jou.',
				day: ['Micro’s en speakers opstellen', 'Het geluid regelen tijdens een concert', 'Een opname monteren en mixen'],
				studies: 'Bachelor audiovisuele technieken of audiovisuele kunsten'
			},
			en: {
				name: 'Sound technician',
				tagline: 'Concerts, films, podcasts: if it sounds good, that’s you.',
				day: ['Setting up mics and speakers', 'Mixing the sound live at a concert', 'Editing and mixing a recording'],
				studies: 'Bachelor in sound or audiovisual techniques'
			}
		}
	},
	{
		id: 'ergotherapeute',
		traits: ['people', 'hands'],
		text: {
			fr: {
				name: 'Ergothérapeute',
				tagline: 'Aider quelqu’un à refaire seul les gestes de tous les jours.',
				day: ['Évaluer ce qu’un patient arrive à faire', 'Inventer des exercices et des astuces', 'Adapter une maison ou un poste de travail'],
				studies: 'Bachelier en ergothérapie (haute école)'
			},
			nl: {
				name: 'Ergotherapeut',
				tagline: 'Iemand helpen om dagelijkse dingen weer zelf te doen.',
				day: ['Inschatten wat een patiënt nog kan', 'Oefeningen en handigheidjes bedenken', 'Een woning of werkplek aanpassen'],
				studies: 'Bachelor in de ergotherapie (hogeschool)'
			},
			en: {
				name: 'Occupational therapist',
				tagline: 'Helping someone do everyday things on their own again.',
				day: ['Assessing what a patient can do', 'Inventing exercises and tricks', 'Adapting a home or a workplace'],
				studies: 'Bachelor in occupational therapy (university college)'
			}
		}
	},
	{
		id: 'boulanger',
		traits: ['hands', 'create'],
		text: {
			fr: {
				name: 'Boulanger·ère-pâtissier·ère',
				tagline: 'Tu te lèves tôt, mais tout le quartier t’adore.',
				day: ['Pétrir et façonner les pains à l’aube', 'Créer de nouvelles pâtisseries', 'Servir les clients du matin'],
				studies: 'Alternance (IFAPME, EFP) ou secondaire professionnel en boulangerie'
			},
			nl: {
				name: 'Bakker-banketbakker',
				tagline: 'Je staat vroeg op, maar de hele buurt is fan van je.',
				day: ['’s Ochtends vroeg brood kneden en vormen', 'Nieuwe gebakjes bedenken', 'De ochtendklanten bedienen'],
				studies: 'Bakkersopleiding (bso of Syntra)'
			},
			en: {
				name: 'Baker & pastry chef',
				tagline: 'You get up early, but the whole neighbourhood loves you.',
				day: ['Kneading and shaping bread at dawn', 'Creating new pastries', 'Serving the morning customers'],
				studies: 'Work-study training or vocational secondary in baking'
			}
		}
	},
	{
		id: 'comptable',
		traits: ['ideas'],
		text: {
			fr: {
				name: 'Comptable',
				tagline: 'Les chiffres racontent une histoire, et toi tu sais la lire.',
				day: ['Vérifier les comptes d’une entreprise', 'Préparer les déclarations fiscales', 'Conseiller un client sur son budget'],
				studies: 'Bachelier en comptabilité (haute école)'
			},
			nl: {
				name: 'Boekhouder',
				tagline: 'Cijfers vertellen een verhaal, en jij kunt het lezen.',
				day: ['De rekeningen van een bedrijf nakijken', 'Belastingaangiftes voorbereiden', 'Een klant advies geven over zijn budget'],
				studies: 'Bachelor accountancy-fiscaliteit (hogeschool)'
			},
			en: {
				name: 'Accountant',
				tagline: 'Numbers tell a story, and you know how to read it.',
				day: ['Checking a company’s accounts', 'Preparing tax returns', 'Advising a client on their budget'],
				studies: 'Bachelor in accounting (university college)'
			}
		}
	},
	{
		id: 'controleur-aerien',
		traits: ['ideas'],
		text: {
			fr: {
				name: 'Contrôleur·se aérien·ne',
				tagline: 'Des dizaines d’avions dans le ciel, et c’est toi qui décides.',
				day: ['Suivre les avions sur l’écran radar', 'Donner les instructions aux pilotes', 'Garder le calme quand le trafic explose'],
				studies: 'Sélection et formation chez skeyes, après le secondaire'
			},
			nl: {
				name: 'Luchtverkeersleider',
				tagline: 'Tientallen vliegtuigen in de lucht, en jij beslist.',
				day: ['Vliegtuigen volgen op de radar', 'Instructies geven aan piloten', 'Kalm blijven als het druk wordt'],
				studies: 'Selectie en opleiding bij skeyes, na het secundair'
			},
			en: {
				name: 'Air traffic controller',
				tagline: 'Dozens of planes in the sky, and you call the shots.',
				day: ['Tracking planes on the radar', 'Giving instructions to pilots', 'Staying calm when traffic peaks'],
				studies: 'Selection and training at skeyes, after secondary school'
			}
		}
	},
	{
		id: 'menuisier',
		traits: ['hands', 'create'],
		text: {
			fr: {
				name: 'Menuisier·ère',
				tagline: 'Tu transformes une planche en meuble que les gens garderont 30 ans.',
				day: ['Mesurer et dessiner le projet', 'Découper et assembler le bois', 'Poser une cuisine ou un escalier chez un client'],
				studies: 'Secondaire technique ou professionnel en bois, ou alternance (IFAPME, EFP)'
			},
			nl: {
				name: 'Schrijnwerker',
				tagline: 'Je maakt van een plank een meubel dat mensen 30 jaar houden.',
				day: ['Opmeten en het project tekenen', 'Hout zagen en in elkaar zetten', 'Een keuken of trap plaatsen bij een klant'],
				studies: 'Houtbewerking (tso/bso) of Syntra'
			},
			en: {
				name: 'Carpenter',
				tagline: 'You turn a plank into furniture people keep for 30 years.',
				day: ['Measuring and drawing the project', 'Cutting and assembling the wood', 'Fitting a kitchen or stairs at a client’s home'],
				studies: 'Vocational secondary in woodwork, or a work-study programme'
			}
		}
	}
];

export const getProfession = (id: string) => professions.find((p) => p.id === id);
