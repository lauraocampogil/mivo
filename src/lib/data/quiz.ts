// Le mini-test : 4 questions, chaque réponse = un trait.
import { m } from '#lib/paraglide/messages.js';
import type { Trait } from './professions.ts';

export interface Question {
	title: () => string;
	answers: { trait: Trait; label: () => string }[];
}

export const QUIZ_LENGTH = 4;

export const questions: Question[] = [
	{
		title: m.hero_q,
		answers: [
			{ trait: 'people', label: m.ans_people },
			{ trait: 'create', label: m.ans_create },
			{ trait: 'hands', label: m.ans_hands },
			{ trait: 'ideas', label: m.ans_ideas }
		]
	},
	{
		title: m.quiz_q2,
		answers: [
			{ trait: 'hands', label: m.quiz_q2_hands },
			{ trait: 'people', label: m.quiz_q2_people },
			{ trait: 'create', label: m.quiz_q2_create },
			{ trait: 'ideas', label: m.quiz_q2_ideas }
		]
	},
	{
		title: m.quiz_q3,
		answers: [
			{ trait: 'people', label: m.quiz_q3_people },
			{ trait: 'hands', label: m.quiz_q3_hands },
			{ trait: 'create', label: m.quiz_q3_create },
			{ trait: 'ideas', label: m.quiz_q3_ideas }
		]
	},
	{
		title: m.quiz_q4,
		answers: [
			{ trait: 'people', label: m.quiz_q4_people },
			{ trait: 'hands', label: m.quiz_q4_hands },
			{ trait: 'create', label: m.quiz_q4_create },
			{ trait: 'ideas', label: m.quiz_q4_ideas }
		]
	}
];
