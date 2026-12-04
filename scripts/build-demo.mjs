// Builds a static, hash-routed copy of Mivo (no server) for quick previews.
// The hash router forbids page options, so +layout.ts (ssr = false) is moved aside during the build.
import { renameSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

const file = 'src/routes/+layout.ts';
const aside = 'src/routes/+layout.ts.demo-off';
if (existsSync(file)) renameSync(file, aside);
try {
	execSync('vite build', { stdio: 'inherit', env: { ...process.env, DEMO: '1', VITE_DEMO: '1' } });
} finally {
	if (existsSync(aside)) renameSync(aside, file);
}
