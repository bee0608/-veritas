// Provider layer: Anthropic and any OpenAI-compatible API, called straight from the browser.
const SK='veritas:ai';
const DEF={provider:'openai',key:'',model:'',base:''};
const PX=((window.VERITAS&&window.VERITAS.proxy)||'').replace(/\/$/,'');
function getCfg(){
 if(PX)return{provider:'openai',key:'',base:PX,model:(window.VERITAS&&window.VERITAS.model)||'gpt-4o-mini'};
 try{return Object.assign({},DEF,JSON.parse(localStorage.getItem(SK)||'{}'))}catch(e){return Object.assign({},DEF)}}
function setCfg(c){try{localStorage.setItem(SK,JSON.stringify(c))}catch(e){}}
const toB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result.split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});
function parseJSON(t){t=String(t).replace(/```json|```/g,'').trim();const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<0)throw new Error('The AI did not return a structured result.');return JSON.parse(t.slice(a,b+1))}

// Re-encode any image as a JPEG of at most 1568px so every provider accepts it (HEIC, BMP, huge files).
async function prepImg(b){
 let bm;try{bm=await createImageBitmap(b)}catch(e){throw new Error('This image format cannot be read by your browser. Try a JPEG or PNG file.')}
 const sc=Math.min(1,1568/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
 c.width=Math.max(1,Math.round(bm.width*sc));c.height=Math.max(1,Math.round(bm.height*sc));
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);
 if(bm.close)bm.close();
 return new Promise((res,rej)=>c.toBlob(o=>o?res(o):rej(new Error('Could not process the image.')),'image/jpeg',.85))}
async function post(url,headers,body){
 let r;try{r=await fetch(url,{method:'POST',headers,body:JSON.stringify(body)})}catch(e){throw new Error('Could not reach the AI provider. Check your internet connection, the base URL and, for local models, the CORS setting.')}
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok)throw new Error((j&&j.error&&(j.error.message||j.error))||r.statusText||('HTTP '+r.status));
 return j}

// Speech to text (OpenAI Whisper). Works with OpenAI directly or through the proxy.
async function transcribe(file){
 const c=getCfg();
 if(c.provider!=='openai')throw new Error('Audio transcription needs the OpenAI provider. Switch the provider in AI settings, or paste a transcript.');
 if(!c.key&&!c.base)throw new Error('NOKEY');
 if(file.size>25*1024*1024)throw new Error('Audio files must be under 25 MB.');
 const f=new FormData();f.append('file',file,file.name||'audio');f.append('model','whisper-1');
 const h={};if(c.key)h.authorization='Bearer '+c.key;
 let r;try{r=await fetch((c.base||'https://api.openai.com/v1').replace(/\/$/,'')+'/audio/transcriptions',{method:'POST',headers:h,body:f})}catch(e){throw new Error('Could not reach the AI provider for transcription.')}
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok)throw new Error((j&&j.error&&(j.error.message||j.error))||r.statusText||('HTTP '+r.status));
 return String(j.text||'').trim()}

async function askAI(prompt,imgs){
 const c=getCfg();
 const prepped=await Promise.all((imgs||[]).map(prepImg));
 const imgData=await Promise.all(prepped.map(async b=>({type:'image/jpeg',data:await toB64(b)})));
 if(c.provider==='anthropic'){
  if(!c.key)throw new Error('NOKEY');
  const content=imgData.map(i=>({type:'image',source:{type:'base64',media_type:i.type,data:i.data}})).concat([{type:'text',text:prompt}]);
  const j=await post((c.base||'https://api.anthropic.com').replace(/\/$/,'')+'/v1/messages',
   {'content-type':'application/json','x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
   {model:c.model||'claude-sonnet-5-5',max_tokens:1500,messages:[{role:'user',content}]});
  return parseJSON((j.content||[]).map(x=>x.text||'').join(''));
 }
 const base=(c.base||'https://api.openai.com/v1').replace(/\/$/,'');
 if(!c.key&&!c.base)throw new Error('NOKEY');
 const content=[{type:'text',text:prompt}].concat(imgData.map(i=>({type:'image_url',image_url:{url:'data:'+i.type+';base64,'+i.data}})));
 const h={'content-type':'application/json'};if(c.key)h.authorization='Bearer '+c.key;
 const j=await post(base+'/chat/completions',h,{model:c.model||'gpt-4o-mini',messages:[{role:'user',content}]});
 const m=j.choices&&j.choices[0]&&j.choices[0].message;
 return parseJSON(Array.isArray(m&&m.content)?m.content.map(x=>x.text||'').join(''):(m&&m.content)||'');
}

// Settings dialog
const $a=id=>document.getElementById(id);
function syncPlaceholders(){const o=$a('aiProv').value==='openai';
 $a('aiModel').placeholder=o?'gpt-4o-mini':'claude-sonnet-5-5';
 $a('aiBase').placeholder=o?'https://api.openai.com/v1':'https://api.anthropic.com'}
function openSettings(){const c=getCfg();$a('aiProv').value=c.provider;$a('aiKey').value=c.key;$a('aiModel').value=c.model;$a('aiBase').value=c.base;syncPlaceholders();$a('aiDlg').showModal()}
$a('aiBtn').onclick=openSettings;
if(PX)$a('aiBtn').hidden=true;
$a('aiProv').onchange=syncPlaceholders;
$a('aiClose').onclick=()=>$a('aiDlg').close();
$a('aiSave').onclick=()=>{setCfg({provider:$a('aiProv').value,key:$a('aiKey').value.trim(),model:$a('aiModel').value.trim(),base:$a('aiBase').value.trim()});$a('aiDlg').close()};
