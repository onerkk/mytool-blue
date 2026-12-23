# 西洋星盤、印度方盤的刻紋與琺瑯底色
import cairocffi as c,math
from cloth import P as _P,star,leaf
from PIL import Image,ImageDraw,ImageFont
A='/home/claude/assets3d/art/'
W=2048;C=W/2
def P(r,a):return C+r*math.cos(a),C+r*math.sin(a)
def ctx(rgb=False):
    s=c.ImageSurface(c.FORMAT_ARGB32 if rgb else c.FORMAT_A8,W,W);g=c.Context(s);g.set_line_cap(c.LINE_CAP_ROUND);return s,g
def save(s,n):
    p=A+n;s.write_to_png(p);i=Image.open(p);(i.getchannel('A') if i.mode!='L' and not n.endswith('c.png') else i.convert('RGB') if n.endswith('c.png') else i).save(p)
def arc(g,r,w):g.set_line_width(w);g.new_path();g.arc(C,C,r,0,7);g.stroke()
# ── 固定底盤：放射光紋、宮位圈、相位圈 ──
s,g=ctx()
for r,w in ((1010,14),(985,5),(742,10),(724,4),(560,4),(440,8),(424,3)):arc(g,r,w)
for i in range(360):
    a=math.radians(i);g.set_line_width(2.2 if i%5 else 4);L=14 if i%5 else 26 if i%10 else 38
    g.move_to(*P(724,a));g.line_to(*P(724-L,a));g.stroke()
for i in range(72):
    a=i*math.pi/36;g.set_line_width(2.2);g.move_to(*P(130,a));g.line_to(*P(424 if i%2 else 300,a));g.stroke()
for k in range(3):
    g.save();g.translate(C,C);g.rotate(k*math.pi/6)
    for q in range(4):
        g.rotate(math.pi/2);g.new_path();g.move_to(0,-(400-k*70));g.line_to(26-k*4,-120);g.line_to(-26+k*4,-120);g.close_path();g.fill()
    g.restore()
arc(g,120,9);star(g,C,C,0,0,8) if False else None
g.save();g.translate(C-1200,C-1200);star(g,1200,1200,96,40,8);g.restore()
save(s,'wx_dial.png')
# ── 黃道環：十二色琺瑯格、符號與中文名 ──
SG='♈♉♊♋♌♍♎♏♐♑♒♓';ZH=['牡羊','金牛','雙子','巨蟹','獅子','處女','天秤','天蠍','射手','摩羯','水瓶','雙魚']
s,g=ctx()
for r,w in ((1012,16),(990,5),(782,5),(760,14)):arc(g,r,w)
for i in range(12):
    a=-math.radians(i*30)+math.pi;g.set_line_width(9);g.move_to(*P(760,a));g.line_to(*P(1012,a));g.stroke()
for i in range(360):
    a=math.radians(i);g.set_line_width(2.4 if i%5 else 4);g.move_to(*P(990,a));g.line_to(*P(990-(12 if i%5 else 22 if i%10 else 30),a));g.stroke()
save(s,'wx_ring.png')
im=Image.open(A+'wx_ring.png').convert('L');f1=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',122);f2=ImageFont.truetype('/home/claude/assets3d/font/kai.ttf',54)
for i in range(12):
    lon=i*30+15;a=math.pi-math.radians(lon) # 0 度在左、逆時針
    a=-(math.pi-0)-math.radians(lon) if False else math.pi+0-math.radians(lon)
    # 影像座標：角度 th（數學、逆時針）→ (cos,-sin)
    th=math.radians(180+lon);x,y=C+math.cos(th)*884,C-math.sin(th)*884
    for ch,ft,off in ((SG[i],f1,-38),(ZH[i],f2,62)):
        t=Image.new('L',(300,300),0);d=ImageDraw.Draw(t);d.text((150,150+off),ch+('\ufe0e' if ft is f1 else ''),font=ft,fill=255,anchor='mm');t=t.rotate(math.degrees(th)-90,resample=Image.BICUBIC);im.paste(255,(int(x-150),int(y-150)),t)
im.save(A+'wx_ring.png')
s,g=ctx(True);EN=[(.105,.008,.008),(.010,.042,.022),(.115,.058,.012),(.006,.020,.085)]
sr=lambda v:1.055*v**(1/2.4)-.055
for i in range(12):
    g.new_path();a0=-math.radians(180+i*30);a1=-math.radians(180+(i+1)*30);g.arc_negative(C,C,1024,a0,a1);g.line_to(C,C);g.close_path();g.set_source_rgb(*[sr(v) for v in EN[i%4]]);g.fill()
save(s,'wx_ring_c.png')
# ── 印度方盤：菱形十二宮、蓮瓣邊框 ──
s,g=ctx();M=250;L=W-2*M
def ln(x0,y0,x1,y1,w):g.set_line_width(w);g.move_to(M+x0*L,M+y0*L);g.line_to(M+x1*L,M+y1*L);g.stroke()
for q,w in ((18,18),(46,5),(M-26,5),(M,18)):g.set_line_width(w);g.rectangle(q,q,W-2*q,W-2*q);g.stroke()
for d in (-13,13):
    k=d/L*.7
    for a in ((0,0,1,1),(0,1,1,0)):ln(a[0]+k,a[1]-k*(1 if a[1]<a[3] else -1),a[2]+k,a[3]-k*(1 if a[1]<a[3] else -1),5)
    for a in ((.5,0,1,.5),(1,.5,.5,1),(.5,1,0,.5),(0,.5,.5,0)):
        nx,ny=(a[3]-a[1]),-(a[2]-a[0]);m=math.hypot(nx,ny);ln(a[0]+nx/m*d/L,a[1]+ny/m*d/L,a[2]+nx/m*d/L,a[3]+ny/m*d/L,5)
n=9
for side in range(4):
    g.save();g.translate(C,C);g.rotate(side*math.pi/2)
    for i in range(n):
        x=-C+M+(i+.5)*L/n;y=-C+M-44;w=L/n*.40;h=130
        for k in (1,.62):g.new_path();g.move_to(x,y);g.curve_to(x-w*1.5*k,y-h*.35*k,x-w*.7*k,y-h*.85*k,x,y-h*k);g.curve_to(x+w*.7*k,y-h*.85*k,x+w*1.5*k,y-h*.35*k,x,y);g.set_line_width(6);g.stroke()
        g.new_path();g.arc(x+L/n/2,y-24,9,0,7);g.fill()
    star(g,-C+138-C+C,-C+138,82,34,8);g.restore()
g.save();g.translate(C,C)
for k in range(16):
    g.save();g.rotate(k*math.pi/8);leaf(g,0,-22,64,13,-math.pi/2);g.restore()
g.restore()
save(s,'vd_board.png')
s,g=ctx(True);g.set_source_rgb(*[sr(v) for v in (.40,.125,.045)]);g.paint()
def poly(p,col):
    g.new_path()
    for x,y in p:g.line_to(M+x*L,M+y*L)
    g.close_path();g.set_source_rgb(*[sr(v) for v in col]);g.fill()
D1=(.010,.030,.085);D2=(.060,.010,.022)
poly([(0,0),(1,0),(1,1),(0,1)],D1)
for p in ([(.5,0),(.75,.25),(.5,.5),(.25,.25)],[(0,.5),(.25,.25),(.5,.5),(.25,.75)],[(.5,1),(.75,.75),(.5,.5),(.25,.75)],[(1,.5),(.75,.25),(.5,.5),(.75,.75)]):poly(p,D2)
save(s,'vd_board_c.png')
o=Image.new('RGB',(2000,500))
for i,n in enumerate(('wx_dial.png','wx_ring.png','wx_ring_c.png','vd_board.png')):o.paste(Image.open(A+n).convert('RGB').resize((500,500)),(i*500,0))
o.save('/tmp/th/t.png')
