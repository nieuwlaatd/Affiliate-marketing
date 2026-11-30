/**
 * 410 Gone voor verwijderde templated pagina's (/vs/*, /best-ebikes/*).
 *
 * 2026-11-30: na de August 2026 spam update zijn deze 105 pagina's eerst op
 * noindex gezet en nu definitief verwijderd. Ze leverden in hun hele
 * levensduur 0 klikken op. 410 (in plaats van een redirect) vertelt Google
 * ondubbelzinnig dat ze weg zijn. Niet terugzetten: zie SEO-RECOVERY-ANALYSE.md
 * en de SEO-status in CLAUDE.md.
 */
const BODY = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page removed | Best Bike For Me</title>
<style>body{font-family:system-ui,sans-serif;max-width:36rem;margin:4rem auto;padding:0 1rem;line-height:1.6;color:#1a1a1a}a{color:#0f766e}</style>
</head>
<body>
<h1>This page has been removed</h1>
<p>We no longer publish this page. You can still find every e-bike we cover in the full catalog.</p>
<p><a href="/e-bikes/overzicht">Browse all e-bikes</a> &middot; <a href="/e-bikes/quiz">Take the quiz</a> &middot; <a href="/">Home</a></p>
</body>
</html>`;

export function goneResponse(): Response {
  return new Response(BODY, {
    status: 410,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
