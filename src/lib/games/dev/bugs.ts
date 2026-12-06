// Les bugs du jeu développeur·euse : du vrai code, de vraies erreurs de débutant·e (et de pro fatigué·e).
// Chaque bug : un ticket d'utilisateur, un fichier, la ligne fautive, trois corrections possibles et des tests.
import type { Locale } from '#lib/data/professions.ts';
import { pick } from '../work/types.ts';

export type Preview = 'cart' | 'empty' | 'login' | 'playlist' | 'date' | 'dark';

export interface Fix {
	code: string;
	ok: boolean;
	why: string;
	/** which test fails with this fix (index), when it's wrong */
	fails?: number;
}

export interface Bug {
	id: string;
	user: string;
	ticket: string;
	file: string;
	code: string[];
	line: number;
	/** a hint when you click the wrong line */
	look: string;
	fixes: Fix[];
	tests: string[];
	preview: Preview;
	/** what the app shows: before the fix (bug) and after */
	bad: string;
	good: string;
	/** label of the button you press in the preview to reproduce it */
	try: string;
	learn: string;
}

export function bugs(locale: Locale): Bug[] {
	const L = pick(locale);
	return [
		{
			id: 'cart',
			user: 'Yasmine',
			ticket: L('Mon panier affiche 34 € alors que j’ai 2 t-shirts à 20 € et 2 casquettes à 10 €. Ça devrait faire 60 € !', 'Mijn mandje toont 34 € terwijl ik 2 T-shirts van 20 € en 2 petten van 10 € heb. Dat moet 60 € zijn!', 'My cart says €34 but I have 2 T-shirts at €20 and 2 caps at €10. It should be €60!'),
			file: 'cart.js',
			code: ['function cartTotal(items) {', '  let total = 0;', '  for (const item of items) {', '    total = total + item.price + item.qty;', '  }', '  return total;', '}'],
			line: 3,
			look: L('Cherche la ligne qui calcule le total.', 'Zoek de lijn die het totaal berekent.', 'Find the line that computes the total.'),
			fixes: [
				{ code: 'total = total + item.price * item.qty;', ok: true, why: L('Oui : prix × quantité, ajouté au total.', 'Ja: prijs × aantal, opgeteld bij het totaal.', 'Yes: price × quantity, added to the total.') },
				{ code: 'total = item.price * item.qty;', ok: false, fails: 1, why: L('Ça écrase le total à chaque article : il ne reste que le dernier.', 'Dit overschrijft het totaal bij elk artikel: alleen het laatste blijft.', 'This overwrites the total for every item: only the last one stays.') },
				{ code: 'total = total + item.price;', ok: false, fails: 0, why: L('Tu oublies la quantité : 2 t-shirts comptent pour 1.', 'Je vergeet het aantal: 2 T-shirts tellen als 1.', 'You forget the quantity: 2 T-shirts count as 1.') }
			],
			tests: [L('2 t-shirts à 20 € = 40 €', '2 T-shirts van 20 € = 40 €', '2 T-shirts at €20 = €40'), L('Panier complet = 60 €', 'Volledig mandje = 60 €', 'Full cart = €60')],
			preview: 'cart',
			bad: '34 €',
			good: '60 €',
			try: L('Voir le panier', 'Mandje bekijken', 'View cart'),
			learn: L('Une erreur de signe (+ au lieu de ×) suffit à casser une boutique entière.', 'Eén verkeerd teken (+ in plaats van ×) volstaat om een hele webshop te breken.', 'One wrong sign (+ instead of ×) is enough to break a whole shop.')
		},
		{
			id: 'empty',
			user: 'Lucas',
			ticket: L('Quand j’ouvre mon panier, il se vide tout seul. Je dois tout remettre à chaque fois !', 'Als ik mijn mandje open, wordt het vanzelf leeg. Ik moet alles telkens opnieuw toevoegen!', 'When I open my cart, it empties itself. I have to add everything again every time!'),
			file: 'checkout.js',
			code: ['const cart = getCart();', 'const isEmpty = cart.length = 0;', 'payButton.disabled = isEmpty;', 'showCart(cart);'],
			line: 1,
			look: L('Regarde comment on vérifie si le panier est vide.', 'Kijk hoe er gecontroleerd wordt of het mandje leeg is.', 'Look at how it checks whether the cart is empty.'),
			fixes: [
				{ code: 'const isEmpty = cart.length === 0;', ok: true, why: L('Oui ! « = » donne une valeur (et vide le panier), « === » compare.', 'Ja! « = » kent een waarde toe (en maakt het mandje leeg), « === » vergelijkt.', 'Yes! “=” assigns a value (and empties the cart), “===” compares.') },
				{ code: 'const isEmpty = cart.length == 1;', ok: false, fails: 0, why: L('Là, un panier avec 1 article serait considéré comme vide.', 'Dan zou een mandje met 1 artikel als leeg gelden.', 'Then a cart with 1 item would count as empty.') },
				{ code: '// (supprimer la ligne)', ok: false, fails: 1, why: L('Plus de vérification : on peut payer un panier vide.', 'Geen controle meer: je kan een leeg mandje betalen.', 'No check anymore: you can pay for an empty cart.') }
			],
			tests: [L('Ouvrir le panier garde les articles', 'Mandje openen houdt de artikelen', 'Opening the cart keeps the items'), L('Panier vide = bouton Payer désactivé', 'Leeg mandje = knop Betalen uit', 'Empty cart = Pay button disabled')],
			preview: 'empty',
			bad: '0',
			good: '3',
			try: L('Ouvrir le panier', 'Mandje openen', 'Open the cart'),
			learn: L('= et === se ressemblent, mais ne font pas du tout la même chose. Un classique.', '= en === lijken op elkaar, maar doen iets totaal anders. Een klassieker.', '= and === look alike but do completely different things. A classic.')
		},
		{
			id: 'login',
			user: 'Nora',
			ticket: L('Je mets le bon mot de passe et ça dit toujours « Mot de passe incorrect ». Je l’ai changé 3 fois !', 'Ik geef het juiste wachtwoord in en er staat altijd « Wachtwoord onjuist ». Ik heb het 3 keer veranderd!', 'I enter the right password and it always says “Wrong password”. I changed it 3 times!'),
			file: 'login.js',
			code: ['function login(email, password) {', '  const user = findUser(email);', "  if (!user) return 'Compte introuvable';", "  if (password === user.pasword) return 'Bienvenue !';", "  return 'Mot de passe incorrect';", '}'],
			line: 3,
			look: L('Regarde la ligne qui compare le mot de passe. Lis-la lettre par lettre.', 'Kijk naar de lijn die het wachtwoord vergelijkt. Lees letter per letter.', 'Look at the line comparing the password. Read it letter by letter.'),
			fixes: [
				{ code: "if (password === user.password) return 'Bienvenue !';", ok: true, why: L('Bien vu : « pasword » avec un seul s. Une faute de frappe, et plus personne ne se connecte.', 'Goed gezien: « pasword » met één s. Eén tikfout en niemand kan nog inloggen.', 'Well spotted: “pasword” with one s. One typo and nobody can log in.') },
				{ code: "if (password !== user.pasword) return 'Bienvenue !';", ok: false, fails: 1, why: L('Danger ! Maintenant, n’importe quel mot de passe marche. Faille de sécurité.', 'Gevaar! Nu werkt elk wachtwoord. Een beveiligingslek.', 'Danger! Now any password works. A security hole.') },
				{ code: "return 'Bienvenue !';", ok: false, fails: 1, why: L('Plus de vérification du tout : tout le monde entre dans tous les comptes.', 'Helemaal geen controle meer: iedereen komt in elk account.', 'No check at all: anyone gets into any account.') }
			],
			tests: [L('Bon mot de passe → connecté', 'Juist wachtwoord → ingelogd', 'Right password → logged in'), L('Mauvais mot de passe → refusé', 'Fout wachtwoord → geweigerd', 'Wrong password → refused')],
			preview: 'login',
			bad: L('Mot de passe incorrect', 'Wachtwoord onjuist', 'Wrong password'),
			good: L('Bienvenue Nora !', 'Welkom Nora!', 'Welcome Nora!'),
			try: L('Se connecter', 'Inloggen', 'Log in'),
			learn: L('Corriger un bug, c’est bien. Ne pas en créer un pire (une faille), c’est mieux : c’est pour ça qu’on teste les deux cas.', 'Een bug oplossen is goed. Geen erger probleem maken (een lek) is beter: daarom test je beide gevallen.', 'Fixing a bug is good. Not creating a worse one (a security hole) is better: that’s why you test both cases.')
		},
		{
			id: 'playlist',
			user: 'Adam',
			ticket: L('Ma playlist a 10 sons mais l’app n’en montre que 9. Le dernier a disparu.', 'Mijn playlist heeft 10 nummers maar de app toont er maar 9. De laatste is verdwenen.', 'My playlist has 10 songs but the app only shows 9. The last one disappeared.'),
			file: 'playlist.js',
			code: ['function showPlaylist(songs) {', '  for (let i = 0; i < songs.length - 1; i++) {', '    showSong(songs[i]);', '  }', '}'],
			line: 1,
			look: L('Regarde la boucle : où elle commence, où elle s’arrête.', 'Kijk naar de lus: waar ze begint, waar ze stopt.', 'Look at the loop: where it starts, where it stops.'),
			fixes: [
				{ code: 'for (let i = 0; i < songs.length; i++) {', ok: true, why: L('Oui ! Les indices vont de 0 à 9 pour 10 sons : on s’arrête avant 10.', 'Ja! De indexen gaan van 0 tot 9 voor 10 nummers: je stopt voor 10.', 'Yes! Indexes go from 0 to 9 for 10 songs: you stop before 10.') },
				{ code: 'for (let i = 0; i <= songs.length; i++) {', ok: false, fails: 1, why: L('Un tour de trop : songs[10] n’existe pas, l’app plante.', 'Eén keer te veel: songs[10] bestaat niet, de app crasht.', 'One loop too many: songs[10] doesn’t exist, the app crashes.') },
				{ code: 'for (let i = 1; i < songs.length; i++) {', ok: false, fails: 0, why: L('Maintenant c’est le premier son qui disparaît.', 'Nu verdwijnt het eerste nummer.', 'Now the first song disappears.') }
			],
			tests: [L('10 sons → 10 affichés', '10 nummers → 10 getoond', '10 songs → 10 shown'), L('Pas de son vide à la fin', 'Geen leeg nummer op het einde', 'No empty song at the end')],
			preview: 'playlist',
			bad: '9',
			good: '10',
			try: L('Ouvrir la playlist', 'Playlist openen', 'Open the playlist'),
			learn: L('L’erreur « à un près » (off-by-one) : même les pros la font encore.', 'De « één ernaast »-fout (off-by-one): zelfs pro’s maken ze nog.', 'The off-by-one error: even pros still make it.')
		},
		{
			id: 'date',
			user: 'Inès',
			ticket: L('Mon rendez-vous est le 6 décembre, mais l’appli affiche 6/11. Elle m’a fait venir un mois trop tôt !', 'Mijn afspraak is op 6 december, maar de app toont 6/11. Ze liet me een maand te vroeg komen!', 'My appointment is on 6 December, but the app shows 6/11. It made me come a month early!'),
			file: 'agenda.js',
			code: ["const d = new Date('2026-12-06');", 'const day = d.getDate();', 'const month = d.getMonth();', 'const label = day + \'/\' + month;'],
			line: 2,
			look: L('Le jour est bon, c’est le mois qui est faux.', 'De dag klopt, de maand is fout.', 'The day is right, the month is wrong.'),
			fixes: [
				{ code: 'const month = d.getMonth() + 1;', ok: true, why: L('Oui : en JavaScript, les mois commencent à 0. Janvier = 0, décembre = 11. Piège classique !', 'Ja: in JavaScript beginnen maanden bij 0. Januari = 0, december = 11. Klassieke valkuil!', 'Yes: in JavaScript months start at 0. January = 0, December = 11. Classic trap!') },
				{ code: 'const month = d.getMonth() - 1;', ok: false, fails: 0, why: L('Pire : maintenant ça affiche octobre.', 'Erger: nu staat er oktober.', 'Worse: now it shows October.') },
				{ code: 'const month = d.getDay();', ok: false, fails: 0, why: L('getDay(), c’est le jour de la semaine (0 = dimanche), pas le mois.', 'getDay() is de dag van de week (0 = zondag), niet de maand.', 'getDay() is the day of the week (0 = Sunday), not the month.') }
			],
			tests: [L('6 décembre → « 6/12 »', '6 december → « 6/12 »', '6 December → “6/12”'), L('1er janvier → « 1/1 »', '1 januari → « 1/1 »', '1 January → “1/1”')],
			preview: 'date',
			bad: '6/11',
			good: '6/12',
			try: L('Voir mon rendez-vous', 'Mijn afspraak bekijken', 'See my appointment'),
			learn: L('Les dates sont un des pièges préférés des développeurs. On les teste toujours.', 'Datums zijn een van de favoriete valkuilen van developers. Je test ze altijd.', 'Dates are one of developers’ favourite traps. You always test them.')
		},
		{
			id: 'dark',
			user: 'Malik',
			ticket: L('En mode sombre, le texte des cartes est invisible. Noir sur noir !', 'In donkere modus is de tekst op de kaarten onzichtbaar. Zwart op zwart!', 'In dark mode, the card text is invisible. Black on black!'),
			file: 'card.css',
			code: ['.card {', '  background: var(--bg);', '  color: #111111;', '  border-radius: 16px;', '}'],
			line: 2,
			look: L('Le fond change avec le thème. Et le texte ?', 'De achtergrond verandert met het thema. En de tekst?', 'The background changes with the theme. And the text?'),
			fixes: [
				{ code: 'color: var(--text);', ok: true, why: L('Oui : une variable qui change avec le thème, comme le fond.', 'Ja: een variabele die meeverandert met het thema, zoals de achtergrond.', 'Yes: a variable that changes with the theme, like the background.') },
				{ code: 'color: #111111 !important;', ok: false, fails: 0, why: L('!important force encore plus le noir. Toujours invisible.', '!important dwingt het zwart nog meer af. Nog steeds onzichtbaar.', '!important forces the black even harder. Still invisible.') },
				{ code: 'display: none;', ok: false, fails: 1, why: L('Plus de problème de texte… parce que la carte a disparu.', 'Geen tekstprobleem meer… want de kaart is weg.', 'No more text problem… because the card is gone.') }
			],
			tests: [L('Mode sombre : texte lisible', 'Donkere modus: tekst leesbaar', 'Dark mode: text readable'), L('Mode clair : rien ne change', 'Lichte modus: niets verandert', 'Light mode: nothing changes')],
			preview: 'dark',
			bad: L('texte invisible', 'onzichtbare tekst', 'invisible text'),
			good: '',
			try: L('Passer en mode sombre', 'Donkere modus aan', 'Switch to dark mode'),
			learn: L('Écrire les couleurs une seule fois, dans des variables, évite ce genre de bug.', 'Kleuren één keer schrijven, in variabelen, voorkomt zulke bugs.', 'Writing colours once, as variables, avoids this kind of bug.')
		}
	];
}
