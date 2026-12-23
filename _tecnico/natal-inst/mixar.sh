#!/bin/bash
# Mistura a música de Natal no vídeo: abaixa sozinha quando alguém fala (a voz da base guia o abaixamento)
# e alinha o FIM natural da música com o fim do vídeo. Volume final -14 LUFS (duas passadas).
# Uso: ./mixar.sh entrada.mp4 saida.mp4
set -e; cd "$(dirname "$0")"
IN=$1; OUT=$2; M=../musicas/christmas-spirit.mp3; T=$(mktemp -d)
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $IN); MD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $M)
OF=$(python3 -c "print(max(0,$MD-$D-0.3))")
ffmpeg -nostdin -v error -y -i $IN -ss $OF -i $M -i base.mp4 -filter_complex "
[1:a]aresample=48000,volume=0.18,afade=t=in:d=1.5,apad,atrim=0:$D[m];
[2:a]aresample=48000,apad,atrim=0:$D[k];
[m][k]sidechaincompress=threshold=0.02:ratio=8:attack=40:release=600[md];
[0:a]aresample=48000[v];[v][md]amix=inputs=2:normalize=0:duration=first[a]" -map "[a]" -c:a pcm_s16le $T/mix.wav
J=$(ffmpeg -nostdin -i $T/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -v error -y -i $IN -i $T/mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $OUT
rm -r "${T:?}"
