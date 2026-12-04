import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), '');
for (const [key, value] of Object.entries(env)) if (process.env[key] === undefined) process.env[key] = value;
process.env.NODE_ENV = 'production';
const { default: app } = await import('../dist/server/server.js');
const root = resolve('dist/client');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.txt': 'text/plain', '.json': 'application/json', '.pdf': 'application/pdf', '.mjs': 'text/javascript' };

createServer(async (incoming, outgoing) => {
  try {
    const acceptsGzip = (incoming.headers['accept-encoding'] || '').split(',').some(value => {
      const [encoding, ...params] = value.trim().split(';');
      return encoding === 'gzip' && !params.some(param => /^\s*q=0(?:\.0*)?\s*$/.test(param));
    });
    const url = new URL(incoming.url, `http://${incoming.headers.host || 'localhost:3000'}`);
    const file = resolve(root, `.${decodeURIComponent(url.pathname)}`);
    if ((incoming.method === 'GET' || incoming.method === 'HEAD') && file.startsWith(root + sep)) {
      const info = await stat(file).catch(() => null);
      if (info?.isFile()) {
        outgoing.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
        const compress = acceptsGzip && info.size > 1024 && /\.(js|mjs|css|svg|txt|json)$/.test(file);
        outgoing.setHeader('Vary', 'Accept-Encoding');
        if (compress) outgoing.setHeader('Content-Encoding', 'gzip');
        else outgoing.setHeader('Content-Length', info.size);
        outgoing.setHeader('Cache-Control', url.pathname.startsWith('/assets/') ? 'public,max-age=31536000,immutable' : 'public,max-age=3600');
        if (incoming.method === 'HEAD') outgoing.end();
        else if (compress) await pipeline(createReadStream(file), createGzip(), outgoing);
        else await pipeline(createReadStream(file), outgoing);
        return;
      }
    }
    const headers = new Headers();
    for (const [key, value] of Object.entries(incoming.headers)) {
      if (Array.isArray(value)) value.forEach(item => headers.append(key, item));
      else if (value !== undefined) headers.set(key, value);
    }
    const body = incoming.method === 'GET' || incoming.method === 'HEAD' ? undefined : Readable.toWeb(incoming);
    const response = await app.fetch(new Request(url, { method: incoming.method, headers, body, duplex: 'half' }));
    outgoing.statusCode = response.status;
    response.headers.forEach((value, key) => { if (key !== 'set-cookie') outgoing.setHeader(key, value); });
    const cookies = response.headers.getSetCookie();
    if (cookies.length) outgoing.setHeader('Set-Cookie', cookies);
    const compress = acceptsGzip && !response.headers.has('content-encoding') && /^(text\/|application\/(json|javascript))/.test(response.headers.get('content-type') || '');
    if (compress) {
      outgoing.removeHeader('Content-Length');
      outgoing.setHeader('Content-Encoding', 'gzip');
      const vary = response.headers.get('vary');
      outgoing.setHeader('Vary', vary ? `${vary}, Accept-Encoding` : 'Accept-Encoding');
    }
    if (response.body && incoming.method !== 'HEAD') {
      if (compress) await pipeline(Readable.fromWeb(response.body), createGzip(), outgoing);
      else await pipeline(Readable.fromWeb(response.body), outgoing);
    }
    else outgoing.end();
  } catch (error) {
    if (outgoing.destroyed || error.code === 'ERR_STREAM_PREMATURE_CLOSE') return;
    console.error(error);
    if (!outgoing.headersSent) outgoing.writeHead(500, { 'Content-Type': 'text/plain' });
    outgoing.end('Unable to serve this request.');
  }
}).listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1', () => {
  console.log(`Resumely: http://${process.env.HOST || '127.0.0.1'}:${process.env.PORT || 3000}`);
});
