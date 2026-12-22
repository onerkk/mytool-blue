import json,urllib.request,os,sys
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'jingyue-site/1.0'}),timeout=60).read()
for a in sys.argv[1:]:
    d=json.loads(get('https://api.polyhaven.com/files/'+a));g=d['gltf']['1k']['gltf'];os.makedirs(a,exist_ok=True)
    open(f'{a}/{a}.gltf','wb').write(get(g['url']))
    for k,v in g['include'].items():
        p=os.path.normpath(f'{a}/{k}');assert p.startswith(a);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(get(v['url']))
    print(a,'ok')
