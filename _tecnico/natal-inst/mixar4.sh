#!/bin/bash
# Música contínua por baixo da voz editada pela pessoa, no mesmo equilíbrio do vídeo dela.
# Uso: ./mixar4.sh render.mp4 saida.mp4
set -e; cd "$(dirname "$0")"
IN=$1; OUT=$2; M=../musicas/christmas-spirit.mp3; T=$(mktemp -d)
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $IN); MD=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $M)
OF=$(python3 -c "print(max(0,$MD-$D-0.3))")
# calibra: música sozinha (trecho sem fala, 15 a 19,5 s) ~3 dB abaixo da voz, como no vídeo da pessoa
LM=$(ffmpeg -nostdin -ss $(python3 -c "print($OF+15)") -t 4.5 -i $M -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
LV=$(ffmpeg -nostdin -i voz-v4.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(($LV-3.1)-($LM),2))"); echo "musica $LM voz $LV ganho $G dB offset $OF"
ffmpeg -nostdin -v error -y -i $IN -ss $OF -i $M -i voz-v4.wav -filter_complex "
[1:a]aresample=48000,volume=${G}dB,afade=t=in:d=1.0,apad,atrim=0:$D,afade=t=out:st=$(python3 -c "print($D-1.2)"):d=1.2[m];
[2:a]aresample=48000,apad,atrim=0:$D[k];
[m][k]sidechaincompress=threshold=0.03:ratio=4:attack=40:release=700[md];
[0:a]aresample=48000[v];[v][md]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95:level=false[a]" -map "[a]" -c:a pcm_s24le $T/mix.wav
J=$(ffmpeg -nostdin -i $T/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -nostdin -v error -y -i $IN -i $T/mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart $OUT
rm -r "${T:?}"
