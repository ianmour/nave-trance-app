# Reconstrói parede lisa no lugar de uma pessoa (lado esquerdo da foto), sem IA.
# Funciona quando atrás da pessoa há PAREDE LISA. A pessoa a manter precisa ter roupa azul (detecção da borda); ajustar a condição "azul" para outras cores.
# Exemplo usado (Mulheres do Agro, 03/12/2026): parede.py foto.jpg saida.jpg 230 1950 2250 700 900
#   230 = última linha sem gente no topo; 1950-2250 = faixa de parede limpa à direita; 700-900 = onde procurar a borda da pessoa que fica.
# uso: parede.py entrada saida y_limpo_fim ref_x0 ref_x1 jan_x0 jan_x1
import sys, numpy as np
from PIL import Image
ent, sai, ylim, rx0, rx1, jx0, jx1 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:])
im = np.asarray(Image.open(ent).convert('RGB')).astype(np.float32)
H, W, _ = im.shape
def suav(v, n, eixo=0):
    k = np.ones(n) / n
    pad = np.pad(v, ((n//2, n//2), (0, 0)), mode='edge') if v.ndim == 2 else np.pad(v, n//2, mode='edge')
    return np.stack([np.convolve(pad[:, c], k, 'valid') for c in range(v.shape[1])], 1) if v.ndim == 2 else np.convolve(pad, k, 'valid')
# perfil horizontal da parede (colunas), tirado das linhas de cima, sem gente
A = np.median(im[10:ylim, :jx1], axis=0)                 # (jx1, 3)
A = suav(A, 7)
# perfil vertical (luz de cima a baixo), tirado de uma faixa limpa da direita
ref = im[:, rx0:rx1]
Bv = np.median(ref, axis=1)                                # (H, 3)
Bv = suav(Bv, 41)
Bn = Bv / np.median(Bv[10:ylim], axis=0)
parede = A[None, :, :] * Bn[:, None, :]                    # (H, jx1, 3)
# granulado parecido com o da parede
res = ref - suav(np.median(ref, axis=1), 41)[:, None, :]
sd = float(np.std(res[200:H-200]))
rng = np.random.default_rng(3)
grao = rng.normal(0, sd * 0.9, (H, jx1, 1))
from PIL import ImageFilter
g = Image.fromarray(np.clip(grao[:, :, 0] * 20 + 128, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
grao = ((np.asarray(g).astype(np.float32) - 128) / 20)[:, :, None]
parede = parede + grao
# borda da pessoa que fica: primeiro pixel azul (jeans) na janela; sem azul na linha -> até jx1
r, gg, b = im[..., 0], im[..., 1], im[..., 2]
azul = (b > r + 25) & (b > 80)
lim = np.full(H, jx1)
for y in range(H):
    xs = np.nonzero(azul[y, jx0:jx1])[0]
    if xs.size: lim[y] = jx0 + xs[0]
# suaviza a borda (evita dentes) e afasta 3 px
lim = np.minimum(lim, np.convolve(np.pad(lim, 6, mode='edge'), np.ones(13)/13, 'valid').astype(int)) - 3
out = im.copy()
for y in range(H):
    L = lim[y]
    if L <= 0: continue
    out[y, :L] = parede[y, :L]
    f = min(5, L)                                          # emenda suave de 5 px
    for i in range(f):
        a = (i + 1) / (f + 1)
        x = L - f + i
        out[y, x] = parede[y, x] * (1 - a) + im[y, x] * a
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(sai, quality=95)
print('ok', W, H, 'grão', round(sd, 2))
