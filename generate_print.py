"""Generate vector A4 marker sheets from the exact published SVGs.
No marker regeneration, resizing of pattern cells independently, or lesson text edits."""
import json
from pathlib import Path
import xml.etree.ElementTree as ET
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ROOT = Path(__file__).resolve().parent
cards = json.loads((ROOT/'ar-cards.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
OUT = ROOT/'print'
OUT.mkdir(exist_ok=True)
font = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
pdfmetrics.registerFont(TTFont('MarkerText', font))
NS = '{http://www.w3.org/2000/svg}'
def draw_card(c, item, x, top):
    svg = ET.parse(ROOT/'cards'/(item['id']+'.svg')).getroot()
    assert svg.get('viewBox') == '0 0 384 440'
    k = 86*mm/384
    c.saveState()
    c.translate(x, top)
    c.scale(k,k)
    for r in svg.findall(NS+'rect'):
        fill = r.get('fill')
        assert fill in ('black','white'), fill
        c.setFillColorRGB(*( (0,0,0) if fill=='black' else (1,1,1) ))
        xx, yy = float(r.get('x','0')), float(r.get('y','0'))
        w,h = float(r.get('width')), float(r.get('height'))
        c.rect(xx, -yy-h, w,h, stroke=0,fill=1)
    c.setFillColorRGB(0,0,0)
    for t in svg.findall(NS+'text'):
        size = float(t.get('font-size','16'))
        c.setFont('MarkerText',size)
        c.drawCentredString(float(t.get('x')), -float(t.get('y')),t.text or '')
    c.restoreState()
    c.setStrokeColorRGB(.70,.70,.70)
    c.setDash(2,2)
    c.rect(x-1*mm,top-100*mm,88*mm,101*mm,stroke=1,fill=0)
    c.setDash()
def make(name, items):
    assert items
    path = OUT/(name+'.pdf')
    c = canvas.Canvas(str(path),pagesize=A4,pageCompression=1)
    c.setTitle('Мир звуков — карточки')
    for i in range(0,len(items),4):
        c.setFont('MarkerText',11)
        c.drawCentredString(A4[0]/2,A4[1]-15*mm,'Мир звуков · карточки · лист '+str(i//4+1)+' из '+str((len(items)+3)//4))
        for j,item in enumerate(items[i:i+4]):
            draw_card(c,item,(15+94*(j%2))*mm,A4[1]-(25+110*(j//2))*mm)
        c.showPage()
    c.save()
    assert path.stat().st_size>1000
make('all',cards)
for n in sorted({c['lesson'] for c in cards}):
    make('lesson-'+str(n),[c for c in cards if c['lesson']==n])
for c in cards:
    make('card-'+c['id'],[c])
print('Created',len(list(OUT.glob('*.pdf'))),'PDF files')
