// Supabase : compte optionnel pour sauvegarder « Ma carte » et recevoir son résultat par email.
// Sans les variables d'environnement, tout marche comme avant (progression sur l'appareil uniquement).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
	url && key && typeof window !== 'undefined' ? createClient(url, key, { auth: { persistSession: true, detectSessionInUrl: true } }) : null;

export const accountsEnabled = !!supabase;
