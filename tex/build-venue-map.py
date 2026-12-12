"""Rebuild the bundled vector map. Requires matplotlib; not needed to compile TeX."""
from pathlib import Path
import json,math
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.path import Path as PlotPath
from matplotlib.patches import PathPatch
from matplotlib import font_manager
R=Path(__file__).resolve().parent
geo=json.loads((R/'assets/venue-geography.json').read_text())
archive=json.loads((R/'archive-data.json').read_text())
coords={'Göttingen':(9.935,51.534),'Potsdam':(13.064,52.400),'Berlin':(13.405,52.520),'Leipzig':(12.374,51.340),'Hamburg':(9.994,53.551),'Münster':(7.627,51.962),'Paderborn':(8.754,51.718),'Wuppertal':(7.151,51.256),'Erlangen':(11.005,49.590),'Goslar':(10.428,51.906),'Garching':(11.651,48.249),'Florence':(11.255,43.770),'Cardiff (virtual)':(-3.179,51.481),'Poznań':(16.925,52.407),'Hannover':(9.732,52.375)}
counts={city:sum(w['city']==city for w in archive) for city in coords}
def project(lon,lat):return lon,math.degrees(math.log(math.tan(math.pi/4+math.radians(lat)/2)))
font_manager.fontManager.addfont(R/'assets/fonts/IBMPlexSans_400Regular.ttf')
plt.rcParams.update({'font.family':'IBM Plex Sans','pdf.fonttype':42,'font.size':7})
fig,axes=plt.subplots(1,2,figsize=(7,5.25),gridspec_kw={'width_ratios':[1,1.25]})
fig.subplots_adjust(left=.01,right=.99,top=.93,bottom=.02,wspace=.04)
for ax,region,title in zip(axes,[(-7,21,42,56.5),(5.5,16.3,47,55)],['Europe','Germany']):
 ax.set_facecolor('#edf3f6')
 for feature in geo['features']:
  vertices=[];codes=[]
  for polygon in feature['geometry']['coordinates']:
   for ring in polygon:
    vertices.extend(project(*point) for point in ring)
    codes.extend([PlotPath.MOVETO]+[PlotPath.LINETO]*(len(ring)-2)+[PlotPath.CLOSEPOLY])
  ax.add_patch(PathPatch(PlotPath(vertices,codes),facecolor='#e2eeea' if feature['properties']['name']=='Germany' else '#fafcfb',edgecolor='#b6c8ce',linewidth=.35))
 ax.set_xlim(region[:2]);ax.set_ylim(project(0,region[2])[1],project(0,region[3])[1]);ax.set_aspect('equal');ax.set_xticks([]);ax.set_yticks([])
 for spine in ax.spines.values():spine.set_color('#c8d9dd');spine.set_linewidth(.5)
 ax.set_title(title,loc='left',fontsize=11,color='#007c78',pad=8)
 for city,(lon,lat) in coords.items():
  if not(region[0]<lon<region[1] and region[2]<lat<region[3]):continue
  x,y=project(lon,lat);virtual=city=='Cardiff (virtual)'
  ax.scatter([x],[y],s=12+counts[city]*5,facecolor='white' if virtual else '#007c78',edgecolor='#456d91' if virtual else 'white',linewidth=.8,zorder=3)
  if title=='Europe':
   if city not in ['Cardiff (virtual)','Florence','Poznań']:continue
   offset={'Cardiff (virtual)':(3,-13),'Florence':(4,-3),'Poznań':(-4,8)}[city]
  else:
   offset={'Göttingen':(-3,-22),'Potsdam':(-27,-9),'Berlin':(6,7),'Leipzig':(9,-9),'Hamburg':(6,7),'Münster':(-8,8),'Paderborn':(-9,-12),'Wuppertal':(-4,-12),'Erlangen':(7,5),'Goslar':(14,3),'Garching':(7,1),'Hannover':(-4,12)}[city]
  ax.annotate(city.replace(' (virtual)','*'),(x,y),xytext=offset,textcoords='offset points',ha='right' if offset[0]<0 else 'left',va='center',fontsize=7,color='#142e40',bbox={'boxstyle':'square,pad=.12','fc':'#fafcfb','ec':'none','alpha':.88},arrowprops={'arrowstyle':'-','color':'#6d9093','lw':.5},zorder=4)
fig.savefig(R/'assets/workshop-venues.pdf',metadata={'Title':'LQP workshop locations','Author':'LQP workshop archive','Subject':'Natural Earth public-domain country outlines; approximate host-city coordinates'})
print('Built assets/workshop-venues.pdf')
# The table gives precise counts and links to every workshop at each host city.
lines=[r'\clearpage\pdfbookmark[0]{Workshop locations}{bm-map}\Kicker{THE SERIES IN NUMBERS}\Title{Workshop locations}',
 r'{\fontsize{10.5}{14}\selectfont The first LQP workshop took place in Göttingen in 1997.\par}',
 r'\vspace{3mm}\includegraphics[width=\textwidth]{assets/workshop-venues.pdf}\par',
 r'\SourceNote{City-level locations; larger circles indicate more workshops. Cardiff* hosted a virtual meeting. Country outlines: Natural Earth (public domain).}',
 r'\vspace{3mm}\begingroup\fontsize{8}{10}\selectfont\renewcommand{\arraystretch}{1.2}\begin{tabularx}{\textwidth}{@{}p{31mm}p{11mm}X@{}}',
 r'\textcolor{LQPTeal}{\textbf{Host city}}&\textcolor{LQPTeal}{\textbf{Count}}&\textcolor{LQPTeal}{\textbf{Workshop programmes}}\\\hline']
for city in sorted(coords,key=lambda c:(-counts[c],c)):
 ws=[w for w in archive if w['city']==city]
 refs=', '.join(r'\hyperlink{w'+str(w['number'])+'}{'+str(w['number'])+'}' for w in ws)
 lines.append(city+'&'+str(counts[city])+'&'+refs+r'\\')
lines.append(r'\end{tabularx}\endgroup')
(R/'venue-map.tex').write_text('\n'.join(lines)+'\n')
