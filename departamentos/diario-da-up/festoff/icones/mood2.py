import random
random.seed(11)
T='#1C1638'; R='#6E55E0'; RE='#3A2C7A'; L='#CBBDF2'; LC='#E4DBFA'; S='#F2B544'; F='#FF6A3D'; W='#FBF8FF'; BG='#F4F3FA'
def brilho(x,y,s,c,o=1):
  return f'<path opacity="{o}" d="M{x} {y-s} Q {x+s*.22} {y-s*.22} {x+s} {y} Q {x+s*.22} {y+s*.22} {x} {y+s} Q {x-s*.22} {y+s*.22} {x-s} {y} Q {x-s*.22} {y-s*.22} {x} {y-s} Z" fill="{c}"/>'
def petala(x,y,s,a,c,o):
  return f'<g transform="translate({x} {y}) rotate({a}) scale({s})" opacity="{o}"><path d="M0 -1 C 0.3 -0.62 0.3 -0.22 0 0 C -0.3 -0.22 -0.3 -0.62 0 -1 Z" fill="{c}"/></g>'
deco=''.join(brilho(x,y,s,'#D8D2EE',.9) for x,y,s in [(360,262,12),(90,860,14),(1810,195,13),(1010,1012,16),(680,330,12),(1440,730,10)])
deco+=''.join(petala(x,y,s,a,'#E2DDF3',.8) for x,y,s,a in [(520,1000,22,40),(1505,1005,26,-20),(140,120,20,120),(1800,640,24,200)])
# tiles com leve degradê (como no TCC)
def grad(i,c1,c2): return f'<linearGradient id="g{i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>'
defs=grad(1,'#7B5CFF','#C13CFF')+grad(2,'#FFB703','#FF5E3A')+grad(3,'#C13CFF','#FF5E3A')+grad(4,'#00C2A8','#7B5CFF')+grad(5,'#00C2A8','#FFB703')+grad(6,'#7B5CFF','#00C2A8')
defs+='<radialGradient id="cone" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#E9E1FF"/><stop offset="1" stop-color="#A996E8"/></radialGradient>'
defs+='<clipPath id="c1"><rect x="250" y="150" width="300" height="330" rx="34"/></clipPath>'
tiles=f'''
<rect x="250" y="150" width="300" height="330" rx="34" fill="url(#g1)"/>
<rect x="250" y="520" width="300" height="400" rx="34" fill="url(#g2)"/>
<rect x="590" y="150" width="300" height="540" rx="34" fill="url(#g3)"/>
<rect x="590" y="730" width="300" height="190" rx="34" fill="url(#g6)"/>
<rect x="930" y="150" width="340" height="770" rx="34" fill="#FFFFFF"/>
<rect x="1310" y="150" width="360" height="370" rx="34" fill="url(#g4)"/>
<rect x="1310" y="560" width="360" height="360" rx="34" fill="url(#g5)"/>'''
# 1. caixa de som (ondas saindo do bloco)
som=f'''<g transform="rotate(-8 370 320)">
<rect x="292" y="196" width="152" height="246" rx="22" fill="{T}"/>
<rect x="302" y="206" width="10" height="226" rx="5" fill="{RE}"/>
<circle cx="368" cy="252" r="28" fill="{RE}" stroke="{L}" stroke-width="5"/><circle cx="368" cy="252" r="12" fill="url(#cone)"/>
<circle cx="368" cy="356" r="58" fill="{RE}" stroke="{L}" stroke-width="6"/><circle cx="368" cy="356" r="36" fill="url(#cone)"/><circle cx="368" cy="356" r="12" fill="{T}"/><circle cx="364" cy="352" r="4" fill="{W}"/>
<path d="M326 420 h84" stroke="{RE}" stroke-width="6" stroke-linecap="round"/></g>
<path d="M470 280 C 500 312 500 372 470 404" fill="none" stroke="{W}" stroke-width="11" stroke-linecap="round"/>
<path d="M505 250 C 552 300 552 384 505 434" fill="none" stroke="{W}" stroke-width="11" stroke-linecap="round" opacity=".85"/>
<path d="M542 222 C 606 290 606 394 542 462" fill="none" stroke="{W}" stroke-width="11" stroke-linecap="round" opacity=".7"/>'''
# 2. barraca (bandeira saindo pelo topo)
barraca=f'''<path d="M260 884 H 540" stroke="{T}" stroke-width="10" stroke-linecap="round"/>
<path d="M400 572 L 534 878 L 266 878 Z" fill="{R}" stroke="{T}" stroke-width="9" stroke-linejoin="round"/>
<path d="M400 572 L 534 878 L 456 878 Z" fill="{RE}" opacity=".55"/>
<path d="M400 690 L 448 878 L 352 878 Z" fill="{T}"/>
<path d="M400 690 C 410 760 430 820 448 878 L 420 878 C 410 820 402 760 400 690 Z" fill="{L}" opacity=".6"/>
<path d="M330 760 L 350 712 M460 730 L 472 760" stroke="{L}" stroke-width="7" stroke-linecap="round" opacity=".7"/>
<path d="M400 576 V 472" stroke="{T}" stroke-width="8" stroke-linecap="round"/>
<path d="M402 474 C 430 470 444 488 470 482 L 470 520 C 444 526 430 508 402 512 Z" fill="{F}" stroke="{T}" stroke-width="6" stroke-linejoin="round"/>'''
# 3. pin enorme sobre mapa dobrado (pin sai pelo topo)
pin=f'''<path d="M618 520 L 690 494 L 768 520 L 862 494 L 862 652 L 768 678 L 690 652 L 618 678 Z" fill="{W}" stroke="{T}" stroke-width="8" stroke-linejoin="round"/>
<path d="M690 494 V 652 M768 520 V 678" stroke="{T}" stroke-width="6" opacity=".35"/>
<path d="M690 494 L 768 520 L 768 678 L 690 652 Z" fill="{LC}"/>
<path d="M640 640 C 670 610 700 650 730 620 S 790 570 830 560" fill="none" stroke="#C13CFF" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 16"/>
<ellipse cx="740" cy="566" rx="40" ry="11" fill="{T}" opacity=".3"/>
<path d="M740 562 C 690 488 650 438 650 378 A 90 90 0 1 1 830 378 C 830 438 790 488 740 562 Z" fill="{S}" stroke="{T}" stroke-width="9" stroke-linejoin="round" transform="translate(0 -136)"/>
<circle cx="740" cy="242" r="38" fill="{W}" stroke="{T}" stroke-width="8"/><circle cx="740" cy="242" r="14" fill="#C13CFF"/>
<path d="M684 196 C 694 172 714 158 738 154" fill="none" stroke="{W}" stroke-width="9" stroke-linecap="round" opacity=".7"/>'''
# 4. mochila com coisas saindo pelo topo
mochila=f'''<rect x="1452" y="512" width="34" height="96" rx="10" fill="{T}" transform="rotate(-14 1469 560)"/><rect x="1456" y="500" width="26" height="22" rx="6" fill="{S}" transform="rotate(-14 1469 560)"/>
<rect x="1520" y="520" width="44" height="100" rx="14" fill="#7B5CFF" stroke="{T}" stroke-width="6"/><rect x="1530" y="504" width="24" height="20" rx="5" fill="{T}"/>
<path d="M1444 640 C 1444 600 1556 600 1556 640" fill="none" stroke="{T}" stroke-width="12" stroke-linecap="round"/>
<rect x="1388" y="620" width="204" height="268" rx="54" fill="#FFFFFF" stroke="{T}" stroke-width="9"/>
<path d="M1388 700 Q 1490 744 1592 700" fill="none" stroke="{T}" stroke-width="7"/>
<rect x="1424" y="746" width="132" height="102" rx="24" fill="#FF5E3A" stroke="{T}" stroke-width="7"/>
<rect x="1478" y="736" width="24" height="26" rx="7" fill="{T}"/>
<path d="M1404 650 C 1400 690 1400 740 1408 790" stroke="{W}" stroke-width="9" stroke-linecap="round" opacity=".55" fill="none"/>'''

semsinal=f'''<rect x="1388" y="372" width="48" height="76" rx="14" fill="{W}" opacity=".6"/>
<rect x="1456" y="320" width="48" height="128" rx="14" fill="{W}" opacity=".75"/>
<rect x="1524" y="262" width="48" height="186" rx="14" fill="{W}" opacity=".9"/>
<rect x="1592" y="200" width="48" height="248" rx="14" fill="{W}"/>
<path d="M1370 196 L 1690 470" stroke="{T}" stroke-width="40" stroke-linecap="round"/>
<path d="M1370 196 L 1690 470" stroke="{S}" stroke-width="22" stroke-linecap="round"/>'''


nota=f'''<g transform="translate(0 0)"><path d="M690 880 V 760 L 800 736 V 856" fill="none" stroke="{W}" stroke-width="13" stroke-linejoin="round"/>
<path d="M690 760 L 800 736 V 770 L 690 794 Z" fill="{W}"/>
<ellipse cx="672" cy="882" rx="27" ry="20" fill="{W}" stroke="{T}" stroke-width="6"/><ellipse cx="782" cy="858" rx="27" ry="20" fill="{W}" stroke="{T}" stroke-width="6"/>
<path d="M830 742 C 846 760 846 790 830 806" fill="none" stroke="{W}" stroke-width="8" stroke-linecap="round" opacity=".8"/></g>'''

svg=f'<svg width="1920" height="1080" viewBox="0 0 1920 1080" style="position:absolute;left:0;top:0"><defs>{defs}<filter id="grao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .11  0 0 0 0 .09  0 0 0 0 .22  0 0 0 .55 -.3" result="a"/><feComposite in="a" in2="SourceGraphic" operator="in" result="ga"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ga"/></feMerge></filter></defs><g filter="url(#grao)"><rect width="1920" height="1080" fill="{BG}"/>{deco}{tiles}{som}{barraca}{pin}{mochila}{semsinal}{nota}</g></svg>'
html=f'''<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@700&family=Poppins:wght@400;600&display=swap" rel="stylesheet">
<style>*{{margin:0}}body{{width:1920px;height:1080px;position:relative;overflow:hidden;font-family:Poppins}}
.t{{position:absolute}}
.logo{{font-family:Fredoka;font-weight:700;font-size:72px;line-height:1;letter-spacing:-1px;background:linear-gradient(90deg,#C13CFF,#FF5E3A,#FFB703,#00C2A8);-webkit-background-clip:text;background-clip:text;color:transparent}}
.grao{{position:absolute;inset:0;opacity:.28;mix-blend-mode:multiply;pointer-events:none}}</style></head><body>
{svg}
<img class="t" src="mandala-aponta.png" style="left:960px;top:300px;width:280px;height:280px">
<div class="t" style="left:930px;top:640px;width:340px;display:flex;flex-direction:column;align-items:center;gap:30px"><div class="logo">FestOff</div><div style="display:flex;gap:12px"><i style="width:26px;height:26px;border-radius:50%;background:#C13CFF"></i><i style="width:26px;height:26px;border-radius:50%;background:#7B5CFF"></i><i style="width:26px;height:26px;border-radius:50%;background:#00C2A8"></i><i style="width:26px;height:26px;border-radius:50%;background:#FFB703"></i><i style="width:26px;height:26px;border-radius:50%;background:#FF5E3A"></i></div></div>


</body></html>'''
open('/home/user/nave-trance-app/departamentos/diario-da-up/festoff/moodboard/marca-v2.html','w').write(html)
