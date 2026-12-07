const API_BASE='https://gbest-d1-test.geecreative246.workers.dev';
const langBtn=document.getElementById('langBtn');let lang='en';
if(langBtn)langBtn.addEventListener('click',()=>{lang=lang==='en'?'ha':'en';document.documentElement.lang=lang;document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset[lang]);langBtn.textContent=lang==='en'?'HAUSA':'ENGLISH';const search=document.getElementById('search');if(search)search.placeholder=lang==='en'?'Search songs or artists…':'Nemi waƙa ko mawaƙi…'});
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
const search=document.getElementById('search');let allTracks=[];
function renderTracks(items){
 const root=document.getElementById('tracks');if(!root)return;root.innerHTML='';
 if(!items.length){const empty=document.createElement('div');empty.className='empty';const icon=document.createElement('span');icon.textContent='♫';const h=document.createElement('h3');h.textContent=lang==='ha'?'Ba a saka waƙoƙi ba tukuna':'No songs published yet';const p=document.createElement('p');p.textContent=lang==='ha'?'Sabbin waƙoƙi za su bayyana nan idan an wallafa su.':'New tracks will appear here when published.';empty.append(icon,h,p);root.append(empty);return;}
 items.forEach(song=>{
  const card=document.createElement('article');card.className='track';
  const cover=document.createElement('div');cover.className='cover';
  if(song.cover_url){cover.style.backgroundImage='url("'+song.cover_url.replace(/"/g,'%22')+'")';cover.style.backgroundSize='cover';cover.style.backgroundPosition='center'}else cover.textContent='♫';
  const title=document.createElement('h3');title.textContent=song.title;
  const meta=document.createElement('p');meta.textContent=(song.artist||'G-Creative')+' • '+(song.genre||'Music');
  const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=song.audio_url||song.audio_key||'';
  const download=document.createElement('a');download.className='download';download.href=API_BASE+'/api/download/'+encodeURIComponent(song.id);download.textContent=lang==='ha'?'Sauke waƙa':'Download';download.setAttribute('aria-label',(lang==='ha'?'Sauke waƙar ':'Download ')+song.title);
  card.append(cover,title,meta,audio,download);root.append(card);
 });
}
async function loadPublicTracks(){
 const root=document.getElementById('tracks');if(root){root.innerHTML='<div class="empty"><span>♫</span><h3>Loading music…</h3><p>Please wait.</p></div>'}
 try{
  const response=await fetch(API_BASE+'/api/songs',{headers:{'Accept':'application/json'}});
  if(!response.ok)throw new Error('API request failed ('+response.status+')');
  const payload=await response.json();if(!payload.ok)throw new Error(payload.error||'Could not load music');
  allTracks=(payload.songs||[]).map(song=>({...song,audio_url:song.audio_url||song.audio_key,cover_url:song.cover_url||song.cover_key||null}));
  renderTracks(allTracks);
 }catch(error){console.error('Music library:',error);if(root){root.innerHTML='';const box=document.createElement('div');box.className='empty';const h=document.createElement('h3');h.textContent=lang==='ha'?'An kasa loda waƙoƙi':'Music is temporarily unavailable';const p=document.createElement('p');p.textContent=lang==='ha'?'A sake gwadawa nan gaba.':'Please try again shortly.';box.append(h,p);root.append(box)}}
}
if(search)search.addEventListener('input',()=>{const q=search.value.toLowerCase().trim();renderTracks(allTracks.filter(s=>(s.title+' '+(s.artist||'')+' '+(s.genre||'')).toLowerCase().includes(q)))});
loadPublicTracks();