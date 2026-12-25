"""Monta stories 1080x1920 empilhando fotos (sem texto, sem borda).

Uso: python3 montar-stories.py roteiro.json pasta_saida
roteiro.json: lista de stories; cada story é uma lista de fotos
  {"foto": "caminho.jpg", "x": 0.5, "y": 0.5}
x/y = ponto da foto que deve ficar no centro do recorte (0 a 1).
zoom (opcional, padrão 1) = aproxima a foto (1.5 = 50% mais perto).
2 fotos = metade/metade; 3 fotos = terços; 1 foto = tela cheia.
"""
import json, sys, os
from PIL import Image, ImageOps

W, H = 1080, 1920


def recorte(img, w, h, fx, fy, zoom=1.0):
    img = ImageOps.exif_transpose(img).convert("RGB")
    esc = max(w / img.width, h / img.height) * zoom  # zoom > 1 aproxima
    nw, nh = round(img.width * esc), round(img.height * esc)
    img = img.resize((nw, nh), Image.LANCZOS)
    left = min(max(round(fx * nw - w / 2), 0), nw - w)
    top = min(max(round(fy * nh - h / 2), 0), nh - h)
    return img.crop((left, top, left + w, top + h))


def main(roteiro, saida):
    os.makedirs(saida, exist_ok=True)
    for i, story in enumerate(json.load(open(roteiro)), 1):
        tela = Image.new("RGB", (W, H))
        n = len(story)
        y = 0
        for j, f in enumerate(story):
            h = H - y if j == n - 1 else H // n
            tela.paste(recorte(Image.open(f["foto"]), W, h, f.get("x", .5), f.get("y", .5), f.get("zoom", 1.0)), (0, y))
            y += h
        out = os.path.join(saida, f"story-{i:02d}.jpg")
        tela.save(out, quality=97, subsampling=0)  # cor sem perda extra
        print(out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
