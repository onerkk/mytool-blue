# 桌布刺繡圖樣（白＝金線）。cairo 直接畫，2400 見方
import cairocffi as c,math,sys
W=2400;C=W/2
def new():
    s=c.ImageSurface(c.FORMAT_A8,W,W);g=c.Context(s);g.set_line_cap(c.LINE_CAP_ROUND);g.set_line_join(c.LINE_JOIN_ROUND);return s,g
def ring(g,r,w):g.set_line_width(w);g.new_path();g.arc(C,C,r,0,7);g.stroke()
def moon(g,x,y,r,k,rot):
    # k：0 新月 .5 滿月 1 殘月；被照亮的部分用滿針
    g.save();g.translate(x,y);g.rotate(rot);g.set_line_width(5);g.new_path();g.arc(0,0,r,0,7);g.stroke()
    a=math.cos(2*math.pi*k);s=1 if k<=.5 else -1;g.new_path();g.arc(0,0,r-7,-math.pi/2,math.pi/2) if s>0 else g.arc(0,0,r-7,math.pi/2,3*math.pi/2)
    n=40
    for i in range(n+1):
        t=(math.pi/2-i/n*math.pi) if s>0 else (-math.pi/2+i/n*math.pi);g.line_to(s*(r-7)*a*math.cos(t),(r-7)*math.sin(t))
    g.close_path()
    if k>.02 and k<.98:g.fill()
    g.restore()
def star(g,x,y,R,r,n,rot=0):
    g.new_path()
    for i in range(2*n):
        q=R if i%2==0 else r;a=rot+i*math.pi/n-math.pi/2;g.line_to(x+math.cos(a)*q,y+math.sin(a)*q)
    g.close_path();g.fill()
def P(r,a):return C+r*math.cos(a),C+r*math.sin(a)
def leaf(g,x,y,l,w,rot):
    g.save();g.translate(x,y);g.rotate(rot);g.new_path();g.move_to(0,0);g.curve_to(l*.3,-w,l*.75,-w*.7,l,0);g.curve_to(l*.75,w*.7,l*.3,w,0,0);g.fill();g.restore()
def border(g,r0):
    ring(g,r0+58,16);ring(g,r0+30,5)
    n=48
    for i in range(n):
        a=i*2*math.pi/n;x,y=P(r0,a);leaf(g,x,y,52,13,a+math.pi/2+.55);x,y=P(r0,a+math.pi/n);leaf(g,x,y,52,13,a+math.pi/n+math.pi/2-.55)
        x,y=P(r0+44,a);g.new_path();g.arc(x,y,5,0,7);g.fill()
    ring(g,r0-34,5)
def tarot():
    s,g=new();border(g,1085)
    for i in range(16):
        a=i*math.pi/8-math.pi/2;x,y=P(905,a)
        if i%2==0:moon(g,x,y,58,(i//2)/8,a+math.pi/2)
        else:star(g,x,y,44,13,4,a);star(g,x,y,24,9,4,a+math.pi/4)
    ring(g,800,6);ring(g,782,3)
    for i in range(72):
        a=i*math.pi/36;r1,r2=(782,742 if i%6==0 else 762);g.set_line_width(5 if i%6==0 else 2.6);g.move_to(*P(r1,a));g.line_to(*P(r2,a));g.stroke()
    for i in range(12):
        a=i*math.pi/6+math.pi/12;x,y=P(640,a);star(g,x,y,20,6,4,a)
    ring(g,480,4)
    for i in range(32):
        a=i*math.pi/16;L=700 if i%4==0 else 580 if i%2==0 else 530;g.set_line_width(7 if i%4==0 else 4);g.move_to(*P(492,a));g.line_to(*P(L,a));g.stroke()
    for q in range(5):g.set_line_width(3.4);g.new_path();g.arc(C+q*0,C,300-q*34,0,7);g.stroke() if q in(0,) else None
    moon(g,C,C,215,.17,-.5);star(g,C+66,C-26,58,15,5,.1)
    return s
def lenormand():
    s,g=new();border(g,1085)
    # 玫瑰、鑰匙、船錨、三葉草輪流繡在一圈
    for i in range(12):
        a=i*math.pi/6;x,y=P(890,a);g.save();g.translate(x,y);g.rotate(a+math.pi/2)
        k=i%4
        if k==0:
            for r in (52,38,24,11):
                g.new_path()
                for j in range(61):
                    t=j*math.pi/30;q=r*(1+.10*math.sin(5*t+r));g.line_to(q*math.cos(t),q*math.sin(t))
                g.close_path();g.set_line_width(6);g.stroke()
            leaf(g,40,40,58,15,.7);leaf(g,-40,40,58,15,math.pi-.7)
        elif k==1:
            g.set_line_width(9);g.new_path();g.arc(0,-34,22,0,7);g.stroke();g.move_to(0,-12);g.line_to(0,58);g.stroke();g.move_to(0,56);g.line_to(22,56);g.move_to(0,38);g.line_to(17,38);g.stroke()
        elif k==2:
            g.set_line_width(9);g.new_path();g.arc(0,-44,11,0,7);g.stroke();g.move_to(0,-33);g.line_to(0,46);g.move_to(-26,-16);g.line_to(26,-16);g.stroke();g.new_path();g.arc(0,6,42,.25,math.pi-.25);g.stroke()
        else:
            for j in range(3):
                t=-math.pi/2+j*2*math.pi/3;g.new_path();g.arc(math.cos(t)*21,math.sin(t)*21,18,0,7);g.fill()
            g.set_line_width(7);g.move_to(0,16);g.curve_to(4,34,-4,44,10,58);g.stroke()
        g.restore();b=a+math.pi/12;x,y=P(890,b);star(g,x,y,20,6,4,b)
    ring(g,790,6);ring(g,772,3)
    # 兩圈交纏的藤蔓
    for sg in (1,-1):
        g.new_path()
        for j in range(361):a=math.radians(j);r=690+42*math.sin(9*a)*sg;g.line_to(*P(r,a))
        g.set_line_width(6);g.stroke()
        for j in range(36):
            a=j*math.pi/18;r=690+42*math.sin(9*a)*sg;x,y=P(r,a);leaf(g,x,y,46,13,a+math.pi/2+sg*.9)
    ring(g,600,3);ring(g,586,6)
    for i in range(8):
        a=i*math.pi/4;g.save();g.translate(C,C);g.rotate(a);g.set_line_width(6);g.new_path();g.move_to(0,-120);g.curve_to(140,-260,120,-430,0,-540);g.curve_to(-120,-430,-140,-260,0,-120);g.stroke();leaf(g,0,-200,250,22,-math.pi/2);g.restore()
    ring(g,110,8);star(g,C,C,86,30,8)
    return s
def ootk():
    s,g=new();border(g,1085)
    for i in range(12):
        a=i*math.pi/6-math.pi/2;x,y=P(900,a);ring_=48;g.set_line_width(5);g.new_path();g.arc(x,y,ring_,0,7);g.stroke();star(g,x,y,40,16 if i%3 else 9,4+i%3,a)
        g.set_line_width(4);g.move_to(*P(800,a+math.pi/12));g.line_to(*P(1000,a+math.pi/12));g.stroke()
    ring(g,800,8);ring(g,782,3)
    # 十個質點與連線（生命之樹的抽象圖樣）
    N=[(0,-600),(230,-460),(-230,-460),(230,-160),(-230,-160),(0,0),(230,200),(-230,200),(0,360),(0,610)]
    E=[(0,1),(0,2),(1,2),(1,3),(2,4),(3,4),(3,5),(4,5),(0,5),(1,5),(2,5),(3,6),(4,7),(5,6),(5,7),(5,8),(6,7),(6,8),(7,8),(8,9),(6,9),(7,9)]
    for a,b in E:
        (x0,y0),(x1,y1)=N[a],N[b];d=math.hypot(x1-x0,y1-y0);ux,uy=(x1-x0)/d,(y1-y0)/d;nx,ny=-uy*8,ux*8
        for q in (-1,1):g.set_line_width(3.6);g.move_to(C+x0+ux*74+nx*q,C+y0+uy*74+ny*q);g.line_to(C+x1-ux*74+nx*q,C+y1-uy*74+ny*q);g.stroke()
    for i,(x,y) in enumerate(N):
        g.set_line_width(8);g.new_path();g.arc(C+x,C+y,70,0,7);g.stroke();g.set_line_width(3);g.new_path();g.arc(C+x,C+y,54,0,7);g.stroke();star(g,C+x,C+y,40,13,3+i%6)
    return s

def cloud(g,x,y,s,f=1,rot=0):
    g.save();g.translate(x,y);g.rotate(rot);g.scale(s*f,s);g.set_line_width(7)
    for cx,cy,r,a0,a1 in ((-46,0,26,.6,6.0),(0,-22,34,2.2,6.9),(48,2,24,3.4,8.4)):g.new_path();g.arc(cx,cy,r,a0,a1);g.stroke();g.new_path();g.arc(cx,cy,r*.45,a0+.6,a1);g.stroke()
    g.move_to(-70,24);g.curve_to(-20,44,30,20,92,34);g.stroke();g.restore()
def altar():
    # 供桌的紅緞桌帷：雙框、回紋、四角雲紋、中央蓮花團
    s,g=new();
    for q,w in ((40,16),(66,5),(176,5),(196,9)):g.set_line_width(w);g.rectangle(q,q,W-2*q,W-2*q);g.stroke()
    n=26;u=(W-2*66)/n
    for i in range(n):
        for side in range(4):
            g.save();g.translate(C,C);g.rotate(side*math.pi/2);x=-C+66+i*u;y=-C+80;h=82;g.set_line_width(7);a=u*.12;b=u*.88
            g.move_to(x+a,y+h);g.line_to(x+a,y);g.line_to(x+b,y);g.line_to(x+b,y+h*.78);g.line_to(x+u*.34,y+h*.78);g.line_to(x+u*.34,y+h*.30);g.line_to(x+u*.62,y+h*.30);g.line_to(x+u*.62,y+h*.52);g.stroke();g.restore()
    for sx in (-1,1):
        for sy in (-1,1):cloud(g,C+sx*800,C+sy*800,1.9,-sx);cloud(g,C+sx*560,C+sy*880,1.2,-sx);cloud(g,C+sx*880,C+sy*520,1.2,-sx)
    ring(g,560,12);ring(g,534,4);ring(g,300,4)
    for L,wd,m,o in ((520,86,12,0),(430,70,12,.5)):
        for i in range(m):
            a=(i+o)*2*math.pi/m;g.save();g.translate(C,C);g.rotate(a);g.set_line_width(6);g.new_path();g.move_to(0,-130);g.curve_to(wd,-L*.55,wd*.9,-L*.8,0,-L);g.curve_to(-wd*.9,-L*.8,-wd,-L*.55,0,-130);g.stroke();leaf(g,0,-L*.52,L*.36,10,-math.pi/2);g.restore()
    ring(g,130,9)
    for i in range(7):
        a=i*2*math.pi/7;x,y=P(78,a);g.new_path();g.arc(x,y,17,0,7);g.fill()
    g.new_path();g.arc(C,C,24,0,7);g.fill()
    return s
def tray():
    s,g=new();ring(g,1130,14);ring(g,1100,5);ring(g,820,5);ring(g,796,10)
    for i,v in enumerate([7,6,2,4,0,1,5,3]):
        a=i*math.pi/4;g.save();g.translate(C,C);g.rotate(a)
        for j in range(3):
            y=-1040+j*72;yang=(v>>(2-j))&1;w=250
            for x0,x1 in ([(-w/2,w/2)] if yang else [(-w/2,-22),(22,w/2)]):g.rectangle(x0,y,x1-x0,42);g.fill()
        g.restore();b=a+math.pi/8;x,y=P(960,b);star(g,x,y,40,12,4,b);star(g,x,y,22,9,4,b+math.pi/4)
    for i in range(96):
        a=i*math.pi/48;g.set_line_width(6 if i%12==0 else 3);g.move_to(*P(796,a));g.line_to(*P(752 if i%12==0 else 774,a));g.stroke()
    return s
def mat():
    s,g=new()
    for q,w in ((60,14),(90,4),(150,4)):g.set_line_width(w);g.rectangle(q,q,W-2*q,W-2*q);g.stroke()
    for sx in (-1,1):
        for sy in (-1,1):cloud(g,C+sx*900,C+sy*900,1.3,-sx)
    return s
if __name__=='__main__':
    from PIL import Image
    for f in (altar,tray,mat):
        p='/home/claude/assets3d/art/cloth_%s.png'%f.__name__;f().write_to_png(p);im=Image.open(p);im=im.getchannel('A') if im.mode!='L' else im;im.save(p)
