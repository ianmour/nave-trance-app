#!/usr/bin/env python3
"""Trata só os estouros de chiado de um áudio já limpo (não mexe no resto) e acerta o volume para podcast.
Mistura suave (rampa de 60 ms) entre o áudio original e a versão tratada, para não criar estalos.
Uso: python3 -I tratar-estouros.py <entrada> <saida.mp3> <trechos.json>   (trechos = [[ini,fim,dB_a_baixar],...])"""
import json, re, subprocess, sys
ent, sai, ev = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
R = 0.06
g = "+".join(f"clip(min((t-{a-R:.2f})/{R},({b+R:.2f}-t)/{R}),0,1)" for a, b, _ in ev)
g = f"min(1,{g})"
d = max(e[2] for e in ev)
base = (f"asetnsamples=n=256,asplit[s][m];"
        f"[s]volume='1-({g})':eval=frame[seco];"
        f"[m]lowpass=f=3000:p=2,afftdn=nr=30:nf=-30,volume=-{d}dB,volume='{g}':eval=frame[trat];"
        f"[seco][trat]amix=inputs=2:normalize=0")
def ff(extra, out):
    return subprocess.run(["ffmpeg", "-nostdin", "-y", "-hide_banner", "-i", ent, "-filter_complex", base + extra] + out,
                          capture_output=True, text=True, check=True)
j = json.loads(re.findall(r"\{[^{}]*\}", ff(",loudnorm=print_format=json", ["-f", "null", "-"]).stderr)[-1])
ganho = -16 - float(j["input_i"])
ff(f",volume={ganho:.2f}dB,alimiter=limit=0.84:attack=5:release=80:level=false,aresample=48000",
   ["-c:a", "libmp3lame", "-b:a", "192k", sai])
print("ok", sai, f"ganho {ganho:+.1f} dB")
