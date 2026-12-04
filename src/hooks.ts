import type { Reroute } from '@sveltejs/kit/hooks';
import { deLocalizeUrl } from '#lib/paraglide/runtime.js';

// The static demo (hash router) has no localized paths to strip.
export const reroute: Reroute | undefined = import.meta.env.VITE_DEMO
	? undefined
	: (request) => deLocalizeUrl(request.url).pathname;
