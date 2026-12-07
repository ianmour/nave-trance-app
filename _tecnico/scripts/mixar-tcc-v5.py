#!/usr/bin/env python3
# Mixa os efeitos do som.json (gerado por gerar-tcc-v5.mjs) num único arquivo de 60 s. Uso: mixar-tcc-v5.py <projeto> <pasta dos sons> <saida.wav>
import json, subprocess, sys
P, SONS, OUT = sys.argv[1:4]
HF = "/root/.claude/skills/media-use/audio/assets/sfx/"
S = json.load(open(f"{P}/som.json"))
ins, fl = [], ""
for k, s in enumerate(S):
    arq = HF + s["arq"][4:] if s["arq"].startswith("sfx:") else f"{SONS}/{s['arq']}"
    ins += ["-i", arq]
    d = s["dur"]; ms = int(s["em"] * 1000)
    fo = min(s["fo"], d / 2); fi = min(s["fi"], d / 2)
    fl += (f"[{k}:a]atrim=start={s['ini']}:duration={d},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,"
           f"afade=t=in:d={fi},afade=t=out:st={d - fo:.3f}:d={fo},volume={s['vol']},adelay={ms}|{ms}[a{k}];")
n = len(S)
fl += "".join(f"[a{k}]" for k in range(n)) + f"amix=inputs={n}:normalize=0:duration=longest,atrim=0:55.95,afade=t=out:st=55.9:d=0.05,apad=whole_dur=61.7,alimiter=limit=0.89[o]"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *ins, "-filter_complex", fl, "-map", "[o]", "-t", "61.7", "-ar", "48000", OUT], check=True)
print("ok", n, "sons")
