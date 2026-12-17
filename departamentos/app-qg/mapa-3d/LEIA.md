# Mapa 3D (prévia aprovada em visual)

- `previa-mapa3d.html`: prévia do mapa desenhado em 3D + globo. Para ver: copiar para `app/up/` e abrir num servidor local (usa `vendor/`, `mundo/` e `dados.js`). NÃO publicar a prévia.
- `app/up/mundo/globo.json`: mapa-múndi simplificado (Natural Earth, domínio público): terra, países, estados e lagos grandes.
- Parâmetros da prévia: `?z=` zoom, `p=` inclinação, `noite=1`, `eu=maceio|camping`, `lon=&lat=` para o globo.

## Versão realista (mapa reto + satélite + modelos 3D)
- Mapa reto (como o do Google), o mundo se repete para os lados. A versão com globo ficou em `previa-globo.html` (a pessoa achou exagerada).
- Satélite: Sentinel-2 cloudless 2016 da EOX (CC BY 4.0, uso comercial ok, PRECISA do crédito "Sentinel-2 cloudless 2016 by EOX (Copernicus)"). Quadros em `app/up/mundo/sat/` (mundo em baixa, Nordeste médio, região/festival até z14).
- Modelos 3D: Kenney (CC0) em `app/up/modelos3d/`; three.js r170 (MIT) em `app/up/vendor/three/`. Código: `app/up/modelos3d.js` (coqueiros, árvores, barracas, barco no Artboat, palcos de lona listrada, sombras, mar com ondas e brilho).
- Texturas: waternormals (three.js, MIT); grão do chão feito da `sparse_grass` do Poly Haven (CC0).
