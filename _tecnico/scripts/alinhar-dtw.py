#!/usr/bin/env python3
# Tempo de cada palavra da legenda, preso à FALA: whisper com marcação fina de tempo (DTW, sem flash-attn), trecho por trecho
# da montagem; o texto certo (textos.json) é casado com o que o whisper ouviu; palavras não casadas são encaixadas entre as
# vizinhas pelas sílabas. Uso: alinhar-dtw.py <fala.mp4> <mapa.json> <textos.json> <saida.json>
import json, subprocess, re, sys, difflib, unicodedata, os
fala, mp, tx, saida = sys.argv[1:5]
MOD = "/home/user/nave-trance-app/_tecnico/modelos/ggml-small.bin"
def nrm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
TXT = json.load(open(tx)); M0 = json.load(open(mp)); M = []
for m in M0:
    if M and M[-1]["nome"] == m["nome"]: M[-1]["fim"] = m["fim"]
    else: M.append(dict(m))
os.makedirs("/tmp/claude-0", exist_ok=True); out = []
for m in M:
    a, b = m["ini"], m["fim"]
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", fala, "-vn", "-ac", "1", "-ar", "16000", "/tmp/claude-0/dtw.wav"], check=True)
    subprocess.run(["rm", "-f", "/tmp/claude-0/dtw.json"])
    subprocess.run(["whisper-cli", "-m", MOD, "-l", "pt", "-nfa", "-dtw", "small", "-ojf", "-of", "/tmp/claude-0/dtw", "-t", "8", "-f", "/tmp/claude-0/dtw.wav"], capture_output=True)
    W = []
    for s in json.load(open("/tmp/claude-0/dtw.json"))["transcription"]:
        for t in s["tokens"]:
            x = t["text"]
            if x.startswith("[_") or not nrm(x): continue
            tt = t.get("t_dtw", -1); tt = (tt / 100 if tt >= 0 else t["offsets"]["from"] / 1000)
            if x.startswith(" ") or not W: W.append([x.strip(), tt])
            else: W[-1][0] += x
    certas = TXT[m["nome"]].split(); dur = b - a
    sm = difflib.SequenceMatcher(None, [nrm(w) for w in certas], [nrm(w[0]) for w in W], autojunk=False)
    tempo = [None] * len(certas)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): tempo[i + k] = max(0.0, min(dur, W[j + k][1] - 0.12))
    # garante ordem crescente
    ult = -1
    for i in range(len(tempo)):
        if tempo[i] is not None:
            if tempo[i] <= ult: tempo[i] = None
            else: ult = tempo[i]
    sil = lambda w: len(re.findall(r"[aeiouáéíóúâêôãõà]+", w.lower())) + (2 if w.strip(".,!?").isdigit() else 0) + 0.3
    i = 0
    while i < len(certas):
        if tempo[i] is not None: i += 1; continue
        j = i
        while j < len(certas) and tempo[j] is None: j += 1
        t0 = tempo[i - 1] if i > 0 else 0.05; t1 = tempo[j] if j < len(certas) else min(dur - 0.2, t0 + 0.35 * (j - i + 1))
        pesos = [sil(w) for w in certas[i - 1 if i > 0 else i:j]] if i > 0 else [0] + [sil(w) for w in certas[i:j]]
        tot = sum(pesos) or 1; acc = t0
        for k in range(i, j):
            acc += (t1 - t0) * pesos[k - i] / tot; tempo[k] = acc
        i = j
    for k, w in enumerate(certas):
        ini = a + tempo[k]; fim = a + (tempo[k + 1] if k + 1 < len(certas) else min(dur, tempo[k] + 0.5))
        out.append({"text": w, "offsets": {"from": int(ini * 1000), "to": int(fim * 1000)}})
    print(m["nome"], sum(1 for t in tm if t) if (tm := [x for x in tempo]) else 0, "palavras;", " ".join(f'{w}@{a + tempo[k]:.2f}' for k, w in enumerate(certas))[:160])
json.dump({"transcription": out}, open(saida, "w"), ensure_ascii=False)
