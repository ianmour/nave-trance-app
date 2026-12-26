# Gera falas com a voz da pessoa (Chatterbox multilíngue, local).
# Uso: voz-clone.py <falas.json> <amostra.wav> <pasta_saida> [cena1,cena2...]
import json, sys, os, torch, torchaudio
_load = torch.load
torch.load = lambda *a, **k: _load(*a, **{**k, 'map_location': torch.device('cpu')})
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
falas = json.load(open(sys.argv[1])); ref = sys.argv[2]; out = sys.argv[3]
so = sys.argv[4].split(',') if len(sys.argv) > 4 else list(falas)
os.makedirs(out, exist_ok=True)
torch.set_num_threads(os.cpu_count())
m = ChatterboxMultilingualTTS.from_pretrained(device=torch.device('cpu'))
for c in so:
    torch.manual_seed(7)
    wav = m.generate(falas[c], language_id='pt', audio_prompt_path=ref, exaggeration=0.5, cfg_weight=0.5)
    torchaudio.save(os.path.join(out, c + '.wav'), wav, m.sr)
    print(c, round(wav.shape[-1] / m.sr, 2), flush=True)
