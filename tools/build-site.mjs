// ROOTS OF BEAUTY — bilingual static-site generator.
// Emits /ar/... (Arabic, incl. the Arabic home) and /en/... (English inner pages).
// The English home is the existing hand-built landing at / — it is never touched here.
// Usage: node tools/build-site.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shell, WA } from './lib.mjs';
import pagesA from './pages-a.mjs';
import pagesB from './pages-b.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const makeCtx = (L) => {
  const u = (p) => (p === '' ? (L === 'ar' ? '/ar/' : '/') : `/${L}/${p}/`);
  const other = L === 'ar' ? 'en' : 'ar';
  const alt = (p) => (p === '' ? (L === 'ar' ? '/' : '/ar/') : `/${other}/${p}/`);
  return { L, T: (ar, en) => (L === 'ar' ? ar : en), u, alt, WA };
};

let total = 0;
for (const L of ['ar', 'en']) {
  const ctx = makeCtx(L);
  const pages = [...pagesA(ctx), ...pagesB(ctx)];
  for (const p of pages) {
    const dir = p.path === '' ? join(ROOT, L) : join(ROOT, L, p.path);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), shell(ctx, {
      ...p,
      self: ctx.u(p.path),
      alt: ctx.alt(p.path),
    }));
    total++;
  }
}
// /en/ itself has no generated home (the English home is the root landing) —
// leave a redirect so a hand-typed /en/ never 404s.
writeFileSync(join(ROOT, 'en', 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=/">
  <link rel="canonical" href="/">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <title>Beauty Roots</title>
</head>
<body><p>Redirecting to the <a href="/">home page</a>…</p></body>
</html>
`);
console.log('wrote', total, 'pages (ar + en) + /en/ redirect');
