import math, sys
BER='#3A2238'; AME='#6A3A60'; MAL='#9C7393'; LIL='#D3B6CA'; LOD='#6B6638'; OLC='#B9B27A'; PER='#F4ECF1'; FUN='#F2EAE8'
cores={'ber':BER,'ame':AME,'mal':MAL,'lil':LIL,'lod':LOD,'olc':OLC,'per':PER}
defs=[]; body=[]; gid=[0]
for k,c in cores.items():
    defs.append(f'''<filter id="d-{k}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="{len(defs)+2}" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1" result="na"/>
<feComposite in="SourceAlpha" in2="na" operator="arithmetic" k2="1" k3="-1" k4="0.5" result="d"/>
<feComponentTransfer in="d" result="t"><feFuncA type="linear" slope="40" intercept="-20"/></feComponentTransfer>
<feFlood flood-color="{c}"/><feComposite in2="t" operator="in"/></filter>''')
defs.append('''<filter id="grao" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="9" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.4 1.1" result="w"/>
<feComposite in="w" in2="SourceGraphic" operator="in" result="wa"/><feComponentTransfer in="wa" result="wb"><feFuncA type="linear" slope="0.35"/></feComponentTransfer>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="wb"/></feMerge></filter>''')
def forma(d, base, topo=None, ang=90, tag='path', extra=''):
    """forma chapada + degradê pontilhado de outra cor"""
    el = f'<{tag} {d} fill="{cores[base]}" {extra}/>'
    out=[el]
    if topo:
        gid[0]+=1; g=f'g{gid[0]}'
        r=math.radians(ang); x2=0.5+0.5*math.cos(r); y2=0.5+0.5*math.sin(r)
        defs.append(f'<linearGradient id="{g}" x1="{1-x2:.2f}" y1="{1-y2:.2f}" x2="{x2:.2f}" y2="{y2:.2f}"><stop offset="0" stop-color="#000" stop-opacity="0.95"/><stop offset="1" stop-color="#000" stop-opacity="0.05"/></linearGradient>')
        out.append(f'<{tag} {d} fill="url(#{g})" filter="url(#d-{topo})" {extra}/>')
    body.append('<g filter="url(#grao)">'+''.join(out)+'</g>')
# R1 onda (lagoa)
w='M900 115 '+' '.join(f'Q {900+i*60+30} {115+(-30 if i%2==0 else 30)} {900+(i+1)*60} 115' for i in range(10))
body.append(f'<path d="{w}" fill="none" stroke="{MAL}" stroke-width="30" stroke-linecap="round" filter="url(#grao)"/>')
body.append(f'<path d="{w}" fill="none" stroke="{LIL}" stroke-width="12" stroke-linecap="round" opacity="0.7" transform="translate(0 -6)"/>')
forma('d="M1540 150 A 70 70 0 0 1 1680 150 L 1640 150 A 30 30 0 0 0 1580 150 Z"','olc','mal',90)
forma('d="M1715 60 L 1840 60 A 62 62 0 0 1 1715 60 Z M1747 60 A 30 30 0 0 0 1808 60 Z"','ber',None,extra='fill-rule="evenodd"')
# R2 farol (raios)
cx,cy=1015,300
raios=' '.join(f'M {cx+95*math.cos(a):.0f} {cy+95*math.sin(a):.0f} L {cx+128*math.cos(a):.0f} {cy+128*math.sin(a):.0f}' for a in [i*math.pi/7 for i in range(14)])
body.append(f'<path d="{raios}" stroke="{AME}" stroke-width="16" filter="url(#grao)"/>')
forma(f'cx="{cx}" cy="{cy}" r="82"','ame','ber',45,tag='circle')
def est4(x,y,r,k=0.22): return f'd="M{x} {y-r} Q {x+r*k} {y-r*k} {x+r} {y} Q {x+r*k} {y+r*k} {x} {y+r} Q {x-r*k} {y+r*k} {x-r} {y} Q {x-r*k} {y-r*k} {x} {y-r} Z"'
forma(est4(1170,215,34),'ame'); forma(est4(1190,330,28),'mal','olc',90)
# triângulos (mangue / raízes)
forma('d="M1250 175 L 1440 175 L 1345 340 Z"','olc','mal',60)
forma('d="M1650 175 L 1840 175 L 1745 340 Z"','olc','mal',120)
forma('d="M1400 175 L 1690 175 L 1545 400 Z"','mal','lil',90)
# saia guarda-chuva (babados)
forma('d="M1250 420 L 1840 420 C 1840 470 1810 500 1790 505 A 100 75 0 0 1 1600 505 A 100 75 0 0 1 1440 505 A 100 75 0 0 1 1300 505 C 1270 495 1250 470 1250 420 Z"','ber','ame',90)
# S de meios-anéis
forma('d="M900 600 A 120 120 0 0 1 1140 600 L 1080 600 A 60 60 0 0 0 960 600 Z"','mal','olc',0, extra='transform="translate(0 -60)"')
forma('d="M1010 620 L 1070 620 A 60 60 0 0 0 1190 620 L 1250 620 A 120 120 0 0 1 1010 620 Z"','mal','lil',180, extra='transform="translate(-100 0)"')
# estrela 8 pontas
pts=[]
for i in range(16):
    a=i*math.pi/8-math.pi/2; r=90 if i%2==0 else 42
    pts.append(f'{1255+r*math.cos(a):.0f} {650+r*math.sin(a):.0f}')
forma('d="M'+' L '.join(pts)+' Z"','ame','olc',90)
# linha com laço (costura)
body.append(f'<path d="M1380 600 C 1480 560 1640 560 1700 610 C 1760 660 1720 760 1650 740 C 1580 720 1620 620 1700 610 C 1760 600 1800 580 1830 560" fill="none" stroke="{MAL}" stroke-width="34" stroke-linecap="round" filter="url(#grao)"/>')
body.append(f'<path d="M1395 590 C 1480 556 1600 556 1660 580" fill="none" stroke="{LIL}" stroke-width="10" stroke-linecap="round" opacity="0.8"/>')
# grade 3x3 de cascas (sururu)
for i in range(3):
    for j in range(3):
        x=945+i*86; y=815+j*80
        forma(f'cx="{x}" cy="{y}" rx="40" ry="36" transform="rotate(-30 {x} {y})"','ber','ame',90,tag='ellipse')
        body.append(f'<path d="M{x-16} {y+14} Q {x} {y-6} {x+18} {y-18}" stroke="{LIL}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>')
# ampulheta (primeiro vestido)
forma('d="M1200 760 L 1540 760 A 170 130 0 0 1 1200 760 Z"','lod','olc',90)
forma('d="M1200 1020 L 1540 1020 A 170 130 0 0 0 1200 1020 Z"','lod','olc',270)
# arcos laterais
forma('d="M1600 760 A 70 70 0 0 1 1600 900 L 1600 870 A 40 40 0 0 0 1600 790 Z"','olc','lil',0)
forma('d="M1600 900 A 60 60 0 0 1 1600 1020 L 1600 990 A 30 30 0 0 0 1600 930 Z"','mal')
# farol de raios pequeno
cx,cy=1765,950
raios=' '.join(f'M {cx+18*math.cos(a):.0f} {cy+18*math.sin(a):.0f} L {cx+68*math.cos(a):.0f} {cy+68*math.sin(a):.0f}' for a in [i*math.pi/12 for i in range(24)])
body.append(f'<path d="{raios}" stroke="{BER}" stroke-width="7" filter="url(#grao)"/><circle cx="{cx}" cy="{cy}" r="24" fill="{BER}"/>')
svg=(f'<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0" aria-hidden="true"><defs>{"".join(defs)}</defs>'
     +''.join(body)+'</svg>')
open(sys.argv[1],'w').write(f'''<section id="geometrico" class="claro" style="background:{FUN};">
{svg}
<div class="frente" style="justify-content:center; width:700px;">
<p class="rotulo" style="color:{MAL};">Análise · A peça</p>
<h2 style="font-size:130px; text-transform:none; color:{BER}; letter-spacing:-3px; line-height:0.95;">do balde<br><b style="font-weight:800;">ao Grammy</b></h2>
<p style="font-size:38px; color:{AME}; margin-top:40px; line-height:1.35;">Fernão Velho · 7 dias de produção · casca por casca</p>
</div>
<aside>Teste de estilo com formas geométricas e textura granulada nas cores da casca do sururu.</aside>
</section>''')
