"""Illustrated A4 companion book. Markers are copied from the original SVGs,
never regenerated or decorated. The original lesson text remains in index.html."""
import io, json, math, os, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import xml.etree.ElementTree as ET
from functools import lru_cache
from PIL import Image, ImageDraw, ImageFont
try:
    import cairosvg
except ImportError:
    cairosvg=None
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

ROOT=Path(__file__).resolve().parent
OUT=ROOT/'book'
OUT.mkdir(exist_ok=True)
cards=json.loads((ROOT/'ar-cards.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
html=(ROOT/'index.html').read_text(encoding='utf-8')
lessons=json.loads(html.split('const DATA=',1)[1].split(', METHOD=',1)[0])
assert len(lessons)==20 and len(cards)==98
BASE='https://gerasimovtltsu.github.io/mir-zvukov-ar/'
NS='{http://www.w3.org/2000/svg}'
W,H=A4
FONT='/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('Book',FONT+'DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('BookBold',FONT+'DejaVuSans-Bold.ttf'))
EMOJI=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
INK='#24324D'; PAPER='#FFFDF8'; WHITE='#FFFFFF'
PALETTES=[('#276C9B','#E5F4FF','#F8BC55'),('#476F50','#E8F4E6','#F4A65F'),('#6555A6','#F0EAFF','#F5BD53'),('#A44F65','#FCECF0','#F5BA71'),('#137F7F','#E4F6F2','#F3B44E')]
FOCUS=['Слушаем слоги','Слоги в словах','Слушаем звуки речи','Гласные и согласные','Собираем звуки в слово','Слышим ударение','Твёрдые и мягкие звуки','Слушаем звуки в словах','Знакомимся со звуком [й’]','Пары согласных','Звуки, буквы и слоги','Звуковой анализ слов','Первый и последний звук','Звуки и слоги','Сравниваем звуки','Звуковые пары','Звуковые схемы','Звуки в словах','Проверяем звуковые схемы','Путешествие по миру звуков']
STORIES=["На стадионе собрались друзья. Совёнок приглашает их на звуковую разминку!","Поезд готов отправиться. Пассажиры ждут, когда мы услышим слоги.","Вместе с Незнайкой отправимся на поиски звуков, которые прячутся в словах.","Занавес открывается! Сегодня в нашем кинотеатре — живые герои.","Совёнок приготовил загадки. Послушаем звуки и узнаем, кто спрятался.","У каждого слова есть особенный голос. Прислушайся к ударению!","Два кота, Тим и Том, приглашают послушать твёрдые и мягкие звуки.","В деревне нас ждёт знакомство с животными и их названиями.","Под ёлкой ждут подарки. Откроем их вместе с воспитателем!","Воздушный шар отправляется в путь. Прислушайся к звукам.","Лиса и мышка ждут разгадки. Какие звуки и слоги мы услышим?","Добро пожаловать в зоопарк! Здесь каждый зверь хранит звуковой секрет.","Кубокот принёс волшебный мешочек. Узнаем, что в нём спряталось!","Звенит звонок в лесной школе. Зверята готовы слушать звуки.","Звуки поспорили между собой. Поможем им разобраться!","Волшебный цветок зовёт в страну звуков. Откроем его секреты!","Живая стрелочка укажет дорогу. Вместе проверим звуковые схемы.","Звуки заблудились. Поможем им найти своё место в словах.","Сегодня мы — команда знатоков. Совёнок ждёт внимательных ответов.","Впереди новые страны, горы и море. Отправляемся в путешествие!"]
THEMES=['⚽','🚂','🗺️','🎬','🔍','🔔','🐈','🏡','🎄','🎈','🧩','🦒','🎒','🌳','💬','🌼','🧭','🔎','💡','⛵']
ICONS={'Медведь':'🐻','Слон':'🐘','Тигр':'🐅','Машина':'🚗','Лев':'🦁','Зебра':'🦓','Кенгуру':'🦘','Лебедь':'🦢','Олень':'🦌','Верблюд':'🐫','Лиса':'🦊','Черепаха':'🐢','Обезьяна':'🐒','Белка':'🐿️','Лошадь':'🐎','Жираф':'🦒','Муравей':'🐜','Бык':'🐂','Лось':'🫎','Жук':'🪲','Корова':'🐄','Рыба':'🐟','Лягушка':'🐸','Пингвин':'🐧','Енот':'🦝','Коза':'🐐','Подарок':'🎁','Яблоко':'🍎','Морковь':'🥕','Воздушный шар':'🎈','Мышь':'🐁','Овца':'🐑','Сова':'🦉','Утка':'🦆','Паук':'🕷️','Краб':'🦀','Волк':'🐺','Орёл':'🦅','Пони':'🐎','Кот':'🐈','Цветок':'🌼','Конь':'🐎','Пёс':'🐕','Павлин':'🦚','Сердце':'❤️','Дворец':'🏰','Горы':'🏔️','Пустыня':'🏜️','Лодка':'⛵'}
CUSTOM={'Тим','Том','Кубокот','Оса','Страус','Аист','Ягуар','Мешок'}
assert set(x['name'] for x in cards)==set(ICONS)|CUSTOM
def color(c): return HexColor(c)
def rect(c,x,y,w,h,fill,r=0,stroke=None):
    c.setFillColor(color(fill))
    if stroke: c.setStrokeColor(color(stroke)); c.setLineWidth(.8)
    if r: c.roundRect(x*mm,H-(y+h)*mm,w*mm,h*mm,r*mm,fill=1,stroke=int(bool(stroke)))
    else: c.rect(x*mm,H-(y+h)*mm,w*mm,h*mm,fill=1,stroke=int(bool(stroke)))
def ell(c,x,y,w,h,fill):
    c.setFillColor(color(fill));c.ellipse(x*mm,H-(y+h)*mm,(x+w)*mm,H-y*mm,fill=1,stroke=0)
def line(c,x,y,x2,y2,stroke,width=1.5):
    c.setStrokeColor(color(stroke));c.setLineWidth(width);c.setLineCap(1)
    c.line(x*mm,H-y*mm,x2*mm,H-y2*mm)
def poly(c,points,fill):
    p=c.beginPath();p.moveTo(points[0][0]*mm,H-points[0][1]*mm)
    for x,y in points[1:]:p.lineTo(x*mm,H-y*mm)
    p.close();c.setFillColor(color(fill));c.drawPath(p,fill=1,stroke=0)
def txt(c,x,y,s,size=12,fill=INK,bold=False,align='left',maxw=None):
    font='BookBold' if bold else 'Book'
    if maxw:
        while pdfmetrics.stringWidth(s,font,size)>maxw*mm and size>8:size-=.5
    c.setFillColor(color(fill));c.setFont(font,size)
    {'left':c.drawString,'center':c.drawCentredString,'right':c.drawRightString}[align](x*mm,H-y*mm,s)
def lines(c,x,y,text,width=100,size=13,leading=6.5,fill=INK,bold=False):
    font='BookBold' if bold else 'Book';row='';arr=[]
    for word in text.split():
        trial=(row+' '+word).strip()
        if row and pdfmetrics.stringWidth(trial,font,size)>width*mm:arr.append(row);row=word
        else:row=trial
    if row:arr.append(row)
    for i,r in enumerate(arr):txt(c,x,y+i*leading,r,size,fill,bold)
    return y+len(arr)*leading
def star(c,x,y,r,fill):
    pts=[(x+math.sin(i*math.pi/5)*r*(1 if i%2==0 else .44),y-math.cos(i*math.pi/5)*r*(1 if i%2==0 else .44)) for i in range(10)]
    poly(c,pts,fill)
# Pinned Noto SVG artwork yields sharper printed figures than the bitmap font.
# Network is only used during authoring/build; rendered PDF embeds all artwork.
SVG_REV='8998f5dd683424a73e2314a8c1f1e359c19e8742'
SVG_DIR=ROOT/'book-art'
def svg_name(s):return 'emoji_u'+'_'.join(format(ord(ch),'x') for ch in s if ord(ch)!=0xfe0f)+'.svg'
def prepare_art():
    if not cairosvg:return
    SVG_DIR.mkdir(exist_ok=True)
    symbols=set(ICONS.values())|set(THEMES)|{'🦉','🐘','🦊','📖','📷','💬','✨'}
    def get(s):
        name=svg_name(s);dest=SVG_DIR/name
        if dest.exists():return
        url='https://raw.githubusercontent.com/googlefonts/noto-emoji/'+SVG_REV+'/svg/'+name
        try:
            with urllib.request.urlopen(url,timeout=12) as res:data=res.read(1000000)
            if b'<svg' in data:dest.write_bytes(data)
        except Exception as e:print('Bitmap illustration fallback:',name,str(e))
    with ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(get,sorted(symbols)))
@lru_cache(maxsize=100)
def emoji_image(s):
    svg=SVG_DIR/svg_name(s)
    img=None
    if cairosvg and svg.exists():
        try:img=Image.open(io.BytesIO(cairosvg.svg2png(url=str(svg),output_width=480,output_height=480))).convert('RGBA')
        except Exception as e:print('SVG rendering fallback:',s,str(e))
    if img is None:
        img=Image.new('RGBA',(170,155),(0,0,0,0))
        ImageDraw.Draw(img).text((7,4),s,font=EMOJI,embedded_color=True)
    box=img.getbbox()
    if not box:raise ValueError('Missing picture '+s)
    img=img.crop(box)
    return ImageReader(img),img.width,img.height
def emoji(c,s,x,y,w,h):
    img,iw,ih=emoji_image(s);k=min(w/iw,h/ih);ww,hh=iw*k,ih*k
    c.drawImage(img,(x+(w-ww)/2)*mm,H-(y+(h+hh)/2)*mm,ww*mm,hh*mm,mask='auto')
def draw_custom(c,name,x,y,w,h):
    # Draw in absolute coordinates through small proportional wrappers.
    X=lambda a:x+w*a/100;Y=lambda a:y+h*a/100
    def E(a,b,d,e,k):ell(c,X(a),Y(b),w*d/100,h*e/100,k)
    def R(a,b,d,e,k,r=0):rect(c,X(a),Y(b),w*d/100,h*e/100,k,w*r/100)
    def P(p,k):poly(c,[(X(a),Y(b)) for a,b in p],k)
    def L(a,b,d,e,k,width=2):line(c,X(a),Y(b),X(d),Y(e),k,width)
    dark='#2B3142'; pink='#EFA7B7'
    if name in ('Тим','Том','Кубокот','Ягуар'):
        fur={'Тим':'#9CA9BE','Том':'#E9A15D','Кубокот':'#E6A24E','Ягуар':'#D8A943'}[name]
        E(13,67,76,15,'#DEDCE4')
        if name=='Кубокот':
            R(28,37,48,44,fur,3);R(21,15,53,42,fur,3)
        else:
            E(29,40,47,38,fur);E(20,15,55,47,fur)
        for a in [22,59]:
            P([(a,30),(a+2,5),(a+18,24)],fur)
            P([(a+4,25),(a+5,12),(a+13,24)],pink)
        for a in [28,54]:
            E(a,32,12,15,'#FFFDF9');E(a+4,35,6,9,dark);E(a+5,36,2,2,WHITE)
        E(34,45,28,12,'#FFF0D7');P([(45,46),(51,46),(48,51)],dark)
        for a in [28,57]:E(a,69,18,11,fur)
        for sign in [-1,1]:
            for i in range(3):L(48+sign*12,49+i*3,48+sign*26,44+i*7,dark,1)
        L(73,61,83,55,fur,6);L(83,55,86,42,fur,6)
        if name in ('Тим','Том'):
            R(30,57,38,5,'#53A66E' if name=='Тим' else '#396ECB',2);E(46,60,8,8,'#F5C54D')
        if name=='Ягуар':
            for a,b in [(34,22),(55,23),(24,40),(68,41),(33,65),(53,65),(64,56)]:
                E(a,b,7,5,'#68452B');E(a+2,b+1,3,2,fur)
    elif name=='Оса':
        for s in [-1,1]:
            for j in range(3):L(50+s*10,53+j*6,50+s*(23+j*3),68+j*5,dark,1.8)
        E(14,24,41,27,'#C6E6F4');E(46,24,41,27,'#C6E6F4')
        E(39,42,22,22,dark);E(30,54,40,33,'#F4C745')
        for b in [58,72]:R(35,b,30,6,dark,2)
        P([(42,83),(58,83),(50,94)],dark);E(34,23,32,26,'#F4C745')
        for s in [-1,1]:L(50+s*7,26,50+s*18,14,dark,2);E(50+s*8-3,32,6,8,dark)
    elif name in ('Аист','Страус'):
        stork=name=='Аист';base=WHITE if stork else '#594D43';leg='#E65B43' if stork else '#C99B76'
        L(43,65,41,92,leg,3);L(58,65,62,92,leg,3);L(41,92,48,92,leg,2);L(62,92,69,92,leg,2)
        E(24,44,54,26,base);E(26,47,34,19,'#303844' if stork else '#EEE6D9')
        L(62,53,68,25,WHITE if stork else leg,7);E(59,15,21,19,WHITE if stork else '#DDC0A2')
        P([(78,22),(99 if stork else 90,28),(78,32)],leg);E(70,20,5,5,dark)
    elif name=='Мешок':
        E(20,69,60,13,'#DDD6CE');E(19,31,62,51,'#BD956B');P([(34,34),(25,12),(75,12),(66,34)],'#CBA57A');R(32,29,36,7,'#EFD0A0',3);L(64,33,78,43,'#EFD0A0',3);star(c,X(50),Y(58),w*.12,'#FFF0C9')
def art(c,name,x,y,w,h):
    if name in CUSTOM:draw_custom(c,name,x,y,w,h)
    else:emoji(c,ICONS[name],x,y,w,h)
def qr(c,url,x,y,side=19):
    q=QrCodeWidget(url);q.barBorder=4
    a,b,d,e=q.getBounds();k=side*mm/(d-a)
    drawing=Drawing(side*mm,side*mm,transform=[k,0,0,k,-a*k,-b*k]);drawing.add(q)
    rect(c,x,y,side,side,WHITE)
    renderPDF.draw(drawing,c,x*mm,H-(y+side)*mm)
    c.linkURL(url,(x*mm,H-(y+side)*mm,(x+side)*mm,H-y*mm),relative=0)
def marker(c,item,x,y,side=77):
    svg=ET.parse(ROOT/'cards'/(item['id']+'.svg')).getroot()
    assert svg.get('viewBox')=='0 0 384 440'
    rect(c,x,y,side,side,WHITE)
    for r in svg.findall(NS+'rect'):
        a,b=float(r.get('x','0')),float(r.get('y','0'));w,h=float(r.get('width')),float(r.get('height'))
        if a==0 and b==0 and w==384 and h==440:continue
        assert 0<=a<=384 and 0<=b<=384 and a+w<=384 and b+h<=384
        assert r.get('fill') in ('black','white')
        rect(c,x+a*side/384,y+b*side/384,w*side/384,h*side/384,'#000000' if r.get('fill')=='black' else WHITE)
def footer(c,page,label='МИР ЗВУКОВ'):
    txt(c,13,286,label,9,'#66738A',True)
    txt(c,197,286,str(page),11,'#66738A',True,'right')
def cover(c):
    rect(c,0,0,210,297,PAPER)
    rect(c,11,11,188,216,'#EAE5FB',10)
    ell(c,21,117,166,100,'#D6EEE6')
    ell(c,31,126,150,86,'#FFF1C9')
    for x,y,r in [(27,27,5),(178,38,4),(22,100,4),(184,118,5),(164,205,4),(43,205,3)]:star(c,x,y,r,'#E9AB45')
    txt(c,105,30,'МОЯ ЖИВАЯ КНИГА',13,'#6555A6',True,'center')
    txt(c,105,53,'МИР',44,INK,True,'center')
    txt(c,105,77,'ЗВУКОВ',44,INK,True,'center')
    txt(c,105,94,'20 занятий • 98 живых карточек',14,'#5D527D',True,'center')
    txt(c,105,105,'Путешествие для детей 6–7 лет',12,INK,False,'center')
    emoji(c,'🦉',68,112,74,78)
    emoji(c,'🐘',20,152,52,48);emoji(c,'🦊',137,150,48,48)
    art(c,'Тим',63,181,42,36);art(c,'Том',104,181,42,36)
    rect(c,15,235,180,44,WHITE,6,'#E3DDF1')
    qr(c,BASE,20,242,28)
    txt(c,55,248,'Откройте приложение',17,'#6555A6',True)
    lines(c,55,258,'Наведите обычную камеру телефона на QR-код. Затем выберите занятие.',130,12,6)
    footer(c,1,'КНИГА-ПУТЕШЕСТВИЕ')
    c.showPage()
def guide(c):
    rect(c,0,0,210,297,PAPER)
    txt(c,13,22,'Как оживить книгу?',27,INK,True)
    lines(c,13,34,'Совёнок приглашает в путешествие. Попроси взрослого помочь тебе открыть приложение.',183,13,6)
    entries=[('📖','1. Открой занятие','Взрослый открывает приложение по QR-коду и выбирает нужное занятие.'),('📷','2. Покажи карточку','В приложении выберите нужный объект, включите камеру и разрешите доступ к ней.'),('💬','3. Ответь на вопрос','Послушай задание воспитателя и произнеси ответ вслух.'),('✨','4. Оживи героя','Воспитатель нажимает «⋯», смотрит подсказку и подтверждает правильный ответ нужным символом.')]
    for i,(icon,title,desc) in enumerate(entries):
        y=49+i*38;rect(c,13,y,184,34,PALETTES[i%5][1],5)
        emoji(c,icon,18,y+4,25,26);txt(c,49,y+10,title,16,INK,True)
        lines(c,49,y+19,desc,140,11,5.1)
    rect(c,13,205,184,66,WHITE,5,'#DFD8EC')
    marker(c,cards[1],19,214,44)
    txt(c,70,218,'Важно для взрослого',15,INK,True)
    lines(c,70,228,'Большой чёрно-белый квадрат — метка для камеры приложения. Маленький QR-код открывает сайт. Не рисуйте поверх меток. Печатайте на А4 в масштабе 100%.',120,11,5.5)
    footer(c,2);c.showPage()
def contents(c,starts):
    rect(c,0,0,210,297,PAPER)
    txt(c,13,22,'Наш маршрут',28,INK,True)
    txt(c,13,33,'Выбирай главу вместе с воспитателем.',13)
    for i,l in enumerate(lessons):
        x=13+(i//10)*94;y=44+(i%10)*22
        accent,pale,warm=PALETTES[i%5]
        rect(c,x,y,89,19,pale,4);ell(c,x+3,y+3,12,12,accent)
        txt(c,x+9,y+11.5,str(l['id']),12,WHITE,True,'center')
        title=l['title'].strip('«»')
        lines(c,x+18,y+7,title,62,11,4.7,INK,True)
        txt(c,x+84,y+16,str(starts[l['id']]),10,accent,True,'right')
        c.linkRect('', 'lesson-'+str(l['id']),(x*mm,H-(y+19)*mm,(x+89)*mm,H-y*mm),relative=0,thickness=0)
    txt(c,13,272,'Иллюстрации: Noto Emoji, Google (Apache 2.0); оригинальные рисунки.',8.8,'#66738A')
    txt(c,13,277,'github.com/googlefonts/noto-emoji',8,'#66738A')
    footer(c,3);c.showPage()
def card_panel(c,item,x,y,w,h,accent,pale,warm):
    rect(c,x,y,w,h,pale,7)
    rect(c,x+4,y+4,87,h-8,WHITE,5)
    ell(c,x+11,y+10,73,55,pale)
    art(c,item['name'],x+14,y+10,67,54)
    star(c,x+12,y+16,3,warm);star(c,x+81,y+54,3,warm)
    txt(c,x+47.5,y+77,item['name'].upper(),22,INK,True,'center',80)
    txt(c,x+47.5,y+87,'Знакомимся со словом',10,accent,False,'center')
    marker(c,item,x+w-81,y+4,77)
    txt(c,x+w-42.5,y+87,'Наведи камеру сюда',10,accent,True,'center')
    txt(c,x+w-42.5,y+94,'Карточка '+item['id'],8,'#66738A',False,'center')
def chapter(c,l,items,page,bind=False):
    n=l['id'];accent,pale,warm=PALETTES[(n-1)%5];total=(len(items)+1)//2
    for i in range(0,len(items),2):
        rect(c,0,0,210,297,PAPER)
        rect(c,12,11,186,45,pale,6)
        txt(c,17,20,'ЗАНЯТИЕ '+str(n).zfill(2)+'  •  '+str(i//2+1)+'/'+str(total),11,accent,True)
        title=l['title'].strip('«»')
        txt(c,17,33,title,23,INK,True,maxw=145)
        txt(c,17,42,FOCUS[n-1],12,accent,True,maxw=140)
        if i==0:lines(c,17,48,STORIES[n-1],146,9.3,4.2,INK)
        else:txt(c,17,50,'Продолжаем путешествие. Кто встретится дальше?',10,INK,maxw=145)
        qr(c,BASE+'?lesson='+str(n),171,14,24)
        txt(c,183,43,'QR для взрослого',6.5,accent,False,'center')
        if i==0 and bind:c.bookmarkPage('lesson-'+str(n));c.addOutlineEntry('Занятие '+str(n)+' '+title,'lesson-'+str(n),0)
        pair=items[i:i+2]
        for j,item in enumerate(pair):card_panel(c,item,12,61+j*101,186,97,accent,pale,warm)
        if len(pair)==1:
            rect(c,12,162,186,97,'#FFF4D9',7)
            emoji(c,'🦉',20,174,66,65)
            txt(c,92,186,'Совёнок ждёт!',23,INK,True)
            lines(c,92,199,'Послушай задание воспитателя. Ответь вслух, а потом рассмотри ожившего героя.',94,14,7)
            txt(c,92,239,'Следующую главу откроем вместе.',11,accent,True,maxw=94)
        txt(c,13,272,'Послушай • Ответь • Оживи',14,accent,True)
        footer(c,page,'МИР ЗВУКОВ  /  ЗАНЯТИЕ '+str(n));c.showPage();page+=1
    return page
def new_pdf(path,title):
    c=canvas.Canvas(str(path),pagesize=A4,pageCompression=1)
    c.setTitle(title);c.setAuthor('Мир звуков');return c
def build():
    prepare_art()
    starts={};page=4
    for l in lessons:
        starts[l['id']]=page
        page+=(sum(x['lesson']==l['id'] for x in cards)+1)//2
    c=new_pdf(OUT/'all.pdf','Мир звуков — живая книга')
    cover(c);guide(c);contents(c,starts);page=4
    for l in lessons:
        items=[x for x in cards if x['lesson']==l['id']]
        page=chapter(c,l,items,page,True)
    c.save()
    assert page==57
    for l in lessons:
        items=[x for x in cards if x['lesson']==l['id']]
        c=new_pdf(OUT/('lesson-'+str(l['id'])+'.pdf'),'Мир звуков — '+l['title'])
        chapter(c,l,items,1);c.save()
    for item in cards:
        c=new_pdf(OUT/('card-'+item['id']+'.pdf'),'Мир звуков — '+item['name'])
        chapter(c,lessons[item['lesson']-1],[item],1);c.save()
    assert len(list(OUT.glob('*.pdf')))==119
    print('Created illustrated book: 56 pages, 20 chapters, 98 original markers and 119 PDF files')
if __name__=='__main__':build()
