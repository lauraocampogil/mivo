import { error } from '@sveltejs/kit';
import { getProfession } from '#lib/data/professions.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const profession = getProfession(params.id);
	if (!profession) error(404);
	return { profession };
};
