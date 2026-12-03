// Runtime for the packaged static build: Node.js only, no npm install/network.
import http from 'node:http';
import { realpath, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { resolve, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8' };
export function createLocalServer(root) {
  const directory = resolve(root);
  return http.createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://local').pathname);
      const path = resolve(directory, `.${pathname === '/' ? '/index.html' : pathname}`);
      const canonical = await realpath(path);
      const rel = relative(await realpath(directory), canonical);
      if (rel === '..' || rel.startsWith(`..${sep}`) || rel.startsWith(sep)) { response.writeHead(403).end(); return; }
      const info = await stat(canonical);
      if (!info.isFile()) { response.writeHead(404).end(); return; }
      response.writeHead(200, { 'Content-Type': mime[extname(canonical)] ?? 'application/octet-stream', 'Content-Length': info.size, 'Cache-Control': 'no-store' });
      if (request.method === 'HEAD') response.end();
      else createReadStream(canonical).on('error', () => response.destroy()).pipe(response);
    } catch { response.writeHead(404).end(); }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(process.argv[2] ?? fileURLToPath(new URL('./site', import.meta.url)));
  const port = Number(process.env.PORT ?? 4173);
  const host = process.env.HOST ?? '127.0.0.1';
  const server = createLocalServer(root);
  server.on('error', (error) => { console.error(error.message); process.exitCode = 1; });
  server.listen(port, host, () => console.log(`RWS2 local site: http://${host}:${port} (Ctrl+C to stop)`));
}
