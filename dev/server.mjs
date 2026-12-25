// Runs the whole site on your computer: npm run dev, then open http://localhost:8888
// Games are kept in memory and are gone when you stop it.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { answer } from '../lib/game.mjs';
import { memoryStore } from './memory-store.mjs';

const root = fileURLToPath(new URL('../public', import.meta.url)), port = +process.env.PORT || 8888, store = memoryStore();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  if (pathname === '/api') {
    const parts = [];
    for await (const p of req) parts.push(p);
    const r = await answer(store, new Request('http://x/api', { method: req.method, body: req.method === 'POST' ? Buffer.concat(parts) : undefined }));
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(await r.text());
  }
  try {
    const file = join(root, normalize(decodeURIComponent(pathname === '/' ? '/index.html' : pathname)));
    if (!file.startsWith(root)) throw new Error('outside');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, () => console.log(`Lego phone is at http://localhost:${port}`));
