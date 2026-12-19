#!/usr/bin/env python3
"""Limpa um áudio de fala (podcast/entrevista) só com filtros oficiais do FFmpeg.
Uso: python3 -I limpar-audio.py <entrada> <saida.mp3> [interferencias.json] [inicio] [duracao]
interferencias.json = lista [[ini,fim,dB_a_baixar], ...] em segundos (trechos com chiado forte por cima da voz)."""
import json, subprocess, sys
ent, sai = sys.argv[1], sys.argv[2]
ev = json.load(open(sys.argv[3])) if len(sys.argv) > 3 and sys.argv[3] != "-" else []
ini = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
dur = sys.argv[5] if len(sys.argv) > 5 else None
# trechos relativos ao corte de teste
ev = [(e[0] - ini, e[1] - ini, e[2] if len(e) > 2 else 0) for e in ev]
en = "+".join(f"between(t,{a:.2f},{b:.2f})" for a, b, _ in ev) or "0"
# abaixa o volume de cada trecho até o nível da voz em volta (o 3º número do json, em dB)
baixar = [f"volume=-{d}dB:enable='between(t,{a:.2f},{b:.2f})'" for a, b, d in ev if d > 0]
cadeia = [
    "pan=mono|c0=0.5*c0+0.5*c1",            # os dois canais são iguais: vira mono
    "highpass=f=75",                         # tira ronco grave
    f"lowpass=f=3200:enable='{en}'",         # interferência: corta o chiado agudo só nesses trechos
    f"afftdn=nr=30:nf=-30:enable='{en}'",    # interferência: redução forte de ruído só nesses trechos
    *baixar,
    "afftdn=nr=12:nf=-45:tn=1",              # ruído de fundo geral (leve, acompanha o ruído)
    "adeclick",                              # estalos curtos
    "equalizer=f=250:t=q:w=1:g=-2.5",        # menos "abafado"
    "equalizer=f=3000:t=q:w=1.2:g=2",        # mais presença/clareza na voz
    "deesser=i=0.4",                         # suaviza "s" fortes
    "acompressor=threshold=-24dB:ratio=3:attack=10:release=200:makeup=2",
    "loudnorm=I=-16:TP=-1.5:LRA=9",          # volume padrão de podcast
    "aresample=48000",
]
cmd = ["ffmpeg", "-nostdin", "-y", "-v", "error"]
if ini: cmd += ["-ss", str(ini)]
if dur: cmd += ["-t", dur]
cmd += ["-i", ent, "-af", ",".join(cadeia), "-c:a", "libmp3lame", "-b:a", "192k", sai]
subprocess.run(cmd, check=True)
print("ok", sai)
