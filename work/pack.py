import base64,json,os
b=lambda f:f"data:image/{ {'jpg':'jpeg'}.get(f.split('.')[-1],f.split('.')[-1])};base64,"+base64.b64encode(open('tex/'+f,'rb').read()).decode()
im={f.split('.')[0]:b(f) for f in sorted(os.listdir('tex')) if f.split('.')[-1] in('jpg','png','webp') and not f.startswith('orig')}
box=json.load(open('tex/meta.json'))
open('page/assets.js','w').write('// painting layers, packed by the build step\nconst ASSETS={box:'+json.dumps(box)+',\nimg:{\n'+',\n'.join(f'{k}:"{v}"' for k,v in im.items())+'}};\n'); print(os.path.getsize('page/assets.js')/1e6)
