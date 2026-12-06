// Le métier du jour : 5 indices, du plus vague au plus clair. Un par jour, dans l’ordre.
// ⚠️ Ajouter des métiers ici suffit à allonger la liste. `host` = la personne ou le partenaire qui propose le jeu du jour.
type L = { fr: string; nl: string; en: string };
export interface DailyPuzzle { id: string; clues: L[]; host?: string }

export const jobNames: Record<string, L> = {
	"infirmier": {
		"fr": "Infirmier·ère",
		"nl": "Verpleegkundige",
		"en": "Nurse"
	},
	"electricien": {
		"fr": "Électricien·ne",
		"nl": "Elektricien",
		"en": "Electrician"
	},
	"enseignant": {
		"fr": "Enseignant·e",
		"nl": "Leerkracht",
		"en": "Teacher"
	},
	"developpeur": {
		"fr": "Développeur·se web",
		"nl": "Webdeveloper",
		"en": "Web developer"
	},
	"technicien-son": {
		"fr": "Technicien·ne du son",
		"nl": "Geluidstechnicus",
		"en": "Sound engineer"
	},
	"ergotherapeute": {
		"fr": "Ergothérapeute",
		"nl": "Ergotherapeut",
		"en": "Occupational therapist"
	},
	"boulanger": {
		"fr": "Boulanger·ère",
		"nl": "Bakker",
		"en": "Baker"
	},
	"comptable": {
		"fr": "Comptable",
		"nl": "Boekhouder",
		"en": "Accountant"
	},
	"controleur-aerien": {
		"fr": "Contrôleur·se aérien·ne",
		"nl": "Luchtverkeersleider",
		"en": "Air traffic controller"
	},
	"menuisier": {
		"fr": "Menuisier·ère",
		"nl": "Schrijnwerker",
		"en": "Carpenter"
	},
	"pompier": {
		"fr": "Pompier·ère",
		"nl": "Brandweerman/-vrouw",
		"en": "Firefighter"
	},
	"veterinaire": {
		"fr": "Vétérinaire",
		"nl": "Dierenarts",
		"en": "Vet"
	},
	"kine": {
		"fr": "Kinésithérapeute",
		"nl": "Kinesitherapeut",
		"en": "Physiotherapist"
	},
	"architecte": {
		"fr": "Architecte",
		"nl": "Architect",
		"en": "Architect"
	},
	"cuisinier": {
		"fr": "Cuisinier·ère",
		"nl": "Kok",
		"en": "Chef"
	},
	"coiffeur": {
		"fr": "Coiffeur·se",
		"nl": "Kapper",
		"en": "Hairdresser"
	},
	"journaliste": {
		"fr": "Journaliste",
		"nl": "Journalist",
		"en": "Journalist"
	},
	"game-designer": {
		"fr": "Game designer",
		"nl": "Game designer",
		"en": "Game designer"
	},
	"avocat": {
		"fr": "Avocat·e",
		"nl": "Advocaat",
		"en": "Lawyer"
	},
	"pilote": {
		"fr": "Pilote de ligne",
		"nl": "Lijnpiloot",
		"en": "Airline pilot"
	},
	"policier": {
		"fr": "Policier·ère",
		"nl": "Politieagent",
		"en": "Police officer"
	},
	"dentiste": {
		"fr": "Dentiste",
		"nl": "Tandarts",
		"en": "Dentist"
	},
	"mecanicien": {
		"fr": "Mécanicien·ne",
		"nl": "Mecanicien",
		"en": "Mechanic"
	},
	"plombier": {
		"fr": "Plombier·ère",
		"nl": "Loodgieter",
		"en": "Plumber"
	},
	"graphiste": {
		"fr": "Graphiste",
		"nl": "Grafisch vormgever",
		"en": "Graphic designer"
	},
	"pharmacien": {
		"fr": "Pharmacien·ne",
		"nl": "Apotheker",
		"en": "Pharmacist"
	},
	"agriculteur": {
		"fr": "Agriculteur·rice",
		"nl": "Landbouwer",
		"en": "Farmer"
	},
	"photographe": {
		"fr": "Photographe",
		"nl": "Fotograaf",
		"en": "Photographer"
	},
	"psychologue": {
		"fr": "Psychologue",
		"nl": "Psycholoog",
		"en": "Psychologist"
	},
	"educateur": {
		"fr": "Éducateur·rice",
		"nl": "Opvoeder",
		"en": "Youth worker"
	}
};

export const puzzles: DailyPuzzle[] = [
	{
		"id": "infirmier",
		"clues": [
			{
				"fr": "Je travaille souvent la nuit et le week-end.",
				"nl": "Ik werk vaak ’s nachts en in het weekend.",
				"en": "I often work nights and weekends."
			},
			{
				"fr": "Je marche des kilomètres par jour, toujours dans le même bâtiment.",
				"nl": "Ik stap kilometers per dag, altijd in hetzelfde gebouw.",
				"en": "I walk miles a day, always in the same building."
			},
			{
				"fr": "Je vérifie tout deux fois, surtout les doses.",
				"nl": "Ik controleer alles twee keer, vooral de dosissen.",
				"en": "I check everything twice, especially doses."
			},
			{
				"fr": "Je prends la tension et la température.",
				"nl": "Ik meet de bloeddruk en de temperatuur.",
				"en": "I take blood pressure and temperature."
			},
			{
				"fr": "Je soigne les patients à l’hôpital avec les médecins.",
				"nl": "Ik verzorg patiënten in het ziekenhuis samen met artsen.",
				"en": "I care for patients in hospital alongside doctors."
			}
		]
	},
	{
		"id": "electricien",
		"clues": [
			{
				"fr": "Je lis des plans avant de commencer.",
				"nl": "Ik lees plannen voor ik begin.",
				"en": "I read plans before I start."
			},
			{
				"fr": "Je travaille parfois sur une échelle, souvent sur un chantier.",
				"nl": "Ik werk soms op een ladder, vaak op een werf.",
				"en": "I sometimes work on a ladder, often on a building site."
			},
			{
				"fr": "Mon outil préféré, c’est un testeur.",
				"nl": "Mijn favoriete gereedschap is een tester.",
				"en": "My favourite tool is a tester."
			},
			{
				"fr": "Je coupe toujours le courant avant de toucher quoi que ce soit.",
				"nl": "Ik schakel altijd de stroom uit voor ik iets aanraak.",
				"en": "I always cut the power before touching anything."
			},
			{
				"fr": "Sans moi, pas de lumière ni de prises.",
				"nl": "Zonder mij geen licht en geen stopcontacten.",
				"en": "Without me, no lights and no sockets."
			}
		]
	},
	{
		"id": "enseignant",
		"clues": [
			{
				"fr": "J’ai beaucoup de vacances, mais je travaille souvent le soir.",
				"nl": "Ik heb veel vakantie, maar werk vaak ’s avonds.",
				"en": "I get lots of holidays, but often work evenings."
			},
			{
				"fr": "Je parle devant un groupe plusieurs heures par jour.",
				"nl": "Ik spreek urenlang per dag voor een groep.",
				"en": "I speak in front of a group for hours a day."
			},
			{
				"fr": "Je corrige beaucoup, mais pas des fautes de frappe.",
				"nl": "Ik verbeter veel, maar geen typfouten.",
				"en": "I correct a lot, but not typos."
			},
			{
				"fr": "Je prépare des leçons et des interros.",
				"nl": "Ik bereid lessen en toetsen voor.",
				"en": "I prepare lessons and quizzes."
			},
			{
				"fr": "Je travaille dans une école avec des élèves.",
				"nl": "Ik werk in een school met leerlingen.",
				"en": "I work in a school with students."
			}
		]
	},
	{
		"id": "developpeur",
		"clues": [
			{
				"fr": "Je peux travailler depuis mon canapé.",
				"nl": "Ik kan vanuit mijn zetel werken.",
				"en": "I can work from my sofa."
			},
			{
				"fr": "Je passe beaucoup de temps à chercher pourquoi ça ne marche pas.",
				"nl": "Ik zoek vaak waarom iets niet werkt.",
				"en": "I spend a lot of time figuring out why things don’t work."
			},
			{
				"fr": "J’écris toute la journée, mais pas des livres.",
				"nl": "Ik schrijf de hele dag, maar geen boeken.",
				"en": "I write all day, but not books."
			},
			{
				"fr": "Mes erreurs s’appellent des bugs.",
				"nl": "Mijn fouten heten bugs.",
				"en": "My mistakes are called bugs."
			},
			{
				"fr": "Je construis des sites et des applis avec du code.",
				"nl": "Ik bouw websites en apps met code.",
				"en": "I build websites and apps with code."
			}
		]
	},
	{
		"id": "technicien-son",
		"clues": [
			{
				"fr": "Je travaille quand les autres sortent.",
				"nl": "Ik werk wanneer anderen uitgaan.",
				"en": "I work when others go out."
			},
			{
				"fr": "On ne me voit pas, mais on m’entend.",
				"nl": "Je ziet me niet, maar je hoort me.",
				"en": "You don’t see me, but you hear me."
			},
			{
				"fr": "Je porte un casque, mais pas pour faire du vélo.",
				"nl": "Ik draag de hele dag een koptelefoon, en niet voor mijn playlist.",
				"en": "I wear headphones all day, and not for my playlist."
			},
			{
				"fr": "Mon pire ennemi : le larsen.",
				"nl": "Mijn grootste vijand: feedback.",
				"en": "My worst enemy: feedback."
			},
			{
				"fr": "Je règle les micros et les enceintes des concerts.",
				"nl": "Ik regel de micro’s en boxen van concerten.",
				"en": "I set up mics and speakers for gigs."
			}
		]
	},
	{
		"id": "ergotherapeute",
		"clues": [
			{
				"fr": "Je travaille dans un hôpital, mais je ne fais pas de piqûres.",
				"nl": "Ik werk in een ziekenhuis, maar geef geen spuiten.",
				"en": "I work in a hospital, but I don’t give injections."
			},
			{
				"fr": "Je regarde comment tu fais ta tartine le matin.",
				"nl": "Ik kijk hoe je ’s ochtends je boterham smeert.",
				"en": "I watch how you make your toast in the morning."
			},
			{
				"fr": "J’aime les objets adaptés : couverts épais, planches antidérapantes.",
				"nl": "Ik hou van aangepaste voorwerpen: dikke bestek, antislipplanken.",
				"en": "I love adapted objects: thick cutlery, non-slip boards."
			},
			{
				"fr": "J’aide les gens à redevenir autonomes.",
				"nl": "Ik help mensen weer zelfstandig te worden.",
				"en": "I help people become independent again."
			},
			{
				"fr": "Mon métier commence par « ergo ».",
				"nl": "Mijn beroep begint met “ergo”.",
				"en": "My job starts with “occupational”."
			}
		]
	},
	{
		"id": "boulanger",
		"clues": [
			{
				"fr": "Mon réveil sonne quand tu dors encore.",
				"nl": "Mijn wekker gaat als jij nog slaapt.",
				"en": "My alarm rings while you’re still asleep."
			},
			{
				"fr": "Je travaille avec de la chaleur et de la farine.",
				"nl": "Ik werk met hitte en bloem.",
				"en": "I work with heat and flour."
			},
			{
				"fr": "Je dois laisser lever, sinon c’est raté.",
				"nl": "Ik moet laten rijzen, anders mislukt het.",
				"en": "I have to let it rise, or it fails."
			},
			{
				"fr": "Le quartier connaît l’odeur de mon travail.",
				"nl": "De buurt kent de geur van mijn werk.",
				"en": "The neighbourhood knows the smell of my work."
			},
			{
				"fr": "Je fais du pain et des croissants.",
				"nl": "Ik maak brood en croissants.",
				"en": "I make bread and croissants."
			}
		]
	},
	{
		"id": "comptable",
		"clues": [
			{
				"fr": "Je travaille dans un bureau, surtout en hiver et au printemps.",
				"nl": "Ik werk op kantoor, vooral in de winter en de lente.",
				"en": "I work in an office, especially in winter and spring."
			},
			{
				"fr": "Chaque euro doit tomber juste.",
				"nl": "Elke euro moet kloppen.",
				"en": "Every euro has to add up."
			},
			{
				"fr": "Je collectionne les factures, mais pas pour le plaisir.",
				"nl": "Ik verzamel facturen, maar niet voor de lol.",
				"en": "I collect invoices, but not for fun."
			},
			{
				"fr": "Je connais la TVA par cœur.",
				"nl": "Ik ken de btw vanbuiten.",
				"en": "I know VAT by heart."
			},
			{
				"fr": "Je tiens les comptes des entreprises.",
				"nl": "Ik hou de rekeningen van bedrijven bij.",
				"en": "I keep companies’ accounts."
			}
		]
	},
	{
		"id": "controleur-aerien",
		"clues": [
			{
				"fr": "Je travaille en hauteur, mais je ne grimpe jamais.",
				"nl": "Ik werk in de hoogte, maar klim nooit.",
				"en": "I work up high, but never climb."
			},
			{
				"fr": "Mes pauses sont obligatoires.",
				"nl": "Mijn pauzes zijn verplicht.",
				"en": "My breaks are compulsory."
			},
			{
				"fr": "Je parle anglais toute la journée, même en Belgique.",
				"nl": "Ik spreek de hele dag Engels, zelfs in België.",
				"en": "I speak English all day, even in Belgium."
			},
			{
				"fr": "Je regarde des points qui bougent sur un écran.",
				"nl": "Ik kijk naar bewegende stippen op een scherm.",
				"en": "I watch dots moving on a screen."
			},
			{
				"fr": "Je dis aux avions quand atterrir.",
				"nl": "Ik zeg vliegtuigen wanneer ze mogen landen.",
				"en": "I tell planes when to land."
			}
		]
	},
	{
		"id": "menuisier",
		"clues": [
			{
				"fr": "Mon atelier sent bon.",
				"nl": "Mijn atelier ruikt lekker.",
				"en": "My workshop smells nice."
			},
			{
				"fr": "Je mesure deux fois et je coupe une fois.",
				"nl": "Ik meet twee keer en zaag één keer.",
				"en": "I measure twice and cut once."
			},
			{
				"fr": "Je travaille avec des lunettes et un casque antibruit.",
				"nl": "Ik werk met een bril en gehoorbescherming.",
				"en": "I work with goggles and ear protection."
			},
			{
				"fr": "Un nœud mal placé, et c’est à recommencer.",
				"nl": "Een slecht geplaatste knoest, en je mag opnieuw beginnen.",
				"en": "One badly placed knot and I start again."
			},
			{
				"fr": "Je fabrique des meubles et des escaliers en bois.",
				"nl": "Ik maak meubels en trappen in hout.",
				"en": "I make wooden furniture and stairs."
			}
		]
	},
	{
		"id": "pompier",
		"clues": [
			{
				"fr": "Je dors parfois au travail.",
				"nl": "Ik slaap soms op mijn werk.",
				"en": "I sometimes sleep at work."
			},
			{
				"fr": "Je fais beaucoup de sport, c’est obligatoire.",
				"nl": "Ik sport veel, dat is verplicht.",
				"en": "I do a lot of sport, it’s required."
			},
			{
				"fr": "Une sirène et je pars en moins d’une minute.",
				"nl": "Een sirene en ik vertrek binnen de minuut.",
				"en": "A siren and I’m gone within a minute."
			},
			{
				"fr": "Mon camion est rouge.",
				"nl": "Mijn wagen is rood.",
				"en": "My truck is red."
			},
			{
				"fr": "J’éteins les incendies.",
				"nl": "Ik blus branden.",
				"en": "I put out fires."
			}
		]
	},
	{
		"id": "veterinaire",
		"clues": [
			{
				"fr": "Mes patients ne parlent pas.",
				"nl": "Mijn patiënten praten niet.",
				"en": "My patients don’t talk."
			},
			{
				"fr": "Certains me mordent.",
				"nl": "Sommigen bijten me.",
				"en": "Some of them bite me."
			},
			{
				"fr": "J’ai fait de longues études de médecine.",
				"nl": "Ik heb lang geneeskunde gestudeerd.",
				"en": "I studied medicine for a long time."
			},
			{
				"fr": "Je vaccine les chiens et les chats.",
				"nl": "Ik vaccineer honden en katten.",
				"en": "I vaccinate dogs and cats."
			},
			{
				"fr": "Je soigne les animaux.",
				"nl": "Ik verzorg dieren.",
				"en": "I treat animals."
			}
		]
	},
	{
		"id": "kine",
		"clues": [
			{
				"fr": "Je travaille souvent avec des sportifs.",
				"nl": "Ik werk vaak met sporters.",
				"en": "I often work with athletes."
			},
			{
				"fr": "Mes mains sont mon premier outil.",
				"nl": "Mijn handen zijn mijn belangrijkste gereedschap.",
				"en": "My hands are my main tool."
			},
			{
				"fr": "Je donne des exercices à faire à la maison.",
				"nl": "Ik geef oefeningen voor thuis.",
				"en": "I give exercises to do at home."
			},
			{
				"fr": "Après une blessure, on vient me voir.",
				"nl": "Na een blessure kom je bij mij.",
				"en": "After an injury, people come to me."
			},
			{
				"fr": "Je fais de la rééducation des muscles et des articulations.",
				"nl": "Ik revalideer spieren en gewrichten.",
				"en": "I rehabilitate muscles and joints."
			}
		]
	},
	{
		"id": "architecte",
		"clues": [
			{
				"fr": "Je dessine beaucoup, mais je ne suis pas artiste.",
				"nl": "Ik teken veel, maar ben geen kunstenaar.",
				"en": "I draw a lot, but I’m not an artist."
			},
			{
				"fr": "Je dois connaître les règles de la commune.",
				"nl": "Ik moet de regels van de gemeente kennen.",
				"en": "I need to know the town’s rules."
			},
			{
				"fr": "Je fais des maquettes.",
				"nl": "Ik maak maquettes.",
				"en": "I make scale models."
			},
			{
				"fr": "On me demande souvent « Ça coûtera combien ? ».",
				"nl": "Men vraagt me vaak “Hoeveel zal het kosten?”.",
				"en": "People often ask me “How much will it cost?”."
			},
			{
				"fr": "Je conçois des maisons et des bâtiments.",
				"nl": "Ik ontwerp huizen en gebouwen.",
				"en": "I design houses and buildings."
			}
		]
	},
	{
		"id": "cuisinier",
		"clues": [
			{
				"fr": "Je travaille quand les autres mangent.",
				"nl": "Ik werk wanneer anderen eten.",
				"en": "I work while others eat."
			},
			{
				"fr": "Il fait très chaud là où je suis.",
				"nl": "Het is heel warm waar ik werk.",
				"en": "It’s very hot where I work."
			},
			{
				"fr": "« Oui chef ! », je l’entends souvent.",
				"nl": "“Ja chef!” hoor ik vaak.",
				"en": "“Yes chef!”, I hear it a lot."
			},
			{
				"fr": "Je goûte tout avant que ça parte.",
				"nl": "Ik proef alles voor het vertrekt.",
				"en": "I taste everything before it goes out."
			},
			{
				"fr": "Je prépare les plats dans un restaurant.",
				"nl": "Ik bereid gerechten in een restaurant.",
				"en": "I cook the dishes in a restaurant."
			}
		]
	},
	{
		"id": "coiffeur",
		"clues": [
			{
				"fr": "Je parle beaucoup avec mes clients.",
				"nl": "Ik praat veel met mijn klanten.",
				"en": "I talk a lot with my clients."
			},
			{
				"fr": "Je suis debout toute la journée.",
				"nl": "Ik sta de hele dag recht.",
				"en": "I’m on my feet all day."
			},
			{
				"fr": "Mes outils doivent être très bien aiguisés.",
				"nl": "Mijn gereedschap moet heel scherp zijn.",
				"en": "My tools must be really sharp."
			},
			{
				"fr": "Après mon travail, tu te regardes dans le miroir.",
				"nl": "Na mijn werk kijk je in de spiegel.",
				"en": "After I’m done, you look in the mirror."
			},
			{
				"fr": "Je coupe et je colore les cheveux.",
				"nl": "Ik knip en kleur haar.",
				"en": "I cut and colour hair."
			}
		]
	},
	{
		"id": "journaliste",
		"clues": [
			{
				"fr": "Je pose beaucoup de questions.",
				"nl": "Ik stel veel vragen.",
				"en": "I ask a lot of questions."
			},
			{
				"fr": "Je vérifie toujours mes sources.",
				"nl": "Ik controleer altijd mijn bronnen.",
				"en": "I always check my sources."
			},
			{
				"fr": "Mon pire stress : la deadline.",
				"nl": "Mijn grootste stress: de deadline.",
				"en": "My worst stress: the deadline."
			},
			{
				"fr": "Je travaille pour un média.",
				"nl": "Ik werk voor een medium.",
				"en": "I work for a media outlet."
			},
			{
				"fr": "J’écris des articles et je fais des reportages.",
				"nl": "Ik schrijf artikels en maak reportages.",
				"en": "I write articles and make reports."
			}
		]
	},
	{
		"id": "game-designer",
		"clues": [
			{
				"fr": "Je joue au travail, et c’est sérieux.",
				"nl": "Ik speel op mijn werk, en het is serieus.",
				"en": "I play at work, and it’s serious."
			},
			{
				"fr": "J’invente des règles.",
				"nl": "Ik bedenk regels.",
				"en": "I make up rules."
			},
			{
				"fr": "Je veux que ce soit difficile, mais pas trop.",
				"nl": "Het moet moeilijk zijn, maar niet te moeilijk.",
				"en": "It should be hard, but not too hard."
			},
			{
				"fr": "Je travaille avec des développeurs et des artistes.",
				"nl": "Ik werk met developers en artiesten.",
				"en": "I work with developers and artists."
			},
			{
				"fr": "J’imagine les niveaux et les mécaniques des jeux vidéo.",
				"nl": "Ik bedenk de levels en mechanismen van videogames.",
				"en": "I design video game levels and mechanics."
			}
		]
	},
	{
		"id": "avocat",
		"clues": [
			{
				"fr": "Je lis énormément.",
				"nl": "Ik lees enorm veel.",
				"en": "I read a huge amount."
			},
			{
				"fr": "Je porte parfois une robe noire.",
				"nl": "Ik draag soms een zwarte toga.",
				"en": "I sometimes wear a black gown."
			},
			{
				"fr": "Je dois convaincre.",
				"nl": "Ik moet overtuigen.",
				"en": "I have to convince people."
			},
			{
				"fr": "Je travaille souvent au tribunal.",
				"nl": "Ik werk vaak in de rechtbank.",
				"en": "I often work in court."
			},
			{
				"fr": "Je défends mes clients devant le juge.",
				"nl": "Ik verdedig mijn cliënten voor de rechter.",
				"en": "I defend my clients before the judge."
			}
		]
	},
	{
		"id": "pilote",
		"clues": [
			{
				"fr": "Je change souvent de fuseau horaire.",
				"nl": "Ik wissel vaak van tijdzone.",
				"en": "I often change time zones."
			},
			{
				"fr": "Je porte un uniforme avec des galons.",
				"nl": "Ik draag een uniform met strepen.",
				"en": "I wear a uniform with stripes."
			},
			{
				"fr": "Je fais des check-lists avant chaque départ.",
				"nl": "Ik overloop checklists voor elk vertrek.",
				"en": "I run checklists before every departure."
			},
			{
				"fr": "Je parle aux contrôleurs aériens.",
				"nl": "Ik praat met luchtverkeersleiders.",
				"en": "I talk to air traffic controllers."
			},
			{
				"fr": "Je pilote des avions de ligne.",
				"nl": "Ik vlieg met lijnvliegtuigen.",
				"en": "I fly airliners."
			}
		]
	}
];

/** day number since the launch day, in Brussels time */
const LAUNCH = Date.UTC(2026, 11, 1);
export function dayNumber(d = new Date()): number {
	const local = new Date(d.toLocaleString('en-US', { timeZone: 'Europe/Brussels' }));
	return Math.floor((Date.UTC(local.getFullYear(), local.getMonth(), local.getDate()) - LAUNCH) / 864e5) + 1;
}
export const puzzleFor = (n: number) => puzzles[((n - 1) % puzzles.length + puzzles.length) % puzzles.length];
