const I={
text:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="1.6"/><path d="M21 15l-5-5L5 21"/>',
audio:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
video:'<rect x="2" y="6" width="14" height="12" rx="3"/><path d="M16 10l6-3v10l-6-3"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
const svg=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.innerHTML=I[k];return s};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const $=id=>document.getElementById(id);

const M={
text:{n:'01',t:'Text Misinformation Detection',s:'Review headlines, articles, and social posts with an evidence-first workflow.',h:'Text to review',b:'Analyze text',inf:'Explainability — influential words',
 f:[['hl','text','News headline (optional)'],['body','area','Paste article text or a social media post…']],
 ex:'BREAKING: Scientists confirm that drinking hot lemon water cures all viral infections in 24 hours. Doctors do not want you to know this! Share before it gets deleted.',ask:'Assess this text for misinformation. In "influential", list the exact words or phrases from the text that most affected your verdict.'},
image:{n:'02',t:'Image Misinformation Detection',s:'Preview visual content and consider manipulation or missing context.',h:'Image to review',b:'Analyze image',inf:'Explainability — visual details',
 f:[['file','file','image/*'],['cap','text','Caption or claim attached to the image (optional)']],
 ask:'Assess the attached image for manipulation, AI generation, or missing or misleading context. In "influential", list visual details and what they suggest.'},
audio:{n:'03',t:'Audio Misinformation Detection',s:'Review an audio recording and its context before drawing conclusions.',h:'Recording to review',b:'Analyze recording',inf:'Explainability — influential phrases',
 f:[['file','file','audio/*'],['ctx','text','Who is speaking, when and where? (optional)'],['body','area','Paste a transcript, or choose an audio file above and it will be transcribed automatically…']],
 ex:'This is a leaked recording. The city water supply has been poisoned and officials are hiding it. Do not drink tap water and forward this to everyone you know.',ask:'The AI cannot hear audio. Assess this transcript for misinformation, fabrication or impersonation. In "influential", list exact phrases that most affected your verdict.'},
video:{n:'04',t:'Video Misinformation Detection',s:'Inspect a video locally and review selected frames in sequence.',h:'Video to review',b:'Analyze video',inf:'Explainability — frame review',
 f:[['file','file','video/*'],['cap','text','Caption or claim attached to the video (optional)']],
 ask:'These are 4 frames in order from one video. Assess for edits, manipulation, deepfake signs or misleading context. In "influential", reference frames as "Frame 1" to "Frame 4".'}};
const NAV=['home','text','image','audio','video','about'];
$('links').append(...NAV.map(k=>{const a=el('a',null,k[0].toUpperCase()+k.slice(1));a.href='#'+k;a.dataset.k=k;return a}));

const SCHEMA='Reply with JSON only: {"verdict":"likely_true|mixed|likely_false|unverifiable","confidence":0-100,"summary":"1-2 sentences","influential":[{"item":"...","why":"..."}],"evidence":["specific verification steps or source types to check"]}. Be evidence-first and calibrated. You cannot browse the web, so use "unverifiable" when facts cannot be judged from the content itself. Never claim certainty about manipulation from appearance alone. ';
const HK='veritas:hist';
const hget=()=>{try{return JSON.parse(localStorage.getItem(HK)||'[]')}catch(e){return[]}};
const hset=a=>{try{localStorage.setItem(HK,JSON.stringify(a))}catch(e){}};
const VL={likely_true:['Likely true','v-true'],mixed:['Mixed or missing context','v-mixed'],likely_false:['Likely false','v-false'],unverifiable:['Unverifiable','v-unk']};

function hero(c,home){const h=el('section','hero'+(home?' home':'')),w=el('div','wrap');h.append(w);return[h,w]}

function home(){
 const [h,w]=hero(0,1);
 w.append(el('h1','serif','Check what you read, see and hear before you share it.'),el('p',null,'Veritas AI reviews text, images, audio and video, then shows its classification, confidence and the evidence you should check.'));
 const m=el('main'),g=el('div','mods');
 Object.keys(M).forEach(k=>{const a=el('a','card mod');a.href='#'+k;const i=el('div','ic');i.append(svg(k));
  a.append(i,el('h2',null,M[k].t),el('span',null,M[k].s),el('em',null,'Open '+k+' module'));g.append(a)});
 const f=el('div','card');f.style.marginTop='28px';f.append(el('h2',null,'Every report includes'));const u=el('ul','inf');['A classification: likely true, mixed, likely false or unverifiable','A confidence estimate with the reasoning behind it','The words, phrases or details that drove the verdict','Concrete steps for checking primary sources'].forEach(t=>u.append(el('li',null,t)));f.append(u);m.append(g,f);return[h,m]}

function about(){
 const [h,w]=hero();w.append(el('h1','serif','About Veritas AI'),el('p',null,'A research interface for reviewing claims with an evidence-first workflow.'));
 const m=el('main'),c=el('div','card about');
 ['Each module sends only what you provide to an AI model when you press Analyze. Audio files are sent for transcription. Video frames are picked in your browser and sent as images; the video file itself is not uploaded.',
  'The AI cannot browse the web or listen to audio. It judges the content, wording and context you give it, and returns "unverifiable" when that is not enough.',
  'A verdict is an assessment, not proof. Use the evidence steps in each result to check primary sources before you share or act on a claim.'].forEach(t=>c.append(el('p',null,t)));
 m.append(c);return[h,m]}

async function frames(v,n){
 const wait=(ev,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>{v.removeEventListener(ev,ok);v.removeEventListener('error',bad);rej(new Error('The video could not be read. Try an MP4 or WebM file.'))},ms);
  const ok=()=>{clearTimeout(t);v.removeEventListener('error',bad);res()},bad=()=>{clearTimeout(t);v.removeEventListener(ev,ok);rej(new Error('The video could not be read. Try an MP4 or WebM file.'))};
  v.addEventListener(ev,ok,{once:true});v.addEventListener('error',bad,{once:true})});
 if(v.readyState<1)await wait('loadedmetadata',15000);
 if(!isFinite(v.duration)||v.duration<=0)throw new Error('The video has no readable duration.');
 const c=document.createElement('canvas'),w=Math.min(768,v.videoWidth||768);
 c.width=w;c.height=Math.round(w*(v.videoHeight||432)/(v.videoWidth||768));const o=[],d=v.duration;
 for(let i=0;i<n;i++){const p=wait('seeked',15000);v.currentTime=d*(i+.5)/n;await p;c.getContext('2d').drawImage(v,0,0,c.width,c.height);o.push(await new Promise(r=>c.toBlob(r,'image/jpeg',.8)))}
 return o}

function module(k){
 const c=M[k],[h,w]=hero(),row=el('div','row'),ic=el('div','ic');ic.append(svg(k));
 const tx=el('div');tx.append(el('div','eyebrow','MODULE '+c.n),el('h1','serif',c.t),el('p',null,c.s));row.append(ic,tx);w.append(row);
 const m=el('main'),st=el('div','stack');
 
 
 const form=el('div','card');form.append(el('h2',null,c.h));
 const R={};let pv;
 c.f.forEach(([id,type,ph])=>{
  if(type==='file'){const i=document.createElement('input');i.type='file';i.accept=ph;i.setAttribute('aria-label','Choose file');R.file=i;
   pv=el(k==='image'?'img':k==='video'?'video':'audio');if(k==='image'){pv.className='pv';pv.alt='Selected image preview'}else{pv.controls=true;if(k==='video'){pv.muted=true;pv.playsInline=true}}pv.hidden=true;
   i.onchange=()=>{const f=i.files[0];if(f){pv.src=URL.createObjectURL(f);pv.hidden=false}};form.append(i,pv)}
  else{const i=el(type==='area'?'textarea':'input');if(type!=='area')i.type='text';i.placeholder=ph;i.setAttribute('aria-label',ph);R[id]=i;form.append(i)}});
 const btn=el('button','btn',c.b),cnt=el('span','cnt','');
 if(R.body){cnt.textContent='0 characters';R.body.oninput=()=>cnt.textContent=R.body.value.length+' characters'}
 const acts=el('div','acts');acts.append(btn);
 if(c.ex){const eb=el('button','btn ghost','Try an example');eb.onclick=()=>{R.body.value=c.ex;R.body.dispatchEvent(new Event('input'))};acts.append(eb)}
 const cpy=el('button','btn ghost','Copy report');cpy.hidden=true;
 const cb=el('button','btn ghost','Clear');cb.onclick=()=>{Object.values(R).forEach(i=>{if(i.type==='file'){i.value='';pv.hidden=true}else i.value=''});cnt.textContent=R.body?'0 characters':'';reset();cpy.hidden=true};
 acts.append(cpy,cb,cnt);form.append(acts);
 form.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')btn.click()});
 const cl=el('div','card'),cf=el('div','card'),ex=el('div','card'),ev=el('div','card'),hc=el('div','card');let last=null;
 const body=(card,t,x)=>{card.replaceChildren(el('h3',null,t),el('p',null,x))};
 const reset=()=>{body(cl,'Classification','Run an analysis to see a verdict and summary.');body(cf,'Confidence','A confidence score appears after analysis.');body(ex,c.inf,'Influential details appear here after analysis.');body(ev,'Evidence verification','Steps for checking primary sources appear here after analysis.')};
 reset();
 const t2=el('div','two');t2.append(cl,cf);st.append(form,t2,ex,ev,hc);m.append(st);
 const renderHist=()=>{const a=hget().filter(x=>x.k===k);hc.replaceChildren(el('h3',null,'Recent checks'));
  if(!a.length){hc.append(el('p',null,'Checks you run in this browser are listed here.'));return}
  const u=el('ul','inf');a.slice(0,6).forEach(x=>{const li=el('li');li.append(el('b',null,x.l+' · '+x.n+'%'),document.createTextNode(x.s+' ('+x.d+')'));u.append(li)});
  const cx=el('button','btn ghost','Clear history');cx.style.marginTop='14px';cx.onclick=()=>{hset(hget().filter(x=>x.k!==k));renderHist()};hc.append(u,cx)};
 renderHist();
 cpy.onclick=async()=>{try{await navigator.clipboard.writeText(last)}catch(e){const t=document.createElement('textarea');t.value=last;document.body.append(t);t.select();try{document.execCommand('copy')}catch(_){}t.remove()}cpy.textContent='Copied';setTimeout(()=>cpy.textContent='Copy report',1500)};
 const A=x=>Array.isArray(x)?x:[];
 const done=(r,lbl,n)=>{const src=(R.body&&R.body.value.trim())||(R.file&&R.file.files[0]&&R.file.files[0].name)||'';
  last='VERITAS AI report: '+c.t+'\nVerdict: '+lbl+' ('+n+'% confidence)\n'+(r.summary||'')+'\n\n'+c.inf+':\n'+A(r.influential).map(x=>'- '+x.item+': '+x.why).join('\n')+'\n\nHow to verify:\n'+A(r.evidence).map(x=>'- '+x).join('\n')+'\n\nAI-assisted assessment, not proof.';
  cpy.hidden=false;const a=hget();a.unshift({k:k,l:lbl,n:n,s:src.slice(0,80)||'(no text)',d:new Date().toLocaleDateString()});hset(a.slice(0,30));renderHist()};
 const fail=x=>{const p=el('p','err',x);cl.replaceChildren(el('h3',null,'Classification'),p);btn.disabled=false};
 btn.onclick=async()=>{
  let q=SCHEMA+c.ask+'\n',imgs=[];
  if(k==='text'){if(!R.body.value.trim())return fail('Paste some text to analyze.');q+='Headline: '+(R.hl.value||'none')+'\nText:\n'+R.body.value}
  if(k==='image'){if(!R.file.files[0])return fail('Choose an image first.');imgs=[R.file.files[0]];q+='Attached claim: '+(R.cap.value||'none')}
  if(k==='audio'&&!R.body.value.trim()&&!R.file.files[0])return fail('Choose an audio file or paste a transcript.');
  if(k==='video'){if(!R.file.files[0])return fail('Choose a video first.');q+='Attached claim: '+(R.cap.value||'none')}
  btn.disabled=true;reset();body(cl,'Classification','Analyzing…');
  try{
   if(k==='video')imgs=await frames(pv,4);
   if(k==='audio'){if(!R.body.value.trim()){body(cl,'Classification','Transcribing audio…');const t=await transcribe(R.file.files[0]);if(!t)throw new Error('No speech was found in the recording.');R.body.value=t;R.body.dispatchEvent(new Event('input'))}
    q+='Context: '+(R.ctx.value||'none')+'\nTranscript:\n'+R.body.value}
   const r=await askAI(q,imgs),[lbl,vc]=VL[r.verdict]||VL.unverifiable;
   const v=el('div','verdict '+vc,lbl);cl.replaceChildren(el('h3',null,'Classification'),v,el('p',null,r.summary||''));
   const n=Math.max(0,Math.min(100,+r.confidence||0)),bar=el('div','bar'),b=el('b');b.style.width=n+'%';bar.append(b);
   cf.replaceChildren(el('h3',null,'Confidence'),el('div','verdict',n+'%'),bar,el('p',null,'Model-estimated, not a calibrated probability.'));
   const u=el('ul','inf');(Array.isArray(r.influential)?r.influential:[]).forEach(x=>{const li=el('li');li.append(el('b',null,String(x.item||'')),document.createTextNode(String(x.why||'')));u.append(li)});
   ex.replaceChildren(el('h3',null,c.inf));ex.append(u.children.length?u:el('p',null,'No influential details were reported.'));
   const e=el('ul','inf');(Array.isArray(r.evidence)?r.evidence:[]).forEach(x=>e.append(el('li',null,String(x))));
   ev.replaceChildren(el('h3',null,'Evidence verification'));ev.append(e.children.length?e:el('p',null,'No verification steps were reported.'));done(r,lbl,n);
   btn.disabled=false;
  }catch(e){if(e&&e.message==='NOKEY'){fail('Add an API key in AI settings to run an analysis.');openSettings()}else fail('Analysis failed: '+((e&&e.message)||'try again.'))}};
 return[h,m]}

function route(){
 const k=location.hash.slice(1),p=NAV.includes(k)?k:'home',app=$('app');
 const [h,m]=p==='home'?home():p==='about'?about():module(p);
 app.replaceChildren(h,m);window.scrollTo(0,0);
 document.querySelectorAll('#links a').forEach(a=>a.dataset.k===p?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=(p==='home'?'':M[p]?M[p].t+' – ':p==='about'?'About – ':'')+'Veritas AI'}
addEventListener('hashchange',route);route();
