// Approximate city centres, never personal addresses. Counts refer to verified directory locations.
function mountPeopleMap(root,people,onSelect){
 const coords={"Kongsberg":[9.65,59.67],"Leiden":[4.49,52.16],"Sharjah":[55.4,25.35],"Berlin":[13.405, 52.52],"Bonn":[7.1, 50.74],"Potsdam":[13.06, 52.4],"Prague":[14.42, 50.08],"Pisa":[10.4, 43.72],"London":[-0.13, 51.51],"Trieste":[13.77, 45.65],"Utrecht":[5.12, 52.09],"Vancouver":[-123.12, 49.28],"Sydney":[151.21, -33.87],"Fukuoka":[130.4, 33.59],"Shadadiya, Kuwait":[47.92, 29.28],'Bariloche':[-71.31,-41.13],'Budapest':[19.04,47.50],'Cambridge, MA':[-71.11,42.37],'Canberra':[149.13,-35.28],'Cardiff':[-3.18,51.48],'Chicago':[-87.63,41.88],'Erlangen':[11.01,49.59],'Genoa':[8.95,44.41],'Göttingen':[9.94,51.53],'Hamburg':[9.99,53.55],'Leipzig':[12.37,51.34],'Nijmegen':[5.85,51.84],'Pavia':[9.16,45.18],'Poznań':[16.93,52.41],'Rome':[12.50,41.90],'São Paulo':[-46.63,-23.55],'Tokyo':[139.69,35.68],'Trento':[11.12,46.07],'Vienna':[16.37,48.21],'Warsaw':[21.01,52.23],'York':[-1.08,53.96]};
 Object.assign(coords,{"Merseburg": [11.99, 51.35], "Cambridge": [0.12, 52.2], "Beijing": [116.4, 39.9], "Waterloo": [-80.52, 43.46], "Milan": [9.19, 45.46], "Southampton": [-1.4, 50.91], "Zurich": [8.54, 47.38], "Paderborn": [8.75, 51.72], "Budapest": [19.04, 47.5], "Copenhagen": [12.57, 55.68], "Espoo": [24.66, 60.21], "Vienna": [16.37, 48.21], "Bologna": [11.34, 44.49], "Rijeka": [14.44, 45.33], "Boulder": [-105.27, 40.02], "Hannover": [9.73, 52.37], "Utrecht": [5.12, 52.09], "Basel": [7.59, 47.56], "Buffalo": [-78.88, 42.89], "Angers": [-0.55, 47.47], "Genoa": [8.95, 44.41], "Stockholm": [18.07, 59.33], "Istanbul": [28.98, 41.01], "Warsaw": [21.01, 52.23], "Princeton": [-74.67, 40.36], "Rome": [12.5, 41.9], "Geneva": [6.14, 46.2], "Trento": [11.12, 46.07], "Trieste": [13.77, 45.65], "Strasbourg": [7.75, 48.58], "London": [-0.13, 51.51], "São Paulo": [-46.63, -23.55]});
 Object.assign(coords,{"Athens": [23.73, 37.98], "Metz": [6.18, 49.12], "Freiburg": [7.85, 48.0], "Jena": [11.59, 50.93], "Krak\u00f3w": [19.94, 50.06], "Lancaster": [-2.8, 54.05], "New Brunswick": [-74.45, 40.49], "Oxford": [-1.26, 51.75], "Santo Andr\u00e9": [-46.54, -23.66], "Sofia": [23.32, 42.7], "Tartu": [26.73, 58.38], "W\u00fcrzburg": [9.94, 49.79], "New Haven": [-72.93, 41.31], "Ghent": [3.72, 51.05]});
 Object.assign(coords,{"Ottawa": [-75.7, 45.42], "Rende": [16.18, 39.33], "Lyon": [4.84, 45.76], "Paris": [2.35, 48.86], "Belgrade": [20.46, 44.82], "Delft": [4.36, 52.01], "Kiel": [10.12, 54.32], "Pune": [73.86, 18.52], "Cachoeira do Sul": [-52.9, -30.04], "Wroc\u0142aw": [17.04, 51.11], "Buenos Aires": [-58.38, -34.6], "San Jos\u00e9": [-84.09, 9.93]});
 Object.assign(coords,{"Columbus, OH":[-82.999,39.962],"Orsay":[2.187,48.699],"Munich":[11.582,48.135]});
 Object.assign(coords,{"Lausanne":[6.632,46.520],"Gainesville":[-82.325,29.652],"London, Ontario":[-81.246,42.984]});
 Object.assign(coords,{"Riverside":[-117.396,33.953],"Leganés":[-3.764,40.327],"Como":[9.085,45.808],"Juiz de Fora":[-43.35,-21.76],"Namur":[4.867,50.467]});
 Object.assign(coords,{"Troy":[-85.970,31.809],"Wuhan":[114.305,30.593],"São Carlos":[-47.891,-22.018],"Palaiseau":[2.246,48.714]});
 Object.assign(coords,{"Lawrence, KS":[-95.235,38.972],"Tübingen":[9.058,48.521],"Edinburgh":[-3.188,55.953]});
 Object.assign(coords,{"Kyoto":[135.769,35.011]});
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const groups=Object.entries(coords).map(([city,coordinates])=>({city,coordinates,people:people.filter(p=>p[1]===city)})).filter(g=>g.people.length);
 let region='world',query='',selectedCity='',land,europeLand,displayed=[];
 root.innerHTML=`<div class="people-map-toolbar"><div class="map-views" role="group" aria-label="Directory map view"><button data-region="world" aria-pressed="true">World</button><button data-region="europe" aria-pressed="false">Europe</button></div><span class="map-summary">${groups.length} cities · ${groups.reduce((n,g)=>n+g.people.length,0)} people mapped</span><button class="map-reset" hidden>Show all people</button></div><div class="people-map-canvas" aria-busy="true"><p>Loading locations…</p></div><div class="people-map-caption"><span>Choose a city to filter the directory. Larger circles indicate more people with verified affiliations.</span><span class="map-selection" role="status">No location selected</span></div><p class="people-map-credit">Approximate city centres · institutional locations. Map: <a href="https://www.naturalearthdata.com/">Natural Earth</a> (public domain). <span class="map-swipe">Drag to pan · scroll or pinch to zoom · click a cluster to expand.</span></p>`;
 const canvas=root.querySelector('.people-map-canvas');
 const camera=mountMapNavigation(canvas,draw);
 const matches=p=>selectedCity?p[1]===selectedCity:norm(query).trim().split(/\s+/).filter(Boolean).every(t=>norm(p.slice(0,3).join(' ')).includes(t));
 function sync(){
  root.querySelectorAll('[data-city]').forEach(m=>{const g=displayed.find(g=>g.city===m.dataset.city),count=g.people.filter(matches).length,active=selectedCity===g.city;m.classList.toggle('is-dimmed',count===0);m.classList.toggle('is-selected',active);m.setAttribute('aria-pressed',String(active));});
  root.querySelector('.map-reset').hidden=!query;
  root.querySelector('.map-selection').textContent=query?`Directory filter: ${query}`:'No location selected';
 }
 function draw(){
  if(!root.isConnected||!land)return;
  const width=Math.max(320,canvas.clientWidth),height=Math.max(300,Math.min(500,width*.5)),pad=28,b=region==='world'?[-138,-48,164,65]:[-12,36,32,62];
  const latY=lat=>region==='world'?lat:180/Math.PI*Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
  const top=latY(b[3]),bottom=latY(b[1]);const scale=Math.min((width-2*pad)/(b[2]-b[0]),(height-2*pad)/(top-bottom));
  const x0=(width-scale*(b[2]-b[0]))/2,y0=(height-scale*(top-bottom))/2;
  camera.setSize(width,height);
  const project=([lon,lat])=>camera.project([x0+(lon-b[0])*scale,y0+(top-latY(Math.max(-85,Math.min(85,lat))))*scale]);
  const path=rings=>rings.map(r=>r.map((point,i)=>{const [x,y]=project(point);return `${i?'L':'M'}${x.toFixed(1)},${y.toFixed(1)}`}).join('')+'Z').join('');
  const landPaths=(region==='europe'?europeLand:land).features.map(f=>{const polygons=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;return `<path d="${polygons.map(path).join('')}"/>`}).join('');
  const placed=[];
  const shown=clusterMapPoints(groups,project,camera.radius);displayed=shown;
  shown.filter(g=>{const [x,y]=(g.screen||project(g.coordinates));return x>pad&&x<width-pad&&y>pad&&y<height-pad}).sort((a,b)=>b.people.length-a.people.length).forEach(g=>{
   const [ax,ay]=g.screen||project(g.coordinates),radius=4+1.7*Math.sqrt(g.people.length),hit=Math.max(12,radius+4);let x=ax,y=ay;
   search:for(let d=0;d<120;d+=10)for(let angle=0;angle<Math.PI*2;angle+=Math.PI/4){const a=ax+d*Math.cos(angle),b=ay+d*Math.sin(angle);if(a>hit&&a<width-hit&&b>hit&&b<height-hit&&placed.every(p=>Math.hypot(a-p.x,b-p.y)>hit+p.hit+2)){x=a;y=b;break search}}
   placed.push({...g,ax,ay,x,y,radius,hit});
  });
  const boxes=placed.map(p=>[p.x-p.hit,p.y-p.hit,p.x+p.hit,p.y+p.hit]);const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
  const markers=placed.map(g=>{let label='';const name=g.isCluster?`${g.members.length} cities`:g.city;const tw=name.length*6.6,gap=g.hit+5;
   for(const [dx,dy] of [[gap,-6],[-gap,-6],[gap,19],[-gap,19],[0,-gap-4],[0,gap+14]]){const anchor=dx<0?'end':dx===0?'middle':'start';const left=g.x+dx-(dx<0?tw:dx===0?tw/2:0),box=[left,g.y+dy-11,left+tw,g.y+dy+3];if(box[0]>4&&box[2]<width-4&&box[1]>4&&box[3]<height-4&&!boxes.some(b=>overlap(box,b))){label=`<text x="${dx}" y="${dy}" text-anchor="${anchor}">${esc(name)}</text>`;boxes.push(box);break}}
   return `<g class="people-map-marker ${g.isCluster?'is-cluster':''}" data-city="${esc(g.city)}" transform="translate(${g.x},${g.y})" role="button" tabindex="0" aria-pressed="false" aria-label="${esc(name)}: ${g.people.length} people. ${g.isCluster?'Zoom into these cities':'Filter directory'}."><title>${esc(name)} · ${g.people.length} people</title><circle class="map-hit" r="${g.hit}"/><circle class="map-dot" r="${g.radius}"/>${label}</g>`;
  }).join('');
  canvas.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="group" aria-label="People by city: ${region==='world'?'world':'Europe'} view"><defs><clipPath id="people-map-clip"><rect width="${width}" height="${height}"/></clipPath></defs><g clip-path="url(#people-map-clip)"><g class="people-map-land" aria-hidden="true">${landPaths}</g><g class="people-map-leaders" aria-hidden="true">${placed.filter(g=>Math.hypot(g.x-g.ax,g.y-g.ay)>1).map(g=>`<path d="M${g.ax},${g.ay}L${g.x},${g.y}"/><circle cx="${g.ax}" cy="${g.ay}" r="1.7"/>`).join('')}</g>${markers}</g></svg>`;
  canvas.setAttribute('aria-busy','false');
  root.querySelectorAll('[data-city]').forEach(m=>{const activate=()=>{const group=displayed.find(g=>g.city===m.dataset.city);if(group?.isCluster)camera.zoomTo(group.screen,group.members.map(m=>project(m.coordinates)));else onSelect(m.dataset.city)};m.onclick=activate;m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate()}}});
  root.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.region===region)));sync();

 }
 root.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>{region=b.dataset.region;camera.reset(false);draw()});root.querySelector('.map-reset').onclick=()=>onSelect('');
 Promise.all(['people-land.json','people-europe-land.json'].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error('map');return r.json()}))).then(([world,europe])=>{land=world;europeLand=europe;draw()}).catch(()=>{if(root.isConnected){canvas.innerHTML='<p>The map is unavailable. You can still search the directory below.</p>';canvas.setAttribute('aria-busy','false')}});
 let previousWidth=canvas.clientWidth;const observer=new ResizeObserver(()=>{if(!root.isConnected){observer.disconnect();return}if(Math.abs(canvas.clientWidth-previousWidth)>2){previousWidth=canvas.clientWidth;draw()}});observer.observe(canvas);
 return {setQuery(value,city=''){query=value;selectedCity=city;sync()}};
}
