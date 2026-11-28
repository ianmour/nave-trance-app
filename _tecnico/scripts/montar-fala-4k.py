#!/usr/bin/env python3
# Monta a fala em 4K (resolução e cor originais do iPhone, SEM tratamento de cor) a partir de trechos
# [[nome, arquivo, início_aprox, fim_aprox, (opcional) "duro"], ...].
# Cada trecho: começa logo antes da 1ª palavra e termina com folga depois da última (folga maior para não comer
# "s"/"f" do fim). Pausas internas longas (>= 0,5 s de silêncio total) viram 0,24 s; nunca corta dentro de palavra.
# "duro" = não estender o fim além do marcado (quando logo depois vem um "sabe?" etc.).
# "fixo" = começar exatamente no início marcado (quando o trecho começa colado na palavra anterior).
# Áudio: limpeza de ruído, voz mais presente, compressão, -12 LUFS (como na versão aprovada).
# Uso: python3 montar-fala-4k.py <trechos.json> <saida.mp4> <pasta dos originais>
import json, subprocess, sys, numpy as np
T = json.load(open(sys.argv[1])); saida = sys.argv[2]; ORI = sys.argv[3].rstrip("/")
FPS = 24  # o iPhone gravou a 24 quadros: mantém, sem inventar quadros
TRAT = ("highpass=f=85,afftdn=nr=14:nf=-48:tn=1,equalizer=f=200:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.4:g=3,"
        "equalizer=f=7500:t=q:w=2:g=-2,acompressor=threshold=-24dB:ratio=4:attack=5:release=110:makeup=5,alimiter=limit=0.95")

def energia(arq, a, b):  # 1 valor a cada 10 ms, banda toda (pega o "s" do fim das palavras)
    x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", arq, "-af", "highpass=f=70",
        "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True).stdout, np.int16) / 32768
    fr = x[:len(x) // 160 * 160].reshape(-1, 160); return 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)

P = []
for t in T:
    nome, arq, s, e = t[:4]; op = t[4] if len(t) > 4 else ""; duro, fixo = "duro" in op, "fixo" in op; arq = f"{ORI}/{arq}.MOV"
    a = max(0, s - 0.4); db = energia(arq, a, e + 0.6); piso = max(np.percentile(db, 12), -65)
    forte, fraco = db > piso + 14, db > piso + 6
    i0, i1 = int((s - a) * 100), min(len(db) - 1, int((e - a) * 100))
    on = next(i for i in range(max(0, i0 - 25), len(db)) if forte[i:i + 3].all()); k = on
    while k > 0 and fraco[k - 1] and on - k < 15: k -= 1
    ini = max(0, k - 5)
    if fixo: ini = i0
    off = max(i for i in range(min(i0 + 10, i1), i1 + 1) if forte[max(0, i - 2):i + 1].all()); k = ult = off
    lim = i1 + (3 if duro else 35)
    while k < min(len(db) - 1, lim) and k - ult <= 18:
        k += 1
        if fraco[k]: ult = k
    fim = min(len(db), ult + (6 if duro else 12))
    pos, run = ini, 0
    for i in range(ini, fim):
        if not fraco[i]: run += 1
        else:
            if run >= 50:  # silêncio total de 0,5 s ou mais: guarda 0,12 s de cada lado
                P.append([nome, arq, round(a + pos / 100, 3), round(a + (i - run + 12) / 100, 3)]); pos = i - 12
            run = 0
    P.append([nome, arq, round(a + pos / 100, 3), round(a + fim / 100, 3)])
json.dump(P, open(saida + ".pecas.json", "w"), indent=1)

ins, v, au, cc, acc, mapa = [], "", "", "", 0.0, []
for i, (nome, arq, s, e) in enumerate(P):
    nq = max(1, round((e - s) * FPS)); d = nq / FPS
    ins += ["-ss", f"{max(0, s - 0.5):.3f}", "-t", f"{d + 1.0:.3f}", "-i", arq]
    pre = min(0.5, s)  # o -ss entra 0,5 s antes; descarta esse começo por quadros e amostras exatos
    pq, ps = round(pre * FPS), round(pre * 48000)
    v += f"[{i}:v]setpts=PTS-STARTPTS,fps={FPS},trim=start_frame={pq}:end_frame={pq + nq},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[v{i}];"
    au += (f"[{i}:a]aresample=48000,{TRAT},atrim=start_sample={ps}:end_sample={ps + nq * 2000},asetpts=PTS-STARTPTS,"
           f"afade=t=in:d=0.006,afade=t=out:st={d - 0.010:.4f}:d=0.010[a{i}];")
    cc += f"[v{i}][a{i}]"; mapa.append({"nome": nome, "arq": arq, "s": s, "e": e, "ini": round(acc, 4), "fim": round(acc + d, 4)}); acc += d
tmp = saida + ".tmp.mov"
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *ins, "-filter_complex", v + au + cc + f"concat=n={len(P)}:v=1:a=1[v][a]",
                "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "12", "-c:a", "pcm_s16le",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", tmp], check=True)
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-12:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
ln = (f"loudnorm=I=-12:TP=-1.0:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
      f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", tmp, "-c:v", "copy", "-af", ln, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", saida], check=True)
subprocess.run(["rm", "-f", tmp]); json.dump(mapa, open(saida + ".mapa.json", "w"), indent=1)
print(f"ok {acc:.2f}s, {len(P)} pedaços")
