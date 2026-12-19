#!/usr/bin/env python3
"""Limpa um áudio de fala (podcast/entrevista) só com filtros oficiais do FFmpeg.
Uso: python3 -I limpar-audio.py <entrada> <saida.mp3> [interferencias.json|-] [inicio] [duracao]
interferencias.json = lista [[ini,fim,dB_a_baixar], ...] em segundos (estouros de chiado por cima da voz).
v2: redução de ruído forte + portão nas pausas (o volume NÃO sobe o ruído das pausas)."""
import json, subprocess, sys, re
ent, sai = sys.argv[1], sys.argv[2]
ev = json.load(open(sys.argv[3])) if len(sys.argv) > 3 and sys.argv[3] != "-" else []
ini = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
dur = sys.argv[5] if len(sys.argv) > 5 else None
ev = [(e[0] - ini, e[1] - ini, e[2] if len(e) > 2 else 0) for e in ev]
en = "+".join(f"between(t,{a:.2f},{b:.2f})" for a, b, _ in ev) or "0"
baixar = [f"volume=-{d}dB:enable='between(t,{a:.2f},{b:.2f})'" for a, b, d in ev if d > 0]
cadeia = [
    "aformat=channel_layouts=stereo",
    "pan=mono|c0=0.25*c0+0.25*c1",           # os dois canais são iguais: vira mono, 6 dB mais baixo (os limites abaixo foram calibrados assim)
    "highpass=f=100:p=2",                     # tira o ronco grave do ambiente
    f"lowpass=f=3200:enable='{en}'",          # estouros: corta o chiado agudo só nesses trechos
    f"afftdn=nr=30:nf=-30:enable='{en}'",
    *baixar,
    "afftdn=nr=30:nf=-35:tn=1",               # chiado de fundo: redução forte
    "afftdn=nr=15:nf=-45:tn=1",               # segunda passada leve
    "lowpass=f=10000",
    "adeclick",
    "equalizer=f=250:t=q:w=1:g=-2",           # menos abafado
    "equalizer=f=3000:t=q:w=1.2:g=2.5",       # presença da voz
    "equalizer=f=6000:t=q:w=1:g=1.5",         # um pouco de brilho
    "deesser=i=0.4",
    "agate=threshold=0.03:ratio=4:range=0.2:attack=5:release=350:knee=4",  # abaixa o fundo nas pausas
]
def ff(af, out_args):
    cmd = ["ffmpeg", "-nostdin", "-y", "-hide_banner"]
    if ini: cmd += ["-ss", str(ini)]
    if dur: cmd += ["-t", dur]
    return subprocess.run(cmd + ["-i", ent, "-af", af] + out_args, capture_output=True, text=True, check=True)
# 1ª passada: medir o volume; 2ª: aplicar ganho fixo (linear), sem levantar as pausas
base = ",".join(cadeia)
m = ff(base + ",loudnorm=I=-16:TP=-1.5:LRA=20:print_format=json", ["-f", "null", "-"]).stderr
j = json.loads(re.findall(r"\{[^{}]*\}", m)[-1])
ganho = -16 - float(j['input_i'])   # ganho fixo: sobe fala e pausa por igual (não aumenta o chiado relativo)
ln = f"volume={ganho:.2f}dB,alimiter=limit=0.84:attack=5:release=80:level=false"
ff(base + "," + ln + ",aresample=48000", ["-c:a", "libmp3lame", "-b:a", "192k", sai])
print("ok", sai)
