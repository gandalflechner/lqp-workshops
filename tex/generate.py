"""Regenerate editable TeX from the verified JSON archive. Not needed for typesetting."""
from pathlib import Path
import json,re,datetime,collections,unicodedata
R=Path(__file__).resolve().parent
A=json.loads((R/'archive-data.json').read_text())
MATH=re.compile(r'\$([^$\n]+)\$|\\\((.*?)\\\)|\\\[(.*?)\\\]',re.S)
CHARS={'&':r'\&','%':r'\%','$':r'\$','#':r'\#','_':r'\_','{':r'\{','}':r'\}','~':r'\textasciitilde{}','^':r'\textasciicircum{}','\\':r'\textbackslash{}'}
UM={'∞':r'\infty','≤':r'\leq','≥':r'\geq','≠':r'\ne','→':r'\to','↔':r'\leftrightarrow','∈':r'\in','⊂':r'\subset','⊆':r'\subseteq','∗':r'\ast','×':r'\times','ℝ':r'\mathbb R','ℂ':r'\mathbb C','ℤ':r'\mathbb Z','ℕ':r'\mathbb N','ℋ':r'\mathcal H','∂':r'\partial','∫':r'\int','∆':r'\Delta','∇':r'\nabla','⊗':r'\otimes','±':r'\pm','∥':r'\Vert','ϕ':r'\phi','φ':r'\phi','ε':r'\varepsilon','ϵ':r'\epsilon','ϱ':r'\varrho','ℏ':r'\hbar','²':'{}^2','³':'{}^3','⁴':'{}^4','₀':'{}_0','₁':'{}_1','₂':'{}_2','₃':'{}_3','₄':'{}_4'}
for letters,names in [('αβγδεζηθικλμνξοπρστυφχψω','alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi chi psi omega'),('ΓΔΘΛΞΠΣΥΦΨΩ','Gamma Delta Theta Lambda Xi Pi Sigma Upsilon Phi Psi Omega')]:
 for char,name in zip(letters,names.split()):UM.setdefault(char,'\\'+name)
UM['ο']='o'
def esc(s):
 return ''.join(('\\('+UM[c]+'\\)') if c in UM else CHARS.get(c,c) for c in str(s or '').replace('\u200b','').replace('\ufeff','').replace('\u00ad','').replace('\u2028',' ').replace('−','–'))
def tex(s):
 s=str(s or '').strip().replace(r'L\infty','L∞')
 s=re.sub(r'\\(?:textit|emph)\{([^{}]+)\}',r'\1',s)
 out=[];pos=0
 for m in MATH.finditer(s):
  out.append(esc(s[pos:m.start()]));v=next(g for g in m.groups() if g is not None)
  out.append(('\\['+v+'\\]') if len(v)>100 else '\\('+v+'\\)');pos=m.end()
 out.append(esc(s[pos:]));return ''.join(out).replace('\n\n','\n\n').replace('\n',' ')
def link(url,label):return r'\href{'+str(url).replace('%',r'\%').replace('#',r'\#')+'}{'+esc(label)+'}'
def dates(a,b):
 a=datetime.date.fromisoformat(a);b=datetime.date.fromisoformat(b)
 if a==b:return f'{a.day} {a:%B %Y}'
 if (a.year,a.month)==(b.year,b.month):return f'{a.day}–{b.day} {a:%B %Y}'
 return f'{a.day} {a:%b} – {b.day} {b:%b %Y}'
def chronology_dates(a,b):
 a=datetime.date.fromisoformat(a);b=datetime.date.fromisoformat(b)
 if a==b:return f'{a.year}, {a:%B} {a.day}'
 if (a.year,a.month)==(b.year,b.month):return f'{a.year}, {a:%B} {a.day}–{b.day}'
 if a.year==b.year:return f'{a.year}, {a:%B} {a.day} – {b:%B} {b.day}'
 return f'{a.year}, {a:%B} {a.day} – {b.year}, {b:%B} {b.day}'
def bounds(w):
 d=[x['date'] for x in w['days']]
 return (min(d),max(d)) if d else (w['start'],w['end'])
def daytitle(d,continuation=False):
 date=datetime.date.fromisoformat(d['date']);s=f'{date:%A} · {date.day} {date:%B %Y}'
 for tag in ['Detlev-Fest','Rainer-Fest']:
  if tag in d.get('label',''):s+=' / '+tag
 if continuation:s+=' / continued'
 return s
# One page for ordinary meetings; long joint festivals may use two pages.
# Each value is a list of page layouts, each page is a list of columns,
# and each column is a list of day indices. This is deliberately editable.
LAYOUTS={33:[[[0,1],[2]]],24:[[[0,1,2],[3,4,5]]],38:[[[0],[1]]],43:[[[0,1],[2]]],45:[[[0],[1,2]]],47:[[[0],[1]]],48:[[[0],[1]],[[2],[3]]],49:[[[0],[1,2]]],51:[[[0,1],[2]]],52:[[[0],[1,2]]]}
# For uneven days, split columns by entry weight while retaining day headings.
def balance(w,indices=None):
 units=[]
 for di,d in enumerate(w['days']):
  if indices is not None and di not in indices:continue
  for ei,e in enumerate(d['entries']):units.append((di,ei,e))
 def weight(e):
  if e['kind']=='talk':return 1.5+(len(e.get('speaker',''))+len(e.get('title','')))/40
  return .8+len(e.get('title',''))/80
 weights=[weight(e) for _,_,e in units];total=sum(weights);cum=0;best=None
 for i in range(1,len(units)):
  cum+=weights[i-1];penalty=abs(cum-total/2)+(0 if units[i-1][0]!=units[i][0] else 2)
  if best is None or penalty<best[0]:best=(penalty,i)
 i=best[1];return [units[:i],units[i:]]
ABS={};absmap={}
for w in A:
 seen={};ABS[w['number']]=[]
 for d in w['days']:
  for e in d['entries']:
   if e.get('abstract'):
    k=(e.get('speaker',''),e['abstract'].strip())
    if k not in seen:seen[k]='abs-'+e['id'];ABS[w['number']].append(e)
    absmap[e['id']]=seen[k]
def entry(e):
 t=e.get('time') or '';start=e.get('start');end=e.get('end')
 if start:t=start+('–'+end if end else '')
 t=t.replace('-','–') or '—'
 if e['kind']=='talk':
  title=tex(e.get('title')) or r'\textit{Title not recorded}'
  note=e.get('notes','')
  if 'parallel session' in note.lower():title+=r' {\color{LQPMuted}\scriptsize '+tex(note)+'}'
  return r'\Talk{'+esc(t)+'}{'+tex(e.get('speaker'))+'}{'+title+'}{'+absmap.get(e['id'],'')+'}{'+e['id']+'}\n'
 return r'\Other{'+esc(t)+'}{'+tex((e.get('speaker')+' — ' if e.get('speaker') else '')+(e.get('title') or ''))+'}\n'
def units_tex(w,units):
 out=[];last=None
 for di,ei,e in units:
  if di!=last:
   d=w['days'][di];venue=d.get('venue') or ''
   # Header states the workshop venue; retain only changing rooms/sites.
   if venue==w.get('venue') or w['number']==45:venue=''
   out.append(r'\Day{'+esc(daytitle(d,ei>0))+'}{'+tex(venue)+'}\n');last=di
  out.append(entry(e))
 return ''.join(out)
def allunits(w,indices=None):return [(di,ei,e) for di,d in enumerate(w['days']) if indices is None or di in indices for ei,e in enumerate(d['entries'])]
def sources(w):
 s=[r'\hyperlink{chronology}{Chronology}'];seen=set()
 for label,field in [('Programme source','programme_urls'),('Archived source','archive_urls'),('Website','website_urls')]:
  for url in (w.get(field) or [])[:1]:
   if url not in seen:s.append(link(url,label));seen.add(url)
 if ABS[w['number']]:s.append(r'\AbstractSectionLink{'+str(w['number'])+'}')
 return r'\enspace·\enspace '.join(s)
def main():
 for w in A:
  n=w['number'];out=['% Editable reconstructed programme. Content: archive-data.json\n']
  pages=LAYOUTS.get(n,[[list(range(len(w['days'])))]] )
  for pi,page in enumerate(pages):
   out.append('\\clearpage\n')
   if pi==0:out.append(r'\hypertarget{w'+str(n)+r'}{}\label{w'+str(n)+r'}\pdfbookmark[1]{LQP '+str(n)+' / '+esc(w['city'])+'}{bm-w'+str(n)+'}\n')
   dd=dates(*bounds(w))+ (f' · programme {pi+1}/{len(pages)}' if len(pages)>1 else '')
   out.append(r'\ProgrammeHeader{'+f'{n:02d}'+'}{'+esc(w['city'])+'}{'+esc(dd)+'}{'+tex(w['venue'])+'}{'+sources(w)+'}\n')
   if not w['days']:
    out.append(r'\vspace{9mm}\colorbox{LQPPale}{\parbox{\dimexpr\textwidth-2\fboxsep\relax}{\vspace{4mm}\textbf{Programme not recovered}\par\vspace{2mm}The event, dates and venue are documented. No complete timetable has been recovered; speakers and times have not been inferred.\vspace{4mm}}}'+'\n')
   elif len(page)==1:out.append(r'\OneColumn{'+units_tex(w,allunits(w,page[0]))+'}\n')
   elif len(pages)==1:
    left,right=balance(w);out.append(r'\TwoColumns{'+units_tex(w,left)+'}{'+units_tex(w,right)+'}\n')
   else:
    left,right=(allunits(w,page[0]),allunits(w,page[1])) if pi==0 else balance(w,sum(page,[]));out.append(r'\TwoColumns{'+units_tex(w,left)+'}{'+units_tex(w,right)+'}\n')
   notes=[]
   if n==1:notes.append('One printed time covers each opening pair of talks. Unprinted individual times are left blank.')
   if n==26:notes.append('Reconstructed from the indexed official university programme; original HTML was not recovered.')
   if n==45:notes.append('All times are British Summer Time (UTC+1).')
   if n==46:notes.append('The 23 June dinner is optional. The published timetable is marked draft.')
   if bounds(w)!=(w['start'],w['end']):notes.append('Advertised workshop dates: '+dates(w['start'],w['end'])+'. All documented entries are included.')
   if notes:out.append(r'\SourceNote{'+tex(' '.join(notes))+'}\n')
  (R/'workshops'/f'LQP-{n:02d}.tex').write_text(''.join(out))
  if ABS[n]:
   out=[r'\clearpage\def\CurrentWorkshop{LQP '+f'{n:02d}'+r' / '+esc(w['city'])+r'}\hypertarget{abstracts-'+str(n)+'}{}\pdfbookmark[1]{Abstracts / LQP '+str(n)+'}{bm-abs'+str(n)+'}\n',r'\Kicker{LQP '+f'{n:02d}'+r' / '+esc(w['city'])+r'}\Title{Abstracts}\fontsize{\LQPAbstractSize}{\LQPAbstractLeading}\selectfont\raggedright'+'\n']
   for e in ABS[n]:
    ps=re.split(r'\n\s*\n',e['abstract'].strip());body='\n\n'.join(tex(p) for p in ps)
    nav=r'\hyperlink{'+e['id']+r'}{Back to programme}'
    url=e.get('abstract_source_url') or e.get('source_url')
    if url:nav+=r'\enspace·\enspace '+link(url,'Source')
    out.append(r'\AbstractEntry{abs-'+e['id']+'}{'+tex(e.get('speaker'))+'}{'+tex(e.get('title'))+'}{'+body+'}{'+nav+'}\n')
   (R/'abstracts'/f'LQP-{n:02d}.tex').write_text(''.join(out))
 # Front matter: compact colour cover, navigation, venue statistics.
 out=[r'\input{cover}'+'\n',r'\clearpage\hypertarget{chronology}{}\pdfbookmark[0]{Chronology}{bm-chronology}'+'\n']
 out.append(r'\Kicker{THE SERIES}\Title{Workshop chronology}'+'\n')
 head=r'\color{LQPTeal}\textbf{LQP}&\color{LQPTeal}\textbf{Dates}&\color{LQPTeal}\textbf{Venue}&\color{LQPTeal}\textbf{Page}\\\hline'
 out.append(r'\begingroup\renewcommand{\arraystretch}{1.7}\setlength{\LTleft}{0pt}\setlength{\LTright}{0pt}\begin{longtable}{@{}p{14mm}p{65mm}p{\dimexpr\textwidth-89mm\relax}>{\raggedleft\arraybackslash}p{10mm}@{}}'+'\n'+head+r'\endfirsthead'+'\n')
 out.append(r'\multicolumn{4}{@{}l@{}}{{\headingfont\bfseries\color{LQPTeal}Workshop chronology / continued}}\\[2mm]'+head+r'\endhead'+'\n')
 out.append(r'\hline\multicolumn{4}{r}{{\small\color{LQPMuted}Continued on the next page}}\\\endfoot\endlastfoot'+'\n')
 for w in A:
  n=w['number'];out.append(r'\hyperlink{w'+str(n)+'}{'+f'{n:02d}'+'}&'+esc(chronology_dates(*bounds(w)))+r'&\hyperlink{w'+str(n)+'}{'+esc(w['city'])+'}'+(r' {\scriptsize (programme missing)}' if not w['days'] else '')+r'&\pageref*{w'+str(n)+'}'+chr(92)*2+chr(10))
 out.append('\\end{longtable}\\endgroup\n\\vfill\n'+r'\SourceNote{Programme dates include all documented scientific sessions and associated events. Workshop 45 is counted as Cardiff (virtual). A dash indicates a time not stated in the source.}'+'\n')
 out.append(r'\input{venue-map}'+'\n')
 out.append(r'\clearpage\pdfbookmark[0]{Venue statistics}{bm-stats}\Kicker{THE SERIES IN NUMBERS}\Title{Workshop statistics}\fontsize{11}{15}\selectfont'+'\n'+r'The first LQP workshop took place in Göttingen in 1997.\par\vspace{6mm}'+'\n')
 counts=collections.Counter(w['city'] for w in A)
 for city,count in counts.most_common():
  out.append(r'\noindent\makebox[42mm][l]{'+esc(city)+r'}\textcolor{LQPTeal}{\rule{'+f'{count/19*105:.2f}'+r'mm}{3.5mm}}\hspace{3mm}\textbf{'+str(count)+r'}\par\vspace{3mm}'+'\n')
 out.append(r'\vspace{5mm}\Title{Talks so far: 638}'+'\n')
 (R/'frontmatter.tex').write_text(''.join(out))
 for name,full in [('LQP-workshops-compact-history',False),('LQP-workshops-complete-history',True)]:
  s='\\documentclass[10pt,a4paper]{article}\n\\usepackage{lqp-style}\n'
  if full:s+=r'\newcommand{\AbstractSectionLink}[1]{\hyperlink{abstracts-#1}{Abstracts}}'+'\n'
  else:s+=r'\newcommand{\AbstractSectionLink}[1]{\href{LQP workshops - complete history.pdf\#abstracts-#1}{Abstracts in full edition}}'+'\n'
  # Programme-only edition links every individual abstract to the full companion.
  if not full:s+=r'\let\OriginalTalk\Talk\renewcommand{\Talk}[5]{\OriginalTalk{#1}{#2}{#3}{}{#5}}'+'\n'
  s+=r'\hypersetup{pdftitle={LQP workshops - '+('complete history' if full else 'compact history')+'}}'+'\n'+r'\newcommand{\LQPEdition}{'+('Complete history' if full else 'Compact history')+'}'+'\n'
  s+='\\begin{document}\n\\input{frontmatter}\n\\clearpage\\pdfbookmark[0]{Programmes}{bm-programmes}\n'
  s+=''.join('\\input{workshops/LQP-%02d}\n'%w['number'] for w in A)
  if full:s+='\\clearpage\\pdfbookmark[0]{Recovered abstracts}{bm-abstracts}\n'+''.join('\\input{abstracts/LQP-%02d}\n'%w['number'] for w in A if ABS[w['number']])
  s+='\\end{document}\n';(R/(name+'.tex')).write_text(s)
 print('Generated 53 editable workshop files and',sum(bool(v) for v in ABS.values()),'abstract files')

if __name__ == '__main__':
 main()
