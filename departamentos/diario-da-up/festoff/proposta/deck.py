import os, json
D='/tmp/claude-0/s/626381018869/scratchpad/proposta/deck/project/'
B=lambda i:'/_blob/'+i
IC={k:B(v) for k,v in dict(lineup='c0c5520ba8a8f72d14a29fc4a59a51e0',semsinal='16a4aebc0d734481029b2f35e6f6a916',mapa='67344b563a7cab550fd634d86f2d0a47',palcos='cb9a7652caae40d40e1b74f928a40e3d',camping='d32b31d80d29cc2151a650f1e620fe69',amigos='d19025f12572c3d2129db3e67a3eb947',sol='d5b26879ac76320113a1f03a5fad1192',levar='cae1cdfc1385e9782d173874eb737a87',pulseira='f82d36e05546f5f9dedc7913764da0c9').items()}
NOME=B('3f803dbcb910cfd491f7b0397b2d503f'); MANDALA=B('6c800b0baffaaba3aad8ef84a6ed3477')
TL={k:B(v) for k,v in dict(sam_inicio='d2eb8b2cde2c217f1e5faa429709ba57',sam_meus='6d46a67f0b3aaa8a21fa2ce238567d3e',prog='75da61076dd2c384f7ba3d8b787621dd',mapa='e48d08700f7958096fa6893b0b14d7ba',rota='8d87890c44c191e3aa7d7c18f93ad607',amigos='473621a83175f212e16c49287ae8b7bb',gastos='c695b2991352e45deec8027d77dc553d',levar='02d1e56ef4f3771142efa6011f595230',guia='c68008fbffa51bc83bdac6194ca2c49b').items()}
css='''
:root{--tinta:#14112B;--cinza:#6E6892;--fundo:#F4F3FA;--branco:#FFFFFF;--roxo:#7B5CFF;--magenta:#C13CFF;--agua:#00A892;--sol:#E89A00;--laranja:#FF5E3A;}
body{font-family:'Poppins',Arial,sans-serif;color:var(--tinta);}
section{padding:110px 128px;background:var(--fundo);color:var(--tinta);}
h1{font-size:110px;font-weight:800;line-height:1.02;letter-spacing:-3px;margin:0;}
h2{font-size:92px;font-weight:800;line-height:1.04;letter-spacing:-2.5px;margin:0;}
h3{font-size:40px;font-weight:700;line-height:1.2;margin:0;}
p{font-size:34px;line-height:1.4;margin:0;}
.rotulo{font-size:24px;font-weight:600;letter-spacing:5px;text-transform:uppercase;color:var(--cinza);}
.sub{color:var(--cinza);}
.bloco{background:var(--branco);border-radius:40px;box-shadow:0 18px 40px rgba(40,30,90,.08);}
.icone{width:280px;height:280px;display:flex;align-items:center;justify-content:center;}
.icone img{width:220px;height:220px;}
.fone{width:470px;height:860px;display:flex;align-items:center;justify-content:center;flex:none;}
.fone img{width:368px;height:796px;border-radius:44px;object-fit:cover;}
.linha{display:flex;gap:96px;align-items:center;height:100%;}
.col{flex:1;display:flex;flex-direction:column;gap:34px;}
.nota{font-size:24px;color:var(--cinza);}
.escuro{background:#0E0B1C;color:#FFFFFF;}
.escuro .rotulo,.escuro .nota{color:#A59FC8;} .escuro .sub{color:#C9C4E4;}
.escuro .bloco{color:var(--tinta);box-shadow:0 18px 40px rgba(0,0,0,.35);} .escuro .bloco .nota{color:var(--cinza);}
.tile{border-radius:40px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;}
.roxo{color:var(--roxo);} .magenta{color:var(--magenta);} .agua{color:var(--agua);} .sol{color:var(--sol);} .laranja{color:var(--laranja);}
@keyframes sobe{from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:translateY(0);}}
.anima{animation:sobe 600ms ease-out both;animation-delay:calc(var(--i,0) * 130ms);}
'''
S={}
TINT=dict(palcos='#EFDDFF',camping='#FFEDC7',mapa='#D3F1EA',lineup='#E1DBFF',amigos='#FFE1D6',levar='#EFDDFF',pulseira='#FFEDC7',sol='#FFEDC7',semsinal='#E1DBFF')
def tile(ic,tam,img,extra='',i=0):
  return f'<div class="tile anima" style="--i:{i};width:{tam}px;height:{tam}px;background:{TINT[ic]};{extra}"><img src="{IC[ic]}" alt="" style="width:{img}px;height:{img}px"></div>'
def fone(t,cor,alt,w=370,i=2):
  h=int(w*796/368)
  return f'<div class="tile anima" style="--i:{i};background:{cor};padding:44px;flex:none"><img src="{TL[t]}" alt="{alt}" style="width:{w}px;height:{h}px;border-radius:48px;object-fit:cover;box-shadow:0 20px 50px rgba(20,17,43,.18)"></div>'
S['cover']=f'''<section id="cover" lang="pt-BR" data-transition="fade" style="background:#FFFFFF;padding:0;position:relative;overflow:hidden">
{tile('palcos',230,170,'position:absolute;left:140px;top:150px',1)}
{tile('lineup',190,140,'position:absolute;left:430px;top:290px',2)}
{tile('camping',230,170,'position:absolute;left:150px;top:470px',3)}
{tile('pulseira',190,140,'position:absolute;left:420px;top:680px',4)}
{tile('mapa',230,170,'position:absolute;right:140px;top:150px',1)}
{tile('amigos',190,140,'position:absolute;right:430px;top:290px',2)}
{tile('levar',230,170,'position:absolute;right:150px;top:470px',3)}
{tile('sol',190,140,'position:absolute;right:420px;top:680px',4)}
<div class="anima" style="position:absolute;left:0;right:0;top:170px;display:flex;flex-direction:column;align-items:center;gap:44px">
<img src="{MANDALA}" alt="Logo do FestOff: mandala que aponta, como rosa dos ventos" style="width:470px;height:470px">
<img src="{NOME}" alt="FestOff" style="width:520px;height:116px;object-fit:contain">
<p class="rotulo" style="font-size:26px">Samsara Leave · 16 e 17 de janeiro</p>
</div>
</section>'''
S['problema']=f'''<section id="problema" lang="pt-BR" data-transition="fade" class="escuro">
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:60px">
{tile('semsinal',600,470,'',0)}
<h1 class="anima" style="--i:1;font-size:120px">sem <span class="laranja">sinal</span></h1>
</div>
</section>'''
S['solucao']=f'''<section id="solucao" lang="pt-BR" data-transition="fade" style="background:#FFFFFF">
<div style="display:flex;align-items:center;justify-content:center;gap:56px;height:100%">
<h1 class="anima" style="font-size:150px;line-height:.95;margin-right:40px">baixa<br>e usa<br><span class="agua">offline</span></h1>
{fone('sam_inicio','#E1DBFF','Tela inicial do FestOff com a arte da Samsara Leave',330,1)}
{fone('sam_meus','#D3F1EA','Tela da Samsara Leave no FestOff com o botão de baixar concluído',330,2)}
</div>
</section>'''
S['icones']=f'''<section id="icones" lang="pt-BR" data-transition="fade" style="background:#0E0B1C;padding:0;position:relative;overflow:hidden">
<svg style="position:absolute;inset:0" viewBox="0 0 1920 1080"><path d="M1810 181 Q 1813.08 191.92 1824 195 Q 1813.08 198.08 1810 209 Q 1806.92 198.08 1796 195 Q 1806.92 191.92 1810 181 Z" fill="#2A2448"/><path d="M90 847 Q 92.86 857.14 103 860 Q 92.86 862.86 90 873 Q 87.14 862.86 77 860 Q 87.14 857.14 90 847 Z" fill="#2A2448"/><path d="M1010 999 Q 1013.52 1011.48 1026 1015 Q 1013.52 1018.52 1010 1031 Q 1006.48 1018.52 994 1015 Q 1006.48 1011.48 1010 999 Z" fill="#2A2448"/><path d="M1440 981 Q 1441.98 988.02 1449 990 Q 1441.98 991.98 1440 999 Q 1438.02 991.98 1431 990 Q 1438.02 988.02 1440 981 Z" fill="#2A2448"/><path d="M130 110 Q 132.2 117.8 140 120 Q 132.2 122.2 130 130 Q 127.8 122.2 120 120 Q 127.8 117.8 130 110 Z" fill="#2A2448"/><g transform="translate(520 1010) rotate(40) scale(20)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g><g transform="translate(1505 1000) rotate(-20) scale(22)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g><g transform="translate(1800 640) rotate(200) scale(24)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g><g transform="translate(160 420) rotate(120) scale(18)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g></svg>
<div class="anima" style="--i:0;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:108px;top:78px;width:360px;height:396px;background:#EFDDFF"><img src="{IC['palcos']}" alt="Ícone: caixa de som em mandala" style="width:302px;height:302px"></div><div class="anima" style="--i:1;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:108px;top:522px;width:360px;height:480px;background:#FFEDC7"><img src="{IC['camping']}" alt="Ícone: barraca em mandala" style="width:302px;height:302px"></div><div class="anima" style="--i:2;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:516px;top:78px;width:360px;height:648px;background:#D3F1EA"><img src="{IC['mapa']}" alt="Ícone: pin de mapa em mandala" style="width:302px;height:302px"></div><div class="anima" style="--i:3;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:516px;top:774px;width:360px;height:228px;background:#E1DBFF"><img src="{IC['lineup']}" alt="Ícone: nota musical em mandala" style="width:192px;height:192px"></div><div class="anima" style="--i:4;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:1380px;top:78px;width:432px;height:444px;background:#FFE1D6"><img src="{IC['amigos']}" alt="Ícone: duas pessoas em mandala" style="width:363px;height:363px"></div><div class="anima" style="--i:5;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:1380px;top:570px;width:432px;height:432px;background:#EFDDFF"><img src="{IC['levar']}" alt="Ícone: mochila em mandala" style="width:363px;height:363px"></div>
<div class="anima" style="--i:2;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;background:#FFFFFF;left:924px;top:78px;width:408px;height:924px;flex-direction:column;gap:56px"><img src="{MANDALA}" alt="Logo do FestOff: mandala que aponta" style="width:360px;height:360px"><img src="{NOME}" alt="FestOff" style="width:330px;height:74px;object-fit:contain"></div>
</section>'''
def feat(id,ic,palavra,cor,tela,alt,escuro,extra=''):
  return f'''<section id="{id}" lang="pt-BR" data-transition="fade" {'class="escuro" style="padding:80px 128px"' if escuro else 'style="background:#FFFFFF;padding:80px 128px"'}>
<div style="display:flex;align-items:center;justify-content:center;gap:110px;height:100%">
<div style="display:flex;flex-direction:column;gap:56px;width:640px">
{tile(ic,420,330,'',0)}
<h1 class="anima {cor}" style="--i:1;font-size:130px;line-height:.98">{palavra}</h1>
</div>
{extra}{fone(tela,TINT[ic],alt)}
</div>
</section>'''
S['f-lineup']=feat('f-lineup','lineup','line-up','roxo','prog','Tela Minha programação com AJJA tocando agora',False)
S['f-mapa']=feat('f-mapa','mapa','mapa','agua','mapa','Mapa do festival com foto aérea e ponto do GPS',True,extra=fone('rota','#E1DBFF','Mapa da região com o caminho recomendado',330,3).replace('padding:44px','padding:36px'))
S['f-amigos']=feat('f-amigos','amigos','amigos','laranja','amigos','Mapa com a posição da amiga Liz',False)
S['f-gastos']=feat('f-gastos','pulseira','gastos','sol','gastos','Tela Gastos com saldo de R$ 73',True)
S['f-levar']=feat('f-levar','levar','o que levar','magenta','levar','Tela O que levar com 14 de 27 itens',False)
S['f-guia']=feat('f-guia','sol','guia','sol','guia','Tela Guia rápido do festival',True)
S['video']=f'''<section id="video" lang="pt-BR" data-transition="fade" class="escuro">
<div style="display:flex;align-items:center;justify-content:center;gap:110px;height:100%">
<div style="display:flex;flex-direction:column;gap:56px;width:640px">
{tile('palcos',380,300,'',0)}
<h1 class="anima magenta" style="--i:1;font-size:130px">vídeo</h1>
</div>
<div class="tile anima" style="--i:2;background:#EFDDFF;padding:44px;flex:none"><img src="/_blob/09e3fc15e33e5c51bb3eabb14c3f5449" data-video="/_blob/77a2aeeb585611a050c405b0f241186b" data-video-sound="on" data-video-loop="off" data-video-start="click" alt="Vídeo de demonstração do FestOff" style="width:440px;height:782px;border-radius:44px"></div>
</div>
</section>'''
def card(ic,t,i):
  return f'<div class="anima" style="--i:{i};flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:40px;text-align:center">{tile(ic,340,260,"",i)}<h3 style="font-size:44px">{t}</h3></div>'
S['samsara']=f'''<section id="samsara" lang="pt-BR" data-transition="fade" style="background:#FFFFFF">
<div style="display:flex;flex-direction:column;justify-content:center;height:100%;gap:80px">
<h2 class="anima" style="text-align:center">pra <span class="magenta">Samsara</span></h2>
<div style="display:flex;gap:48px">
{card('mapa','menos gente perdida',1)}
{card('lineup','a marca no celular de todo mundo',2)}
{card('palcos','espaço pra patrocinador',3)}
{card('amigos','relatório de uso',4)}
</div>
</div>
</section>'''
S['investimento']=f'''<section id="investimento" lang="pt-BR" data-transition="fade" class="escuro">
<div style="display:flex;align-items:center;justify-content:center;gap:120px;height:100%">
<div style="display:flex;flex-direction:column;gap:10px">
<p class="anima magenta" style="font-size:360px;font-weight:800;line-height:.9;letter-spacing:-12px">R$ 1</p>
<h2 class="anima" style="--i:1;font-size:80px">por ingresso</h2>
</div>
<div class="tile anima" style="--i:2;background:#FFFFFF;width:620px;padding:60px;flex-direction:column;align-items:stretch;gap:34px;color:var(--tinta)">
<div style="display:flex;justify-content:space-between"><p>3 mil pessoas</p><p><b>R$ 3.000</b></p></div>
<div style="display:flex;justify-content:space-between"><p>4 mil pessoas</p><p><b>R$ 4.000</b></p></div>
<div style="display:flex;justify-content:space-between"><p>5 mil pessoas</p><p><b>R$ 5.000</b></p></div>
<p class="nota">mínimo de R$ 3.000</p>
</div>
</div>
</section>'''
def chip(cor,t,i):
  return f'<div class="tile anima" style="--i:{i};background:{cor};padding:30px 44px"><h3 style="font-size:40px">{t}</h3></div>'
S['fundador']=f'''<section id="fundador" lang="pt-BR" data-transition="fade" style="background:#FFFFFF">
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:56px">
<div class="anima" style="display:flex;align-items:center;gap:50px"><p class="agua" style="font-size:340px;font-weight:800;line-height:.9;letter-spacing:-10px">1º</p><h2 style="font-size:96px">festival<br>parceiro</h2></div>
<div style="display:flex;gap:28px">
{chip('#E1DBFF','app oficial',1)}
{chip('#FFE1D6','depoimento',2)}
{chip('#D3F1EA','números de uso',3)}
</div>
</div>
</section>'''
def passo(d,cor,t,tint,i):
  return f'<div class="tile anima" style="--i:{i};flex:1 1 0;min-width:0;background:{tint};flex-direction:column;align-items:flex-start;justify-content:flex-start;padding:44px 32px;gap:22px;height:400px;color:var(--tinta)"><h3 style="font-size:52px;line-height:1.05">{d}</h3><p style="font-size:30px;line-height:1.3">{t}</p></div>'
S['passos']=f'''<section id="passos" lang="pt-BR" data-transition="fade" class="escuro">
<div style="display:flex;flex-direction:column;justify-content:center;height:100%;gap:70px">
<h2 class="anima">até a <span class="agua">festa</span></h2>
<div style="display:flex;gap:24px">
{passo('6/01','magenta','sim','#EFDDFF',1)}
{passo('8/01','roxo','line-up, mapa e logo','#E1DBFF',2)}
{passo('12/01','agua','app pronto','#D3F1EA',3)}
{passo('13/01','sol','divulgação','#FFEDC7',4)}
{passo('16/01','laranja','festa','#FFE1D6',5)}
{passo('24/01','magenta','relatório','#EFDDFF',6)}
</div>
</div>
</section>'''
S['fim']=f'''<section id="fim" lang="pt-BR" style="background:#FFFFFF">
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:44px;text-align:center">
<img class="anima" src="{MANDALA}" alt="Logo do FestOff: mandala que aponta" style="width:380px;height:380px">
<img class="anima" src="{NOME}" alt="FestOff" style="--i:1;width:520px;height:116px;object-fit:contain">
<h2 class="anima" style="--i:2;font-size:84px">bora?</h2>
<p class="sub anima" style="--i:3;font-size:36px">[seu nome] · [seu WhatsApp]</p>
</div>
</section>'''
open(D+'deck.css','w').write(css)
for k,v in S.items(): open(D+'slides/'+k+'.html','w').write(v+'\n')
idx=json.load(open('/tmp/claude-0/s/626381018869/scratchpad/claude-0/a/00000000-0000-0000-0000-000000000000/scratchpad/artifact-files/d7b73d73-f455-4872-a04d-9cbb95bffb85/project/deck.json'))
idx['order']=list(S.keys())
idx['sections']={"s1":{"description":"O problema e a solução.","start":"cover"},"s2":{"description":"O app por dentro, uma parte por slide.","start":"f-lineup"},"s3":{"description":"O que a Samsara ganha.","start":"samsara"},"s4":{"description":"Investimento, parceiro fundador e prazos.","start":"investimento"}}
json.dump(idx,open(D+'deck.json','w'),ensure_ascii=False)
for old in ['programacao','mapa','amigos','funciona']:
  f=D+'slides/'+old+'.html'
  if os.path.exists(f): os.remove(f)
print(list(S.keys()))
