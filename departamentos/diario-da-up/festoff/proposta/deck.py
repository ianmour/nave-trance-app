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
.roxo{color:var(--roxo);} .magenta{color:var(--magenta);} .agua{color:var(--agua);} .sol{color:var(--sol);} .laranja{color:var(--laranja);}
@keyframes sobe{from{opacity:0;transform:translateY(24px);}to{opacity:1;transform:translateY(0);}}
.anima{animation:sobe 600ms ease-out both;animation-delay:calc(var(--i,0) * 130ms);}
'''
S={}
S['cover']=f'''<section id="cover" lang="pt-BR" data-transition="fade">
<div class="linha">
<div class="col" style="gap:44px">
<div class="anima" style="display:flex;align-items:center;gap:36px"><img src="{MANDALA}" alt="Logo do FestOff: mandala colorida que aponta, como rosa dos ventos" style="width:200px;height:200px"><img src="{NOME}" alt="FestOff" style="width:560px;height:125px;object-fit:contain"></div>
<h1 class="anima" style="--i:1">um app da <span class="magenta">Samsara</span> pra usar lá dentro, <span class="roxo">sem precisar de sinal</span></h1>
<p class="rotulo anima" style="--i:2">proposta · 16 e 17 de janeiro de 2027</p>
</div>
<div class="bloco fone anima" style="--i:2"><img src="{TL['sam_inicio']}" alt="Tela inicial do FestOff com a arte da Samsara Leave"></div>
</div>
</section>'''
S['problema']=f'''<section id="problema" lang="pt-BR" data-transition="fade">
<div class="linha">
<div class="bloco anima" style="width:560px;height:560px;display:flex;align-items:center;justify-content:center;flex:none"><img src="{IC['semsinal']}" alt="Ícone: sinal de celular riscado" style="width:420px;height:420px"></div>
<div class="col">
<p class="rotulo anima" style="--i:1">o que acontece hoje</p>
<h1 class="anima" style="--i:2">lá dentro quase ninguém <span class="laranja">tem sinal</span></h1>
<p class="sub anima" style="--i:3">Aí a pessoa não sabe quem tá tocando, se perde no caminho e não acha mais a galera.</p>
</div>
</div>
</section>'''
S['solucao']=f'''<section id="solucao" lang="pt-BR" data-transition="fade">
<div class="linha">
<div class="col">
<p class="rotulo anima">como funciona</p>
<h1 class="anima" style="--i:1">a pessoa baixa <span class="agua">antes de sair de casa</span></h1>
<p class="sub anima" style="--i:2">Abre pelo link ou pelo QR Code e salva no celular. Lá dentro, tudo funciona offline.</p>
</div>
<div class="bloco fone anima" style="--i:2"><img src="{TL['sam_meus']}" alt="Tela da Samsara Leave no FestOff com o botão de baixar concluído"></div>
</div>
</section>'''
S['icones']=f'''<section id="icones" lang="pt-BR" data-transition="fade" style="background:#0E0B1C;padding:0;position:relative;overflow:hidden">
<svg style="position:absolute;inset:0" viewBox="0 0 1920 1080"><path d="M1810 181 Q 1813.08 191.92 1824 195 Q 1813.08 198.08 1810 209 Q 1806.92 198.08 1796 195 Q 1806.92 191.92 1810 181 Z" fill="#2A2448"/><path d="M90 847 Q 92.86 857.14 103 860 Q 92.86 862.86 90 873 Q 87.14 862.86 77 860 Q 87.14 857.14 90 847 Z" fill="#2A2448"/><path d="M1010 999 Q 1013.52 1011.48 1026 1015 Q 1013.52 1018.52 1010 1031 Q 1006.48 1018.52 994 1015 Q 1006.48 1011.48 1010 999 Z" fill="#2A2448"/><path d="M1440 981 Q 1441.98 988.02 1449 990 Q 1441.98 991.98 1440 999 Q 1438.02 991.98 1431 990 Q 1438.02 988.02 1440 981 Z" fill="#2A2448"/><path d="M130 110 Q 132.2 117.8 140 120 Q 132.2 122.2 130 130 Q 127.8 122.2 120 120 Q 127.8 117.8 130 110 Z" fill="#2A2448"/><g transform="translate(520 1010) rotate(40) scale(20)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g><g transform="translate(1505 1000) rotate(-20) scale(22)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g><g transform="translate(1800 640) rotate(200) scale(24)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g><g transform="translate(160 420) rotate(120) scale(18)"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="#231E3D"/></g></svg>
<div class="anima" style="--i:0;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:108px;top:78px;width:360px;height:396px;background:#EFDDFF"><img src="{IC['palcos']}" alt="Ícone: caixa de som em mandala" style="width:302px;height:302px"></div><div class="anima" style="--i:1;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:108px;top:522px;width:360px;height:480px;background:#FFEDC7"><img src="{IC['camping']}" alt="Ícone: barraca em mandala" style="width:302px;height:302px"></div><div class="anima" style="--i:2;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:516px;top:78px;width:360px;height:648px;background:#D3F1EA"><img src="{IC['mapa']}" alt="Ícone: pin de mapa em mandala" style="width:302px;height:302px"></div><div class="anima" style="--i:3;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:516px;top:774px;width:360px;height:228px;background:#E1DBFF"><img src="{IC['lineup']}" alt="Ícone: nota musical em mandala" style="width:192px;height:192px"></div><div class="anima" style="--i:4;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:1380px;top:78px;width:432px;height:444px;background:#FFE1D6"><img src="{IC['amigos']}" alt="Ícone: duas pessoas em mandala" style="width:363px;height:363px"></div><div class="anima" style="--i:5;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;left:1380px;top:570px;width:432px;height:432px;background:#EFDDFF"><img src="{IC['levar']}" alt="Ícone: mochila em mandala" style="width:363px;height:363px"></div>
<div class="anima" style="--i:2;position:absolute;border-radius:40px;box-shadow:0 18px 40px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;background:#FFFFFF;left:924px;top:78px;width:408px;height:924px;flex-direction:column;gap:56px"><img src="{MANDALA}" alt="Logo do FestOff: mandala que aponta" style="width:360px;height:360px"><img src="{NOME}" alt="FestOff" style="width:330px;height:74px;object-fit:contain"></div>
</section>'''
def feat(id,num,rot,ic,ic_alt,titulo,sub,tela,tela_alt,nota=True,extra=''):
  return f'''<section id="{id}" lang="pt-BR" data-transition="fade">
<div class="linha">
<div class="col">
<div class="bloco icone anima"><img src="{IC[ic]}" alt="{ic_alt}"></div>
<p class="rotulo anima" style="--i:1">{num} · {rot}</p>
<h2 class="anima" style="--i:2">{titulo}</h2>
<p class="sub anima" style="--i:3">{sub}</p>
{'<p class="nota anima" style="--i:4">Telas de exemplo: FestOff montado com os dados da UP 19.</p>' if nota else ''}
</div>
{extra}<div class="bloco fone anima" style="--i:2"><img src="{TL[tela]}" alt="{tela_alt}"></div>
</div>
</section>'''
S['f-lineup']=feat('f-lineup','01','line-up','lineup','Ícone: nota musical em mandala','a programação <span class="magenta">no bolso</span>','Você marca os sets que quer ver e o celular avisa antes de começar.','prog','Tela Minha programação com AJJA tocando agora')
S['f-mapa']=feat('f-mapa','02','mapa','mapa','Ícone: pin de mapa com mandala','mapa que funciona <span class="roxo">offline</span>','Mostra onde você tá pelo GPS e o melhor caminho até a festa.','mapa','Mapa do festival com foto aérea e ponto do GPS',extra=f'<div class="bloco fone anima" style="--i:3;width:400px"><img src="{TL["rota"]}" alt="Mapa da região com o caminho recomendado" style="width:330px;height:714px"></div>')
S['f-amigos']=feat('f-amigos','03','amigos','amigos','Ícone: duas pessoas em mandala','cadê a <span class="agua">galera</span>?','Os amigos do seu grupo aparecem no mapa.','amigos','Mapa com a posição da amiga Liz')
S['f-gastos']=feat('f-gastos','04','gastos','pulseira','Ícone: pulseira com mandala','quanto sobrou <span class="laranja">na pulseira</span>','Anota cada compra e mostra o saldo na hora.','gastos','Tela Gastos com saldo de R$ 73')
S['f-levar']=feat('f-levar','05','o que levar','levar','Ícone: mochila em mandala','o que <span class="sol">levar</span>','Uma lista pra marcar enquanto arruma a mochila.','levar','Tela O que levar com 14 de 27 itens')
S['f-guia']=feat('f-guia','06','guia','sol','Ícone: meia mandala nascendo como sol','as informações <span class="roxo">do festival</span>','Regras, horário do pôr do sol e tábua de maré, tudo salvo no celular.','guia','Tela Guia rápido do festival')
S['video']=f'''<section id="video" lang="pt-BR" data-transition="fade">
<div class="linha">
<div class="col">
<div class="bloco icone anima"><img src="{IC['palcos']}" alt="Ícone: caixa de som com mandala"></div>
<p class="rotulo anima" style="--i:1">vídeo</p>
<h2 class="anima" style="--i:2">o app <span class="magenta">rodando de verdade</span></h2>
<p class="sub anima" style="--i:3">Um minuto passando por cada parte.</p>
</div>
<div class="bloco fone anima" style="--i:2"><img src="/_blob/09e3fc15e33e5c51bb3eabb14c3f5449" data-video="/_blob/77a2aeeb585611a050c405b0f241186b" data-video-sound="on" data-video-loop="off" data-video-start="click" alt="Vídeo de demonstração do FestOff" style="width:400px;height:712px;border-radius:40px"></div>
</div>
</section>'''
def card(ic,alt,t):
  return f'<div class="bloco" style="flex:1 1 0;min-width:0;padding:44px;display:flex;flex-direction:column;align-items:center;gap:28px;text-align:center"><img src="{IC[ic]}" alt="{alt}" style="width:200px;height:200px"><h3>{t}</h3></div>'
S['samsara']=f'''<section id="samsara" lang="pt-BR" data-transition="fade">
<p class="rotulo anima">pra Samsara</p>
<h2 class="anima" style="--i:1;margin:14px 0 56px">o que muda <span class="magenta">pra vocês</span></h2>
<div class="anima" style="--i:2;display:flex;gap:36px">
{card('mapa','Ícone: pin de mapa','menos gente perdida pedindo ajuda')}
{card('lineup','Ícone: nota musical','a cara da Samsara no celular do público')}
{card('palcos','Ícone: caixa de som','espaço pra patrocinador')}
{card('amigos','Ícone: duas pessoas','relatório de uso depois da festa')}
</div>
</section>'''
S['investimento']=f'''<section id="investimento" lang="pt-BR" data-transition="fade">
<div class="linha">
<div class="col">
<p class="rotulo anima">investimento</p>
<p class="anima" style="--i:1;font-size:240px;font-weight:800;line-height:1;letter-spacing:-6px"><span class="roxo">R$ 1</span></p>
<h3 class="anima" style="--i:2;font-size:52px">por ingresso vendido</h3>
<p class="sub anima" style="--i:3">Com mínimo de R$ 3.000. Dá pra embutir no valor do ingresso.</p>
</div>
<div class="bloco anima" style="--i:2;width:640px;padding:56px;display:flex;flex-direction:column;gap:30px;flex:none">
<div style="display:flex;justify-content:space-between"><p>até 3 mil pessoas</p><p><b>R$ 3.000</b></p></div>
<div style="display:flex;justify-content:space-between"><p>4 mil pessoas</p><p><b>R$ 4.000</b></p></div>
<div style="display:flex;justify-content:space-between"><p>5 mil pessoas</p><p><b>R$ 5.000</b></p></div>
<p class="nota">Número de ingressos informado pela plataforma de vendas.</p>
</div>
</div>
</section>'''
def mini(n,cor,t):
  return f'<div class="bloco" style="flex:1 1 0;min-width:0;padding:56px;display:flex;flex-direction:column;gap:28px"><p style="font-size:140px;font-weight:800;line-height:1" class="{cor}">{n}</p><h3 style="font-size:44px">{t}</h3></div>'
S['fundador']=f'''<section id="fundador" lang="pt-BR" data-transition="fade">
<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%"><div><p class="rotulo anima">primeiro parceiro</p>
<h2 class="anima" style="--i:1;margin-top:14px">a Samsara seria <span class="agua">o primeiro festival</span> com o FestOff</h2></div>
<div class="anima" style="--i:2;display:flex;gap:36px">
{mini('1','magenta','divulgar como app oficial')}
{mini('2','roxo','um depoimento depois da festa')}
{mini('3','laranja','poder mostrar os números pra outros festivais')}
</div>
<p class="sub anima" style="--i:3">Pagamento: 50% na confirmação e 50% até 7 dias depois do festival.</p>
</div>
</section>'''
def passo(d,cor,t):
  return f'<div class="bloco" style="flex:1 1 0;min-width:0;padding:44px 30px;display:flex;flex-direction:column;gap:22px;height:380px;box-sizing:border-box"><h3 class="{cor}" style="font-size:46px">{d}</h3><p style="font-size:32px;line-height:1.3">{t}</p></div>'
S['passos']=f'''<section id="passos" lang="pt-BR" data-transition="fade">
<div style="display:flex;flex-direction:column;justify-content:space-between;height:100%"><div><p class="rotulo anima">prazos</p>
<h2 class="anima" style="--i:1;margin-top:14px">do sim <span class="roxo">até a festa</span></h2></div>
<div class="anima" style="--i:2;display:flex;gap:24px">
{passo('até 6/01','magenta','confirmação da parceria')}
{passo('até 8/01','roxo','line-up, mapa e logo')}
{passo('12/01','agua','app pronto para testar')}
{passo('13 a 15/01','sol','divulgação do link')}
{passo('16 e 17/01','laranja','Samsara com FestOff')}
{passo('até 24/01','magenta','números de uso')}
</div>
<p class="sub anima" style="--i:3">O app fica pronto 10 dias depois do sim.</p>
</div>
</section>'''
S['fim']=f'''<section id="fim" lang="pt-BR">
<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:40px;text-align:center">
<img class="anima" src="{MANDALA}" alt="Logo do FestOff: mandala que aponta" style="width:300px;height:300px">
<img class="anima" src="{NOME}" alt="FestOff" style="--i:1;width:520px;height:116px;object-fit:contain">
<h2 class="anima" style="--i:2;font-size:72px">bora levar o FestOff pra <span class="magenta">Samsara</span>?</h2>
<p class="sub anima" style="--i:3;font-size:36px">[seu nome] · [seu WhatsApp]</p>
</div>
</section>'''
for k in ['cover','f-mapa','f-levar','video','investimento','fim']:
  S[k]=S[k].replace('<section ','<section class="escuro" ',1)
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
