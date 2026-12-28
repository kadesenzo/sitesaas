import http from 'node:http';
import {randomUUID} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {readFile, mkdir, appendFile, stat} from 'node:fs/promises';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const types = {'.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif', '.ico':'image/x-icon', '.txt':'text/plain; charset=utf-8'};
const safeAsset = value => typeof value === 'string' && /^\/assets\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|avif|svg)$/i.test(value) && !value.includes('..') ? value : '';
const escapeXml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
export function validateLead(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {error:'Dados inválidos.'};
  const limits = {nome:100, oficina:150, whatsapp:25, email:254, cidade:120, mensagem:3000};
  const lead = {};
  for (const [key, max] of Object.entries(limits)) {
    if (input[key] != null && typeof input[key] !== 'string') return {error:'Dados inválidos.'};
    lead[key] = (input[key] || '').trim();
    if (lead[key].length > max || (key !== 'mensagem' && !lead[key])) return {error:'Preencha os campos obrigatórios corretamente.'};
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return {error:'Informe um e-mail válido.'};
  const digits = lead.whatsapp.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15 || !/^[+\d\s().-]+$/.test(lead.whatsapp)) return {error:'Informe um WhatsApp válido com DDD.'};
  if (input.consentimento !== true) return {error:'É necessário autorizar o contato comercial.'};
  return {lead:{...lead, consentimento:true}};
}
function getOrigin(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error();
    return url.origin;
  } catch { throw new Error('SITE_ORIGIN deve ser uma origem válida, sem caminho.'); }
}
async function loadConfig(configPath) {
  let data = {};
  try { data = JSON.parse(await readFile(configPath, 'utf8')); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  return {
    brandImage:safeAsset(data.brandImage), faviconImage:safeAsset(data.faviconImage), heroImage:safeAsset(data.heroImage),
    featureImages:Array.from({length:10}, (_, i) => safeAsset(data.featureImages?.[i])),
    email:typeof data.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? data.email : '',
    whatsapp:typeof data.whatsapp === 'string' && /^\d{10,15}$/.test(data.whatsapp) ? data.whatsapp : '',
    pricingApproved:data.pricingApproved === true,
    monthlyPrice:typeof data.monthlyPrice === 'string' ? data.monthlyPrice.slice(0, 40) : '',
    implementationPrice:typeof data.implementationPrice === 'string' ? data.implementationPrice.slice(0, 40) : ''
  };
}
export function createSiteServer(options = {}) {
  const origin = getOrigin(options.origin ?? process.env.SITE_ORIGIN ?? '');
  const dataDir = options.dataDir || process.env.LEADS_DIR || path.join(root, 'data');
  const configPath = options.configPath || path.join(root, 'commercial.json');
  const attempts = new Map();
  const server = http.createServer(async (req, res) => {
    const send = (status, type, body) => {
      res.writeHead(status, {'Content-Type':type, 'X-Content-Type-Options':'nosniff',
        'Referrer-Policy':'strict-origin-when-cross-origin', 'X-Frame-Options':'DENY',
        'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
        'Cache-Control':'no-store'});
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    const json = (status, body) => send(status, 'application/json; charset=utf-8', JSON.stringify(body));
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/api/leads') {
        if (req.method !== 'POST') return json(405, {error:'Método não permitido.'});
        const requestOrigin = req.headers.origin;
        const expected = origin || ('http://' + req.headers.host);
        if ((requestOrigin && requestOrigin !== expected) || req.headers['sec-fetch-site'] === 'cross-site') return json(403, {error:'Origem não permitida.'});
        if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return json(415, {error:'Formato inválido.'});
        const ip = req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        for (const [key, entry] of attempts) if (now - entry.start > 900000) attempts.delete(key);
        const entry = attempts.get(ip) || {start:now, count:0};
        if (++entry.count > 20) return json(429, {error:'Muitas tentativas. Tente novamente mais tarde.'});
        attempts.set(ip, entry);
        let size = 0; const chunks = [];
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 16384) return json(413, {error:'Solicitação muito grande.'});
          chunks.push(chunk);
        }
        let input;
        try { input = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return json(400, {error:'Dados inválidos.'}); }
        const result = validateLead(input);
        if (result.error) return json(400, result);
        await mkdir(dataDir, {recursive:true, mode:0o700});
        await appendFile(path.join(dataDir, 'leads.ndjson'), JSON.stringify({id:randomUUID(), createdAt:new Date().toISOString(), ...result.lead}) + '\n', {encoding:'utf8', mode:0o600});
        return json(201, {ok:true});
      }
      if (!['GET','HEAD'].includes(req.method)) return json(405, {error:'Método não permitido.'});
      if (url.pathname === '/api/config') return json(200, await loadConfig(configPath));
      if (url.pathname === '/robots.txt') return send(200, types['.txt'], origin ? 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n');
      if (url.pathname === '/sitemap.xml') {
        if (!origin) return send(503, 'text/plain; charset=utf-8', 'Configure SITE_ORIGIN para gerar o sitemap.');
        return send(200, 'application/xml; charset=utf-8', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + escapeXml(origin) + '/</loc></url></urlset>');
      }
      const pathname = decodeURIComponent(url.pathname);
      const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      if (relative.split(/[\\/]/).some(part => part === '..' || part.startsWith('.'))) return send(404, types['.txt'], 'Não encontrado.');
      const filename = path.resolve(publicDir, relative);
      if (!filename.startsWith(publicDir + path.sep)) return send(404, types['.txt'], 'Não encontrado.');
      const ext = path.extname(filename).toLowerCase();
      if (!types[ext]) return send(404, types['.txt'], 'Não encontrado.');
      let content;
      try {
        if (!(await stat(filename)).isFile()) throw new Error();
        content = await readFile(filename);
      } catch { return send(404, types['.txt'], 'Não encontrado.'); }
      if (relative === 'index.html') {
        const config = await loadConfig(configPath);
        content = content.toString('utf8');
        if (config.faviconImage) content = content.replace('href="/favicon.svg" type="image/svg+xml"', 'href="' + config.faviconImage + '"');
        if (origin) {
          const base = escapeXml(origin);
          const image = config.heroImage ? '<meta property="og:image" content="' + base + config.heroImage + '">' : '';
          content = content.replace('</head>', '<link rel="canonical" href="' + base + '/"><meta property="og:url" content="' + base + '/">' + image + '</head>');
        }
      }
      return send(200, types[ext], content);
    } catch (error) {
      console.error('Falha no servidor:', error.message);
      if (!res.headersSent) json(500, {error:'Não foi possível concluir a solicitação. Tente novamente.'});
    }
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '127.0.0.1';
  createSiteServer().listen(port, host, () => console.log('AUREVON Auto disponível em http://' + host + ':' + port));
}
