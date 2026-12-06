import { error } from '@sveltejs/kit';
import { workGames } from '#lib/games/work/jobs/index.ts';

export const entries = () => Object.keys(workGames).map((job) => ({ job }));

export function load({ params }) {
	if (!workGames[params.job]) error(404);
	return { job: params.job };
}
