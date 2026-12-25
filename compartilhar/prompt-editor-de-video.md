# Prompt para transformar o Claude Code num editor de vídeo

## O que ela faz (só isso)

1. Abrir **claude.ai/code** (no computador ou no app do Claude no celular, na parte "Code").
2. Colar o texto abaixo, inteiro, e enviar.
3. Ir respondendo o que o Claude perguntar. Ele explica cada clique, um de cada vez.

Ela **não precisa saber nada de GitHub**. Se o Claude precisar disso, ele mesmo explica o que é, para que serve e onde clicar.

---

## TEXTO PARA COLAR

```
Quero que você vire o meu editor de vídeo aqui no Claude Code. Fale comigo sempre em português, com linguagem simples e sem jargão técnico. Eu NÃO sei nada de programação nem de GitHub: sempre que eu precisar fazer alguma coisa, me diga um passo de cada vez, exatamente onde clicar e o que vou ver na tela, e espere eu dizer "feito" antes do próximo. Faça a configuração toda nesta ordem, me avisando em uma linha o que está fazendo em cada passo:

PASSO 1 — CRIAR O ESPAÇO "EDIÇÃO DE VÍDEO"
- Para não perder o trabalho (suas anotações do meu estilo e as ferramentas que você criar), você precisa de uma pasta guardada no GitHub. Me explique em uma frase o que é isso (uma "gaveta" grátis na internet onde você guarda o trabalho; meus vídeos não vão para lá).
- Se eu ainda não tiver conta no GitHub ou ela não estiver conectada ao Claude, me guie clique a clique para criar a conta (grátis) e conectar.
- Depois, me ofereça criar uma pasta nova e PRIVADA chamada "edicao-de-video" (use a ferramenta de oferecer repositório novo; eu só confirmo no formulário). Se isso não funcionar, me guie para criar em github.com/new, clique a clique.
- Me diga exatamente como abrir uma conversa nova nessa pasta e o que colar lá para você continuar de onde parou.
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
- **GitHub é obrigatório?** Para começar, não. Mas o Claude do Code na nuvem roda num computador temporário: sem a "gaveta" do GitHub, o estilo dela e as ferramentas somem quando a conversa termina. Por isso o prompt pede para o Claude guiar a criação, clique a clique. Os vídeos dela nunca vão para o GitHub.
