/**
 * Snapshot of the Supabase `ebikes` table for builds without Supabase.
 *
 * lib/ebike-data.ts falls back to data/catalog-snapshot.json when the Supabase
 * env is missing (Vercel previews, a fresh clone) or a query fails. Every old
 * /e-bikes/[brand]/[model] URL 301s to /bikes/[brand]/[model], so the snapshot
 * must hold every bike that ever had a page, or those redirects end on a 404.
 *
 * Run after catalog changes:  npm run catalog:snapshot
 * Reads harkuhh/.env.local (NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY).
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  try {
    const content = readFileSync(join(process.cwd(), '.env.local'), 'utf8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) val = val.slice(1, -1);
      if (!(key in process.env)) process.env[key] = val;
    }
  } catch {
    // No .env.local: env may already be set another way.
  }
}

async function main() {
  loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY missing');

  const { data, error } = await createClient(url, key)
    .from('ebikes')
    .select('*')
    .order('score_overall', { ascending: false })
    .order('slug', { ascending: true });
  if (error) throw error;
  if (!data?.length) throw new Error('Supabase returned no bikes; snapshot not written');

  // Commercial terms stay out of the repo; no page shows them.
  const rows = data.map((row) => {
    const { affiliate_program_id: _p, commission_pct: _c, cookie_days: _d, ...rest } = row;
    return rest;
  });
  const out = join('data', 'catalog-snapshot.json');
  writeFileSync(out, JSON.stringify(rows, null, 1) + '\n');
  console.log(`Wrote ${out} (${data.length} bikes)`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
