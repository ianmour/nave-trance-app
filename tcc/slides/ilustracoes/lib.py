import math, random
BER='#2E1C2C'; AME='#5C3456'; MAL='#8E6585'; LIL='#C9A9C1'; PER='#F4ECF1'; LOD='#4E4A2A'; OLI='#7D7845'; OL2='#A39D63'; FUN='#E9DFE2'; NAC='#DCCAD6'
P=['x']
def pid(n): return f'{P[0]}-{n}'
MUS="M0 -1 C 0.45 -0.85 0.55 -0.1 0.42 0.55 C 0.32 0.95 0.05 1.05 -0.15 0.95 C -0.42 0.75 -0.45 0.1 -0.3 -0.45 C -0.22 -0.8 -0.1 -0.98 0 -1 Z"
def mus(x,y,s,r,fill=BER,sheen=MAL,w=2):
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({r:.1f}) scale({s:.2f})"><path d="{MUS}" fill="{fill}"/>'
            f'<path d="M -0.05 -0.72 C 0.14 -0.3 0.2 0.2 0.1 0.62" fill="none" stroke="{sheen}" stroke-width="{w}" stroke-linecap="round" vector-effect="non-scaling-stroke"/></g>')
def tile(x,y,w,h,c,rx=34): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{c}"/>'
def at(x,y,s,inner,rot=0,flut=None):
    g=f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">{inner}</g>'
    if flut is not None: g=f'<g class="flutua" style="animation-delay:-{flut}s">{g}</g>'
    return g
def est4(x,y,r,c,k=0.22): return f'<path d="M{x} {y-r} Q {x+r*k} {y-r*k} {x+r} {y} Q {x+r*k} {y+r*k} {x} {y+r} Q {x-r*k} {y+r*k} {x-r} {y} Q {x-r*k} {y-r*k} {x} {y-r} Z" fill="{c}"/>'
def defs():
    return f'''<defs>
<filter id="{pid('grao')}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.18  0 0 0 0 0.11  0 0 0 0 0.17  0 0 0 0.9 -0.38" result="a"/>
<feComposite in="a" in2="SourceGraphic" operator="in" result="ga"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ga"/></feMerge></filter>
<linearGradient id="{pid('nacar')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{PER}"/><stop offset="0.55" stop-color="{LIL}"/><stop offset="1" stop-color="{MAL}"/></linearGradient>
<linearGradient id="{pid('nacar2')}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{PER}"/><stop offset="0.6" stop-color="{NAC}"/><stop offset="1" stop-color="{MAL}"/></linearGradient>
</defs>'''
# ---------- ícones (centrados em 0,0; ~ 300 de altura) ----------
def megafone():
    return f'''<g transform="rotate(-14)"><path d="M-100 -26 L 60 -88 L 60 88 L -100 26 Z" fill="{BER}"/>
<path d="M-40 -49 L -40 49" stroke="{LIL}" stroke-width="10"/><path d="M5 -66 L 5 66" stroke="{LIL}" stroke-width="10"/>
<rect x="-128" y="-30" width="34" height="60" rx="10" fill="{AME}"/><ellipse cx="60" cy="0" rx="22" ry="90" fill="{PER}"/><ellipse cx="62" cy="0" rx="12" ry="70" fill="{LIL}"/>
<path d="M-70 24 L -78 70 C -80 82 -64 86 -60 74 L -46 30" fill="{AME}"/>
<g fill="none" stroke="{PER}" stroke-width="9" stroke-linecap="round"><path d="M110 -50 C 130 -20 130 20 110 50"/><path d="M140 -80 C 172 -30 172 30 140 80"/></g></g>'''
def sururu_aberto():
    half="M0 0 C 30 10 62 80 64 150 C 66 205 40 238 8 240 C -28 240 -50 200 -48 150 C -45 85 -25 20 0 0 Z"
    inner="M0 18 C 24 28 48 88 50 150 C 51 196 32 222 8 224 C -20 224 -36 192 -34 150 C -32 92 -18 36 0 18 Z"
    o=''
    for ang,g in ((-24,'nacar'),(24,'nacar2')):
        o+=(f'<g transform="translate(0 -120) rotate({ang})"><path d="{half}" fill="{BER}"/><path d="{inner}" fill="url(#{pid(g)})"/>'
            f'<path d="M8 50 C 24 100 30 160 18 205" fill="none" stroke="{PER}" stroke-width="6" stroke-linecap="round" opacity="0.8"/></g>')
    return o+f'<circle cx="0" cy="-118" r="12" fill="{AME}"/>'
def maquina():
    return f'''<rect x="-140" y="100" width="280" height="44" rx="10" fill="{OLI}"/><rect x="-140" y="136" width="280" height="10" fill="{LOD}"/>
<rect x="-130" y="76" width="260" height="30" rx="8" fill="{BER}"/><rect x="40" y="-120" width="62" height="200" rx="18" fill="{BER}"/>
<rect x="-128" y="-130" width="230" height="58" rx="26" fill="{BER}"/><rect x="-128" y="-90" width="40" height="80" rx="8" fill="{BER}"/>
<path d="M-108 -10 L -108 60" stroke="{PER}" stroke-width="5" stroke-linecap="round"/>
<circle cx="118" cy="-70" r="46" fill="{AME}"/><circle cx="118" cy="-70" r="34" fill="none" stroke="{LIL}" stroke-width="6"/>
<path d="M118 -104 L 118 -36 M 84 -70 L 152 -70" stroke="{LIL}" stroke-width="5"/><circle cx="118" cy="-70" r="9" fill="{PER}"/>
<rect x="-20" y="-168" width="26" height="38" rx="6" fill="{MAL}"/><path d="M-7 -168 L -7 -178" stroke="{BER}" stroke-width="6"/>
<path d="M-7 -150 C -40 -150 -70 -140 -100 -128" fill="none" stroke="{PER}" stroke-width="3"/>
<g fill="none" stroke="{LIL}" stroke-width="4" stroke-linecap="round"><path d="M-90 -102 C -80 -116 -60 -116 -56 -102 C -52 -90 -66 -86 -70 -96"/><path d="M-30 -102 C -20 -116 0 -116 4 -102 C 8 -90 -6 -86 -10 -96"/><path d="M55 -40 C 70 -30 70 -10 55 0 C 70 10 70 30 55 40"/></g>'''
def folhas(c1=OL2,c2=OLI,c3=LIL,vein=LOD):
    o=''
    for ang,l,c in ((-62,150,c1),(-40,190,c2),(-18,230,c1),(0,250,c2),(18,225,c1),(40,195,c2),(62,150,c1),(-28,150,c3),(28,150,c3)):
        o+=(f'<g transform="rotate({ang})"><path d="M0 0 C -26 -{l*0.4:.0f} -22 -{l*0.8:.0f} 0 -{l} C 22 -{l*0.8:.0f} 26 -{l*0.4:.0f} 0 0 Z" fill="{c}"/>'
            f'<path d="M0 -6 L 0 -{l-14}" stroke="{vein}" stroke-width="3"/></g>')
    return o
def vestido(seed=3):
    rnd=random.Random(seed); cx=0; Y=-540
    saia=f"M-55 {470+Y} L 55 {470+Y} L 205 {770+Y} Q 170 {800+Y} 130 {778+Y} Q 90 {812+Y} 45 {786+Y} Q 0 {818+Y} -45 {786+Y} Q -90 {812+Y} -130 {778+Y} Q -170 {800+Y} -205 {770+Y} Z"
    corpo=f"M-62 {300+Y} C -30 {288+Y} 30 {288+Y} 62 {300+Y} L 55 {470+Y} L -55 {470+Y} Z"
    cid=pid('cv'+str(seed))
    o=f'<path d="M0 {210+Y} L 0 {250+Y}" stroke="{LIL}" stroke-width="16" stroke-linecap="round"/><circle cx="0" cy="{196+Y}" r="16" fill="{LIL}"/>'
    o+=f'<path d="M-92 {318+Y} C -90 {262+Y} -40 {250+Y} 0 {250+Y} C 40 {250+Y} 90 {262+Y} 92 {318+Y} Z" fill="{NAC}"/>'
    o+=f'<path d="M0 {800+Y} L 0 {880+Y} M -70 {900+Y} L 0 {870+Y} L 70 {900+Y}" stroke="{LIL}" stroke-width="12" stroke-linecap="round" fill="none"/>'
    o+=f'<clipPath id="{cid}"><path d="{saia}"/><path d="{corpo}"/></clipPath><path d="{saia}" fill="{BER}"/><path d="{corpo}" fill="{BER}"/><g clip-path="url(#{cid})">'
    y=290+Y; row=0
    while y<830+Y:
        x=-230+(row%2)*13
        while x<240:
            o+=mus(x,y,13,180+rnd.uniform(-14,14),rnd.choice([AME,AME,MAL,BER]),LIL,2); x+=26
        y+=21; row+=1
    o+='</g>'
    for k in (-2,-1,0,1,2): o+=f'<path d="M{k*12} {472+Y} L {k*88} {790+Y}" stroke="{LIL}" stroke-width="3" opacity="0.55"/>'
    return o+f'<path d="M-58 {470+Y} L 58 {470+Y}" stroke="{PER}" stroke-width="8" stroke-linecap="round"/>'
def gramofone():
    return f'''<g transform="translate(-100 60)"><rect x="-90" y="30" width="200" height="90" rx="12" fill="{AME}"/><rect x="-90" y="30" width="200" height="16" rx="6" fill="{MAL}"/>
<rect x="-60" y="64" width="140" height="34" rx="6" fill="none" stroke="{LIL}" stroke-width="4"/>
<ellipse cx="10" cy="30" rx="88" ry="14" fill="{BER}" stroke="{LIL}" stroke-width="4"/><ellipse cx="10" cy="30" rx="12" ry="4" fill="{PER}"/>
<path d="M60 26 L 60 -40 C 60 -70 80 -90 110 -110" fill="none" stroke="{LIL}" stroke-width="14" stroke-linecap="round"/>
<path d="M100 -106 C 128 -150 146 -220 154 -276 L 296 -134 C 236 -130 160 -116 116 -88 Z" fill="{LIL}"/>
<path d="M108 -100 C 150 -170 190 -230 220 -250 M 112 -94 C 180 -140 230 -170 270 -180" stroke="{MAL}" stroke-width="4" fill="none" opacity="0.7"/>
<ellipse cx="225" cy="-205" rx="102" ry="40" transform="rotate(46 225 -205)" fill="{PER}"/><ellipse cx="232" cy="-212" rx="78" ry="26" transform="rotate(46 232 -212)" fill="{MAL}"/>
<path d="M-6 30 L 60 2" stroke="{PER}" stroke-width="5" stroke-linecap="round"/></g>'''
def balde(seed=5):
    rnd=random.Random(seed)
    o=f'<path d="M-115 -70 C -110 -170 110 -170 115 -70" fill="none" stroke="{LOD}" stroke-width="8"/>'
    for i in range(26):
        a=rnd.uniform(-1,1); o+=mus(a*92,-62-rnd.uniform(0,58)*(1-abs(a)*0.6),rnd.uniform(20,26),rnd.uniform(0,360),rnd.choice([BER,AME,BER]),LIL,3)
    return o+f'''<path d="M-110 -70 L 110 -70 L 86 110 L -86 110 Z" fill="{OLI}"/><path d="M-112 -70 L 112 -70" stroke="{OL2}" stroke-width="16" stroke-linecap="round"/>
<path d="M-100 20 L 100 20" stroke="{LOD}" stroke-width="8"/><path d="M-95 60 L 95 60" stroke="{LOD}" stroke-width="8" opacity="0.6"/>'''
def livros():
    return f'''<rect x="-110" y="40" width="220" height="50" rx="8" fill="{AME}"/><rect x="-100" y="52" width="200" height="8" fill="{PER}" opacity="0.7"/>
<rect x="-95" y="-14" width="190" height="54" rx="8" fill="{OLI}"/><rect x="-70" y="-14" width="16" height="54" fill="{OL2}"/>
<rect x="-120" y="-70" width="240" height="56" rx="8" fill="{BER}"/><rect x="60" y="-70" width="18" height="56" fill="{MAL}"/><path d="M-100 -42 L 40 -42" stroke="{LIL}" stroke-width="6" stroke-linecap="round"/>
{mus(20,-108,30,70,MAL,PER,3)}'''
def lupa():
    return f'''<path d="M40 40 L 120 120" stroke="{AME}" stroke-width="40" stroke-linecap="round"/><path d="M40 40 L 62 62" stroke="{BER}" stroke-width="46" stroke-linecap="butt"/>
<circle cx="-20" cy="-20" r="92" fill="{BER}"/><circle cx="-20" cy="-20" r="70" fill="{LIL}"/><circle cx="-20" cy="-20" r="70" fill="url(#{pid('nacar')})" opacity="0.7"/>
{mus(-20,-20,34,30,AME,PER,3)}<path d="M-70 -40 C -66 -64 -50 -80 -28 -84" stroke="{PER}" stroke-width="9" fill="none" stroke-linecap="round"/>'''
def celular():
    return f'''<rect x="-80" y="-150" width="160" height="300" rx="28" fill="{BER}"/><rect x="-64" y="-124" width="128" height="236" rx="10" fill="{PER}"/>
<rect x="-50" y="-108" width="100" height="100" rx="6" fill="{LIL}"/>{mus(0,-58,34,35,AME,PER,3)}
<path d="M-50 12 L 30 12 M -50 36 L 10 36" stroke="{MAL}" stroke-width="10" stroke-linecap="round"/>
<path d="M30 70 C 30 58 48 56 50 70 C 52 56 70 58 70 70 C 70 84 50 94 50 98 C 50 94 30 84 30 70 Z" fill="{MAL}"/>
<rect x="-20" y="126" width="40" height="8" rx="4" fill="{MAL}"/>'''
def jornal(cor=PER, img=MAL):
    return f'''<rect x="-112" y="-140" width="224" height="280" rx="10" fill="{cor}"/><path d="M112 -140 L 112 140" stroke="{NAC}" stroke-width="6"/>
<rect x="-90" y="-116" width="180" height="26" rx="5" fill="{BER}"/><rect x="-90" y="-76" width="110" height="10" rx="5" fill="{AME}"/>
<rect x="-90" y="-54" width="100" height="90" rx="6" fill="{img}"/>{mus(-40,-9,26,40,BER,PER,2)}
<g stroke="{LIL}" stroke-width="9" stroke-linecap="round"><path d="M24 -50 L 90 -50"/><path d="M24 -26 L 90 -26"/><path d="M24 -2 L 90 -2"/><path d="M24 22 L 70 22"/>
<path d="M-90 62 L 90 62"/><path d="M-90 86 L 90 86"/><path d="M-90 110 L 40 110"/></g>'''
def balao(cor=LIL, ponto=AME, flip=False):
    sx=-1 if flip else 1
    return f'''<g transform="scale({sx} 1)"><path d="M-130 -90 Q -130 -120 -100 -120 L 100 -120 Q 130 -120 130 -90 L 130 40 Q 130 70 100 70 L -20 70 L -70 120 L -60 70 L -100 70 Q -130 70 -130 40 Z" fill="{cor}"/></g>
<circle cx="-50" cy="-25" r="16" fill="{ponto}"/><circle cx="0" cy="-25" r="16" fill="{ponto}"/><circle cx="50" cy="-25" r="16" fill="{ponto}"/>'''
def pin(cor=AME, miolo=PER):
    return f'<path d="M0 80 C -20 40 -60 10 -60 -30 A 60 60 0 1 1 60 -30 C 60 10 20 40 0 80 Z" fill="{cor}"/><circle cx="0" cy="-30" r="24" fill="{miolo}"/>'
def ampulheta():
    return f'''<rect x="-100" y="-150" width="200" height="24" rx="10" fill="{OLI}"/><rect x="-100" y="126" width="200" height="24" rx="10" fill="{OLI}"/>
<path d="M-80 -126 L 80 -126 C 80 -60 14 -20 14 0 C 14 20 80 60 80 126 L -80 126 C -80 60 -14 20 -14 0 C -14 -20 -80 -60 -80 -126 Z" fill="{LIL}"/>
<path d="M-52 -80 L 52 -80 C 40 -50 10 -30 0 -10 C -10 -30 -40 -50 -52 -80 Z" fill="{MAL}"/>
<path d="M0 0 L 0 90" stroke="{MAL}" stroke-width="5" stroke-dasharray="6 8"/>
<path d="M-70 126 C -60 86 -20 76 0 74 C 20 76 60 86 70 126 Z" fill="{AME}"/>
<path d="M-90 -126 L -90 126 M 90 -126 L 90 126" stroke="{LOD}" stroke-width="10" stroke-linecap="round"/>'''
def interrog(cor=LIL):
    return f'<path d="M-70 -90 C -70 -170 80 -175 80 -90 C 80 -30 0 -20 0 40" fill="none" stroke="{cor}" stroke-width="54" stroke-linecap="round"/>'+mus(0,130,48,10,BER,LIL,4)
def folha_ciclo():
    return f'''<path d="M-120 0 A 120 120 0 0 1 90 -80" fill="none" stroke="{LIL}" stroke-width="18" stroke-linecap="round"/><path d="M70 -112 L 104 -74 L 56 -62 Z" fill="{LIL}"/>
<path d="M120 0 A 120 120 0 0 1 -90 80" fill="none" stroke="{LIL}" stroke-width="18" stroke-linecap="round"/><path d="M-70 112 L -104 74 L -56 62 Z" fill="{LIL}"/>
<path d="M-50 60 C -70 0 -20 -60 60 -60 C 70 20 20 70 -50 60 Z" fill="{OL2}"/><path d="M-46 56 C -10 20 20 -10 52 -52" stroke="{LOD}" stroke-width="6" fill="none"/>'''
def farol():
    return f'''<path d="M-210 60 L 210 60" stroke="{LIL}" stroke-width="0"/>
<path d="M0 -190 L -240 -260 L -240 -150 Z" fill="{PER}" opacity="0.28"/><path d="M0 -190 L 240 -260 L 240 -150 Z" fill="{PER}" opacity="0.28"/>
<path d="M-60 180 L -42 -140 L 42 -140 L 60 180 Z" fill="{PER}"/>
<path d="M-55 100 L 55 100 L 58 140 L -58 140 Z" fill="{AME}"/><path d="M-50 20 L 50 20 L 53 60 L -53 60 Z" fill="{AME}"/><path d="M-46 -60 L 46 -60 L 48 -20 L -48 -20 Z" fill="{AME}"/>
<rect x="-62" y="-156" width="124" height="20" rx="6" fill="{BER}"/><rect x="-34" y="-216" width="68" height="62" rx="6" fill="{LIL}"/>
<path d="M-34 -216 L 34 -216" stroke="{BER}" stroke-width="6"/><path d="M-44 -216 Q 0 -262 44 -216 Z" fill="{BER}"/><circle cx="0" cy="-186" r="14" fill="{PER}"/>
<rect x="-14" y="140" width="28" height="40" rx="4" fill="{BER}"/>'''
def coqueiro(h=300,c=OL2,t=OLI):
    o=f'<path d="M0 0 C -10 -{h*0.4} 10 -{h*0.75} 20 -{h}" fill="none" stroke="{t}" stroke-width="20" stroke-linecap="round"/>'
    for a,l in ((-160,130),(-120,150),(-60,150),(-20,130),(-90,110)):
        r=math.radians(a); ex=20+l*math.cos(r); ey=-h+l*math.sin(r)*0.7+40
        mx=20+l*0.5*math.cos(r); my=-h-40+l*0.5*math.sin(r)
        o+=f'<path d="M20 -{h} Q {mx:.0f} {my:.0f} {ex:.0f} {ey:.0f} Q {mx:.0f} {my+28:.0f} 20 -{h-6} Z" fill="{c}"/>'
    return o
def ondas(w=900,c1=MAL,c2=LIL,y=0):
    def onda(yy,amp,col,off):
        d=f'M{-w/2-off} {yy} '+' '.join(f'Q {-w/2-off+i*90+45} {yy+(-amp if i%2==0 else amp)} {-w/2-off+(i+1)*90} {yy}' for i in range(int(w/90)+2))
        return f'<path d="{d} L {w/2+200} {yy+300} L {-w/2-200} {yy+300} Z" fill="{col}"/>'
    return onda(y,22,c1,0)+onda(y+50,18,c2,45)
def cabide():
    return f'''<path d="M0 -60 C 0 -90 30 -95 30 -120 C 30 -145 0 -150 -10 -135" fill="none" stroke="{OL2}" stroke-width="12" stroke-linecap="round"/>
<path d="M0 -60 L -150 30 Q -160 40 -145 42 L 145 42 Q 160 40 150 30 Z" fill="none" stroke="{LIL}" stroke-width="16" stroke-linejoin="round"/>
<path d="M-90 42 L -110 140 L 110 140 L 90 42" fill="{MAL}"/>{mus(-50,90,22,200,BER,LIL,2)}{mus(0,92,22,160,AME,LIL,2)}{mus(50,90,22,190,BER,LIL,2)}'''
def espelho():
    return f'''<rect x="-20" y="60" width="40" height="130" rx="18" fill="{AME}"/><ellipse cx="0" cy="-40" rx="100" ry="120" fill="{OL2}"/>
<ellipse cx="0" cy="-40" rx="78" ry="98" fill="url(#{pid('nacar2')})"/><path d="M-40 -90 C -30 -110 -10 -120 10 -122" stroke="{PER}" stroke-width="9" fill="none" stroke-linecap="round"/>
{est4(140,-150,30,LIL)}{est4(-130,40,20,LIL)}'''
def chave():
    return f'''<circle cx="-90" cy="0" r="70" fill="{OL2}"/><circle cx="-90" cy="0" r="30" fill="{BER}"/>{mus(-90,0,22,40,AME,LIL,2)}
<rect x="-30" y="-16" width="200" height="32" rx="10" fill="{OL2}"/><rect x="110" y="10" width="26" height="50" rx="5" fill="{OL2}"/><rect x="150" y="10" width="20" height="36" rx="5" fill="{OL2}"/>'''
def casa():
    return f'''<path d="M-130 -20 L 0 -140 L 130 -20" fill="none" stroke="{AME}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="-100" y="-30" width="200" height="160" fill="{PER}"/><rect x="-80" y="0" width="60" height="60" rx="6" fill="{LIL}"/><path d="M-50 0 L -50 60 M -80 30 L -20 30" stroke="{PER}" stroke-width="5"/>
<rect x="20" y="30" width="56" height="100" rx="6" fill="{MAL}"/><circle cx="64" cy="82" r="5" fill="{PER}"/>{est4(-60,-190,22,LIL)}'''
def fundo(cor, claro=True, seed=1, n=14):
    """fundo com textura e 'confete' de cascas e brilhos"""
    rnd=random.Random(seed)
    c1 = (NAC if claro else AME) if cor!=AME else MAL
    o=f'<rect width="1920" height="1080" fill="{cor}"/>'
    for i in range(n):
        x=rnd.choice([rnd.uniform(30,1890)]); y=rnd.choice([rnd.uniform(20,120),rnd.uniform(960,1060),rnd.uniform(20,1060)])
        if rnd.random()<0.55: o+=f'<g class="flutua" style="animation-delay:-{rnd.uniform(0,6):.1f}s">'+mus(x,y,rnd.uniform(14,22),rnd.uniform(0,360),c1,c1,1)+'</g>'
        else: o+=f'<g class="flutua" style="animation-delay:-{rnd.uniform(0,6):.1f}s">'+est4(round(x),round(y),round(rnd.uniform(10,18)),c1)+'</g>'
    return o
def svg(inner, label=''):
    a=f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return f'<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0" {a}>{defs()}<g filter="url(#{pid("grao")})">{inner}</g></svg>'
def T(x,y,w,html,style='',cls='',i=None):
    an=f' anim' if i is not None else ''
    iv=f'--i:{i};' if i is not None else ''
    return f'<div class="t{(" "+cls) if cls else ""}{an}" style="left:{x}px; top:{y}px; width:{w}px; {iv}{style}">{html}</div>'
FRENTE='871dc0e4dccc67c7364effd7ea09898d'; DETALHE='ca3f156fce09a9af918791c2eddbecce'; LATERAL='7c7a13696573f12c2139e23479c9e00e'; MARINA='ff912608a45fbf75a2a3872f7a35d890'; RUBIA='2d36a06d6fc974e24746a6f51c457f50'
def foto(x,y,w,h,blob,rx=34,pos='xMidYMid',nome=None):
    cid=pid('ft'+(nome or blob[:6])+str(x))
    return (f'<clipPath id="{cid}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}"/></clipPath>'
            f'<image href="/_blob/{blob}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="{pos} slice" clip-path="url(#{cid})"/>')
LAGOA='a0ec30498e6f8646985a759f2dd07966'
MAOS='8e4d767b7c1bf6a2e9da19673b8fd150'; MULHER='57b24277138b3a31a8954c304bca5452'; CANOAS='ab3072e78e8815caa0b573f38d551266'; SENADO='b407c485ad8e9d56d144401f3278ca92'
def fundo_foto(cor, blob, alpha=0.82, seed=1, n=14):
    base=fundo(cor,False,seed=seed,n=n)
    rect=f'<rect width="1920" height="1080" fill="{cor}"/>'
    img=(f'<image href="/_blob/{blob}" x="0" y="0" width="1920" height="1080" preserveAspectRatio="xMidYMid slice"/>'
         f'<rect width="1920" height="1080" fill="{cor}" opacity="{alpha}"/>')
    return base.replace(rect, rect+img, 1)
PERFIL='af798e3fd827cbf9f2bd9998191f9db5'
PRUBIA='f4a880617cbb9c884b3b57173faaa4a9'; DESTAQ='dd5d58b0ae8193e502bd9a9d22e9f666'
