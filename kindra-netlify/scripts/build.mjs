// Builds the Netlify site into dist/
//   dist/index.html      the Kindra website
//   dist/app/index.html  the Kindra app, as one file, with the demo runtime inside
import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const r = (...p) => path.join(root, ...p);
const read = p => readFile(p, 'utf8');
const require = createRequire(import.meta.url);

// The app is assembled from these parts, in this order.
const HTML = ['q1.html', 'q2.html', 'q3.html', 'q4.html', 'q5.html', 'q6.html', 'q7.html'];
const JS = ['icons.js', 'icons2.js', 'p3.js', 'p4.js', 'p5.js', 'p6.js', 'p7.js', 'p7b.js', 'p7c.js', 'p7d.js', 'p7e.js', 'p8.js', 'p8b.js', 'p8c.js',
  'p10.js', 'p11.js', 'p12.js', 'p13.js', 'p14.js', 'p15.js', 'p17.js', 'p18.js', 'p19.js', 'p20.js', 'p21.js',
  'p30.js', 'p31.js', 'p32.js', 'p33.js', 'p34.js', 'p35.js', 'p36.js', 'p37.js', 'p38.js', 'p39.js', 'p40.js', 'p41.js', 'p42.js', 'p43.js',
  'p44.js', 'p45.js', 'p46.js', 'p47.js', 'p48.js', 'p49.js', 'p50.js', 'p51.js', 'p52.js', 'p53.js', 'p55.js', 'p56.js', 'p9.js'];

await rm(r('dist'), { recursive: true, force: true });
await mkdir(r('dist/app'), { recursive: true });

// ---------- the app ----------
const parts = r('src/app/parts');
let html = (await Promise.all(HTML.map(f => read(path.join(parts, f))))).join('');
const qrcode = await read(require.resolve('qrcode-generator/qrcode.js'));
const js = (await Promise.all(JS.map(f => read(path.join(parts, f))))).join('\n');
const runtime = await read(r('src/app/kindra-runtime.js'));
html = html.replace(/<head>/i, `<head>\n<script>\n${runtime}\n</script>`);
html += `<script>\n${qrcode}\n</script><script>\n${js}\n</script>\n</body></html>`;
await writeFile(r('dist/app/index.html'), html);

// ---------- the website ----------
let site = await read(r('src/site/index.html'));
site = site
  .replace(/https:\/\/claude\.ai\/artifact\/[A-Za-z0-9]+/g, '/app/')
  .replace(/<meta name="claude:search"[^>]*>\n?/, '')
  .replace(/<script type="module">const h=self\.claude\?\.hot[\s\S]*?<\/script>/, '');
await writeFile(r('dist/index.html'), site);

// ---------- extras ----------
await cp(r('src/static'), r('dist'), { recursive: true }).catch(() => {});

const kb = n => (n / 1024).toFixed(0) + ' KB';
console.log(`Built dist/index.html (${kb(site.length)}) and dist/app/index.html (${kb(html.length)})`);
