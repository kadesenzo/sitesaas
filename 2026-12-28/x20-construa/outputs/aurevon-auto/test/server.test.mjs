import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {createSiteServer, validateLead} from '../server.mjs';

const valid = {nome:'Teste', oficina:'Oficina teste', whatsapp:'(11) 99999-1234', email:'teste@example.com', cidade:'São Paulo', mensagem:'Olá', consentimento:true};
test('validação dos dados e consentimento', () => {
  assert.equal(validateLead(valid).lead.nome, 'Teste');
  for (const change of [{email:'inválido'}, {whatsapp:'123'}, {consentimento:false}, {nome:''}, {mensagem:'x'.repeat(3001)}]) {
    assert.ok(validateLead({...valid, ...change}).error);
  }
});
test('site, SEO e registro de solicitação', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'aurevon-test-'));
  const server = createSiteServer({dataDir:dir, origin:'https://example.com'});
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const page = await fetch(base);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /rel="canonical" href="https:\/\/example.com\//);
    assert.match(await (await fetch(base + '/sitemap.xml')).text(), /https:\/\/example.com\//);
    assert.match(await (await fetch(base + '/robots.txt')).text(), /Sitemap:/);
    const config = await (await fetch(base + '/api/config')).json();
    assert.equal(config.pricingApproved, false);
    const post = (body, origin = 'https://example.com') => fetch(base + '/api/leads', {
      method:'POST', headers:{'Content-Type':'application/json', Origin:origin}, body:JSON.stringify(body)
    });
    assert.equal((await post(valid, 'https://evil.example')).status, 403);
    assert.equal((await post({...valid, email:'x'})).status, 400);
    assert.equal((await post(valid)).status, 201);
    const saved = JSON.parse((await readFile(path.join(dir, 'leads.ndjson'), 'utf8')).trim());
    assert.equal(saved.email, valid.email);
    assert.ok(saved.id);
    assert.equal((await fetch(base + '/data/leads.ndjson')).status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
    if (path.dirname(path.resolve(dir)) === path.resolve(os.tmpdir()) && path.basename(dir).startsWith('aurevon-test-')) {
      await rm(dir, {recursive:true, force:true});
    }
  }
});
