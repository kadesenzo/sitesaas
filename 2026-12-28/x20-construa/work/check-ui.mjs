import {spawn} from 'node:child_process';
import {mkdtemp, readFile, writeFile, rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createSiteServer} from '../outputs/aurevon-auto/server.mjs';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const temp = await mkdtemp(path.join(os.tmpdir(), 'aurevon-ui-'));
const server = createSiteServer({dataDir:path.join(temp, 'leads')});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const edge = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check',
   '--remote-debugging-port=0','--user-data-dir=' + temp, 'about:blank'], {windowsHide:true, stdio:'ignore'});
let ws;
try {
  let port;
  for (let i=0;i<100;i++) {
    try { port = (await readFile(path.join(temp,'DevToolsActivePort'),'utf8')).split('\n')[0]; break; } catch {}
    await sleep(150);
  }
  if (!port) throw Error('Edge não iniciou');
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r,j) => {ws.onopen=r; ws.onerror=j;});
  let id=0; const pending = new Map();
  ws.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (message.id && pending.has(message.id)) {
      const {resolve,reject} = pending.get(message.id); pending.delete(message.id);
      message.error ? reject(Error(message.error.message)) : resolve(message.result);
    }
  };
  const call = (method, params={}) => new Promise((resolve,reject) => {
    const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params}));
  });
  const evaluate = async expression => {
    const result = await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
    return result.result.value;
  };
  await call('Page.enable');
  for (const [name,width,height] of [['desktop',1440,900],['mobile',390,844],['tablet',768,1024]]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
    await call('Page.navigate',{url:'http://127.0.0.1:' + server.address().port + '/'});
    for (let i=0;i<60;i++) {
      if (await evaluate("document.readyState === 'complete' && document.querySelectorAll('.feature-tab').length === 10")) break;
      await sleep(100);
    }
    await sleep(850);
    console.log(name, await evaluate("JSON.stringify({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,hero:document.querySelector('h1').textContent,menu:getComputedStyle(document.querySelector('.menu-toggle')).display})"));
    const shot = await call('Page.captureScreenshot',{format:'png'});
    await writeFile(path.join('work',name+'.png'),Buffer.from(shot.data,'base64'));
    if (name === 'mobile') {
      await evaluate("document.querySelector('.menu-toggle').click()");
      console.log('menu', await evaluate("document.querySelector('.menu-toggle').getAttribute('aria-expanded')"));
      await evaluate("document.querySelector('#feature-tab-5').click()");
      console.log('feature', await evaluate("document.querySelector('#feature-panel h3').textContent"));
      await evaluate("document.querySelector('[data-legal=privacy]').click()");
      console.log('dialog', await evaluate("document.querySelector('dialog').open"));
      await evaluate("document.querySelector('.dialog-close').click()");
      await sleep(250);
      await evaluate("(() => { const f=document.querySelector('#lead-form'); const values={nome:'Teste UI',oficina:'Oficina teste',whatsapp:'11999991234',email:'teste@example.com',cidade:'São Paulo',mensagem:'Teste'}; for (const [k,v] of Object.entries(values)) f.elements[k].value=v; f.elements.consentimento.checked=true; f.requestSubmit(); })()");
      for (let i=0;i<40;i++) {
        if (await evaluate("document.querySelector('#form-status').className === 'success'")) break;
        await sleep(100);
      }
      console.log('formulário', await evaluate("document.querySelector('#form-status').textContent"));
    }
  }
} finally {
  if (ws) ws.close();
  edge.kill();
  await new Promise(r => server.close(r));
  await sleep(500);
  if (path.dirname(path.resolve(temp)) === path.resolve(os.tmpdir()) && path.basename(temp).startsWith('aurevon-ui-')) {
    await rm(temp,{recursive:true,force:true}).catch(()=>{});
  }
}
