# Gera o index.html do tutorial do FestOff.  Uso: python3 gerar.py ios|android
import json, sys

V = sys.argv[1] if len(sys.argv) > 1 else 'ios'
IOS = V == 'ios'
VOZ = sys.argv[2] if len(sys.argv) > 2 else 'onyx'
VDIR = 'assets/voz/' if VOZ == 'onyx' else 'assets/voz-%s/' % VOZ
CDIR = 'assets/clip/' if VOZ == 'onyx' else 'assets/clip-%s/' % VOZ

DUR = {"gancho": 6.19, "inst_ios": 8.98, "inst_and": 7.66, "abrir": 4.33, "mapa": 7.15,
       "bussola": 5.08, "meudia": 6.7, "amigos": 5.44, "gastos": 4.78, "itens": 3.93, "fim": 3.65}
VOFF = 0.1  # a voz entra 0,1 s depois do começo da cena
INST = 'inst_ios' if IOS else 'inst_and'
ORDEM = ['gancho', INST, 'abrir', 'mapa', 'bussola', 'meudia', 'amigos', 'gastos', 'itens', 'fim']
TIT = {'gancho': '', INST: 'Instalar', 'abrir': 'Primeira vez', 'mapa': 'Mapa', 'bussola': 'Bússola',
       'meudia': 'Meu dia', 'amigos': 'Amigos', 'gastos': 'Gastos', 'itens': 'Itens', 'fim': ''}


# legendas: (tempo na fala, texto, destaque)
LEG = {
 'gancho': [(0.04, 'No festival', 0), (0.80, 'quase não', 0), (1.39, 'pega sinal', 1), (2.24, 'por isso existe', 0),
            (3.10, 'o festoff', 1), (3.74, 'um app que', 0), (4.21, 'funciona', 0), (4.68, 'sem internet', 1)],
 'inst_ios': [(0.05, 'Pra instalar', 0), (1.05, 'copie o link', 0), (1.93, 'festoff.com.br', 1), (3.09, 'e cole', 0),
              (3.65, 'no Safari', 1), (4.76, 'toque em', 0), (5.25, 'Compartilhar', 1), (6.19, 'e depois em', 0),
              (6.78, 'Adicionar à', 0), (7.51, 'Tela de Início', 1)],
 'inst_and': [(0.05, 'Pra instalar', 0), (1.05, 'abra o link', 0), (1.86, 'festoff.com.br', 1), (3.08, 'no Chrome', 1),
              (4.20, 'toque nos', 0), (4.76, 'três pontinhos', 1), (5.70, 'e depois em', 0), (6.33, 'Instalar app', 1)],
 'abrir': [(0.09, 'Pronto', 1), (0.52, 'abra uma vez', 0), (1.18, 'com internet', 1), (2.12, 'e ele guarda', 0),
           (2.76, 'tudo no celular', 0)],
 'mapa': [(0.04, 'No mapa', 0), (0.40, 'você vê onde está', 0), (1.26, 'em tempo real', 1), (2.00, 'pelo GPS', 1),
          (3.08, 'mesmo sem sinal', 0), (4.66, 'e os palcos', 0), (5.27, 'aparecem em', 0), (5.84, '3D', 1)],
 'bussola': [(0.05, 'Escolha um palco', 0), (1.05, 'toque na bússola', 1), (2.24, 'A seta mostra', 0),
             (2.97, 'o caminho', 0), (3.54, 'e a distância', 1)],
 'meudia': [(0.04, 'No Meu dia', 0), (0.74, 'busque seu DJ', 1), (1.55, 'toque na estrela', 1),
            (2.98, 'o celular te avisa', 0), (4.03, 'meia hora antes', 1), (5.12, 'dizendo o palco', 0)],
 'amigos': [(0.06, 'Em Amigos', 0), (0.75, 'monte seu grupo', 1), (1.65, 'e combine um', 0), (2.35, 'ponto de encontro', 1),
            (3.58, 'pra ninguém', 0), (4.23, 'se perder', 0)],
 'gastos': [(0.06, 'Em Gastos', 0), (0.64, 'anote o que gastou', 0), (1.76, 'na pulseira', 1), (2.65, 'e veja quanto', 0),
            (3.34, 'ainda sobra', 1)],
 'itens': [(0.07, 'E em Itens', 0), (0.70, 'a lista', 0), (1.12, 'do que levar', 1), (1.82, 'pra não', 0),
           (2.31, 'esquecer nada', 0)],
}
LEG['gancho'][4] = (3.10, 'o FestOff', 1)

import unicodedata, re as _re
def _n(w):
    w = unicodedata.normalize('NFD', w.lower())
    return _re.sub(r'[^a-z0-9]', '', ''.join(ch for ch in w if unicodedata.category(ch) != 'Mn'))
PAL = {}
DUR0 = dict(DUR)
if VOZ != 'onyx':
    LEG['meudia'][1] = (0.74, 'procure seu DJ', 1)
    DUR = json.load(open(VDIR + 'duracoes.json'))
    PAL = {c: [(_n(w), t) for w, t in L] for c, L in json.load(open(VDIR + 'palavras.json')).items()}
    # reposiciona cada legenda na palavra falada correspondente
    for c, L in LEG.items():
        if c not in PAL: continue
        ws = PAL[c]; p = 0; novo = []; r = DUR[c] / DUR0[c]
        for k, (tt, txt, big) in enumerate(L):
            pal_ = [_n(w) for w in txt.split()]
            ki = next((q for q, w in enumerate(pal_) if len(w) > 3), 0)
            alvo = pal_[ki]; esp = tt * r + ki * .25; achou = None
            for jj in range(p, len(ws)):
                if abs(ws[jj][1] - esp) > 1.3: continue
                if ws[jj][0][:4] == alvo[:4] or (len(alvo) > 4 and alvo[:5] in ws[jj][0]):
                    achou = jj; break
            if achou is None:
                t0 = None
            else:
                t0 = ws[achou][1] - ki * .22; p = achou + 1
            novo.append([t0, txt, big, tt * r])
        for k in range(len(novo)):
            if novo[k][0] is None:
                a = next(((novo[q][0], novo[q][3]) for q in range(k - 1, -1, -1) if novo[q][0] is not None), (0, 0))
                b = next(((novo[q][0], novo[q][3]) for q in range(k + 1, len(novo)) if novo[q][0] is not None), (DUR[c], DUR[c]))
                f = (novo[k][3] - a[1]) / max(b[1] - a[1], .01)
                novo[k][0] = a[0] + f * (b[0] - a[0])
        out = []
        for t0, txt, big, _ in novo:
            out.append((round(min(max(t0, out[-1][0] + 0.3 if out else 0), DUR[c] - .45), 2), txt, big))
        novo = out
        LEG[c] = novo

ini = {}
t = 0.0
for c in ORDEM:
    ini[c] = round(t, 3)
    t += DUR[c] + (1.0 if c == 'fim' else 0.7)
TOTAL = round(t, 3)
LEN = {c: round(DUR[c] + (1.0 if c == 'fim' else 0.7), 3) for c in ORDEM}

def ANC(cena, pref, n=1, padrao=0.0):
    k = 0
    for w, t in PAL.get(cena, []):
        if w.startswith(pref):
            k += 1
            if k == n: return t
    return padrao

# zoom nas gravações: (tempo na cena, escala, fx, fy, duração do movimento)
ZOOM = {
 'gancho': [(0.0, 1.0, .5, .5, 0), (0.6, 1.06, .5, .5, 6.0)],
 'abrir': [(0.0, 1.0, .5, .5, 0), (1.0, 1.08, .5, .35, 3.8)],
 'mapa': [(0.0, 1.0, .5, .5, 0), (0.4, 1.14, .5, .42, 7.0)],
 'bussola': [(0.0, 1.0, .5, .5, 0), (0.9, 1.3, .5, .78, .45), (2.35, 1.0, .5, .5, .4), (3.0, 1.22, .5, .34, .6)],
 'meudia': [(0.0, 1.0, .5, .5, 0), (0.55, 1.3, .5, .40, .45), (2.0, 1.35, .7, .5, .4), (3.1, 1.0, .5, .5, .4)],
 'amigos': [(0.0, 1.0, .5, .5, 0), (0.4, 1.22, .5, .32, .5), (2.2, 1.22, .5, .58, .5), (4.4, 1.0, .5, .5, .5)],
 'gastos': [(0.0, 1.0, .5, .5, 0), (0.5, 1.25, .5, .62, .45), (3.0, 1.2, .5, .25, .45)],
 'itens': [(0.0, 1.0, .5, .5, 0), (0.4, 1.25, .5, .42, .6)],
}
if VOZ != 'onyx':
    for c in list(ZOOM):
        r = (DUR[c] + .7) / (DUR0[c] + .7)
        ZOOM[c] = [(round(t * r, 3), sc, fx, fy, d * r if d > 1.5 else d) for (t, sc, fx, fy, d) in ZOOM[c]]
# cliques nas gravações (tempo na cena)
CLIQ = {'bussola': [0.75, 2.3], 'meudia': [0.9, 2.6], 'amigos': [0.6, 1.1], 'gastos': [0.9, 2.6], 'itens': [0.8]}
if VOZ != 'onyx':
    CLIQ = {c: [round(t * (DUR[c] + .7) / (DUR0[c] + .7), 3) for t in ts] for c, ts in CLIQ.items()}

# geometria do celular
SW, SH = 545, 1180
BZ = 18
PW, PH = SW + 2 * BZ, SH + 2 * BZ
PL, PT = (1080 - PW) // 2, 262
OX, OY = PL + PW / 2, PT + PH / 2
K = SH / 844
SBH = 56 if IOS else 44  # escala da tela de 390x844

def zoom_xy(s, fx, fy):
    px = PL + BZ + fx * SW
    py = PT + BZ + fy * SH
    return round((0.3 - s) * (px - OX), 1), round((0.3 - s) * (py - OY), 1)

clips, tw, auds = [], [], []
aud_n = [0]

def aud(src, t0, vol, dur=None, mstart=0):
    aud_n[0] += 1
    i = 'a%d' % aud_n[0]
    d = dur
    extra = (' data-media-start="%.3f"' % mstart) if mstart else ''
    auds.append('<audio id="%s" class="clip" src="%s" data-start="%.3f" data-duration="%.3f" data-volume="%.2f" data-track-index="%d"%s></audio>'
                % (i, src, t0, d, vol, 20 + (aud_n[0] % 6), extra))

SFXD = {'click': .36, 'click-soft': .36, 'pop': .72, 'whoosh': .57, 'whoosh-short': .57, 'key-press': .43,
        'notification': 2.4, 'typing': 1.5, 'impact-bass-1': 2.1}
def sfx(n, t0, vol=.4):
    aud('assets/sfx/%s.mp3' % n, t0, vol, SFXD[n])

# ---------- vozes ----------
for c in ORDEM:
    aud(VDIR + '%s.wav' % c, ini[c] + VOFF, 1.0, DUR[c])

# ---------- vídeos ----------
VID = ['gancho', 'abrir', 'mapa', 'bussola', 'meudia', 'amigos', 'gastos', 'itens']
vids = []
for c in VID:
    vids.append('<video id="v-%s" class="clip tela-v" src="%s%s.mp4" muted playsinline width="%d" height="%d" data-start="%.3f" data-duration="%.3f" data-track-index="2"></video>'
                % (c, CDIR, c, SW, SH - SBH, ini[c], LEN[c]))

# ---------- câmera (zoom) ----------
tw.append('tl.set("#cam",{x:0,y:0,scale:1},0);')
for c in VID:
    tw.append('tl.set("#sbar",{backgroundColor:"%s",color:"%s"},%.3f);' % ((('#1b1630','#fff') if c in ('mapa','bussola') else ('#f4f4f8','#111')) + (ini[c],)))
for c, ks in ZOOM.items():
    for (tt, s, fx, fy, d) in ks:
        x, y = zoom_xy(s, fx, fy)
        if d == 0:
            tw.append('tl.set("#cam",{x:%s,y:%s,scale:%s},%.3f);' % (x, y, s, ini[c] + tt))
        else:
            tw.append('tl.to("#cam",{x:%s,y:%s,scale:%s,duration:%s,ease:"%s"},%.3f);'
                      % (x, y, s, d, 'sine.inOut' if d > 1.5 else 'power3.inOut', ini[c] + tt))
for c, ts in CLIQ.items():
    for tt in ts:
        sfx('click', ini[c] + tt, .45)
tw.append('tl.set("#cam",{x:0,y:0,scale:1},%.3f);' % ini[INST])
tw.append('tl.set("#sbar",{opacity:0},%.3f);' % ini[INST])
tw.append('tl.set("#sbar",{opacity:1},%.3f);' % ini['abrir'])
tw.append('tl.set("#cam",{x:0,y:0,scale:1},%.3f);' % ini['fim'])

# ---------- entrada do celular ----------
tw.append('tl.fromTo("#phone",{y:520,rotation:-6,opacity:0},{y:0,rotation:0,opacity:1,duration:.75,ease:"power3.out"},0);')
aud('assets/sfx/whoosh-short.mp3', 0.02, .45, .57)

# ---------- transições entre cenas ----------
wh = ['whoosh', 'whoosh-short']
for n, c in enumerate(ORDEM[1:-1]):
    t0 = ini[c]
    tw.append('tl.fromTo("#swipe",{xPercent:-110},{xPercent:110,duration:.42,ease:"power2.inOut"},%.3f);' % (t0 - .21))
    tw.append('tl.fromTo("#phone",{scale:1},{scale:1.025,duration:.12,yoyo:true,repeat:1,ease:"sine.out"},%.3f);' % (t0 - .05))
    sfx(wh[n % 2], t0 - .2, .35)

# ---------- títulos ----------
tits = []
for c in ORDEM:
    if not TIT[c]:
        continue
    i = 'tt-' + c
    tits.append('<div id="%s" class="clip titulo" data-start="%.3f" data-duration="%.3f" data-track-index="5"><span class="tt-in"><i></i>%s</span></div>'
                % (i, ini[c], LEN[c] - .05, TIT[c]))
    tw.append('tl.fromTo("#%s .tt-in",{y:30,opacity:0},{y:0,opacity:1,duration:.35,ease:"power3.out"},%.3f);' % (i, ini[c] + .05))
    tw.append('tl.fromTo("#%s .tt-in i",{scaleX:0},{scaleX:1,duration:.4,ease:"power3.out"},%.3f);' % (i, ini[c] + .12))

# ---------- legendas ----------
legs = []
for c, L in LEG.items():
    if c not in ini:
        continue
    for k, (tt, txt, big) in enumerate(L):
        t0 = ini[c] + VOFF + tt
        t1 = ini[c] + VOFF + (L[k + 1][0] if k + 1 < len(L) else DUR[c] + .25)
        i = 'lg-%s-%d' % (c, k)
        pal = ''.join('<span class="w">%s</span> ' % w for w in txt.split())
        legs.append('<div id="%s" class="clip leg%s" data-start="%.3f" data-duration="%.3f" data-track-index="6"><div class="lg-in">%s</div></div>'
                    % (i, ' big' if big else '', t0, round(t1 - t0, 3), pal.strip()))
        nw = len(txt.split())
        tw.append('tl.fromTo("#%s .w",{opacity:0,y:%d},{opacity:1,y:0,duration:.16,stagger:%.3f,ease:"power2.out"},%.3f);'
                  % (i, 18 if big else 10, min(.11, (t1 - t0) * .5 / max(nw, 1)), t0))
        if big:
            tw.append('tl.fromTo("#%s .lg-in",{scale:.86},{scale:1,duration:.3,ease:"back.out(2)"},%.3f);' % (i, t0))

# ---------- notificação (Meu dia) ----------
tn = ini['meudia'] + VOFF + (ANC('meudia', 'celul', 1, 3.05) - .1 if PAL else 2.95)
tw.append('tl.fromTo("#notif",{y:-190,opacity:0},{y:0,opacity:1,duration:.45,ease:"back.out(1.4)"},%.3f);' % tn)
tw.append('tl.to("#notif",{y:-190,opacity:0,duration:.35,ease:"power2.in"},%.3f);' % (ini['amigos'] - .45))
sfx('notification', tn + .03, .45)

# ---------- tela de instalação ----------
I0 = ini[INST]
def at(x):
    return round(I0 + VOFF + x, 3)

taps = []
def tap(x, y, tt, som=True):
    i = 'tap%d' % len(taps)
    taps.append('<div id="%s" class="tap" style="left:%dpx;top:%dpx"></div>' % (i, x - 22, y - 22))
    tw.append('tl.fromTo("#%s",{scale:.4,opacity:0},{scale:1,opacity:1,duration:.12,ease:"power2.out"},%.3f);' % (i, tt - .12))
    tw.append('tl.to("#%s",{scale:1.6,opacity:0,duration:.35,ease:"power2.out"},%.3f);' % (i, tt + .08))
    if som:
        sfx('click', tt + .02, .5)

URL = 'festoff.com.br'
letras = ''.join('<span class="ch">%s</span>' % ch for ch in URL)

if IOS:
    T_BAR, T_TYPE0, T_TYPE1, T_LOAD = 1.1, 1.95, 2.95, 3.55
    T_SHARE, T_ROW, T_ADD, T_HOME = 5.2, 6.95, 8.25, 8.65
    if PAL:
        D = DUR[INST]
        T_BAR = ANC(INST, 'copie', 1, 1.0) + .05
        T_TYPE0 = ANC(INST, 'festo', 1, T_BAR + .8); T_TYPE1 = T_TYPE0 + 1.0
        T_LOAD = max(T_TYPE1 + .3, ANC(INST, 'safari', 1, T_TYPE1 + .5))
        T_SHARE = ANC(INST, 'compart', 1, T_LOAD + 1.2)
        T_ROW = ANC(INST, 'adicio', 1, T_SHARE + 1.5) + .2
        T_ADD = min(max(T_ROW + 1.0, D - .4), D + .1); T_HOME = T_ADD + .4
    tap(195, 765, at(T_BAR))
    tw.append('tl.fromTo("#kb",{y:300},{y:0,duration:.3,ease:"power3.out"},%.3f);' % at(T_BAR + .1))
    tw.append('tl.fromTo("#pill",{y:0},{y:-296,duration:.3,ease:"power3.out"},%.3f);' % at(T_BAR + .1))
    tw.append('tl.set("#ph-txt",{opacity:0},%.3f);' % at(T_BAR + .1))
    tw.append('tl.set(".tools",{opacity:0},%.3f);' % at(T_BAR + .1))
    tw.append('tl.set(".tools",{opacity:1},%.3f);' % at(T_LOAD + .1))
    for k in range(len(URL)):
        tw.append('tl.set("#url .ch:nth-child(%d)",{opacity:1},%.3f);' % (k + 1, at(T_TYPE0 + k * (T_TYPE1 - T_TYPE0) / len(URL))))
    aud('assets/sfx/typing.mp3', at(T_TYPE0), .4, 1.0)
    tw.append('tl.to("#kb",{y:300,duration:.28,ease:"power2.in"},%.3f);' % at(T_LOAD - .2))
    tw.append('tl.to("#pill",{y:0,duration:.28,ease:"power2.in"},%.3f);' % at(T_LOAD - .2))
    tw.append('tl.fromTo("#pagina",{opacity:0},{opacity:1,duration:.3},%.3f);' % at(T_LOAD))
    tw.append('tl.set("#fav",{opacity:0},%.3f);' % at(T_LOAD + .3))
    tw.append('tl.fromTo("#load",{scaleX:0},{scaleX:1,duration:.5,ease:"power1.in"},%.3f);' % at(T_LOAD - .15))
    tw.append('tl.set("#load",{opacity:0},%.3f);' % at(T_LOAD + .4))
    tap(195, 812, at(T_SHARE))
    tw.append('tl.fromTo("#sheet",{y:620},{y:0,duration:.42,ease:"power3.out"},%.3f);' % at(T_SHARE + .12))
    tw.append('tl.fromTo("#veu",{opacity:0},{opacity:1,duration:.3},%.3f);' % at(T_SHARE + .12))
    sfx('whoosh-short', at(T_SHARE + .1), .3)
    tw.append('tl.fromTo("#row-add",{backgroundColor:"#ffffff"},{backgroundColor:"#d9d9de",duration:.1},%.3f);' % at(T_ROW))
    tap(195, 650, at(T_ROW), True)
    tw.append('tl.fromTo("#dlg",{y:844},{y:0,duration:.42,ease:"power3.out"},%.3f);' % at(T_ROW + .3))
    tap(352, 70, at(T_ADD))
    tw.append('tl.fromTo("#home",{opacity:0,scale:1.08},{opacity:1,scale:1,duration:.35,ease:"power2.out"},%.3f);' % at(T_HOME))
    tw.append('tl.fromTo("#novo",{scale:0},{scale:1,duration:.45,ease:"back.out(2.4)"},%.3f);' % at(T_HOME + .25))
    sfx('pop', at(T_HOME + .25), .45)
else:
    T_BAR, T_TYPE0, T_TYPE1, T_LOAD = 1.1, 1.9, 2.85, 3.4
    T_DOTS, T_INST, T_OK, T_HOME = 4.85, 6.4, 7.15, 7.5
    if PAL:
        D = DUR[INST]
        T_BAR = ANC(INST, 'abra', 1, 1.0) + .05
        T_TYPE0 = ANC(INST, 'festo', 1, T_BAR + .8); T_TYPE1 = T_TYPE0 + 1.0
        T_LOAD = max(T_TYPE1 + .3, ANC(INST, 'chrom', 1, T_TYPE1 + .4))
        T_DOTS = ANC(INST, 'ponti', 1, T_LOAD + 1.3) + .1
        T_INST = max(T_DOTS + .9, ANC(INST, 'instal', 2, T_DOTS + 1.4) + .05)
        T_OK = T_INST + .75; T_HOME = T_OK + .35
    tap(185, 72, at(T_BAR))
    tw.append('tl.fromTo("#kb",{y:300},{y:0,duration:.3,ease:"power3.out"},%.3f);' % at(T_BAR + .1))
    tw.append('tl.set("#ph-txt",{opacity:0},%.3f);' % at(T_BAR + .1))
    for k in range(len(URL)):
        tw.append('tl.set("#url .ch:nth-child(%d)",{opacity:1},%.3f);' % (k + 1, at(T_TYPE0 + k * (T_TYPE1 - T_TYPE0) / len(URL))))
    aud('assets/sfx/typing.mp3', at(T_TYPE0), .4, 1.0)
    tw.append('tl.to("#kb",{y:300,duration:.28,ease:"power2.in"},%.3f);' % at(T_LOAD - .2))
    tw.append('tl.fromTo("#pagina",{opacity:0},{opacity:1,duration:.3},%.3f);' % at(T_LOAD))
    tw.append('tl.set("#fav",{opacity:0},%.3f);' % at(T_LOAD + .3))
    tw.append('tl.fromTo("#load",{scaleX:0},{scaleX:1,duration:.5,ease:"power1.in"},%.3f);' % at(T_LOAD - .15))
    tw.append('tl.set("#load",{opacity:0},%.3f);' % at(T_LOAD + .4))
    tap(370, 72, at(T_DOTS))
    tw.append('tl.fromTo("#menu",{opacity:0,scale:.6},{opacity:1,scale:1,duration:.25,ease:"power3.out"},%.3f);' % at(T_DOTS + .12))
    sfx('pop', at(T_DOTS + .12), .3)
    tw.append('tl.fromTo("#row-add",{backgroundColor:"#ffffff"},{backgroundColor:"#e3e3e8",duration:.1},%.3f);' % at(T_INST))
    tap(260, 430, at(T_INST))
    tw.append('tl.to("#menu",{opacity:0,duration:.15},%.3f);' % at(T_INST + .2))
    tw.append('tl.fromTo("#veu",{opacity:0},{opacity:1,duration:.25},%.3f);' % at(T_INST + .2))
    tw.append('tl.fromTo("#dlg",{opacity:0,scale:.85},{opacity:1,scale:1,duration:.3,ease:"back.out(1.6)"},%.3f);' % at(T_INST + .2))
    tap(318, 497, at(T_OK))
    tw.append('tl.fromTo("#home",{opacity:0,scale:1.08},{opacity:1,scale:1,duration:.35,ease:"power2.out"},%.3f);' % at(T_HOME))
    tw.append('tl.fromTo("#novo",{scale:0},{scale:1,duration:.45,ease:"back.out(2.4)"},%.3f);' % at(T_HOME + .25))
    sfx('pop', at(T_HOME + .25), .45)

kb_rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
kb = ''
for r, row in enumerate(kb_rows):
    w = 33
    x0 = (390 - len(row) * 39) / 2 + 3
    for k, ch in enumerate(row):
        kb += '<b style="left:%dpx;top:%dpx">%s</b>' % (x0 + k * 39, 12 + r * 54, ch)
kb += '<b class="esp" style="left:96px;top:174px;width:198px">espaço</b>'
kb += '<b class="esp" style="left:302px;top:174px;width:80px;background:#0a84ff;color:#fff">%s</b>' % ('ir' if IOS else '→')

icones_home = ['#5ac8fa', '#34c759', '#ff9f0a', '#ff375f', '#bf5af2', '#64d2ff', '#ffd60a', '#30d158',
               '#0a84ff', '#ff453a', '#8e8e93', '#ac8e68', '#5e5ce6', '#66d4cf', '#ff6482']
nomes_home = ['Fotos', 'Câmera', 'Mapas', 'Música', 'Podcasts', 'Clima', 'Notas', 'Telefone',
              'Mensagens', 'Agenda', 'Ajustes', 'Arquivos', 'Relógio', 'Saúde', 'Livros']
home = ''
for k in range(16):
    x = 28 + (k % 4) * 88
    y = 80 + (k // 4) * 104
    if k == 15:
        home += ('<div id="novo" class="app-ic" style="left:%dpx;top:%dpx"><img src="assets/img/mandala-512.png"><span>FestOff</span></div>' % (x, y))
    else:
        home += ('<div class="app-ic" style="left:%dpx;top:%dpx"><i style="background:%s"></i><span>%s</span></div>'
                 % (x, y, icones_home[k], nomes_home[k]))

status = ('<div class="stbar"><span>9:41</span><span class="st-r"><i class="sig"></i><i class="bat"></i></span></div>')

if IOS:
    mock = f'''
  <div class="m-in ios">
    {status}
    <div id="fav" class="fav"><h3>Favoritos</h3>
      <div class="fv" style="left:24px"><i></i>Notícias</div><div class="fv" style="left:112px"><i></i>Esportes</div>
      <div class="fv" style="left:200px"><i></i>Receitas</div><div class="fv" style="left:288px"><i></i>Clima</div>
      <h3 style="top:190px">Sugestões do Siri</h3><div class="sug"></div><div class="sug" style="top:300px"></div></div>
    <div id="pagina" class="pagina"><img src="assets/img/app.png" width="390" height="844" style="width:390px;height:844px"></div>
    <div class="bbar"></div>
    <div id="pill" class="pill"><span class="aa">aA</span><span id="ph-txt" class="ph">Buscar ou digitar site</span>
      <span id="url" class="url">{letras}</span><i id="load" class="load"></i></div>
    <div class="tools"><span>‹</span><span class="ap">›</span>
      <span class="share"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" fill="none" stroke="#0a84ff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 10H6v11h12V10h-2" fill="none" stroke="#0a84ff" stroke-width="1.9" stroke-linejoin="round"/></svg></span>
      <span class="ap">▢</span><span class="ap">⧉</span></div>
    <div id="kb" class="kb">{kb}</div>
    <div id="veu" class="veu"></div>
    <div id="sheet" class="sheet">
      <div class="sh-top"><img src="assets/img/mandala-512.png"><div><b>FestOff</b><br><span>festoff.com.br</span></div><span class="x">✕</span></div>
      <div class="sh-grp" style="top:96px"><div class="sh-row">Copiar<em>⧉</em></div><div class="sh-row">Adicionar à Lista de Leitura<em>◎</em></div>
        <div class="sh-row">Adicionar Favorito<em>▢</em></div><div class="sh-row">Adicionar aos Favoritos<em>☆</em></div>
        <div id="row-add" class="sh-row">Adicionar à Tela de Início<em>⊞</em></div><div class="sh-row">Buscar na Página<em>⌕</em></div></div>
    </div>
    <div id="dlg" class="dlg">
      <div class="dl-top"><span>Cancelar</span><b>Adicionar à Tela de Início</b><span class="dl-ok">Adicionar</span></div>
      <div class="dl-box"><img src="assets/img/mandala-512.png"><div><div class="dl-nome">FestOff</div><div class="dl-url">festoff.com.br/up/</div></div></div>
      <p class="dl-p">Um ícone será adicionado à sua Tela de Início para que você acesse rapidamente este site.</p>
    </div>
    <div id="home" class="home ios-home">{status}{home}<div class="dock"><i></i><i></i><i></i><i></i></div></div>
    {''.join(taps)}
  </div>'''
else:
    mock = f'''
  <div class="m-in and">
    {status}
    <div id="fav" class="fav and-nt"><div class="nt-busca">Pesquisar ou digitar URL</div>
      <div class="nt-at" style="left:40px"><i></i>Notícias</div><div class="nt-at" style="left:120px"><i></i>Clima</div>
      <div class="nt-at" style="left:200px"><i></i>Vídeos</div><div class="nt-at" style="left:280px"><i></i>Mapas</div>
      <h3>Para você</h3><div class="sug"></div><div class="sug" style="top:420px"></div></div>
    <div id="pagina" class="pagina and-pg"><img src="assets/img/app.png" width="390" height="844" style="width:390px;height:844px"></div>
    <div class="ctop"><span class="hm">⌂</span>
      <div id="pill" class="pill and-pill"><span class="aa">ⓘ</span><span id="ph-txt" class="ph">Pesquisar ou digitar URL</span>
        <span id="url" class="url">{letras}</span><i id="load" class="load"></i></div>
      <span class="tabs">1</span><span class="dots">⋮</span></div>
    <div id="kb" class="kb and-kb">{kb}</div>
    <div id="menu" class="menu">
      <div class="mn-ic"><span>→</span><span>☆</span><span>⤓</span><span>ⓘ</span><span>↻</span></div>
      <div class="mn-row">Nova guia</div><div class="mn-row">Nova guia anônima</div><div class="mn-row">Histórico</div>
      <div class="mn-row">Downloads</div><div class="mn-row">Favoritos</div><div class="mn-row">Guias recentes</div>
      <div class="mn-row">Compartilhar...</div><div id="row-add" class="mn-row">Instalar app</div><div class="mn-row">Traduzir...</div>
    </div>
    <div id="veu" class="veu"></div>
    <div id="dlg" class="dlg and-dlg"><h4>Instalar app</h4>
      <div class="ad-box"><img src="assets/img/mandala-512.png"><div><div class="dl-nome">FestOff</div><div class="dl-url">festoff.com.br</div></div></div>
      <div class="ad-bt"><span>Cancelar</span><span class="ad-ok">Instalar</span></div></div>
    <div id="home" class="home and-home">{status}{home}<div class="gbar"></div></div>
    {''.join(taps)}
  </div>'''

mock_clip = ('<div id="mock" class="clip mock" data-layout-allow-overlap data-start="%.3f" data-duration="%.3f" data-track-index="3">%s</div>'
             % (I0, LEN[INST], mock))

# ---------- final ----------
F0 = ini['fim']
tw.append('tl.to("#phone",{y:240,scale:.7,opacity:0,duration:.5,ease:"power2.in"},%.3f);' % (F0 - .15))
tw.append('tl.fromTo("#fim-logo",{scale:0,rotation:-120},{scale:1,rotation:0,duration:.7,ease:"back.out(1.6)"},%.3f);' % (F0 + .25))
tw.append('tl.fromTo("#fim-url",{y:40,opacity:0},{y:0,opacity:1,duration:.45,ease:"power3.out"},%.3f);' % (F0 + .75))
tw.append('tl.fromTo("#fim-sub",{y:30,opacity:0},{y:0,opacity:1,duration:.45,ease:"power3.out"},%.3f);' % (F0 + 1.15))
tw.append('tl.fromTo("#fim-logo img",{rotation:0},{rotation:40,duration:%.2f,ease:"none"},%.3f);' % (LEN['fim'] - .9, F0 + .9))
aud('assets/sfx/riser.mp3', F0 - 1.95, .3, 2.6, mstart=1.0)
sfx('impact-bass-1', F0 + .25, .5)
sfx('pop', F0 + .75, .35)

# ---------- fundo ----------
tw.append('tl.fromTo("#bl1",{x:-60,y:0},{x:120,y:160,duration:%.1f,ease:"sine.inOut"},0);' % TOTAL)
tw.append('tl.fromTo("#bl2",{x:80,y:0},{x:-140,y:-200,duration:%.1f,ease:"sine.inOut"},0);' % TOTAL)
tw.append('tl.fromTo("#bl3",{x:0,y:0},{x:90,y:-120,duration:%.1f,ease:"sine.inOut"},0);' % TOTAL)

notif = ('<div id="notif" class="notif"><img src="assets/img/mandala-512.png"><div><b>FestOff</b><span class="agora">agora</span>'
         '<br>Vintage Culture toca daqui a 30 min. Bora pro Main Floor!</div></div>')

frame_cls = 'ios' if IOS else 'android'

html = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;overflow:hidden;background:#0d0716}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:Inter,sans-serif;background:radial-gradient(120% 80% at 50% 0%,#2a1146 0%,#140a22 55%,#0b0612 100%)}}
.blob{{position:absolute;border-radius:50%;filter:blur(120px);opacity:.55}}
#bl1{{width:620px;height:620px;left:-160px;top:180px;background:#ff5a36}}
#bl2{{width:700px;height:700px;right:-220px;top:820px;background:#c026d3}}
#bl3{{width:520px;height:520px;left:200px;top:1450px;background:#14b8a6;opacity:.35}}
#cam{{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:{OX}px {OY}px}}
#phone{{position:absolute;left:{PL}px;top:{PT}px;width:{PW}px;height:{PH}px;border-radius:{84 if IOS else 54}px;background:#0e0e10;
  box-shadow:0 0 0 3px #3a3a40,0 0 0 5px #1a1a1d,0 50px 120px rgba(0,0,0,.6),0 0 160px rgba(255,90,54,.18)}}
.screen{{position:absolute;left:{BZ}px;top:{BZ}px;width:{SW}px;height:{SH}px;border-radius:{66 if IOS else 40}px;overflow:hidden;background:#fff}}
.tela-v{{position:absolute;left:0;top:{SBH}px;width:{SW}px;height:{SH-SBH}px;object-fit:cover;object-position:50% 0}}
#sbar{{position:absolute;left:0;top:0;width:100%;height:{SBH}px;background:#f4f4f8;z-index:3;display:flex;justify-content:space-between;align-items:center;padding:{'4px 52px 0 58px' if IOS else '0 34px'};font-weight:700;font-size:{22 if IOS else 18}px;color:#111}}
#sbar.esc{{background:#1b1630;color:#fff}}
.island{{position:absolute;left:50%;top:14px;width:150px;height:42px;margin-left:-75px;border-radius:22px;background:#000;z-index:30}}
.punch{{position:absolute;left:50%;top:16px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#000;z-index:30}}
#swipe{{position:absolute;left:0;top:0;width:100%;height:100%;z-index:25;background:linear-gradient(90deg,transparent 0%,#ff5a36 30%,#c026d3 60%,transparent 100%);opacity:.95}}
.mock{{position:absolute;left:0;top:0;width:{SW}px;height:{SH}px;overflow:hidden}}
.m-in{{position:absolute;left:0;top:0;width:390px;height:844px;transform:scale({K:.5f});transform-origin:0 0;background:#fff;overflow:hidden;font-family:Inter,sans-serif;color:#111}}
.stbar{{position:absolute;left:0;top:0;width:390px;height:50px;z-index:8;display:flex;justify-content:space-between;align-items:center;padding:6px 34px 0 40px;font-weight:700;font-size:16px}}
.and .stbar{{padding:0 22px;font-size:13px;height:34px;font-weight:600}}
.st-r{{display:flex;gap:6px;align-items:center}}
.sig{{width:18px;height:11px;background:linear-gradient(90deg,#111 0 3px,transparent 3px 5px,#111 5px 8px,transparent 8px 10px,#111 10px 13px,transparent 13px 15px,#111 15px);clip-path:polygon(0 100%,100% 0,100% 100%)}}
.bat{{width:25px;height:12px;border:1.5px solid #111;border-radius:4px;position:relative}}
.bat::after{{content:"";position:absolute;left:2px;top:2px;right:6px;bottom:2px;background:#111;border-radius:1px}}
.fav{{position:absolute;left:0;top:50px;width:390px;height:700px}}
.fav h3{{position:absolute;left:24px;top:24px;font-size:22px;font-weight:700}}
.fv{{position:absolute;top:70px;width:72px;font-size:12px;text-align:center;color:#444}}
.fv i{{display:block;width:72px;height:72px;border-radius:16px;background:#e9e9ee;margin-bottom:6px}}
.sug{{position:absolute;left:24px;top:236px;width:342px;height:54px;border-radius:12px;background:#f1f1f4}}
.pagina{{position:absolute;left:0;top:48px;width:390px;height:690px;overflow:hidden;opacity:0;z-index:2}}
.pagina img{{width:390px;display:block}}
.bbar{{position:absolute;left:0;bottom:0;width:390px;height:118px;background:rgba(248,248,250,.96);border-top:1px solid #ddd;z-index:3}}
.pill{{position:absolute;left:14px;top:740px;width:362px;height:48px;border-radius:14px;background:#e6e6eb;z-index:6;display:flex;align-items:center;padding:0 14px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)}}
.aa{{font-size:15px;font-weight:600;color:#111;width:34px}}
.ph{{position:absolute;left:0;right:0;text-align:center;color:#8a8a8e;font-size:17px}}
.url{{position:absolute;left:0;right:0;text-align:center;font-size:18px;font-weight:500;color:#111}}
.ch{{opacity:0}}
.load{{position:absolute;left:0;bottom:0;height:3px;width:100%;background:#0a84ff;transform-origin:0 50%;transform:scaleX(0)}}
.tools{{position:absolute;left:0;top:796px;width:390px;height:40px;z-index:4;display:flex;justify-content:space-around;align-items:center;font-size:26px;color:#0a84ff}}
.tools .ap{{color:#0a84ff;font-size:22px}}
.share{{display:flex}}
.kb{{position:absolute;left:0;top:544px;width:390px;height:300px;background:#d1d3d9;z-index:7;transform:translateY(300px)}}
.kb b{{position:absolute;width:33px;height:44px;border-radius:6px;background:#fff;box-shadow:0 1px 0 #898a8d;font-weight:400;font-size:20px;display:flex;align-items:center;justify-content:center;color:#111}}
.kb b.esp{{font-size:15px}}
.veu{{position:absolute;inset:0;background:rgba(0,0,0,.32);z-index:9;opacity:0}}
.sheet{{position:absolute;left:0;top:300px;width:390px;height:560px;background:#f2f2f7;border-radius:14px 14px 0 0;z-index:10;transform:translateY(620px)}}
.sh-top{{display:flex;align-items:center;gap:12px;padding:18px 18px 0}}
.sh-top img{{width:52px;height:52px;border-radius:12px}}
.sh-top b{{font-size:17px}} .sh-top span{{color:#8a8a8e;font-size:14px}}
.sh-top .x{{margin-left:auto;width:30px;height:30px;border-radius:50%;background:#e3e3e8;display:flex;align-items:center;justify-content:center;font-size:13px;color:#666}}
.sh-grp{{position:absolute;left:16px;width:358px;border-radius:12px;overflow:hidden;background:#fff}}
.sh-row{{height:50px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-size:17px;border-bottom:1px solid #e5e5ea;background:#fff}}
.sh-row em{{font-style:normal;font-size:20px;color:#333}}
.dlg{{position:absolute;inset:0;background:#f2f2f7;z-index:11;transform:translateY(844px)}}
.dl-top{{display:flex;justify-content:space-between;align-items:center;padding:58px 16px 14px;font-size:16px;color:#0a84ff}}
.dl-top b{{color:#111;font-size:15px}} .dl-ok{{font-weight:700}}
.dl-box{{margin:18px 16px;background:#fff;border-radius:12px;padding:14px;display:flex;gap:14px;align-items:center}}
.dl-box img,.ad-box img{{width:62px;height:62px;border-radius:14px}}
.dl-nome{{font-size:18px;font-weight:600;border-bottom:1px solid #e5e5ea;padding-bottom:8px;width:230px}}
.dl-url{{font-size:14px;color:#8a8a8e;padding-top:8px}}
.dl-p{{margin:0 30px;font-size:13px;color:#6d6d72;line-height:1.4}}
.home{{position:absolute;inset:0;z-index:12;opacity:0}}
.ios-home{{background:linear-gradient(160deg,#ff7a45 0%,#c13584 45%,#3b1d8f 100%)}}
.and-home{{background:linear-gradient(170deg,#1f2a44 0%,#3b2a63 55%,#0e7c7b 100%)}}
.home .stbar{{color:#fff}} .home .bat{{border-color:#fff}} .home .bat::after{{background:#fff}}
.home .sig{{background:linear-gradient(90deg,#fff 0 3px,transparent 3px 5px,#fff 5px 8px,transparent 8px 10px,#fff 10px 13px,transparent 13px 15px,#fff 15px)}}
.app-ic{{position:absolute;width:64px;text-align:center;font-size:11px;color:#fff;font-weight:500}}
.app-ic i,.app-ic img{{display:block;width:62px;height:62px;border-radius:15px;margin:0 auto 5px;opacity:.92}}
.app-ic img{{opacity:1;box-shadow:0 6px 18px rgba(0,0,0,.35)}}
.and-home .app-ic i,.and-home .app-ic img{{border-radius:50%}}
.dock{{position:absolute;left:14px;bottom:20px;width:362px;height:86px;border-radius:30px;background:rgba(255,255,255,.25);display:flex;justify-content:space-around;align-items:center}}
.dock i{{width:60px;height:60px;border-radius:15px;background:rgba(255,255,255,.55)}}
.gbar{{position:absolute;left:135px;bottom:10px;width:120px;height:5px;border-radius:3px;background:rgba(255,255,255,.8)}}
.tap{{position:absolute;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid rgba(20,20,30,.55);z-index:20;opacity:0;box-shadow:0 0 18px rgba(0,0,0,.25)}}
/* android */
.ctop{{position:absolute;left:0;top:34px;width:390px;height:72px;background:#fff;z-index:6;display:flex;align-items:center;gap:8px;padding:0 10px;border-bottom:1px solid #eee}}
.hm{{font-size:22px;color:#444;width:28px;text-align:center}}
.and-pill{{position:relative;left:auto;top:auto;flex:1;height:46px;border-radius:23px;background:#eef0f4;box-shadow:none}}
.and-pill .ph,.and-pill .url{{text-align:left;padding-left:40px;font-size:16px}}
.and-pill .aa{{color:#666}}
.tabs{{width:24px;height:24px;border:2px solid #444;border-radius:5px;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;color:#444}}
.dots{{font-size:28px;color:#444;width:22px;text-align:center}}
.and-nt{{top:106px}}
.nt-busca{{position:absolute;left:24px;top:40px;width:342px;height:54px;border-radius:27px;background:#eef0f4;color:#666;font-size:16px;display:flex;align-items:center;padding-left:22px}}
.nt-at{{position:absolute;top:128px;width:64px;text-align:center;font-size:12px;color:#444}}
.nt-at i{{display:block;width:52px;height:52px;border-radius:50%;background:#e8eaf0;margin:0 auto 6px}}
.and-nt h3{{top:236px;font-size:18px}} .and-nt .sug{{top:280px;height:120px}}
.and-pg{{top:106px;height:738px}}
.and-kb{{background:#e8eaed}}
.and-kb b{{border-radius:8px;box-shadow:none}}
.menu{{position:absolute;left:150px;top:42px;width:232px;background:#fff;border-radius:14px;z-index:10;box-shadow:0 10px 40px rgba(0,0,0,.28);padding:6px 0;transform-origin:100% 0;opacity:0}}
.mn-ic{{display:flex;justify-content:space-around;font-size:19px;color:#444;padding:8px 6px 12px;border-bottom:1px solid #eee}}
.mn-row{{height:42px;display:flex;align-items:center;padding:0 18px;font-size:15px;color:#222;background:#fff}}
.and-dlg{{left:30px;right:30px;top:330px;bottom:auto;height:210px;border-radius:26px;background:#fff;transform:none;opacity:0;padding:24px}}
.and-dlg h4{{font-size:22px;font-weight:500;margin-bottom:18px}}
.ad-box{{display:flex;gap:14px;align-items:center}}
.ad-bt{{position:absolute;right:24px;bottom:22px;display:flex;gap:34px;font-size:15px;font-weight:600;color:#0b57d0}}
/* notificação */
.notif{{position:absolute;left:16px;top:{60 if IOS else 40}px;width:{SW-32}px;z-index:24;background:rgba(245,245,248,.97);border-radius:{30 if IOS else 22}px;padding:18px 20px;display:flex;gap:16px;align-items:center;font-size:22px;line-height:1.3;color:#111;box-shadow:0 12px 40px rgba(0,0,0,.35);opacity:0}}
.notif img{{width:58px;height:58px;border-radius:14px}}
.notif b{{font-size:22px}} .agora{{float:right;color:#888;font-size:18px}}
/* textos */
.titulo{{position:absolute;left:0;top:130px;width:1080px;text-align:center;z-index:40}}
.tt-in{{display:inline-block;color:#fff;font-weight:700;font-size:54px;letter-spacing:-.01em;position:relative;padding:8px 30px 18px;background:rgba(16,9,28,.8);border-radius:24px}}
.tt-in i{{position:absolute;left:22%;right:22%;bottom:8px;height:6px;border-radius:3px;background:linear-gradient(90deg,#ff5a36,#c026d3,#14b8a6);transform-origin:50% 50%}}
.leg{{position:absolute;left:90px;width:900px;top:1560px;text-align:center;z-index:40}}
.lg-in{{display:inline-block;color:#fff;font-size:62px;font-weight:400;letter-spacing:-.01em;background:rgba(16,9,28,.8);padding:10px 30px 14px;border-radius:26px;box-shadow:0 10px 30px rgba(0,0,0,.35)}}
.leg.big .lg-in{{font-size:84px;font-weight:700}}
.w{{display:inline-block}}
#fim{{position:absolute;left:0;top:0;width:1080px;height:1920px;z-index:45}}
#fim-logo{{position:absolute;left:340px;top:520px;width:400px;height:400px}}
#fim-logo img{{width:400px;height:400px}}
#fim-url{{position:absolute;left:0;width:1080px;top:1000px;text-align:center;color:#fff;font-size:104px;font-weight:900;letter-spacing:-.02em}}
#fim-sub{{position:absolute;left:0;width:1080px;top:1150px;text-align:center;color:#fff;opacity:.85;font-size:50px;font-weight:400}}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920" data-fps="30">
  <div class="blob" id="bl1"></div><div class="blob" id="bl2"></div><div class="blob" id="bl3"></div>
  <div id="cam">
    <div id="phone" class="{frame_cls}">
      <div class="screen">
        <div id="sbar"><span>9:41</span><span>{'●●● ▮' if not IOS else ''}</span></div>
        {''.join(vids)}
        {mock_clip}
        {notif}
        <div id="swipe"></div>
        <div class="{'island' if IOS else 'punch'}"></div>
      </div>
    </div>
  </div>
  {''.join(tits)}
  {''.join(legs)}
  <div id="fim" class="clip" data-start="{F0}" data-duration="{LEN['fim']}" data-track-index="7">
    <div id="fim-logo"><img src="assets/img/mandala-transparente-512.png"></div>
    <div id="fim-url">festoff.com.br</div>
    <div id="fim-sub">Funciona sem internet</div>
  </div>
  {''.join(auds)}
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
tl.set("#swipe",{{xPercent:-110}},0);
{chr(10).join(tw)}
tl.set({{}},{{}},{TOTAL});
window.__timelines["main"] = tl;
tl.seek(0);
</script>
</body>
</html>
'''
open('index.html', 'w').write(html)
print('ok', V, 'duração', TOTAL, json.dumps(ini))
