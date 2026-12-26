// Makes the copy of the site that Netlify puts online: npm run build
// The page loads about 40 small files. Here they become one script and one stylesheet, so a phone only asks for two.
// Their names change when what's in them changes, so a phone can keep them and still always gets the newest version.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));

export async function build(from = at('public/'), to = at('dist/'), test = false) {
  let html = await readFile(from + 'index.html', 'utf8');
  const names = [...html.matchAll(/<script src="([^"]+)"><\/script>\n?/g)].map((m) => m[1]);
  if (!names.length) throw new Error('No scripts found in index.html');
  const js = (await Promise.all(names.map((n) => readFile(from + n, 'utf8')))).join('\n;\n');
  new Script(js); // stops here if two files use the same name, which would break the whole site
  const css = (await readFile(from + 'phone.css', 'utf8')).replaceAll('url(', 'url(../');
  const named = (text, ext) => `made/app.${createHash('sha256').update(text).digest('hex').slice(0, 10)}.${ext}`;
  const jsName = named(js, 'js'), cssName = named(css, 'css');

  html = html.replace(/<script src="[^"]+"><\/script>\n?/g, '')
    .replace('href="phone.css"', `href="${cssName}"`)
    .replace('</head>', `<script src="${jsName}" defer></script>\n</head>`);
  if (!html.includes(cssName) || !html.includes(jsName)) throw new Error('index.html changed in a way build.mjs doesn’t know');

  await rm(to, { recursive: true, force: true });
  await mkdir(to + 'made', { recursive: true });
  await cp(from, to, { recursive: true, filter: (f) => !/\.(js|css|html)$/.test(f) });
  await Promise.all([writeFile(to + 'index.html', html), writeFile(to + jsName, js), writeFile(to + cssName, css)]);
  // Test sites also get try.html: a ready-made city that never talks to the server
  if (test) {
    const extra = await readFile(at('dev/try.js'), 'utf8'), name = named(extra, 'js').replace('app.', 'try.');
    new Script(js + '\n;\n' + extra);
    await writeFile(to + name, extra);
    await writeFile(to + 'try.html', html.replace(/<meta name="lego-online"[^>]*>\n?/, '').replace('</head>', `<script src="${name}" defer></script>\n</head>`));
  }
  return { files: names.length, jsName, cssName };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  // Netlify says what it is building for. Anything but a test of a pull request counts as the real site
  const b = await build(undefined, undefined, process.env.CONTEXT === 'deploy-preview');
  console.log(`Put ${b.files} scripts into ${b.jsName}`);
}
