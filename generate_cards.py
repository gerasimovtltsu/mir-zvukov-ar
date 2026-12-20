import pathlib,json,random,html
root=pathlib.Path('.')
cards=json.loads((root/'ar-cards.js').read_text().split('=',1)[1].rstrip(';'))
out=root/'cards';out.mkdir(exist_ok=True)
used=[]
def rotate(a):return [list(row) for row in zip(*a[::-1])]
def variants(a):
    for _ in range(4):
        yield a
        a=rotate(a)
for c in cards:
    rng=random.Random(c['id'])
    while True:
        a=[[rng.randrange(2) for _ in range(8)] for _ in range(8)]
        if all(sum(x!=y for row,brow in zip(v,b) for x,y in zip(row,brow))>=18 for v in variants(a) for b in used) and all(sum(x!=y for row,brow in zip(a,v) for x,y in zip(row,brow))>=18 for v in list(variants(a))[1:]):break
    used.append(a)
    p=[]
    for v in variants(a):
        rows=[' '.join(str(255*v[y//2][x//2]) for x in range(16)) for y in range(16)]
        p.extend(rows*3)
    (out/(c['id']+'.patt')).write_text('\n'.join(p)+'\n')
    squares=''.join(f'<rect x="{112+x*20}" y="{112+y*20}" width="20" height="20" fill="white"/>' for y in range(8) for x in range(8) if a[y][x])
    (out/(c['id']+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 440"><rect width="384" height="440" fill="white"/><rect x="32" y="32" width="320" height="320" fill="black"/>{squares}<text x="192" y="390" font-family="sans-serif" font-size="22" text-anchor="middle">{html.escape(c["name"])}</text><text x="192" y="420" font-family="sans-serif" font-size="16" text-anchor="middle">Занятие {c["lesson"]} · {c["id"]}</text></svg>')
