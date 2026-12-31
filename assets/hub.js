(function(){
'use strict';
const host=document.getElementById('garage-hub');
const root=host.attachShadow({mode:'open'});
const $=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
root.innerHTML = `<link rel="stylesheet" href="./assets/hub.css">
<header><div class="wrap top">
<button class="brand" id="home" aria-label="Show all projects"><img src="./assets/garage/patch.webp" alt=""><span><strong>LLamas<b>Garage</b></strong><small>FULL CHAIN · BAY NAV</small></span></button>
<button id="browse" aria-controls="board" aria-expanded="true"><i data-i="grid"></i>Browse<i data-i="down"></i></button>
<nav class="group" aria-label="Filter projects"><button data-group="vehicles">Vehicles</button><button data-group="bench">Bench</button><button data-group="shop">Shop</button></nav>
<label class="find"><i data-i="search"></i><input type="search" id="search" placeholder="Search vehicles, tools, and guides" aria-label="Search all projects" autocomplete="off"><kbd>/</kbd></label>
<button id="saved" aria-label="Saved projects"><i data-i="mark"></i><span>Saved</span></button></div></header>
<nav id="board" aria-label="Project directory"><div class="wrap" id="items"></div></nav>
<section class="profile" id="profile"><div class="wrap vehicle">
<div class="copy"><div class="kicker">Vehicle profile<svg class="circuit" viewBox="0 0 110 24" fill="none" stroke-width="2"><path stroke="#ff952e" d="M1 20h22V6h21m-31-5 6 10h-5l6 9"/><circle cx="44" cy="6" r="3" fill="#ff952e"/><path d="M54 4h27v14h24" stroke="#bcdd43"/><circle cx="105" cy="18" r="3" fill="#bcdd43"/></svg></div>
<div class="headline" role="heading" aria-level="1"></div><div class="spec"></div></div>
<button class="open-art" type="button" aria-haspopup="dialog">
  <img class="truck" alt="" fetchpriority="high">
  <svg class="expand" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg>
</button></div></section>
<dialog id="artwork" aria-labelledby="art-title">
  <div><strong id="art-title"></strong><button type="button" aria-label="Close illustration" autofocus><i data-i="close"></i></button></div>
  <img alt="">
</dialog>
`;
const paths={grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',mark:'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5-7 5Z',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',down:'M5 9l7 7 7-7',close:'M5 5l14 14M19 5 5 19',vehicles:'M3 11l2-5q0-1 2-1h10q2 0 2 1l2 5m-18 0h18l1 2v6h-3v-2H5v2H2v-6ZM5 14h2m10 0h2',bench:'M14 1 3 14h8l-1 9 11-13h-8z',shop:'M9 7V4h6v3M2 7h20v13H2zM2 12h20M8 11v3m8-3v3',web:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',download:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',arrow:'M3 12h18m-7-7 7 7-7 7'};
const icon=n=>'<svg class="'+n+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>';
all('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
const profile=window.activeVehicleProfile;
const current=profile.id;
const vehicles=[
 ['2012 · Dodge','Grand Caravan','Electrical lab','dodge-grand-caravan-2012','dodge','Interactive electrical lab'],
 ['2004 · Jeep','Grand Cherokee','Window checklist','jeep-grand-cherokee-2004','jeep','Window checks · Case log'],
 ['1994 · Mazda','B4000','Case log','mazda-b4000-1994','mazda','Cab Plus · 4.0L V6 · RWD'],
 ['2012 · Chevy','Equinox','Case log','chevy-equinox-2012','chevy','Case log · Troubleshooting'],
 ['2005 · Ford','F-150','Regular Cab','ford-f150-2005','ford','4.6L V8 · RWD · Regular Cab','F150'],
 ['2011 · Kia','Sorento','Shift lock','kia-sorento-2011','kia','Shift lock · Case log']
];
const data={
 vehicles,
 bench:[
  ['Ohm · Watt','Electrical Formulas','Ohm’s law, Watt’s law, wheel, PNG, Web, calculator','formulas','./bench/formulas.html'],
  ['Windows','Command Reference','Commands & diagnostics','commands'],
  ['Measure','Unit Converter','Length, torque & temperature','units'],
  ['Errand','Store Run','Shopping checklist','store'],
  ['Calculate','Ohm’s Law','Volts, amps, ohms & watts','ohm'],
  ['Display','LED Test Sheet','LG backlight checks · PDF','led','./bench/lg-led.pdf'],
  ['Display','TV Backlight Guide','LED strip test sheet · PNG','backlight','./bench/backlight.png'],
  ['Dodge','TIPM Fuse Reference','Grand Caravan · PDF','tipm','./assets/docs/2012-dodge-grand-caravan-tipm-reference.pdf'],
  ['Jeep','Window Checklist','Grand Cherokee · PDF','windows','./assets/docs/2004-Jeep-Laredo-Windows.pdf'],
  ['Kia','Shift Lock Checks','Sorento · PDF','shift','./assets/docs/2011-Sorento-shift-lock.pdf']
 ],
 shop:[
  ['Audio','Audio Visualizer','Live spectrum · Local audio','audio'],
  ['Table','C-Table','Interactive 3D editor','table','./shop/table/index.html'],
  ['Display','Screen Test','Pixel & color check','screen'],
  ['Sound','Soundboard','Nine pads · Local clips','sound'],
  ['Build','PC Parts Compare','Side-by-side build costs','parts'],
  ['Clock','Shop Timer','Countdown & stopwatch','timer'],
  ['Projects','Project Index','Desktop apps & private projects','projects'],
  ['Notes','Garage Notes','Notes saved in this browser','notes'],
  ['Practice','Electrical Quiz','Grand Caravan lab','quiz','./quiz.html'],
  ['Learn','Diagnostic Walkthrough','Starting & instrument cluster','diagnose','./diagnostic-walkthrough.html']
 ]
};
const row=vehicles.find(v=>v[3]===current)||vehicles[0];
const title=row[0].replace(' · ',' ')+' '+row[1];
$('.headline').textContent=title;
$('.spec').textContent=row[5];
const artURL=key=>'./assets/garage/'+key+'.webp';
$('.truck').src=artURL(row[4]);
$('.truck').alt=title+' illustration';
const artwork=$('#artwork');
$('.open-art').setAttribute('aria-label','Enlarge '+title+' illustration');
$('.open-art').onclick=()=>{
  $('#art-title').textContent=title;
  $('#artwork img').src=$('.truck').src;
  $('#artwork img').alt=$('.truck').alt;
  artwork.showModal();
};
$('#artwork button').onclick=()=>artwork.close();
artwork.onclick=e=>{if(e.target===artwork)artwork.close()};
const garageLink=document.querySelector('.garage-brand');
garageLink.href='#garage-hub';
garageLink.setAttribute('aria-label','Browse all projects');
garageLink.querySelector('span').textContent='Browse';
const board=$('#board'),items=$('#items'),search=$('#search');
const storage='llamasgarage:saved:v1',pins=new Set();
try{JSON.parse(localStorage.getItem(storage)||'[]').forEach(id=>pins.add(id))}catch{}
let mode='all',volatile=false;
function card(group,[tag,name,desc,id,path]){
 const active=group==='vehicles'&&id===current, pinned=pins.has(id);
 const href=group==='vehicles'?'#vehicle='+id:path||'./tools.html?vehicle='+current+'#'+id;
 const node=document.createElement('article');
 node.className='card'+(active?' current':'');
 node.innerHTML='<span class="tag"></span><a class="title"></a><span class="description"></span><button class="pin">'+icon('mark')+'</button>';
 const [label,link,description,button]=node.children;
 label.textContent=tag;
 link.textContent=name;link.href=href;
 if(group==='vehicles'){
   const art=document.createElement('img');
   art.className='vehicle-art';
   art.alt='';
   art.src=artURL(path);
   art.decoding='async';
   link.setAttribute('aria-label',tag.replace(' · ',' ')+' '+name);
   label.after(art);
 }
 if(active)link.setAttribute('aria-current','page');
 description.textContent=desc+(active?' · You are here':'');
 if(id==='formulas'){
   description.className='formats';
   description.innerHTML='<a href="./bench/formulas.html">'+icon('web')+'Web</a><a download href="./bench/electrical-formulas.png">'+icon('download')+'PNG</a><a href="./tools.html#ohm">Calc</a>';
 }
 button.dataset.pin=id;button.classList.toggle('on',pinned);
 button.title=(pinned?'Unsave ':'Save ')+name;
 button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(pinned));
 return node;
}
function render(){
 const q=search.value.trim().toLowerCase(),filtered=mode!=='all'||q;
 const sections=document.createDocumentFragment();
 let count=0;
 for(const [group,list] of Object.entries(data)){
   if(!['all','saved','catalog',group].includes(mode))continue;
   const source=group==='shop'&&filtered?[...list,...window.garageProjects.list().map(({name,description,id})=>['My project',name,description||'Saved on this device','project-'+id,'./tools.html?vehicle='+current+'&project='+id+'#projects'])]:list;
   const rows=source.filter(r=>(mode!=='saved'||pins.has(r[3]))&&q.split(/\s+/).every(word=>(group+' '+r.join(' ')).toLowerCase().includes(word)));
   if(!rows.length)continue;
   count+=rows.length;
   const section=document.createElement('section');section.className='lane '+group;
   const captions={vehicles:'Vehicle guides',bench:'Quick references',shop:'Tools & apps'};
   section.innerHTML='<h2>'+icon(group)+'<span class="caps">'+group+'</span><small>'+captions[group]+'</small></h2><div class="cards"></div>';
   const cards=section.lastChild;
   for(const r of rows.slice(0,filtered?rows.length:{vehicles:vehicles.length,bench:4,shop:7}[group]))cards.append(card(group,r));
   if(!filtered&&group==='shop')cards.insertAdjacentHTML('beforeend','<article class="card more"><span class="tag">More</span><button class="title" data-all>View all projects '+icon('arrow')+'</button><span class="description">Guides, converters, notes & more</span></article>');
   sections.append(section);
 }
 items.replaceChildren();
 if(filtered){
   const msg=count?count+(mode==='saved'?' saved':'')+(count===1?' project':' projects'):mode==='saved'?'Bookmark a card to save it here.':'No matches. Try a year, model or tool name.';
   items.innerHTML='<div class="status"><span role="status">'+msg+(volatile?' · Session only':'')+'</span><button data-home>All bays</button></div>';
 }
 items.append(sections);
 all('[data-group],#saved').forEach(el=>{const on=mode===(el.dataset.group||'saved')&&!board.hidden;el.classList.toggle('on',on);el.setAttribute('aria-pressed',String(on))});
 $('#browse').setAttribute('aria-expanded',String(!board.hidden));
}
function top(){window.scrollTo({top:0,behavior:'instant'})}
function show(next='all',open=true){mode=next;board.hidden=!open;search.value='';render();top()}
$('#browse').onclick=()=>show('all',board.hidden);
$('#home').onclick=()=>show();
garageLink.onclick=e=>{e.preventDefault();show();$('#browse').focus({preventScroll:true})};
$('#saved').onclick=()=>show(mode==='saved'?'all':'saved');
all('[data-group]').forEach(b=>b.onclick=()=>show(mode===b.dataset.group?'all':b.dataset.group));
search.oninput=()=>{board.hidden=false;mode='all';render();top()};
search.onkeydown=e=>{if(e.key==='Enter')items.querySelector('.title')?.click()};
document.addEventListener('keydown',e=>{
 if(artwork.open)return;
 const t=e.composedPath()[0];
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!t.matches('input,textarea,select,[contenteditable]')&&!document.querySelector('dialog[open]')){
   e.preventDefault();show();search.focus({preventScroll:true});
 }
 if(e.key==='Escape'&&root.activeElement){
   e.preventDefault();show('all',!!search.value||mode!=='all');$('#browse').focus();
 }
});
items.onclick=e=>{
 const a=e.target.closest('a');
 if(a&&a.hash==='#vehicle='+current&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
   e.preventDefault();show('all',false);
   if(location.hash!==a.hash)location.hash=a.hash;
   else document.getElementById('overview').scrollIntoView({block:'start'});
   return;
 }
 const b=e.target.closest('button');if(!b)return;
 const id=b.dataset.pin;
 if(id){
   pins.has(id)?pins.delete(id):pins.add(id);
   try{localStorage.setItem(storage,JSON.stringify([...pins]))}catch{volatile=true}
   render();(items.querySelector('[data-pin="'+id+'"]')||$('#saved')).focus({preventScroll:true});return;
 }
 if(b.hasAttribute('data-home'))show();
 if(b.hasAttribute('data-all'))show('catalog');
};
board.hidden=matchMedia('(max-width:730px)').matches||/section=|^#(walk-|fuse-|guide-)/.test(location.hash);
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
window.addEventListener('storage',e=>{if(e.key==='llamasgarage:my-projects:v1')render()});
render();
document.documentElement.classList.add('hub-on');

})();
