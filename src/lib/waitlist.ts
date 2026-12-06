// Inscription à la liste d'attente (écoles). Supabase si configuré, sinon un email pré-rempli.
import { supabase } from '#lib/supabase.ts';

export async function joinWaitlist(email: string, source = 'ecoles'): Promise<void> {
	if (supabase) {
		const { error } = await supabase.from('waitlist').insert({ email, source });
		if (!error) return;
	}
	window.location.href = `mailto:hello@mivo.be?subject=Mivo%20Live&body=${encodeURIComponent(email)}`;
}
