import sys,json,base64,io,html,os,subprocess
S=sys.argv[1]; sys.path.insert(0,S+'/ilus'); from falas import PARTES,FALAS
from PIL import Image
os.chdir(S+'/prev')
d=json.load(open(S+'/slides/project/deck.json')); order=d['order']
ims=[Image.open(f's-{i:02d}.png').convert('RGB') for i in range(len(order))]
ims[0].save('/home/user/nave-trance-app/tcc/slides/Apresentacao TCC.pdf',save_all=True,append_images=ims[1:],resolution=150)
ims[order.index('metodo')].resize((960,540)).save('met.png')
for a,n in ((0,1),(10,2),(20,3)):
    g=Image.new('RGB',(1280,1800),'gray')
    for k in range(10):
        if a+k<len(order): g.paste(ims[a+k].resize((640,360)),((k%2)*640,(k//2)*360))
    g.save(f'/home/user/nave-trance-app/tcc/slides/previa/slides-parte-{n}.png')
def thumb(i):
    b=io.BytesIO(); ims[i].resize((480,270)).save(b,'JPEG',quality=80); return base64.b64encode(b.getvalue()).decode()
cores=['#5C3456','#7D7845','#8E6585','#2E1C2C']
h=['<!doctype html><meta charset="utf-8"><style>@page{size:A4;margin:1.6cm}body{font-family:"Liberation Sans",Arial;font-size:11.5pt;color:#222;line-height:1.45}h1{font-size:22pt;color:#5C3456;margin:0 0 6px}h2{font-size:16pt;color:#fff;padding:10px 14px;border-radius:10px;margin:0 0 12px}.p{page-break-before:always}.s{display:flex;gap:14px;margin:0 0 14px;break-inside:avoid}.s img{width:200px;height:112px;border-radius:6px;flex:none}.n{font-size:9pt;color:#8E6585;font-weight:bold;text-transform:uppercase;letter-spacing:1px}.t{font-size:8.5pt;color:#888}</style>']
h.append('<h1>Roteiro de falas</h1><p>TCC <i>Do mangue alagoano ao Grammy Latino</i>. Quatro partes, cerca de 5 minutos cada (contando ~130 palavras por minuto, mais pausas). Leiam, entendam e falem com as próprias palavras.</p><ul>')
for k,(n,t,desc,ids) in enumerate(PARTES):
    w=sum(len(FALAS[i].split()) for i in ids); h.append(f'<li><b>Parte {k+1} – {t}:</b> {n} · slides {order.index(ids[0])+1} a {order.index(ids[-1])+1} · ~{round(w/130+0.5,1)} min</li>')
h.append(f'<li><b>Encerramento:</b> todos · slide {len(order)}</li></ul>')
for k,(n,t,desc,ids) in enumerate(PARTES):
    w=sum(len(FALAS[i].split()) for i in ids)
    h.append(f'<div class="p"><h2 style="background:{cores[k]}">Parte {k+1} · {html.escape(t)} · {n}</h2><p class="t">{desc} · cerca de {round(w/130+0.5,1)} minutos</p>')
    for i in ids:
        idx=order.index(i); h.append(f'<div class="s"><img src="data:image/jpeg;base64,{thumb(idx)}"><div><div class="n">Slide {idx+1}</div>{html.escape(FALAS[i])}</div></div>')
    h.append('</div>')
idx=order.index('fim'); h.append(f'<div class="s"><img src="data:image/jpeg;base64,{thumb(idx)}"><div><div class="n">Slide {idx+1} · todos</div>{html.escape(FALAS["fim"])}</div></div>')
open('_rot.html','w').write(''.join(h))
subprocess.run(['node','-e',"const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+process.cwd()+'/_rot.html');await p.pdf({path:'/home/user/nave-trance-app/tcc/banca/Roteiro de falas.pdf',format:'A4',preferCSSPageSize:true,printBackground:true});await b.close();})()"],check=True)
os.remove('_rot.html')
for k,(n,t,desc,ids) in enumerate(PARTES): print(n, round(sum(len(FALAS[i].split()) for i in ids)/130,1),'min')
