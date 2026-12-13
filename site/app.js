import {mountVenueMap} from './venue-map.js?v=zoom-7';
import {SITE_FEATURES, DEFAULT_THEME, UPCOMING_WORKSHOPS} from './site-config.js?v=final-style-1';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const unique = list => [...new Set(list.filter(Boolean))];
const externalIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 2h5v5M14 2 7 9M6 3H3v10h10v-3"/></svg>';
const PALETTES = {
  ubuntu: {name:'Ubuntu',description:'Aubergine · orange · warm grey',cover:'#2c001e',light:['#b83a12','#772953','#e95420','#fffdfb','#30262d','#71656b','#f2efed'],dark:['#ffab80','#dfaad0','#e95420','#291e27','#f4edf1','#c9bac3','#1c141b']},
  oxygen: {logoInner:'#c88d58',name:'KDE Oxygen',description:'Slate · teal · orange',cover:'#304a60',light:['#42647d','#397f78','#c88d58','#ffffff','#26313d','#5e6b78','#edf1f5'],dark:['#a0bdcf','#94c9bc','#c88d58','#202a35','#edf2f7','#b8c5d1','#151d26']},
  lagoon: {name:'Lagoon',description:'Teal · navy · gold',cover:'#142e40',light:['#007c78','#456d91','#b78c4b','#ffffff','#142e40','#5c6e77','#f3f6f7'],dark:['#72d5c9','#a4c6ed','#dfba7b','#152329','#e7eff2','#aebfc6','#0e191f']},
  'lagoon-orange': {name:'Lagoon Orange',description:'Teal · navy · orange',cover:'#142e40',light:['#007c78','#456d91','#ed7926','#ffffff','#142e40','#5c6e77','#f3f6f7'],dark:['#72d5c9','#a4c6ed','#ffab66','#152329','#e7eff2','#aebfc6','#0e191f']},
  oxford: {name:'Oxford',description:'Blue · ivory · copper',cover:'#1e304e',light:['#315d99','#8b4935','#b18448','#fffdf8','#202e43','#626b79','#f3f1eb'],dark:['#a4c5ff','#e5ad97','#e5c28a','#1b2230','#edf0f7','#b8c0ce','#121824']},
  forest: {name:'Botanical',description:'Forest · parchment · ochre',cover:'#213d32',light:['#356348','#80612e','#b18a42','#fffdf6','#263b30','#627062','#f1f3ea'],dark:['#a6d6ac','#e0c58f','#dcbf73','#1c2821','#edf1e8','#bac7b8','#131c17']},
  plum: {name:'Mulberry',description:'Plum · rose · slate',cover:'#3a263e',light:['#7a406d','#506681','#b77f72','#fffbfc','#382e3b','#756675','#f4eef3'],dark:['#e4afd8','#afc6e8','#e0b0a1','#291f2b','#f4eaf3','#cbb9c9','#1d161f']}
};
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let theme = {...DEFAULT_THEME};
try {
  const saved = JSON.parse(localStorage.getItem('lqp-design-studio-theme') || '{}');
  if (SITE_FEATURES.designOptions) theme = {...theme,...saved};
  const appearance = localStorage.getItem('lqp-appearance');
  if (['light','dark','system'].includes(appearance)) theme.mode = appearance;
} catch {}
let data = [], renderData = {}, ranking = [], stats = {}, themes = {}, downloads = {}, talks = [];
let activeWorkshop = 53, view = 'overview', navAscending = false, navQuery = '', navCity = '';
let talkQuery = '', talkYear = '', talkCity = '', abstractsOnly = false, speakerFilter = '';
let speakerQuery = '', speakerLimit = 20;
let noticeTimer;

function dateObject(value) {return new Date(`${String(value).slice(0,10)}T12:00:00Z`);}
function prettyDate(value, options = {}) {
  if (!value) return '';
  const date = dateObject(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC',...options}).format(date);
}
function dateRange(start,end,short = false) {
  if (!start) return '';
  if (!end || start === end) return prettyDate(start, short ? {month:'short'} : {});
  const a = dateObject(start), b = dateObject(end), month = short ? 'short':'long';
  if (a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth()) return `${a.getUTCDate()}–${b.getUTCDate()} ${new Intl.DateTimeFormat('en-GB',{month,year:'numeric',timeZone:'UTC'}).format(b)}`;
  if (a.getUTCFullYear() === b.getUTCFullYear()) return `${prettyDate(start,{month,year:undefined})} – ${prettyDate(end,{month})}`;
  return `${prettyDate(start,{month})} – ${prettyDate(end,{month})}`;
}
function workshopDateRange(workshop,short = false) {
  const dates = unique(workshop.days.map(d => d.date).filter(Boolean)).sort();
  return dateRange(dates[0] || workshop.start,dates.at(-1) || workshop.end,short);
}
function chronologyDateRange(w) {
  const dates = unique(w.days.map(d => d.date).filter(Boolean)).sort();
  const a = dateObject(dates[0] || w.start), b = dateObject(dates.at(-1) || w.end);
  const month = x => new Intl.DateTimeFormat('en-GB',{month:'long',timeZone:'UTC'}).format(x);
  const first = `${a.getUTCFullYear()}, ${month(a)} ${a.getUTCDate()}`;
  if (+a === +b) return first;
  if (a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth()) return `${first}–${b.getUTCDate()}`;
  return `${first} – ${a.getUTCFullYear() !== b.getUTCFullYear() ? b.getUTCFullYear()+', ' : ''}${month(b)} ${b.getUTCDate()}`;
}
function renderUpcomingWorkshops() {
  if (!UPCOMING_WORKSHOPS.length) return '';
  return `<section class="upcoming-workshops" aria-labelledby="upcoming-title"><div class="upcoming-heading"><span class="eyebrow">NEXT IN THE SERIES</span><h2 id="upcoming-title">Upcoming workshops</h2></div><div class="upcoming-grid">${UPCOMING_WORKSHOPS.map(w => `<article class="upcoming-workshop"><span class="upcoming-number">LQP ${w.number}</span><div><h3>${w.number===54?'<a href="lqp54/">'+esc(w.city)+'</a>':esc(w.city)}</h3><p>${esc(w.season)} ${w.year}</p></div></article>`).join('')}</div><p class="upcoming-note">Exact dates and further details will be announced.</p></section>`;
}
function renderLatestWorkshops() {
  const latest = [...data].sort((a,b) => b.number-a.number).slice(0,2);
  if (!latest.length) return '';
  return `<section class="upcoming-workshops latest-workshops" aria-labelledby="latest-title"><div class="upcoming-heading"><span class="eyebrow">RECENT IN THE SERIES</span><h2 id="latest-title">Latest workshops</h2></div><div class="upcoming-grid">${latest.map(w => `<article class="upcoming-workshop"><span class="upcoming-number">LQP ${w.number}</span><div><h3><a href="#programme/${w.number}" data-chronology="${w.number}" aria-label="LQP ${w.number}: ${esc(w.city)} programme">${esc(w.city)}</a></h3><p>${esc(dateRange(w.start,w.end))}</p><a class="latest-programme-link" href="#programme/${w.number}" data-chronology="${w.number}">View programme <span aria-hidden="true">→</span></a></div></article>`).join('')}</div></section>`;
}
function renderLogo(className) {return `<svg class="${className} lqp-mark" viewBox="0 0 180 180" role="img" aria-label="LQP logo"><path class="lqp-cone" d="M90 8 172 90 90 172 8 90Z"/><path class="lqp-inner-cone" d="M90 22 158 90 90 158 22 90Z"/><text class="lqp-lettering" x="90" y="104" text-anchor="middle">LQP</text></svg>`;}
function renderOverview() {
  $('#content').innerHTML = `<div class="document overview"><header class="archive-cover"><p class="cover-kicker">LOCAL QUANTUM PHYSICS</p><div class="cover-panel"><div class="cover-top"><div><h1>LQP Workshops</h1><p class="cover-years">Since 1997</p></div>${renderLogo('cover-logo')}</div><p class="cover-subtitle">An archive for the LQP workshop series (53 workshops so far)</p></div><div class="cover-bands" aria-hidden="true"><i></i><i></i><i></i></div><p class="cover-date">last updated: 13 December 2026</p></header><div class="workshop-highlights">${renderUpcomingWorkshops()}${renderLatestWorkshops()}</div><section class="series-introduction" aria-labelledby="about-series"><h2 id="about-series">About the series</h2><p class="cover-count">The LQP workshops are biannual workshops of a community of scientists working on <a href="https://lqp2.org/">local quantum physics</a>. They are dedicated to mathematical quantum physics and more specifically quantum field theory. The topics covered include quantum field theory (on Minkowski space or curved spacetimes, axiomatic, constructive, rigorous, Euclidean versions), as well as more general mathematical quantum physics, operator algebras, quantum information theory, and noncommutative geometry.</p></section><h2>Downloadable history of the workshop series</h2>${renderDownloads()}<section class="chronology-section"><span class="eyebrow">THE SERIES</span><h2>Dates &amp; venues</h2><p class="section-caption">Select a workshop to read its programme.</p><div class="chronology-scroll"><table class="chronology"><thead><tr><th>LQP</th><th>Dates</th><th>Venue</th></tr></thead><tbody>${data.map(w => `<tr><td><a href="#programme/${w.number}" data-chronology="${w.number}" aria-label="Workshop ${w.number}">${String(w.number).padStart(2,'0')}</a></td><td>${esc(chronologyDateRange(w))}</td><td><a href="#programme/${w.number}" data-chronology="${w.number}">${esc(w.city)}</a>${isMissing(w) ? '<small>Programme missing</small>' : ''}</td></tr>`).join('')}</tbody></table></div></section></div>`;
  $$('[data-chronology]',$('#content')).forEach(a => a.addEventListener('click',event => {event.preventDefault();setView('programme',a.dataset.chronology);}));
}
function normalDayLabel(day) {
  const date = dateObject(day.date);
  if (Number.isNaN(date.getTime())) return day.label || day.date || '';
  const weekday = new Intl.DateTimeFormat('en-GB',{weekday:'long',timeZone:'UTC'}).format(date);
  const base = `${weekday} · ${prettyDate(day.date)}`;
  const label = String(day.label || '');
  const suffix = label.match(/(?:Detlev-Fest|Rainer-Fest|optional pre-workshop gathering)/i)?.[0];
  return suffix ? `${base} · ${suffix}` : base;
}
function eventRecordLabel(url) {try {return /(^|\.)lqp2\.org$/i.test(new URL(url).hostname) ? 'LQP2 record':'Event record';} catch {return 'Event record';}}
function safeURL(value) {try {const url = new URL(value,location.href);return ['http:','https:','mailto:'].includes(url.protocol) || url.origin === location.origin ? url.href : '#';} catch {return '#';}}
function sourceLink(url,label) {return `<a href="${esc(safeURL(url))}" target="_blank" rel="noopener">${esc(label)}${externalIcon}</a>`;}
function isMissing(workshop) {return !workshop.days?.some(d => d.entries?.length);}
function notesArray(notes) {return Array.isArray(notes) ? notes.filter(Boolean) : notes ? [notes] : [];}
function getWorkshop(number) {return data.find(w => w.number === Number(number)) || data[0];}
function renderText(entry,property) {return renderData[entry.id]?.[`${property}_html`] || esc(entry[property] || '').replace(/\n\n/g,'</p><p>').replace(/\n/g,'<br>');}
function canonicalSpeakers(entry) {return renderData[entry.id]?.speakers?.length ? renderData[entry.id].speakers : [entry.speaker].filter(Boolean);}
function workshopSources(workshop) {
  return unique([...(workshop.source_urls || []), ...(workshop.programme_urls || []), ...(workshop.website_urls || []), ...(workshop.archive_urls || []), workshop.event_url]);
}
function flash(message) {const n = $('#notice');n.textContent = message;n.hidden = false;clearTimeout(noticeTimer);noticeTimer = setTimeout(() => n.hidden = true,2500);}
function setView(next,number = activeWorkshop,{scroll = true} = {}) {
  view = next;activeWorkshop = Number(number) || activeWorkshop;
  const suffix = view === 'programme' ? `/${activeWorkshop}` : '';
  const hash = `#${view}${suffix}`;
  if (location.hash !== hash) history.pushState(null,'',hash);
  updateView(scroll);
}
function readHash() {
  const parts = location.hash.slice(1).split('/');
  view = ['overview','programme','talks','statistics','sources'].includes(parts[0]) ? parts[0] : 'overview';
  if (view === 'programme' && getWorkshop(Number(parts[1]))?.number === Number(parts[1])) activeWorkshop = Number(parts[1]);
}
function updateView(scroll = false) {
  const showWorkshopBrowser = view === 'programme';
  $('.archive-nav').hidden = !showWorkshopBrowser;
  $('#app-shell').classList.toggle('no-workshop-nav',!showWorkshopBrowser);
  $$('.main-nav [data-view]').forEach(button => {button.classList.toggle('active',button.dataset.view === view);button.setAttribute('aria-current',button.dataset.view === view ? 'page':'false');});
  renderWorkshopNav();
  if (view === 'overview') renderOverview();
  if (view === 'programme') renderProgramme();
  if (view === 'talks') renderTalkSearch();
  if (view === 'statistics') renderStatistics();
  if (view === 'sources') renderSources();
  const heading = $('.view-heading', $('#content'));
  if (heading) heading.insertAdjacentHTML('beforeend',renderLogo('page-logo'));
  if (scroll) window.scrollTo({top:0,behavior:'instant'});
  if (view === 'programme') {
    const entryId = location.hash.split('/')[2];
    const entry = entryId && document.getElementById(entryId);
    if (entry && entry.classList.contains('schedule-row')) {
      entry.scrollIntoView({behavior:'instant',block:'center'});
      entry.style.background = 'var(--accent-soft)';
      setTimeout(() => entry.style.background = '',2400);
    }
  }
}
function renderWorkshopNav() {
  const missing = data.filter(isMissing).map(w => `LQP ${w.number}`);
  $('.sidebar-foot').innerHTML = `${data.length-missing.length} programmes available<br><span>${missing.length ? 'Missing: '+missing.join(', ')+'.' : 'All programmes recovered.'}</span>`;
  const filtered = data.filter(w => (!navCity || w.city === navCity) && (!navQuery || norm(`${w.number} ${w.city} ${w.start} ${w.venue}`).includes(norm(navQuery)))).sort((a,b) => navAscending ? a.number-b.number : b.number-a.number);
  $('#nav-count').textContent = filtered.length === data.length ? data.length : `${filtered.length}/${data.length}`;
  $('#clear-nav').hidden = !navQuery && !navCity;
  let lastYear = '';
  $('#workshop-list').innerHTML = filtered.length ? filtered.map(w => {
    const year = String(w.start).slice(0,4);let heading = '';
    if (year !== lastYear) {heading = `<div class="nav-year">${esc(year)}</div>`;lastYear = year;}
    return `${heading}<button class="workshop-link ${w.number === activeWorkshop && view === 'programme' ? 'active':''}" data-workshop="${w.number}" aria-label="Workshop ${w.number}, ${esc(w.city)}, ${esc(workshopDateRange(w))}" ${w.number === activeWorkshop && view === 'programme' ? 'aria-current="page"':''}><span class="number">${w.number}</span><span><span class="city">${esc(w.city)}${isMissing(w) ? '<span class="gap">gap</span>':''}</span><span class="date">${esc(chronologyDateRange(w))}</span></span></button>`;
  }).join('') : '<p class="muted" style="font-size:14px;padding:12px 8px">No matching workshops.</p>';
  $$('[data-workshop]',$('#workshop-list')).forEach(button => button.addEventListener('click',() => setView('programme',button.dataset.workshop)));
}
function activeArchiveDownload() {return downloads.archives?.[theme.font] || downloads.archive;}
function downloadURL(item) {return typeof item === 'string' ? item : item?.url;}
function archiveDownloadLabel() {return 'Complete history PDF';}
function topSourceChips(w) {
  const links = [];
  const pdf = downloads.programmes?.[w.number];
  if (pdf) links.push(sourceLink(downloadURL(pdf),isMissing(w) ? 'Workshop record PDF':'Programme PDF'));
  const original = downloads.originals?.[w.number];
  if (original) links.push(sourceLink(downloadURL(original),'Original programme PDF'));
  const snapshot = downloads.snapshots?.[w.number];
  if (snapshot) links.push(sourceLink(downloadURL(snapshot),'Website snapshot PDF'));
  const source = w.source_urls?.[0] || w.programme_urls?.[0];
  if (source) links.push(sourceLink(source,source.includes('web.archive.org') ? 'Recovered programme':'Programme source'));
  if (w.website_urls?.[0] && w.website_urls[0] !== source) links.push(sourceLink(w.website_urls[0],'Workshop website'));
  if (w.archive_urls?.[0] && w.archive_urls[0] !== source) links.push(sourceLink(w.archive_urls[0],'Archived website'));
  if (w.event_url) links.push(sourceLink(w.event_url,eventRecordLabel(w.event_url)));
  return links.slice(0,6).join('');
}
function entryNotes(entry) {
  const note = notesArray(entry.notes).join(' ');if (!note) return '';
  const context = /^Parallel session|^[A-Z]\d{2,4}\b|Session chair|^Room |^Steintormasch/.test(note);
  return context ? `<div class="schedule-note">${esc(note)}</div>` : `<details class="entry-note"><summary>Source note</summary><p class="schedule-note">${esc(note)}</p></details>`;
}
function renderEntry(entry) {
  const time = entry.time || (entry.start ? `${entry.start}${entry.end ? `–${entry.end}`:''}` : '');
  if (entry.kind !== 'talk') {
    return `<div class="schedule-row event-row kind-${esc(entry.kind)}" id="${esc(entry.id)}"><div class="schedule-time">${esc(time)}</div><div class="event-title">${renderText(entry,'title')}${entry.speaker ? ` · ${esc(entry.speaker)}`:''}${entryNotes(entry)}</div></div>`;
  }
  const speakers = canonicalSpeakers(entry).join(' & ');
  const abstract = entry.abstract ? `<details class="talk-abstract"><summary>Abstract</summary><div class="abstract">${renderText(entry,'abstract')}</div>${entry.abstract_source_url ? `<a class="abstract-source" href="${esc(safeURL(entry.abstract_source_url))}" target="_blank" rel="noopener">Abstract source</a>`:''}</details>` : '';
  return `<article class="schedule-row" id="${esc(entry.id)}"><div class="schedule-time">${time ? esc(time) : '<span title="No individual time is printed in the source">Time not stated</span>'}</div><div class="talk-content"><div class="talk-speaker">${esc(speakers)}</div><h3 class="talk-title">${renderText(entry,'title')}</h3>${entryNotes(entry)}${abstract}</div></article>`;
}
function renderProgramme() {
  const w = getWorkshop(activeWorkshop);if (!w) return;
  const entries = w.days.flatMap(d => d.entries || []), count = entries.filter(e => e.kind === 'talk').length, abstracts = entries.filter(e => e.kind === 'talk' && e.abstract).length;
  const actualDates = unique(w.days.map(d => d.date).filter(Boolean)).sort();
  const days = w.days || [];
  const combinedRange = actualDates.length > 0;
  const displayStart = combinedRange ? actualDates[0] : w.start;
  const displayEnd = combinedRange ? actualDates.at(-1) : w.end;
  const description = w.number === 48 ? 'Workshop on Foundations and Constructive Aspects of Quantum Field Theory · Detlev-Fest' : w.number === 51 ? 'Workshop on Foundations and Constructive Aspects of Quantum Field Theory · Rainer-Fest' : w.number === 52 ? 'Local Quantum Physics 52 and Mathematical Physics in the Heart of Germany VII' : 'Workshop on Foundations and Constructive Aspects of Quantum Field Theory';
  const provenanceNotes = notesArray(w.notes);
  $('#content').innerHTML = `<div class="document"><header class="workshop-heading"><div class="workshop-kicker"><span class="eyebrow">THE WORKSHOPS</span><div class="prev-next"><button data-step="-1" ${w.number === 1 ? 'disabled':''}>Previous</button><button data-step="1" ${w.number === 53 ? 'disabled':''}>Next</button></div></div><div class="programme-title-row"><div class="workshop-number"><span>LQP</span><strong>${String(w.number).padStart(2,'0')}</strong></div><div class="programme-title"><h1>${esc(w.city)}</h1><p class="workshop-location">${esc(dateRange(displayStart,displayEnd))}</p></div>${renderLogo('programme-logo')}</div>${combinedRange && (displayStart !== w.start || displayEnd !== w.end) ? `<p class="published-date-note">Published workshop dates: ${esc(dateRange(w.start,w.end))}. The schedule below includes all documented events.</p>`:''}<p class="workshop-description">${esc(description)}</p><dl class="workshop-meta"><dt>Venue</dt><dd>${esc(w.venue || w.city)}</dd>${!combinedRange && actualDates.length && (actualDates[0] < w.start || actualDates.at(-1) > w.end) ? `<dt>Schedule</dt><dd>${esc(dateRange(actualDates[0],actualDates.at(-1)))} · includes the additional events documented in the programme</dd>`:''}</dl><div class="source-chips">${topSourceChips(w)}</div></header>
  ${isMissing(w) ? `<section class="empty-state"><h2>Programme not yet recovered</h2><p>The date and venue are documented. A programme or timetable for workshop ${w.number} has not yet been located.</p></section>` : `<div class="programme-toolbar"><div class="programme-counts"><strong>${count}</strong> ${count === 1 ? 'talk':'talks'} · <strong>${abstracts}</strong> ${abstracts === 1 ? 'abstract':'abstracts'} · ${plural(days.length,'day')}</div>${abstracts ? '<button id="expand-abstracts" class="text-button">Expand abstracts</button>':''}</div>${w.number === 26 ? '<div class="archive-notes" style="margin:0 0 25px">This timetable is reconstructed from the surviving workshop website. Its source is linked above.</div>':''}<nav class="day-nav" aria-label="Programme days">${days.map((d,i) => `<a href="#${esc(d.id || `w${w.number}-day-${i}`)}" data-day="${esc(d.id || `w${w.number}-day-${i}`)}">${esc(prettyDate(d.date,{weekday:'short',day:'numeric',month:'short',year:undefined}) || d.label)}</a>`).join('')}</nav>${days.map((d,i) => `<section class="day-section" id="${esc(d.id || `w${w.number}-day-${i}`)}"><div class="day-heading"><h2>${esc(normalDayLabel(d))}</h2></div>${d.venue ? `<p class="day-venue">${esc(d.venue)}</p>`:''}${(d.entries || []).map(renderEntry).join('')}</section>`).join('')}`}
  ${provenanceNotes.length ? `<details class="archive-notes"><summary>Notes on the source</summary><ul>${provenanceNotes.map(note => `<li>${esc(note)}</li>`).join('')}</ul></details>`:''}
  <div class="downloads">${activeArchiveDownload() ? `<a class="button" data-archive-download href="${esc(safeURL(downloadURL(activeArchiveDownload())))}" target="_blank" rel="noopener">${esc(archiveDownloadLabel())}</a>`:''}<button class="text-button" id="view-workshop-sources">All sources for this workshop</button></div></div>`;
  $$('[data-step]',$('#content')).forEach(button => button.addEventListener('click',() => setView('programme',w.number + Number(button.dataset.step))));
  $$('[data-day]',$('#content')).forEach(a => a.addEventListener('click',event => {event.preventDefault();document.getElementById(a.dataset.day)?.scrollIntoView({behavior:'smooth',block:'start'});}));
  $('#expand-abstracts')?.addEventListener('click',event => {const ds = $$('.talk-abstract',$('#content'));const expand = ds.some(d => !d.open);ds.forEach(d => d.open = expand);event.currentTarget.textContent = expand ? 'Collapse abstracts':'Expand abstracts';});
  $('#view-workshop-sources').addEventListener('click',() => {setView('sources');const record = $(`#source-w${w.number}`);if (record) {record.open = true;record.scrollIntoView({behavior:'smooth',block:'start'});}});
}
function filteredTalks() {
  const query = norm(talkQuery).trim();
  return talks.filter(t => (!talkYear || t.day.date?.startsWith(talkYear)) && (!talkCity || t.workshop.city === talkCity) && (!abstractsOnly || t.entry.abstract) && (!speakerFilter || t.speakers.includes(speakerFilter)) && (!query || t.search.includes(query)));
}
function renderTalkResult(t) {
  return `<article class="talk-result"><div class="result-meta"><button data-open-workshop="${t.workshop.number}" data-entry="${esc(t.entry.id)}">LQP ${t.workshop.number} · ${esc(t.workshop.city)}</button><time datetime="${esc(t.day.date)}">${esc(prettyDate(t.day.date,{month:'short'}))}</time></div><div class="talk-speaker">${esc(t.speakers.join(' & '))}</div><h2 class="talk-title">${renderText(t.entry,'title')}</h2>${t.entry.abstract ? `<details class="talk-abstract"><summary>Abstract</summary><div class="abstract">${renderText(t.entry,'abstract')}</div>${t.entry.abstract_source_url ? `<a class="abstract-source" href="${esc(safeURL(t.entry.abstract_source_url))}" target="_blank" rel="noopener">Abstract source</a>`:''}</details>`:''}</article>`;
}
function updateTalkResults() {
  const filtered = filteredTalks();
  $('#talk-results-label').innerHTML = `<span>${filtered.length.toLocaleString()} of ${stats.talk_slots} talks</span>`;
  $('#talk-results').innerHTML = filtered.map(renderTalkResult).join('') || '<div class="empty-state"><h2>No matching talks</h2><p>Try another name, title, year or venue.</p></div>';
  $$('[data-open-workshop]',$('#talk-results')).forEach(button => button.addEventListener('click',() => {const id = button.dataset.entry;setView('programme',button.dataset.openWorkshop);const entry = document.getElementById(id);if (entry) {entry.scrollIntoView({behavior:'instant',block:'center'});entry.style.background = 'var(--accent-soft)';setTimeout(() => entry.style.background = '',1600);}}));
}
function renderTalkSearch() {
  $('#content').innerHTML = `<div class="document"><header class="view-heading"><span class="eyebrow">SEARCH THE PROGRAMMES</span><h1>Talks &amp; abstracts</h1><p>${stats.talk_slots} talks across the recovered programmes. Search by speaker, title or words from an abstract.</p></header><label class="search-field large-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><input id="talk-search" type="search" value="${esc(talkQuery)}" placeholder="Search talks, speakers and abstracts" aria-label="Search talks, speakers and abstracts"></label><div class="talk-filters"><select id="talk-year" aria-label="Filter talks by year"><option value="">All years</option>${stats.years.filter(y => y.count).map(y => `<option value="${y.year}" ${talkYear == y.year ? 'selected':''}>${y.year}</option>`).join('')}</select><select id="talk-city" aria-label="Filter talks by venue"><option value="">All venues</option>${stats.cities.map(c => `<option value="${esc(c.city)}" ${talkCity === c.city ? 'selected':''}>${esc(c.city)}</option>`).join('')}</select><label class="checkbox-label"><input id="abstracts-only" type="checkbox" ${abstractsOnly ? 'checked':''}>With abstract</label>${speakerFilter ? `<span class="filter-token">${esc(speakerFilter)}<button id="remove-speaker" aria-label="Remove speaker filter">×</button></span>`:''}<button id="clear-talks" class="text-button">Clear filters</button></div><p id="talk-results-label" class="results-label" aria-live="polite"></p><div id="talk-results"></div></div>`;
  $('#talk-search').addEventListener('input',event => {talkQuery = event.target.value;updateTalkResults();});
  $('#talk-year').addEventListener('change',event => {talkYear = event.target.value;updateTalkResults();});
  $('#talk-city').addEventListener('change',event => {talkCity = event.target.value;updateTalkResults();});
  $('#abstracts-only').addEventListener('change',event => {abstractsOnly = event.target.checked;updateTalkResults();});
  $('#remove-speaker')?.addEventListener('click',() => {speakerFilter = '';renderTalkSearch();});
  $('#clear-talks').addEventListener('click',() => {talkQuery = '';talkYear = '';talkCity = '';abstractsOnly = false;speakerFilter = '';renderTalkSearch();});
  updateTalkResults();
}
function updateSpeakerRows() {
  const filtered = ranking.filter(s => !speakerQuery || norm(s.name).includes(norm(speakerQuery)));
  $('#speaker-table-body').innerHTML = filtered.slice(0,speakerLimit).map(s => `<tr><td>${s.rank}</td><td><button class="speaker-name" data-speaker="${esc(s.name)}">${esc(s.name)}</button><div class="speaker-workshops">LQP ${s.workshops.join(', ')}</div></td><td class="speaker-score">${s.total}</td></tr>`).join('') || '<tr><td colspan="3">No matching speakers.</td></tr>';
  $('#more-speakers').hidden = filtered.length <= speakerLimit;
  $('#speaker-result-count').textContent = `${filtered.length} speakers${speakerQuery ? ' matching your search':''}`;
  $$('[data-speaker]',$('#speaker-table-body')).forEach(button => button.addEventListener('click',() => {speakerFilter = button.dataset.speaker;talkQuery = '';talkYear = '';talkCity = '';abstractsOnly = false;setView('talks');}));
}
function renderSpeakerRanking() {
  return `<section class="statistics-section"><h2>Most frequent speakers</h2><p class="section-caption">${stats.speaker_credits} speaker credits across ${stats.talk_slots} talks. A joint talk gives each speaker one credit. Select a name to explore their talks.</p><label class="search-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="speaker-search" value="${esc(speakerQuery)}" placeholder="Find a speaker" aria-label="Search speaker ranking"></label><table class="speaker-table"><thead><tr><th scope="col">Rank</th><th scope="col">Speaker and workshops</th><th scope="col">Talks</th></tr></thead><tbody id="speaker-table-body"></tbody></table><p id="speaker-result-count" class="section-caption" style="margin-top:12px"></p><button id="more-speakers" class="button more-results">Show all speakers</button></section>`;
}
function renderStatistics() {
  const maxCity = Math.max(...stats.cities.map(c => c.count));
  $('#content').innerHTML = `<div class="document"><header class="view-heading"><span class="eyebrow">THE SERIES AT A GLANCE</span><h1>Workshops in numbers</h1><p>The first LQP workshop took place in Göttingen in 1997.</p></header><div class="stat-grid"><div><strong class="stat-value">${stats.workshops}</strong><span class="stat-label">workshops</span></div><div><strong class="stat-value">${stats.talk_slots}</strong><span class="stat-label">documented talks</span></div><div><strong class="stat-value">${stats.speakers}</strong><span class="stat-label">speakers</span></div><div><strong class="stat-value">${stats.abstracts}</strong><span class="stat-label">recovered abstracts</span></div></div><section class="statistics-section"><h2>Three decades of meetings</h2><p class="section-caption" id="year-chart-caption" aria-live="polite">Workshops per year. Select a year to browse its programmes.</p><div class="year-chart" role="group" aria-label="Workshops per year">${stats.years.map((y,i) => `<button class="year-bar" data-year="${y.year}" aria-label="${y.year}: ${plural(y.count,'workshop')}" title="${y.year}: ${plural(y.count,'workshop')}"><span class="year-count">${y.count || ''}</span><span class="year-stick" style="height:${Math.max(y.count * 30,2)}px"></span>${i % 5 === 0 || i === stats.years.length-1 ? `<span class="year-number">${y.year}</span>`:''}</button>`).join('')}</div></section><section class="statistics-section"><div id="venue-map" class="venue-map"></div><div class="venue-bars" style="--venue-rows:${Math.ceil(stats.cities.length/2)}">${stats.cities.map(c => `<button class="venue-bar" data-venue="${esc(c.city)}" aria-label="${esc(c.city)}: ${plural(c.count,'workshop')}"><span class="bar-label">${esc(c.city)}</span><span class="bar-track"><span class="bar-fill" style="width:${100*c.count/maxCity}%"></span></span><span class="bar-count">${c.count}</span></button>`).join('')}</div></section><section class="statistics-section talk-total"><h2>Talks so far: ${stats.talk_slots}</h2></section>${SITE_FEATURES.speakerRanking ? renderSpeakerRanking() : ''}</div>`;
  mountVenueMap($('#venue-map'),data,(city,workshops) => {
    const years = new Set(workshops.map(w => w.start.slice(0,4)));
    $$('[data-year]',$('#content')).forEach(button => {
      const year = button.dataset.year, active = years.has(year);
      button.classList.toggle('is-venue-year',active);
      const count = stats.years.find(y => String(y.year) === year).count;
      const venueCount = workshops.filter(w => w.start.startsWith(year)).length;
      button.style.setProperty('--venue-share',`${count ? 100*venueCount/count : 0}%`);
      const description = `${year}: ${plural(count,'workshop')}${active ? `; ${plural(venueCount,'workshop')} in ${city}` : ''}`;
      button.setAttribute('aria-label',description);button.title=description;
    });
    $$('[data-venue]',$('#content')).forEach(button => button.setAttribute('aria-pressed',String(button.dataset.venue === city)));
    $('#year-chart-caption').textContent = city ? (years.size ? `${city}: orange portions show its ${plural(workshops.length,'workshop')} (${[...years].sort().join(', ')}). Full bars show yearly totals.` : `${city}: no past workshops in this archive.`) : 'Workshops per year. Select a year to browse its programmes.';
  });
  $$('[data-year]',$('#content')).forEach(button => button.addEventListener('click',() => {navQuery = button.dataset.year;navCity = '';$('#workshop-search').value = navQuery;$('#city-filter').value = '';const first = data.find(w => w.start.startsWith(navQuery));if (first) setView('programme',first.number);else {renderWorkshopNav();flash(`No workshop is recorded for ${navQuery}.`);}}));
  $$('[data-venue]',$('#content')).forEach(button => button.addEventListener('click',() => {const select = $('#venue-map select');select.value=button.dataset.venue;select.dispatchEvent(new Event('change'));}));
  if (SITE_FEATURES.speakerRanking) {
  $('#speaker-search').addEventListener('input',event => {speakerQuery = event.target.value;speakerLimit = 20;updateSpeakerRows();});
  $('#more-speakers').addEventListener('click',() => {speakerLimit = ranking.length;updateSpeakerRows();});
  updateSpeakerRows();
  }
}
function renderSources() {
  $('#content').innerHTML = `<div class="document"><header class="view-heading"><span class="eyebrow">DOCUMENTATION</span><h1>Sources &amp; coverage</h1><p>Dates and venues are checked against the LQP2 event archive and the workshop records. Programmes come from surviving university pages, original files and archived copies.</p></header><div class="source-chips">${sourceLink('https://www.lqp2.org/events/archive','LQP2 event archive')}</div><div class="archive-notes" style="margin:25px 0"><strong>52 programmes available.</strong> Fifty-one have been recovered from original documentation; workshop 26 is reconstructed from its surviving web record. Programme 27 remains missing. Unprinted times are left unstated, and abstracts appear only where recovered.</div>${renderDownloads()}<div class="sources-list">${data.map(w => `<details class="source-record" id="source-w${w.number}"><summary><strong>${String(w.number).padStart(2,'0')}</strong><span class="source-city">${esc(w.city)} · ${String(w.start).slice(0,4)}</span><span class="source-status">${isMissing(w) ? 'Programme missing' : w.number === 26 ? 'Reconstructed':'Documented'}</span></summary><div class="source-body"><p class="section-caption">${esc(dateRange(w.start,w.end))}<br>${esc(w.venue)}</p><ul>${workshopSources(w).map(url => `<li><span class="source-label">${url.includes('web.archive.org') ? 'Archived record' : url.includes('lqp2.org') ? 'LQP2 record':'Workshop source'}</span><a href="${esc(safeURL(url))}" target="_blank" rel="noopener">${esc(url)}</a></li>`).join('')}</ul><button class="text-button" style="margin-top:18px" data-source-programme="${w.number}">View programme</button></div></details>`).join('')}</div></div>`;
  $$('[data-source-programme]',$('#content')).forEach(button => button.addEventListener('click',() => setView('programme',button.dataset.sourceProgramme)));
}
function renderDownloads() {
  const labels = {compact:'Compact history PDF',howto:'TeX HOWTO',comparison:'Typeface comparison',catalogue:'Workshop catalogue',speakers:'Speaker ranking',documentary:'Original documents & websites',source:'Sources ZIP'};
  const links = Object.entries(labels).filter(([key]) => downloads[key] && (key !== 'speakers' || SITE_FEATURES.speakerRanking) && (key !== 'comparison' || SITE_FEATURES.designOptions) && (!['source','howto'].includes(key) || SITE_FEATURES.sourceDownloads)).map(([key,label]) => {const item = downloads[key];return `<a class="button" href="${esc(safeURL(typeof item === 'string' ? item : item.url))}" target="_blank" rel="noopener">${esc(typeof item === 'object' && item.label ? item.label : label)}</a>`;});
  if (activeArchiveDownload()) links.unshift(`<a class="button" data-archive-download href="${esc(safeURL(downloadURL(activeArchiveDownload())))}" target="_blank" rel="noopener">${esc(archiveDownloadLabel())}</a>`);
  return links.length ? `<div class="downloads">${links.join('')}</div>` : '';
}
function applyTheme({persist = true} = {}) {
  if (!PALETTES[theme.palette]) theme.palette = 'lagoon';
  if (!['light','dark','system'].includes(theme.mode)) theme.mode = 'light';
  if (!['plex','inter','brill','georgia'].includes(theme.font)) theme.font = 'plex';
  const dark = theme.mode === 'dark' || (theme.mode === 'system' && systemTheme.matches);
  const palette = PALETTES[theme.palette], colors = palette[dark ? 'dark':'light'];
  const root = document.documentElement;
  root.dataset.mode = dark ? 'dark':'light'; root.style.colorScheme = dark ? 'dark':'light';
  ['accent','blue','gold','paper','ink','muted','canvas'].forEach((key,i) => root.style.setProperty('--'+key,colors[i]));
  root.style.setProperty('--cover',palette.cover);
  root.style.setProperty('--logo-inner',palette.logoInner || colors[2]);
  root.style.setProperty('--accent-soft',`color-mix(in srgb, ${colors[0]} 12%, ${colors[3]})`);
  root.style.setProperty('--blue-pale',`color-mix(in srgb, ${colors[1]} 12%, ${colors[3]})`);
  root.style.setProperty('--rule',`color-mix(in srgb, ${colors[4]} 20%, ${colors[3]})`);
  root.style.setProperty('--on-accent',dark ? '#152126':'#ffffff');
  theme.fontSize = Math.min(22,Math.max(16,Number(theme.fontSize) || 17));
  theme.lineHeight = Math.min(1.85,Math.max(1.35,Number(theme.lineHeight) || 1.5));
  root.style.setProperty('--body-font',theme.font === 'brill' ? 'BrillLocal, Georgia, serif' : theme.font === 'georgia' ? 'Georgia, serif' : theme.font === 'inter' ? 'Inter, Arial, sans-serif' : 'Plex, Arial, sans-serif');
  root.style.setProperty('--ui-font',theme.font === 'inter' ? 'Inter, Arial, sans-serif' : 'Plex, Arial, sans-serif');
  root.style.setProperty('--doc-size',theme.fontSize+'px');root.style.setProperty('--doc-leading',theme.lineHeight);
  $$('input[name="font"]').forEach(input => input.checked = input.value === theme.font);
  $('#brill-note').hidden = theme.font !== 'brill';
  $('#font-size').value = theme.fontSize;$('#font-size-output').textContent = theme.fontSize+' px';
  $('#line-height').value = theme.lineHeight;$('#line-height-output').textContent = Number(theme.lineHeight).toFixed(2);
  $$('[data-mode]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mode === theme.mode)));
  $$('[data-palette]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.palette === theme.palette)));
  $('#mode-toggle').textContent = dark ? '☀':'☾';
  $('#mode-toggle').setAttribute('aria-label',`Switch to ${dark ? 'light':'dark'} theme`);
  $('#mode-toggle').title = $('#mode-toggle').getAttribute('aria-label');
  if (persist) try {localStorage.setItem('lqp-design-studio-theme',JSON.stringify(theme));} catch {}
}
function setDesignOpen(open) {
  open = SITE_FEATURES.designOptions && open;
  $('#design-toggle').hidden = !SITE_FEATURES.designOptions;
  $('#design-panel').hidden = !open;
  if (!open && $('#design-panel').contains(document.activeElement)) $('#design-toggle').focus();
  $('#app-shell').classList.toggle('design-hidden',!open);$('#design-toggle').setAttribute('aria-expanded',String(open));
  if (SITE_FEATURES.designOptions) try {localStorage.setItem('lqp-design-studio-panel',String(open));} catch {}
}
function bindStaticControls() {
  $('#mobile-browse').addEventListener('click',() => {
    const open = $('#mobile-browse').getAttribute('aria-expanded') !== 'true';
    $('#mobile-browse').setAttribute('aria-expanded',String(open));
    $('#mobile-browse span').textContent = open ? '−':'＋';
  });
  $('#workshop-list').addEventListener('click',event => {
    if (event.target.closest('.workshop-link') && matchMedia('(max-width:610px)').matches) {
      $('#mobile-browse').setAttribute('aria-expanded','false');$('#mobile-browse span').textContent = '＋';
      $('#mobile-browse').focus();
    }
  });
  $$('.main-nav [data-view]').forEach(button => button.addEventListener('click',() => setView(button.dataset.view)));
  $('.brand').addEventListener('click',event => {event.preventDefault();setView('overview');});
  $('#workshop-search').addEventListener('input',event => {navQuery = event.target.value;renderWorkshopNav();});
  $('#city-filter').addEventListener('change',event => {navCity = event.target.value;renderWorkshopNav();});
  $('#clear-nav').addEventListener('click',() => {navQuery = '';navCity = '';$('#workshop-search').value = '';$('#city-filter').value = '';renderWorkshopNav();});
  $('#nav-sort').addEventListener('click',event => {navAscending = !navAscending;event.target.textContent = navAscending ? 'Oldest first':'Newest first';renderWorkshopNav();});
  $('#design-toggle').addEventListener('click',() => setDesignOpen($('#design-toggle').getAttribute('aria-expanded') !== 'true'));
  $('#design-close').addEventListener('click',() => setDesignOpen(false));
  $$('input[name="font"]').forEach(input => input.addEventListener('change',() => {theme.font = input.value;applyTheme();}));
  $('#palette-choices').innerHTML = Object.entries(PALETTES).map(([id,p]) => `<button data-palette="${id}" aria-pressed="false"><span class="palette-preview" aria-hidden="true">${[p.cover,...p.light.slice(0,3)].map(c=>`<i style="background:${c}"></i>`).join('')}</span><strong>${p.name}</strong><small>${p.description}</small></button>`).join('');
  $$('[data-palette]').forEach(button => button.addEventListener('click',() => {theme.palette = button.dataset.palette;applyTheme();}));
  $$('[data-mode]').forEach(button => button.addEventListener('click',() => {theme.mode = button.dataset.mode;applyTheme();}));
  $('#mode-toggle').addEventListener('click',() => {theme.mode = document.documentElement.dataset.mode === 'dark' ? 'light':'dark';try {localStorage.setItem('lqp-appearance',theme.mode);} catch {}applyTheme();});
  systemTheme.addEventListener('change',() => {if (theme.mode === 'system') applyTheme({persist:false});});
  $('#font-size').addEventListener('input',event => {theme.fontSize = Number(event.target.value);applyTheme();});
  $('#line-height').addEventListener('input',event => {theme.lineHeight = Number(event.target.value);applyTheme();});
  $('#reset-theme').addEventListener('click',() => {theme = {...DEFAULT_THEME};applyTheme();flash('Default design restored.');});
  $('#export-theme').addEventListener('click',() => {
    const exported = {...theme, paletteColors:PALETTES[theme.palette]};
    const blob = new Blob([JSON.stringify(exported,null,2)+'\n'],{type:'application/json'});const url = URL.createObjectURL(blob);const a = document.createElement('a');a.href = url;a.download = 'LQP-theme.json';document.body.append(a);a.click();a.remove();setTimeout(() => URL.revokeObjectURL(url),1000);flash('Theme exported.');
  });
  window.addEventListener('popstate',() => {readHash();updateView(false);});
  document.addEventListener('keydown',event => {if (event.key === '/' && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) {event.preventDefault();if (view !== 'talks') setView('talks');$('#talk-search')?.focus();}if (event.key === 'Escape' && $('#design-toggle').getAttribute('aria-expanded') === 'true') setDesignOpen(false);});
}
async function start() {
  new ResizeObserver(() => document.documentElement.style.setProperty("--header-height",$(".app-header").offsetHeight+"px")).observe($(".app-header"));
  bindStaticControls();applyTheme({persist:false});
  let panelOpen = false;if (SITE_FEATURES.designOptions) try {const stored = localStorage.getItem('lqp-design-studio-panel');if (stored !== null) panelOpen = stored === 'true';} catch {}setDesignOpen(panelOpen);
  try {
    [data,renderData,ranking,stats,themes,downloads] = await Promise.all(['archive-data','render-data','speaker-ranking','stats','themes','downloads'].map(name => name === 'speaker-ranking' && !SITE_FEATURES.speakerRanking ? Promise.resolve([]) : fetch(`data/${name}.json?v=${new URL(import.meta.url).searchParams.get("v") || "1"}`, {cache:"no-cache"}).then(response => {if (!response.ok) throw new Error(`Could not load ${name}`);return response.json();})));
    const yearMap = new Map(stats.years.map(y => [y.year,y]));
    const firstYear = Number(stats.first_date.slice(0,4)), lastYear = Number(stats.last_date.slice(0,4));
    stats.years = Array.from({length:lastYear-firstYear+1},(_,i) => yearMap.get(firstYear+i) || {year:firstYear+i,count:0,workshops:[]});
    talks = data.flatMap(workshop => workshop.days.flatMap(day => day.entries.filter(entry => entry.kind === 'talk').map(entry => {const speakers = canonicalSpeakers(entry);return {workshop,day,entry,speakers,search:norm([entry.title,entry.speaker,...speakers,entry.abstract,workshop.city,workshop.number,day.date].join(' '))};})));
    $('#city-filter').innerHTML = '<option value="">All venues</option>'+stats.cities.map(c => `<option value="${esc(c.city)}">${esc(c.city)} (${c.count})</option>`).join('');
    readHash();updateView(false);
    if (!location.hash) history.replaceState(null,'','#overview');
    window.LQPArchive = {data,stats,ranking,talks,renderData};
  } catch (error) {
    $('#content').innerHTML = '<div class="document"><section class="empty-state"><h1>The archive could not load</h1><p>Please reload this page to try again.</p></section></div>';
    console.error(error);
  }
}
start();
