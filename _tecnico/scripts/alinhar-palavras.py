#!/usr/bin/env python3
# Tempo de cada palavra da fala montada: o texto certo (textos.json, por trecho) + os tempos do whisper (palavra a palavra).
# Palavras que o whisper ouviu igual levam o tempo dele; as outras são encaixadas entre as vizinhas, pelas sílabas.
# Uso: alinhar-palavras.py <fala.mp4> <mapa.json> <textos.json> <saida.json>
import json, subprocess, re, sys, difflib, unicodedata
fala, mp, tx, saida = sys.argv[1:5]
def nrm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
TXT = json.load(open(tx)); M = json.load(open(mp)); nomes = []
for m in M:
    if not nomes or nomes[-1] != m["nome"]: nomes.append(m["nome"])
certas = [w for n in nomes for w in TXT[n].split()]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", fala, "-vn", "-ac", "1", "-ar", "16000", "/tmp/claude-0/alinha.wav"], check=True)
subprocess.run(["whisper-cli", "-m", "/root/tools/whisper.cpp/models/ggml-small.bin", "-l", "pt", "-ml", "1", "-sow", "-ojf", "-of", "/tmp/claude-0/alinha", "-t", "8", "-f", "/tmp/claude-0/alinha.wav"], capture_output=True)
W = [(x["text"].strip(), x["offsets"]["from"] / 1000, x["offsets"]["to"] / 1000) for x in json.load(open("/tmp/claude-0/alinha.json"))["transcription"] if nrm(x["text"])]
sm = difflib.SequenceMatcher(None, [nrm(w) for w in certas], [nrm(w[0]) for w in W], autojunk=False)
tempo = [None] * len(certas)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): tempo[a + k] = (W[b + k][1], W[b + k][2])
sil = lambda w: len(re.findall(r"[aeiouáéíóúâêôãõà]+", w.lower())) + (2 if w.strip(".,!?").isdigit() else 0) + 0.3
i = 0
while i < len(certas):
    if tempo[i]: i += 1; continue
    j = i
    while j < len(certas) and not tempo[j]: j += 1
    t0 = tempo[i - 1][1] if i > 0 else 0.0; t1 = tempo[j][0] if j < len(certas) else t0 + 0.4 * (j - i)
    pesos = [sil(w) for w in certas[i:j]]; tot = sum(pesos); acc = t0
    for k, p in enumerate(pesos): d = (t1 - t0) * p / tot; tempo[i + k] = (acc, acc + d); acc += d
    i = j
casadas = sum(1 for a, b, n in sm.get_matching_blocks() for _ in range(n))
json.dump({"transcription": [{"text": w, "offsets": {"from": int(a * 1000), "to": int(b * 1000)}} for w, (a, b) in zip(certas, tempo)]}, open(saida, "w"), ensure_ascii=False)
print(f"{casadas}/{len(certas)} palavras com tempo do whisper")
