// Synthetic342 native journeys. Touch/keyboard checks are not physical iPad or learning qualification.
import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {freshState} from '../dist/core.mjs';
import {initializeExplorerState} from '../dist/progress-transfer.mjs';
import {enterSoundMessages,chooseSoundCase,actSoundCase} from '../dist/word-room-sounds-core.mjs';
import {chooseWordRoomWord} from '../dist/word-room-core.mjs';
const imported=await import(process.env.PLAYWRIGHT_MODULE||'playwright'),{chromium}=imported.chromium?imported:imported.default;
const base=process.env.WORD_SOUND_TEST_URL&&new URL('library.html',process.env.WORD_SOUND_TEST_URL).href;if(!base)throw Error('Serve dist and set WORD_SOUND_TEST_URL.');
const out=process.env.WORD_SOUND_ARTIFACTS||`${tmpdir()}/word-sounds-${Date.now()}`;mkdirSync(out,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
let n=0;const errors=[];const ok=(x,m)=>{assert.ok(x,m);n++;},eq=(a,v,m)=>{assert.deepEqual(a,v,m);n++;};
const fixture=()=>{const s=initializeExplorerState(freshState());s.garden.welcomeFilmSeen=true;return s;};
const read=p=>p.evaluate(()=>window.__soundsRead());
const child=async p=>(await read(p)).wordRoom.soundMessages;
const record=async p=>{const c=await child(p);return c.records[c.selectedId];};
const control=(p,a)=>p.locator(`[data-wrs-action="${a}"]`).first();
const tap=(p,a)=>control(p,a).tap();
async function setup(width=820,height=1000,seed=fixture()){
 const c=await b.newContext({viewport:{width,height},hasTouch:true,acceptDownloads:true,reducedMotion:'reduce'});
 await c.addInitScript(s=>{
  if(!localStorage.getItem('sounds-fixture')){localStorage.setItem('number-garden-v1',JSON.stringify(s));localStorage.setItem('sounds-fixture','1');}
  window.__soundsSpeech=0;window.speechSynthesis.speak=()=>{window.__soundsSpeech++;};
  const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__soundsStorageFail&&(k.startsWith('number-garden')||k==='learning-garden-explorers'))throw Error('Synthetic storage refusal');return set.call(this,k,v);};
 },seed);
 await c.route('**/app.mjs',async route=>{
  const response=await route.fetch({maxRetries:3});let body=await response.text();assert.ok(body.includes('let graph=null,'));
  body=body.replace('let graph=null,','window.__soundsRead=()=>structuredClone(state);window.__soundsReport=()=>notesReport(state);let graph=null,');
  const start=body.indexOf('bindWordRoom(state,{'),end=body.indexOf('});}return;',start);assert.ok(start>=0&&end>start);
  body=body.slice(0,start)+body.slice(start,end).replace('canExport:candidate=>','canExport:candidate=>!window.__soundsRefuse&&')+body.slice(end);
  await route.fulfill({response,body});
 });
 const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'#words/props');await p.locator('[data-word-room-root]').waitFor();return{c,p};
}
async function layout(p){
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow');
 for(const e of await p.locator('.wr-room button:visible,.wr-room a:visible,.wr-room summary:visible').all()){
  const r=await e.boundingBox();ok(r&&r.width>=43.9&&r.height>=43.9,`44px target: ${(await e.innerText()).slice(0,30)}`);
 }
}
async function hidden(p,target){
 const exposed=await p.locator('[data-word-room-root]').evaluate(el=>el.textContent+' '+[...el.querySelectorAll('*')].flatMap(x=>['aria-label','alt','title'].map(a=>x.getAttribute(a)||'')).join(' '));
 ok(!new RegExp(`\\b${target}\\b`,'i').test(exposed),'target absent from full DOM text and accessible names before disclosure: '+target);
 eq(await p.locator('.wrs-whole-word').count(),0,'no hidden CSS answer');
}
async function choose(p,id,mode){await p.locator(`[data-wrs-case="${id}"][data-wrs-mode="${mode}"]`).tap();}
async function reload(p,page){await p.reload();await p.locator('[data-wr-sounds-active]').waitFor();eq((await child(p)).page==='message'?'message':(await record(p)).page,page,'actual page resumes after reload');}
async function focused(p){
 const r=await p.evaluate(()=>{const e=document.activeElement,b=e.getBoundingClientRect(),h=document.querySelector('.header'),s=h&&getComputedStyle(h).position;return {y:b.y,bottom:b.bottom,top:['fixed','sticky'].includes(s)?h.getBoundingClientRect().bottom:0,height:innerHeight,outline:parseFloat(getComputedStyle(e).outlineWidth)};});
 ok(r.y>=Math.max(0,r.top)-1&&r.bottom<=r.height+1,'focused control is visible below sticky navigation');ok(r.outline>=3,'keyboard focus has a visible outline');
}
async function letters(p,word){for(let i=0;i<word.length;i++){await p.locator(`#wrs-place-${i}`).tap();await p.locator(`[data-wrs-action=letter][data-wrs-value="${word[i]}"]`).tap();}}
async function marketJourneys(){
 const packet=async p=>(await read(p)).wordRoom.marketSoundMessages;
 const work=async p=>{const r=await packet(p);return r.records[r.selectedId];};
 const open=async p=>p.locator('[data-wrs-action=enter][data-wrs-pack=market]').tap();
 for(const [width,height]of [[820,1000],[320,600],[1024,768]]){
  const seed=fixture();if(width===820)seed.syntheticOther={payload:'m'.repeat(300000)};
  if(width===320){enterSoundMessages(seed,{canExport:()=>true},'market');seed.wordRoom.marketSoundMessages.active=false;seed.wordRoom.marketSoundMessages.source.cases['e-middle'].title='X'.repeat(160);seed.wordRoom.marketSoundMessages.source.teaching['Y'.repeat(160)]={opaque:true};}
  const{c,p}=await setup(width,height,seed);
  try{
   await open(p);eq(await p.locator('[data-wrs-case]').count(),12,'six Market cards in two modes');await layout(p);
   await control(p,'letters').focus();await p.keyboard.press('Enter');eq((await packet(p)).sharedHelp.letters,true,'letter disclosure saved before display');
   const ids=width===820?['e','u','d','g']:['g'];
   for(const id of ids){await p.locator(`[data-wrs-action=teachingLetter][data-wrs-value="${id}"]`).tap();eq((await packet(p)).letterId,id);await layout(p);}
   await p.reload();await p.locator('.wrs-letter-card').waitFor();eq((await packet(p)).letterId,'g','selected teaching card resumes');eq(await p.locator('.wrs-letter-card .wrs-print-places span').allTextContents(),['b','u','g']);
   await p.screenshot({path:`${out}/market-letter-${width}.png`,fullPage:true});await tap(p,'caseBack');
   const cases=width===820?[['e-middle','pen'],['u-middle','cup'],['two-vowels','bud'],['g-word','bug'],['e-start','pen'],['u-end','cub']]:[['u-middle','cup']];
   for(const[id,target]of cases){
    await choose(p,id,'listen');await hidden(p,target);await tap(p,'partner');eq(await p.locator('[data-wrs-word]').innerText(),target);await tap(p,'hidePartner');await hidden(p,target);
    eq(await p.locator('.wrs-bank button').count(),16,'expanded bank has sixteen native controls');await layout(p);
    await p.locator('[data-wrs-action=letter][data-wrs-value=b]').tap();await tap(p,'keep');const first=structuredClone((await work(p)).firstKept);
    await tap(p,'clear');await letters(p,target);await tap(p,'compare');eq((await work(p)).comparison.result,'match');await tap(p,'back');await tap(p,'keep');eq((await work(p)).firstKept,first);eq((await work(p)).latestKept.slots,[...target]);
    await tap(p,'letters');await p.locator('[data-wrs-action=teachingLetter][data-wrs-value=u]').tap();await tap(p,'caseBack');eq((await work(p)).slots,[...target],'lesson roundtrip preserves work and keeps');
    await tap(p,'contrast');await tap(p,'next');await tap(p,'back');ok((await p.locator('#wrs-kept-feedback').innerText()).includes(target.split('').join(' · ')),'kept work survives help');
    if(width!==820){await tap(p,'choose');await choose(p,id,'read');eq(await p.locator('[data-wrs-word]').innerText(),target);eq(await p.locator('.wrs-stage figure').count(),0,'print before picture');await tap(p,'picture');await layout(p);}
    await tap(p,'choose');
   }
   await tap(p,'message');eq(await p.locator('[data-wrs-token=target]').allTextContents(),['bug','bud','pen','cup','cub','mat']);await layout(p);await p.screenshot({path:`${out}/market-message-${width}.png`,fullPage:true});
   if(width!==820)continue;
   const parentSource=structuredClone((await read(p)).wordRoom.source),marketSource=structuredClone((await packet(p)).source);
   await tap(p,'leave');await p.locator('[data-wrs-action=enter][data-wrs-pack=show]').tap();await choose(p,'middle','listen');await tap(p,'partner');await tap(p,'hidePartner');await letters(p,'cot');await tap(p,'keep');
   const old=structuredClone((await read(p)).wordRoom.soundMessages);await tap(p,'leave');old.active=false;await open(p);eq((await read(p)).wordRoom.soundMessages,old,'packet switch retains full old work');eq((await packet(p)).source,marketSource);eq((await read(p)).wordRoom.source,parentSource);
   await tap(p,'caseBack');await p.evaluate(()=>window.__marketLate=document.querySelector('[data-wrs-action=letters]'));const before=await read(p);
   await p.goto(base+'#notes');await p.locator('#download').waitFor();await p.getByText('Word Workshop: Prop Box',{exact:true}).tap();ok((await p.locator('#main').innerText()).includes('Market labels'),'actual Notes shows Market panel');await p.getByText('Market labels',{exact:true}).tap();ok((await p.locator('#main').innerText()).includes('Letter cards: opened here'),'source-level teaching noted separately');
   const download=await Promise.all([p.waitForEvent('download'),p.locator('#download').tap()]).then(x=>x[0]);const file=`${out}/market-both-packets.json`;await download.saveAs(file);const saved=JSON.parse(readFileSync(file,'utf8'));eq(saved.wordRoom,before.wordRoom);eq(saved.syntheticOther,before.syntheticOther,'large unrelated work preserved');
   await p.locator('#progress-file').setInputFiles(file);await p.locator('#progress-import-confirm').waitFor();await p.locator('#progress-import-confirm').tap();await p.goto(base+'#words/props');await p.locator('[data-wrs-packet=market]').waitFor();eq((await read(p)).wordRoom,before.wordRoom,'actual import retains both packets');
   const afterImport=await read(p);await p.evaluate(()=>window.__marketLate.click());eq(await read(p),afterImport,'pre-import control inert');
   const sibling=await p.evaluate(()=>localStorage.getItem('number-garden-v1:explorer-1'));await p.goto(base+'#notes');await p.locator('#reset').tap();await p.locator('#confirm-reset').tap();await p.goto(base+'#words/props');await p.locator('[data-word-room-root]').waitFor();eq(Object.hasOwn(await read(p),'wordRoom'),false,'reset removes only active work');eq(await p.evaluate(()=>localStorage.getItem('number-garden-v1:explorer-1')),sibling,'reset keeps other explorer');
  }finally{await c.close();}
 }
 // No new letter/context may appear after a refused disclosure.
 const seed=fixture();enterSoundMessages(seed,{canExport:()=>true},'market');chooseSoundCase(seed,'u-middle','listen',{canExport:()=>true});actSoundCase(seed,'partner',null,{canExport:()=>true});actSoundCase(seed,'hidePartner',null,{canExport:()=>true});
 const{c,p}=await setup(820,1000,seed);
 try{
  const before=await read(p);await p.evaluate(()=>window.__soundsRefuse=true);await tap(p,'letters');eq(await read(p),before);eq(await p.locator('.wrs-letter-card').count(),0);await hidden(p,'cup');
  await p.evaluate(()=>window.__soundsRefuse=false);await tap(p,'letters');await p.evaluate(()=>window.__soundsRefuse=true);await p.locator('[data-wrs-action=teachingLetter][data-wrs-value=g]').tap();eq((await packet(p)).letterId,'e','refused selection stays on e');ok(!(await p.locator('.wrs-letter-card').innerText()).includes('bug'));
 }finally{await c.close();}
}
async function gardenJourneys(){
 const packet=async p=>(await read(p)).wordRoom.gardenSoundMessages;
 const work=async p=>{const r=await packet(p);return r.records[r.selectedId];};
 const open=async p=>p.locator('[data-wrs-action=enter][data-wrs-pack=garden]').tap();
 const pairs=[['first-1','ram'],['first-2','lip'],['first-3','wet'],['first-4','yam'],['middle','rod'],['last','wet']];
 for(const[width,height]of[[820,1000],[320,600],[1024,768]]){
  const seed=fixture(),gate={canExport:()=>true};chooseWordRoomWord(seed,'mat',gate);
  for(const[pack,id]of[['show','end'],['market','u-end']]){enterSoundMessages(seed,gate,pack);chooseSoundCase(seed,id,'listen',gate);actSoundCase(seed,'partner',null,gate);actSoundCase(seed,'hidePartner',null,gate);actSoundCase(seed,'letter','b',gate);actSoundCase(seed,'keep',null,gate);}
  seed.wordRoom.soundMessages.active=false;seed.wordRoom.marketSoundMessages.active=false;seed.wordRoom.page='choose';
  if(width===820)seed.syntheticGarden={payload:'g'.repeat(512000)};
  const{c,p}=await setup(width,height,seed);
  try{
   await open(p);eq(await p.locator('.wrs-room h1').innerText(),'Garden-stage labels');eq(await p.locator('[data-wrs-case]').count(),12);await layout(p);
   await control(p,'letters').focus();await p.keyboard.press('Enter');eq((await packet(p)).sharedHelp.letters,true);
   for(const id of width===820?['r','l','w','y']:['y']){await p.locator(`[data-wrs-action=teachingLetter][data-wrs-value="${id}"]`).tap();eq((await packet(p)).letterId,id);await layout(p);if(width===820)await p.screenshot({path:`${out}/garden-letter-${id}.png`,fullPage:true});}
   await p.reload();await p.locator('.wrs-letter-card').waitFor();eq((await packet(p)).letterId,'y');await tap(p,'caseBack');
   for(const[id,target]of width===820?pairs:[width===320?pairs[1]:pairs[0]]){
    await choose(p,id,'listen');await hidden(p,target);await tap(p,'partner');eq(await p.locator('[data-wrs-word]').innerText(),target);await tap(p,'hidePartner');await hidden(p,target);
    eq(await p.locator('.wrs-bank button').count(),20);if(id==='first-1'||width!==820)await layout(p);
    await p.locator('[data-wrs-action=letter][data-wrs-value=b]').tap();await tap(p,'keep');const first=structuredClone((await work(p)).firstKept);
    await tap(p,'clear');await letters(p,target);await tap(p,'compare');eq((await work(p)).comparison.result,'match');await tap(p,'back');await tap(p,'keep');eq((await work(p)).firstKept,first);eq((await work(p)).latestKept.slots,[...target]);
    await tap(p,'contrast');const frames=(await work(p)).source.frames;for(let i=0;i<3;i++){eq(await p.locator('[data-wrs-step]').innerText(),frames[i]);if(i<2)await tap(p,'next');}await tap(p,'back');
    await tap(p,'letters');await tap(p,'caseBack');eq((await work(p)).slots,[...target]);
    await tap(p,'choose');await choose(p,id,'read');eq(await p.locator('.wrs-stage figure').count(),0);await tap(p,'picture');eq(await p.locator('.wrs-stage svg[role=img]').getAttribute('aria-label'),(await work(p)).source.right.alt);await p.screenshot({path:`${out}/garden-${id}-${width}.png`,fullPage:true});
    if(width!==820)await layout(p);await tap(p,'choose');
   }
   await tap(p,'message');eq(await p.locator('[data-wrs-token=target]').allTextContents(),['yam','mat','ram','red','rod','cup','wet']);eq(await p.locator('[data-wrs-token=adult-supplied]').allTextContents(),['Put','the','on','the','The','has','a','The','is']);await layout(p);await p.screenshot({path:`${out}/garden-note-${width}.png`,fullPage:true});
   eq(await p.evaluate(()=>window.__soundsSpeech),0,'Garden has no phonics playback');
   if(width!==820)continue;
   eq((await read(p)).wordRoom.soundMessages,seed.wordRoom.soundMessages,'show packet exact');eq((await read(p)).wordRoom.marketSoundMessages,seed.wordRoom.marketSoundMessages,'market packet exact');eq((await read(p)).wordRoom.source,seed.wordRoom.source,'original labels exact');
   await tap(p,'leave');for(const pack of['show','market']){await p.locator(`[data-wrs-action=enter][data-wrs-pack=${pack}]`).tap();await tap(p,'leave');}await open(p);
   const before=await read(p);await p.evaluate(()=>window.__gardenLate=document.querySelector('[data-wrs-action=caseBack]'));
   await p.goto(base+'#notes');await p.locator('#download').waitFor();await p.getByText('Word Workshop: Prop Box',{exact:true}).tap();await p.getByText('Garden-stage labels',{exact:true}).tap();ok((await p.locator('main').innerText()).includes('Shared garden-show note: opened'));ok((await p.locator('main').innerText()).includes('Letter cards: opened here'));
   const d=await Promise.all([p.waitForEvent('download'),p.locator('#download').tap()]).then(x=>x[0]);const file=`${out}/garden-three-packets.json`;await d.saveAs(file);const saved=JSON.parse(readFileSync(file,'utf8'));eq(saved.wordRoom,before.wordRoom);eq(saved.syntheticGarden,before.syntheticGarden);
   await p.locator('#progress-file').setInputFiles(file);await p.locator('#progress-import-confirm').tap();await p.goto(base+'#words/props');await p.locator('[data-wrs-packet=garden]').waitFor();eq((await read(p)).wordRoom,before.wordRoom);const after=await read(p);await p.evaluate(()=>window.__gardenLate.click());eq(await read(p),after,'detached pre-import Garden control inert');
   // Change the INSTALLED source, not the saved source, then reload the old work.
   await c.route('**/word-room-sounds-content.mjs',route=>route.fulfill({status:200,contentType:'text/javascript',body:readFileSync(new URL('../dist/word-room-sounds-content.mjs',import.meta.url),'utf8')+`\ngardenCollection.cases['first-1'].right.label='yam';gardenCollection.cases['first-1'].right.letters=[...'yam'];gardenCollection.cases['first-1'].alphabet.reverse();gardenCollection.message.text='Changed installed note';`}));
   await p.reload();await p.locator('[data-word-room-root],[data-select-explorer]').first().waitFor();if(await p.locator('[data-select-explorer]').count()){const id=await p.evaluate(()=>JSON.parse(localStorage.getItem('learning-garden-explorers')).activeId);await p.locator(`[data-select-explorer=${id}]`).tap();}await p.locator('[data-wrs-packet=garden]').waitFor();eq((await read(p)).wordRoom,before.wordRoom,'installed source change never refreshes retained packets');eq(await p.locator('.wr-passage').innerText(),before.wordRoom.gardenSoundMessages.source.message.text);
   const active=await p.evaluate(()=>JSON.parse(localStorage.getItem('learning-garden-explorers')).activeId),other=active==='explorer-1'?'explorer-2':'explorer-1';await p.locator('#explorer-switch').tap();await p.locator(`[data-select-explorer=${other}]`).tap();await p.locator('[data-word-room-root]').waitFor();if(!await p.locator('[data-wrs-packet=garden]').count()){if(await p.locator('[data-wr-sounds-active]').count())await tap(p,'leave');await open(p);}await tap(p,'choose');await choose(p,'first-1','listen');await tap(p,'partner');await tap(p,'hidePartner');await tap(p,'clear');await p.locator('[data-wrs-action=letter][data-wrs-value=l]').tap();await tap(p,'keep');await p.locator('#explorer-switch').tap();await p.locator(`[data-select-explorer=${active}]`).tap();await p.locator('[data-wrs-packet=garden]').waitFor();eq((await read(p)).wordRoom,before.wordRoom);
  }finally{await c.close();}
 }
 // Actual import with all three active chooses Garden without normalizing flags; leave closes all.
 const all=fixture();for(const pack of['show','market','garden'])enterSoundMessages(all,{canExport:()=>true},pack);for(const k of['soundMessages','marketSoundMessages','gardenSoundMessages'])all.wordRoom[k].active=true;
 let{c,p}=await setup(820,1000,all);try{await p.locator('[data-wrs-packet=garden]').waitFor();eq((await read(p)).wordRoom,all.wordRoom);await tap(p,'leave');for(const k of['soundMessages','marketSoundMessages','gardenSoundMessages'])all.wordRoom[k].active=false;eq((await read(p)).wordRoom,all.wordRoom);}finally{await c.close();}
 const blocked=fixture();enterSoundMessages(blocked,{canExport:()=>true},'garden');chooseSoundCase(blocked,'first-1','listen',{canExport:()=>true});actSoundCase(blocked,'partner',null,{canExport:()=>true});actSoundCase(blocked,'hidePartner',null,{canExport:()=>true});
 ({c,p}=await setup(820,1000,blocked));try{const before=await read(p);await p.evaluate(()=>window.__soundsRefuse=true);await tap(p,'letters');eq(await read(p),before);eq(await p.locator('.wrs-letter-card').count(),0);await hidden(p,'ram');await p.evaluate(()=>window.__soundsRefuse=false);await p.goto(base+'#notes');await p.locator('#remember').click();await p.locator('dialog[aria-label="Turn saving off for every explorer?"] [data-confirm-do]').click();await p.goto(base+'#words/props');await p.locator('[data-wrs-packet=garden]').waitFor();await tap(p,'keep');ok((await p.locator('#wr-status').innerText()).includes('saving is off'));await p.goto(base+'#notes');await p.locator('#reset').tap();await p.locator('#confirm-reset').tap();await p.goto(base+'#words/props');await p.locator('[data-word-room-root]').waitFor();ok(!Object.hasOwn(await read(p),'wordRoom'));}finally{await c.close();}
}

async function deliveryJourneys(){
 const packet=async p=>(await read(p)).wordRoom.deliverySoundMessages,work=async p=>{const r=await packet(p);return r.records[r.selectedId];};
 const open=async p=>p.locator('[data-wrs-action=enter][data-wrs-pack=delivery]').tap(),gate={canExport:()=>true};
 const pairs=[['first-1','jet'],['first-2','kit'],['first-3','van'],['first-4','zip'],['middle','jot'],['last','vat']];
 for(const[width,height]of[[820,1000],[320,600],[1024,768]]){
  const seed=fixture();chooseWordRoomWord(seed,'mat',gate);
  for(const[pack,id]of[['show','end'],['market','u-end'],['garden','last']]){enterSoundMessages(seed,gate,pack);chooseSoundCase(seed,id,'listen',gate);for(const a of['partner','hidePartner'])actSoundCase(seed,a,null,gate);actSoundCase(seed,'letter','b',gate);actSoundCase(seed,'keep',null,gate);}
  for(const k of['soundMessages','marketSoundMessages','gardenSoundMessages'])seed.wordRoom[k].active=false;seed.wordRoom.page='choose';
  const{c,p}=await setup(width,height,seed);
  try{
   await open(p);eq(await p.locator('.wrs-room h1').innerText(),'Delivery labels');eq(await p.locator('[data-wrs-case]').count(),12);await layout(p);
   await control(p,'letters').focus();await p.keyboard.press('Enter');eq((await packet(p)).sharedHelp.letters,true);
   for(const id of width===820?['j','k','v','z']:['z']){await p.locator(`[data-wrs-action=teachingLetter][data-wrs-value=${id}]`).tap();eq((await packet(p)).letterId,id);await layout(p);if(width===820)await p.screenshot({path:`${out}/delivery-letter-${id}.png`,fullPage:true});}
   await p.reload();await p.locator('.wrs-letter-card').waitFor();eq((await packet(p)).letterId,'z');await tap(p,'caseBack');
   for(const[id,target]of width===820?pairs:[width===320?pairs[3]:pairs[4]]){
    await choose(p,id,'listen');await hidden(p,target);await tap(p,'partner');eq(await p.locator('[data-wrs-word]').innerText(),target);await tap(p,'hidePartner');await hidden(p,target);eq(await p.locator('.wrs-bank button').count(),24);await layout(p);
    await p.locator('[data-wrs-action=letter][data-wrs-value=j]').tap();await tap(p,'keep');const first=structuredClone((await work(p)).firstKept);
    await tap(p,'clear');await letters(p,target);await tap(p,'compare');eq((await work(p)).comparison.result,'match');await tap(p,'back');await tap(p,'keep');eq((await work(p)).firstKept,first);eq((await work(p)).latestKept.slots,[...target]);
    await tap(p,'contrast');for(let i=0;i<3;i++){eq(await p.locator('[data-wrs-step]').innerText(),(await work(p)).source.frames[i]);if(i<2)await tap(p,'next');}await tap(p,'back');await tap(p,'letters');await tap(p,'caseBack');eq((await work(p)).slots,[...target]);
    await tap(p,'choose');await choose(p,id,'read');eq(await p.locator('.wrs-stage figure').count(),0);await tap(p,'picture');eq(await p.locator('.wrs-stage svg[role=img]').getAttribute('aria-label'),(await work(p)).source.right.alt);await layout(p);await p.screenshot({path:`${out}/delivery-${id}-${width}.png`,fullPage:true});await tap(p,'choose');
   }
   await tap(p,'message');eq(await p.locator('[data-wrs-token=target]').allTextContents(),['jot','jet','van','kit','vat','zip','bag']);eq(await p.locator('[data-wrs-token=adult-supplied]').count(),15);await layout(p);await p.screenshot({path:`${out}/delivery-note-${width}.png`,fullPage:true});eq(await p.evaluate(()=>window.__soundsSpeech),0);
   for(const k of Object.keys(seed.wordRoom))eq((await read(p)).wordRoom[k],seed.wordRoom[k],'all older material preserved');
   if(width!==820)continue;
   const before=await read(p);await p.evaluate(()=>window.__deliveryLate=document.querySelector('[data-wrs-action=caseBack]'));
   await p.goto(base+'#notes');await p.locator('#download').waitFor();await p.getByText('Word Workshop: Prop Box',{exact:true}).tap();await p.getByText('Delivery labels',{exact:true}).tap();ok((await p.locator('main').innerText()).includes('Shared delivery note: opened'));
   const d=await Promise.all([p.waitForEvent('download'),p.locator('#download').tap()]).then(x=>x[0]),file=`${out}/delivery-four-packets.json`;await d.saveAs(file);eq(JSON.parse(readFileSync(file,'utf8')).wordRoom,before.wordRoom);
   await p.locator('#progress-file').setInputFiles(file);await p.locator('#progress-import-confirm').tap();await p.goto(base+'#words/props');await p.locator('[data-wrs-packet=delivery]').waitFor();eq((await read(p)).wordRoom,before.wordRoom);const imported=await read(p);await p.evaluate(()=>window.__deliveryLate.click());eq(await read(p),imported,'detached Delivery control is inert after import');
   await c.route('**/word-room-sounds-content.mjs',route=>route.fulfill({status:200,contentType:'text/javascript',body:readFileSync(new URL('../dist/word-room-sounds-content.mjs',import.meta.url),'utf8')+`\ndeliveryCollection.cases['first-1'].right.label='kit';deliveryCollection.cases['first-1'].right.letters=[...'kit'];deliveryCollection.cases['first-1'].alphabet.reverse();deliveryCollection.message.text='Changed installed note';`}));
   await p.reload();await p.locator('[data-word-room-root],[data-select-explorer]').first().waitFor();if(await p.locator('[data-select-explorer]').count()){const id=await p.evaluate(()=>JSON.parse(localStorage.getItem('learning-garden-explorers')).activeId);await p.locator(`[data-select-explorer=${id}]`).tap();}await p.locator('[data-wrs-packet=delivery]').waitFor();eq((await read(p)).wordRoom,before.wordRoom,'installed changes do not replace any retained packet');
   await p.goto(base+'#notes');await p.locator('#remember').click();await p.locator('dialog[aria-label="Turn saving off for every explorer?"] [data-confirm-do]').click();await p.goto(base+'#words/props');await p.locator('[data-wrs-packet=delivery]').waitFor();await tap(p,'caseBack');await tap(p,'build');await tap(p,'keep');ok((await p.locator('#wr-status').innerText()).includes('saving is off'));await p.goto(base+'#notes');await p.locator('#reset').tap();await p.locator('#confirm-reset').tap();await p.goto(base+'#words/props');await p.locator('[data-word-room-root]').waitFor();ok(!Object.hasOwn(await read(p),'wordRoom'));
  }finally{await c.close();}
 }
 const blocked=fixture();enterSoundMessages(blocked,gate,'delivery');chooseSoundCase(blocked,'first-1','listen',gate);for(const a of['partner','hidePartner'])actSoundCase(blocked,a,null,gate);
 let{c,p}=await setup(820,1000,blocked);try{const before=await read(p);await p.evaluate(()=>window.__soundsRefuse=true);for(const a of['letters','message']){await tap(p,a);eq(await read(p),before);await hidden(p,'jet');}eq(await p.locator('.wrs-letter-card,.wrs-message').count(),0);}finally{await c.close();}
 const all=fixture();for(const pack of['show','market','garden','delivery'])enterSoundMessages(all,gate,pack);for(const k of['soundMessages','marketSoundMessages','gardenSoundMessages','deliverySoundMessages'])all.wordRoom[k].active=true;
 ({c,p}=await setup(820,1000,all));try{await p.locator('[data-wrs-packet=delivery]').waitFor();eq((await read(p)).wordRoom,all.wordRoom);await tap(p,'leave');for(const k of['soundMessages','marketSoundMessages','gardenSoundMessages','deliverySoundMessages'])ok(!(await read(p)).wordRoom[k].active);}finally{await c.close();}
 all.wordRoom.deliverySoundMessages.v=99;
 ({c,p}=await setup(820,1000,all));try{await p.locator('[data-wrs-packet=garden]').waitFor();eq((await read(p)).wordRoom.deliverySoundMessages,all.wordRoom.deliverySoundMessages);}finally{await c.close();}
}

try{
 for(const [width,height]of[[320,600],[820,1000],[1024,768]]){
  const{c,p}=await setup(width,height);
  try{
   eq(Object.hasOwn(await read(p),'wordRoom'),false,'old chooser still allocates nothing');
   await tap(p,'enter');await layout(p);eq(Object.keys((await child(p)).records),[],'opening new chooser allocates no cases');
   eq(await p.locator('[data-wrs-case]').count(),8,'all four cases in both modes');
   // A message is available before any case and is attributed at source level.
   await tap(p,'message');eq(Object.keys((await child(p)).records),[],'message never allocates cases');ok((await child(p)).sharedHelp.message);
   eq(await p.locator('[data-wrs-token=target]').allTextContents(),['cat','sat','mat','cap','cot','map','tin']);
   eq(await p.locator('[data-wrs-token=adult-supplied]').allTextContents(),['A','on','a','A','is','on','a','A','is','in','a']);
   await reload(p,'message');eq(await p.locator('.wrs-message-picture').getAttribute('aria-label'),'A theater prop corner. A cat sits on a mat. A cap rests on a folding bed. A rolled pretend map sticks out of a tin.');await p.screenshot({path:`${out}/message-${width}.png`,fullPage:true});
   await tap(p,'caseBack');
   for(const[id,target]of[['start','sat'],['middle','cot'],['end','cap'],['show','map']]){
    await choose(p,id,'listen');await hidden(p,target);await layout(p);if(id==='middle'){await reload(p,'setup');await hidden(p,target);}
    await tap(p,'partner');eq(await p.locator('[data-wrs-word]').innerText(),target);ok((await record(p)).help.partnerCard);if(id==='middle')await reload(p,'partner');
    await tap(p,'hidePartner');await hidden(p,target);await layout(p);
    const draftBefore=await record(p);await p.screenshot({path:`${out}/listen-${id}-${width}.png`,fullPage:true});
    await tap(p,'base');eq((await record(p)).slots,draftBefore.source.left.letters,'supplied starting word');ok((await record(p)).help.base);
    await tap(p,'clear');await tap(p,'compare');eq((await record(p)).comparison.result,'incomplete');if(id==='middle')await reload(p,'comparison');await tap(p,'back');await tap(p,'keep');eq((await record(p)).firstKept.slots,[null,null,null]);eq((await record(p)).firstKept.comparison.result,'incomplete');ok(await p.locator('#wrs-kept-feedback').evaluate(e=>e===document.activeElement),'Keep focuses the adjacent retained acknowledgment');
    await letters(p,target);eq((await record(p)).slots,[...target]);
    await p.evaluate(()=>window.__soundsLate=document.querySelector('[data-wrs-action=keep]'));
    await tap(p,'compare');eq((await record(p)).comparison.result,'match');ok((await record(p)).help.word);
    const held=await read(p);await p.evaluate(()=>window.__soundsLate.click());eq(await read(p),held,'detached Keep inert');
    await tap(p,'back');await tap(p,'keep');eq((await record(p)).firstKept.slots,[null,null,null]);eq((await record(p)).latestKept.slots,[...target]);
    await p.locator('.wrs-keeps summary').tap();await tap(p,'restoreFirst');eq((await record(p)).slots,[null,null,null]);ok((await record(p)).help.word,'restore retains word disclosure');
    if(!await p.locator('.wrs-keeps').evaluate(e=>e.open))await p.locator('.wrs-keeps summary').tap();await tap(p,'restoreLatest');eq((await record(p)).slots,[...target]);
    await tap(p,'contrast');await layout(p);await tap(p,'next');eq((await record(p)).frame,1);
    await p.reload();await p.locator('[data-wr-sounds-active]').waitFor();eq((await record(p)).page,'contrast');eq((await record(p)).frame,1,'contrast reload resumes actual frame');eq(await p.locator('.wrs-pair .wrs-changed').count(),2,'both changed positions highlighted');await tap(p,'next');eq((await record(p)).frame,2);ok(await control(p,'next').isDisabled());await control(p,'next').evaluate(e=>e.click());eq((await record(p)).frame,2,'disabled Next cannot pass final frame');await tap(p,'prev');await tap(p,'prev');eq((await record(p)).frame,0);ok(await control(p,'prev').isDisabled());
    await tap(p,'back');await tap(p,'example');await tap(p,'next');await p.reload();await p.locator('[data-wr-sounds-active]').waitFor();eq((await record(p)).page,'example');eq((await record(p)).frame,1);ok(await p.locator('#wrs-kept-feedback').isVisible(),'kept acknowledgment survives help paging');
    await tap(p,'back');await tap(p,'choose');await choose(p,id,'read');eq(await p.locator('[data-wrs-word]').innerText(),target);
    eq(await p.locator('.wrs-stage figure').count(),0,'print precedes picture');await tap(p,'picture');await layout(p);eq(await p.locator('.wrs-stage svg[role=img]').first().getAttribute('aria-label'),(await record(p)).source.right.alt,'prop alternative follows retained source');ok(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches));eq(await p.locator('.wrs-stage').evaluate(e=>getComputedStyle(e).animationName),'none','reduced-motion workbench has no automatic animation');
    await p.screenshot({path:`${out}/picture-${id}-${width}.png`,fullPage:true});
    await tap(p,'build');ok((await record(p)).help.word&& (await record(p)).help.picture,'read-to-build keeps disclosures');
    await tap(p,'choose');
   }
   eq(await p.evaluate(()=>window.__soundsSpeech),0,'workbench triggers no speech');
   await p.locator('[data-wrs-case=middle][data-wrs-mode=listen]').focus();await p.keyboard.press('Enter');
   eq((await child(p)).selectedId,'middle','keyboard chooses a case');eq((await record(p)).page,'setup','explicit same-mode choice restores the partner hand-off');
   for(const action of['partner','hidePartner','clear']){await control(p,action).focus();await p.keyboard.press('Enter');}
   for(const [i,l]of[...'cot'].entries()){await p.locator(`#wrs-place-${i}`).focus();await p.keyboard.press('Enter');await p.locator(`[data-wrs-action=letter][data-wrs-value="${l}"]`).focus();await p.keyboard.press('Enter');await focused(p);}
   await control(p,'keep').focus();await p.keyboard.press('Enter');await focused(p);eq((await record(p)).latestKept.slots,[...'cot'],'keyboard builds and keeps the whole label at each width');
   await tap(p,'leave');ok(await p.locator('[data-wr-word=mat]').isVisible(),'old labels remain open');
   const oldSource=(await read(p)).wordRoom.source;await tap(p,'enter');eq((await read(p)).wordRoom.source,oldSource,'entry preserves old label collection');
   const before=await read(p);await p.goto(base+'#notes');await p.locator('#download').waitFor();
   await p.locator('summary').filter({hasText:'Word Workshop: Prop Box'}).tap();await p.locator('summary').filter({hasText:'Sound-changing prop labels'}).tap();
   ok((await p.locator('main').innerText()).includes('Sound-changing prop labels'),'Notes summary integrated');
   const download=await Promise.all([p.waitForEvent('download'),p.locator('#download').tap()]).then(x=>x[0]);const file=`${out}/notes-${width}.json`;await download.saveAs(file);
   const payload=JSON.parse(readFileSync(file,'utf8'));eq(payload.wordRoom,before.wordRoom,'actual Notes download preserves both sets of work');
   await p.locator('#progress-file').setInputFiles(file);await p.locator('#progress-import-confirm').waitFor();await p.locator('#progress-import-confirm').tap();
   await p.goto(base+'#words/props');await p.locator('[data-wr-sounds-active]').waitFor();eq((await read(p)).wordRoom,before.wordRoom,'real import preserves frozen cases and label work');
   const importedBook=await read(p);
   await p.locator('#explorer-switch').tap();await p.locator('[data-select-explorer=explorer-1]').tap();await p.locator('[data-word-room-root]').waitFor();
   if(!await p.locator('[data-wr-sounds-active]').count())await tap(p,'enter');await tap(p,'choose');await choose(p,'middle','read');await tap(p,'build');await tap(p,'clear');
   await p.locator('#explorer-switch').tap();await p.locator('[data-select-explorer=explorer-2]').tap();await p.locator('[data-wr-sounds-active]').waitFor();eq(await read(p),importedBook,'editing another explorer preserves imported notebook');
  }finally{await c.close();}
 }
 // Refused disclosures, saved source isolation, storage status and late route/reset controls.
 const seed=fixture();enterSoundMessages(seed,{canExport:()=>true});chooseSoundCase(seed,'middle','listen',{canExport:()=>true});
 actSoundCase(seed,'partner',null,{canExport:()=>true});actSoundCase(seed,'hidePartner',null,{canExport:()=>true});
 seed.wordRoom.soundMessages.records.end={opaque:['retain']};delete seed.wordRoom.soundMessages.source.cases.middle;
 let{c,p}=await setup(820,1000,seed);
 try{
  await hidden(p,'cot');const before=await read(p);await p.evaluate(()=>window.__soundsRefuse=true);await tap(p,'word');eq(await read(p),before,'refused reveal writes nothing');await hidden(p,'cot');
  ok((await p.locator('#wr-status').innerText()).includes('not enough room'));ok(await p.locator('#wr-status').evaluate(e=>e===document.activeElement));
  await p.evaluate(()=>window.__soundsRefuse=false);await letters(p,'fff');await tap(p,'compare');eq((await record(p)).comparison.result,'different');await tap(p,'back');await tap(p,'keep');eq((await record(p)).firstKept.slots,[...'fff'],'unexpected combination kept without error gate');
  eq((await child(p)).records.end,{opaque:['retain']});await tap(p,'choose');ok(await p.locator('[data-wrs-case=middle]').count()===2,'omitted own-source case remains on Earlier labels');
  await choose(p,'middle','listen');eq((await record(p)).page,'setup');await tap(p,'partner');await tap(p,'hidePartner');await p.evaluate(()=>window.__soundsStorageFail=true);await tap(p,'clear');ok((await p.locator('#wr-status').innerText()).includes('saving failed'),'failure keeps in-memory play honest');
  await p.evaluate(()=>window.__soundsStorageFail=false);await p.evaluate(()=>window.__soundsRouteLate=document.querySelector('[data-wrs-action=keep]'));
  await p.goto(base+'#notes');await p.locator('#download').waitFor();const held=await read(p);await p.evaluate(()=>window.__soundsRouteLate.click());eq(await read(p),held,'departed controls inert');
  await p.locator('#remember').click();await p.locator('dialog[aria-label="Turn saving off for every explorer?"] [data-confirm-do]').click();await p.goto(base+'#words/props');await p.locator('[data-wr-sounds-active]').waitFor();await tap(p,'keep');ok((await p.locator('#wr-status').innerText()).includes('saving is off'),'save-off material can still be kept');
  await p.goto(base+'#notes');await p.locator('#reset').tap();await p.locator('#confirm-reset').tap();await p.goto(base+'#words/props');await p.locator('[data-word-room-root]').waitFor();eq(Object.hasOwn(await read(p),'wordRoom'),false,'reset restores a pure preview');
 }finally{await c.close();}
 // A script-held entry control behind the parent's recovery modal must be inert.
 const modalSeed=fixture();enterSoundMessages(modalSeed,{canExport:()=>true});modalSeed.wordRoom.soundMessages.active=false;
 ({c,p}=await setup(820,1000,modalSeed));try{
  await p.locator('.wr-grownups summary').tap();await p.locator('[data-wr-action=recover]').tap();const held=await read(p);
  await p.evaluate(()=>document.querySelector('[data-wrs-action=enter]').click());eq(await read(p),held,'entry behind parent modal is inert');
  await p.locator('[data-wr-action=cancel]').tap();await tap(p,'enter');ok(await p.locator('[data-wr-sounds-active]').isVisible(),'entry works after modal cancel');
 }finally{await c.close();}
 const leak=fixture();chooseWordRoomWord(leak,'sat',{canExport:()=>true});leak.wordRoom.gallery=['sat'];enterSoundMessages(leak,{canExport:()=>true});chooseSoundCase(leak,'start','listen',{canExport:()=>true});
 ({c,p}=await setup(820,1000,leak));try{await hidden(p,'sat');eq(await p.locator('.wr-gallery,.wr-waiting').count(),0,'target-bearing parent/gallery absent from active child');}finally{await c.close();}
 const alt=structuredClone(seed);alt.wordRoom.soundMessages.records.middle.source.right.art='future-prop';alt.wordRoom.soundMessages.records.middle.source.right.meaning='An earlier folding bed for the show.';alt.wordRoom.soundMessages.source.message.art='future-scene';alt.wordRoom.soundMessages.source.message.alt='An earlier theater prop corner.';
 ({c,p}=await setup(820,1000,alt));try{await tap(p,'picture');eq(await p.locator('.wrs-stage svg').getAttribute('aria-label'),"Picture unavailable. Read the card's meaning.");ok((await p.locator('.wrs-stage figcaption').innerText()).includes('earlier folding bed'),'unknown art keeps own meaning, not current picture');await tap(p,'message');ok((await p.locator('main').innerText()).includes('An earlier theater prop corner.'),'unknown message art retains own alternative');eq(await p.locator('.wrs-message-picture').count(),0);}finally{await c.close();}
 const broken=fixture();broken.wordRoom={version:99,earlier:['retain']};
 ({c,p}=await setup(820,1000,broken));try{eq((await read(p)).wordRoom,broken.wordRoom,'broken parent retained');eq(await p.locator('[data-wr-sounds-active]').count(),0);await p.goto(base+'#words');await p.locator('#main h1').waitFor();ok((await p.locator('#main').innerText()).includes('Word Garden'),'another room remains open');}finally{await c.close();}
 const panel=structuredClone(seed);panel.wordRoom.soundMessages.records.middle.page='contrast';
 ({c,p}=await setup(820,1000,panel));try{await hidden(p,'cot');eq((await read(p)).wordRoom.soundMessages,panel.wordRoom.soundMessages,'imported undisclosed panel never rewrites flags');await tap(p,'choose');await choose(p,'middle','listen');eq((await record(p)).page,'setup');}finally{await c.close();}
 // Real same-context tabs: stale local work must not replace the newer saved notebook.
 ({c,p}=await setup(820,1000,seed));try{
  const p2=await c.newPage();p2.on('pageerror',e=>errors.push(e.message));await p2.goto(base+'#words/props');await p2.locator('[data-wr-sounds-active]').waitFor();await letters(p2,'cot');
  const disk=()=>p.evaluate(()=>{const id=JSON.parse(localStorage.getItem('learning-garden-explorers')).activeId;return localStorage.getItem('number-garden-v1:'+id);});
  const newer=await disk();await p.locator('[data-save-warning]').waitFor();ok((await p.locator('[data-save-warning]').innerText()).length>0,'cross-tab conflict is explained');
  await tap(p,'keep');eq(await disk(),newer,'stale tab never overwrites newer disk work');eq((await record(p)).firstKept.slots,[null,null,null],'stale local work remains available');
  await p.goto(base+'#notes');await p.locator('#download').waitFor();const d=await Promise.all([p.waitForEvent('download'),p.locator('#download').tap()]).then(x=>x[0]);const file=`${out}/conflict-notes.json`;await d.saveAs(file);eq(JSON.parse(readFileSync(file,'utf8')).wordRoom.soundMessages.records.middle.firstKept.slots,[null,null,null],'conflict download retains this tab’s local work');
 }finally{await c.close();}
 const unknown=fixture();enterSoundMessages(unknown,{canExport:()=>true});unknown.wordRoom.soundMessages.v=9;const raw=structuredClone(unknown.wordRoom.soundMessages);
 ({c,p}=await setup(820,1000,unknown));try{ok(await p.locator('[data-wr-word=mat]').isVisible(),'unknown child does not hide old labels');await tap(p,'enter');eq((await read(p)).wordRoom.soundMessages,raw,'unknown child not replaced');}finally{await c.close();}
 await marketJourneys();
 await gardenJourneys();
 await deliveryJourneys();
 eq(errors,[],'no page errors');console.log(`Sound-changing Prop Box browser: ${n} assertions passed. Artifacts: ${out}`);
}finally{await b.close();}
