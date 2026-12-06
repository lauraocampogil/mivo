// Petites animations d'apparition, sans librairie.
import type { Action } from 'svelte/action';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** fades + lifts an element in when it scrolls into view. `use:reveal={{ delay: 120 }}` */
export const reveal: Action<HTMLElement, { delay?: number } | undefined> = (node, opts) => {
	if (reduced()) return;
	node.classList.add('reveal');
	node.style.transitionDelay = `${opts?.delay ?? 0}ms`;
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) {
				if (e.isIntersecting) {
					node.classList.add('reveal-in');
					io.disconnect();
				}
			}
		},
		{ threshold: 0.15 }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
};
