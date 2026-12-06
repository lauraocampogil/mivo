// Edge Function : envoie le résultat Mivo par email à l'utilisateur connecté (via Resend).
// Déploiement : supabase functions deploy send-result ; secret : supabase secrets set RESEND_API_KEY=...
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const copy = {
	fr: { subject: 'Ton Mivo', hello: 'Ton Mivo, c’est', jobs: 'Les métiers faits pour toi', cta: 'Revoir ma carte' },
	nl: { subject: 'Jouw Mivo', hello: 'Jouw Mivo is', jobs: 'Beroepen die bij je passen', cta: 'Bekijk mijn kaart' },
	en: { subject: 'Your Mivo', hello: 'Your Mivo is', jobs: 'Jobs made for you', cta: 'See my card' }
} as const;

Deno.serve(async (req) => {
	if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
	const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
		global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }
	});
	const { data: { user } } = await client.auth.getUser();
	if (!user?.email) return new Response('unauthorized', { status: 401, headers: cors });

	const b = await req.json();
	const t = copy[(b.locale as keyof typeof copy) ?? 'fr'] ?? copy.fr;
	const jobs = (b.jobs as string[] ?? []).slice(0, 3).map((j) => `<li>${esc(j)}</li>`).join('');
	const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#16131F">
		<p>${t.hello}</p><h1 style="font-size:40px;margin:0">${esc(b.name)}</h1>
		<p style="font-weight:bold">${esc(b.title)}</p><p>${esc(b.desc)}</p>
		<p style="font-weight:bold">${t.jobs}</p><ul>${jobs}</ul>
		<p><a href="${esc(b.link)}/mapa" style="background:#FFE14D;color:#16131F;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">${t.cta}</a></p></div>`;

	const r = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
		body: JSON.stringify({ from: Deno.env.get('MAIL_FROM') ?? 'Mivo <hello@mivo.be>', to: user.email, subject: `${t.subject} : ${b.name}`, html })
	});
	return new Response(r.ok ? 'sent' : 'failed', { status: r.ok ? 200 : 502, headers: cors });
});
