import { JSDOM, VirtualConsole } from 'jsdom';
import { readFile } from 'node:fs/promises';
for (const name of ['HeartPin-Mobile.html', 'HeartPin-Web.html']) {
 const errors=[];
 const virtualConsole=new VirtualConsole();
 virtualConsole.on('jsdomError', e => errors.push(e.message));
 const dom=new JSDOM(await readFile(`docs/design-reference/${name}`,'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:new URL(`../docs/design-reference/${name}`,import.meta.url).href,virtualConsole});
 await new Promise(r=>setTimeout(r,100));
 const text=dom.window.document.querySelector('#root').textContent;
 if (!text.includes('여정')) throw Error(`${name}: root not rendered ${errors.join('\n')}`);
 if(name.includes('Mobile')) {
  const button=[...dom.window.document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='우리');
  button.click(); await new Promise(r=>setTimeout(r,60));
  if(!dom.window.document.body.textContent.includes('캐릭터')) throw Error('Profile did not open');
 }
 if(errors.length) throw Error(errors.join('\n'));
 console.log(`${name}: root rendered${name.includes('Mobile') ? ', profile navigation passed' : ''}`);
 dom.window.close();
}
