import sys, json, os
sys.path.insert(0, os.path.dirname(__file__))
from lib import *
OUT=sys.argv[1]
notas={}
import re
for f in os.listdir(OUT):
    m=re.search(r'<aside>(.*?)</aside>', open(os.path.join(OUT,f)).read(), re.S)
    if m: notas[f[:-5]]=m.group(1)
def salva(id, inner, html, label='', escuro=False, nota=None, trans=''):
    P[0]=id
    s=svg(inner(), label)
    cls=' class="escuro"' if escuro else ''
    open(f'{OUT}/{id}.html','w').write(f'<section id="{id}"{cls}{trans}>\n{s}\n{html}\n<aside>{nota or notas.get(id,"")}</aside>\n</section>\n')
def tit(txt, size, cor, extra=''): return f'<h2 style="font-size:{size}px; color:{cor}; {extra}">{txt}</h2>'
def rot(txt,cor): return f'<p class="rotulo" style="color:{cor};">{txt}</p>'
def par(txt,size,cor,extra=''): return f'<p style="font-size:{size}px; line-height:1.35; color:{cor}; {extra}">{txt}</p>'

# 1 CAPA
def capa():
    return (fundo(FUN,seed=1,n=10)+foto(1150,110,330,860,DETALHE,pos='xMidYMid')
            +tile(1520,110,290,400,BER)+at(1640,345,0.62,gramofone(),flut=2)
            +tile(1520,550,290,420,OLI)+at(1665,790,0.75,sururu_aberto(),flut=4)
            +at(1500,985,0.55,folhas()))
salva('cover',capa,
  T(128,150,960,rot('Publicidade e Propaganda · UNIMA Afya',MAL),i=0)
 +T(128,215,1000,tit('do mangue<br>alagoano<br><b>ao Grammy Latino</b>',92,BER),i=1)
 +T(128,530,920,par('uma análise publicitária do processo criativo da estilista <b>Rúbia Safira</b> na produção do vestido feito com cascas de sururu',38,AME),i=2)
 +T(1150,990,700,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',20,MAL))
 +T(128,830,980,par('Glória Stephany · Ian Moura · Laura Simões · Nayanne Araújo<br>Orientadora: Prof.ª Esp. Amanda Karla Rocha Silva · Maceió, 2026',28,AME)),
  'Foto do detalhe das cascas no vestido; ilustrações de gramofone e sururu aberto', trans=' data-transition="fade"',
  nota=notas.get('cover'))

# 2 MOSAICO
def mosaico():
    return (fundo(FUN,seed=2,n=8)+tile(250,150,300,330,MAL)+at(395,320,1,megafone(),flut=0)
            +tile(250,520,300,400,OLI)+at(400,720,1,sururu_aberto(),flut=2)
            +tile(590,150,300,540,LIL)+at(745,470,1,maquina(),flut=4)
            +tile(590,730,300,190,LOD)+at(740,925,1,folhas())
            +foto(930,150,340,770,LATERAL)
            +tile(1310,150,360,370,BER)+at(1540,330,1,gramofone(),flut=1)
            +tile(1310,560,360,360,LIL)+at(1490,780,1,balde(),flut=3))
salva('mosaico',mosaico,T(930,935,500,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',18,MAL)),'Mosaico: megafone, sururu aberto, máquina de costura, folhas do mangue, foto do vestido, gramofone e balde de cascas',
  nota='Slide de abertura: o sururu, a publicidade, a máquina de costura da avó, o vestido, o Grammy, os baldes de Fernão Velho e o mangue.')

# 3 OBJETO
def objeto():
    return (fundo(BER,False,seed=3)+tile(800,120,560,840,AME)+foto(830,150,500,560,FRENTE,24,'xMidYMin')
            +tile(1410,300,400,660,MAL)+foto(1435,325,350,390,MARINA,24,'xMidYMin'))
salva('objeto',objeto,
  T(128,200,600,rot('O objeto',LIL),i=0)
 +T(128,280,620,tit('um vestido,<br><b>um palco</b>',120,PER),i=1)
 +T(128,690,600,par('Um produto de moda autoral, criado em Maceió, que ganhou um palco internacional.',36,LIL),i=2)
 +T(850,725,470,par('<b style="font-size:44px;">Joyce Alane</b><br>Grammy Latino 2025<br><span style="font-weight:600;">objeto central</span><br><span style="font-size:20px;">Foto: Gshow (2025), Divulgação/@mariapaulafreire</span>',30,PER))
 +T(1440,730,350,par('<b style="font-size:34px;">Marina Candia</b><br>TikTok Awards 2024<br><span style="font-weight:600;">antecedente (outra peça)</span><br><span style="font-size:18px;">Foto: Instagram @marinajhc e @saifii.br (2024)</span>',24,PER)),
  'Fotos: Joyce Alane com o vestido de cascas e Marina Candia com peça da Saifi', escuro=True)

# 4 PERGUNTA
def pergunta():
    return fundo(AME,False,seed=4)+foto(1420,120,380,560,DETALHE)+at(1700,930,0.5,interrog(LIL),flut=1)
salva('pergunta',pergunta,
  T(128,140,1200,rot('Pergunta de pesquisa',LIL),i=0)
 +T(128,220,1180,par('Como a criação e a circulação pública do vestido de cascas de sururu articulam referências ao sururu e à cultura alagoana na comunicação da peça e da <b>marca Saifi</b>?',56,PER,'line-height:1.25; font-weight:300;'),i=1)
 +T(1420,690,380,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',18,LIL))
 +T(128,780,1250,par('<b>Objetivos:</b> contextualizar · descrever a peça · examinar como as fontes apresentaram o vestido · interpretar os sentidos',32,LIL),i=2),
  'Ilustração: ponto de interrogação com uma casca de sururu no lugar do ponto', escuro=True)

# 5 JUSTIFICATIVA
def just():
    return (fundo(FUN,seed=5)+foto(1460,70,330,280,FRENTE,28,'xMidYMin')+tile(128,390,520,440,MAL)+at(388,610,1.05,megafone(),flut=0)
            +tile(700,390,520,440,OLI)+at(960,610,1.1,folha_ciclo(),flut=2)
            +tile(1272,390,520,440,AME)+at(1532,650,0.95,farol(),flut=4))
salva('justificativa',just,
  T(128,130,1300,tit('por que <b>esta peça?</b>',110,BER),i=0)
 +T(128,850,520,par('<b>Comunicação</b><br>uma roupa que comunica',34,BER))
 +T(700,850,520,par('<b>Sustentabilidade</b><br>Fletcher; Grose (2011)',34,BER))
 +T(1272,850,520,par('<b>Território</b><br>a lagoa e Alagoas',34,BER))
 +T(1460,355,340,par('Foto: Gshow (2025)',18,MAL))
 +T(128,990,1660,par('Foco: como a peça comunica a marca Saifi.',28,MAL)),
  'Ilustrações: megafone, folha com setas de reaproveitamento e farol')

# 6 TEORIA
def teoria():
    return (fundo(BER,False,seed=6)+foto(128,330,520,460,DETALHE,34,'xMidYMid')
            +tile(700,330,520,460,LOD)+at(960,580,1.0,espelho(),flut=2)
            +tile(1272,330,520,460,MAL)+at(1520,560,1.05,chave(),flut=4))
salva('teoria',teoria,
  T(128,120,1600,tit('três <b>leituras</b>',110,PER),i=0)
 +T(128,820,520,par('<b style="font-size:42px;">Barthes</b><br>a moda produz sentido: peça, imagem e texto',30,LIL))
 +T(128,1000,1000,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',18,LIL))
 +T(700,820,520,par('<b style="font-size:42px;">Hall</b><br>identidade como “celebração móvel”',30,LIL))
 +T(1272,820,520,par('<b style="font-size:42px;">Eco</b><br>o sentido depende do código e do contexto',30,LIL)),
  'Ilustrações: cabide com cascas, espelho e chave', escuro=True)

# 7 MÉTODO
def metodo():
    return (fundo(FUN,seed=7)+tile(128,120,560,840,LIL)+at(380,720,1.0,jornal(PER,MAL),rot=-8)+at(430,450,1.45,lupa(),flut=1))
_itens=[('Pesquisa bibliográfica','Barthes · Hall · Eco · Gil'),
 ('Consulta ao acervo','biblioteca do UNIMA Afya'),
 ('Análise documental','matérias, fotos e posts'),
 ('Levantamento em portais','Gshow · TNH1 · Latin Grammy'),
 ('Análise de redes sociais','perfis @saifii.br e @rubiasafiraa'),
 ('Entrevista semiestruturada','com a estilista Rúbia Safira'),
 ('Checagem de fontes','datas, créditos e links'),
 ('TCCs de referência','trabalhos aprovados do curso')]
salva('metodo',metodo,
  T(760,110,1040,tit('como <b>fizemos</b>',100,BER),i=0)
 +T(760,250,1040,'<div style="display:flex; gap:14px; flex-wrap:wrap;">'+''.join(f'<span style="background:{c}; color:{PER}; border-radius:40px; padding:8px 26px; font-size:28px; font-weight:600;">{w}</span>' for w,c in (('qualitativa',AME),('exploratória',MAL),('descritiva',OLI)))+'</div>'+par('Gil (2008)',24,MAL,'margin-top:10px;'),i=1)
 +T(760,400,1040,'<div style="display:grid; grid-template-columns:1fr 1fr; gap:18px 26px;">'+''.join(f'<div style="background:{[AME,MAL,OLI,BER][k%4]}; border-radius:22px; padding:16px 22px;"><div style="font-size:29px; font-weight:700; color:{PER}; line-height:1.15;">{t}</div><div style="font-size:21px; color:{PER}; opacity:0.85; margin-top:4px;">{d}</div></div>' for k,(t,d) in enumerate(_itens))+'</div>',i=2),
  'Ilustração: lupa sobre um jornal; oito procedimentos da pesquisa')

# 8 CORPUS
def corpus():
    o=fundo(LOD,False,seed=8)
    itens=[(balao(LIL,AME),AME),(celular(),LIL),(jornal(PER,MAL),MAL),(jornal(PER,OLI),AME),(gramofone(),BER)]
    for k,(ic,c) in enumerate(itens):
        x=128+k*340
        if k==1: o+=foto(x,300,300,420,MARINA,34,'xMidYMin'); continue
        if k==2: o+=foto(x,300,300,420,FRENTE,34,'xMidYMin'); continue
        o+=tile(x,300,300,420,c)+at(x+150+(30 if k==4 else 0),520,0.85 if k!=4 else 0.62,ic,flut=k)
    return o
cap=['<b>Entrevista</b><br>2 dez. 2026','<b>Instagram</b><br>@marinajhc + @saifii.br<br>17 dez. 2024','<b>Gshow</b><br>14 nov. 2025','<b>TNH1</b><br>14 nov. 2025','<b>Latin Grammy</b><br>2025']
salva('corpus',corpus,
T(128,1000,1700,par('Fotos: Instagram @marinajhc e @saifii.br (2024) · Gshow (2025), Divulgação/@mariapaulafreire',18,LIL))
 +  T(128,120,1600,tit('o <b>corpus</b>',110,PER),i=0)
 +''.join(T(128+k*340,750,300,par(c,28,PER)) for k,c in enumerate(cap)),
  'Balão de fala, foto do post de Marina Candia, foto do Gshow, jornal e gramofone', escuro=True)

# 9 PEÇA
def peca():
    return (fundo(FUN,seed=9)+tile(128,420,400,520,LIL)+at(328,720,1.2,balde(),flut=0)
            +f'<path d="M420 400 C 470 260 560 240 640 280" fill="none" stroke="{MAL}" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/><path d="M626 254 L 664 288 L 616 300 Z" fill="{MAL}"/>'
            +foto(660,110,400,860,LATERAL,34,'xMidYMid'))
salva('peca',peca,
  T(128,110,520,tit('processo<br><b>criativo</b>',72,BER),i=0)
 +T(1140,120,660,par('<b style="font-size:120px; line-height:1;">7 dias</b><br>de produção',36,AME),i=1)
 +T(1140,360,660,par('<b style="font-size:120px; line-height:1;">3 dias</b><br>colando casca por casca',36,AME),i=2)
 +T(1140,600,660,par('<b style="font-size:72px; line-height:1.1;">guarda-chuva</b><br>a inspiração do design',36,AME),i=3)
 +T(660,985,420,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',18,MAL))
 +T(1140,830,660,par('Cascas de Fernão Velho, vindas de dona Cláudia, marisqueira do Vergel · tecido zibeline (Safira, 2026)',26,MAL)),
  'Ilustração de balde cheio de cascas e foto lateral do vestido')

# 10 SIGNO
def signo():
    o=fundo_foto(AME,MAOS,0.80,seed=10)
    for k,(ic,s,c) in enumerate(((balde(7),0.9,LIL),(maquina(),0.85,MAL),(gramofone(),0.62,BER))):
        x=128+k*580
        o+=(foto(x,260,480,420,FRENTE,34,'xMidYMin') if k==2 else tile(x,260,480,420,c)+at(x+240,480,s,ic,flut=k*2))
        if k<2: o+=f'<path d="M{x+500} 470 L {x+560} 470" stroke="{LIL}" stroke-width="10" stroke-linecap="round"/><path d="M{x+552} 450 L {x+574} 470 L {x+552} 490 Z" fill="{LIL}"/>'
    return o+tile(128,830,130,170,LIL,24)+at(193,915,0.5,ampulheta())
salva('signo',signo,
  T(128,100,1600,tit('o sururu como <b>signo</b>',100,PER),i=0)
 +''.join(T(128+k*580,715,480,par(f'<b>{a}</b>',40,PER,'text-align:center;')) for k,a in enumerate(('cotidiano da lagoa','ateliê','tapete vermelho')))
 +T(708,690,1060,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',18,LIL,'text-align:right;'))
 +T(128,1035,1300,par('Foto de fundo: @ricardowolffoto e @forever.yan_ (Instagram @agentetransforma)',18,LIL))
 +T(300,850,1450,par('O primeiro vestido da Rúbia, em forma de <b>ampulheta</b>, falava do tempo de trabalho das marisqueiras (Eco, 2014).',32,LIL)),
  'Linha do tempo: balde de cascas, máquina de costura e foto do vestido no Grammy; ampulheta', escuro=True)

# 11 ORIGEM
def origem():
    o=fundo(MAL,False,seed=11)
    for k,(ic,s,c) in enumerate(((maquina(),0.62,LIL),(megafone(),0.7,AME),(balde(9),0.62,LIL))):
        x=128+k*430; o+=tile(x,560,390,300,c)+at(x+195,710,s,ic,flut=k*1.5)
    return o+foto(1418,90,390,770,RUBIA,34,'xMidYMid')
salva('origem',origem,
  T(128,90,1250,par('a história que a marca conta · <i>storytelling</i> de marca',44,PER),i=0)
 +T(115,150,1700,'<h1 style="font-size:300px; font-weight:800; color:#F4ECF1; letter-spacing:4px; line-height:1;">ORIGEM</h1>',i=1)
 +''.join(T(128+k*430,880,390,par(c,28,PER)) for k,c in enumerate(('a avó costurando “na sua máquina de ferro”','o vendedor gritando “SURURU DO CAPOTE”','os baldes de cascas em Fernão Velho','“uma menina do tabuleiro dos Martins que cria no seu quarto”<br><span style="font-size:20px;">Foto: Instagram @rubiasafiraa (2025)</span>'))),
  'Ilustrações de máquina de costura, megafone e balde; foto da estilista Rúbia Safira', trans=' data-transition="fade"',
  nota=notas.get('origem','')+' Em termos publicitários, é um storytelling de marca: em vez de falar só do produto, a comunicação conta uma história com personagens, lugar e propósito.')

# 12 MACEIÓ
def maceio():
    return (fundo_foto(BER,CANOAS,0.84,seed=12,n=8)+tile(1060,90,760,900,AME)
            +f'<clipPath id="{pid("cm")}"><rect x="1060" y="90" width="760" height="900" rx="34"/></clipPath><g clip-path="url(#{pid("cm")})">'
            +at(1440,880,1,ondas(900,MAL,LIL))+'</g>'
            +at(1440,640,1.15,farol())+at(1170,900,1,coqueiro(320),flut=1)+at(1700,890,0.8,coqueiro(300),flut=3)
            +f'<g class="flutua">{mus(1300,905,24,-90,BER,LIL,3)}</g>'+foto(560,640,440,300,LAGOA,24))
salva('maceio',maceio,
  T(128,150,860,rot('Lagoa Mundaú · Ponta Verde',LIL),i=0)
 +T(128,225,860,tit('maceió<br><b>não é só<br>praia</b>',120,PER),i=1)
 +T(128,640,400,par('“a lagoa que banha nossa cidade também tem história”',40,PER,'font-style:italic;'),i=2)
 +T(128,1035,1300,par('Foto de fundo: @ricardowolffoto (Instagram @agentetransforma)',18,LIL))
 +T(128,880,420,par('Rúbia Safira, 2026',30,LIL))
 +T(560,948,460,par('Foto: Mangue da Lagoa Mundaú. Acervo do Instituto de Pesquisa e Cultura Indígena (IPCI Maceió)',16,LIL)),
  'Ilustração do farol da Ponta Verde, coqueiros e ondas; foto da Lagoa Mundaú', escuro=True)

# 13 VOZES
def vozes():
    o=fundo(FUN,seed=13)
    for k,(x,y,c) in enumerate(((128,300,AME),(980,300,MAL),(128,640,OLI),(980,640,BER))):
        o+=f'<path d="M{x} {y+20} Q {x} {y} {x+20} {y} L {x+792} {y} Q {x+812} {y} {x+812} {y+20} L {x+812} {y+270} Q {x+812} {y+290} {x+792} {y+290} L {x+120} {y+290} L {x+70} {y+330} L {x+80} {y+290} L {x+20} {y+290} Q {x} {y+290} {x} {y+270} Z" fill="{c}"/>'
    for (x,y),b in zip(((128,300),(980,300),(128,640),(980,640)),(RUBIA,MARINA,FRENTE,LATERAL)): o+=foto(x+640,y+30,150,230,b,18,'xMidYMin')
    return o
falas=[('Rúbia · criadora','“Evidenciar o trabalho de mulheres que usam a pesca do Sururu como sua principal fonte de renda”','trabalho'),
       ('Marina · vestiu','“nosso patrimônio imaterial de Alagoas”','patrimônio'),
       ('Gshow · nacional','“Apoia as marisqueiras de Alagoas”','apoio'),
       ('TNH1 · local','“estilista alagoana ganha destaque no Grammy Latino”','reconhecimento')]
salva('vozes',vozes,
  T(128,110,1700,tit('uma peça, <b>quatro vozes</b>',100,BER),i=0)
 +''.join(T(x+40,y+30,590,par(f'<span style="font-size:26px; font-weight:600; letter-spacing:4px; text-transform:uppercase; color:{LIL};">{q}</span><br>{f}<br><b style="font-size:40px;">{s}</b>',30,PER,'line-height:1.3;')) for (x,y),(q,f,s) in zip(((128,300),(980,300),(128,640),(980,640)),falas))
 +T(1300,1040,520,par('Fotos: Instagram @rubiasafiraa (2025) · @marinajhc/@saifii.br (2024) · Gshow (2025)',16,MAL,'text-align:right;'))
 +T(128,1000,1150,par('Como numa campanha, mas <b>sem planejamento da marca</b>.',28,AME)),
  'Quatro balões de fala coloridos')

# 14 CIRCULAÇÃO
def circ():
    o=fundo(LOD,False,seed=14)
    o+=f'<path d="M300 760 C 600 820 760 660 900 620 C 1100 560 1300 380 1580 330" fill="none" stroke="{OL2}" stroke-width="10" stroke-dasharray="4 24" stroke-linecap="round"/>'
    o+=at(300,700,1,pin(LIL,BER),flut=0)+at(900,560,1,pin(MAL,PER),flut=2)+at(1580,270,1,pin(PER,AME),flut=4)
    o+=foto(90,500,170,230,RUBIA,20)+foto(960,280,170,230,MARINA,20,'xMidYMin')+foto(1620,560,190,260,FRENTE,20,'xMidYMin')
    return o
salva('circulacao',circ,
  T(128,100,900,tit('da lagoa<br><b>para o mundo</b>',100,PER),i=0)
 +T(230,800,420,par('<b style="font-size:42px;">Maceió</b><br>Fernão Velho, Vergel e a Lagoa Mundaú',28,PER))
 +T(840,660,440,par('<b style="font-size:42px;">São Paulo</b><br>17 dez. 2024 · Marina Candia no TikTok Awards',28,PER))
 +T(1240,390,560,par('<b style="font-size:42px;">Las Vegas</b><br>nov. 2025 · Joyce Alane no Grammy Latino',28,PER,'text-align:right;'))
 +T(128,1000,800,par('Fotos: Instagram @rubiasafiraa (2025) · @marinajhc e @saifii.br (2024) · Gshow (2025)',18,OL2))
 +T(960,940,860,par('Mídia espontânea: a marca saiu na imprensa sem pagar anúncio. Quem veste funciona como vitrine.',26,PER,'text-align:right;')),
  'Mapa ilustrado com três pinos: Maceió, São Paulo e Las Vegas', escuro=True,
  nota=notas.get('circulacao','')+' Do ponto de vista publicitário, é mídia espontânea: a marca ganhou espaço na imprensa sem comprar anúncio. E quem veste a peça funciona como vitrine da marca, parecido com influenciadores, embora a gente não saiba se houve acordo comercial.')

# 15 RESULTADOS
def result():
    o=fundo(FUN,seed=15)
    for k,(ic,s,c) in enumerate(((balde(11),0.8,LIL),(balao(LIL,AME),0.95,MAL),(casa(),0.95,OLI))):
        x=128+k*572
        o+=(foto(x,330,520,400,RUBIA,34,'xMidYMin') if k==2 else tile(x,330,520,400,c)+at(x+260,540,s,ic,flut=k*2))
        o+=f'<circle cx="{x+60}" cy="{330+60}" r="44" fill="{BER}"/>'
    return o
salva('resultados',result,
T(1272,1000,520,par('Foto: Instagram @rubiasafiraa (2025)',18,MAL))
 +  T(128,110,1600,tit('o que <b>encontramos</b>',110,BER),i=0)
 +''.join(T(128+k*572+60-44,330+60-26,88,par(f'<b>{k+1}</b>',38,PER,'text-align:center;')) for k in range(3))
 +''.join(T(128+k*572,760,520,par(c,34,BER)) for k,c in enumerate(('a casca é <b>ressignificada</b> e vira atributo da marca','cada voz dá um <b>sentido diferente</b>','a história de origem funciona como <b><i>storytelling</i> de marca</b>'))),
  'Balde de cascas, balão de fala e foto da estilista')

# 16 LIMITES
def limites():
    o=fundo_foto(AME,MULHER,0.82,seed=16)+foto(1180,150,620,780,DETALHE)+at(1490,560,1.5,lupa(),flut=1)
    for k in range(3): o+=mus(175,410+k*170,26,30,LIL,PER,3)
    return o
salva('limites',limites,
  T(128,130,1000,tit('os <b>limites</b>',110,PER),i=0)
 +''.join(T(240,375+k*170,900,par(c,40,PER),i=k+1) for k,c in enumerate(('foco na comunicação da peça e da marca','sem dados de vendas, alcance ou redes','entrevista por escrito')))
 +T(1180,945,620,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',18,LIL))
 +T(128,1035,1300,par('Foto de fundo: @ricardowolffoto e @forever.yan_ (Instagram @agentetransforma)',18,LIL))
 +T(128,920,1000,par('Por isso, não afirmamos impacto nem recepção.',30,LIL)),
  'Ilustração: lupa', escuro=True)

# 17 CONCLUSÃO
def concl():
    return fundo_foto(BER,SENADO,0.80,seed=17)+foto(1240,140,580,800,LATERAL)+at(1250,860,0.8,sururu_aberto(),flut=0)
salva('conclusao',concl,
  T(128,140,1000,rot('Considerações finais',LIL),i=0)
 +T(128,230,1060,par('o valor da Saifi está na <b style="font-weight:800;">história de origem</b>',76,PER,'line-height:1.1; font-weight:300;'),i=1)
 +T(128,640,1000,par('mais do que no material: é a narrativa que dá valor à peça quando ela circula.',40,LIL),i=2)
 +T(1240,950,580,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',18,LIL))
 +T(128,790,1000,par('Publicidade não é só anúncio pago: é também a construção de imagem e de sentido em torno de uma marca.',30,PER))
 +T(128,1035,1300,par('Foto de fundo: Senado Notícias (23 abr. 2024)',18,LIL))
 +T(128,920,1000,par('Estudo futuro: medir a recepção da marca pelo público.',30,LIL)),
  'Ilustração: sururu aberto', escuro=True)

# 18 FIM
def fim():
    return (fundo(FUN,seed=18)+tile(1260,110,260,360,MAL)+at(1390,300,0.55,megafone(),flut=0)
            +foto(1560,110,260,560,FRENTE,34,'xMidYMin')
            +tile(1260,510,260,460,OLI)+at(1390,760,0.5,sururu_aberto(),flut=4)
            +tile(1560,710,260,260,LIL)+at(1690,860,0.45,balde(13),flut=1))
salva('fim',fim,
  T(128,140,1000,rot('Obrigado',MAL),i=0)
 +T(128,220,1080,tit('perguntas<b>?</b>',190,BER),i=1)
 +T(128,640,1080,par('Glória Stephany · Ian Moura · Laura Simões · Nayanne Araújo',32,BER,'font-weight:600;'))
 +T(128,900,1080,par('Fotos: Gshow (2025), Divulgação/@mariapaulafreire · Instagram @marinajhc e @saifii.br (2024) · Instagram @rubiasafiraa (2025)',20,MAL))
 +T(128,720,1080,par('Orientadora: Prof.ª Esp. Amanda Karla Rocha Silva<br>Banca: Prof. Dr. Leonardo Fireman de Castro Silva · Prof.ª Dra. Maria Rachel Fiuza',28,AME)),
  'Mosaico de ilustrações: megafone, vestido, sururu aberto e balde')

# ===== SLIDES PUBLICITÁRIOS NOVOS =====
# PRODUTO
def produto():
    return (fundo(FUN,seed=21)+tile(128,300,800,620,LIL)+tile(992,300,800,620,AME)
            +at(1700,170,0.5,sururu_aberto(),flut=1))
salva('produto',produto,
  T(128,110,1400,tit('a peça como <b>produto</b>',96,BER),i=0)
 +T(170,350,700,par('<span class="rotulo" style="color:'+AME+';">Atributos tangíveis</span>',30,BER)+par('• cascas de sururu aplicadas uma a uma<br>• tecido zibeline<br>• silhueta inspirada em um guarda-chuva<br>• bota com casca triturada<br>• 7 dias de produção, com modelista e equipe',34,BER,'margin-top:24px; line-height:1.55;'),i=1)
 +T(1034,350,700,par('<span class="rotulo" style="color:'+LIL+';">Atributos simbólicos</span>',30,PER)+par('• origem alagoana<br>• lagoa e trabalho das mulheres da pesca, na fala da criadora<br>• sustentabilidade<br>• a história de quem cria',34,PER,'margin-top:24px; line-height:1.55;'),i=2)
 +T(128,950,1500,par('Com Barthes: o produto de moda significa junto com a imagem e o texto que circulam sobre ele. Dados: Safira (2026).',26,MAL))
,
  'Dois blocos: atributos tangíveis e simbólicos da peça; ilustração de sururu aberto',
  nota='Aqui olhamos o vestido como um produto. Os atributos tangíveis são os físicos: material, tecido, modelagem, tempo de produção. Os simbólicos são os valores associados: origem alagoana, a lagoa, sustentabilidade e a história da criadora. Na publicidade, é a combinação dos dois que diferencia um produto.')

# CONCEITO DE MARCA (frases da criadora)
def conceito():
    o=fundo(BER,False,seed=22)
    for (x,y,w,h,c) in ((128,300,820,250,AME),(990,300,800,250,MAL),(128,600,820,250,OLI),(990,600,800,250,LOD)):
        o+=tile(x,y,w,h,c)
    return o+at(1790,960,0.4,megafone(),flut=2)
fr=[('“que não fosse só uma roupa bonita mas que tivesse história”','Safira (2026)'),
    ('“quis criar peças que fossem sustentáveis mas sempre colocando meu estilo”','Safira (2026)'),
    ('“aquilo que tá dentro e não pode ser só falado”','Safira (2026)'),
    ('“Usei a casca do sururu para adicionar textura única ao visual”','Safira (2025)')]
salva('conceito',conceito,
  T(128,110,1600,tit('frases que viram <b>conceito de marca</b>',76,PER),i=0)
 +''.join(T(x+40,y+40,w-80,par(f'<span style="font-size:38px; line-height:1.3;">{q}</span><br><span style="font-size:24px; color:{LIL};">{a}</span>',38,PER),i=k+1) for k,((q,a),(x,y,w)) in enumerate(zip(fr,((128,300,820),(990,300,800),(128,600,820),(990,600,800)))))
 +T(128,950,1500,par('Leitura do grupo: a própria criadora produz o discurso da marca: história, estilo autoral, sustentabilidade e expressão.',28,LIL)),
  'Quatro blocos com frases da estilista Rúbia Safira',
  nota='Estas são falas da própria Rúbia, da entrevista e do Instagram. Lidas pela publicidade, funcionam como conceito de marca: história (não é só roupa bonita), posicionamento sustentável e autoral, e a moda como forma de expressão. Quem cria também é a principal porta-voz da marca.')

# POSICIONAMENTO
def posic():
    return fundo(MAL,False,seed=23)+foto(1420,110,380,560,RUBIA,34,'xMidYMid')+tile(128,700,1672,250,AME)
salva('posicionamento',posic,
  T(128,110,1200,par('como a marca se apresenta',30,PER,'letter-spacing:6px; text-transform:uppercase; font-weight:600;'),i=0)
 +T(128,170,1250,tit('<b>posicionamento</b><br>da Saifi',110,PER),i=1)
 +T(128,480,1250,'<div style="display:flex; gap:18px; flex-wrap:wrap;">'+''.join(f'<span style="background:{c}; color:{PER}; border-radius:50px; padding:12px 34px; font-size:38px; font-weight:600;">{w}</span>' for w,c in (('autoral',BER),('patchwork',OLI),('feito à mão',AME),('moda alagoana',LOD)))+'</div>',i=2)
 +T(128,580,1250,par('Bio do perfil @saifii.br no Instagram (4 dez. 2026)',20,PER))
 +T(180,740,1560,par('<b>Diferencial:</b> material incomum + história de origem. É isso que separa a peça de um vestido de festa comum e que a torna notícia.',38,PER,'line-height:1.35;'),i=3)
 +T(1420,680,380,par('Foto: Instagram @rubiasafiraa (2025)',16,PER)),
  'Posicionamento da marca em três etiquetas; foto da estilista',
  nota='Posicionamento é o lugar que a marca ocupa na cabeça do público. Na própria bio do Instagram, a Saifi se apresenta como autoral, patchwork, feito à mão e moda alagoana. A Rúbia também fala em peças sustentáveis com o estilo dela. O diferencial, na nossa leitura, é a combinação de um material incomum com uma história de origem.')

# PONTOS DE CONTATO (mídia própria, compartilhada, espontânea)
def contato():
    o=fundo(FUN,seed=24)
    for k,(ic,s_,c) in enumerate(((celular(),0.8,LIL),(balao(LIL,AME),0.9,MAL),(jornal(PER,MAL),0.8,AME))):
        x=128+k*572
        o+=(foto(x,300,520,380,PERFIL,34,'xMinYMid') if k==0 else tile(x,300,520,380,c)+at(x+260,490,s_,ic,flut=k*1.5))
    return o+tile(128,860,1664,150,NAC,24)
col=[('mídia própria','perfis @saifii.br e @rubiasafiraa no Instagram'),('mídia compartilhada','post de Marina Candia em colaboração com @saifii.br (2024)'),('mídia espontânea','matérias do Gshow e do TNH1 sobre o look do Grammy (2025)')]
salva('contato',contato,
  T(128,110,1600,tit('pontos de <b>contato</b>',100,BER),i=0)
 +''.join(T(128+k*572,700,520,par(f'<b style="font-size:40px;">{a}</b><br>{b}',28,BER),i=k+1) for k,(a,b) in enumerate(col))
 +T(170,880,1580,par('<b>A mídia espontânea vira mídia própria:</b> a Saifi fixa no topo do perfil as aparições no TikTok Awards e no Grammy.<br><b>Mídia paga:</b> nenhuma identificada no corpus.',28,AME,'line-height:1.5;'))
 +T(128,1030,1000,par('Imagem: print do perfil @saifii.br no Instagram (4 dez. 2026)',16,MAL)),
  'Três blocos: mídia própria (print do perfil da Saifi), compartilhada (balão) e espontânea (jornal)',
  nota='Classificamos onde a marca aparece. Mídia própria são os perfis da marca e da criadora; o perfil da Saifi fixa no topo os posts do TikTok Awards e do Grammy, ou seja, a marca reaproveita a mídia espontânea como prova no próprio perfil. Mídia compartilhada é o post da Marina feito em colaboração com a marca. Mídia espontânea são as matérias do Gshow e do TNH1, que a marca não pagou, até onde sabemos. Não encontramos mídia paga no corpus.')

# APRENDIZADOS PARA A PUBLICIDADE
def aprend():
    o=fundo(LOD,False,seed=25)
    for k,(ic,s_) in enumerate(((casa(),0.55),(jornal(PER,MAL),0.5),(balao(LIL,AME),0.55))):
        y=300+k*230; o+=tile(128,y,200,200,OLI)+at(228,y+100,s_,ic,flut=k*2)
    return o+foto(1460,300,340,660,FRENTE,34,'xMidYMin')
ap=[('A origem é diferencial','uma história com pessoa, bairro e memória dá ao produto um valor que vai além do material.'),
    ('Material incomum vira pauta','a novidade do produto, num evento grande, gera mídia espontânea sem anúncio.'),
    ('A marca não controla todos os sentidos','cada voz destaca um valor; a comunicação é construída também por quem veste e por quem noticia.')]
salva('aprendizados',aprend,
  T(128,110,1500,tit('o que o caso ensina <b>à publicidade</b>',84,PER),i=0)
 +''.join(T(370,310+k*230,1040,par(f'<b style="font-size:40px;">{a}</b><br>{b}',30,PER),i=k+1) for k,(a,b) in enumerate(ap))
 +T(1460,970,360,par('Foto: Gshow (2025), Divulgação/@mariapaulafreire',16,OL2)),
  'Três aprendizados com ícones de casa, jornal e balão; foto do vestido',
  nota='Fechando a análise, três aprendizados para a publicidade. Primeiro, a história de origem funciona como diferencial. Segundo, um material incomum num evento de grande audiência vira pauta e gera mídia espontânea. Terceiro, a marca não controla todos os sentidos: quem veste e quem noticia também constroem a comunicação.')

# A CRIADORA COMO PORTA-VOZ
def portavoz():
    return (fundo(BER,False,seed=26)+foto(128,290,760,360,PRUBIA,28,'xMidYMid')+foto(128,680,760,150,DESTAQ,24,'xMidYMid')
            +tile(960,290,832,250,AME)+tile(960,570,832,260,LOD))
salva('portavoz',portavoz,
  T(128,110,1600,tit('a criadora como <b>porta-voz</b>',96,PER),i=0)
 +T(1000,320,760,par('<b style="font-size:46px;">Ela assina a marca</b><br>na bio, se apresenta como estilista, artesã e produtora de moda e diretora criativa da marca',30,PER,'line-height:1.35;'),i=1)
 +T(1000,600,760,par('<b style="font-size:46px;">Comunicação coordenada</b><br>o perfil dela e o da Saifi fixam no topo os mesmos posts do Grammy e das cascas',30,PER,'line-height:1.35;'),i=2)
 +T(128,850,760,par('Print do perfil @rubiasafiraa no Instagram (4 dez. 2026). Destaques: Grammy, Na mídia, TikTok Awards.',20,LIL))
 +T(960,860,832,par('<b>Leitura do grupo:</b> a marca se apoia na imagem da criadora (<i>personal branding</i>). Os destaques do perfil funcionam como portfólio.',28,PER,'line-height:1.4;'),i=3),
  'Print do perfil da estilista e dois blocos sobre a criadora como porta-voz da marca',
  nota='Na bio, a Rúbia se apresenta como estilista, artesã e produtora de moda e diretora criativa da marca. O perfil dela e o da Saifi deixam fixados os mesmos posts, do Grammy e das cascas, o que mostra uma comunicação coordenada. Os destaques reúnem Grammy, Na mídia e TikTok Awards, como um portfólio. Para a publicidade, isso é personal branding: a marca se apoia na figura de quem cria.')

# ===== ROTEIRO E DIVISÓRIAS POR PESSOA =====
from falas import PARTES, FALAS
CORP=[AME,OLI,MAL,BER]
ICP=[lambda: megafone(), lambda: livros(), lambda: maquina(), lambda: gramofone()]
def roteiro():
    o=fundo(FUN,seed=30)
    for k in range(4):
        x=128+k*420; o+=tile(x,330,380,560,CORP[k])+at(x+190,520,0.55,ICP[k](),flut=k*1.5)
    return o
salva('roteiro',roteiro,
  T(128,110,1600,tit('como vamos <b>apresentar</b>',100,BER),i=0)
 +''.join(T(128+k*420+30,650,320,par(f'<b style="font-size:60px; line-height:1;">0{k+1}</b><br><b style="font-size:32px;">{t}</b><br>{n}',26,PER,'line-height:1.35;'),i=k+1) for k,(n,t,d,ids) in enumerate(PARTES))
 +T(128,940,1600,par('Quatro partes, cerca de 5 minutos cada.',28,MAL)),
  'Quatro blocos com as partes da apresentação e quem apresenta cada uma')
def divisoria(k):
    n,t,d,ids=PARTES[k]; cor=CORP[k]
    def f():
        return fundo(cor,False,seed=40+k)+tile(1180,180,620,720,PER if k!=3 else AME)+at(1490,540,1.3,ICP[k](),flut=1)
    salva(f'parte{k+1}',f,
      T(128,170,1000,par(f'parte 0{k+1}',34,PER,'letter-spacing:8px; text-transform:uppercase; font-weight:600;'),i=0)
     +T(110,230,1000,f'<h1 style="font-size:300px; font-weight:800; color:{PER}; line-height:1; letter-spacing:-6px;">0{k+1}</h1>',i=1)
     +T(128,560,1000,tit(['','<b>teoria</b> e método','a <b>peça</b> e a <b>marca</b>','<b>circulação</b> e resultados'][k],84,PER),i=2)
     +T(128,770,1000,par(d,32,LIL if cor!=MAL else PER),i=3)
     +T(128,880,1000,par(f'<b>{n}</b>',40,PER),i=4),
      f'Abertura da parte {k+1}: {t}, com {n}', escuro=True, trans=' data-transition="fade"')
for k in (1,2,3): divisoria(k)
# falas completas nas anotações
import re as _re
for _id,_txt in FALAS.items():
    _p=f'{OUT}/{_id}.html'
    if os.path.exists(_p):
        _h=open(_p).read(); _h=_re.sub(r'<aside>.*?</aside>','<aside>'+_txt.replace('\\','\\\\')+'</aside>',_h,flags=_re.S); open(_p,'w').write(_h)

print('ok')
