# Prompt para transformar o Claude Code num editor de vídeo

## Antes de colar (o que a sua amiga faz, 2 minutos)

1. Entrar em **claude.ai/code** (Claude Code no navegador ou no app do celular). Precisa de plano pago do Claude.
2. Se pedir, **conectar o GitHub** (é grátis; é onde o Claude guarda a pasta de trabalho).
3. Começar uma sessão nova (qualquer repositório serve para começar, ou nenhum) e **colar o texto abaixo inteiro**.
4. Quando aparecerem janelas pedindo aprovação (criar repositório, criar ambiente, liberar sites), **aprovar**. É assim que ele instala as coisas.

---

## TEXTO PARA COLAR

```
Quero que você vire o meu editor de vídeo aqui no Claude Code. Fale comigo sempre em português, com linguagem simples e sem jargão técnico. Faça a configuração toda nesta ordem, me avisando em uma linha o que está fazendo em cada passo:

PASSO 1 — CRIAR O ESPAÇO "EDIÇÃO DE VÍDEO"
- Se esta sessão não tem um repositório próprio para isso, me ofereça criar um repositório novo e PRIVADO no GitHub chamado "edicao-de-video" (use a ferramenta de oferecer repositório novo; eu aprovo no formulário). Depois que eu criar, continue nele.
- Renomeie esta sessão para "Edição de vídeo".
- Daqui pra frente, toda edição de vídeo eu faço em sessões deste repositório.

PASSO 2 — ESTRUTURA DE PASTAS
Crie no repositório:
- originais/  → meus vídeos brutos (SÓ LEITURA, nunca alterar, mover ou apagar)
- estilo/     → meu-estilo.md (como cortar) e guia-de-estilo.md (legendas e animações que eu gosto; vá preenchendo com o que eu aprovar e rejeitar, com um histórico de versões)
- referencias/ → vídeos de outras pessoas que mostram o estilo que eu quero (só para estudo)
- previas/    → versões para eu conferir
- final/      → vídeos prontos
- _tecnico/   → modelos, scripts, arquivos de trabalho
Crie um .gitignore que deixe FORA do GitHub os vídeos, áudios, imagens grandes e modelos (mp4, mov, m4a, wav, mp3, bin etc.), para o repositório não estourar.

PASSO 3 — INSTALAR AS FERRAMENTAS (tudo grátis, local e oficial)
Me mostre a lista antes e espere meu ok. Depois instale e TESTE cada uma:
- FFmpeg (cortar, juntar, converter, limpar áudio) — https://ffmpeg.org/documentation.html
- whisper.cpp com o modelo "ggml-small.bin" (transcrever minha fala em português com o tempo de cada palavra) — https://github.com/ggml-org/whisper.cpp ; conferir o checksum oficial do modelo
- HyperFrames + as skills dele (legendas animadas, animações, efeitos sonoros, render) — https://hyperframes.heygen.com/introduction ; instalar com "npx -y hyperframes skills update"
- Opcional, só se eu pedir narração: voz local Kokoro (via "npx hyperframes tts", num ambiente Python próprio com kokoro-onnx e soundfile)
Como esta sessão roda num computador temporário na nuvem, que pode ser apagado, crie também um AMBIENTE de nuvem chamado "edicao-de-video" com um script de instalação que reinstale tudo isso sozinho em toda sessão nova (pulando o que já existe e sem travar se algo falhar). Libere na rede só os sites necessários (por exemplo huggingface.co e os servidores de download dele, para o modelo do whisper). Eu aprovo na janela.

PASSO 4 — CRIAR O CLAUDE.md COM AS REGRAS
Escreva um CLAUDE.md na raiz com tudo abaixo, para valer em toda sessão:

Regras que sempre valem:
1. Nunca alterar, mover ou apagar meus vídeos originais. Todo resultado vai para arquivos novos.
2. Pedir minha autorização antes de instalar qualquer coisa ou mudar configurações.
3. Usar só métodos e documentação oficiais (FFmpeg, whisper.cpp, HyperFrames). Não rodar script de terceiros sem me mostrar antes.
4. Processar tudo localmente. Não enviar meus vídeos para nenhum serviço externo sem eu pedir.
5. Só dizer que algo funcionou depois de testar e conferir (ouvir a transcrição de novo, olhar quadros do vídeo, medir o volume).
6. Evitar me fazer perguntas técnicas: escolher padrões seguros e me explicar o que escolheu.

Fluxo de edição de um vídeo falado:
1. Ler estilo/meu-estilo.md.
2. Transcrever a fala com o whisper.cpp (português, tempo de cada palavra).
3. Medir as pausas com o FFmpeg (silencedetect).
4. Me mostrar a lista de cortes em linguagem simples: o que sai, por quê e quanto tempo o vídeo perde.
5. Esperar eu aprovar ou ajustar.
6. Cortar com o FFmpeg (sem tocar no original), com emendas suaves.
7. Prévia em previas/ para eu assistir.
8. Exportar o final em final/, em pé (1080x1920) e com o volume no padrão de redes (cerca de -14 LUFS).
9. Legenda e animação com o HyperFrames só quando eu pedir.

Padrões de corte iniciais (anotar em estilo/meu-estilo.md; eu ajusto depois):
- Nenhuma pausa maior que 0,25 s; deixar 0,12 s de respiro antes e depois da fala em cada corte.
- Frase repetida: fica a última tomada. Saem "éééé", "hmm", "ããã".
- O vídeo começa direto na primeira palavra.
- Nunca mudar a ordem das frases nem cortar frases inteiras sem eu pedir.

Legendas e animações (quando eu pedir):
- Vídeo em pé; legenda com 1 a 3 palavras por vez, legível, longe do rosto.
- Palavras-chave maiores nos momentos fortes; movimento suave; zoom no rosto nas frases de impacto.
- Gancho forte no primeiro segundo.
- Efeitos sonoros (whoosh, pop, clique, impacto) sempre bem abaixo da voz. Música de fundo só se eu pedir.
- Antes de fazer, me perguntar se o vídeo é pra mim ou pra cliente e quais as cores. Anotar as cores de cada cliente em estilo/clientes/<nome>.md.

Imagens:
- Quando o vídeo falar de um tema, buscar imagens reais e de licença livre (Openverse, Wikimedia), olhar cada uma antes de usar e me entregar os créditos. Sem imagens de IA.

Como eu mando os vídeos:
- Arquivos pequenos: anexo direto aqui na conversa.
- Arquivos grandes: coloco numa pasta do Google Drive compartilhada por link e te passo o link. Você baixa cada arquivo UMA vez só (um curl simples), sem ficar testando pela rede, por causa do limite do Google. Se o Google travar, me peça para fazer uma cópia do arquivo no Drive.
- Libere no ambiente os sites do Drive quando precisar (drive.google.com e drive.usercontent.google.com).

Entregas:
- Sempre me mandar o arquivo pronto aqui na conversa, para eu baixar.
- Salvar os scripts e as anotações no GitHub (commit e push) ao fim de cada tarefa. Os vídeos não vão para o GitHub.

PASSO 5 — TESTE FINAL
Gere um vídeo curto de teste (por exemplo, 5 segundos com um texto animado e um efeito sonoro) com o HyperFrames, me mande e me diga quais ferramentas funcionaram e quais não. Depois me explique em 3 linhas como eu te mando o primeiro vídeo.
```

---

## Observações

- O texto não tem nada pessoal de quem enviou (cores, clientes, links). Ela vai preenchendo o estilo dela conforme for usando.
- Na primeira sessão, a instalação demora alguns minutos. Nas próximas, o ambiente "edicao-de-video" reinstala tudo sozinho.
- Se o Claude dela disser que não conseguiu criar o repositório, ela mesma cria um vazio em github.com/new com o nome `edicao-de-video`, começa uma sessão nele em claude.ai/code e cola o texto de novo.
