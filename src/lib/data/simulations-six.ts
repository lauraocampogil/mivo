// Six autres simulations (générées depuis scripts : même format que les autres).
// ⚠️ À faire relire par un·e professionnel·le du métier avant le lancement.
import type { Simulation } from "./simulations.ts";

export const sixSimulations: Simulation[] = [
  {
    id: "technicien-son",
    professionId: "technicien-son",
    hat: "ninguno",
    stakes: {
      label: {
        fr: "Le concert",
        nl: "Het concert",
        en: "The gig",
      },
      takeover: {
        fr: "Le son a trop souffert : le régisseur général reprend la table et sauve la fin du concert. Le public n’a presque rien remarqué. Prochaine fois, ce sera toi.",
        nl: "Het geluid had te veel te lijden: de algemene regisseur neemt de tafel over en redt het einde van het concert. Het publiek merkte bijna niets. Volgende keer ben jij het.",
        en: "The sound took too many hits: the stage manager takes over the desk and saves the end of the gig. The crowd barely noticed. Next time it’ll be you.",
      },
    },
    parts: [
      {
        id: "ear",
        label: {
          fr: "Avoir l’oreille",
          nl: "Een goed oor hebben",
          en: "Having a good ear",
        },
      },
      {
        id: "stress",
        label: {
          fr: "Réagir en direct",
          nl: "Live reageren",
          en: "Reacting live",
        },
      },
    ],
    steps: [
      {
        kind: "intro",
        time: "18:00",
        title: {
          fr: "Balance à l’Ancienne Belgique",
          nl: "Soundcheck in de AB",
          en: "Soundcheck at the Ancienne Belgique",
        },
        text: {
          fr: "Tu es technicien·ne du son. Ce soir, un groupe joue devant 2 000 personnes. Les portes ouvrent dans une heure.",
          nl: "Je bent geluidstechnicus. Vanavond speelt een groep voor 2.000 mensen. De deuren gaan over een uur open.",
          en: "You’re a sound engineer. Tonight a band plays to 2,000 people. Doors open in an hour.",
        },
      },
      {
        kind: "order",
        part: "ear",
        time: "18:10",
        timer: 25,
        title: {
          fr: "La balance",
          nl: "De soundcheck",
          en: "The soundcheck",
        },
        text: {
          fr: "Dans quel ordre tu fais la balance ?",
          nl: "In welke volgorde doe je de soundcheck?",
          en: "In what order do you run the soundcheck?",
        },
        items: [
          {
            id: "drums",
            label: {
              fr: "La batterie",
              nl: "De drums",
              en: "The drums",
            },
            detail: {
              fr: "La base du son",
              nl: "De basis van de klank",
              en: "The foundation of the sound",
            },
          },
          {
            id: "voice",
            label: {
              fr: "La voix",
              nl: "De stem",
              en: "The vocals",
            },
            detail: {
              fr: "Ce que le public doit entendre",
              nl: "Wat het publiek moet horen",
              en: "What the crowd must hear",
            },
          },
          {
            id: "all",
            label: {
              fr: "Tout le groupe ensemble",
              nl: "De hele groep samen",
              en: "The whole band together",
            },
            detail: {
              fr: "Un morceau complet",
              nl: "Een volledig nummer",
              en: "A full song",
            },
          },
        ],
        answer: ["drums", "voice", "all"],
        success: {
          fr: "Classique et efficace : on construit de la base vers le haut, puis on écoute l’ensemble.",
          nl: "Klassiek en efficiënt: je bouwt van de basis naar boven, dan luister je naar het geheel.",
          en: "Classic and efficient: build from the bottom up, then listen to the whole thing.",
        },
        fail: {
          fr: "Le plus courant : la batterie d’abord, puis la voix, et enfin tout le groupe ensemble.",
          nl: "Het meest gebruikelijk: eerst de drums, dan de stem, en tot slot de hele groep samen.",
          en: "The usual way: drums first, then vocals, and finally the whole band together.",
        },
      },
      {
        kind: "choice",
        part: "stress",
        time: "21:20",
        timer: 15,
        title: {
          fr: "Larsen !",
          nl: "Feedback!",
          en: "Feedback!",
        },
        text: {
          fr: "En plein morceau, un sifflement aigu envahit la salle. Le public se bouche les oreilles. Tu fais quoi ?",
          nl: "Midden in een nummer vult een schel gefluit de zaal. Het publiek houdt de oren dicht. Wat doe je?",
          en: "Mid-song, a shrill whistle fills the room. The crowd covers their ears. What do you do?",
        },
        choices: [
          {
            text: {
              fr: "Je baisse vite le micro qui siffle",
              nl: "Ik zet de fluitende micro snel zachter",
              en: "I quickly turn down the mic that’s squealing",
            },
            good: true,
            feedback: {
              fr: "Réflexe parfait : on coupe d’abord la source, on règle ensuite.",
              nl: "Perfecte reflex: eerst de bron stilleggen, dan bijregelen.",
              en: "Perfect reflex: kill the source first, fine-tune after.",
            },
          },
          {
            text: {
              fr: "Je coupe tout le son",
              nl: "Ik zet al het geluid uit",
              en: "I cut all the sound",
            },
            good: false,
            feedback: {
              fr: "Le sifflement s’arrête… et le concert aussi. Trop radical.",
              nl: "Het gefluit stopt… en het concert ook. Te radicaal.",
              en: "The whistle stops… and so does the gig. Too drastic.",
            },
          },
          {
            text: {
              fr: "J’attends que ça passe",
              nl: "Ik wacht tot het overgaat",
              en: "I wait for it to pass",
            },
            good: false,
            feedback: {
              fr: "Un larsen ne passe pas tout seul, il empire.",
              nl: "Feedback gaat niet vanzelf over, het wordt erger.",
              en: "Feedback doesn’t go away on its own, it gets worse.",
            },
          },
        ],
      },
      {
        kind: "choice",
        part: "ear",
        time: "22:00",
        timer: 25,
        title: {
          fr: "Le chanteur",
          nl: "De zanger",
          en: "The singer",
        },
        text: {
          fr: "Entre deux morceaux, le chanteur te fait signe : il ne s’entend pas dans ses retours. Tu :",
          nl: "Tussen twee nummers geeft de zanger een teken: hij hoort zichzelf niet in zijn monitors. Jij:",
          en: "Between songs the singer signals: he can’t hear himself in his monitors. You:",
        },
        choices: [
          {
            text: {
              fr: "Monte sa voix dans son retour, pas dans la salle",
              nl: "Zet zijn stem luider in zijn monitor, niet in de zaal",
              en: "Turn his voice up in his monitor, not in the room",
            },
            good: true,
            feedback: {
              fr: "Exact. Ce qu’il entend sur scène et ce que le public entend, ce sont deux mélanges différents.",
              nl: "Juist. Wat hij op het podium hoort en wat het publiek hoort, zijn twee verschillende mixen.",
              en: "Right. What he hears on stage and what the crowd hears are two different mixes.",
            },
          },
          {
            text: {
              fr: "Monte le volume général",
              nl: "Zet het algemene volume luider",
              en: "Turn the main volume up",
            },
            good: false,
            feedback: {
              fr: "La salle devient trop forte, et lui ne s’entend toujours pas mieux.",
              nl: "De zaal wordt te luid, en hij hoort zichzelf nog altijd niet beter.",
              en: "The room gets too loud, and he still can’t hear himself.",
            },
          },
          {
            text: {
              fr: "Fais comme si tu n’avais pas vu",
              nl: "Doet alsof je het niet zag",
              en: "Pretend you didn’t see",
            },
            good: false,
            feedback: {
              fr: "Il va chanter faux toute la soirée. Les artistes comptent sur toi.",
              nl: "Hij gaat de hele avond vals zingen. Artiesten rekenen op jou.",
              en: "He’ll sing off-key all night. Artists count on you.",
            },
          },
        ],
      },
    ],
    reality: {
      fr: "Dans la vraie vie : beaucoup de soirées et de week-ends, du matériel lourd à porter, mais l’adrénaline du direct. Le secteur fonctionne souvent en freelance.",
      nl: "In het echt: veel avonden en weekends, zwaar materiaal sleuren, maar de adrenaline van live. De sector werkt vaak met freelancers.",
      en: "In real life: lots of evenings and weekends, heavy gear to carry, but the live adrenaline. The industry often works freelance.",
    },
  },
  {
    id: "ergotherapeute",
    professionId: "ergotherapeute",
    hat: "ninguno",
    stakes: {
      label: {
        fr: "Confiance de ton patient",
        nl: "Vertrouwen van je patiënt",
        en: "Your patient’s trust",
      },
      takeover: {
        fr: "M. Lambert a perdu confiance et ne veut plus continuer aujourd’hui. Ta collègue prend le relais pour la fin de séance. Demain, vous repartirez de ses envies à lui.",
        nl: "Meneer Lambert verloor het vertrouwen en wil vandaag niet verder. Je collega neemt het einde van de sessie over. Morgen begin je opnieuw vanuit wat hij wil.",
        en: "Mr Lambert lost confidence and doesn’t want to go on today. Your colleague takes over the end of the session. Tomorrow you’ll start again from what he wants.",
      },
    },
    parts: [
      {
        id: "listen",
        label: {
          fr: "Écouter le patient",
          nl: "Luisteren naar de patiënt",
          en: "Listening to the patient",
        },
      },
      {
        id: "adapt",
        label: {
          fr: "Trouver des solutions pratiques",
          nl: "Praktische oplossingen vinden",
          en: "Finding practical solutions",
        },
      },
    ],
    steps: [
      {
        kind: "intro",
        time: "09:00",
        title: {
          fr: "Centre de revalidation",
          nl: "Revalidatiecentrum",
          en: "Rehab centre",
        },
        text: {
          fr: "Tu es ergothérapeute. M. Lambert, 68 ans, a fait un AVC. Sa main droite bouge mal. Son objectif : rentrer chez lui.",
          nl: "Je bent ergotherapeut. Meneer Lambert, 68, had een beroerte. Zijn rechterhand beweegt slecht. Zijn doel: naar huis gaan.",
          en: "You’re an occupational therapist. Mr Lambert, 68, had a stroke. His right hand moves poorly. His goal: going home.",
        },
      },
      {
        kind: "choice",
        part: "listen",
        time: "09:10",
        timer: 30,
        title: {
          fr: "Par où commencer ?",
          nl: "Waar begin je?",
          en: "Where to start?",
        },
        text: {
          fr: "Pour la première séance, tu commences par :",
          nl: "Voor de eerste sessie begin je met:",
          en: "For the first session, you start with:",
        },
        choices: [
          {
            text: {
              fr: "Lui demander ce qu’il veut refaire seul chez lui",
              nl: "Hem vragen wat hij thuis weer alleen wil kunnen",
              en: "Asking what he wants to do alone at home again",
            },
            good: true,
            feedback: {
              fr: "Oui. En ergo, on part de la vie de la personne : se laver, cuisiner, s’habiller.",
              nl: "Ja. In ergo vertrek je van het leven van de persoon: wassen, koken, aankleden.",
              en: "Yes. In OT you start from the person’s life: washing, cooking, getting dressed.",
            },
          },
          {
            text: {
              fr: "Des exercices de force pour la main",
              nl: "Krachtoefeningen voor de hand",
              en: "Strength exercises for the hand",
            },
            good: false,
            feedback: {
              fr: "Utile plus tard, mais sans savoir son objectif, il ne verra pas pourquoi il fait ça.",
              nl: "Later nuttig, maar zonder zijn doel te kennen, ziet hij niet waarom hij het doet.",
              en: "Useful later, but without knowing his goal he won’t see why he’s doing it.",
            },
          },
          {
            text: {
              fr: "Lire son dossier médical en entier",
              nl: "Zijn hele medisch dossier lezen",
              en: "Reading his whole medical file",
            },
            good: false,
            feedback: {
              fr: "Tu l’as déjà fait avant. Maintenant, il faut lui parler à lui.",
              nl: "Dat deed je al op voorhand. Nu moet je met hem praten.",
              en: "You did that beforehand. Now you need to talk to him.",
            },
          },
        ],
      },
      {
        kind: "order",
        part: "adapt",
        time: "10:00",
        timer: 30,
        title: {
          fr: "Le petit-déjeuner",
          nl: "Het ontbijt",
          en: "Breakfast",
        },
        text: {
          fr: "Il veut se faire une tartine seul. Mets les étapes de la séance dans l’ordre.",
          nl: "Hij wil alleen een boterham smeren. Zet de stappen van de sessie in volgorde.",
          en: "He wants to make himself a sandwich alone. Put the session steps in order.",
        },
        items: [
          {
            id: "try",
            label: {
              fr: "Il essaie seul, tu observes",
              nl: "Hij probeert alleen, jij observeert",
              en: "He tries alone, you watch",
            },
            detail: {
              fr: "Sans aider tout de suite",
              nl: "Zonder meteen te helpen",
              en: "Without helping right away",
            },
          },
          {
            id: "tool",
            label: {
              fr: "Tu proposes un outil adapté",
              nl: "Je stelt een aangepast hulpmiddel voor",
              en: "You suggest an adapted tool",
            },
            detail: {
              fr: "Planche antidérapante, couteau épais",
              nl: "Antislipplank, dik mes",
              en: "Non-slip board, thick-handled knife",
            },
          },
          {
            id: "again",
            label: {
              fr: "Il réessaie avec l’outil",
              nl: "Hij probeert opnieuw met het hulpmiddel",
              en: "He tries again with the tool",
            },
            detail: {
              fr: "Et tu notes les progrès",
              nl: "En je noteert de vooruitgang",
              en: "And you note the progress",
            },
          },
        ],
        answer: ["try", "tool", "again"],
        success: {
          fr: "Bravo : observer, adapter, réessayer. C’est le cœur du métier.",
          nl: "Goed zo: observeren, aanpassen, opnieuw proberen. Dat is de kern van het beroep.",
          en: "Well done: observe, adapt, try again. That’s the heart of the job.",
        },
        fail: {
          fr: "D’abord observer ce qu’il arrive à faire, ensuite adapter avec un outil, puis le laisser réessayer.",
          nl: "Eerst kijken wat hij kan, dan aanpassen met een hulpmiddel, dan hem opnieuw laten proberen.",
          en: "First see what he can do, then adapt with a tool, then let him try again.",
        },
      },
      {
        kind: "choice",
        part: "listen",
        time: "10:40",
        timer: 25,
        title: {
          fr: "Découragé",
          nl: "Ontmoedigd",
          en: "Discouraged",
        },
        text: {
          fr: "Il lâche le couteau : « Je n’y arriverai jamais. » Tu réponds :",
          nl: "Hij laat het mes vallen: “Ik ga het nooit kunnen.” Je antwoordt:",
          en: "He drops the knife: “I’ll never manage.” You reply:",
        },
        choices: [
          {
            text: {
              fr: "« Il y a une semaine, tu ne pouvais pas tenir le couteau. Regarde où tu en es. »",
              nl: "“Een week geleden kon je het mes niet vasthouden. Kijk waar je nu staat.”",
              en: "“A week ago you couldn’t hold the knife. Look where you are now.”",
            },
            good: true,
            feedback: {
              fr: "Oui. Montrer les progrès concrets redonne de l’élan.",
              nl: "Ja. Concrete vooruitgang tonen geeft nieuwe moed.",
              en: "Yes. Showing concrete progress gives back momentum.",
            },
          },
          {
            text: {
              fr: "« Allez, encore un effort ! »",
              nl: "“Kom op, nog een inspanning!”",
              en: "“Come on, one more go!”",
            },
            good: false,
            feedback: {
              fr: "Gentil, mais il se sent poussé, pas compris.",
              nl: "Lief, maar hij voelt zich geduwd, niet begrepen.",
              en: "Kind, but he feels pushed, not understood.",
            },
          },
          {
            text: {
              fr: "« Ok, je le fais pour toi. »",
              nl: "“Oké, ik doe het voor je.”",
              en: "“Ok, I’ll do it for you.”",
            },
            good: false,
            feedback: {
              fr: "Ça le soulage aujourd’hui, mais ça ne le rapproche pas de chez lui.",
              nl: "Dat lucht vandaag op, maar het brengt hem niet dichter bij huis.",
              en: "It helps today, but it doesn’t get him closer to home.",
            },
          },
        ],
      },
    ],
    reality: {
      fr: "Dans la vraie vie : hôpitaux, centres de revalidation, écoles ou visites à domicile. Des horaires plutôt réguliers et un métier très humain.",
      nl: "In het echt: ziekenhuizen, revalidatiecentra, scholen of huisbezoeken. Vrij regelmatige uren en een heel menselijk beroep.",
      en: "In real life: hospitals, rehab centres, schools or home visits. Fairly regular hours and a very human job.",
    },
  },
  {
    id: "boulanger",
    professionId: "boulanger",
    hat: "ninguno",
    stakes: {
      label: {
        fr: "Le pain du matin",
        nl: "Het ochtendbrood",
        en: "The morning bread",
      },
      takeover: {
        fr: "La fournée est ratée : ton patron reprend le four et relance une fournée express. Le magasin ouvre un peu plus tard. Ça arrive aux meilleurs, surtout à 4 h du matin.",
        nl: "De baksel is mislukt: je baas neemt de oven over en start een snelle baksel. De winkel opent iets later. Het overkomt de besten, zeker om 4 uur ’s ochtends.",
        en: "The batch is ruined: your boss takes over the oven and starts an express batch. The shop opens a bit late. It happens to the best, especially at 4 am.",
      },
    },
    parts: [
      {
        id: "precision",
        label: {
          fr: "Être précis·e",
          nl: "Precies zijn",
          en: "Being precise",
        },
      },
      {
        id: "rhythm",
        label: {
          fr: "Tenir le rythme tôt le matin",
          nl: "Het ritme volhouden ’s ochtends vroeg",
          en: "Keeping the pace early in the morning",
        },
      },
    ],
    steps: [
      {
        kind: "intro",
        time: "04:00",
        title: {
          fr: "La boulangerie dort encore",
          nl: "De bakkerij slaapt nog",
          en: "The bakery is still asleep",
        },
        text: {
          fr: "Tu es boulanger·ère à Namur. À 7 h, le quartier veut ses croissants et son pain. Il fait encore nuit.",
          nl: "Je bent bakker in Namen. Om 7 uur wil de buurt haar croissants en brood. Het is nog donker.",
          en: "You’re a baker in Namur. At 7 am the neighbourhood wants its croissants and bread. It’s still dark.",
        },
      },
      {
        kind: "order",
        part: "precision",
        time: "04:10",
        timer: 25,
        title: {
          fr: "Le pain",
          nl: "Het brood",
          en: "The bread",
        },
        text: {
          fr: "Mets les étapes du pain dans l’ordre.",
          nl: "Zet de stappen van het brood in volgorde.",
          en: "Put the bread steps in order.",
        },
        items: [
          {
            id: "knead",
            label: {
              fr: "Pétrir la pâte",
              nl: "Het deeg kneden",
              en: "Knead the dough",
            },
            detail: {
              fr: "Farine, eau, sel, levure",
              nl: "Bloem, water, zout, gist",
              en: "Flour, water, salt, yeast",
            },
          },
          {
            id: "rise",
            label: {
              fr: "Laisser lever",
              nl: "Laten rijzen",
              en: "Let it rise",
            },
            detail: {
              fr: "La pâte double de volume",
              nl: "Het deeg verdubbelt",
              en: "The dough doubles in size",
            },
          },
          {
            id: "shape",
            label: {
              fr: "Façonner les pains",
              nl: "De broden vormen",
              en: "Shape the loaves",
            },
            detail: {
              fr: "Baguettes, boules",
              nl: "Stokbroden, bollen",
              en: "Baguettes, rounds",
            },
          },
          {
            id: "bake",
            label: {
              fr: "Enfourner",
              nl: "In de oven",
              en: "Bake",
            },
            detail: {
              fr: "À 240 °C",
              nl: "Op 240 °C",
              en: "At 240 °C",
            },
          },
        ],
        answer: ["knead", "rise", "shape", "bake"],
        success: {
          fr: "Parfait. Pétrir, lever, façonner, cuire : l’ordre que les boulangers répètent chaque nuit.",
          nl: "Perfect. Kneden, rijzen, vormen, bakken: de volgorde die bakkers elke nacht herhalen.",
          en: "Perfect. Knead, rise, shape, bake: the order bakers repeat every night.",
        },
        fail: {
          fr: "Presque. On pétrit, on laisse lever, on façonne, et seulement ensuite on enfourne.",
          nl: "Bijna. Je kneedt, laat rijzen, vormt, en pas dan gaat het in de oven.",
          en: "Almost. You knead, let it rise, shape, and only then bake.",
        },
      },
      {
        kind: "choice",
        part: "rhythm",
        time: "05:30",
        timer: 15,
        title: {
          fr: "Ça sent le brûlé",
          nl: "Het ruikt aangebrand",
          en: "Something’s burning",
        },
        text: {
          fr: "Tu étais sur les croissants et le minuteur du four a sonné il y a 3 minutes. Tu :",
          nl: "Je was met de croissants bezig en de ovenwekker ging 3 minuten geleden af. Jij:",
          en: "You were on the croissants and the oven timer went off 3 minutes ago. You:",
        },
        choices: [
          {
            text: {
              fr: "Sors tout de suite les pains et vérifies lesquels sont vendables",
              nl: "Haalt meteen de broden eruit en kijkt welke nog verkoopbaar zijn",
              en: "Take the bread out right away and check which can still be sold",
            },
            good: true,
            feedback: {
              fr: "Bon réflexe. Certains sont juste bien dorés, on sauve ce qu’on peut.",
              nl: "Goede reflex. Sommige zijn gewoon goed gebakken, je redt wat je kan.",
              en: "Good reflex. Some are just well browned, you save what you can.",
            },
          },
          {
            text: {
              fr: "Finis d’abord les croissants",
              nl: "Werkt eerst de croissants af",
              en: "Finish the croissants first",
            },
            good: false,
            feedback: {
              fr: "Trois minutes de plus et toute la fournée est perdue.",
              nl: "Drie minuten later en de hele baksel is verloren.",
              en: "Three more minutes and the whole batch is lost.",
            },
          },
          {
            text: {
              fr: "Jettes toute la fournée",
              nl: "Gooit de hele baksel weg",
              en: "Throw away the whole batch",
            },
            good: false,
            feedback: {
              fr: "Trop vite : regarde d’abord, beaucoup de pains sont encore bons.",
              nl: "Te snel: kijk eerst, veel broden zijn nog goed.",
              en: "Too fast: look first, lots of loaves are still fine.",
            },
          },
        ],
      },
      {
        kind: "choice",
        part: "precision",
        time: "06:30",
        timer: 25,
        title: {
          fr: "La recette",
          nl: "Het recept",
          en: "The recipe",
        },
        text: {
          fr: "Pour les croissants, la recette dit 1 kg de beurre. Il ne t’en reste que 800 g. Tu :",
          nl: "Voor de croissants zegt het recept 1 kg boter. Je hebt nog maar 800 g. Jij:",
          en: "For the croissants the recipe says 1 kg of butter. You only have 800 g left. You:",
        },
        choices: [
          {
            text: {
              fr: "Fais 80 % de la recette, avec toutes les quantités réduites",
              nl: "Maakt 80% van het recept, met alle hoeveelheden verminderd",
              en: "Make 80% of the recipe, with every quantity reduced",
            },
            good: true,
            feedback: {
              fr: "Exact. En pâtisserie, les proportions comptent plus que tout.",
              nl: "Juist. In patisserie tellen de verhoudingen meer dan alles.",
              en: "Right. In pastry, proportions matter more than anything.",
            },
          },
          {
            text: {
              fr: "Fais la recette normale avec moins de beurre",
              nl: "Maakt het gewone recept met minder boter",
              en: "Make the normal recipe with less butter",
            },
            good: false,
            feedback: {
              fr: "Les croissants seront secs et moins feuilletés. Les clients le sentiront.",
              nl: "De croissants worden droog en minder bladerig. De klanten merken het.",
              en: "The croissants will be dry and less flaky. Customers will notice.",
            },
          },
          {
            text: {
              fr: "Remplace par de la margarine sans rien dire",
              nl: "Vervangt door margarine zonder iets te zeggen",
              en: "Swap in margarine without telling anyone",
            },
            good: false,
            feedback: {
              fr: "Le goût change et on ne trompe pas ses clients.",
              nl: "De smaak verandert en je bedriegt je klanten niet.",
              en: "The taste changes, and you don’t fool your customers.",
            },
          },
        ],
      },
    ],
    reality: {
      fr: "Dans la vraie vie : lever très tôt, travail le week-end, debout toute la journée, mais un métier concret où tu vois le sourire des clients. Il manque des boulangers en Belgique.",
      nl: "In het echt: heel vroeg opstaan, weekendwerk, de hele dag rechtstaan, maar een concreet beroep waar je klanten ziet glimlachen. België zoekt bakkers.",
      en: "In real life: very early starts, weekend work, on your feet all day, but a hands-on job where you see customers smile. Belgium needs bakers.",
    },
  },
  {
    id: "comptable",
    professionId: "comptable",
    hat: "ninguno",
    stakes: {
      label: {
        fr: "Les comptes du client",
        nl: "De rekeningen van de klant",
        en: "The client’s accounts",
      },
      takeover: {
        fr: "Trop d’erreurs dans le dossier : ton responsable le reprend avant de l’envoyer. Rien n’est parti chez l’administration, donc rien n’est perdu. Tu revois les points avec lui demain.",
        nl: "Te veel fouten in het dossier: je verantwoordelijke neemt het over voor het verstuurd wordt. Er is niets naar de administratie vertrokken, dus niets verloren. Morgen overloop je het samen.",
        en: "Too many mistakes in the file: your manager takes it over before it’s sent. Nothing went to the tax office, so nothing’s lost. You’ll go over it together tomorrow.",
      },
    },
    parts: [
      {
        id: "detail",
        label: {
          fr: "Le souci du détail",
          nl: "Oog voor detail",
          en: "Attention to detail",
        },
      },
      {
        id: "advice",
        label: {
          fr: "Conseiller les clients",
          nl: "Klanten adviseren",
          en: "Advising clients",
        },
      },
    ],
    steps: [
      {
        kind: "intro",
        time: "09:00",
        title: {
          fr: "Bureau à Bruxelles",
          nl: "Kantoor in Brussel",
          en: "Office in Brussels",
        },
        text: {
          fr: "Tu es comptable dans un cabinet. Aujourd’hui : les comptes d’un petit restaurant, à rendre avant vendredi.",
          nl: "Je bent boekhouder in een kantoor. Vandaag: de rekeningen van een klein restaurant, in te dienen voor vrijdag.",
          en: "You’re an accountant at a firm. Today: a small restaurant’s accounts, due before Friday.",
        },
      },
      {
        kind: "choice",
        part: "detail",
        time: "09:30",
        timer: 25,
        title: {
          fr: "Le ticket mystère",
          nl: "Het mysterieuze bonnetje",
          en: "The mystery receipt",
        },
        text: {
          fr: "Une dépense de 900 € n’a aucun justificatif. Tu fais quoi ?",
          nl: "Een uitgave van 900 € heeft geen bewijsstuk. Wat doe je?",
          en: "A €900 expense has no receipt. What do you do?",
        },
        choices: [
          {
            text: {
              fr: "Je demande la facture au client",
              nl: "Ik vraag de factuur aan de klant",
              en: "I ask the client for the invoice",
            },
            good: true,
            feedback: {
              fr: "Oui. Sans justificatif, pas d’encodage. Une question simple évite un gros problème.",
              nl: "Ja. Geen bewijsstuk, geen boeking. Een simpele vraag vermijdt een groot probleem.",
              en: "Yes. No receipt, no entry. A simple question avoids a big problem.",
            },
          },
          {
            text: {
              fr: "Je l’encode quand même, c’est sûrement bon",
              nl: "Ik boek het toch, het klopt vast",
              en: "I enter it anyway, it’s probably fine",
            },
            good: false,
            feedback: {
              fr: "En cas de contrôle, le restaurant risque une amende. On vérifie toujours.",
              nl: "Bij een controle riskeert het restaurant een boete. Je controleert altijd.",
              en: "If audited, the restaurant risks a fine. You always check.",
            },
          },
          {
            text: {
              fr: "Je la supprime",
              nl: "Ik verwijder ze",
              en: "I delete it",
            },
            good: false,
            feedback: {
              fr: "La dépense a peut-être vraiment eu lieu. On cherche, on n’efface pas.",
              nl: "De uitgave was misschien echt. Je zoekt, je wist niet.",
              en: "The expense may be real. You look into it, you don’t erase it.",
            },
          },
        ],
      },
      {
        kind: "order",
        part: "detail",
        time: "11:00",
        timer: 30,
        title: {
          fr: "Le mois de mars",
          nl: "De maand maart",
          en: "The month of March",
        },
        text: {
          fr: "Mets ces tâches dans l’ordre.",
          nl: "Zet deze taken in volgorde.",
          en: "Put these tasks in order.",
        },
        items: [
          {
            id: "collect",
            label: {
              fr: "Rassembler les factures",
              nl: "De facturen verzamelen",
              en: "Gather the invoices",
            },
            detail: {
              fr: "Achats et ventes",
              nl: "Aankopen en verkopen",
              en: "Purchases and sales",
            },
          },
          {
            id: "encode",
            label: {
              fr: "Les encoder",
              nl: "Ze boeken",
              en: "Enter them",
            },
            detail: {
              fr: "Dans le logiciel",
              nl: "In de software",
              en: "In the software",
            },
          },
          {
            id: "check",
            label: {
              fr: "Comparer avec la banque",
              nl: "Vergelijken met de bank",
              en: "Compare with the bank",
            },
            detail: {
              fr: "Chaque euro doit correspondre",
              nl: "Elke euro moet kloppen",
              en: "Every euro must match",
            },
          },
          {
            id: "send",
            label: {
              fr: "Envoyer la déclaration TVA",
              nl: "De btw-aangifte versturen",
              en: "Send the VAT return",
            },
            detail: {
              fr: "Avant la date limite",
              nl: "Voor de deadline",
              en: "Before the deadline",
            },
          },
        ],
        answer: ["collect", "encode", "check", "send"],
        success: {
          fr: "Nickel. Rassembler, encoder, vérifier, envoyer : la routine qui évite les mauvaises surprises.",
          nl: "Perfect. Verzamelen, boeken, controleren, versturen: de routine die verrassingen vermijdt.",
          en: "Spot on. Gather, enter, check, send: the routine that avoids nasty surprises.",
        },
        fail: {
          fr: "Presque. On rassemble, on encode, on vérifie avec la banque, et seulement ensuite on envoie.",
          nl: "Bijna. Verzamelen, boeken, controleren met de bank, en pas dan versturen.",
          en: "Almost. Gather, enter, check against the bank, and only then send.",
        },
      },
      {
        kind: "choice",
        part: "advice",
        time: "15:00",
        timer: 25,
        title: {
          fr: "La question du patron",
          nl: "De vraag van de baas",
          en: "The owner’s question",
        },
        text: {
          fr: "Le patron du restaurant te demande : « Je peux m’acheter une voiture neuve cette année ? » Tu :",
          nl: "De baas van het restaurant vraagt: “Kan ik dit jaar een nieuwe auto kopen?” Jij:",
          en: "The restaurant owner asks: “Can I buy a new car this year?” You:",
        },
        choices: [
          {
            text: {
              fr: "Lui montres ce que les comptes permettent, avec les chiffres",
              nl: "Toont hem met cijfers wat de rekeningen toelaten",
              en: "Show him what the accounts allow, with the figures",
            },
            good: true,
            feedback: {
              fr: "Oui. Le comptable n’est pas qu’un calculateur, c’est un conseiller.",
              nl: "Ja. Een boekhouder is niet alleen een rekenaar, maar een adviseur.",
              en: "Yes. An accountant isn’t just a calculator, they’re an adviser.",
            },
          },
          {
            text: {
              fr: "Dis « oui » pour lui faire plaisir",
              nl: "Zegt “ja” om hem te plezieren",
              en: "Say “yes” to make him happy",
            },
            good: false,
            feedback: {
              fr: "S’il n’a pas les moyens, il sera en difficulté dans six mois.",
              nl: "Als hij het niet kan betalen, zit hij binnen zes maanden in de problemen.",
              en: "If he can’t afford it, he’ll be in trouble in six months.",
            },
          },
          {
            text: {
              fr: "Dis que ce n’est pas ton travail",
              nl: "Zegt dat het niet jouw job is",
              en: "Say it’s not your job",
            },
            good: false,
            feedback: {
              fr: "Si, justement : il compte sur toi pour décider.",
              nl: "Toch wel: hij rekent op jou om te beslissen.",
              en: "It actually is: he counts on you to decide.",
            },
          },
        ],
      },
    ],
    reality: {
      fr: "Dans la vraie vie : un bureau, des horaires réguliers sauf en période de déclarations, beaucoup de contact avec les clients. Les cabinets cherchent des comptables partout en Belgique.",
      nl: "In het echt: een kantoor, regelmatige uren behalve in aangifteperiodes, veel contact met klanten. Kantoren zoeken overal in België boekhouders.",
      en: "In real life: an office, regular hours except at tax time, lots of client contact. Firms are looking for accountants all over Belgium.",
    },
  },
  {
    id: "controleur-aerien",
    professionId: "controleur-aerien",
    hat: "ninguno",
    stakes: {
      label: {
        fr: "Sécurité du ciel",
        nl: "Veiligheid in de lucht",
        en: "Sky safety",
      },
      takeover: {
        fr: "Trop de tension dans ton secteur : ton chef de salle prend le relais et espace les avions. Tout le monde atterrit sans problème. Dans ce métier, on travaille toujours en équipe.",
        nl: "Te veel spanning in je sector: je zaalchef neemt het over en zet meer ruimte tussen de vliegtuigen. Iedereen landt zonder problemen. In dit beroep werk je altijd in team.",
        en: "Too much pressure in your sector: your supervisor takes over and spaces the planes out. Everyone lands safely. In this job you always work as a team.",
      },
    },
    parts: [
      {
        id: "focus",
        label: {
          fr: "Rester concentré·e",
          nl: "Geconcentreerd blijven",
          en: "Staying focused",
        },
      },
      {
        id: "decide",
        label: {
          fr: "Décider vite",
          nl: "Snel beslissen",
          en: "Deciding fast",
        },
      },
    ],
    steps: [
      {
        kind: "intro",
        time: "16:00",
        title: {
          fr: "La tour de Zaventem",
          nl: "De toren van Zaventem",
          en: "The Zaventem tower",
        },
        text: {
          fr: "Tu es contrôleur·se aérien·ne. C’est l’heure de pointe : les avions arrivent toutes les deux minutes.",
          nl: "Je bent luchtverkeersleider. Het is spitsuur: elke twee minuten komt er een vliegtuig aan.",
          en: "You’re an air traffic controller. It’s rush hour: a plane arrives every two minutes.",
        },
      },
      {
        kind: "order",
        part: "decide",
        time: "16:05",
        timer: 20,
        title: {
          fr: "L’ordre d’atterrissage",
          nl: "De landingsvolgorde",
          en: "The landing order",
        },
        text: {
          fr: "Trois avions approchent. Qui atterrit en premier ?",
          nl: "Drie vliegtuigen naderen. Wie landt eerst?",
          en: "Three planes are approaching. Who lands first?",
        },
        items: [
          {
            id: "fuel",
            label: {
              fr: "Vol 214",
              nl: "Vlucht 214",
              en: "Flight 214",
            },
            detail: {
              fr: "Signale qu’il manque de carburant",
              nl: "Meldt dat de brandstof bijna op is",
              en: "Reports low fuel",
            },
          },
          {
            id: "close",
            label: {
              fr: "Vol 88",
              nl: "Vlucht 88",
              en: "Flight 88",
            },
            detail: {
              fr: "Le plus proche de la piste",
              nl: "Het dichtst bij de baan",
              en: "Closest to the runway",
            },
          },
          {
            id: "far",
            label: {
              fr: "Vol 501",
              nl: "Vlucht 501",
              en: "Flight 501",
            },
            detail: {
              fr: "Encore à 40 km",
              nl: "Nog op 40 km",
              en: "Still 40 km out",
            },
          },
        ],
        answer: ["fuel", "close", "far"],
        success: {
          fr: "Exact. Un avion qui manque de carburant passe en priorité, puis on suit l’ordre d’arrivée.",
          nl: "Juist. Een vliegtuig met te weinig brandstof krijgt voorrang, daarna volg je de aankomstvolgorde.",
          en: "Right. A plane low on fuel gets priority, then you follow arrival order.",
        },
        fail: {
          fr: "Le vol qui manque de carburant passe toujours en premier. Ensuite le plus proche, puis le plus loin.",
          nl: "De vlucht met te weinig brandstof gaat altijd eerst. Dan de dichtste, dan de verste.",
          en: "The low-fuel flight always goes first. Then the closest, then the farthest.",
        },
      },
      {
        kind: "choice",
        part: "focus",
        time: "16:40",
        timer: 12,
        title: {
          fr: "Deux avions trop proches",
          nl: "Twee vliegtuigen te dicht",
          en: "Two planes too close",
        },
        text: {
          fr: "Ton écran devient orange : deux avions vont trop se rapprocher. Tu :",
          nl: "Je scherm wordt oranje: twee vliegtuigen komen te dicht bij elkaar. Jij:",
          en: "Your screen turns orange: two planes are about to get too close. You:",
        },
        choices: [
          {
            text: {
              fr: "Demandes à l’un des deux de monter de 1 000 pieds",
              nl: "Vraagt een van de twee om 1.000 voet te stijgen",
              en: "Ask one of them to climb 1,000 feet",
            },
            good: true,
            feedback: {
              fr: "Parfait : une consigne claire, tout de suite. C’est exactement le réflexe attendu.",
              nl: "Perfect: een duidelijke instructie, meteen. Dat is precies de verwachte reflex.",
              en: "Perfect: a clear instruction, right away. Exactly the reflex expected.",
            },
          },
          {
            text: {
              fr: "Attends de voir si ça s’arrange",
              nl: "Wacht om te zien of het goed komt",
              en: "Wait and see if it sorts itself out",
            },
            good: false,
            feedback: {
              fr: "Dans le ciel, attendre n’est jamais une option.",
              nl: "In de lucht is wachten nooit een optie.",
              en: "In the sky, waiting is never an option.",
            },
          },
          {
            text: {
              fr: "Demandes conseil à ton collègue avant d’agir",
              nl: "Vraagt eerst raad aan je collega",
              en: "Ask your colleague before acting",
            },
            good: false,
            feedback: {
              fr: "Le travail d’équipe compte, mais là, il faut agir en quelques secondes.",
              nl: "Teamwerk telt, maar nu moet je binnen enkele seconden handelen.",
              en: "Teamwork matters, but here you need to act within seconds.",
            },
          },
        ],
      },
      {
        kind: "choice",
        part: "focus",
        time: "17:30",
        timer: 25,
        title: {
          fr: "La pause",
          nl: "De pauze",
          en: "The break",
        },
        text: {
          fr: "Tu travailles depuis 1 h 45 sans pause et tu te sens fatigué·e. Tu :",
          nl: "Je werkt al 1 u 45 zonder pauze en je voelt je moe. Jij:",
          en: "You’ve worked 1h45 without a break and you feel tired. You:",
        },
        choices: [
          {
            text: {
              fr: "Le signales et prends ta pause, un collègue te remplace",
              nl: "Meldt het en neemt je pauze, een collega vervangt je",
              en: "Say so and take your break, a colleague takes over",
            },
            good: true,
            feedback: {
              fr: "Oui. Les pauses sont obligatoires dans ce métier : la fatigue est le vrai danger.",
              nl: "Ja. Pauzes zijn verplicht in dit beroep: vermoeidheid is het echte gevaar.",
              en: "Yes. Breaks are mandatory in this job: tiredness is the real danger.",
            },
          },
          {
            text: {
              fr: "Continues, tu tiens le coup",
              nl: "Gaat door, je houdt het wel vol",
              en: "Keep going, you can handle it",
            },
            good: false,
            feedback: {
              fr: "C’est comme ça que les erreurs arrivent. Les pros savent quand s’arrêter.",
              nl: "Zo gebeuren fouten. Pro’s weten wanneer ze moeten stoppen.",
              en: "That’s how mistakes happen. Pros know when to stop.",
            },
          },
          {
            text: {
              fr: "Bois un troisième café",
              nl: "Drinkt een derde koffie",
              en: "Have a third coffee",
            },
            good: false,
            feedback: {
              fr: "Le café ne remplace pas une pause.",
              nl: "Koffie vervangt geen pauze.",
              en: "Coffee doesn’t replace a break.",
            },
          },
        ],
      },
    ],
    reality: {
      fr: "Dans la vraie vie : sélection exigeante, travail en équipes de jour et de nuit, beaucoup de responsabilités et un bon salaire. En Belgique, c’est skeyes qui forme et recrute.",
      nl: "In het echt: een strenge selectie, werken in ploegen overdag en ’s nachts, veel verantwoordelijkheid en een goed loon. In België leidt skeyes op en rekruteert.",
      en: "In real life: tough selection, day and night shifts, lots of responsibility and good pay. In Belgium, skeyes trains and recruits.",
    },
  },
  {
    id: "menuisier",
    professionId: "menuisier",
    hat: "ninguno",
    stakes: {
      label: {
        fr: "Le chantier",
        nl: "De werf",
        en: "The job",
      },
      takeover: {
        fr: "Trop de bois gâché : ton patron reprend la découpe et te montre sa technique. La cliente aura sa bibliothèque, avec un jour de retard. On apprend le métier comme ça, à côté des anciens.",
        nl: "Te veel hout verspild: je baas neemt het zagen over en toont je zijn techniek. De klant krijgt haar boekenkast, met een dag vertraging. Zo leer je het vak, naast de ouderen.",
        en: "Too much wood wasted: your boss takes over the cutting and shows you his technique. The client gets her bookcase, a day late. That’s how you learn the trade, alongside the old hands.",
      },
    },
    parts: [
      {
        id: "precision",
        label: {
          fr: "Mesurer juste",
          nl: "Juist meten",
          en: "Measuring right",
        },
      },
      {
        id: "safety",
        label: {
          fr: "Travailler en sécurité",
          nl: "Veilig werken",
          en: "Working safely",
        },
      },
    ],
    steps: [
      {
        kind: "intro",
        time: "08:00",
        title: {
          fr: "L’atelier",
          nl: "Het atelier",
          en: "The workshop",
        },
        text: {
          fr: "Tu es menuisier·ère. Une cliente veut une bibliothèque sur mesure pour son salon. Tout commence par les mesures.",
          nl: "Je bent schrijnwerker. Een klant wil een boekenkast op maat voor haar woonkamer. Alles begint met de maten.",
          en: "You’re a carpenter. A client wants a made-to-measure bookcase for her living room. It all starts with measurements.",
        },
      },
      {
        kind: "choice",
        part: "precision",
        time: "08:30",
        timer: 25,
        title: {
          fr: "Les mesures",
          nl: "De maten",
          en: "The measurements",
        },
        text: {
          fr: "Le mur fait 2,40 m de large. Tu coupes les planches à :",
          nl: "De muur is 2,40 m breed. Je zaagt de planken op:",
          en: "The wall is 2.40 m wide. You cut the shelves at:",
        },
        choices: [
          {
            text: {
              fr: "Un peu moins, pour pouvoir les poser",
              nl: "Iets minder, zodat je ze kan plaatsen",
              en: "A bit less, so they fit in",
            },
            good: true,
            feedback: {
              fr: "Exact. Les murs ne sont jamais parfaitement droits : on garde un peu de jeu.",
              nl: "Juist. Muren zijn nooit perfect recht: je houdt wat speling.",
              en: "Right. Walls are never perfectly straight: you leave a little play.",
            },
          },
          {
            text: {
              fr: "Exactement 2,40 m",
              nl: "Precies 2,40 m",
              en: "Exactly 2.40 m",
            },
            good: false,
            feedback: {
              fr: "Sur le papier oui. En vrai, la planche ne rentrera pas.",
              nl: "Op papier wel. In het echt past de plank niet.",
              en: "On paper, yes. In real life, the shelf won’t fit.",
            },
          },
          {
            text: {
              fr: "Un peu plus, on recoupera",
              nl: "Iets meer, we zagen wel bij",
              en: "A bit more, we’ll trim it",
            },
            good: false,
            feedback: {
              fr: "Possible, mais tu perds du temps et tu risques d’abîmer le bois.",
              nl: "Kan, maar je verliest tijd en riskeert het hout te beschadigen.",
              en: "Possible, but you lose time and risk damaging the wood.",
            },
          },
        ],
      },
      {
        kind: "order",
        part: "safety",
        time: "10:00",
        timer: 25,
        title: {
          fr: "La scie",
          nl: "De zaag",
          en: "The saw",
        },
        text: {
          fr: "Avant de lancer la scie circulaire, mets les étapes dans l’ordre.",
          nl: "Voor je de cirkelzaag start, zet de stappen in volgorde.",
          en: "Before starting the circular saw, put the steps in order.",
        },
        items: [
          {
            id: "glasses",
            label: {
              fr: "Mettre lunettes et casque antibruit",
              nl: "Bril en gehoorbescherming opzetten",
              en: "Put on goggles and ear protection",
            },
            detail: {
              fr: "Toujours",
              nl: "Altijd",
              en: "Always",
            },
          },
          {
            id: "clamp",
            label: {
              fr: "Fixer la planche",
              nl: "De plank vastzetten",
              en: "Clamp the board",
            },
            detail: {
              fr: "Pour qu’elle ne bouge pas",
              nl: "Zodat ze niet beweegt",
              en: "So it doesn’t move",
            },
          },
          {
            id: "cut",
            label: {
              fr: "Couper",
              nl: "Zagen",
              en: "Cut",
            },
            detail: {
              fr: "Sans forcer",
              nl: "Zonder te forceren",
              en: "Without forcing",
            },
          },
        ],
        answer: ["glasses", "clamp", "cut"],
        success: {
          fr: "Bien. Se protéger, fixer, couper : les menuisiers expérimentés le font même pour une seule découpe.",
          nl: "Goed. Beschermen, vastzetten, zagen: ervaren schrijnwerkers doen het zelfs voor één snede.",
          en: "Good. Protect, clamp, cut: experienced carpenters do it even for a single cut.",
        },
        fail: {
          fr: "D’abord se protéger, ensuite fixer la planche, et seulement alors couper.",
          nl: "Eerst jezelf beschermen, dan de plank vastzetten, en pas dan zagen.",
          en: "First protect yourself, then clamp the board, and only then cut.",
        },
      },
      {
        kind: "choice",
        part: "precision",
        time: "15:00",
        timer: 20,
        title: {
          fr: "Le défaut",
          nl: "Het defect",
          en: "The flaw",
        },
        text: {
          fr: "En montant la bibliothèque, tu vois un nœud dans le bois sur une planche bien visible. Tu :",
          nl: "Bij het monteren zie je een knoest in het hout op een goed zichtbare plank. Jij:",
          en: "While assembling, you spot a knot in the wood on a very visible shelf. You:",
        },
        choices: [
          {
            text: {
              fr: "La places en bas ou derrière, là où on ne la verra pas",
              nl: "Plaatst ze onderaan of achteraan, waar je ze niet ziet",
              en: "Put it at the bottom or back, where it won’t show",
            },
            good: true,
            feedback: {
              fr: "Malin. Un bon menuisier utilise chaque planche au bon endroit.",
              nl: "Slim. Een goede schrijnwerker gebruikt elke plank op de juiste plek.",
              en: "Smart. A good carpenter uses every board in the right place.",
            },
          },
          {
            text: {
              fr: "La laisses, personne ne remarquera",
              nl: "Laat ze, niemand zal het merken",
              en: "Leave it, nobody will notice",
            },
            good: false,
            feedback: {
              fr: "La cliente le verra tous les jours. C’est ton travail qui est en vitrine.",
              nl: "De klant ziet het elke dag. Het is jouw werk dat in de etalage staat.",
              en: "The client will see it every day. It’s your work on display.",
            },
          },
          {
            text: {
              fr: "Jettes la planche",
              nl: "Gooit de plank weg",
              en: "Throw the board away",
            },
            good: false,
            feedback: {
              fr: "Du bois gâché pour rien : elle peut servir ailleurs.",
              nl: "Hout voor niets verspild: ze kan elders dienen.",
              en: "Wood wasted for nothing: it can be used elsewhere.",
            },
          },
        ],
      },
    ],
    reality: {
      fr: "Dans la vraie vie : atelier et chantiers, poussière et bruit, mais la fierté de voir ce que tu as construit. La menuiserie fait partie des métiers qui recrutent en Belgique.",
      nl: "In het echt: atelier en werven, stof en lawaai, maar de trots om te zien wat je bouwde. Schrijnwerk is een van de beroepen waar in België gezocht wordt.",
      en: "In real life: workshop and job sites, dust and noise, but the pride of seeing what you built. Carpentry is one of the jobs in demand in Belgium.",
    },
  },
];
