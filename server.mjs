import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import chat from './api/chat.ts';
import { browserModule, browserModules } from './scripts/browser-modules.mjs';

const assets = new Map([
  ['/', ['public/index.html', 'text/html']],
  ['/styles.css', ['public/styles.css', 'text/css']],
  ['/app.js', ['public/app.js', 'text/javascript']],
]);
for (const name of browserModules) {
  assets.set('/lib/' + name + '.js',['lib/' + name + '.ts','text/javascript']);
}
for (const name of ['back', ...Array.from({length:78}, (_,index) => String(index+1).padStart(2,'0'))]) {
  const path = `/cards/${name}.jpg`;
  assets.set(path,[`public${path}`,'image/jpeg']);
}
const files = new Map(await Promise.all([...assets].map(async ([url, [path, type]]) => {
  const fileUrl = new URL(path, import.meta.url);
  const source = type === 'image/jpeg' ? await readFile(fileUrl) : await readFile(fileUrl, 'utf8');
  const body = path.endsWith('.ts') ? browserModule(source) : source;
  return [url, [body, type]];
})));

const port = Number(process.env.PORT || 3000);
const acceptedHosts = new Set(['127.0.0.1', 'localhost']);
const json = (res, status, data) => {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8'});
  res.end(JSON.stringify(data));
};

createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");

  let base;
  try { base = new URL('http://' + req.headers.host); }
  catch { return json(res, 400, {error:'Invalid host.'}); }
  if (!acceptedHosts.has(base.hostname) || (base.port || '80') !== String(port)) {
    return json(res, 403, {error:'Run Astro Mirror on localhost.'});
  }
  const path = req.url?.split('?')[0];
  if (path === '/api/chat') {
    const controller = new AbortController();
    res.once('close', () => controller.abort());
    try {
      const request = new Request(new URL(req.url,base),{
        method:req.method,
        headers:req.headers,
        signal:controller.signal,
        ...(['GET','HEAD'].includes(req.method) ? {} : {body:Readable.toWeb(req),duplex:'half'}),
      });
      const reply = await chat.fetch(request);
      res.writeHead(reply.status,Object.fromEntries(reply.headers));
      res.flushHeaders();
      if (reply.body) await pipeline(Readable.fromWeb(reply.body),res);
      else res.end();
    } catch {
      if (!res.destroyed && !res.headersSent) json(res,502,{error:'Live consultation is unavailable.'});
    }
    return;
  }

  const file = files.get(path);
  if (!file || !['GET','HEAD'].includes(req.method)) return json(res, 404, {error:'Page not found.'});
  const contentType = file[1] === 'image/jpeg' ? file[1] : file[1] + '; charset=utf-8';
  res.writeHead(200, {'Content-Type':contentType});
  res.end(req.method === 'HEAD' ? undefined : file[0]);
}).listen(port, '127.0.0.1', () => console.log('Astro Mirror is running at http://127.0.0.1:' + port));

