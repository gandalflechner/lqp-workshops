const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'../..');
const data=JSON.parse(fs.readFileSync(root+'/site/lqp2-preview/papers.json','utf8'));
const ids=new Set(),legacy=new Set(),arxiv=new Set();
assert.equal(data.schemaVersion,1);
for(const p of data.papers){
 assert(p.id&&!ids.has(p.id),'Duplicate/missing ID');ids.add(p.id);
 assert(p.title&&p.authors.length&&p.authors.every(a=>typeof a==='string'&&a.trim()));
 assert(Array.isArray(p.keywords));assert.equal(new Date(p.date).toISOString().slice(0,10),p.date);
 assert.equal(new Date(p.dateLabel+' 12:00:00 GMT').toISOString().slice(0,10),p.date);
 assert(p.abstract&&p.abstractSource,'Abstract and provenance required');
 if(p.legacyIndex!==undefined){assert(!legacy.has(p.legacyIndex));legacy.add(p.legacyIndex)}
 if(p.arxivId){assert(!arxiv.has(p.arxivId));arxiv.add(p.arxivId)}
 for(const url of [p.sourceUrl,p.abstractSource,p.publication?.url].filter(Boolean))assert(['https:','http:'].includes(new URL(url).protocol));
 if(p.publication)assert(p.publication.citation&&p.publication.url);
}
const src=fs.readFileSync(root+'/site/lqp2-preview/preview.js','utf8');
const section=src.slice(src.indexOf('let papers=[]'),src.indexOf('const heading='));
(async()=>{
 const ctx=vm.createContext({fetch:async()=>({ok:true,json:async()=>data})});
 await vm.runInContext(section+'\nloadPapers()',ctx);
 for(const p of data.papers){
  ctx.id=p.id;assert.equal(vm.runInContext("paperForRoute(paperURL(papers.find(p=>p.id===id)).slice(1)).id",ctx),p.id);
  if(p.legacyIndex!==undefined){ctx.index=p.legacyIndex;assert.equal(vm.runInContext("paperForRoute('paper-'+index).id",ctx),p.id)}
 }
 vm.runInContext('papers.reverse()',ctx);
 assert.equal(vm.runInContext("paperForRoute('paper-0').legacyIndex",ctx),0);
 assert.equal(vm.runInContext("paperForRoute('paper-%broken')",ctx),undefined);
 console.log(`${ids.size} valid records; stable and legacy links pass, including after reordering.`);
})().catch(e=>{console.error(e);process.exit(1)});
