import { error } from '@sveltejs/kit';
import { getSimulation } from '#lib/data/simulations.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const sim = getSimulation(params.id);
	if (!sim) error(404, 'Simulation not found');
	return { sim };
};
