import { redirect } from '@sveltejs/kit';
import { localizeHref } from '#lib/paraglide/runtime.js';

// The old question flow is gone: everything starts by playing in Mivo City.
export const load = () => redirect(307, localizeHref('/jouer/ville'));
