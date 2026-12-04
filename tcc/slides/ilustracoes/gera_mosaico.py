import math, random, sys
random.seed(7)
BER='#2E1C2C'; AME='#5C3456'; MAL='#8E6585'; LIL='#C9A9C1'; PER='#F4ECF1'; LOD='#4E4A2A'; OLI='#7D7845'; OL2='#A39D63'; FUN='#E9DFE2'; NAC='#DCCAD6'
MUS="M0 -1 C 0.45 -0.85 0.55 -0.1 0.42 0.55 C 0.32 0.95 0.05 1.05 -0.15 0.95 C -0.42 0.75 -0.45 0.1 -0.3 -0.45 C -0.22 -0.8 -0.1 -0.98 0 -1 Z"
def mus(x,y,s,r,fill=BER,sheen=MAL,w=2):
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({r:.1f}) scale({s:.2f})">'
            f'<path d="{MUS}" fill="{fill}"/>'
            f'<path d="M -0.05 -0.72 C 0.14 -0.3 0.2 0.2 0.1 0.62" fill="none" stroke="{sheen}" stroke-width="{w}" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>')
def tile(x,y,w,h,c): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="34" fill="{c}"/>'
o=[]
o.append(f'''<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0" role="img" aria-label="Mosaico de ilustrações: sururu aberto, megafone, máquina de costura, vestido de cascas, gramofone, balde de cascas e folhas do mangue">
<defs>
<filter id="grao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.11  0 0 0 0 0.17  0 0 0 0.9 -0.38" result="a"/>
<feComposite in="a" in2="SourceGraphic" operator="in" result="ga"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ga"/></feMerge></filter>
<linearGradient id="nacar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{PER}"/><stop offset="0.55" stop-color="{LIL}"/><stop offset="1" stop-color="{MAL}"/></linearGradient>
<linearGradient id="nacar2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{PER}"/><stop offset="0.6" stop-color="{NAC}"/><stop offset="1" stop-color="{MAL}"/></linearGradient>
</defs>
<rect width="1920" height="1080" fill="{FUN}"/>
<g filter="url(#grao)">''')
# blocos
o += [tile(250,150,300,330,MAL), tile(250,520,300,400,OLI), tile(590,150,300,540,LIL), tile(590,730,300,190,LOD),
      tile(930,150,340,770,AME), tile(1310,150,360,370,BER), tile(1310,560,360,360,LIL)]
# A: megafone
o.append(f'''<g transform="translate(395 320) rotate(-14)">
<path d="M-100 -26 L 60 -88 L 60 88 L -100 26 Z" fill="{BER}"/>
<path d="M-40 -49 L -40 49" stroke="{LIL}" stroke-width="10"/><path d="M5 -66 L 5 66" stroke="{LIL}" stroke-width="10"/>
<rect x="-128" y="-30" width="34" height="60" rx="10" fill="{AME}"/>
<ellipse cx="60" cy="0" rx="22" ry="90" fill="{PER}"/><ellipse cx="62" cy="0" rx="12" ry="70" fill="{LIL}"/>
<path d="M-70 24 L -78 70 C -80 82 -64 86 -60 74 L -46 30" fill="{AME}"/>
<g fill="none" stroke="{PER}" stroke-width="9" stroke-linecap="round"><path d="M110 -50 C 130 -20 130 20 110 50"/><path d="M140 -80 C 172 -30 172 30 140 80"/><path d="M170 -105 C 212 -40 212 40 170 105"/></g></g>''')
# B: sururu aberto
half="M0 0 C 30 10 62 80 64 150 C 66 205 40 238 8 240 C -28 240 -50 200 -48 150 C -45 85 -25 20 0 0 Z"
inner="M0 18 C 24 28 48 88 50 150 C 51 196 32 222 8 224 C -20 224 -36 192 -34 150 C -32 92 -18 36 0 18 Z"
for ang,g in ((-24,'nacar'),(24,'nacar2')):
    o.append(f'<g transform="translate(400 600) rotate({ang})"><path d="{half}" fill="{BER}"/><path d="{inner}" fill="url(#{g})"/>'
             f'<path d="M8 50 C 24 100 30 160 18 205" fill="none" stroke="{PER}" stroke-width="6" stroke-linecap="round" opacity="0.8"/></g>')
o.append(f'<circle cx="400" cy="602" r="12" fill="{AME}"/>')
o.append(mus(315,880,26,-60,BER,LIL)+mus(490,872,22,55,AME,LIL))
# C: máquina de costura
o.append(f'''<g transform="translate(745 470)">
<rect x="-140" y="100" width="280" height="44" rx="10" fill="{OLI}"/><rect x="-140" y="136" width="280" height="10" fill="{LOD}"/>
<rect x="-130" y="76" width="260" height="30" rx="8" fill="{BER}"/>
<rect x="40" y="-120" width="62" height="200" rx="18" fill="{BER}"/>
<rect x="-128" y="-130" width="230" height="58" rx="26" fill="{BER}"/>
<rect x="-128" y="-90" width="40" height="80" rx="8" fill="{BER}"/>
<path d="M-108 -10 L -108 60" stroke="{PER}" stroke-width="5" stroke-linecap="round"/>
<circle cx="118" cy="-70" r="46" fill="{AME}"/><circle cx="118" cy="-70" r="34" fill="none" stroke="{LIL}" stroke-width="6"/>
<path d="M118 -104 L 118 -36 M 84 -70 L 152 -70" stroke="{LIL}" stroke-width="5"/><circle cx="118" cy="-70" r="9" fill="{PER}"/>
<rect x="-20" y="-168" width="26" height="38" rx="6" fill="{MAL}"/><path d="M-7 -168 L -7 -178" stroke="{BER}" stroke-width="6"/>
<path d="M-7 -150 C -40 -150 -70 -140 -100 -128" fill="none" stroke="{PER}" stroke-width="3"/>
<g fill="none" stroke="{LIL}" stroke-width="4" stroke-linecap="round">
<path d="M-90 -102 C -80 -116 -60 -116 -56 -102 C -52 -90 -66 -86 -70 -96"/><path d="M-30 -102 C -20 -116 0 -116 4 -102 C 8 -90 -6 -86 -10 -96"/>
<path d="M30 -102 C 40 -116 60 -116 64 -102"/><path d="M55 -40 C 70 -30 70 -10 55 0 C 70 10 70 30 55 40"/></g>
<circle cx="-75" cy="-100" r="3" fill="{PER}"/><circle cx="72" cy="-60" r="4" fill="{PER}"/><circle cx="72" cy="40" r="4" fill="{PER}"/></g>''')
# D: folhas do mangue saindo do bloco
for ang,l,c in ((-62,150,OL2),(-40,190,OLI),(-18,230,OL2),(0,250,OLI),(18,225,OL2),(40,195,OLI),(62,150,OL2),(-28,150,LIL),(28,150,LIL)):
    o.append(f'<g transform="translate(740 925) rotate({ang})"><path d="M0 0 C -26 -{l*0.4:.0f} -22 -{l*0.8:.0f} 0 -{l} C 22 -{l*0.8:.0f} 26 -{l*0.4:.0f} 0 0 Z" fill="{c}"/>'
             f'<path d="M0 -6 L 0 -{l-14}" stroke="{LOD}" stroke-width="3"/></g>')
# E: vestido guarda-chuva com cascas
cx=1100
saia=f"M{cx-55} 470 L {cx+55} 470 L {cx+205} 770 Q {cx+170} 800 {cx+130} 778 Q {cx+90} 812 {cx+45} 786 Q {cx} 818 {cx-45} 786 Q {cx-90} 812 {cx-130} 778 Q {cx-170} 800 {cx-205} 770 Z"
corpo=f"M{cx-62} 300 C {cx-30} 288 {cx+30} 288 {cx+62} 300 L {cx+55} 470 L {cx-55} 470 Z"
o.append(f'<path d="M{cx} 210 L {cx} 250" stroke="{LIL}" stroke-width="16" stroke-linecap="round"/><circle cx="{cx}" cy="196" r="16" fill="{LIL}"/>')
o.append(f'<path d="M{cx-92} 318 C {cx-90} 262 {cx-40} 250 {cx} 250 C {cx+40} 250 {cx+90} 262 {cx+92} 318 Z" fill="{NAC}"/>')
o.append(f'<path d="M{cx} 800 L {cx} 880 M {cx-70} 900 L {cx} 870 L {cx+70} 900" stroke="{LIL}" stroke-width="12" stroke-linecap="round" fill="none"/>')
o.append(f'<clipPath id="cvest"><path d="{saia}"/><path d="{corpo}"/></clipPath>')
o.append(f'<path d="{saia}" fill="{BER}"/><path d="{corpo}" fill="{BER}"/>')
o.append('<g clip-path="url(#cvest)">')
y=290; row=0
while y<830:
    step=26
    off=(row%2)*step/2
    x=cx-230+off
    while x<cx+240:
        o.append(mus(x,y,13,180+random.uniform(-14,14),random.choice([AME,AME,MAL,BER]),LIL,2))
        x+=step
    y+=21; row+=1
o.append('</g>')
for k in (-2,-1,0,1,2):
    o.append(f'<path d="M{cx+k*12} 472 L {cx+k*88} 790" stroke="{LIL}" stroke-width="3" opacity="0.55"/>')
o.append(f'<path d="M{cx-58} 470 L {cx+58} 470" stroke="{PER}" stroke-width="8" stroke-linecap="round"/>')
# F: gramofone
o.append(f'''<g transform="translate(1440 390)">
<rect x="-90" y="30" width="200" height="90" rx="12" fill="{AME}"/><rect x="-90" y="30" width="200" height="16" rx="6" fill="{MAL}"/>
<rect x="-60" y="64" width="140" height="34" rx="6" fill="none" stroke="{LIL}" stroke-width="4"/>
<ellipse cx="10" cy="30" rx="88" ry="14" fill="{BER}" stroke="{LIL}" stroke-width="4"/><ellipse cx="10" cy="30" rx="12" ry="4" fill="{PER}"/>
<path d="M60 26 L 60 -40 C 60 -70 80 -90 110 -110" fill="none" stroke="{LIL}" stroke-width="14" stroke-linecap="round"/>
<path d="M100 -106 C 128 -150 146 -220 154 -276 L 296 -134 C 236 -130 160 -116 116 -88 Z" fill="{LIL}"/>
<path d="M108 -100 C 150 -170 190 -230 220 -250 M 112 -94 C 180 -140 230 -170 270 -180" stroke="{MAL}" stroke-width="4" fill="none" opacity="0.7"/>
<ellipse cx="225" cy="-205" rx="102" ry="40" transform="rotate(46 225 -205)" fill="{PER}"/>
<ellipse cx="232" cy="-212" rx="78" ry="26" transform="rotate(46 232 -212)" fill="{MAL}"/>
<path d="M-6 30 L 60 2" stroke="{PER}" stroke-width="5" stroke-linecap="round"/></g>''')
# G: balde de cascas
o.append(f'''<g transform="translate(1490 780)">
<path d="M-115 -70 C -110 -170 110 -170 115 -70" fill="none" stroke="{LOD}" stroke-width="8"/>''')
for i in range(26):
    a=random.uniform(-1,1); o.append(mus(a*92, -62-random.uniform(0,58)*(1-abs(a)*0.6), random.uniform(20,26), random.uniform(0,360), random.choice([BER,AME,BER]), LIL, 3))
o.append(f'''<path d="M-110 -70 L 110 -70 L 86 110 L -86 110 Z" fill="{OLI}"/>
<path d="M-112 -70 L 112 -70" stroke="{OL2}" stroke-width="16" stroke-linecap="round"/>
<path d="M-100 20 L 100 20" stroke="{LOD}" stroke-width="8"/><path d="M-95 60 L 95 60" stroke="{LOD}" stroke-width="8" opacity="0.6"/></g>''')
o.append(mus(1690,880,24,40,AME,LIL,3)+mus(1300,905,22,-70,BER,LIL,3))
o.append('</g></svg>')
svg='\n'.join(o)
open(sys.argv[1],'w').write(f'''<section id="mosaico" class="claro" style="background:{FUN};">
{svg}
<aside>Slide de transição com as ilustrações do trabalho: o sururu, a publicidade, a máquina de costura da avó, o vestido, o Grammy, os baldes de Fernão Velho e o mangue.</aside>
</section>
''')
