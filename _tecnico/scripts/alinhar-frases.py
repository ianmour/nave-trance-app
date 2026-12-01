#!/usr/bin/env python3
# Tempo das palavras pela FRASE: o whisper marca início/fim de cada frase curta (máx. ~4 palavras, -ml 24) em cada trecho
# da montagem; as palavras certas (textos.json) são casadas com as ouvidas e, dentro de cada frase do whisper, distribuídas
# pelas sílabas entre o início e o fim dela. Uso: alinhar-frases.py <fala.mp4> <mapa.json> <textos.json> <saida.json>
import json, subprocess, re, sys, difflib, unicodedata, os
fala, mp, tx, saida = sys.argv[1:5]
MOD = "/home/user/nave-trance-app/_tecnico/modelos/ggml-small.bin"
def nrm(s): return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
sil = lambda w: len(re.findall(r"[aeiouáéíóúâêôãõà]+", w.lower())) + (2 if w.strip(".,!?").isdigit() else 0) + 0.3
TXT = json.load(open(tx)); M0 = json.load(open(mp)); M = []
for m in M0:
    if M and M[-1]["nome"] == m["nome"]: M[-1]["fim"] = m["fim"]
    else: M.append(dict(m))
os.makedirs("/tmp/claude-0", exist_ok=True); out = []
for m in M:
    a, b = m["ini"], m["fim"]; dur = b - a
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", fala, "-vn", "-ac", "1", "-ar", "16000", "/tmp/claude-0/fr.wav"], check=True)
    subprocess.run(["rm", "-f", "/tmp/claude-0/fr.json"])
    subprocess.run(["whisper-cli", "-m", MOD, "-l", "pt", "-ml", "24", "-sow", "-oj", "-of", "/tmp/claude-0/fr", "-t", "8", "-f", "/tmp/claude-0/fr.wav"], capture_output=True)
    ouv = []  # (palavra ouvida, índice da frase)
    F = []
    for s in json.load(open("/tmp/claude-0/fr.json"))["transcription"]:
        ws = [w for w in s["text"].split() if nrm(w)]
        if not ws: continue
        F.append((s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000))
        ouv += [(w, len(F) - 1) for w in ws]
    certas = TXT[m["nome"]].split()
    sm = difflib.SequenceMatcher(None, [nrm(w) for w in certas], [nrm(w) for w, _ in ouv], autojunk=False)
    fr_de = [None] * len(certas)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n): fr_de[i + k] = ouv[j + k][1]
    # palavras sem frase: herdam a da vizinha anterior (ou seguinte)
    for i in range(len(certas)):
        if fr_de[i] is None: fr_de[i] = fr_de[i - 1] if i > 0 and fr_de[i - 1] is not None else next((x for x in fr_de[i:] if x is not None), 0)
    for i in range(1, len(certas)): fr_de[i] = max(fr_de[i], fr_de[i - 1])
    tempo = [0.0] * len(certas)
    for fi, (f0, f1) in enumerate(F):
        idx = [i for i in range(len(certas)) if fr_de[i] == fi]
        if not idx: continue
        pesos = [sil(certas[i]) for i in idx]; tot = sum(pesos); acc = f0
        for i, p in zip(idx, pesos): tempo[i] = acc; acc += (f1 - f0) * p / tot
    for k, w in enumerate(certas):
        ini = a + min(dur, tempo[k]); fim = a + min(dur, tempo[k + 1] if k + 1 < len(certas) else tempo[k] + 0.5)
        out.append({"text": w, "offsets": {"from": int(ini * 1000), "to": int(max(ini + 0.05, fim) * 1000)}})
    print(m["nome"], len(F), "frases;", " ".join(f"{w}@{a + tempo[k]:.2f}" for k, w in enumerate(certas))[:150])
json.dump({"transcription": out}, open(saida, "w"), ensure_ascii=False)
