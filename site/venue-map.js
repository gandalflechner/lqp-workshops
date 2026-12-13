// City-centre coordinates: the archive groups venues by their host city.
const locations = {
  'Göttingen': [9.935, 51.534], 'Potsdam': [13.064, 52.400],
  'Berlin': [13.405, 52.520], 'Leipzig': [12.374, 51.340],
  'Hamburg': [9.994, 53.551], 'Münster': [7.627, 51.962],
  'Paderborn': [8.754, 51.718], 'Wuppertal': [7.151, 51.256],
  'Erlangen': [11.005, 49.590], 'Goslar': [10.428, 51.906],
  'Garching': [11.651, 48.249], 'Florence': [11.255, 43.770],
  'Cardiff (virtual)': [-3.179, 51.481], 'Poznań': [16.925, 52.407],
  'Hannover': [9.732, 52.375], 'Budapest': [19.040, 47.498]
};
const regions = {
  europe: [-6.5, 42.6, 20.5, 55.8],
  germany: [5.5, 46.8, 20.5, 54.8]
};
const countryLabels = [
  ['FRANCE', 2, 47], ['GERMANY', 10.3, 50.1], ['POLAND', 18, 50.5],
  ['ITALY', 12.7, 43.7], ['AUSTRIA', 14, 47.4], ['CZECHIA', 15.3, 49.5],
  ['DENMARK', 9.2, 55.4], ['NETHERLANDS', 5.3, 52.7],
  ['UNITED KINGDOM', -2.5, 54.5], ['SWITZERLAND', 8, 46.5]
];
const labelOffsets = {
  'Göttingen': [16, 20], 'Hannover': [-14, -12], 'Goslar': [14, -6],
  'Paderborn': [-14, 17], 'Münster': [-14, -8], 'Wuppertal': [-14, 16],
  'Berlin': [14, -9], 'Potsdam': [-14, 16], 'Leipzig': [14, 16]
};
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g,
  c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const mercator = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
let geography;

export async function mountVenueMap(root, workshops, onSelectionChange = () => {}) {
  const groups = Object.entries(locations).map(([city, coordinates]) => ({
    city, coordinates, workshops: workshops.filter(w => w.city === city)
  })).filter(group => group.workshops.length);
  // Preview the announced venue without adding it to historical counts.
  groups.push({city:'Budapest', coordinates:locations.Budapest, workshops:[], upcoming:true});
  const missing = workshops.filter(w => !locations[w.city]);
  let region = 'europe', selected = '';
  let locationFits = () => true, displayed = [];
  root.innerHTML = `
    <div class="venue-map-toolbar">
      <div class="venue-map-regions" role="group" aria-label="Map area">
        <button type="button" data-map-region="europe" aria-pressed="true">Wider view</button>
        <button type="button" data-map-region="germany" aria-pressed="false">Closer view</button>
      </div>
      <label class="venue-map-select">Location <select aria-label="Select a workshop location">
        <option value="">Choose a location</option>
        ${[...groups].sort((a,b) => a.city.localeCompare(b.city)).map(g =>
          `<option ${g.city === selected ? 'selected' : ''}>${escapeHTML(g.city)}</option>`).join('')}
      </select></label>
    </div>
    <div class="venue-map-canvas" aria-busy="true"><p class="venue-map-loading">Loading venue map…</p></div>
    <p class="venue-map-mobile-hint">Drag to pan · scroll or pinch to zoom · click a cluster to expand.</p><div class="venue-map-legend"><span><i></i>Host city · larger circles indicate more workshops</span><span><i class="virtual"></i>Virtual meeting</span><span><i class="upcoming"></i>Upcoming venue</span></div>
    <div class="venue-map-detail" aria-live="polite" aria-atomic="true"></div>
    <p class="venue-map-credit">City-level locations; Cardiff hosted an online meeting. Map: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> (public domain).${missing.length ? ` ${missing.length} workshop(s) have no mapped location.` : ''}</p>`;
  const canvas = root.querySelector('.venue-map-canvas');
  const camera = mountMapNavigation(canvas,drawMap);
  const select = root.querySelector('select');
  const detail = root.querySelector('.venue-map-detail');

  function showDetails() {
    const group = groups.find(g => g.city === selected);
    select.value = selected;
    onSelectionChange(selected, group?.workshops || []);
    root.querySelectorAll('[data-map-city]').forEach(marker => {
      const active = marker.dataset.mapCity === selected;
      marker.classList.toggle('is-selected', active);
      marker.setAttribute('aria-pressed', String(active));
    });
    detail.classList.toggle('is-empty', !group);
    if (!group) {
      detail.innerHTML = '<p>Select a city to explore its workshops.</p>';
      return;
    }
    if (group.upcoming) {
      detail.innerHTML = '<div><span class="eyebrow">UPCOMING VENUE</span><h3>Budapest</h3><p>LQP 55 · Autumn 2027</p></div><div class="venue-map-workshops"><p>Dates and programme to be announced. This preview marker is not included in the historical workshop totals.</p></div>';
      return;
    }
    const years = [...new Set(group.workshops.map(w => w.start.slice(0,4)))];
    detail.innerHTML = `<div><span class="eyebrow">${group.city.includes('(virtual)') ? 'ONLINE HOST' : 'HOST CITY'}</span>
      <h3>${escapeHTML(group.city)}</h3><p>${group.workshops.length} ${group.workshops.length === 1 ? 'workshop' : 'workshops'} · ${years.length === 1 ? years[0] : `${years[0]}–${years.at(-1)}`}</p></div>
      <div class="venue-map-workshops"><span class="venue-map-link-label">Explore the programmes</span><div>${group.workshops.map(w =>
        `<a href="#programme/${w.number}" title="${escapeHTML(w.venue)}" aria-label="LQP ${w.number}, ${escapeHTML(w.city)}, ${w.start.slice(0,4)}">LQP ${w.number}<span>${w.start.slice(0,4)}</span></a>`).join('')}</div></div>`;
  }

  function drawMap() {
    const bounds = regions[region], width = Math.max(320, Math.round(canvas.clientWidth));
    const height = Math.max(300, Math.min(560, width * .65)), pad = 26;
    const west = bounds[0] * Math.PI / 180, east = bounds[2] * Math.PI / 180;
    const north = mercator(bounds[3]), south = mercator(bounds[1]);
    const scale = Math.min((width-2*pad)/(east-west), (height-2*pad)/(north-south));
    const x0 = (width-scale*(east-west))/2, y0 = (height-scale*(north-south))/2;
    camera.setSize(width,height);
    const project = ([lon,lat]) => camera.project([x0 + (lon*Math.PI/180-west)*scale, y0 + (north-mercator(lat))*scale]);
    // The fitted map can show land beyond the nominal zoom bounds. Include
    // every venue inside the actual frame, with room for its marker.
    const visible = coordinates => {
      const [x,y] = project(coordinates);
      return x >= pad && x <= width-pad && y >= pad && y <= height-pad;
    };
    locationFits = visible;

    const path = rings => rings.map(ring => ring.map((point,i) => {
      const [x,y] = project(point); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join('')+'Z').join('');
    const land = geography.features.map(f => {
      const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
      return `<path class="venue-map-land" d="${polygons.map(path).join('')}"/>`;
    }).join('');
    const visibleGroups = clusterMapPoints(groups,project,camera.radius).filter(g => g.screen ? g.screen[0]>pad && g.screen[0]<width-pad && g.screen[1]>pad && g.screen[1]<height-pad : visible(g.coordinates)).sort((a,b) => b.workshops.length-a.workshops.length);
    displayed=visibleGroups;
    // Separate close neighbours (notably Berlin/Potsdam) without moving their
    // geographic anchors. Short leader lines show displaced marker positions.
    const placed = [];
    visibleGroups.forEach(group => {
      const [anchorX,anchorY] = group.screen || project(group.coordinates);
      const radius = group.upcoming ? 6 : 4+2*Math.sqrt(group.workshops.length), hit = Math.max(radius+4,12);
      let x=anchorX,y=anchorY;
      const fits = (a,b) => placed.every(p => Math.hypot(a-p.x,b-p.y) > hit+p.hit+3);
      search: for (let distance=0;distance<=120;distance+=12) {
        for (let angle=0;angle<Math.PI*2;angle+=Math.PI/4) {
          const a=anchorX+distance*Math.cos(angle), b=anchorY+distance*Math.sin(angle);
          if (a>hit && a<width-hit && b>hit && b<height-hit && fits(a,b)) {x=a;y=b;break search;}
        }
      }
      placed.push({...group,anchorX,anchorY,x,y,radius,hit});
    });
    // Keep labels clear of other labels and all marker hit areas.
    const boxes = placed.map(({x,y,hit}) => [x-hit,y-hit,x+hit,y+hit]);
    const overlaps = (a,b) => a[0]<b[2] && a[2]>b[0] && a[1]<b[3] && a[3]>b[1];
    const markers = placed.map(g => {
      const {x,y,radius,hit} = g;
      const label = g.isCluster ? `${g.members.length} cities` : g.city.replace(' (virtual)',''), textWidth = label.length*7.2;
      const gap=Math.ceil(hit+5);
      const candidates=[labelOffsets[g.city] || [gap,-9],[gap,-9],[-gap,-9],[gap,22],[-gap,22],[0,-gap-4],[0,gap+14]];
      let [dx,dy]=candidates[0], hideLabel=true;
      for (const [a,b] of candidates) {
        const box=[x+a-(a<0?textWidth:a===0?textWidth/2:0),y+b-12,x+a+(a<0?0:a===0?textWidth/2:textWidth),y+b+3];
        if (box[0]>4 && box[2]<width-4 && box[1]>4 && box[3]<height-4 && !boxes.some(other => overlaps(box,other))) {
          dx=a;dy=b;hideLabel=false;boxes.push(box);break;
        }
      }
      const count = g.workshops.length;
      const description = g.isCluster ? `${g.members.length} cities · click to zoom in` : g.upcoming ? 'Upcoming LQP 55 · Autumn 2027' : `${count} ${count === 1 ? 'workshop' : 'workshops'}`;
      return `<g class="venue-map-marker ${g.isCluster ? 'is-cluster' : ''} ${g.city.includes('(virtual)') ? 'is-virtual' : ''} ${g.upcoming ? 'is-upcoming' : ''} ${hideLabel ? 'quiet-label' : ''}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})" data-map-city="${escapeHTML(g.city)}" role="button" tabindex="0" aria-pressed="false" aria-label="${escapeHTML(label)}: ${description}. Show details.">
        <title>${escapeHTML(label)} · ${description}</title>
        <circle class="venue-map-hit" r="${hit}"/>
        <circle class="venue-map-dot" r="${radius.toFixed(2)}"/>
        <text class="venue-map-city-label" x="${dx}" y="${dy}" text-anchor="${dx<0?'end':dx===0?'middle':'start'}">${escapeHTML(label)}</text></g>`;
    }).join('');
    canvas.innerHTML = `<svg viewBox="0 0 ${width} ${height}" role="group" aria-labelledby="venue-map-title venue-map-description">
      <title id="venue-map-title">LQP workshop locations · ${region === 'europe' ? 'wider view' : 'closer view'}</title>
      <desc id="venue-map-description">Select a city to see its workshops. Circle size indicates workshop count. The location selector also lists every host city.</desc>
      <defs><clipPath id="venue-map-clip"><rect width="${width}" height="${height}" rx="3"/></clipPath></defs>
      <g clip-path="url(#venue-map-clip)"><g aria-hidden="true">${land}
      ${countryLabels.filter(([,lon,lat]) => visible([lon,lat])).map(([name,lon,lat]) => {
        const [x,y]=project([lon,lat]), half=name.length*4;
        return boxes.some(box => overlaps([x-half,y-10,x+half,y+2],box)) ? '' : `<text class="venue-map-country-label" x="${x}" y="${y}">${name}</text>`;
      }).join('')}
      ${placed.filter(g => Math.hypot(g.x-g.anchorX,g.y-g.anchorY)>1).map(g => `<path class="venue-map-leader" d="M${g.anchorX},${g.anchorY}L${g.x},${g.y}"/><circle class="venue-map-anchor" cx="${g.anchorX}" cy="${g.anchorY}" r="2"/>`).join('')}</g>
      ${markers}</g></svg>`;
    canvas.setAttribute('aria-busy','false');

    canvas.querySelectorAll('[data-map-city]').forEach(marker => {
      const activate = () => {const group=displayed.find(g=>g.city===marker.dataset.mapCity);if(group?.isCluster){camera.zoomTo(group.screen,group.members.map(m=>project(m.coordinates)));return}selected=marker.dataset.mapCity;showDetails();};
      marker.addEventListener('click',activate);
      marker.addEventListener('keydown',event => {
        if (event.key === 'Enter' || event.key === ' ') {event.preventDefault();activate();}
      });
    });
    root.querySelectorAll('[data-map-region]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mapRegion === region)));
    showDetails();
  }
  showDetails();
  select.addEventListener('change',() => {
    selected=select.value;
    if (selected && geography && !locationFits(locations[selected])) {region='europe';camera.reset(false);drawMap();}
    else showDetails();
  });
  root.querySelectorAll('[data-map-region]').forEach(button => button.addEventListener('click',() => {
    if (!geography) return;
    region=button.dataset.mapRegion;camera.reset(false);
    drawMap();
  }));
  try {
    if (!geography) {
      const response=await fetch(new URL('./data/venue-land.json',import.meta.url));
      if (!response.ok) throw new Error('Map unavailable');
      geography=await response.json();
    }
    if (root.isConnected) drawMap();
    if (root.isConnected) {
      let previousWidth=canvas.clientWidth;
      const observer=new ResizeObserver(() => {
        if (!root.isConnected) {observer.disconnect();return;}
        if (Math.abs(canvas.clientWidth-previousWidth)>2) {previousWidth=canvas.clientWidth;drawMap();}
      });
      observer.observe(canvas);
    }
  } catch {
    if (root.isConnected) {
      canvas.setAttribute('aria-busy','false');
      canvas.innerHTML='<p class="venue-map-loading">The map could not load. Use the location selector to explore the workshops.</p>';
    }
  }
}
