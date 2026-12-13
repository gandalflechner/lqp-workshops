// Editorial copy for all pages is loaded from site-text.md, separately from layout and records.
let siteText=null;
let personProfiles={};
const requiredSiteTextKeys=["welcome", "title", "subtitle", "preview-label", "preview-description", "introduction", "contribute-button", "feed-title", "feed-description", "filter-all", "filter-papers", "filter-events", "filter-jobs", "filter-people", "show-more", "feed-count", "events-kicker", "events-title", "events-link", "notifications-kicker", "notifications-title", "notifications-description", "notifications-button", "people-link", "books-link", "jobs-link", "search-placeholder", "search-button", "search-hint", "search-page-title", "search-page-description", "papers-page-title", "papers-page-description", "paper-title", "paper-description", "events-page-title", "events-page-description", "jobs-page-title", "jobs-page-description", "people-page-title", "people-page-description", "bibliography-page-title", "bibliography-page-description", "about-page-title", "about-page-description", "site-name", "about-body", "papers-search-placeholder", "papers-search-hint", "people-search-placeholder", "people-clear-search", "people-map-title", "jobs-archive-note", "events-upcoming-title", "events-past-title", "events-share-kicker", "events-share-title", "events-share-description", "events-share-button", "bibliography-note", "paper-back", "paper-abstract-title", "paper-abstract-missing", "people-directory-note", "nav-home", "nav-papers", "nav-events", "nav-jobs", "nav-people", "nav-bibliography", "nav-about", "footer-contact", "footer-note", "footer-current-site", "demo-kicker", "demo-title", "demo-description", "demo-button", "paper-published-in", "paper-published-link", "paper-arxiv-link", "paper-arxiv-pdf", "paper-publication-unverified", "about-documentation-title", "about-documentation-description", "about-documentation-link", "about-contact-title", "about-contact-description", "about-contact-link", "about-contact-note", "person-homepage-label", "person-directory-link", "person-fallback-description", "person-affiliation-missing", "person-papers-title", "person-papers-note", "person-no-papers", "person-talks-title", "person-talks-loading", "person-no-talks"];
function parseSiteTextMarkdown(markdown){
 const result={};let key=null;
 for(const line of markdown.replace(/\r/g,'').split('\n')){
  const match=line.match(/^## ([a-z][a-z0-9-]*)\s*$/);
  if(match){key=match[1];if(Object.hasOwn(result,key))throw new Error(`Duplicate text section: ${key}`);result[key]=''}
  else if(key)result[key]+=line+'\n';
 }
 for(const key of Object.keys(result))result[key]=result[key].trim();
 for(const key of requiredSiteTextKeys){if(!Object.hasOwn(result,key))throw new Error(`Missing text section: ${key}`);result[key]=result[key].trim()}
 return result;
}
const copy=key=>escapeText(siteText[key]);
function inlineCopy(text){
 const links=/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;let html='',start=0;
 for(const match of text.matchAll(links)){html+=escapeText(text.slice(start,match.index))+`<a href="${escapeText(match[2])}">${escapeText(match[1])}</a>`;start=match.index+match[0].length}
 return html+escapeText(text.slice(start));
}
function richCopy(key){
 return siteText[key].split(/\n\s*\n/).filter(Boolean).map(block=>{
  if(block.startsWith('### '))return `<h2>${inlineCopy(block.slice(4))}</h2>`;
  if(block.startsWith('- '))return '<ul>'+block.split(/\n(?=- )/).map(line=>`<li>${inlineCopy(line.slice(2))}</li>`).join('')+'</ul>';
  return `<p>${inlineCopy(block.replace(/\n/g,' '))}</p>`;
 }).join('');
}
const introCopy=()=>richCopy('introduction');
async function loadSiteText(){
 try{
  const [response]=await Promise.all([fetch('site-text.md',{cache:'no-cache'}),loadPersonProfiles()]);
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  siteText=parseSiteTextMarkdown(await response.text());
  globalSearch.placeholder=siteText['search-placeholder'];
  document.querySelector('#global-search-form button').innerHTML=copy('search-button')+' <span aria-hidden="true">→</span>';
  document.querySelector('.live-search-hint').textContent=siteText['search-hint'];
  document.querySelector('#exclude-abstracts-label').textContent=siteText['search-exclude-abstracts']||'Exclude abstracts';
  document.querySelectorAll('[data-copy]').forEach(node=>{node.textContent=siteText[node.dataset.copy]});
  render();
 }catch(error){
  document.querySelector('main').innerHTML='<p role="alert">The page text could not be loaded. Please reload, or check site-text.md.</p>';console.error(error);
 }
}
const root=document.documentElement, media=matchMedia('(prefers-color-scheme: dark)');let preference='system';try{preference=localStorage.getItem('lqp-appearance')||'system'}catch{}
function theme(){const dark=preference==='dark'||(preference==='system'&&media.matches);root.dataset.mode=dark?'dark':'light';const b=document.querySelector('#theme');b.textContent=dark?'☀':'☾';b.setAttribute('aria-label',`Switch to ${dark?'light':'dark'} theme`)}theme();media.addEventListener('change',theme);document.querySelector('#theme').onclick=()=>{preference=root.dataset.mode==='dark'?'light':'dark';try{localStorage.setItem('lqp-appearance',preference)}catch{}theme()};
const logo=`<svg class="logo" viewBox="0 0 180 180" role="img" aria-label="LQP logo"><path class="outer" d="M90 8 172 90 90 172 8 90Z"/><path class="inner" d="M90 22 158 90 90 158 22 90Z"/><text x="90" y="104" text-anchor="middle">LQP</text></svg>`;
const papers=[
 [
  "Standard Subspaces and Modular Theory — General Theory and Applications to QFT",
  "Ricardo Correa da Silva · Gandalf Lechner · Roberto Longo",
  "5 November 2026",
  [
   "Modular theory",
   "Quantum field theory"
  ]
 ],
 [
  "A generalization of the Powers–Størmer–Ogata inequality",
  "Markus B. Fröb",
  "14 September 2026",
  [
   "Operator algebras"
  ]
 ],
 [
  "Proper condensates and the Onsager–Penrose condition: A friendly debate on Bose–Einstein condensation",
  "Detlev Buchholz",
  "13 August 2026",
  [
   "Mathematical physics"
  ]
 ],
 [
  "Resolvent algebras and limit states of interacting canonical ensembles",
  "Detlev Buchholz",
  "11 July 2026",
  [
   "Operator algebras"
  ]
 ],
 [
  "Relative entropy for λφ⁴ in the Rindler wedge",
  "Markus B. Fröb · Albert Much · Kyriakos Papadopoulos",
  "8 July 2026",
  [
   "Quantum field theory",
   "Relative entropy"
  ]
 ],
 [
  "Integral representations of f-divergences for general von Neumann algebras",
  "Ricardo Correa da Silva · Markus B. Fröb · Gandalf Lechner · Leonardo Sangaletti",
  "6 July 2026",
  [
   "Operator algebras",
   "Relative entropy"
  ]
 ],
 [
  "Vertex operator algebras, partition functions and Teichmüller modular forms",
  "Sebastiano Carpi · Giulio Codogni",
  "26 May 2026",
  [],
  "https://www.lqp2.org/"
 ],
 [
  "Hidden gauge invariance",
  "Karl-Henning Rehren",
  "2 May 2026",
  [],
  "https://www.lqp2.org/"
 ],
 [
  "On the structure of higher-dimensional integrable field theories",
  "Marco Benini · Ryan A. Cullinan · Alexander Schenkel · Benoit Vicedo",
  "27 April 2026",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "Prefactorization algebras of superselection sectors",
  "Marco Benini · Victor Carmona · Alexander Schenkel",
  "27 April 2026",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "Bounding relative entropy for non-unitary excitations in quantum field theory",
  "Markus B. Fröb · Leonardo Sangaletti",
  "20 April 2026",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "Spatial Localization of Relativistic Quantum Systems: The Commutativity Requirement and the Locality Principle. Part II: A Model from Local QFT",
  "Valter Moretti",
  "5 April 2026",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "Spatial Localization of Relativistic Quantum Systems: The Commutativity Requirement and the Locality Principle. Part I: A General Analysis",
  "Valter Moretti",
  "4 April 2026",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "The homological algebra of 2d integrable field theories",
  "Marco Benini · Alexander Schenkel · Benoit Vicedo",
  "27 January 2026",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "Perturbative algebraic quantum field theory and beyond",
  "Romeo Brunetti · Klaus Fredenhagen · Kasia Rejzner",
  "16 December 2025",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "Quantum Field Measurements in the Fewster-Verch Framework",
  "Jan Mandrysch · Miguel Navascués",
  "28 October 2025",
  [],
  "https://www.lqp2.org/welcome?page=1"
 ],
 [
  "Conformal nets from minimal W-algebras",
  "Sebastiano Carpi · Tiziano Gaudio",
  "3 June 2025",
  [],
  "https://www.lqp2.org/welcome?page=2"
 ],
 [
  "Thermodynamical aspects of fermions in external electromagnetic fields",
  "Romeo Brunetti · Klaus Fredenhagen · Nicola Pinamonti",
  "28 May 2025",
  [],
  "https://www.lqp2.org/welcome?page=2"
 ],
 [
  "The modular Hamiltonian in asymptotically flat spacetime conformal to Minkowski",
  "Claudio Dappiaggi · Vincenzo Morinelli · Gerardo Morsella · Alessio Ranallo",
  "26 May 2025",
  [],
  "https://www.lqp2.org/welcome?page=2"
 ],
 [
  "C*-categorical prefactorization algebras for superselection sectors and topological order",
  "Marco Benini · Victor Carmona · Pieter Naaijkens · Alexander Schenkel",
  "12 May 2025",
  [],
  "https://www.lqp2.org/welcome?page=2"
 ],
 [
  "Dressed fields for Quantum Chromodynamics",
  "Iustus C. Hemprich · Karl-Henning Rehren",
  "29 April 2025",
  [],
  "https://www.lqp2.org/welcome?page=2"
 ],
 [
  "The Weyl anomaly in interacting quantum field theory on curved spacetimes",
  "Markus B. Fröb · Jochen Zahn",
  "24 April 2025",
  [],
  "https://www.lqp2.org/welcome?page=2"
 ],
 [
  "An equivalence theorem for algebraic and functorial QFT",
  "Severin Bunk · James MacManus · Alexander Schenkel",
  "22 April 2025",
  [],
  "https://lqp2.org/welcome?page=3"
 ],
 [
  "Quantum phase transition of infrared radiation",
  "Bartosz Biadasiewicz · Wojciech Dybalski",
  "17 April 2025",
  [],
  "https://www.lqp2.org/welcome?page=2"
 ],
 [
  "Spectral asymmetry via pseudodifferential projections: the massless Dirac operator",
  "Matteo Capoferri · Beatrice Costeri · Claudio Dappiaggi",
  "3 April 2025",
  [],
  "https://lqp2.org/welcome?page=3"
 ],
 [
  "Scattering in relativistic quantum field theory: basic concepts, tools, and results",
  "Detlev Buchholz · Wojciech Dybalski",
  "6 March 2025",
  [],
  "https://lqp2.org/welcome?page=3"
 ],
 [
  "Charges in light cones and quenched infrared radiation",
  "Detlev Buchholz · Fabio Ciolli · Giuseppe Ruzzi · Ezio Vasselli",
  "4 March 2025",
  [],
  "https://lqp2.org/welcome?page=3"
 ],
 [
  "Existence theorem on the UV limit of Wilsonian RG flows of Feynman measures",
  "Andras Laszlo · Zsigmond Tarcsay · Jobst Ziebell",
  "25 February 2025",
  [],
  "https://lqp2.org/welcome?page=3"
 ],
 [
  "Exact Schwinger functions for a class of bounded interactions in d ≥ 2",
  "Wojciech Dybalski",
  "11 February 2025",
  [],
  "https://lqp2.org/welcome?page=3"
 ],
 [
  "Achronal localization and representation of the causal logic from conserved current, application to massive scalar boson",
  "Domenico P. L. Castrigiano · Carmine De Rosa · Valter Moretti",
  "22 January 2025",
  [],
  "https://lqp2.org/welcome?page=3"
 ],
 [
  "On the equivalence of AQFTs and prefactorization algebras",
  "Marco Benini · Victor Carmona · Alastair Grant-Stuart · Alexander Schenkel",
  "10 December 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "Conservation Law and Trace Anomaly for the Stress Energy Tensor of a Self-Interacting Scalar Field",
  "Beatrice Costeri · Claudio Dappiaggi · Michele Goi",
  "11 November 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "Many-body physics and resolvent algebras",
  "Detlev Buchholz · Jakob Yngvason",
  "7 November 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "Unitarity and strong graded locality of holomorphic vertex operator superalgebras with central charge at most 24",
  "Tiziano Gaudio",
  "9 October 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "The full electroweak interaction: an autonomous account",
  "José M. Gracia-Bondía · Karl-Henning Rehren · Joseph C. Várilly",
  "16 September 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "Non-unitary Wightman CFTs and non-unitary vertex algebras",
  "Sebastiano Carpi · Christopher Raymond · Yoh Tanimoto · James E. Tener",
  "13 September 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "Derived algebraic geometry of 2d lattice Yang-Mills theory",
  "Marco Benini · Tomás Fernández · Alexander Schenkel",
  "10 September 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "On the effect of derivative interactions in quantum field theory",
  "Karl-Henning Rehren",
  "15 May 2024",
  [],
  "https://www.lqp2.org/welcome?page=4"
 ],
 [
  "Crossing symmetry and the crossing map",
  "Ricardo Correa da Silva · Luca Giorgetti · Gandalf Lechner",
  "24 February 2024",
  [],
  "https://www.lqp2.org/search?f%255B0%255D=field_author%253A121&f%5B0%5D=field_author%3A106"
 ],
 [
  "KMS states on ℤ₂-crossed products and twisted KMS functionals",
  "Ricardo Correa da Silva · Johannes Große · Gandalf Lechner",
  "23 February 2024",
  [],
  "https://www.lqp2.org/search?f%255B0%255D=field_author%253A121&f%5B0%5D=field_author%3A106"
 ],
 [
  "Entropy-area law and temperature of de Sitter horizons from modular theory",
  "Edoardo D'Angelo · Markus B. Fröb · Stefano Galanda · Paolo Meda · Albert Much · Kyriakos Papadopoulos",
  "23 November 2023",
  [],
  "https://www.lqp2.org/search?f%5B0%5D=field_author%3A2777"
 ],
 [
  "String-localized quantum field theory",
  "Karl-Henning Rehren · Bert Schroer",
  "18 July 2023",
  [],
  "https://lqp2.org/welcome?page=8"
 ],
 [
  "Symmetries in Quantum Field Theory and the structure of superselection sectors",
  "Karl-Henning Rehren",
  "18 July 2023",
  [],
  "https://lqp2.org/welcome?page=8"
 ],
 [
  "Universal first-order Massey product of a prefactorization algebra",
  "Simen Bruinsma · Alexander Schenkel · Benoit Vicedo",
  "10 July 2023",
  [],
  "https://lqp2.org/welcome?page=8"
 ],
 [
  "Feynman path integrals on compact Lie groups with bi-invariant Riemannian metrics and Schrödinger equations",
  "Nicolò Drago · Sonia Mazzucchi · Valter Moretti",
  "6 July 2023",
  [],
  "https://lqp2.org/welcome?page=8"
 ],
 [
  "On the Cauchy problem for the Faraday tensor on globally hyperbolic manifolds with timelike boundary",
  "Nicolò Drago · Nicolas Ginoux · Simone Murro",
  "12 June 2023",
  [],
  "https://lqp2.org/welcome?page=8"
 ],
 [
  "Algebraic quantum field theory: objectives, methods, and results",
  "Detlev Buchholz · Klaus Fredenhagen",
  "22 May 2023",
  [],
  "https://lqp2.org/welcome?page=8"
 ],
 [
  "Arrow of time and quantum physics",
  "Detlev Buchholz · Klaus Fredenhagen",
  "19 May 2023",
  [],
  "https://lqp2.org/welcome?page=8"
 ],
 [
  "From vertex operator superalgebras to graded-local conformal nets and back",
  "Sebastiano Carpi · Tiziano Gaudio · Robin Hillier",
  "27 April 2023",
  [],
  "https://lqp2.org/search?f%5B0%5D=field_author%3A2368&f%5B1%5D=field_author%3A49"
 ],
 [
  "Energy bounds for vertex operator algebra extensions",
  "Sebastiano Carpi · Luca Tomassini",
  "24 March 2023",
  [],
  "https://www.lqp2.org/search?f%5B0%5D=field_author%3A49"
 ],
 [
  "Wightman fields for two-dimensional conformal field theories with pointed representation category",
  "Maria Stella Adamo · Luca Giorgetti · Yoh Tanimoto",
  "29 January 2023",
  [],
  "https://www.lqp2.org/search?f%5B0%5D=field_author%3A230"
 ],
 [
  "Modular Structure and Inclusions of Twisted Araki-Woods Algebras",
  "Ricardo Correa da Silva · Gandalf Lechner",
  "5 December 2022",
  [],
  "https://www.lqp2.org/search?f%255B0%255D=field_author%253A121&f%5B0%5D=field_author%3A106"
 ],
 [
  "Haploid algebras in C*-tensor categories and the Schellekens list",
  "Sebastiano Carpi · Tiziano Gaudio · Luca Giorgetti · Robin Hillier",
  "23 November 2022",
  [],
  "https://lqp2.org/search?f%5B0%5D=field_author%3A2368&f%5B1%5D=field_author%3A49"
 ],
 [
  "Deformations of half-sided modular inclusions and non-local chiral field theories",
  "Gandalf Lechner · Charley Scotford",
  "4 November 2021",
  [],
  "https://www.lqp2.org/search?f%255B0%255D=field_author%253A121&f%5B0%5D=field_author%3A106"
 ],
 [
  "Local energy bounds and strong locality in chiral CFT",
  "Sebastiano Carpi · Yoh Tanimoto · Mihaly Weiner",
  "30 March 2021",
  [],
  "https://www.lqp2.org/search?f%5B0%5D=field_author%3A230"
 ],
 [
  "Scaling limits of lattice quantum fields by wavelets",
  "Vincenzo Morinelli · Gerardo Morsella · Alexander Stottmeister · Yoh Tanimoto",
  "21 October 2020",
  [],
  "https://www.lqp2.org/search?f%5B0%5D=field_author%3A230"
 ],
 [
  "The quantization of Proca fields on globally hyperbolic spacetimes: Hadamard states and Møller operators",
  "Valter Moretti · Simone Murro · Daniele Volpe",
  "17 October 2022",
  [],
  "https://arxiv.org/abs/2210.09278"
 ],
 [
  "Relative Cauchy evolution for linear homotopy AQFTs",
  "Simen Bruinsma · Christopher J. Fewster · Alexander Schenkel",
  "24 August 2021",
  [],
  "https://arxiv.org/abs/2108.10592"
 ],
 [
  "Asymptotic measurement schemes for every observable of a quantum field theory",
  "Christopher J. Fewster · Ian Jubb · Maximilian H. Ruep",
  "17 March 2022",
  [],
  "https://arxiv.org/abs/2203.09529"
 ],
 [
  "Wick rotation of linearized gravity in Gaussian time and Calderón projectors",
  "Christian Gérard · Simone Murro · Michał Wrochna",
  "3 April 2022",
  [],
  "https://arxiv.org/abs/2204.01094"
 ],
 [
  "The Quantization of Maxwell Theory in the Cauchy Radiation Gauge: Hodge Decomposition and Hadamard States",
  "Simone Murro · Gabriel Schmid",
  "16 January 2024",
  [],
  "https://arxiv.org/abs/2401.08403"
 ],
 [
  "Global and microlocal aspects of Dirac operators: propagators and Hadamard states",
  "Matteo Capoferri · Simone Murro",
  "28 January 2022",
  [],
  "https://arxiv.org/abs/2201.12104"
 ],
 [
  "Paracausal deformations of Lorentzian metrics and Møller isomorphisms in algebraic quantum field theory",
  "Valter Moretti · Simone Murro · Daniele Volpe",
  "14 September 2021",
  [],
  "https://arxiv.org/abs/2109.06685"
 ],
 [
  "The Unruh state for massless fermions on Kerr spacetime and its Hadamard property",
  "Christian Gérard · Dietrich Häfner · Michał Wrochna",
  "25 August 2020",
  [],
  "https://arxiv.org/abs/2008.10995"
 ],
 [
  "The Fermionic Signature Operator in De Sitter Spacetime",
  "Claudio Dappiaggi · Felix Finster · Simone Murro · Emanuela Radici",
  "25 February 2019",
  [],
  "https://arxiv.org/abs/1902.09144"
 ],
 [
  "Operads, homotopy theory and higher categories in algebraic quantum field theory",
  "Marco Benini · Alexander Schenkel",
  "5 May 2023",
  [],
  "https://arxiv.org/abs/2305.03372"
 ],
 [
  "The linear CS/WZW bulk/boundary system in AQFT",
  "Marco Benini · Alastair Grant-Stuart · Alexander Schenkel",
  "14 February 2023",
  [],
  "https://arxiv.org/abs/2302.06990"
 ],
 [
  "Quantization of Lorentzian free BV theories: factorization algebra vs algebraic quantum field theory",
  "Marco Benini · Giorgio Musante · Alexander Schenkel",
  "5 December 2022",
  [],
  "https://arxiv.org/abs/2212.02546"
 ],
 [
  "The Sine-Gordon QFT in de Sitter spacetime",
  "Daniela Cadamuro · Markus B. Fröb · Carolina Moreira Ferrera",
  "18 April 2024",
  [],
  "https://arxiv.org/abs/2404.12324"
 ],
 [
  "Quantum energy inequalities in integrable models with several particle species and bound states",
  "Henning Bostelmann · Daniela Cadamuro · Jan Mandrysch",
  "25 January 2023",
  [],
  "https://arxiv.org/abs/2302.00063"
 ],
 [
  "A quantum energy inequality in the Sine--Gordon model",
  "Markus B. Fröb · Daniela Cadamuro",
  "14 December 2022",
  [],
  "https://arxiv.org/abs/2212.07377"
 ],
 [
  "Local operators in the Sine-Gordon model: ∂μφ ∂νφ and the stress tensor",
  "Markus B. Fröb · Daniela Cadamuro",
  "18 May 2022",
  [],
  "https://arxiv.org/abs/2205.09223"
 ],
 [
  "Weakly coupled local particle detectors cannot harvest entanglement",
  "Maximilian H. Ruep",
  "24 March 2021",
  [],
  "https://arxiv.org/abs/2103.13400"
 ],
 [
  "Quantum general covariance",
  "Christian Gaß · José M. Gracia-Bondía · Karl-Henning Rehren",
  "12 April 2023",
  [],
  "https://arxiv.org/abs/2304.09843"
 ],
 [
  "How the Higgs potential got its shape",
  "Jens Mund · Karl-Henning Rehren · Bert Schroer",
  "13 September 2022",
  [],
  "https://arxiv.org/abs/2209.06133"
 ],
 [
  "Causal Lie products of free fields and the emergence of quantum field theory",
  "Detlev Buchholz · Roberto Longo · Karl-Henning Rehren",
  "1 April 2022",
  [],
  "https://arxiv.org/abs/2204.00225"
 ],
 [
  "Quantum Operations on Conformal Nets",
  "Marcel Bischoff · Simone Del Vecchio · Luca Giorgetti",
  "29 April 2022",
  [],
  "https://arxiv.org/abs/2204.14105"
 ],
 [
  "Galois Correspondence and Fourier Analysis on Local Discrete Subfactors",
  "Marcel Bischoff · Simone Del Vecchio · Luca Giorgetti",
  "20 July 2021",
  [],
  "https://arxiv.org/abs/2107.09345"
 ],
 [
  "Distortion for multifactor bimodules and representations of multifusion categories",
  "Marcel Bischoff · Ian Charlesworth · Samuel Evington · Luca Giorgetti · David Penneys",
  "2 October 2020",
  [],
  "https://arxiv.org/abs/2010.01067"
 ],
 [
  "Compact Hypergroups from Discrete Subfactors",
  "Marcel Bischoff · Simone Del Vecchio · Luca Giorgetti",
  "24 July 2020",
  [],
  "https://arxiv.org/abs/2007.12384"
 ]
];
const heading=(title,desc,kicker=copy('site-name'),home=false)=>`<div class="hero"><div class="hero-kicker"><span class="eyebrow">${kicker}</span>${home&&siteText['preview-label']?`<span class="preview-label" title="${copy('preview-description')}">${copy('preview-label')}</span>`:''}</div><h1>${title}</h1><p>${desc}</p>${logo}</div><div class="bands" aria-hidden="true"><i></i><i></i><i></i></div>`;
const eventPanel=`<section class="panel green"><span class="eyebrow">Next in the series</span><h2>LQP workshops</h2><div class="event"><span class="number">LQP 54</span><strong><a href="../lqp54/">Erlangen</a></strong><p>Spring 2027 · dates to be announced</p></div><div class="event"><span class="number">LQP 55</span><strong>Budapest</strong><p>Autumn 2027 · dates to be announced</p></div><a href="#events">Explore events <span aria-hidden="true">→</span></a></section>`;
const communityEvents=[
 {title:'From Randomness to Quantum Theory',subtitle:'A Winter Workshop in Probability and Mathematical Physics',place:'Roma Tre University · Rome, Italy',date:'15–17 February 2027',month:'FEB',days:'15–17',year:'2027',kind:'Workshop',future:true,url:'https://www.iamp.org/page.php?page=page_conferences_c'},
 {title:'Locality in quantum many-body systems',subtitle:'Lieb–Robinson bounds and related methods',place:'Tübingen, Germany',date:'22–26 March 2027',month:'MAR',days:'22–26',year:'2027',kind:'Workshop',future:true,url:'https://www.iamp.org/page.php?page=page_conferences_c'},
 {title:'The vision of Sergio Doplicher in Mathematics and in Physics',place:'Rome, Italy',date:'22 September 2026',month:'SEP',days:'22',year:'2026',kind:'Meeting',future:false,url:'https://lqp2.org/events/archive'},
 {title:'Thermality in Quantum Field Theory in Curved Spacetimes',place:'São Paulo, Brazil',date:'3–7 August 2026',month:'AUG',days:'3–7',year:'2026',kind:'Conference',future:false,url:'https://lqp2.org/events/archive'},
 {title:'Seventeenth Biennial IQSA Conference on Quantum Structures',place:'St. John’s, Newfoundland, Canada',date:'6–10 July 2026',month:'JUL',days:'6–10',year:'2026',kind:'Conference',future:false,url:'https://lqp2.org/events/archive'},
 {title:'Semi-local Quantum Physics',subtitle:'Quantum Reference Frames, Relational Observables, and Measurements in Quantum Field Theory',place:'York, UK',date:'29 June–3 July 2026',month:'JUN–JUL',days:'29–3',year:'2026',kind:'Meeting',future:false,url:'https://lqp2.org/events/archive'}
];
function eventRows(events){return events.map(e=>`<article class="event-row"><div class="date-tile" aria-label="${e.date}"><span>${e.month}</span><strong>${e.days}</strong><small>${e.year}</small></div><div class="event-body"><span class="eyebrow">${e.kind}</span><h3><a href="${e.url}">${e.title}</a></h3>${e.subtitle?`<p class="event-subtitle">${e.subtitle}</p>`:''}<p class="event-place">${e.place}</p><p class="event-date">${e.date}</p><a class="event-source" href="${e.url}">View announcement ↗</a></div></article>`).join('')}
const communityPanel=()=>`<section class="panel green"><span class="eyebrow">${copy('events-kicker')}</span><h2>${copy('events-title')}</h2>${communityEvents.filter(e=>e.future).map(e=>`<div class="event"><span class="number">${e.date}</span><strong>${e.title}</strong><p>${e.place}</p></div>`).join('')}<a href="#events">${copy('events-link')} →</a></section>`;
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const authorURL=name=>'#papers?author='+encodeURIComponent(name);
const authorNames=paper=>paper[1].split(' · ');
const authorLinks=paper=>authorNames(paper).map(name=>`<a href="${authorURL(name)}" aria-label="Show papers by ${escapeText(name)}">${escapeText(name)}</a>`).join(' <span aria-hidden="true">·</span> ');
const itemIcons={
 Person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 Paper:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 12h8M8 16h6"/>',
 Event:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2M12 14h2M7 17h2"/>',
 Job:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c5 4 13 4 18 0M10 14h4"/>'
};
function itemType(type){return `<span class="type item-type item-type-${type.toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${itemIcons[type]||''}</svg><span>${escapeText(type)}</span></span>`}

const feedDate=iso=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(iso+'T12:00:00Z'));
function publicationLine(p){const metadata=paperDetails[p[0]]||{},publication=metadata.publication;return publication||metadata.arxivId?`<p class="paper-publication">${publication?`<a class="journal-reference" href="${escapeText(publication.url)}">${escapeText(publication.citation)}</a>`:''}${metadata.arxivId?`<a class="paper-arxiv" href="${escapeText(metadata.source)}">arXiv ↗</a>`:''}</p>`:''}
function paperVersionLinks(p,detail=false){const metadata=paperDetails[p[0]]||{};return detail&&metadata.arxivId?`<div class="paper-actions"><a href="https://arxiv.org/pdf/${escapeText(metadata.arxivId)}">${copy('paper-arxiv-pdf')} ↗</a><span class="muted">arXiv:${escapeText(metadata.arxivId)}</span></div>`:''}
function paperSearchText(p){const metadata=paperDetails[p[0]]||{};return p.slice(0,4).flat().join(' ')+' '+(metadata.publication?.citation||'')+' '+(metadata.publication?.doi||'')+' '+(metadata.arxivId||'')}
function paperRows(list,feed=false){return [...list].sort((a,b)=>new Date(b[2])-new Date(a[2])).map((p)=>`<article class="entry"><div class="meta">${itemType('Paper')}<time class="${feed?'feed-posted':''}" datetime="${new Date(p[2]+' 12:00:00 GMT').toISOString().slice(0,10)}">${feed?'<span class="date-label">Posted</span> ':''}${p[2]}</time></div><h3><a href="#paper-${papers.indexOf(p)}">${escapeText(p[0])}</a></h3><p class="authors">${authorLinks(p)}</p>${publicationLine(p)}${paperVersionLinks(p)}</article>`).join('')||'<p class="empty">No papers match this search.</p>'}
// Sample posting dates illustrate the feed; original submission timestamps are not migrated.
const feedPageSize=4;
const newsFeed=[
 {type:'Person',postedAt:'2026-12-13',title:'Gandalf Lechner (FAU Erlangen–Nürnberg) joined LQP2',url:'#person?name=Gandalf%20Lechner',detail:''},
 ...papers.map(p=>({type:'Paper',postedAt:new Date(p[2]+' 12:00:00 GMT').toISOString().slice(0,10),paper:p})),
 ...communityEvents.map((e,i)=>({type:'Event',postedAt:['2026-12-10','2026-10-20','2026-09-10','2026-07-20','2026-06-20','2026-06-10'][i],title:e.title,url:e.url,detail:e.place+' · Event dates: '+e.date})),
 {type:'Job',postedAt:'2026-09-01',title:'Junior Professor in Mathematical Physics / Theoretical Mathematics',url:'#jobs',detail:'FAU Erlangen · archived opportunity · deadline 20 September 2026'},
 {type:'Job',postedAt:'2026-06-01',title:'PhD Positions in Physics (including mathematical physics)',url:'#jobs',detail:'Pavia, Italy · archived opportunity · deadline 30 June 2026'}
].sort((a,b)=>b.postedAt.localeCompare(a.postedAt));
function newsRows(items){return items.map(item=>item.paper?paperRows([item.paper],true):`<article class="entry${item.type==='Person'?' person-entry':''}"><div class="meta">${itemType(item.type)}<time class="feed-posted" datetime="${item.postedAt}" title="Illustrative posting date"><span class="date-label">Posted</span> ${feedDate(item.postedAt)}</time></div><h3><a href="${escapeText(item.url)}">${escapeText(item.title)}</a></h3>${item.type==='Person'?'':`<p class="authors">${escapeText(item.detail)}</p>`}</article>`).join('')}
function mountNewsFeed(){
 const host=document.querySelector('#news-feed');if(!host)return;
 let limit=feedPageSize,filter='all';
 const update=()=>{
  const items=newsFeed.filter(item=>filter==='all'||item.type===filter);
  host.innerHTML=newsRows(items.slice(0,limit));
  document.querySelector('#feed-count').textContent=siteText['feed-count'].replace('{shown}',Math.min(limit,items.length)).replace('{total}',items.length);
  document.querySelector('#feed-more').hidden=limit>=items.length;
 };
 document.querySelector('#feed-more').onclick=()=>{limit+=feedPageSize;update()};
 document.querySelectorAll('[data-feed-filter]').forEach(button=>button.onclick=()=>{
  filter=button.dataset.feedFilter;limit=feedPageSize;
  document.querySelectorAll('[data-feed-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));update();
 });
 update();
}
function demo(){document.querySelector('#demo').showModal()}document.querySelector('#login').onclick=demo;
const people=[
 [
  "Michael Karowski",
  "Berlin",
  "FU Berlin",
  "Karowski"
 ],
 [
  "Bert Schroer",
  "Berlin",
  "FU Berlin",
  "Schroer"
 ],
 [
  "Sergio Albeverio",
  "Bonn",
  "Universität Bonn (emeritus)",
  "Albeverio"
 ],
 [
  "Rainald Flume",
  "Bonn",
  "Universität Bonn (emeritus)",
  "Flume"
 ],
 [
  "Christian Bär",
  "Potsdam",
  "Universität Potsdam",
  "Bär"
 ],
 [
  "Fabrizio Zanello",
  "Potsdam",
  "Universität Potsdam",
  "Zanello"
 ],
 [
  "Igor Khavkine",
  "Prague",
  "Institute of Mathematics, Czech Academy of Sciences",
  "Khavkine"
 ],
 [
  "Franco Strocchi",
  "Pisa",
  "INFN, Pisa (associate member)",
  "Strocchi"
 ],
 [
  "Miklós Rédei",
  "London",
  "London School of Economics",
  "Rédei"
 ],
 [
  "Ray F. Streater",
  "London",
  "King’s College London",
  "Streater"
 ],
 [
  "Ian Jubb",
  "London",
  "Imperial College London",
  "Jubb"
 ],
 [
  "Koen van den Dungen",
  "Bonn",
  "Universität Bonn",
  "van den Dungen"
 ],
 [
  "Gherardo Piacitelli",
  "Trieste",
  "SISSA",
  "Piacitelli"
 ],
 [
  "Leon Loveridge",
  "Kongsberg",
  "University of South-Eastern Norway",
  "Loveridge"
 ],
 [
  "David Brydges",
  "Vancouver",
  "University of British Columbia (emeritus)",
  "Brydges"
 ],
 [
  "Hendrik Grundling",
  "Sydney",
  "University of New South Wales (honorary)",
  "Grundling"
 ],
 [
  "Taku Matsui",
  "Fukuoka",
  "Kyushu University (emeritus)",
  "Matsui"
 ],
 [
  "Pierre Martinetti",
  "Genoa",
  "Università di Genova",
  "Martinetti"
 ],
 [
  "Simone Murro",
  "Genoa",
  "Università di Genova",
  "Murro"
 ],
 [
  "Antoine Géré",
  "Angers",
  "ISTOM",
  "Géré"
 ],
 [
  "Francesco Fidaleo",
  "Rome",
  "Università di Roma Tor Vergata",
  "Fidaleo"
 ],
 [
  "Luca Giorgetti",
  "Rome",
  "Università di Roma Tor Vergata",
  "Giorgetti"
 ],
 [
  "Daniele Guido",
  "Rome",
  "Università di Roma Tor Vergata",
  "Guido"
 ],
 [
  "Gerardo Morsella",
  "Rome",
  "Università di Roma Tor Vergata",
  "Morsella"
 ],
 [
  "Giuseppe Ruzzi",
  "Rome",
  "Università di Roma Tor Vergata",
  "Ruzzi"
 ],
 [
  "Yoh Tanimoto",
  "Rome",
  "Università di Roma Tor Vergata",
  "Tanimoto"
 ],
 [
  "Daniela Cadamuro",
  "Leipzig",
  "Universität Leipzig",
  "Cadamuro"
 ],
 [
  "Jochen Zahn",
  "Leipzig",
  "Universität Leipzig",
  "Zahn"
 ],
 [
  "Bernard S. Kay",
  "York",
  "University of York",
  "Kay"
 ],
 [
  "Nicolò Drago",
  "Genoa",
  "Università di Genova",
  "Drago"
 ],
 [
  "Klaus Fredenhagen",
  "Hamburg",
  "Universität Hamburg (emeritus)",
  "Fredenhagen"
 ],
 [
  "Marco Benini",
  "Genoa",
  "Università di Genova",
  "Benini"
 ],
 [
  "Nicola Pinamonti",
  "Genoa",
  "Università di Genova",
  "Pinamonti"
 ],
 [
  "Claudio Dappiaggi",
  "Pavia",
  "Università di Pavia",
  "Dappiaggi"
 ],
 [
  "Francesca Arici",
  "Leiden",
  "Leiden University",
  "Arici"
 ],
 [
  "Nicolaas P. Landsman",
  "Nijmegen",
  "Radboud University",
  "Landsman"
 ],
 [
  "Michael Müger",
  "Nijmegen",
  "Radboud University",
  "Müger"
 ],
 [
  "Wojciech Dybalski",
  "Poznań",
  "Adam Mickiewicz University",
  "Dybalski"
 ],
 [
  "Paweł Duch",
  "Warsaw",
  "Institute of Mathematics, Polish Academy of Sciences",
  "Duch"
 ],
 [
  "Mihaly Weiner",
  "Budapest",
  "Budapest University of Technology and Economics",
  "Weiner"
 ],
 [
  "Kornél Szlachanyi",
  "Budapest",
  "Wigner Research Centre for Physics (retired)",
  "Szlachanyi"
 ],
 [
  "Joao C.A. Barata",
  "São Paulo",
  "University of São Paulo (USP)",
  "Barata"
 ],
 [
  "Christian D. Jäkel",
  "São Paulo",
  "University of São Paulo (USP)",
  "Jäkel"
 ],
 [
  "Yasuyuki Kawahigashi",
  "Tokyo",
  "The University of Tokyo",
  "Kawahigashi"
 ],
 [
  "Arthur Jaffe",
  "Cambridge, MA",
  "Harvard University",
  "Jaffe"
 ],
 [
  "Horacio Casini",
  "Bariloche",
  "Instituto Balseiro",
  "Casini"
 ],
 [
  "Sebastiano Carpi",
  "Rome",
  "Università di Roma Tor Vergata",
  "Carpi"
 ],
 [
  "Valter Moretti",
  "Trento",
  "Università di Trento",
  "Moretti"
 ],
 [
  "Christopher J. Fewster",
  "York",
  "University of York",
  "Fewster"
 ],
 [
  "Jan Derezinski",
  "Warsaw",
  "University of Warsaw",
  "Derezinski"
 ],
 [
  "Alan Carey",
  "Canberra",
  "Australian National University",
  "Carey"
 ],
 [
  "David E. Evans",
  "Cardiff",
  "Cardiff University (honorary)",
  "Evans"
 ],
 [
  "Pieter Naaijkens",
  "Cardiff",
  "Cardiff University",
  "Naaijkens"
 ],
 [
  "Robert M. Wald",
  "Chicago",
  "University of Chicago",
  "Wald"
 ],
 [
  "Ian Koot",
  "Erlangen",
  "FAU Erlangen–Nürnberg",
  "Koot"
 ],
 [
  "Gandalf Lechner",
  "Erlangen",
  "FAU Erlangen–Nürnberg",
  "Lechner"
 ],
 [
  "Hanno Sahlmann",
  "Erlangen",
  "FAU Erlangen–Nürnberg",
  "Sahlmann"
 ],
 [
  "Ricardo Correa da Silva",
  "São Paulo",
  "University of São Paulo (USP)",
  "Correa da Silva"
 ],
 [
  "Thomas Thiemann",
  "Erlangen",
  "FAU Erlangen–Nürnberg",
  "Thiemann"
 ],
 [
  "Dorothea Bahns",
  "Göttingen",
  "Universität Göttingen",
  "Bahns"
 ],
 [
  "Detlev Buchholz",
  "Göttingen",
  "Universität Göttingen (retired)",
  "Buchholz"
 ],
 [
  "Karl-Henning Rehren",
  "Göttingen",
  "Universität Göttingen",
  "Rehren"
 ],
 [
  "Markus B. Fröb",
  "Erlangen",
  "FAU Erlangen–Nürnberg",
  "Fröb"
 ],
 [
  "Stefan Hollands",
  "Leipzig",
  "Universität Leipzig",
  "Hollands"
 ],
 [
  "Albert Much",
  "Sharjah",
  "University of Sharjah",
  "Much"
 ],
 [
  "Leonardo Sangaletti",
  "Genoa",
  "Università di Genova",
  "Sangaletti"
 ],
 [
  "Rainer Verch",
  "Leipzig",
  "Universität Leipzig",
  "Verch"
 ],
 [
  "Roberto Longo",
  "Rome",
  "Università di Roma Tor Vergata (emeritus)",
  "Longo"
 ],
 [
  "Romeo Brunetti",
  "Trento",
  "Università di Trento",
  "Brunetti"
 ],
 [
  "Harald Grosse",
  "Vienna",
  "Universität Wien (retired)",
  "Grosse"
 ],
 [
  "Heide Narnhofer",
  "Vienna",
  "Universität Wien (retired)",
  "Narnhofer"
 ],
 [
  "Jakob Yngvason",
  "Vienna",
  "Universität Wien (emeritus)",
  "Yngvason"
 ],
 [
  "Kasia Rejzner",
  "York",
  "University of York",
  "Rejzner"
 ],
 [
  "Kyriakos Papadopoulos",
  "Shadadiya, Kuwait",
  "Kuwait University",
  "Papadopoulos"
 ],
 [
  "Henning Bostelmann",
  "Merseburg",
  "Hochschule Merseburg",
  "Bostelmann"
 ],
 [
  "Jeremy Butterfield",
  "Cambridge",
  "Trinity College, University of Cambridge",
  "Butterfield"
 ],
 [
  "Junpeng Cao",
  "Beijing",
  "Institute of Physics, Chinese Academy of Sciences",
  "Cao"
 ],
 [
  "Shokoufe Faraji",
  "Waterloo",
  "University of Waterloo; Perimeter Institute",
  "Faraji"
 ],
 [
  "Davide Fermi",
  "Milan",
  "Politecnico di Milano",
  "Fermi"
 ],
 [
  "Riccardo Gonzo",
  "Southampton",
  "University of Southampton",
  "Gonzo"
 ],
 [
  "Shuhan Jiang",
  "Zurich",
  "Universität Zürich",
  "Jiang"
 ],
 [
  "Janik Kruse",
  "Paderborn",
  "Universität Paderborn",
  "Kruse"
 ],
 [
  "Andras Laszlo",
  "Budapest",
  "Wigner Research Centre for Physics",
  "Laszlo"
 ],
 [
  "Sascha Lill",
  "Copenhagen",
  "University of Copenhagen",
  "Lill"
 ],
 [
  "Jiasheng Lin",
  "Espoo",
  "Aalto University",
  "Lin"
 ],
 [
  "Jan Mandrysch",
  "Vienna",
  "IQOQI, Austrian Academy of Sciences",
  "Mandrysch"
 ],
 [
  "Giacomo De Palma",
  "Bologna",
  "Università di Bologna",
  "De Palma"
 ],
 [
  "Christian Pfeifer",
  "Rijeka",
  "University of Rijeka",
  "Pfeifer"
 ],
 [
  "Markus Pflaum",
  "Boulder",
  "University of Colorado Boulder",
  "Pflaum"
 ],
 [
  "Ko Sanders",
  "Hannover",
  "Leibniz Universität Hannover",
  "Sanders"
 ],
 [
  "Michał Wrochna",
  "Utrecht",
  "Utrecht University",
  "Wrochna"
 ],
 [
  "Andreas Aste",
  "Basel",
  "Universität Basel",
  "Aste"
 ],
 [
  "Jonathan Dimock",
  "Buffalo",
  "University at Buffalo (emeritus)",
  "Dimock"
 ],
 [
  "Klaus Kröncke",
  "Stockholm",
  "KTH Royal Institute of Technology",
  "Kröncke"
 ],
 [
  "Sylvain Lavau",
  "Istanbul",
  "Galatasaray University",
  "Lavau"
 ],
 [
  "Hans Halvorson",
  "Princeton",
  "Princeton University; University of Copenhagen",
  "Halvorson"
 ],
 [
  "Vincenzo Morinelli",
  "Rome",
  "Università di Roma Tor Vergata",
  "Morinelli"
 ],
 [
  "Alessio Ranallo",
  "Geneva",
  "Université de Genève",
  "Ranallo"
 ],
 [
  "Alexander Stottmeister",
  "Hannover",
  "Leibniz Universität Hannover",
  "Stottmeister"
 ],
 [
  "Alexander Schenkel",
  "Trento",
  "Università di Trento",
  "Schenkel"
 ],
 [
  "Adriano Chialastri",
  "Trieste",
  "SISSA",
  "Chialastri"
 ],
 [
  "Nguyen Viet Dang",
  "Strasbourg",
  "Université de Strasbourg",
  "Dang"
 ],
 [
  "Eleni-Alexandra Kontou",
  "London",
  "King’s College London",
  "Kontou"
 ],
 [
  "Orchidea Maria Lecian",
  "Rome",
  "Sapienza Università di Roma",
  "Lecian"
 ],
 [
  "Hansjörg Roos",
  "Göttingen",
  "Universität Göttingen",
  "Roos"
 ],
 [
  "Chrysovalantis Stergiou",
  "Athens",
  "American College of Greece",
  "Stergiou"
 ],
 [
  "Sébastien Breteaux",
  "Metz",
  "Université de Lorraine",
  "Breteaux"
 ],
 [
  "Helmut Reeh",
  "Göttingen",
  "Universität Göttingen (retired)",
  "Reeh"
 ],
 [
  "Felix Tippner",
  "Freiburg",
  "Universität Freiburg",
  "Tippner"
 ],
 [
  "Christoph Minz",
  "Hannover",
  "Leibniz Universität Hannover",
  "Minz"
 ],
 [
  "Reinhard F. Werner",
  "Hannover",
  "Leibniz Universität Hannover (emeritus)",
  "Werner"
 ],
 [
  "Holger Gies",
  "Jena",
  "Friedrich-Schiller-Universität Jena",
  "Gies"
 ],
 [
  "Andrzej Sitarz",
  "Kraków",
  "Jagiellonian University",
  "Sitarz"
 ],
 [
  "Robin Hillier",
  "Lancaster",
  "Lancaster University",
  "Hillier"
 ],
 [
  "Gerald A. Goldin",
  "New Brunswick",
  "Rutgers University",
  "Goldin"
 ],
 [
  "Simon Saunders",
  "Oxford",
  "University of Oxford",
  "Saunders"
 ],
 [
  "Florian Hanisch",
  "Potsdam",
  "Universität Potsdam",
  "Hanisch"
 ],
 [
  "Onirban Islam",
  "Potsdam",
  "Universität Potsdam",
  "Islam"
 ],
 [
  "Pedro Lauridsen Ribeiro",
  "Santo André",
  "Universidade Federal do ABC",
  "Ribeiro"
 ],
 [
  "Nevena Ilieva",
  "Sofia",
  "IICT, Bulgarian Academy of Sciences",
  "Ilieva"
 ],
 [
  "Manuel Hohmann",
  "Tartu",
  "University of Tartu",
  "Hohmann"
 ],
 [
  "Hanno Gottschalk",
  "Berlin",
  "Technische Universität Berlin",
  "Gottschalk"
 ],
 [
  "Stefan Waldmann",
  "Würzburg",
  "Universität Würzburg",
  "Waldmann"
 ],
 [
  "Peter Morgan",
  "New Haven",
  "Yale University",
  "Morgan"
 ],
 [
  "Eli Hawkins",
  "York",
  "University of York",
  "Hawkins"
 ],
 [
  "Atsushi Higuchi",
  "York",
  "University of York",
  "Higuchi"
 ],
 [
  "Jürg Fröhlich",
  "Zurich",
  "ETH Zürich",
  "Fröhlich"
 ],
 [
  "Zhirayr Avetisyan",
  "Ghent",
  "Ghent University",
  "Avetisyan"
 ],
 [
  "Michał Eckstein",
  "Kraków",
  "Jagiellonian University",
  "Eckstein"
 ],
 [
  "Henri Epstein",
  "Bures-sur-Yvette",
  "IHÉS",
  "Epstein"
 ],
 [
  "Walter Thirring",
  "Vienna",
  "Universität Wien",
  "Thirring"
 ],
 [
  "John E. Roberts",
  "Rome",
  "Università di Roma Tor Vergata",
  "Roberts"
 ],
 [
  "Robert Schrader",
  "Berlin",
  "Freie Universität Berlin",
  "Schrader"
 ],
 [
  "Günter Scharf",
  "Zurich",
  "Universität Zürich",
  "Scharf"
 ],
 [
  "Huzihiro Araki",
  "Kyoto",
  "RIMS, Kyoto University",
  "Araki"
 ],
 [
  "Jacques Bros",
  "Saclay",
  "CEA, Institut de Physique Théorique",
  "Bros"
 ],
 [
  "Sergio Doplicher",
  "Rome",
  "Sapienza Università di Roma",
  "Doplicher"
 ],
 [
  "Christian Köhler",
  "Göttingen",
  "GWDG",
  "Köhler"
 ],
 [
  "Jan Schlemmer",
  "Weingarten",
  "RWU Hochschule Ravensburg-Weingarten",
  "Schlemmer"
 ],
 [
  "Jason Crann",
  "Ottawa",
  "Carleton University",
  "Crann"
 ],
 [
  "Fabio Ciolli",
  "Rende",
  "Università della Calabria",
  "Ciolli"
 ],
 [
  "Antonio Michele Miti",
  "Lyon",
  "Institut Camille Jordan (research visitor)",
  "Miti"
 ],
 [
  "Edoardo D'Angelo",
  "Hannover",
  "Leibniz Universität Hannover",
  "D’Angelo"
 ],
 [
  "Marc P. Bellon",
  "Paris",
  "LPTHE, CNRS / Sorbonne Université",
  "Bellon"
 ],
 [
  "Maja Buric",
  "Belgrade",
  "University of Belgrade, Faculty of Physics",
  "Buric"
 ],
 [
  "Teun DH van Nuland",
  "Delft",
  "TU Delft",
  "Nuland"
 ],
 [
  "Christiaan van de Ven",
  "Nijmegen",
  "Radboud University",
  "Ven"
 ],
 [
  "Gerhard Grensing",
  "Kiel",
  "Christian-Albrechts-Universität zu Kiel (retired)",
  "Grensing"
 ],
 [
  "Sukratu Barve",
  "Pune",
  "Savitribai Phule Pune University",
  "Barve"
 ],
 [
  "Lucas Tavares Cardoso",
  "Cachoeira do Sul",
  "Universidade Federal de Santa Maria, Cachoeira do Sul campus",
  "Cardoso"
 ],
 [
  "Lech Jakobczyk",
  "Wrocław",
  "University of Wrocław",
  "Jakobczyk"
 ],
 [
  "Jorge Devoto",
  "Buenos Aires",
  "Universidad de Buenos Aires",
  "Devoto"
 ],
 [
  "Ronald A. Zuniga-Rojas",
  "San José",
  "Universidad de Costa Rica",
  "Zuniga-Rojas"
 ],
 [
  "Benjamin Bahr",
  "Hamburg",
  "Universität Hamburg",
  "Bahr"
 ],
 [
  "Volker Schomerus",
  "Hamburg",
  "DESY",
  "Schomerus"
 ],
 [
  "Maximilian Duell",
  "Munich",
  "Ludwig-Maximilians-Universität München",
  "Duell"
 ],
 [
  "Alexander Hock",
  "Geneva",
  "Université de Genève",
  "Hock"
 ],
 [
  "Simen Bruinsma",
  "York",
  "University of York",
  "Bruinsma"
 ],
 [
  "Jean-Christophe Wallet",
  "Orsay",
  "IJCLab, CNRS / Université Paris-Saclay",
  "Wallet"
 ],
 [
  "Hellmut Baumgärtel",
  "Potsdam",
  "Universität Potsdam (emeritus)",
  "Baumgärtel"
 ],
 [
  "Marcel Bischoff",
  "Columbus, OH",
  "Mimecast",
  "Bischoff"
 ],
 [
  "Rafael Felipe Cordoba Lopez",
  "Paris",
  "LPENS, École normale supérieure",
  "Lopez"
 ],
 [
  "Maria Stella Adamo",
  "Kyoto",
  "Kyoto University",
  "Adamo"
 ],
 [
  "Davide Pastorello",
  "Bologna",
  "Università di Bologna",
  "Pastorello"
 ],
 [
  "Umberto Lupo",
  "Lausanne",
  "Isomorphic Labs",
  "Lupo"
 ],
 [
  "Christoph Stephan",
  "Potsdam",
  "Universität Potsdam",
  "Stephan"
 ],
 [
  "Stephen J. Summers",
  "Gainesville",
  "University of Florida (retired)",
  "Summers"
 ],
 [
  "Albert Georg Passegger",
  "Leipzig",
  "Universität Leipzig",
  "Passegger"
 ],
 [
  "Gerd Rudolph",
  "Leipzig",
  "Universität Leipzig",
  "Rudolph"
 ],
 [
  "Wayne C. Myrvold",
  "London, Ontario",
  "Western University",
  "Myrvold"
 ],
 [
  "Daan Willem Janssen",
  "York",
  "University of York",
  "Janssen"
 ],
 [
  "Feng Xu",
  "Riverside",
  "University of California, Riverside",
  "Xu"
 ],
 [
  "Roberto Conti",
  "Rome",
  "Sapienza Università di Roma",
  "Conti"
 ],
 [
  "Fernando Lledó",
  "Leganés",
  "Universidad Carlos III de Madrid",
  "Lledó"
 ],
 [
  "Ugo Moschella",
  "Como",
  "Università dell’Insubria",
  "Moschella"
 ],
 [
  "Jens Mund",
  "Juiz de Fora",
  "Universidade Federal de Juiz de Fora",
  "Mund"
 ],
 [
  "Nicolas Franco",
  "Namur",
  "Université de Namur; UHasselt (scientific collaborator)",
  "Franco"
 ],
 [
  "Hans Kastrup",
  "Hamburg",
  "DESY (guest scientist); RWTH Aachen (emeritus)",
  "Kastrup"
 ],
 [
  "Eyvind H. Wichmann",
  "Berkeley",
  "University of California, Berkeley",
  "Wichmann"
 ],
 [
  "Giovanni Morchio",
  "Pisa",
  "Università di Pisa",
  "Morchio"
 ],
 [
  "Florian Scheck",
  "Mainz",
  "Johannes Gutenberg-Universität Mainz",
  "Scheck"
 ],
 [
  "Klaus Sibold",
  "Leipzig",
  "Universität Leipzig",
  "Sibold"
 ],
 [
  "Ivan T. Todorov",
  "Sofia",
  "INRNE, Bulgarian Academy of Sciences",
  "Todorov"
 ],
 [
  "Armin Uhlmann",
  "Leipzig",
  "Universität Leipzig",
  "Uhlmann"
 ],
 [
  "Ernesto Esteves Prudencio",
  "",
  "Sandia National Laboratories",
  "Prudencio"
 ],
 [
  "Yafet Sanchez Sanchez",
  "Troy",
  "Troy University",
  "Sanchez"
 ],
 [
  "Xingjun Lin",
  "Wuhan",
  "Wuhan University",
  "Lin"
 ],
 [
  "Paulo A. Faria da Veiga",
  "São Carlos",
  "ICMC, University of São Paulo",
  "Veiga"
 ],
 [
  "Vincent Rivasseau",
  "Orsay",
  "IJCLab, Université Paris-Saclay",
  "Rivasseau"
 ],
 [
  "Michel Dubois-Violette",
  "Orsay",
  "IJCLab, CNRS / Université Paris-Saclay (emeritus)",
  "Dubois-Violette"
 ],
 [
  "Christoph Kopper",
  "Palaiseau",
  "CPHT, École Polytechnique",
  "Kopper"
 ],
 [
  "Jacques Magnen",
  "Palaiseau",
  "CPHT, École Polytechnique",
  "Magnen"
 ],
 [
  "Christian Gaß",
  "Vienna",
  "Universität Wien",
  "Gaß"
 ],
 [
  "Daniel Siemssen",
  "",
  "CARIAD",
  "Siemssen"
 ],
 [
  "Stefano Demichelis",
  "Pavia",
  "Università di Pavia",
  "Demichelis"
 ],
 [
  "Ulrich Armbrüster",
  "",
  "Independent",
  "Armbrüster"
 ],
 [
  "Anwesha Chakraborty",
  "",
  "S N Bose National Centre for Basic Sciences",
  "Chakraborty"
 ],
 [
  "Hironobu Fujishima",
  "",
  "Canon Inc.",
  "Fujishima"
 ],
 [
  "Arne Hofmann",
  "",
  "Georg-August-Universität Göttingen, Mathematisches Institut",
  "Hofmann"
 ],
 [
  "V John",
  "",
  "independent researcher",
  "John"
 ],
 [
  "Juan Leon",
  "",
  "Instituto de Fisica Fundamental (CSIC)",
  "Leon"
 ],
 [
  "Fabio Marques",
  "",
  "UFSC",
  "Marques"
 ],
 [
  "Doug McLellan",
  "",
  "Now working in private sector",
  "McLellan"
 ],
 [
  "Jan Novák",
  "",
  "Czech Technical University",
  "Novák"
 ],
 [
  "Nicolai Rothe",
  "",
  "Technische Universität Berlin",
  "Rothe"
 ],
 [
  "Vasily Sazonov",
  "",
  "University of Graz",
  "Sazonov"
 ],
 [
  "Carlos I. Pérez Sánchez",
  "",
  "University of Heidelberg",
  "Sánchez"
 ],
 [
  "Diego Vidal-Cruzprieto",
  "",
  "The University of York",
  "Vidal-Cruzprieto"
 ],
 [
  "Vigen",
  "",
  "Yerevan State University",
  "Vigen"
 ],
 [
  "Joseph C Várilly",
  "",
  "Universidad de Costa Rica",
  "Várilly"
 ],
 [
  "Yafet",
  "",
  "Leibniz University Hannover",
  "Yafet"
 ],
 [
  "Gaurab Sedhain",
  "Lawrence, KS",
  "University of Kansas",
  "Sedhain"
 ],
 [
  "Bertfried Fauser",
  "Birmingham",
  "University of Birmingham",
  "Fauser"
 ],
 [
  "Florin Constantinescu",
  "Frankfurt",
  "Universität Frankfurt",
  "Constantinescu"
 ],
 [
  "Susumu Osawa",
  "Fukuoka",
  "Kyushu University",
  "Osawa"
 ],
 [
  "Adam Wladyslaw Majewski",
  "Gdańsk",
  "Gdansk University",
  "Majewski"
 ],
 [
  "Federico Faldino",
  "Genoa",
  "Università di Genova",
  "Faldino"
 ],
 [
  "João Braga Vasconcellos",
  "Genoa",
  "Università di Genova",
  "Vasconcellos"
 ],
 [
  "Gabriele N. Tornetta",
  "Edinburgh",
  "Datadog",
  "Tornetta"
 ],
 [
  "David Bücher",
  "Göttingen",
  "Universität Göttingen",
  "Bücher"
 ],
 [
  "Michael Dütsch",
  "Göttingen",
  "Universität Göttingen",
  "Dütsch"
 ],
 [
  "Manfred Requardt",
  "Göttingen",
  "Universität Göttingen",
  "Requardt"
 ],
 [
  "Leon Rückert",
  "Göttingen",
  "Universität Göttingen",
  "Rückert"
 ],
 [
  "Francisco Figueiredo",
  "Juiz de Fora",
  "Universidade Federal de Juiz de Fora",
  "Figueiredo"
 ],
 [
  "Andrzej Herdegen",
  "Kraków",
  "Jagiellonian University",
  "Herdegen"
 ],
 [
  "Izumi Ojima",
  "Kyoto",
  "Kyoto University",
  "Ojima"
 ],
 [
  "Tiziano Gaudio",
  "Lancaster",
  "Lancaster University",
  "Gaudio"
 ],
 [
  "Michael Keyl",
  "Munich",
  "Technical University of Munich",
  "Keyl"
 ],
 [
  "Evert-Jan Hekkelman",
  "Nijmegen",
  "Radboud University Nijmegen",
  "Hekkelman"
 ],
 [
  "Hugo Ferreira",
  "Nottingham",
  "University of Nottingham",
  "Ferreira"
 ],
 [
  "Francesco Bussola",
  "Pavia",
  "Università di Pavia",
  "Bussola"
 ],
 [
  "Gabriele Nosari",
  "Pavia",
  "Università di Pavia",
  "Nosari"
 ],
 [
  "Bartosz Biadasiewicz",
  "Poznań",
  "AMU Poznań",
  "Biadasiewicz"
 ],
 [
  "Azam Jahandideh",
  "Poznań",
  "AMU Poznań",
  "Jahandideh"
 ],
 [
  "Luca Tomassini",
  "Rome",
  "Università di Roma Tor Vergata",
  "Tomassini"
 ],
 [
  "Ezio Vasselli",
  "Rome",
  "Università di Roma Tor Vergata",
  "Vasselli"
 ],
 [
  "Benedikt Wegener",
  "Rome",
  "Università di Roma Tor Vergata",
  "Wegener"
 ],
 [
  "Laszlo Zsido",
  "Rome",
  "Università di Roma Tor Vergata",
  "Zsido"
 ],
 [
  "Daniel Iagolnitzer",
  "Saclay",
  "CEA Saclay",
  "Iagolnitzer"
 ],
 [
  "Níckolas de Aguiar Alves",
  "Santo André",
  "Universidade Federal do ABC (visiting Scuola Normale Superiore, Pisa)",
  "Alves"
 ],
 [
  "Ana Camila Costa Esteves",
  "São Paulo",
  "University of Sao Paulo (USP)",
  "Esteves"
 ],
 [
  "Marcos Carvalho Brum de Oliveira",
  "São Paulo",
  "University of Sao Paulo (USP)",
  "Oliveira"
 ],
 [
  "Ivan Romualdo de Oliveira",
  "São Paulo",
  "University of Sao Paulo (USP)",
  "Oliveira"
 ],
 [
  "Nikolay M. Nikolov",
  "Sofia",
  "INRNE Sofia",
  "Nikolov"
 ],
 [
  "Adam Morgan",
  "Tempe, AZ",
  "Arizona State University",
  "Morgan"
 ],
 [
  "Shigeaki Nagamachi",
  "Tokushima",
  "University of Tokushima",
  "Nagamachi"
 ],
 [
  "Ravi Mistry",
  "Tokyo",
  "The University of Tokyo",
  "Mistry"
 ],
 [
  "Alberto Melati",
  "Trento",
  "Università di Trento",
  "Melati"
 ],
 [
  "Marco Oppio",
  "Trento",
  "Università di Trento",
  "Oppio"
 ],
 [
  "Daniele Volpe",
  "Trento",
  "Università di Trento",
  "Volpe"
 ],
 [
  "Reinhard Honegger",
  "Tübingen",
  "Eberhard Karls Universität Tübingen",
  "Honegger"
 ],
 [
  "Alfred Rieckers",
  "Tübingen",
  "Universität Tübingen (emeritus)",
  "Rieckers"
 ],
 [
  "Andreas J. Wöhr",
  "Tübingen",
  "Eberhard Karls Universität Tübingen",
  "Wöhr"
 ],
 [
  "Andreas Andersson",
  "Wollongong",
  "Wollongong University",
  "Andersson"
 ],
 [
  "Sam Crawford",
  "York",
  "University of York",
  "Crawford"
 ],
 [
  "Matthew Ferguson",
  "York",
  "University of York",
  "Ferguson"
 ],
 [
  "Alexandre Hefren de Vasconcelos Junior",
  "York",
  "University of York",
  "Junior"
 ],
 [
  "Benjamin Lang",
  "York",
  "University of York",
  "Lang"
 ],
 [
  "William Couto Correa de Lima",
  "York",
  "University of York",
  "Lima"
 ],
 [
  "Maximilian H. Ruep",
  "York",
  "University of York",
  "Ruep"
 ],
 [
  "Francis Wingham",
  "York",
  "University of York",
  "Wingham"
 ],
 [
  "Emanuele Rodo",
  "",
  "",
  "Rodo"
 ],
 [
  "Sabina Alazzawi",
  "",
  "",
  "Alazzawi"
 ],
 [
  "Carsten Binnenhei",
  "",
  "",
  "Binnenhei"
 ],
 [
  "Paolo Camassa",
  "",
  "",
  "Camassa"
 ],
 [
  "Giovanni Collini",
  "",
  "",
  "Collini"
 ],
 [
  "Simone Dresti",
  "",
  "",
  "Dresti"
 ],
 [
  "Leander Fiedler",
  "",
  "",
  "Fiedler"
 ],
 [
  "Thomas-Paul Hack",
  "",
  "",
  "Hack"
 ],
 [
  "Wolfgang Junker",
  "",
  "",
  "Junker"
 ],
 [
  "Kevin Knauer",
  "",
  "",
  "Knauer"
 ],
 [
  "Min Chul Lee",
  "",
  "",
  "Lee"
 ],
 [
  "Falk Lindner",
  "",
  "",
  "Lindner"
 ],
 [
  "Thomas Ludwig",
  "",
  "",
  "Ludwig"
 ],
 [
  "Eric Morfa-Morales",
  "",
  "",
  "Morfa-Morales"
 ],
 [
  "Eberhard Müller",
  "",
  "",
  "Müller"
 ],
 [
  "Stephan Ohlmeyer",
  "",
  "",
  "Ohlmeyer"
 ],
 [
  "Daniel V. Paulino",
  "",
  "",
  "Paulino"
 ],
 [
  "Matthias Plaschke",
  "",
  "",
  "Plaschke"
 ],
 [
  "Diego Pontello",
  "",
  "",
  "Pontello"
 ],
 [
  "Steffen Pottel",
  "",
  "",
  "Pottel"
 ],
 [
  "Florian Robl",
  "",
  "",
  "Robl"
 ],
 [
  "Reza Safari",
  "",
  "",
  "Safari"
 ],
 [
  "Christoph Solveen",
  "",
  "",
  "Solveen"
 ],
 [
  "Gennaro Tedesco",
  "",
  "",
  "Tedesco"
 ],
 [
  "Andreas Zoupas",
  "",
  "",
  "Zoupas"
 ],
 [
  "Mark G. Klehfoth",
  "Chicago",
  "University of Chicago",
  "Klehfoth"
 ],
 [
  "Wolfgang Lücke",
  "Clausthal-Zellerfeld",
  "TU Clausthal",
  "Lücke"
 ],
 [
  "Erwin Brüning",
  "Durban",
  "University of Kwazulu-Natal",
  "Brüning"
 ],
 [
  "Martin Porrmann",
  "Durban",
  "National Institute for Theoretical Physics South Africa",
  "Porrmann"
 ],
 [
  "Alexander Cooper",
  "Edinburgh",
  "Heriot-Watt University Edinburgh",
  "Cooper"
 ],
 [
  "Michael Gransee",
  "Leipzig",
  "MPI MIS Leipzig",
  "Gransee"
 ],
 [
  "Gerald Hofmann",
  "Leipzig",
  "Universität Leipzig",
  "Hofmann"
 ],
 [
  "Karim Shedid",
  "Leipzig",
  "Universität Leipzig",
  "Shedid"
 ],
 [
  "Mojtaba Taslimitehrani",
  "Leipzig",
  "MPI MIS Leipzig",
  "Taslimitehrani"
 ],
 [
  "Manfred Wollenberg",
  "Leipzig",
  "Universität Leipzig",
  "Wollenberg"
 ],
 [
  "Dimitris Ampelogiannis",
  "London",
  "King's College London",
  "Ampelogiannis"
 ],
 [
  "Mikel Fernández-Méndez",
  "",
  "Instituto de Estructura de la Materia Madrid",
  "Fernández-Méndez"
 ]
].sort((a,b)=>(a[1]||'zz').localeCompare(b[1]||'zz','en')||a[3].localeCompare(b[3],'en'));
const normaliseSearch=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function personMetadata(name){return personProfiles[name]||Object.entries(personProfiles).find(([key])=>normaliseSearch(key)===normaliseSearch(name))?.[1]||{}}
function affiliationNote(name){return personMetadata(name).affiliationStatus==='unconfirmed'?'<small class="affiliation-note">Current affiliation unconfirmed</small>':''}
function isAlumnus(name){return ['former-member','in-memoriam'].includes(personMetadata(name).status)}
function personStatus(name){const profile=personMetadata(name);return profile.status==='in-memoriam'?`<span class="person-status memorial">In memoriam${profile.lifeDates?' · '+escapeText(profile.lifeDates):''}</span>`:profile.status==='former-member'?'<span class="person-status">Former member</span>':''}
function peopleGroups(query='',selectedCity='') {
 const terms=normaliseSearch(query).trim().split(/\s+/).filter(Boolean);
 const found=people.filter(p=>selectedCity?p[1]===selectedCity:terms.every(t=>normaliseSearch(p.slice(0,3).join(' ')).includes(t)));
 const grouped=new Map();found.forEach(p=>{const city=isAlumnus(p[0])?'Alumni':p[1]||'Location not listed';if(!grouped.has(city))grouped.set(city,[]);grouped.get(city).push(p)});
 document.querySelector('#people-count').textContent=`${found.length} of ${people.length} people · ${[...grouped.keys()].filter(k=>k!=='Alumni').length} location groups`;
 document.querySelector('#people-clear').hidden=!query;
 return [...grouped].sort(([a],[b])=>a==='Alumni'?1:b==='Alumni'?-1:a.localeCompare(b,'en')).map(([city,rows])=>`<section class="people-group${city==='Alumni'?' people-alumni':''}"><h2>${escapeText(city)}</h2>${city==='Alumni'?'<p class="alumni-note">Former community members and colleagues remembered in memoriam. Memorial affiliations are historical.</p>':''}<ul>${rows.slice().sort((a,b)=>a[3].localeCompare(b[3],'en')).map(([name,,institution])=>{const homepage=personHomepage(name),email=personEmail(name);return `<li class="person-row"><strong><a href="${personURL(name)}">${escapeText(name)}</a>${personStatus(name)}</strong><span class="person-affiliation">${escapeText(institution)}${affiliationNote(name)}</span><span class="person-email">${email?`<a href="mailto:${escapeText(email)}" aria-label="Email ${escapeText(name)}">${escapeText(email)}</a>`:'<span class="person-unset" aria-label="No email provided">—</span>'}</span><span class="person-homepage">${homepage?`<a href="${escapeText(homepage)}" target="_blank" rel="noopener noreferrer" aria-label="Homepage of ${escapeText(name)}">Homepage ↗</a>`:'<span class="person-unset" aria-label="No homepage provided">—</span>'}</span></li>`}).join('')}</ul></section>`).join('')||'<p class="empty">No people match this search. Try a name, city or institution.</p>';
}

let workshopTalks=[], workshopTalkState='loading';
function indexWorkshopTalks(workshops){
 return workshops.slice().sort((a,b)=>b.number-a.number).flatMap(w=>(w.days||[]).flatMap(day=>(day.entries||[]).filter(e=>e.kind==='talk').map(e=>({
  type:'LQP workshop talks', title:e.title||'Untitled talk',
  speakers:(e.speaker||'').split(/\s+and\s+|\s+&\s+/).filter(Boolean),workshop:w.number,city:w.city,date:day.date,
  detail:[e.speaker,`LQP ${w.number}`,w.city,day.date].filter(Boolean).join(' · '),
  abstract:e.abstract||'',
  text:[e.title,e.speaker,`LQP ${w.number}`,`LQP${w.number}`,'workshop talks',w.city,day.date].filter(Boolean).join(' '),
  url:`../#programme/${w.number}/${encodeURIComponent(e.id)}`
 }))));
}
async function loadWorkshopTalks(){
 try{
  const response=await fetch('../data/archive-data.json');
  if(!response.ok)throw new Error('Workshop archive unavailable');
  workshopTalks=indexWorkshopTalks(await response.json());workshopTalkState='ready';
 }catch{workshopTalkState='error'}
 updateLiveSearch();
 if(location.hash.startsWith('#person?'))render();
}
const personURL=name=>'#person?name='+encodeURIComponent(name);
function personLinks(names){return names.map(name=>`<a href="${personURL(name)}">${escapeText(name)}</a>`).join(' · ')}
function resultDetail(item){
 if(item.authors)return personLinks(item.authors)+' · '+escapeText(item.date);
 if(item.speakers)return personLinks(item.speakers)+` · <a href="../#programme/${item.workshop}">LQP ${item.workshop} · ${escapeText(item.city)}</a> · ${escapeText(item.date)}`;
 return escapeText(item.detail);
}
async function loadPersonProfiles(){
 try{
  const response=await fetch('people-profiles.json',{cache:'no-cache'});
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const records=await response.json();
  if(!records||typeof records!=='object'||Array.isArray(records))throw new Error('Expected profiles keyed by name');
  personProfiles=records;
 }catch(error){personProfiles={};console.warn('Optional profile details unavailable',error)}
}
function personEmail(name){
 const profile=Object.entries(personProfiles).find(([key])=>normaliseSearch(key)===normaliseSearch(name))?.[1];
 const email=typeof profile?.email==='string'?profile.email.trim():'';
 return /^[^\s@<>?&#]+@[^\s@<>?&#]+\.[^\s@<>?&#]+$/.test(email)?email:'';
}
function personHomepage(name){
 const profile=Object.entries(personProfiles).find(([key])=>normaliseSearch(key)===normaliseSearch(name))?.[1];
 if(typeof profile?.homepage!=='string'||!profile.homepage.trim())return '';
 try{const url=new URL(profile.homepage);return ['https:','http:'].includes(url.protocol)?url.href:''}catch{return ''}
}
function profilePaperRows(authored){return `<ol class="profile-list" role="list">${authored.map(p=>{
 const detail=paperDetails[p[0]]||{},pub=detail.publication,year=p[2].match(/\d{4}/)?.[0]||'';
 return `<li><span class="profile-year" title="${escapeText(p[2])}">${escapeText(year)}</span><div class="profile-item"><h3><a href="#paper-${papers.indexOf(p)}">${escapeText(p[0])}</a></h3><p class="profile-authors">${personLinks(authorNames(p))}</p>${pub||detail.arxivId?`<div class="profile-references">${pub?`<a class="profile-publication" href="${escapeText(pub.url)}">${escapeText(pub.citation)}</a>`:''}${detail.arxivId?`<a href="${escapeText(detail.source)}">arXiv ↗</a>`:''}</div>`:''}</div></li>`;
 }).join('')}</ol>`}
function profileTalkRows(spoken){return `<ol class="profile-list" role="list">${spoken.map(t=>`<li><span class="profile-year">${escapeText((t.date||'').slice(0,4))}</span><div class="profile-item"><h3><a href="${escapeText(t.url)}">${escapeText(t.title)}</a></h3><p class="profile-talk-meta"><a href="../#programme/${t.workshop}">LQP ${t.workshop} · ${escapeText(t.city)}</a>${t.date?' · '+escapeText(feedDate(t.date)):''}</p></div></li>`).join('')}</ol>`}
function personPage(name){
 const person=people.find(p=>normaliseSearch(p[0])===normaliseSearch(name)),homepage=personHomepage(name);
 const authored=papers.filter(p=>authorNames(p).some(a=>normaliseSearch(a)===normaliseSearch(name)));
 const spoken=workshopTalks.filter(t=>t.speakers.some(a=>normaliseSearch(a)===normaliseSearch(name))).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 return heading(escapeText(name),person?escapeText((personMetadata(name).affiliationStatus==='unconfirmed'&&person[2]?'Last listed: ':'')+[person[2],person[1]].filter(Boolean).join(' · ')):copy('person-fallback-description'))+`<div class="person-profile">${personStatus(name)}${affiliationNote(name)}${personMetadata(name).status==='in-memoriam'?`<p class="memorial-note">Historical affiliation${personMetadata(name).memorialUrl?` · <a href="${escapeText(personMetadata(name).memorialUrl)}">Remembrance ↗</a>`:''}</p>`:''}<div class="profile-toolbar">${homepage?`<a class="profile-homepage" href="${escapeText(homepage)}" target="_blank" rel="noopener noreferrer">${copy('person-homepage-label')} <span aria-hidden="true">↗</span></a>`:''}<a class="profile-directory" href="#people">${copy('person-directory-link')} →</a></div>${person?'':`<p class="muted">${copy('person-affiliation-missing')}</p>`}<section aria-labelledby="profile-papers-title"><div class="section-title profile-section-title"><h2 id="profile-papers-title">${copy('person-papers-title')} <span class="profile-count">${authored.length}</span></h2><span class="profile-section-note">${copy('person-papers-note')}</span></div>${authored.length?profilePaperRows(authored):`<p class="profile-empty">${copy('person-no-papers')}</p>`}</section><section class="profile-talks" aria-labelledby="profile-talks-title"><div class="section-title profile-section-title"><h2 id="profile-talks-title">${copy('person-talks-title')} <span class="profile-count">${spoken.length}</span></h2></div>${spoken.length?profileTalkRows(spoken):`<p class="profile-empty">${workshopTalkState==='loading'?copy('person-talks-loading'):copy('person-no-talks')}</p>`}</section></div>`;
}
function globalResults(query){
 const terms=normaliseSearch(query).trim().split(/\s+/).filter(Boolean);
 if(!terms.length)return '<p class="empty">Search by name, topic, place or year. Combine terms, for example <strong>Buchh 2026</strong>.</p>';
 const items=[
 ...workshopTalks,
 ...[...new Set(people.map(p=>p[1]).filter(Boolean))].sort((a,b)=>a.localeCompare(b)).map(city=>({type:'Places',title:city,detail:'View people in '+city,text:city,url:'#people?city='+encodeURIComponent(city)})),
 ...papers.map((p,i)=>({type:'Papers',title:p[0],abstract:paperDetails[p[0]]?.abstract||'',authors:authorNames(p),date:p[2],detail:p[1]+' · '+p[2],text:paperSearchText(p),url:'#paper-'+i})),
 ...people.map(p=>({type:'People',title:p[0],detail:p[1]+' · '+p[2],text:p.slice(0,3).join(' '),url:personURL(p[0])})),
 ...communityEvents.map((e,i)=>({type:'Events',title:e.title,detail:e.place+' · Event dates: '+e.date,text:[e.title,e.subtitle||'',e.place,e.date,e.kind].join(' '),url:'#event-'+i})),
 {type:'Events',title:'LQP 54 · Erlangen',detail:'Spring 2027 · dates to be announced',text:'LQP 54 workshop Erlangen spring 2027',url:'../lqp54/'},
 {type:'Events',title:'LQP 55 · Budapest',detail:'Autumn 2027 · dates to be announced',text:'LQP 55 workshop Budapest autumn 2027',url:'#events'},
 {type:'Jobs',title:'Junior Professor in Mathematical Physics / Theoretical Mathematics',detail:'FAU Erlangen · archived · deadline 20 September 2026',text:'Junior Professor Mathematical Physics Theoretical Mathematics FAU Erlangen archived 20 September 2026',url:'#jobs'},
 {type:'Jobs',title:'PhD Positions in Physics (including mathematical physics)',detail:'Pavia, Italy · archived · deadline 30 June 2026',text:'PhD positions physics mathematical Pavia Italy archived 30 June 2026',url:'#jobs'},
 {type:'Books',title:'Local Quantum Physics: Fields, Particles, Algebras',detail:'Rudolf Haag · second edition · Springer, 1996',text:'Local Quantum Physics Fields Particles Algebras Rudolf Haag second edition Springer 1996',url:'#bibliography'},
 {type:'Pages',title:siteText['about-page-title'],detail:siteText['about-page-description'],text:siteText['about-body'],url:'#about'},
 {type:'Pages',title:'LQP workshop series archive',detail:'Past editions, programmes and talks · since 1997',text:'LQP workshop series archive history programmes talks statistics venues since 1997',url:'../'}
 ];
 const archiveNotice=workshopTalkState==='loading'?'<p role="status">Loading workshop talks…</p>':workshopTalkState==='error'?'<p role="status">Workshop talks could not be loaded. <a href="../#talks">Browse the workshop archive</a>.</p>':'';
 const found=items.filter(item=>terms.every(t=>normaliseSearch(item.text+(document.querySelector('#exclude-abstracts').checked?'':' '+(item.abstract||''))).includes(t)));
 const categoryOrder=['People','Papers','Places','Events','Jobs','Books','Pages','LQP workshop talks'];
 const groups=new Map();found.forEach(item=>{if(!groups.has(item.type))groups.set(item.type,[]);groups.get(item.type).push(item)});
 return archiveNotice+`<p class="global-result-count" role="status">${found.length} ${found.length===1?'result':'results'} for <strong>${escapeText(query)}</strong> · LQP2 preview and workshop archive</p>`+([...groups].sort(([a],[b])=>categoryOrder.indexOf(a)-categoryOrder.indexOf(b)).map(([type,rows])=>`<section class="global-result-group"><h2>${type} <span>${rows.length}</span></h2>${rows.map(item=>`<article><h3><a href="${escapeText(item.url)}">${escapeText(item.title)}</a></h3><p>${resultDetail(item)}</p></article>`).join('')}</section>`).join('')||'<p class="empty">No matches in this preview. Try fewer words or another name, place or topic.</p>');
}

function render(){if(!siteText)return;const fragment=location.hash.slice(1)||'home';const route=fragment.split('?')[0];const author=new URLSearchParams(fragment.split('?')[1]||'').get('author');const authorPapers=author?papers.filter(p=>authorNames(p).includes(author)):papers;document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(route.startsWith('paper-')?'papers':route==='person'?'people':route.startsWith('event-')?'events':route))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});let html='';
if(route==='home')html=heading(copy('title').replace(/\n/g,'<br>'),copy('subtitle'),copy('welcome'),true)+`<div id="home-search-slot"></div><div class="welcome"><div class="welcome-copy">${introCopy()}</div><button class="primary" data-demo>${copy('contribute-button')} <span aria-hidden="true">↗</span></button></div><div class="columns"><section><div class="section-title"><h2>${copy('feed-title')}</h2></div><p class="feed-note">${copy('feed-description')}</p><div class="filters" aria-label="Filter newsfeed"><button aria-pressed="true" data-feed-filter="all">${copy('filter-all')}</button><button aria-pressed="false" data-feed-filter="Paper">${copy('filter-papers')}</button><button aria-pressed="false" data-feed-filter="Event">${copy('filter-events')}</button><button aria-pressed="false" data-feed-filter="Job">${copy('filter-jobs')}</button><button aria-pressed="false" data-feed-filter="Person">${copy('filter-people')}</button></div><div id="news-feed"></div><div class="feed-controls"><p id="feed-count" role="status" aria-live="polite"></p><button id="feed-more" class="primary" aria-controls="news-feed">${copy('show-more')}</button></div></section><aside>${communityPanel()}<section class="panel"><span class="eyebrow">${copy('notifications-kicker')}</span><h2>${copy('notifications-title')}</h2><p>${copy('notifications-description')}</p><button data-demo>${copy('notifications-button')} →</button></section><div class="quick-links"><a href="#people">${copy('people-link')} <span>→</span></a><a href="#bibliography">${copy('books-link')} <span>→</span></a><a href="#jobs">${copy('jobs-link')} <span>→</span></a></div></aside></div>`;
else if(route==='person'){const name=new URLSearchParams(fragment.split('?')[1]||'').get('name');if(!name){location.hash='people';return}html=personPage(name)}
else if(route.startsWith('event-')&&communityEvents[Number(route.slice(6))]){const e=communityEvents[Number(route.slice(6))];html=heading(escapeText(e.title),escapeText(e.subtitle||e.kind))+`<div class="listing"><p><a href="#events">All events →</a></p><article class="entry"><h2>${escapeText(e.date)}</h2><p>${escapeText(e.place)}</p><p><a class="primary" href="${escapeText(e.url)}">View source announcement ↗</a></p></article></div>`}
else if(route==='search')html=heading(copy('search-page-title'),copy('search-page-description'))+`<div id="home-search-slot"></div>`;
else if(route==='papers')html=heading(copy('papers-page-title'),copy('papers-page-description'))+`<div class="listing"><label class="search-row"><span class="sr-only" hidden>Search papers</span><input id="search" aria-label="Search papers" placeholder="${copy('papers-search-placeholder')}" aria-describedby="paper-search-hint" type="search"></label><p id="paper-search-hint" class="muted">${copy('papers-search-hint')}</p><div class="paper-scope">${author?`<p>By <strong>${escapeText(author)}</strong> <span class="muted">· ${authorPapers.length} ${authorPapers.length===1?'paper':'papers'} in this preview</span></p><a href="#papers">Show all papers ×</a>`:`<p class="muted">A selection of ${papers.length} papers · newest first</p>`}</div><div id="results" aria-live="polite">${paperRows(authorPapers)}</div></div>`;
else if(route.startsWith('paper-')&&papers[Number(route.slice(6))]){const p=papers[Number(route.slice(6))],detail=paperDetails[p[0]]||{};html=heading(copy('paper-title'),copy('paper-description'))+`<div class="listing"><a href="#papers">${copy('paper-back')}</a><article class="entry paper-detail"><span class="eyebrow">${escapeText(p[2])}</span><h2 class="paper-detail-title">${escapeText(p[0])}</h2><p class="authors">${personLinks(authorNames(p))}</p>${publicationLine(p)}<div class="tags">${p[3].map(t=>`<span class="tag">${escapeText(t)}</span>`).join('')}</div>${paperVersionLinks(p,true)}${detail.publication?'':`<p class="publication-check">${copy('paper-publication-unverified')}</p>`}<section class="paper-abstract" aria-labelledby="abstract-title"><h3 id="abstract-title">${copy('paper-abstract-title')}</h3>${detail.abstract?`<p>${escapeText(detail.abstract)}</p><p class="abstract-credit">Source: <a href="${escapeText(detail.source)}">${detail.arxivId?'arXiv:'+escapeText(detail.arxivId):'LQP2'}</a></p>`:`<p class="muted">${copy('paper-abstract-missing')}</p>`}</section>${detail.arxivId?'':`<p class="muted"><a href="https://arxiv.org/search/?query=${encodeURIComponent(p[0])}&amp;searchtype=title">Search title on arXiv ↗</a> · <a href="${escapeText(p[4]||'https://lqp2.org/search')}">Source listing on LQP2 ↗</a></p>`}</article></div>`}

else if(route==='events')html=heading(copy('events-page-title'),copy('events-page-description'))+`<div class="columns events-layout"><section><div class="section-title"><h2>${copy('events-upcoming-title')}</h2><span class="muted">2027</span></div>${eventRows(communityEvents.filter(e=>e.future))}<div class="section-title past-heading"><h2>${copy('events-past-title')}</h2><span class="muted">2026</span></div>${eventRows(communityEvents.filter(e=>!e.future))}<p class="event-credit">Selected announcements from <a href="https://www.iamp.org/page.php?page=page_conferences_c">IAMP</a> and the <a href="https://lqp2.org/events/archive">LQP2 event archive</a>. A design sample, not a complete calendar.</p></section><aside>${eventPanel.replace('<a href="#events">Explore events <span aria-hidden="true">→</span></a>','<p>Explore past editions, programmes and talks.</p><a class="workshop-archive-link" href="../"><span>LQP workshop series archive</span><span aria-hidden="true">→</span></a>')}<section class="panel"><span class="eyebrow">${copy('events-share-kicker')}</span><h2>${copy('events-share-title')}</h2><p>${copy('events-share-description')}</p><button data-demo>${copy('events-share-button')} →</button></section><div class="quick-links"><a href="../#programme/53">LQP 53 · Hannover archive <span>→</span></a></div></aside></div>`;
else if(route==='jobs')html=heading(copy('jobs-page-title'),copy('jobs-page-description'))+`<div class="listing"><p class="muted">${copy('jobs-archive-note')}</p><article class="entry"><div class="meta"><span class="type">Archived position</span><span>Deadline: 20 September 2026</span></div><h3>Junior Professor in Mathematical Physics / Theoretical Mathematics</h3><p class="authors">FAU Erlangen</p><a href="https://lqp2.org">Original LQP2 website ↗</a></article><article class="entry"><div class="meta"><span class="type">Archived position</span><span>Deadline: 30 June 2026</span></div><h3>PhD Positions in Physics (including mathematical physics)</h3><p class="authors">Pavia, Italy</p><a href="https://lqp2.org">Original LQP2 website ↗</a></article></div>`;
else if(route==='people')html=heading(copy('people-page-title'),copy('people-page-description'))+`<div class="people-toolbar"><label class="search-row"><input id="people-search" type="search" aria-label="Search people" placeholder="${copy('people-search-placeholder')}"></label><button id="people-map-jump" type="button">View locations on the map ↓</button><button id="people-clear" hidden>${copy('people-clear-search')}</button></div><p id="people-count" class="muted" role="status" aria-live="polite"></p><div id="people-results"></div><p class="directory-note">${inlineCopy(siteText['people-directory-note'])}</p><section class="directory-map-section" aria-labelledby="directory-map-title"><div class="section-title"><h2 id="directory-map-title">${copy('people-map-title')}</h2></div><div id="people-map" class="people-map" aria-label="Directory locations"></div></section>`;
else if(route==='bibliography')html=heading(copy('bibliography-page-title'),copy('bibliography-page-description'))+`<div class="listing"><article class="entry"><span class="eyebrow">Foundations</span><h2>Local Quantum Physics</h2><p>Fields, Particles, Algebras</p><p class="authors">Rudolf Haag · second edition · Springer, 1996</p><p class="muted">${copy('bibliography-note')}</p></article></div>`;
else if(route==='about')html=heading(copy('about-page-title'),copy('about-page-description'))+`<div class="columns about-layout"><article class="about-copy">${richCopy('about-body')}</article><aside aria-label="Website help"><section class="panel"><h2>${copy('about-documentation-title')}</h2><p>${copy('about-documentation-description')}</p>${inlineCopy(siteText['about-documentation-link'])}</section><section class="panel green"><h2>${copy('about-contact-title')}</h2><p>${copy('about-contact-description')}</p>${inlineCopy(siteText['about-contact-link'])}<p class="about-contact-note">${copy('about-contact-note')}</p></section></aside></div>`;
else {location.hash='home';return}
document.querySelector('#header-search-host').append(document.querySelector('#global-search-widget'));window.MathJax?.typesetClear?.();document.querySelector('main').innerHTML=html;window.renderAbstractMath?.();placeGlobalSearch(route,fragment);const peopleSearch=document.querySelector('#people-search');if(peopleSearch){document.querySelector('#people-map-jump').onclick=()=>{const title=document.querySelector('#directory-map-title');title.tabIndex=-1;title.focus({preventScroll:true});title.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})};const peopleParams=new URLSearchParams(fragment.split('?')[1]||'');let map,selectedCity=peopleParams.get('city')||'';peopleSearch.value=selectedCity||peopleParams.get('q')||'';const update=()=>{document.querySelector('#people-results').innerHTML=peopleGroups(peopleSearch.value,selectedCity);map?.setQuery(peopleSearch.value,selectedCity)};peopleSearch.oninput=()=>{selectedCity='';update()};document.querySelector('#people-clear').onclick=()=>{selectedCity='';peopleSearch.value='';update();peopleSearch.focus()};update();map=mountPeopleMap(document.querySelector('#people-map'),people.filter(p=>!isAlumnus(p[0])&&personMetadata(p[0]).affiliationStatus==='verified'),city=>{const mapElement=document.querySelector('#people-map'),mapTop=mapElement.getBoundingClientRect().top,doc=document.documentElement,anchor=doc.style.overflowAnchor;if(!city)doc.style.overflowAnchor='none';selectedCity=city;peopleSearch.value=city;update();if(city){document.querySelector('.people-toolbar').scrollIntoView({behavior:'smooth',block:'start'})}else{const keepMapPosition=()=>window.scrollBy({top:mapElement.getBoundingClientRect().top-mapTop,behavior:'instant'});keepMapPosition();mapElement.querySelector('.interactive-map')?.focus({preventScroll:true});requestAnimationFrame(()=>{keepMapPosition();requestAnimationFrame(()=>{doc.style.overflowAnchor=anchor})})}});map.setQuery(peopleSearch.value,selectedCity)}document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=demo);mountNewsFeed();const search=document.querySelector('#search');if(search)search.oninput=()=>{const terms=normaliseSearch(search.value).trim().split(/\s+/).filter(Boolean);document.querySelector('#results').innerHTML=paperRows(authorPapers.filter(p=>{const text=normaliseSearch(paperSearchText(p));return terms.every(term=>text.includes(term))}))};document.title=(route==='home'?'LQP2':route.startsWith('paper-')?'Paper':route[0].toUpperCase()+route.slice(1))+' · Design preview';window.scrollTo(0,0)}window.addEventListener('hashchange',render);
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
document.querySelector('#exclude-abstracts').onchange=updateLiveSearch;
globalSearch.onkeydown=e=>{if(e.key==='Escape'){if(!searchHost.hidden){searchHost.hidden=true;searchToggle.setAttribute('aria-expanded','false');searchToggle.focus()}else{globalSearch.value='';updateLiveSearch()}}};
document.querySelector('#global-search-form').onsubmit=e=>{e.preventDefault();const hash='#search?q='+encodeURIComponent(globalSearch.value.trim());if(location.hash===hash)render();else location.hash=hash};
loadSiteText();

loadWorkshopTalks();
