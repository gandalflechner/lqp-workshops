"""Restyle the documentary wrapper; preserve source pages, links and attachments.
Run from the repository root. The legacy-named PDF is the immutable input.
"""
from pathlib import Path
from io import BytesIO
import fitz
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ROOT=Path(__file__).resolve().parents[1]
FONT=ROOT/'tex/assets/fonts'
for name,file in [('serif','Gelasio-Regular.ttf'),('heading','Gelasio-Bold.ttf'),('sans','IBMPlexSans_400Regular.ttf'),('bold','IBMPlexSans_700Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(FONT/file)))
INK='#26313D'; BLUE='#42647D'; GREEN='#397F78'; GOLD='#C88D58'; MUTED='#5E6B78'
def rgb(h): return tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
def colour(old):
    if old is None:return None
    h='#'+''.join(f'{round(x*255):02x}' for x in old)
    return rgb({'#142e40':INK,'#007c78':BLUE,'#5c6e77':MUTED,'#edf3f3':'#E8ECF0','#e4eded':'#D4D8DC'}.get(h,h))
def text(c,x,y,value,font,size,col):
    c.setFillColorRGB(*rgb(col));c.setFont(font,size);c.drawString(x,y,value)
def logo(c,x,y,size):
    c.saveState();c.translate(x,y);c.scale(size/180,size/180)
    for inset,col,width in [(8,BLUE,1.6),(22,GOLD,1.5)]:
        c.setStrokeColorRGB(*rgb(col));c.setLineWidth(width);p=c.beginPath();p.moveTo(90,inset);p.lineTo(180-inset,90);p.lineTo(90,180-inset);p.lineTo(inset,90);p.close();c.drawPath(p)
    c.setFillColorRGB(*rgb(INK));c.setFont('serif',43);c.drawCentredString(90,76,'LQP');c.restoreState()
def bands(c,y,width):
    x=44
    for fraction,col in [(.65,BLUE),(.22,GREEN),(.10,GOLD)]:
        c.setFillColorRGB(*rgb(col));c.rect(x,y,width*fraction,3.4,stroke=0,fill=1);x+=width*fraction+width*.015

def cover(c,w,h):
    text(c,44,h-52,'LOCAL QUANTUM PHYSICS','bold',9,BLUE)
    text(c,44,h-108,'LQP Workshops','heading',32,INK);logo(c,w-142,h-154,98)
    text(c,44,h-142,'Since 1997','sans',15,MUTED);bands(c,h-184,w-88)
    text(c,44,h-231,'Original documents','heading',25,INK)
    text(c,44,h-264,'and websites','heading',25,INK)
    text(c,44,h-301,'A documentary history of the first 53 workshops','sans',11,MUTED)
    paragraphs=[('The workshop archive','Preserved programmes, source dossiers and website snapshots from the LQP workshop series.'),('About this edition','The editorial pages follow the current archive design. Historical documents and website snapshots retain their original appearance.'),('Using the collection','Use the bookmarks and linked chronology to open a workshop dossier, programme or preserved website. Source links lead to the corresponding online records.')]
    y=h-367
    from reportlab.lib.utils import simpleSplit
    for title,body in paragraphs:
        text(c,44,y,title,'bold',12,GREEN);y-=24
        for line in simpleSplit(body,'serif',11,w-100):text(c,44,y,line,'serif',11,INK);y-=17
        y-=27
    text(c,44,82,'last updated: 13 December 2026','sans',9,MUTED)
    text(c,44,24,'LQP WORKSHOPS · SINCE 1997','bold',7,MUTED)

source=ROOT/'site/downloads/LQP-original-documents-and-snapshots.pdf'
out=ROOT/'site/downloads/LQP workshops - original documents and websites.pdf'
doc=fitz.open(source);toc=doc.get_toc();changed=[]
for i,page in enumerate(doc):
    if 'LQP WORKSHOPS · 1997–2026' not in page.get_text():continue
    changed.append(i);w,h=page.rect.width,page.rect.height;buf=BytesIO();c=canvas.Canvas(buf,pagesize=(w,h))
    if i==0:cover(c,w,h)
    else:
        for d in page.get_drawings():
            fill=colour(d['fill']);stroke=colour(d['color']);p=c.beginPath()
            for item in d['items']:
                if item[0]=='re':
                    r=item[1];p.rect(r.x0,h-r.y1,r.width,r.height)
                elif item[0]=='l':
                    a,b=item[1:];p.moveTo(a.x,h-a.y);p.lineTo(b.x,h-b.y)
                elif item[0]=='c':
                    a,b,e,f=item[1:];p.moveTo(a.x,h-a.y);p.curveTo(b.x,h-b.y,e.x,h-e.y,f.x,h-f.y)
                else:raise ValueError(('Unsupported drawing',i,item[0]))
            if fill:c.setFillColorRGB(*fill)
            if stroke:c.setStrokeColorRGB(*stroke)
            c.setLineWidth(d.get('width') or .5);c.drawPath(p,stroke=int(stroke is not None),fill=int(fill is not None))
        for b in page.get_text('dict')['blocks']:
            if b['type']!=0:continue
            for line in b['lines']:
                for s in line['spans']:
                    value=s['text'].replace('LQP WORKSHOPS · 1997–2026','LQP WORKSHOPS · SINCE 1997')
                    if value=='Where the workshops took place':value='Workshop venues'
                    if value=='Numbered workshops, counted by physical venue. Total: 53.':value='The first LQP workshop took place in Göttingen in 1997.'
                    font='heading' if 'Playfair' in s['font'] else 'bold' if 'Bold' in s['font'] else 'sans' if s['size']<10 else 'serif'
                    x,y=s['origin'];size=s['size'];limit=w-44-x
                    if font=='heading' and i>=7:limit=w-150-x
                    size=min(size,size*limit/max(1,pdfmetrics.stringWidth(value,font,size)))
                    col=colour(tuple(((s['color']>>shift)&255)/255 for shift in (16,8,0)))
                    c.setFillColorRGB(*col);c.setFont(font,size);c.drawString(x,h-y,value)
        if i>=7:logo(c,w-114,h-109,65);bands(c,h-132,w-88)
    c.showPage();c.save();replacement=fitz.open(stream=buf.getvalue(),filetype='pdf')
    # Replace appearance only, keeping page objects and all navigation intact.
    page.clean_contents();doc.update_stream(page.get_contents()[0],b'')
    page.show_pdf_page(page.rect,replacement,0)
toc[0][1]='LQP Workshops · Since 1997';doc.set_toc(toc)
meta=doc.metadata;meta.update(title='LQP workshops — original documents and websites',subject='Documentary archive of the LQP workshop series since 1997');doc.set_metadata(meta)
doc.subset_fonts();doc.save(out,garbage=4,deflate=True)
print(f'Restyled {len(changed)} editorial pages; preserved {len(doc)-len(changed)} source pages: {out}')
