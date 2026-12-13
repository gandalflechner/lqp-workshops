const root=document.documentElement, media=matchMedia('(prefers-color-scheme: dark)');let preference='system';try{preference=localStorage.getItem('lqp-appearance')||'system'}catch{}
function theme(){const dark=preference==='dark'||(preference==='system'&&media.matches);root.dataset.mode=dark?'dark':'light';const b=document.querySelector('#theme');b.textContent=dark?'☀':'☾';b.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`)}theme();media.addEventListener('change',theme);document.querySelector('#theme').onclick=()=>{preference=root.dataset.mode==='dark'?'light':'dark';try{localStorage.setItem('lqp-appearance',preference)}catch{}theme()};
const logo=`<svg class="logo" viewBox="0 0 180 180" role="img" aria-label="LQP logo"><path class="outer" d="M90 8 172 90 90 172 8 90Z"/><path class="inner" d="M90 22 158 90 90 158 22 90Z"/><text x="90" y="104" text-anchor="middle">LQP</text></svg>`;
const papers=[
['Standard Subspaces and Modular Theory — General Theory and Applications to QFT','Ricardo Correa da Silva · Gandalf Lechner · Roberto Longo','5 November 2026',['Modular theory','Quantum field theory']],
['A generalization of the Powers–Størmer–Ogata inequality','Markus B. Fröb','14 September 2026',['Operator algebras']],
['Proper condensates and the Onsager–Penrose condition: A friendly debate on Bose–Einstein condensation','Detlev Buchholz','13 August 2026',['Mathematical physics']],
['Resolvent algebras and limit states of interacting canonical ensembles','Detlev Buchholz','11 July 2026',['Operator algebras']],
['Relative entropy for λφ⁴ in the Rindler wedge','Markus B. Fröb · Albert Much · Kyriakos Papadopoulos','8 July 2026',['Quantum field theory','Relative entropy']],
['Integral representations of f-divergences for general von Neumann algebras','Ricardo Correa da Silva · Markus B. Fröb · Gandalf Lechner · Leonardo Sangaletti','6 July 2026',['Operator algebras','Relative entropy']]
];
const heading=(title,desc,kicker='Local Quantum Physics Crossroads')=>`<div class="hero"><span class="eyebrow">${kicker}</span><h1>${title}</h1><p>${desc}</p>${logo}</div><div class="bands" aria-hidden="true"><i></i><i></i><i></i></div><p class="preview-note">Design preview · representative content from LQP2 · not a live database</p>`;
const eventPanel=`<section class="panel green"><span class="eyebrow">Next in the series</span><h2>LQP workshops</h2><div class="event"><span class="number">LQP 54</span><strong>Erlangen</strong><p>Spring 2027 · dates to be announced</p></div><div class="event"><span class="number">LQP 55</span><strong>Budapest</strong><p>Autumn 2027 · dates to be announced</p></div><a href="#events">Explore events <span aria-hidden="true">→</span></a></section>`;
const communityEvents=[
 {title:'From Randomness to Quantum Theory',subtitle:'A Winter Workshop in Probability and Mathematical Physics',place:'Roma Tre University · Rome, Italy',date:'15–17 February 2027',month:'FEB',days:'15–17',year:'2027',kind:'Workshop',future:true,url:'https://www.iamp.org/page.php?page=page_conferences_c'},
 {title:'Locality in quantum many-body systems',subtitle:'Lieb–Robinson bounds and related methods',place:'Tübingen, Germany',date:'22–26 March 2027',month:'MAR',days:'22–26',year:'2027',kind:'Workshop',future:true,url:'https://www.iamp.org/page.php?page=page_conferences_c'},
 {title:'The vision of Sergio Doplicher in Mathematics and in Physics',place:'Rome, Italy',date:'22 September 2026',month:'SEP',days:'22',year:'2026',kind:'Meeting',future:false,url:'https://lqp2.org/events/archive'},
 {title:'Thermality in Quantum Field Theory in Curved Spacetimes',place:'São Paulo, Brazil',date:'3–7 August 2026',month:'AUG',days:'3–7',year:'2026',kind:'Conference',future:false,url:'https://lqp2.org/events/archive'},
 {title:'Seventeenth Biennial IQSA Conference on Quantum Structures',place:'St. John’s, Newfoundland, Canada',date:'6–10 July 2026',month:'JUL',days:'6–10',year:'2026',kind:'Conference',future:false,url:'https://lqp2.org/events/archive'},
 {title:'Semi-local Quantum Physics',subtitle:'Quantum Reference Frames, Relational Observables, and Measurements in Quantum Field Theory',place:'York, UK',date:'29 June–3 July 2026',month:'JUN–JUL',days:'29–3',year:'2026',kind:'Meeting',future:false,url:'https://lqp2.org/events/archive'}
];
function eventRows(events){return events.map(e=>`<article class="event-row"><div class="date-tile" aria-label="${e.date}"><span>${e.month}</span><strong>${e.days}</strong><small>${e.year}</small></div><div class="event-body"><span class="eyebrow">${e.kind}</span><h3><a href="${e.url}">${e.title}</a></h3>${e.subtitle?`<p class="event-subtitle">${e.subtitle}</p>`:''}<p class="event-place">${e.place}</p><p class="event-date">${e.date}</p><a class="event-source" href="${e.url}">View announcement ↗</a></div></article>`).join('')}
const communityPanel=`<section class="panel green"><span class="eyebrow">Around the community</span><h2>Upcoming events</h2>${communityEvents.filter(e=>e.future).map(e=>`<div class="event"><span class="number">${e.date}</span><strong>${e.title}</strong><p>${e.place}</p></div>`).join('')}<a href="#events">All events →</a></section>`;
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const authorURL=name=>'#papers?author='+encodeURIComponent(name);
const authorNames=paper=>paper[1].split(' · ');
const authorLinks=paper=>authorNames(paper).map(name=>`<a href="${authorURL(name)}" aria-label="Show papers by ${escapeText(name)}">${escapeText(name)}</a>`).join(' <span aria-hidden="true">·</span> ');
function paperRows(list){return list.map((p)=>`<article class="entry"><div class="meta"><span class="type">Paper</span><time>${p[2]}</time></div><h3><a href="#paper-${papers.indexOf(p)}">${p[0]}</a></h3><p class="authors">${authorLinks(p)}</p><div class="tags">${p[3].map(t=>`<span class="tag">${t}</span>`).join('')}</div></article>`).join('')||'<p class="empty">No papers match this search.</p>'}
function demo(){document.querySelector('#demo').showModal()}document.querySelector('#login').onclick=demo;
const people=[
 ["Michael Karowski", "Berlin", "FU Berlin", "Karowski"],
 ["Bert Schroer", "Berlin", "FU Berlin", "Schroer"],
 ["Sergio Albeverio", "Bonn", "Universität Bonn", "Albeverio"],
 ["Rainald Flume", "Bonn", "Universität Bonn", "Flume"],
 ["Christian Bär", "Potsdam", "Universität Potsdam", "Bär"],
 ["Fabrizio Zanello", "Potsdam", "Universität Potsdam", "Zanello"],
 ["Igor Khavkine", "Prague", "Czech Academy of Sciences", "Khavkine"],
 ["Franco Strocchi", "Pisa", "Scuola Normale Superiore", "Strocchi"],
 ["Miklós Rédei", "London", "London School of Economics", "Rédei"],
 ["Ray F. Streater", "London", "King’s College London", "Streater"],
 ["Ian Jubb", "London", "Imperial College London", "Jubb"],
 ["Koen van den Dungen", "Bonn", "Universität Bonn", "van den Dungen"],
 ["Gherardo Piacitelli", "Trieste", "SISSA", "Piacitelli"],
 ["Leon Loveridge", "Kongsberg", "University of South-Eastern Norway", "Loveridge"],
 ["David Brydges", "Vancouver", "University of British Columbia", "Brydges"],
 ["Hendrik Grundling", "Sydney", "University of New South Wales", "Grundling"],
 ["Taku Matsui", "Fukuoka", "Kyushu University", "Matsui"],
 ["Pierre Martinetti", "Genoa", "Università di Genova", "Martinetti"],
 ["Simone Murro", "Genoa", "Università di Genova", "Murro"],
 ["Antoine Géré", "Genoa", "Università di Genova", "Géré"],
 ["Francesco Fidaleo", "Rome", "Università di Roma Tor Vergata", "Fidaleo"],
 ["Luca Giorgetti", "Rome", "Università di Roma Tor Vergata", "Giorgetti"],
 ["Daniele Guido", "Rome", "Università di Roma Tor Vergata", "Guido"],
 ["Gerardo Morsella", "Rome", "Università di Roma Tor Vergata", "Morsella"],
 ["Giuseppe Ruzzi", "Rome", "Università di Roma Tor Vergata", "Ruzzi"],
 ["Yoh Tanimoto", "Rome", "Università di Roma Tor Vergata", "Tanimoto"],
 ["Daniela Cadamuro", "Leipzig", "Universität Leipzig", "Cadamuro"],
 ["Jochen Zahn", "Leipzig", "Universität Leipzig", "Zahn"],
 ["Bernard S. Kay", "York", "University of York", "Kay"],
 ["Nicolò Drago", "Genoa", "Università di Genova", "Drago"],
 ['Klaus Fredenhagen','Hamburg','Universität Hamburg','Fredenhagen'],
 ['Marco Benini','Hamburg','Universität Hamburg','Benini'],
 ['Nicola Pinamonti','Genoa','Università di Genova','Pinamonti'],
 ['Claudio Dappiaggi','Pavia','Università di Pavia','Dappiaggi'],
 ['Francesca Arici','Leiden','Leiden University','Arici'],
 ['Nicolaas P. Landsman','Nijmegen','Radboud University Nijmegen','Landsman'],
 ['Michael Müger','Nijmegen','Radboud University Nijmegen','Müger'],
 ['Wojciech Dybalski','Poznań','AMU Poznań','Dybalski'],
 ['Paweł Duch','Poznań','AMU Poznań','Duch'],
 ['Mihaly Weiner','Budapest','Budapest University of Technology and Economics','Weiner'],
 ['Kornél Szlachanyi','Budapest','Wigner Research Centre for Physics','Szlachanyi'],
 ['Joao C.A. Barata','São Paulo','University of São Paulo (USP)','Barata'],
 ['Christian D. Jäkel','São Paulo','University of São Paulo (USP)','Jäkel'],
 ['Yasuyuki Kawahigashi','Tokyo','The University of Tokyo','Kawahigashi'],
 ['Arthur Jaffe','Cambridge, MA','Harvard University','Jaffe'],
 ['Horacio Casini','Bariloche','Instituto Balseiro','Casini'],
 ['Sebastiano Carpi','Rome','Università di Roma Tor Vergata','Carpi'],
 ['Valter Moretti','Trento','Università di Trento','Moretti'],
 ['Christopher J. Fewster','York','University of York','Fewster'],
 ['Jan Derezinski','Warsaw','University of Warsaw','Derezinski'],
 ['Alan Carey','Canberra','Australian National University','Carey'],
 ['David E. Evans','Cardiff','Cardiff University','Evans'],
 ['Pieter Naaijkens','Cardiff','Cardiff University','Naaijkens'],
 ['Robert M. Wald','Chicago','University of Chicago','Wald'],
 ['Ian Koot','Erlangen','FAU Erlangen–Nürnberg','Koot'],
 ['Gandalf Lechner','Erlangen','FAU Erlangen–Nürnberg','Lechner'],
 ['Hanno Sahlmann','Erlangen','FAU Erlangen–Nürnberg','Sahlmann'],
 ['Ricardo Correa da Silva','Erlangen','FAU Erlangen–Nürnberg','Correa da Silva'],
 ['Thomas Thiemann','Erlangen','FAU Erlangen–Nürnberg','Thiemann'],
 ['Dorothea Bahns','Göttingen','Universität Göttingen','Bahns'],
 ['Detlev Buchholz','Göttingen','Universität Göttingen','Buchholz'],
 ['Karl-Henning Rehren','Göttingen','Universität Göttingen','Rehren'],
 ['Markus B. Fröb','Erlangen','FAU Erlangen–Nürnberg','Fröb'],
 ['Stefan Hollands','Leipzig','Universität Leipzig','Hollands'],
 ['Albert Much','Sharjah','University of Sharjah','Much'],
 ['Leonardo Sangaletti','Genoa','Università di Genova','Sangaletti'],
 ['Rainer Verch','Leipzig','Universität Leipzig','Verch'],
 ['Roberto Longo','Rome','Università di Roma Tor Vergata','Longo'],
 ['Romeo Brunetti','Trento','Università di Trento','Brunetti'],
 ['Harald Grosse','Vienna','Universität Wien','Grosse'],
 ['Heide Narnhofer','Vienna','Universität Wien','Narnhofer'],
 ['Jakob Yngvason','Vienna','Universität Wien','Yngvason'],
 ['Kasia Rejzner','York','University of York','Rejzner'],
 ['Kyriakos Papadopoulos','Shadadiya, Kuwait','Kuwait University','Papadopoulos']
].sort((a,b)=>(a[1]||'zz').localeCompare(b[1]||'zz','en')||a[3].localeCompare(b[3],'en'));
const normaliseSearch=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function peopleGroups(query='',selectedCity='') {
 const terms=normaliseSearch(query).trim().split(/\s+/).filter(Boolean);
 const found=people.filter(p=>selectedCity?p[1]===selectedCity:terms.every(t=>normaliseSearch(p.slice(0,3).join(' ')).includes(t)));
 const grouped=new Map();found.forEach(p=>{const city=p[1]||'Location not listed';if(!grouped.has(city))grouped.set(city,[]);grouped.get(city).push(p)});
 document.querySelector('#people-count').textContent=`${found.length} of ${people.length} people · ${grouped.size} location groups`;
 document.querySelector('#people-clear').hidden=!query;
 return [...grouped].map(([city,rows])=>`<section class="people-group"><h2>${escapeText(city)} <span>${rows.length}</span></h2><ul>${rows.map(([name,,institution])=>{const count=papers.filter(p=>authorNames(p).includes(name)).length;return `<li class="person-row"><strong>${escapeText(name)}</strong><span class="person-affiliation">${escapeText(institution)}</span>${count?`<a href="${authorURL(name)}">${count} ${count===1?'paper':'papers'} in preview →</a>`:'<span class="person-no-papers">No papers in this sample</span>'}</li>`}).join('')}</ul></section>`).join('')||'<p class="empty">No people match this search. Try a name, city or institution.</p>';
}

function globalResults(query){
 const terms=normaliseSearch(query).trim().split(/\s+/).filter(Boolean);
 if(!terms.length)return '<p class="empty">Search by name, topic, place or year. Combine terms, for example <strong>Buchh 2026</strong>.</p>';
 const items=[
 ...papers.map((p,i)=>({type:'Papers',title:p[0],detail:p[1]+' · '+p[2],text:p.flat().join(' '),url:'#paper-'+i})),
 ...people.map(p=>({type:'People',title:p[0],detail:p[1]+' · '+p[2],text:p.slice(0,3).join(' '),url:'#people?q='+encodeURIComponent(p[0])})),
 ...communityEvents.map(e=>({type:'Events',title:e.title,detail:e.place+' · '+e.date,text:[e.title,e.subtitle||'',e.place,e.date,e.kind].join(' '),url:e.url})),
 {type:'Events',title:'LQP 54 · Erlangen',detail:'Spring 2027 · dates to be announced',text:'LQP 54 workshop Erlangen spring 2027',url:'#events'},
 {type:'Events',title:'LQP 55 · Budapest',detail:'Autumn 2027 · dates to be announced',text:'LQP 55 workshop Budapest autumn 2027',url:'#events'},
 {type:'Jobs',title:'Junior Professor in Mathematical Physics / Theoretical Mathematics',detail:'FAU Erlangen · archived · deadline 20 September 2026',text:'Junior Professor Mathematical Physics Theoretical Mathematics FAU Erlangen archived 20 September 2026',url:'#jobs'},
 {type:'Jobs',title:'PhD Positions in Physics (including mathematical physics)',detail:'Pavia, Italy · archived · deadline 30 June 2026',text:'PhD positions physics mathematical Pavia Italy archived 30 June 2026',url:'#jobs'},
 {type:'Books',title:'Local Quantum Physics: Fields, Particles, Algebras',detail:'Rudolf Haag · second edition · Springer, 1996',text:'Local Quantum Physics Fields Particles Algebras Rudolf Haag second edition Springer 1996',url:'#bibliography'},
 {type:'Pages',title:'About LQP',detail:'Aims, foundations and research topics',text:" \n \"LQP Crossroads\" is an international forum for information exchange among scientists working on mathematical, conceptual, and constructive problems in local relativistic quantum physics (LQP). \n Aims of LQP \n LQP is an approach to quantum field theory which complements other modern developments in relativistic quantum field theory. It is particularly powerful for structural analysis but has also proven to be useful in the rigorous treatment of models. \n Its setting is designed to describe a large variety of physical systems ranging from the constituents of elementary particles to relativistic bulk matter. It is based on the fundamental principles underlying Quantum Theory and Relativity - most prominently the statistical interpretation of QT, the spacetime localizability of physical observables, Einstein causality, and relativistic invariance. \n The LQP approach emphasizes that the physical content of a quantum field theory is intrinsically determined by the algebraic relations between its local observables. One of its principal aims is therefore the unambiguous characterization, classification, and physical interpretation of local quantum theories in terms of the algebras of observables. \n The following list of topics, being presently in the center of interest of the G\u00f6ttingen LQP group, might give an idea of the broad spectrum of questions within the context of LQP: \n \n Construction and classification of local quantum field theories using recent progress in modular theory; characterization in terms of phase space properties. \n Development of algebraic concepts and analytical methods for discussing the particle and symmetry aspects of local gauge theories at small and large spacetime scales (ultra- and infraparticles). \n Consolidation of the mathematical treatment and physical interpretation of relativistic (non-) equilibrium states. \n Extension of the framework to include quantum gravitation with methods of microlocal analysis and non-commutative geometry. \n Analysis of low-dimensional quantum field theory models. \n Implementation of \"holographic\" relations between quantum field theories in different dimensions. \n \n To treat these problems, methods from several disciplines in mathematics and physics have to be combined and further developed. This requires and stimulates an exchange between groups with expertise in quite different areas, ranging from differential geometry, functional analysis, the theory of operator algebras and non-commutative geometry on the mathematical side to general relativity, the foundations of quantum theory, quantum statistical mechanics and quantum field theory (including its modern ramifications) in physics. LQP also arouses the interest of philosophers of science who contribute to its conceptual foundations. \n The results of these combined efforts are expected to demonstrate the potential of the theory and to provide vital impulses to future applications. \n ",url:'#about'},
 {type:'Pages',title:'LQP workshop series archive',detail:'Past editions, programmes and talks · since 1997',text:'LQP workshop series archive history programmes talks statistics venues since 1997',url:'../'}
 ];
 const found=items.filter(item=>terms.every(t=>normaliseSearch(item.text).includes(t)));
 const groups=new Map();found.forEach(item=>{if(!groups.has(item.type))groups.set(item.type,[]);groups.get(item.type).push(item)});
 return `<p class="global-result-count" role="status">${found.length} ${found.length===1?'result':'results'} for <strong>${escapeText(query)}</strong> · preview content only</p>`+([...groups].map(([type,rows])=>`<section class="global-result-group"><h2>${type} <span>${rows.length}</span></h2>${rows.map(item=>`<article><h3><a href="${escapeText(item.url)}">${escapeText(item.title)}</a></h3><p>${escapeText(item.detail)}</p></article>`).join('')}</section>`).join('')||'<p class="empty">No matches in this preview. Try fewer words or another name, place or topic.</p>');
}

function render(){const fragment=location.hash.slice(1)||'home';const route=fragment.split('?')[0];const author=new URLSearchParams(fragment.split('?')[1]||'').get('author');const authorPapers=author?papers.filter(p=>authorNames(p).includes(author)):papers;document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(route.startsWith('paper-')?'papers':route))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});let html='';
if(route==='home')html=heading('Local Quantum Physics<br>Crossroads','An international platform for information exchange among scientists working on mathematical, conceptual, and constructive problems in local relativistic quantum physics (LQP).','Welcome to LQP2')+`<div id="home-search-slot"></div><div class="welcome"><div class="welcome-copy"><p>This website gathers information about various LQP (local quantum physics) related items. Feel free to add papers to the article database and books to the bibliography. You are also encouraged to post information about upcoming events and job opportunities.</p><p>In case you spot a bug, have suggestions for improvements or want to help with development, please let the administrators know via the <a href="https://www.lqp2.org/contact">contact form</a> (login required).</p><p>More information about the features of lqp2.org can be found on the <a href="https://www.lqp2.org/documentation">documentation page</a>.</p></div><button class="primary" data-demo>Contribute to LQP2 <span aria-hidden="true">↗</span></button></div><div class="columns"><section><div class="section-title"><h2>Latest contributions</h2><a href="#papers">All papers →</a></div><div class="filters" aria-label="Filter contributions"><button aria-pressed="true" data-filter="all">All topics</button><button aria-pressed="false" data-filter="Operator algebras">Operator algebras</button><button aria-pressed="false" data-filter="Quantum field theory">Quantum field theory</button></div><div id="results">${paperRows(papers.slice(0,4))}</div></section><aside>${communityPanel}<section class="panel"><span class="eyebrow">Stay connected</span><h2>Follow what matters</h2><p>Papers, events or opportunities—choose the updates you would like to receive.</p><button data-demo>Set notification preferences →</button></section><div class="quick-links"><a href="#people">People &amp; community <span>→</span></a><a href="#bibliography">Books &amp; references <span>→</span></a><a href="#jobs">Academic opportunities <span>→</span></a></div></aside></div>`;
else if(route==='search')html=heading('Search','Find papers, people, events and more across LQP2.')+`<div id="home-search-slot"></div>`;
else if(route==='papers')html=heading('Papers','Preprints and publications in local quantum physics.')+`<div class="listing"><label class="search-row"><span class="sr-only" hidden>Search papers</span><input id="search" aria-label="Search papers" placeholder="Search title, author, year or keywords…" aria-describedby="paper-search-hint" type="search"></label><p id="paper-search-hint" class="muted">Combine terms in any order, e.g. Buchh 2026.</p><div class="paper-scope">${author?`<p>By <strong>${escapeText(author)}</strong> <span class="muted">· ${authorPapers.length} ${authorPapers.length===1?'paper':'papers'} in this preview</span></p><a href="#papers">Show all papers ×</a>`:'<p class="muted">A selection of six papers · newest first</p>'}</div><div id="results" aria-live="polite">${paperRows(authorPapers)}</div></div>`;
else if(route.startsWith('paper-')&&papers[Number(route.slice(6))]){const p=papers[Number(route.slice(6))];html=heading('Research paper','A preview of an individual publication.')+`<div class="listing"><a href="#papers">← Back to papers</a><article class="entry"><span class="eyebrow">${p[2]}</span><h2 style="font-size:32px">${p[0]}</h2><p class="authors">${authorLinks(p)}</p><div class="tags">${p[3].map(t=>`<span class="tag">${t}</span>`).join('')}</div><details open><summary>About this record</summary><p>This title and its authors are taken from the LQP2 paper listing. Abstracts, publication details and downloadable files have not been migrated into this visual preview. Topic labels here illustrate the proposed design.</p></details><p style="margin-top:24px"><a class="primary" href="https://lqp2.org/search">Browse the original paper database ↗</a></p></article></div>`}
else if(route==='events')html=heading('Events','Workshops, conferences and conversations across the community.')+`<div class="columns events-layout"><section><div class="section-title"><h2>Upcoming events</h2><span class="muted">2027</span></div>${eventRows(communityEvents.filter(e=>e.future))}<div class="section-title past-heading"><h2>Past events</h2><span class="muted">2026</span></div>${eventRows(communityEvents.filter(e=>!e.future))}<p class="event-credit">Selected announcements from <a href="https://www.iamp.org/page.php?page=page_conferences_c">IAMP</a> and the <a href="https://lqp2.org/events/archive">LQP2 event archive</a>. A design sample, not a complete calendar.</p></section><aside>${eventPanel.replace('<a href="#events">Explore events <span aria-hidden="true">→</span></a>','<p>Explore past editions, programmes and talks.</p><a class="workshop-archive-link" href="../"><span>LQP workshop series archive</span><span aria-hidden="true">→</span></a>')}<section class="panel"><span class="eyebrow">Share with the community</span><h2>Organising an event?</h2><p>Bring your workshop, conference or school to the attention of the LQP community.</p><button data-demo>Announce an event →</button></section><div class="quick-links"><a href="../#programme/53">LQP 53 · Hannover archive <span>→</span></a></div></aside></div>`;
else if(route==='jobs')html=heading('Opportunities','Academic positions in mathematical and quantum physics.')+`<div class="listing"><p class="muted">Archived examples from LQP2, included to illustrate the layout. These deadlines have passed.</p><article class="entry"><div class="meta"><span class="type">Archived position</span><span>Deadline: 20 September 2026</span></div><h3>Junior Professor in Mathematical Physics / Theoretical Mathematics</h3><p class="authors">FAU Erlangen</p><a href="https://lqp2.org">Original LQP2 website ↗</a></article><article class="entry"><div class="meta"><span class="type">Archived position</span><span>Deadline: 30 June 2026</span></div><h3>PhD Positions in Physics (including mathematical physics)</h3><p class="authors">Pavia, Italy</p><a href="https://lqp2.org">Original LQP2 website ↗</a></article></div>`;
else if(route==='people')html=heading('People','The researchers behind the papers and conversations.')+`<div class="people-toolbar"><label class="search-row"><input id="people-search" type="search" aria-label="Search people" placeholder="Search names, cities or institutions…"></label><button id="people-clear" hidden>Clear search</button></div><p id="people-count" class="muted" role="status" aria-live="polite"></p><div id="people-results"></div><p class="directory-note">A sample directory, grouped by city and alphabetically by surname within each city. Affiliations mainly reflect the <a href="https://lqp2.org/users">LQP2 directory</a> and may not be current. Selected affiliations have been updated from university and researcher pages; the full directory has not yet been audited.</p><section class="directory-map-section" aria-labelledby="directory-map-title"><div class="section-title"><h2 id="directory-map-title">Community locations</h2></div><div id="people-map" class="people-map" aria-label="Directory locations"></div></section>`;
else if(route==='bibliography')html=heading('Bibliography','Books and reference works for local quantum physics.')+`<div class="listing"><article class="entry"><span class="eyebrow">Foundations</span><h2>Local Quantum Physics</h2><p>Fields, Particles, Algebras</p><p class="authors">Rudolf Haag · second edition · Springer, 1996</p><p class="muted">A representative book entry. The full bibliography has not yet been imported.</p></article></div>`;
else if(route==='about')html=heading('About','Local Quantum Physics Crossroads')+`<article class="about-copy">
<p>"LQP Crossroads" is an international forum for information exchange among scientists working on mathematical, conceptual, and constructive problems in local relativistic quantum physics (LQP).</p>
<h2>Aims of LQP</h2>
<p>LQP is an approach to quantum field theory which complements other modern developments in relativistic quantum field theory. It is particularly powerful for structural analysis but has also proven to be useful in the rigorous treatment of models.</p>
<p>Its setting is designed to describe a large variety of physical systems ranging from the constituents of elementary particles to relativistic bulk matter. It is based on the fundamental principles underlying Quantum Theory and Relativity - most prominently the statistical interpretation of QT, the spacetime localizability of physical observables, Einstein causality, and relativistic invariance.</p>
<p>The LQP approach emphasizes that the physical content of a quantum field theory is intrinsically determined by the algebraic relations between its local observables. One of its principal aims is therefore the unambiguous characterization, classification, and physical interpretation of local quantum theories in terms of the algebras of observables.</p>
<p>The following list of topics, being presently in the center of interest of the Göttingen LQP group, might give an idea of the broad spectrum of questions within the context of LQP:</p>
<ul>
<li>Construction and classification of local quantum field theories using recent progress in modular theory; characterization in terms of phase space properties.</li>
<li>Development of algebraic concepts and analytical methods for discussing the particle and symmetry aspects of local gauge theories at small and large spacetime scales (ultra- and infraparticles).</li>
<li>Consolidation of the mathematical treatment and physical interpretation of relativistic (non-) equilibrium states.</li>
<li>Extension of the framework to include quantum gravitation with methods of microlocal analysis and non-commutative geometry.</li>
<li>Analysis of low-dimensional quantum field theory models.</li>
<li>Implementation of "holographic" relations between quantum field theories in different dimensions.</li>
</ul>
<p>To treat these problems, methods from several disciplines in mathematics and physics have to be combined and further developed. This requires and stimulates an exchange between groups with expertise in quite different areas, ranging from differential geometry, functional analysis, the theory of operator algebras and non-commutative geometry on the mathematical side to general relativity, the foundations of quantum theory, quantum statistical mechanics and quantum field theory (including its modern ramifications) in physics. LQP also arouses the interest of philosophers of science who contribute to its conceptual foundations.</p>
<p>The results of these combined efforts are expected to demonstrate the potential of the theory and to provide vital impulses to future applications.</p>
</article>`;
else {location.hash='home';return}
document.querySelector('#header-search-host').append(document.querySelector('#global-search-widget'));document.querySelector('main').innerHTML=html;placeGlobalSearch(route,fragment);const peopleSearch=document.querySelector('#people-search');if(peopleSearch){peopleSearch.value=new URLSearchParams(fragment.split('?')[1]||'').get('q')||'';let map,selectedCity='';const update=()=>{document.querySelector('#people-results').innerHTML=peopleGroups(peopleSearch.value,selectedCity);map?.setQuery(peopleSearch.value,selectedCity)};peopleSearch.oninput=()=>{selectedCity='';update()};document.querySelector('#people-clear').onclick=()=>{selectedCity='';peopleSearch.value='';update();peopleSearch.focus()};update();map=mountPeopleMap(document.querySelector('#people-map'),people,city=>{selectedCity=city;peopleSearch.value=city;update();document.querySelector('.people-toolbar').scrollIntoView({behavior:'smooth',block:'start'})});map.setQuery(peopleSearch.value)}document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=demo);document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelector('#results').innerHTML=paperRows(b.dataset.filter==='all'?papers.slice(0,4):papers.filter(p=>p[3].includes(b.dataset.filter)))});const search=document.querySelector('#search');if(search)search.oninput=()=>{const terms=normaliseSearch(search.value).trim().split(/\s+/).filter(Boolean);document.querySelector('#results').innerHTML=paperRows(authorPapers.filter(p=>{const text=normaliseSearch(p.flat().join(' '));return terms.every(term=>text.includes(term))}))};document.title=(route==='home'?'LQP2':route.startsWith('paper-')?'Paper':route[0].toUpperCase()+route.slice(1))+' · Design preview';window.scrollTo(0,0)}window.addEventListener('hashchange',render);
const globalSearch=document.querySelector('#global-search'), searchWidget=document.querySelector('#global-search-widget'), searchToggle=document.querySelector('#search-toggle'), searchHost=document.querySelector('#header-search-host');
function updateLiveSearch(){
 const query=globalSearch.value.trim(), results=document.querySelector('#live-search-results');
 results.hidden=!query;
 results.innerHTML=query?globalResults(query):'';
}
function placeGlobalSearch(route,fragment){
 const slot=document.querySelector('#home-search-slot');
 searchToggle.hidden=!!slot;
 searchHost.hidden=true;
 searchToggle.setAttribute('aria-expanded','false');
 if(slot)slot.append(searchWidget);
 globalSearch.value=route==='search'?(new URLSearchParams(fragment.split('?')[1]||'').get('q')||''):'';
 updateLiveSearch();
}
searchToggle.onclick=()=>{const open=searchHost.hidden;searchHost.hidden=!open;searchToggle.setAttribute('aria-expanded',String(open));if(open)globalSearch.focus()};
globalSearch.oninput=updateLiveSearch;
globalSearch.onkeydown=e=>{if(e.key==='Escape'){if(!searchHost.hidden){searchHost.hidden=true;searchToggle.setAttribute('aria-expanded','false');searchToggle.focus()}else{globalSearch.value='';updateLiveSearch()}}};
document.querySelector('#global-search-form').onsubmit=e=>{e.preventDefault();const hash='#search?q='+encodeURIComponent(globalSearch.value.trim());if(location.hash===hash)render();else location.hash=hash};
render();
