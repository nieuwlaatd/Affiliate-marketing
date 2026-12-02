import { adminDb, isMissingTable } from '@/lib/price-alerts';

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title} | Best Bike For Me</title>
<style>body{margin:0;font-family:system-ui,sans-serif;background:#EFEEEA;color:#1D2125}main{max-width:560px;margin:12vh auto;padding:0 20px}h1{font-size:34px;margin:0 0 12px}a{color:#1D2125;text-decoration-color:#FFC20E;text-decoration-thickness:3px}</style></head>
<body><main><h1>${title}</h1><p>${body}</p><p><a href="/saved">Your saved bikes</a> · <a href="/">Home</a></p></main></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

/** One-click unsubscribe from all price alerts (link in every alert email). */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token') ?? '';
  if (!/^[0-9a-f-]{36}$/i.test(token)) return page('Link not valid', 'This unsubscribe link is incomplete. Reply to any alert email and we will remove you by hand.', 400);
  const db = adminDb();
  if (!db) return page('Please try again', 'We could not reach our database. Please try the link again in a few minutes.', 503);
  const { error } = await db.from('price_alerts').delete().eq('token', token);
  // Dezelfde link staat in Owner Notes: daar is het token de notify_token van een Owner Report.
  const notes = await db.from('owner_reports').update({ notify_results: false }).eq('notify_token', token);
  if (error || (notes.error && !isMissingTable(notes.error))) {
    return page('Please try again', 'Something went wrong on our side. Please try the link again in a few minutes.', 500);
  }
  return page("You're unsubscribed", 'You will not get any more price-drop alerts or Owner Notes from us. Your saved bikes stay saved in your browser.');
}
