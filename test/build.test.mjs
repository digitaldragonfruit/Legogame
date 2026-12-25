import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../build.mjs';

// Building also stops if two files in public/ use the same name for different things, which breaks the whole site.
test('the site can be built, with every script in it', async () => {
  const from = fileURLToPath(new URL('../public/', import.meta.url)), to = (await mkdtemp(join(tmpdir(), 'lego-'))) + '/';
  try {
    const { files, jsName, cssName } = await build(from, to);
    const scripts = (await readdir(from)).filter((f) => f.endsWith('.js')), html = await readFile(to + 'index.html', 'utf8');
    assert.equal(files, scripts.length, 'every script in public/ is listed in index.html');
    assert.ok(html.includes(jsName) && html.includes(cssName));
    assert.equal(html.match(/<script /g).length, 1);
    const css = await readFile(to + cssName, 'utf8');
    for (const [, path] of css.matchAll(/url\(\.\.\/([^)]+)\)/g)) await readFile(to + path);
    await readFile(to + 'img/main.webp');
    assert.ok(!/img\/[^'"`)]*\.jpg/.test(await readFile(to + jsName, 'utf8')), 'the pictures are .webp files');
  } finally { await rm(to, { recursive: true, force: true }); }
});
