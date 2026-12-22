import json,urllib.request,os
H={'User-Agent':'jingyue-site/1.0'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read()
for a,res in [('rosewood_veneer1','2k'),('dark_wood','2k'),('large_floor_tiles_02','2k'),('slab_tiles','2k'),('plastered_wall_04','1k'),('grey_roof_tiles_02','2k'),('bark_brown_02','1k'),('black_painted_planks','1k'),('quatrefoil_jacquard_fabric','1k'),('leather_red_02','1k'),('stone_tiles_02','2k')]:
    try:
        d=json.loads(get('https://api.polyhaven.com/files/'+a))
        for k,s in [('Diffuse','diff'),('Rough','rough'),('Displacement','disp'),('nor_gl','nor')]:
            if k in d and res in d[k]:
                f=f'tex/{a}_{s}.jpg'
                if not os.path.exists(f) and 'jpg' in d[k][res]: open(f,'wb').write(get(d[k][res]['jpg']['url']))
        print(a,'ok')
    except Exception as e: print(a,e)
for h in ['dikhololo_night','satara_night','moonlit_golf']:
    try:
        d=json.loads(get('https://api.polyhaven.com/files/'+h));open(f'hdri/{h}.hdr','wb').write(get(d['hdri']['2k']['hdr']['url']));print(h,'ok')
    except Exception as e: print(h,e)
for n,u in [('kai','https://raw.githubusercontent.com/google/fonts/main/ofl/lxgwwenkaitc/LXGWWenKaiTC-Bold.ttf'),('serif','https://raw.githubusercontent.com/google/fonts/main/ofl/notoseriftc/NotoSerifTC%5Bwght%5D.ttf')]:
    try: open(f'font/{n}.ttf','wb').write(get(u));print(n,os.path.getsize(f'font/{n}.ttf'))
    except Exception as e: print(n,e)
