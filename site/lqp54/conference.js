const root=document.documentElement, media=matchMedia('(prefers-color-scheme: dark)');
let preference='system',text;
try{preference=localStorage.getItem('lqp-appearance')||'system'}catch{}
function theme(){const dark=preference==='dark'||(preference==='system'&&media.matches);root.dataset.mode=dark?'dark':'light';const button=document.querySelector('#theme');button.textContent=dark?'☀':'☾';button.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`)}
theme();media.addEventListener('change',theme);
document.querySelector('#theme').onclick=()=>{preference=root.dataset.mode==='dark'?'light':'dark';try{localStorage.setItem('lqp-appearance',preference)}catch{}theme()};
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inline(value){let output='',start=0;for(const m of value.matchAll(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\.\.\/[^\s)]*)\)/g)){output+=escape(value.slice(start,m.index))+`<a href="${escape(m[2])}">${escape(m[1])}</a>`;start=m.index+m[0].length}return output+escape(value.slice(start))}
const copy=key=>escape(text[key]);
function body(key){return text[key].split(/\n\s*\n/).filter(Boolean).map(block=>block.startsWith('### ')?`<h2>${inline(block.slice(4))}</h2>`:block.startsWith('- ')?'<ul>'+block.split(/\n(?=- )/).map(line=>`<li>${inline(line.slice(2))}</li>`).join('')+'</ul>':`<p>${inline(block.replace(/\n/g,' '))}</p>`).join('')}
// Optional overview banner, configured in site-text.md.
function headerImage(){
 const source=(text['header-image']||'').trim();
 if(!source)return '';
 let url;try{url=new URL(source,location.href)}catch{return ''}
 if(!['http:','https:'].includes(url.protocol))return '';
 const caption=[text['header-caption'],text['header-credit']].filter(Boolean).map(inline).join(' · ');
 return `<figure class="conference-banner"><img src="${escape(url.href)}" alt="${escape(text['header-image-alt']||'')}" decoding="async">${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
}
function render(){if(!text)return;let route=location.hash.slice(1)||'home';if(!['home','programme','practical'].includes(route))route='home';
 const logo=document.querySelector('.brand-mark').outerHTML.replace('class="brand-mark"','class="logo"');
 document.querySelector('main').innerHTML=`<div class="hero conference-hero"><span class="eyebrow">${copy('home-kicker')}</span><h1>${copy('home-title')}</h1><p>${copy('home-subtitle')}</p>${logo}</div><div class="bands" aria-hidden="true"><i></i><i></i><i></i></div><nav class="workshop-navigation" aria-label="LQP54 navigation">${[['home','overview-label','apply-talk-label','apply-talk-message','apply-talk-close'],['programme','programme-title'],['practical','practical-title']].map(([page,key])=>`<a href="#${page}"${route===page?' aria-current="page"':''}>${copy(key)}</a>`).join('')}<button class="apply-talk" data-apply-talk>${copy('apply-talk-label')} <span aria-hidden="true">→</span></button></nav>${route==='home'?headerImage():''}<div class="conference-layout"><article class="conference-copy">${body(route+'-body')}${route==='home'?`<section class="organisers" aria-labelledby="organisers-title"><h2 id="organisers-title">${copy('organisers-title')}</h2>${body('organisers-list')}</section>`:''}${route==='home'?`<p class="notice">${copy('announcement')}</p><div class="conference-actions"><a class="primary" href="#programme">Programme →</a><a href="#practical">Practical information →</a></div>`:''}</article><aside><section class="panel"><h2>${copy('facts-title')}</h2><dl class="conference-facts"><dt>Where</dt><dd>${copy('location')}</dd><dt>When</dt><dd>${copy('season')}</dd><dt>Exact dates</dt><dd>${copy('dates')}</dd></dl><button class="apply-talk" data-apply-talk>${copy('apply-talk-label')} <span aria-hidden="true">→</span></button></section><section class="panel green"><h2>${copy('series-title')}</h2><p>${copy('series-description')}</p><a href="../">Explore the archive →</a></section></aside></div><dialog id="talk-application" aria-labelledby="talk-application-title"><form method="dialog"><button class="close" aria-label="Close">×</button><h2 id="talk-application-title">${copy('apply-talk-label')}</h2><p>${copy('apply-talk-message')}</p><button class="primary">${copy('apply-talk-close')}</button></form></dialog>`;
 document.querySelectorAll('[data-apply-talk]').forEach(button=>button.onclick=()=>document.querySelector('#talk-application').showModal());
 document.title=(route==='home'?'LQP54':text[route+'-title']+' · LQP54')+' · Erlangen 2027';window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
async function load(){try{const response=await fetch('site-text.md',{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);text={};let key;for(const line of (await response.text()).replace(/\r/g,'').split('\n')){const m=line.match(/^## ([a-z][a-z0-9-]*)\s*$/);if(m){key=m[1];if(Object.hasOwn(text,key))throw Error('Duplicate text key: '+key);text[key]=''}else if(key)text[key]+=line+'\n'}for(const key of Object.keys(text))text[key]=text[key].trim();for(const key of ['home-title','home-subtitle','home-kicker','home-body','programme-title','programme-subtitle','programme-body','practical-title','practical-subtitle','practical-body','announcement','facts-title','location','season','dates','series-title','series-description','organisers-title','organisers-list','overview-label','apply-talk-label','apply-talk-message','apply-talk-close'])if(!Object.hasOwn(text,key))throw Error('Missing text key: '+key);render()}catch(error){document.querySelector('main').innerHTML='<p role="alert">Workshop information could not be loaded. Please reload the page.</p>';console.error(error)}}load();

// Shared navigation and preview dialog retain the Crossroads wording.
document.querySelector('#login').onclick=()=>document.querySelector('#demo').showModal();
async function loadCrossroadsCopy(){
 try{
  const response=await fetch('../lqp2-preview/site-text.md',{cache:'no-cache'});
  if(!response.ok)return;
  const markdown=await response.text(), shared={};let key;
  for(const line of markdown.replace(/\r/g,'').split('\n')){const match=line.match(/^## ([a-z][a-z0-9-]*)\s*$/);if(match){key=match[1];shared[key]=''}else if(key)shared[key]+=line+'\n'}
  document.querySelectorAll('[data-copy]').forEach(node=>{if(Object.hasOwn(shared,node.dataset.copy))node.textContent=shared[node.dataset.copy].trim()});
 }catch(error){console.warn('Using default Crossroads header labels',error)}
}
loadCrossroadsCopy();
