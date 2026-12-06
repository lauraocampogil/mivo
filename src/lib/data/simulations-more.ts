// Simulations supplémentaires — même moteur, juste du contenu.
// ⚠️ À faire relire par un·e professionnel·le du métier avant le lancement.
import type { Simulation } from './simulations.ts';

export const moreSimulations: Simulation[] = [
	{
		id: 'electricien',
		professionId: 'electricien',
		hat: 'electricista',
		stakes: {
			label: { fr: 'Sécurité du chantier', nl: 'Veiligheid van de werf', en: 'Site safety' },
			takeover: {
				fr: 'Trop de risques pris : ton chef d’équipe coupe tout et reprend le chantier. Personne n’est blessé, mais en électricité, la sécurité passe toujours avant la vitesse.',
				nl: 'Te veel risico’s: je ploegbaas schakelt alles uit en neemt de werf over. Niemand raakt gewond, maar bij elektriciteit gaat veiligheid altijd voor snelheid.',
				en: 'Too many risks: your team lead cuts the power and takes over. Nobody’s hurt, but in electrical work safety always comes before speed.'
			}
		},
		parts: [
			{ id: 'safety', label: { fr: 'Travailler en sécurité', nl: 'Veilig werken', en: 'Working safely' } },
			{ id: 'diagnose', label: { fr: 'Trouver la panne', nl: 'De storing vinden', en: 'Finding the fault' } },
			{ id: 'client', label: { fr: 'Parler aux clients', nl: 'Praten met klanten', en: 'Talking to clients' } }
		],
		steps: [
			{
				kind: 'intro',
				time: '07:30',
				title: { fr: 'Premier jour sur le chantier', nl: 'Eerste dag op de werf', en: 'First day on site' },
				text: {
					fr: 'Tu es électricien·ne. Ce matin : une maison à Schaerbeek où plus rien ne marche dans la cuisine. La cliente t’attend.',
					nl: 'Je bent elektricien. Vanochtend: een huis in Schaarbeek waar niets meer werkt in de keuken. De klant wacht op je.',
					en: 'You’re an electrician. This morning: a house in Schaerbeek where nothing works in the kitchen. The client is waiting.'
				}
			},
			{
				kind: 'order',
				part: 'safety',
				time: '08:00',
				timer: 25,
				title: { fr: 'Avant de toucher un fil', nl: 'Voor je een draad aanraakt', en: 'Before touching a wire' },
				text: {
					fr: 'Mets les étapes dans le bon ordre, de la première à la dernière.',
					nl: 'Zet de stappen in de juiste volgorde, van eerste tot laatste.',
					en: 'Put the steps in the right order, first to last.'
				},
				items: [
					{ id: 'test', label: { fr: 'Vérifier l’absence de tension', nl: 'Spanningsloosheid controleren', en: 'Check there’s no voltage' }, detail: { fr: 'Avec le testeur', nl: 'Met de tester', en: 'With the tester' } },
					{ id: 'cut', label: { fr: 'Couper le disjoncteur', nl: 'De automaat uitschakelen', en: 'Switch off the breaker' }, detail: { fr: 'Dans le tableau', nl: 'In de zekeringkast', en: 'In the fuse box' } },
					{ id: 'lock', label: { fr: 'Prévenir que personne ne le remette', nl: 'Zorgen dat niemand hem terugzet', en: 'Make sure nobody switches it back' }, detail: { fr: 'Un mot sur le tableau', nl: 'Een briefje op de kast', en: 'A note on the box' } }
				],
				answer: ['cut', 'lock', 'test'],
				success: {
					fr: 'Exact. Couper, sécuriser, vérifier. Dans cet ordre, à chaque fois, même quand on est pressé·e.',
					nl: 'Juist. Uitschakelen, beveiligen, controleren. In die volgorde, elke keer, ook als je haast hebt.',
					en: 'Right. Switch off, secure, verify. In that order, every time, even in a rush.'
				},
				fail: {
					fr: 'Attention. On coupe d’abord, on empêche qu’on le remette, puis on vérifie qu’il n’y a plus de tension.',
					nl: 'Opgelet. Eerst uitschakelen, zorgen dat niemand hem terugzet, dan controleren dat er geen spanning meer is.',
					en: 'Careful. Switch off first, make sure nobody turns it back on, then check there’s no voltage.'
				}
			},
			{
				kind: 'choice',
				part: 'diagnose',
				time: '09:15',
				timer: 25,
				title: { fr: 'La panne', nl: 'De storing', en: 'The fault' },
				text: {
					fr: 'Dès que la cliente branche la bouilloire, tout saute dans la cuisine. Le reste de la maison marche. Ta première piste ?',
					nl: 'Zodra de klant de waterkoker aanzet, valt alles uit in de keuken. De rest van het huis werkt. Je eerste spoor?',
					en: 'As soon as the client plugs in the kettle, the whole kitchen trips. The rest of the house works. Your first lead?'
				},
				choices: [
					{
						text: { fr: 'La bouilloire ou sa prise est en court-circuit', nl: 'De waterkoker of zijn stopcontact maakt kortsluiting', en: 'The kettle or its socket is shorting' },
						good: true,
						feedback: {
							fr: 'Bien vu. Ça ne saute qu’avec cet appareil : on teste la bouilloire ailleurs, puis la prise.',
							nl: 'Goed gezien. Het valt enkel uit met dat toestel: test de waterkoker elders, dan het stopcontact.',
							en: 'Good call. It only trips with that appliance: test the kettle elsewhere, then the socket.'
						}
					},
					{
						text: { fr: 'Il faut refaire toute l’installation', nl: 'De hele installatie moet opnieuw', en: 'The whole installation needs redoing' },
						good: false,
						feedback: {
							fr: 'Trop vite. Le reste de la maison marche : la panne est locale. On cherche avant de tout casser.',
							nl: 'Te snel. De rest van het huis werkt: de storing is lokaal. Eerst zoeken, niet alles afbreken.',
							en: 'Too fast. The rest of the house works: the fault is local. Look before you tear everything out.'
						}
					},
					{
						text: { fr: 'Mettre un disjoncteur plus fort', nl: 'Een zwaardere automaat plaatsen', en: 'Put in a stronger breaker' },
						good: false,
						feedback: {
							fr: 'Dangereux. Le disjoncteur protège la maison du feu. On ne le force jamais, on trouve la cause.',
							nl: 'Gevaarlijk. De automaat beschermt het huis tegen brand. Die forceer je nooit, je zoekt de oorzaak.',
							en: 'Dangerous. The breaker protects the house from fire. You never override it, you find the cause.'
						}
					}
				]
			},
			{
				kind: 'choice',
				part: 'client',
				time: '11:00',
				timer: 30,
				title: { fr: 'La facture', nl: 'De factuur', en: 'The bill' },
				text: {
					fr: 'C’était la prise, abîmée par l’humidité. La cliente demande : « Ça risque de recommencer ? » Tu dis :',
					nl: 'Het was het stopcontact, beschadigd door vocht. De klant vraagt: “Kan dat opnieuw gebeuren?” Je zegt:',
					en: 'It was the socket, damaged by damp. The client asks: “Could it happen again?” You say:'
				},
				choices: [
					{
						text: { fr: '« Non non, c’est réglé. »', nl: '“Nee hoor, het is opgelost.”', en: '“No, no, it’s sorted.”' },
						good: false,
						feedback: {
							fr: 'Rassurant, mais pas honnête : si l’humidité reste, la nouvelle prise s’abîmera aussi.',
							nl: 'Geruststellend, maar niet eerlijk: als het vocht blijft, gaat het nieuwe stopcontact ook kapot.',
							en: 'Reassuring, but not honest: if the damp stays, the new socket will get damaged too.'
						}
					},
					{
						text: { fr: '« Si l’humidité reste, oui. Je vous conseille une prise étanche ici. »', nl: '“Als het vocht blijft, ja. Ik raad hier een waterdicht stopcontact aan.”', en: '“If the damp stays, yes. I’d suggest a waterproof socket here.”' },
						good: true,
						feedback: {
							fr: 'Oui. Expliquer la cause et proposer une solution, c’est ce qui fait revenir les clients.',
							nl: 'Ja. De oorzaak uitleggen en een oplossing voorstellen, daardoor komen klanten terug.',
							en: 'Yes. Explaining the cause and offering a fix is what brings clients back.'
						}
					},
					{
						text: { fr: '« C’est technique, vous ne comprendriez pas. »', nl: '“Het is technisch, u zou het niet begrijpen.”', en: '“It’s technical, you wouldn’t get it.”' },
						good: false,
						feedback: {
							fr: 'Aïe. Un bon pro sait expliquer simplement. La cliente ne t’appellera plus.',
							nl: 'Au. Een goede pro legt het eenvoudig uit. De klant belt je niet meer.',
							en: 'Ouch. A good pro can explain simply. The client won’t call you again.'
						}
					}
				]
			}
		],
		reality: {
			fr: 'Dans la vraie vie : beaucoup de déplacements, du travail debout et parfois en hauteur, et l’un des métiers qui recrutent le plus en Belgique.',
			nl: 'In het echt: veel verplaatsingen, rechtstaand werk en soms op hoogte, en een van de beroepen waar in België het meest gezocht wordt.',
			en: 'In real life: lots of travel, standing work and sometimes at height, and one of the most sought-after jobs in Belgium.'
		}
	},
	{
		id: 'enseignant',
		professionId: 'enseignant',
		hat: 'ninguno',
		stakes: {
			label: { fr: 'Attention de la classe', nl: 'Aandacht van de klas', en: 'Class attention' },
			takeover: {
				fr: 'La classe t’a échappé. La directrice passe, calme tout le monde et te propose d’en reparler. Tous les profs ont vécu ce cours-là au moins une fois.',
				nl: 'De klas is je ontglipt. De directrice komt langs, kalmeert iedereen en stelt voor om erover te praten. Elke leerkracht heeft die les minstens één keer meegemaakt.',
				en: 'You lost the class. The head teacher steps in, calms everyone down and offers to talk it through. Every teacher has had that lesson at least once.'
			}
		},
		parts: [
			{ id: 'explain', label: { fr: 'Expliquer', nl: 'Uitleggen', en: 'Explaining' } },
			{ id: 'manage', label: { fr: 'Gérer un groupe', nl: 'Een groep leiden', en: 'Managing a group' } }
		],
		steps: [
			{
				kind: 'intro',
				time: '08:25',
				title: { fr: '3e secondaire, salle 12', nl: '3e middelbaar, lokaal 12', en: 'Year 9, room 12' },
				text: {
					fr: 'Tu es prof de sciences. 24 élèves, 50 minutes, et aujourd’hui : la photosynthèse. Il pleut, ils sont fatigués.',
					nl: 'Je bent leerkracht wetenschappen. 24 leerlingen, 50 minuten, en vandaag: fotosynthese. Het regent, ze zijn moe.',
					en: 'You teach science. 24 students, 50 minutes, and today: photosynthesis. It’s raining, they’re tired.'
				}
			},
			{
				kind: 'choice',
				part: 'explain',
				time: '08:30',
				timer: 25,
				title: { fr: 'Accrocher la classe', nl: 'De klas meekrijgen', en: 'Hook the class' },
				text: {
					fr: 'Personne n’écoute. Comment tu commences ?',
					nl: 'Niemand luistert. Hoe begin je?',
					en: 'Nobody’s listening. How do you start?'
				},
				choices: [
					{
						text: { fr: 'Je pose une plante sur le bureau : « Elle mange quoi, à votre avis ? »', nl: 'Ik zet een plant op het bureau: “Wat eet die volgens jullie?”', en: 'I put a plant on the desk: “What do you think it eats?”' },
						good: true,
						feedback: {
							fr: 'Top. Une question concrète, ils réfléchissent avant même de s’en rendre compte.',
							nl: 'Top. Een concrete vraag, ze denken na voor ze het zelf doorhebben.',
							en: 'Great. A concrete question, they start thinking before they notice.'
						}
					},
					{
						text: { fr: 'Je dicte la définition du livre', nl: 'Ik dicteer de definitie uit het boek', en: 'I dictate the textbook definition' },
						good: false,
						feedback: {
							fr: 'Ça marche sur le papier, mais là tu perds la moitié de la classe en deux minutes.',
							nl: 'Op papier werkt het, maar zo verlies je de helft van de klas in twee minuten.',
							en: 'Works on paper, but you lose half the class in two minutes.'
						}
					},
					{
						text: { fr: 'Je crie « SILENCE ! »', nl: 'Ik roep “STILTE!”', en: 'I shout “SILENCE!”' },
						good: false,
						feedback: {
							fr: 'Ça calme trois secondes. Ensuite il faut quand même les intéresser.',
							nl: 'Dat werkt drie seconden. Daarna moet je ze toch interesseren.',
							en: 'That works for three seconds. Then you still have to interest them.'
						}
					}
				]
			},
			{
				kind: 'choice',
				part: 'manage',
				time: '08:50',
				timer: 20,
				title: { fr: 'Le téléphone', nl: 'De gsm', en: 'The phone' },
				text: {
					fr: 'Au fond, Nassim regarde une vidéo sur son téléphone et fait rire ses voisins. Tu fais quoi ?',
					nl: 'Achteraan kijkt Nassim een video op zijn gsm en laat zijn buren lachen. Wat doe je?',
					en: 'At the back, Nassim is watching a video on his phone and making his neighbours laugh. What do you do?'
				},
				choices: [
					{
						text: { fr: 'Je m’approche calmement et je lui demande de le ranger, sans arrêter le cours', nl: 'Ik stap rustig naar hem toe en vraag hem hem weg te steken, zonder de les te stoppen', en: 'I walk over calmly and ask him to put it away, without stopping the lesson' },
						good: true,
						feedback: {
							fr: 'Oui. Ferme mais sans spectacle : le cours continue, Nassim ne perd pas la face.',
							nl: 'Ja. Kordaat maar zonder show: de les gaat door, Nassim verliest zijn gezicht niet.',
							en: 'Yes. Firm but no drama: the lesson goes on, Nassim doesn’t lose face.'
						}
					},
					{
						text: { fr: 'Je confisque le téléphone devant tout le monde', nl: 'Ik neem de gsm af voor iedereen', en: 'I confiscate the phone in front of everyone' },
						good: false,
						feedback: {
							fr: 'Ça peut marcher, mais ça devient un duel devant la classe. Souvent, ça dégénère.',
							nl: 'Dat kan werken, maar het wordt een duel voor de klas. Vaak loopt dat uit de hand.',
							en: 'It can work, but it turns into a showdown in front of the class. Often it escalates.'
						}
					},
					{
						text: { fr: 'Je fais semblant de ne pas voir', nl: 'Ik doe alsof ik het niet zie', en: 'I pretend not to see' },
						good: false,
						feedback: {
							fr: 'Dans cinq minutes, ils seront quatre sur leur téléphone.',
							nl: 'Binnen vijf minuten zitten er vier op hun gsm.',
							en: 'In five minutes, four of them will be on their phones.'
						}
					}
				]
			}
		],
		reality: {
			fr: 'Dans la vraie vie : des journées intenses, des corrections le soir, mais des vacances scolaires et des élèves qui se souviennent de toi des années après. La Belgique manque de profs.',
			nl: 'In het echt: intense dagen, ’s avonds verbeteren, maar schoolvakanties en leerlingen die je jaren later nog herinneren. België heeft een tekort aan leerkrachten.',
			en: 'In real life: intense days, marking in the evening, but school holidays and students who remember you years later. Belgium is short of teachers.'
		}
	},
	{
		id: 'developpeur',
		professionId: 'developpeur',
		hat: 'ninguno',
		stakes: {
			label: { fr: 'Le site de la boutique', nl: 'De website van de winkel', en: 'The shop’s website' },
			takeover: {
				fr: 'Le site est resté en panne trop longtemps. Ta lead dev prend le relais et le remet en ligne. Demain, vous ferez le point ensemble : c’est comme ça qu’on progresse.',
				nl: 'De site lag te lang plat. Je lead dev neemt het over en zet hem terug online. Morgen bespreken jullie het samen: zo leer je bij.',
				en: 'The site stayed down too long. Your lead dev takes over and gets it back online. Tomorrow you’ll review it together: that’s how you get better.'
			}
		},
		parts: [
			{ id: 'debug', label: { fr: 'Chercher les bugs', nl: 'Bugs zoeken', en: 'Hunting bugs' } },
			{ id: 'calm', label: { fr: 'Rester calme sous pression', nl: 'Kalm blijven onder druk', en: 'Staying calm under pressure' } }
		],
		steps: [
			{
				kind: 'intro',
				time: '13:00',
				title: { fr: 'Le site ne marche plus', nl: 'De site werkt niet meer', en: 'The site is down' },
				text: {
					fr: 'Tu es développeur·se dans une petite agence à Liège. Une boutique en ligne appelle : plus personne ne peut payer. C’est le jour des soldes.',
					nl: 'Je bent developer in een klein agentschap in Luik. Een webwinkel belt: niemand kan nog betalen. Het is de eerste soldendag.',
					en: 'You’re a developer at a small agency in Liège. An online shop calls: nobody can pay anymore. It’s the first day of the sales.'
				}
			},
			{
				kind: 'order',
				part: 'debug',
				time: '13:05',
				timer: 25,
				title: { fr: 'Ta méthode', nl: 'Je methode', en: 'Your method' },
				text: {
					fr: 'Mets ces étapes dans l’ordre où tu les fais.',
					nl: 'Zet deze stappen in de volgorde waarin je ze doet.',
					en: 'Put these steps in the order you’d do them.'
				},
				items: [
					{ id: 'fix', label: { fr: 'Corriger le code', nl: 'De code verbeteren', en: 'Fix the code' }, detail: { fr: 'Une seule chose à la fois', nl: 'Eén ding tegelijk', en: 'One thing at a time' } },
					{ id: 'reproduce', label: { fr: 'Reproduire le bug', nl: 'De bug reproduceren', en: 'Reproduce the bug' }, detail: { fr: 'Essayer de payer moi-même', nl: 'Zelf proberen te betalen', en: 'Try paying myself' } },
					{ id: 'logs', label: { fr: 'Lire les messages d’erreur', nl: 'De foutmeldingen lezen', en: 'Read the error messages' }, detail: { fr: 'Les logs du serveur', nl: 'De serverlogs', en: 'The server logs' } },
					{ id: 'test', label: { fr: 'Retester avant de publier', nl: 'Opnieuw testen voor je publiceert', en: 'Test again before publishing' }, detail: { fr: 'Paiement de 1 €', nl: 'Betaling van 1 €', en: 'A €1 payment' } }
				],
				answer: ['reproduce', 'logs', 'fix', 'test'],
				success: {
					fr: 'Pro. Reproduire, comprendre, corriger, vérifier. C’est 90 % du métier.',
					nl: 'Pro. Reproduceren, begrijpen, verbeteren, controleren. Dat is 90% van de job.',
					en: 'Pro. Reproduce, understand, fix, verify. That’s 90% of the job.'
				},
				fail: {
					fr: 'Presque. D’abord voir le bug de tes yeux, puis lire les erreurs, corriger, et retester avant de publier.',
					nl: 'Bijna. Eerst de bug zelf zien, dan de fouten lezen, verbeteren, en opnieuw testen voor je publiceert.',
					en: 'Almost. First see the bug yourself, then read the errors, fix, and test again before publishing.'
				}
			},
			{
				kind: 'choice',
				part: 'calm',
				time: '13:30',
				timer: 20,
				title: { fr: 'Le client stresse', nl: 'De klant is gestrest', en: 'The client is stressed' },
				text: {
					fr: 'La gérante rappelle toutes les cinq minutes : « Vous en êtes où ?! » Tu as trouvé la cause, il te faut 15 minutes. Tu lui dis :',
					nl: 'De zaakvoerster belt om de vijf minuten: “Hoe ver staan jullie?!” Je hebt de oorzaak, je hebt 15 minuten nodig. Je zegt:',
					en: 'The manager calls every five minutes: “Where are you at?!” You’ve found the cause, you need 15 minutes. You tell her:'
				},
				choices: [
					{
						text: { fr: '« J’ai trouvé le problème, ce sera réglé dans 15 minutes. Je vous rappelle. »', nl: '“Ik heb het probleem, binnen 15 minuten is het opgelost. Ik bel u terug.”', en: '“I’ve found the problem, it’ll be fixed in 15 minutes. I’ll call you back.”' },
						good: true,
						feedback: {
							fr: 'Parfait : clair, un délai, et elle n’a plus besoin d’appeler. Tu peux coder tranquille.',
							nl: 'Perfect: duidelijk, een termijn, en ze hoeft niet meer te bellen. Jij kan rustig coderen.',
							en: 'Perfect: clear, a deadline, and she no longer needs to call. You can code in peace.'
						}
					},
					{
						text: { fr: 'Je ne réponds plus pour me concentrer', nl: 'Ik neem niet meer op om me te concentreren', en: 'I stop answering so I can focus' },
						good: false,
						feedback: {
							fr: 'Compréhensible, mais elle panique encore plus et appelle ton patron.',
							nl: 'Begrijpelijk, maar ze panikeert nog meer en belt je baas.',
							en: 'Understandable, but she panics even more and calls your boss.'
						}
					},
					{
						text: { fr: '« Je ne sais pas, c’est compliqué. »', nl: '“Ik weet het niet, het is ingewikkeld.”', en: '“I don’t know, it’s complicated.”' },
						good: false,
						feedback: {
							fr: 'Honnête, mais ça l’angoisse. Elle a besoin d’un délai, même approximatif.',
							nl: 'Eerlijk, maar het maakt haar ongerust. Ze heeft een termijn nodig, ook al is die ruw.',
							en: 'Honest, but it scares her. She needs a timeframe, even a rough one.'
						}
					}
				]
			}
		],
		reality: {
			fr: 'Dans la vraie vie : beaucoup d’écran, du télétravail possible, des journées calmes et d’autres comme celle-ci. Les entreprises belges cherchent beaucoup de développeur·ses.',
			nl: 'In het echt: veel scherm, thuiswerk mogelijk, rustige dagen en andere zoals deze. Belgische bedrijven zoeken veel developers.',
			en: 'In real life: lots of screen time, remote work possible, calm days and others like this one. Belgian companies are looking for lots of developers.'
		}
	}
];
