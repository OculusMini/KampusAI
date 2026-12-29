from pathlib import Path
import json, math
import pypdfium2 as pdf
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
DESK=Path.home()/'OneDrive'/'Masa\u00fcst\u00fc'
manifest=json.loads((ROOT/'curriculum/textbooks/figures.json').read_text('utf8'))
out=ROOT/'assets/lesson-figures'; out.mkdir(exist_ok=True)
records={}
reviewed=json.loads((ROOT/'curriculum/textbooks/reviewed-figures.json').read_text('utf8'))
def bounds(o):
 try:return tuple(o.get_bounds())
 except:return None
def near(a,b):
 return a[0]<=b[2]+10 and b[0]<=a[2]+10 and a[1]<=b[3]+10 and b[1]<=a[3]+10
def union(a,b):return (min(a[0],b[0]),min(a[1],b[1]),max(a[2],b[2]),max(a[3],b[3]))
for book in manifest:
 grade=book['source'].split('-')[0]
 folder=DESK/(grade+'.s\u0131n\u0131f ders kitaplar\u0131')
 f=folder/book['file']
 doc=pdf.PdfDocument(f)
 for number in book['pages']:
  if number not in reviewed.get(book['source'],[]):continue
  p=doc[number-1];W,H=p.get_size()
  candidates=[]
  for o in p.get_objects(max_depth=1):
   if o.type not in [2,3,5]:continue
   b=bounds(o)
   if not b:continue
   x,y,r,t=b;w=r-x;h=t-y
   if x<18 or r>W-12 or y<50 or t>H-40:continue
   if w<34 or h<30 or w*h<2400 or w>W*.9 or h>H*.48:continue
   # Long thin rules and decoration are not figures.
   if w/h>5 or h/w>5:continue
   candidates.append(b)
  clusters=[]
  for b in sorted(candidates,key=lambda b:-(b[2]-b[0])*(b[3]-b[1])):
   hits=[i for i,c in enumerate(clusters) if near(c,b)]
   if hits:
    b=union(b,clusters[hits[0]])
    for i in reversed(hits):b=union(b,clusters.pop(i))
   clusters.append(b)
  good=[]
  tp=p.get_textpage()
  for b in clusters:
   x,y,r,t=b;w=r-x;h=t-y
   if w>W*.91 or h>H*.48 or w*h>W*H*.36:continue
   text=tp.get_text_bounded(x,y,r,t)
   # A paragraph / scanned text block must not masquerade as an illustration.
   if len(text)>700 or len(text)/(w*h)>0.014:continue
   good.append((w*h,b))
  if not good:
   records[book['source']+'/'+str(number)]={'status':'no-isolated-figure'}
   p.close();continue
  _,b=max(good)
  x,y,r,t=b;pad=12
  crop=(max(18,x-pad),max(50,y-pad),min(W-12,r+pad),min(H-40,t+pad))
  x,y,r,t=crop
  scale=min(3,1000/(r-x))
  im=p.render(scale=scale,crop=(x,y,W-r,H-t)).to_pil().convert('RGB')
  rel=Path('assets/lesson-figures')/book['source']/('p-'+str(number)+'.webp')
  (ROOT/rel).parent.mkdir(exist_ok=True)
  im.save(ROOT/rel,'WEBP',quality=88,method=6)
  records[book['source']+'/'+str(number)]={'status':'extracted','reviewed':True,'src':rel.as_posix(),'width':im.width,'height':im.height,'page':number,'crop':[round(v,2) for v in crop],'pageSize':[W,H]}
  p.close()
 doc.close()
print('extracted',sum(r['status']=='extracted' for r in records.values()),'of',len(records))
(ROOT/'curriculum/textbooks/isolated-figures.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
qa=ROOT/'dist/qa/figures';qa.mkdir(parents=True,exist_ok=True)
rows=[(key,r) for key,r in records.items() if r['status']=='extracted']
for offset in range(0,len(rows),48):
 sheet=Image.new('RGB',(1440,8*166),'#e5eced');draw=ImageDraw.Draw(sheet)
 for i,(key,r) in enumerate(rows[offset:offset+48]):
  im=Image.open(ROOT/r['src']);im.thumbnail((226,138))
  x=(i%6)*240;y=(i//6)*166
  sheet.paste(im,(x+(236-im.width)//2,y));draw.text((x+8,y+142),key,fill='#111111')
 sheet.save(qa/('sheet-'+str(offset//48+1)+'.jpg'))
