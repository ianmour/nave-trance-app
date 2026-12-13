import random, math, sys
sys.path.insert(0,'.')
from icones import *
random.seed(7)
TILES=[ # nome, x,y,w,h, bg, cor do rótulo, rótulo
 ('sem-sinal',56,56,300,300,RX,B,'sem sinal'),('mapa',56,384,300,380,LJ,B,'mapa'),('ingresso',56,792,300,232,AM,T,'ingresso'),
 ('caixa-de-som',384,56,280,260,AM,T,'palcos'),('amigos',384,344,280,340,MR,T,'amigos'),('pulseira',384,712,280,312,T,B,'pulseira'),
 ('mochila',1256,56,280,330,RS,B,'o que levar'),('barraca',1256,414,280,290,LM,T,'camping'),('agua',1256,732,280,292,'#E9E2FA',T,'água'),
 ('line-up',1564,56,300,260,MG,B,'line-up'),('por-do-sol',1564,344,300,330,RX,B,'pôr do sol'),('direcao',1564,702,300,322,T,B,'como chegar')]
def brilho(x,y,s,c):
  return f'<path d="M{x} {y-s} Q {x+s*.22} {y-s*.22} {x+s} {y} Q {x+s*.22} {y+s*.22} {x} {y+s} Q {x-s*.22} {y+s*.22} {x-s} {y} Q {x-s*.22} {y-s*.22} {x} {y-s} Z" fill="{c}"/>'
fundo=''.join(brilho(random.randint(20,1900),random.randint(20,1060),random.randint(6,14),'#DCD2F2') for _ in range(40))
tiles=''
for nome,x,y,w,h,bg,lc,rot in TILES:
  s=min(w,h)*0.64
  inner=TODOS[nome]() if nome!='mapa' else mapa()+'<g transform="translate(62 2) scale(.55)">'+pin(B,AM)+'</g>'
  tiles+=f'<div class="tile" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{bg}"><svg viewBox="0 0 200 200" style="width:{s:.0f}px;height:{s:.0f}px;margin-top:-{h*0.06:.0f}px">{inner}</svg><span style="color:{lc}">{rot}</span></div>'
html=f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@700&family=Poppins:wght@500;600;800&display=swap" rel="stylesheet">
<style>
*{{margin:0;box-sizing:border-box}} body{{width:1920px;height:1080px;position:relative;overflow:hidden;background:#F1EDF8;font-family:Poppins,sans-serif}}
.bg{{position:absolute;inset:0}}
.tile{{position:absolute;border-radius:34px;display:flex;align-items:center;justify-content:center;overflow:hidden}}
.tile span{{position:absolute;left:26px;bottom:20px;font-size:19px;font-weight:600;letter-spacing:4px;text-transform:uppercase}}
.mandala{{position:absolute;left:692px;top:56px;width:536px;height:620px;border-radius:34px;background:#FFFFFF;display:flex;align-items:center;justify-content:center}}
.mandala img{{width:470px;height:470px}}
.nome{{position:absolute;left:692px;top:704px;width:536px;height:320px;border-radius:34px;background:#14112B;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px}}
.logo{{font-family:Fredoka,sans-serif;font-weight:700;font-size:136px;line-height:1;letter-spacing:-2px;background:linear-gradient(90deg,#C13CFF,#FF5E3A,#FFB703,#00C2A8);-webkit-background-clip:text;background-clip:text;color:transparent}}
.sw{{display:flex;gap:14px}} .sw i{{width:34px;height:34px;border-radius:50%;display:block}}
.grao{{position:absolute;inset:0;pointer-events:none;opacity:.35;mix-blend-mode:multiply}}
</style></head><body>
<svg class="bg" viewBox="0 0 1920 1080">{fundo}</svg>
{tiles}
<div class="mandala"><img src="mandala-aponta.png" alt=""></div>
<div class="nome"><div class="logo">FestOff</div><div class="sw"><i style="background:#C13CFF"></i><i style="background:#7B5CFF"></i><i style="background:#FF5E3A"></i><i style="background:#FFB703"></i><i style="background:#00C2A8"></i><i style="background:#FF4F6D"></i><i style="background:#B8D94A"></i></div></div>
<svg class="grao" viewBox="0 0 1920 1080"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .4  0 0 0 .55 0"/></filter><rect width="1920" height="1080" filter="url(#g)"/></svg>
</body></html>'''
D='/home/user/nave-trance-app/departamentos/diario-da-up/festoff/moodboard/'
open(D+'marca.html','w').write(html)
for n in TODOS: open('/home/user/nave-trance-app/departamentos/diario-da-up/festoff/icones/'+n+'.svg','w').write(svg(n))
