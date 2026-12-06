// Le compte (optionnel) : connexion Google ou lien par email, et synchro de la progression.
import type { Session } from '@supabase/supabase-js';
import { supabase } from '#lib/supabase.ts';
import { progress } from '#lib/state/progress.svelte.ts';

class Account {
	session = $state<Session | null>(null);
	status = $state<'idle' | 'saving' | 'saved' | 'error'>('idle');

	get email() {
		return this.session?.user.email ?? null;
	}

	constructor() {
		if (!supabase) return;
		supabase.auth.getSession().then(({ data }) => this.onSession(data.session));
		supabase.auth.onAuthStateChange((_e, s) => this.onSession(s));
		// push changes while signed in (debounced)
		let timer: ReturnType<typeof setTimeout> | undefined;
		$effect.root(() => {
			$effect(() => {
				const snapshot = JSON.stringify(progress.data);
				if (!this.session) return;
				clearTimeout(timer);
				timer = setTimeout(() => this.push(snapshot), 800);
			});
		});
	}

	private async onSession(s: Session | null) {
		const first = !this.session && s;
		this.session = s;
		if (first) await this.pull();
	}

	/** merge the saved card with this device: the most recent result wins, lists are combined */
	private async pull() {
		if (!supabase || !this.session) return;
		const { data } = await supabase.from('cartes').select('data').eq('user_id', this.session.user.id).maybeSingle();
		const remote = data?.data as typeof progress.data | undefined;
		if (!remote) return;
		const local = progress.data;
		const newer = (remote.result?.at ?? '') > (local.result?.at ?? '');
		progress.data = {
			...local,
			test: newer ? remote.test : local.test,
			result: newer ? remote.result : local.result,
			liked: [...new Set([...(remote.liked ?? []), ...local.liked])],
			skipped: [...new Set([...(remote.skipped ?? []), ...local.skipped])],
			sims: { ...(remote.sims ?? {}), ...local.sims },
			daily: { ...(remote.daily ?? {}), ...local.daily },
			wear: local.wear?.length ? local.wear : (remote.wear ?? [])
		};
	}

	private async push(snapshot: string) {
		if (!supabase || !this.session) return;
		this.status = 'saving';
		const { error } = await supabase
			.from('cartes')
			.upsert({ user_id: this.session.user.id, data: JSON.parse(snapshot), updated_at: new Date().toISOString() });
		this.status = error ? 'error' : 'saved';
	}

	async google(next = '/mapa') {
		await supabase?.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + next } });
	}

	async magicLink(email: string, next = '/mapa') {
		const r = await supabase?.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + next } });
		return !r?.error;
	}

	async signOut() {
		await supabase?.auth.signOut();
		this.session = null;
	}

	/** asks the server to email the result (Edge Function send-result) */
	async emailResult(payload: Record<string, unknown>) {
		if (!supabase || !this.session) return false;
		const { error } = await supabase.functions.invoke('send-result', { body: payload });
		return !error;
	}
}

export const account = new Account();
