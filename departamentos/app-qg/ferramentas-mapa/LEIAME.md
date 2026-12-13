# Ferramentas do mapa do FestOff

Bibliotecas oficiais e gratuitas (instaladas com autorização):
- **MapLibre GL** (`maplibre-gl`): o motor do mapa. Uma cópia vai no app em `app/up/vendor/`.
- **PMTiles** (`pmtiles`): lê o arquivo do mapa do mundo da Protomaps e recorta só a região do festival.
- **Protomaps basemaps** (`@protomaps/basemaps`): as cores do mapa (claro e escuro).

Dados do mapa: © colaboradores do OpenStreetMap, via Protomaps.

Como usar (rodar dentro desta pasta):
- `npm install`: reinstala as bibliotecas, se a pasta `node_modules` sumir.
- `node recortar.mjs <pasta> '<regiões>'`: baixa os pedaços do mapa de uma região.
- `node scripts/estilo.mjs <saida.js>`: gera as cores do mapa.
- `node scripts/rotas.mjs`: gera as linhas do "Como chegar".
