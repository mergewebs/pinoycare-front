import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {generatePages} from './scripts/pages.mjs';
const root = path.resolve(process.env.STATIC_DIR || '.');
if (!process.env.STATIC_DIR) await generatePages();
const port = Number(process.env.PORT || 5173);
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.woff2':'font/woff2'};
http.createServer(async (req,res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    if (relative.startsWith('.') || relative.split(/[\\/]/).some(p => p.startsWith('.'))) { res.writeHead(404).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-cache'}).end(body);
  } catch { res.writeHead(404, {'Content-Type':'text/plain'}).end('Page not found'); }
}).listen(port,'127.0.0.1',() => console.log(`Filipino Care is ready at http://localhost:${port}`));
