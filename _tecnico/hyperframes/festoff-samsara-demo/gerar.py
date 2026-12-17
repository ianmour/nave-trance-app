import json, os, random
P='/home/user/nave-trance-app/_tecnico/hyperframes/festoff-samsara-demo'
T=json.load(open('/tmp/claude-0/s/626381018869/scratchpad/proposta/gravar/toques.json'))
import subprocess
DUR={k:round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{P}/assets/{k}.mp4']).decode()),2) for k in ['baixar','programacao','mapa','chegar','amigos','gastos','itens']}
CENAS=[ # id, numero, frase pequena, palavra grande, nota
 ('baixar','1','Abre pelo link ou pelo código','BAIXA UMA VEZ','Com a cara da Samsara Leave'),
 ('programacao','2','Marca os DJs e vê','QUEM TOCA AGORA','Exemplo: FestOff montado com a UP 19'),
 ('mapa','3','GPS funcionando sem internet','NINGUÉM SE PERDE','Exemplo: FestOff montado com a UP 19'),
 ('chegar','4','O caminho certo até a festa','COMO CHEGAR','Exemplo: FestOff montado com a UP 19'),
 ('amigos','5','Os amigos aparecem no mapa','ACHA OS AMIGOS','Exemplo: FestOff montado com a UP 19'),
 ('gastos','6','Controla o saldo da pulseira','GASTOS','Exemplo: FestOff montado com a UP 19'),
 ('itens','7','O que levar e as regras','GUIA DO FESTIVAL','Exemplo: FestOff montado com a UP 19'),
]
ABERT=4.2; FINAL=5.0
CSS_BASE='''
#root{position:absolute;inset:0;overflow:hidden;background:#100D24;font-family:Inter,sans-serif}
.fundo{position:absolute;inset:0;background:radial-gradient(900px 700px at 15% 8%,rgba(123,92,255,.42),transparent 70%),radial-gradient(800px 700px at 95% 40%,rgba(255,79,109,.26),transparent 70%),radial-gradient(900px 800px at 30% 100%,rgba(0,179,156,.30),transparent 70%)}
.topo{position:absolute;left:120px;right:120px;top:300px;text-align:center;color:#fff}
.num{display:inline-block;font-size:30px;font-weight:700;letter-spacing:.08em;color:#14112B;background:#FFB703;border-radius:99px;padding:6px 22px}
.pequena{margin-top:22px;font-size:44px;font-weight:400;letter-spacing:-.02em;color:#fff;opacity:.92}
.grande{margin-top:6px;font-size:84px;white-space:nowrap;font-weight:900;letter-spacing:-.045em;line-height:1;color:#fff}
.faixa{margin:26px auto 0;width:220px;height:10px;border-radius:10px;background:linear-gradient(90deg,#7B5CFF,#C13CFF,#FF4F6D,#FF5E3A,#FFB703,#B8D94A,#00B39C)}
.cel{position:absolute;left:250px;top:648px;width:580px;height:1255px;border-radius:78px;background:#05040C;padding:16px;box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.08)}
.tela{width:548px;height:1223px;border-radius:64px;overflow:hidden;background:#000}
.tela video{width:548px;height:1186px;display:block}
.nota{position:absolute;left:0;right:0;top:592px;text-align:center;font-size:28px;color:rgba(255,255,255,.7)}
'''
def cena(cid,num,peq,gr,nota):
  d=DUR[cid]; ZI=1.1; ZO=round(d-1.45,2)
  h=f'''<template>
<style>{CSS_BASE}</style>
<div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920">
  <div class="fundo"></div>
  <div class="topo" id="{cid}-topo">
    <div id="{cid}-num" class="num clip" data-start="0" data-duration="{d}">{num}</div>
    <div id="{cid}-peq" class="pequena clip" data-start="0" data-duration="{d}" data-var-text="{cid}-peq">{peq}</div>
    <div id="{cid}-gr" class="grande clip" data-start="0" data-duration="{d}" data-var-text="{cid}-gr">{gr}</div>
    <div id="{cid}-fx" class="faixa clip" data-start="0" data-duration="{d}"></div>
  </div>
  <div id="{cid}-cel" class="cel"><div class="tela">
    <video id="{cid}-vid" class="clip" data-start="0" data-duration="{d}" src="assets/{cid}.mp4" muted playsinline></video>
  </div></div>
  {f'<div id="{cid}-nota" class="nota clip" data-start="0" data-duration="{d}">{nota}</div>' if nota else ''}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
const ZI = {ZI}, ZO = {ZO};
tl.fromTo("#{cid}-cel > .tela", {{ y: 140, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }}, 0);
tl.fromTo("#{cid}-num", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }}, 0.05);
tl.fromTo("#{cid}-peq", {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 0.92, filter: "blur(0px)", duration: 0.3, ease: "power3.out" }}, 0.15);
tl.fromTo("#{cid}-gr", {{ opacity: 0, filter: "blur(10px)", scale: 0.94 }}, {{ opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.35, ease: "power3.out" }}, 0.35);
tl.fromTo("#{cid}-fx", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.5, ease: "power2.out" }}, 0.5);
{f'tl.fromTo("#{cid}-nota", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 0.8);' if nota else ''}
// entra na tela do celular (tela cheia) e depois volta para o celular
tl.fromTo("#{cid}-cel", {{ scale: 1, y: 0 }}, {{ scale: 1.97, y: -315, duration: 0.6, ease: "power2.inOut" }}, ZI);
tl.fromTo(["#{cid}-topo"{', "#'+cid+'-nota"' if nota else ''}], {{ opacity: 1 }}, {{ opacity: 0, duration: 0.3 }}, ZI);
tl.fromTo("#{cid}-cel", {{ scale: 1.97, y: -315 }}, {{ scale: 1, y: 0, duration: 0.6, ease: "power2.inOut", immediateRender: false }}, ZO);
tl.fromTo(["#{cid}-topo"{', "#'+cid+'-nota"' if nota else ''}], {{ opacity: 0 }}, {{ opacity: 1, duration: 0.35, immediateRender: false }}, ZO + 0.3);
window.__timelines["{cid}"] = tl;
</script>
</template>
'''
  open(f'{P}/compositions/{cid}.html','w').write(h)
for c in CENAS: cena(*c)
# abertura
open(f'{P}/compositions/abertura.html','w').write(f'''<template>
<style>{CSS_BASE}
.centro{{position:absolute;left:100px;right:100px;top:520px;text-align:center;color:#fff}}
.logo{{width:220px;height:220px;border-radius:56px;background:#FBFAFE;padding:24px;box-sizing:border-box;margin:0 auto}}
.logo img{{width:172px;height:172px}}
.l1{{margin-top:60px;font-size:56px;font-weight:400;letter-spacing:-.02em}}
.l2{{margin-top:10px;font-size:128px;font-weight:900;letter-spacing:-.05em;line-height:1}}
.l3{{margin-top:36px;font-size:46px;font-weight:700;color:#FFB703}}
</style>
<div id="root" data-composition-id="abertura" data-width="1080" data-height="1920">
  <div class="fundo"></div>
  <div class="centro">
    <div id="ab-logo" class="logo clip" data-start="0" data-duration="{ABERT}"><img src="assets/mandala-512.png" alt=""></div>
    <div id="ab-l1" class="l1 clip" data-start="0" data-duration="{ABERT}" data-var-text="ab-l1">No festival, o sinal some.</div>
    <div id="ab-l2" class="l2 clip" data-start="0" data-duration="{ABERT}">O FestOff não.</div>
    <div id="ab-l3" class="l3 clip" data-start="0" data-duration="{ABERT}">O app da Samsara Leave, sem internet</div>
    <div id="ab-fx" class="faixa clip" data-start="0" data-duration="{ABERT}"></div>
  </div>
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#ab-logo", {{ opacity: 1, scale: 0.9, rotation: -20 }}, {{ opacity: 1, scale: 1, rotation: 0, duration: 0.6, ease: "back.out(1.6)" }}, 0);

tl.fromTo("#ab-l2", {{ opacity: 0, filter: "blur(12px)", scale: 0.92 }}, {{ opacity: 1, filter: "blur(0px)", scale: 1, duration: 0.35, ease: "power3.out" }}, 1.2);
tl.fromTo("#ab-l3", {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.35 }}, 1.9);
tl.fromTo("#ab-fx", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.5 }}, 2.0);
window.__timelines["abertura"] = tl;
</script>
</template>
''')
open(f'{P}/compositions/final.html','w').write(f'''<template>
<style>{CSS_BASE}
.centro{{position:absolute;left:100px;right:100px;top:470px;text-align:center;color:#fff}}
.k1{{font-size:56px;font-weight:400}}
.k2{{margin-top:6px;font-size:150px;font-weight:900;letter-spacing:-.05em;line-height:1}}
.marcas{{margin-top:110px;display:flex;align-items:center;justify-content:center;gap:34px}}
.logo{{width:150px;height:150px;border-radius:40px;background:#FBFAFE;padding:16px;box-sizing:border-box}}
.logo img{{width:118px;height:118px}}
.x{{font-size:60px;font-weight:300;opacity:.7}}
.sam{{font-size:58px;font-weight:900;letter-spacing:-.03em;text-align:left;line-height:1.05}}
.k3{{margin-top:70px;font-size:44px;font-weight:700;color:#FFB703}}
</style>
<div id="root" data-composition-id="final" data-width="1080" data-height="1920">
  <div class="fundo"></div>
  <div class="centro">
    <div id="fi-k1" class="k1 clip" data-start="0" data-duration="{FINAL}">Tudo isso</div>
    <div id="fi-k2" class="k2 clip" data-start="0" data-duration="{FINAL}">SEM SINAL</div>
    <div id="fi-fx" class="faixa clip" data-start="0" data-duration="{FINAL}"></div>
    <div id="fi-marcas" class="marcas clip" data-start="0" data-duration="{FINAL}"><div class="logo"><img src="assets/mandala-512.png" alt=""></div><div class="x">×</div><div class="sam">Samsara<br>Leave</div></div>
    <div id="fi-k3" class="k3 clip" data-start="0" data-duration="{FINAL}" data-var-text="fi-k3">O app oficial do festival</div>
  </div>
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#fi-k1", {{ opacity: 0, filter: "blur(8px)" }}, {{ opacity: 1, filter: "blur(0px)", duration: 0.3 }}, 0.1);
tl.fromTo("#fi-k2", {{ opacity: 0, scale: 1.25, filter: "blur(14px)" }}, {{ opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.4, ease: "power4.out" }}, 0.6);
tl.fromTo("#fi-fx", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 0.5 }}, 0.9);
tl.fromTo("#fi-marcas", {{ opacity: 0, y: 40 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, 1.6);
tl.fromTo("#fi-k3", {{ opacity: 0, y: 24 }}, {{ opacity: 1, y: 0, duration: 0.4 }}, 2.3);
window.__timelines["final"] = tl;
</script>
</template>
''')
# raiz
ordem=[('abertura',ABERT)]+[(c[0],DUR[c[0]]) for c in CENAS]+[('final',FINAL)]
t=0; hosts=[]; sons=[]; inicio={}
for cid,d in ordem:
  inicio[cid]=t
  hosts.append(f'<div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{t:.2f}" data-duration="{d}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>')
  t+=d
TOTAL=round(t,2)
n=0
DS={'chime':2.54,'click-soft':0.36,'impact-bass-1':2.11,'pop':0.72,'riser':1.3,'sparkle':1.8,'typing':1.54,'whoosh-short':0.57,'whoosh':0.57}
def som(arq,quando,vol,lane=2):
  global n; n+=1
  sons.append(f'<audio id="s{n}" class="clip" src="assets/sfx/{arq}.mp3" data-start="{quando:.2f}" data-duration="{DS[arq]}" data-track-index="{lane}" data-volume="{vol}"'+(' data-media-start="8.7"' if arq=='riser' else '')+'></audio>')
whs=['whoosh','whoosh-short']
for i,(cid,d) in enumerate(ordem):
  t0=inicio[cid]
  if i>0: som(whs[i%2],t0,0.45,2)
  if cid in DUR:
    som('pop',t0+0.38,0.35,3)
    for k in T[cid]['toques']: som('click-soft',t0+k+0.03,0.6,4)
    som('whoosh-short',t0+1.1,0.35,6); som('whoosh',t0+d-1.45,0.3,6)
som('pop',inicio['abertura']+0.05,0.4,3); som('impact-bass-1',inicio['abertura']+1.2,0.35,3)
som('typing',inicio['baixar']+1.55,0.35,5)
som('riser',inicio['final']-1.3,0.3,5); som('impact-bass-1',inicio['final']+0.6,0.45,3); som('sparkle',inicio['final']+1.6,0.35,5)
idx=f'''<!doctype html>
<html lang="pt-BR" data-composition-variables='[]'>
<head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1080px;height:1920px;overflow:hidden;background:#100D24}}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{chr(10).join(hosts)}
{chr(10).join(sons)}
</div>
<script>window.__timelines["main"] = gsap.timeline({{ paused: true }});</script>
</body></html>
'''
open(f'{P}/index.html','w').write(idx)
print('total',TOTAL,'sons',n)
