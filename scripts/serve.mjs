import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { pathFromRoot } from './files.mjs';

const content = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};
export async function serve({ port = 0, mount = '/local-data-detective/' } = {}) {
  const root = pathFromRoot('site');
  const notFound = await readFile(pathFromRoot('site/404.html'));
  const server = createServer(async (request, response) => {
    try {
      if (!['GET', 'HEAD'].includes(request.method)) {
        response.writeHead(405, { Allow: 'GET, HEAD' }).end();
        return;
      }
      const url = new URL(request.url, 'http://localhost');
      if (url.pathname === '/') {
        response.writeHead(302, { Location: mount }).end();
        return;
      }
      const pathname = decodeURIComponent(url.pathname);
      if (!pathname.startsWith(mount)) throw new Error('not found');
      const relative = pathname.slice(mount.length) || 'index.html';
      const file = resolve(root, relative);
      if (!file.startsWith(root + sep)) throw new Error('not found');
      const info = await stat(file);
      if (!info.isFile()) throw new Error('not found');
      response.writeHead(200, {
        'Content-Type': content[extname(file)] ?? 'application/octet-stream',
        'Content-Length': info.size,
        'X-Content-Type-Options': 'nosniff',
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).pipe(response);
    } catch {
      response.writeHead(404, {
        'Content-Type': content['.html'],
        'Content-Length': notFound.length,
        'X-Content-Type-Options': 'nosniff',
      }).end(request.method === 'HEAD' ? undefined : notFound);
    }
  });
  await new Promise((ready, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', ready);
  });
  return { server, url: `http://127.0.0.1:${server.address().port}${mount}` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await serve({ port: Number(process.env.DETECTIVE_PORT ?? 8080) });
  console.log(url);
}
