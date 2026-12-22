#!/bin/bash
# Versão VERTICAL 1080x1920: recorta cada take horizontal (4K) em 9:16 seguindo o assunto (centros-vertical.txt).
set -e
O=/home/user/nave-trance-app/originais/sonho-de-natal; cd "$(dirname "$0")"; mkdir -p segv; > lista-v.txt
COR="eq=saturation=1.1:contrast=1.05:gamma=0.98,colorbalance=rs=0.04:gs=0.01:bs=-0.04:rm=0.03:bm=-0.03"
grep -v '^#' cortes.txt | while read f a b v vol n; do
  d=$(python3 -c "print(($b-$a)/$v)"); L=$(python3 -c "print($b-$a)")
  if [[ $f == V:* ]]; then src=$O/benedito-bentes-novos/${f#V:}; VF="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,$COR"
  else src=$O/benedito-bentes-horizontais/$f; read c0 c1 < <(awk -v n=$n '$1==n{print $2,$3}' centros-vertical.txt)
    VF="crop=ih*9/16:ih:'clip(($c0+($c1-$c0)*t/$d)*iw-ow/2,0,iw-ow)':0,scale=1080:1920,$COR"; fi
  ffmpeg -nostdin -v error -y -ss $a -t $L -i "$src" -f lavfi -t $d -i anullsrc=r=48000:cl=stereo \
    -filter_complex "[0:v]setpts=(PTS-STARTPTS)/$v,fps=30,$VF,format=yuv420p[v];[0:a]atrim=0:$L,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=$vol,apad,atrim=0:$d[a0];[1:a][a0]amix=inputs=2:normalize=0,atrim=0:$d[a]" \
    -map "[v]" -map "[a]" -t $d -c:v libx264 -preset fast -crf 17 -c:a pcm_s16le segv/$n.mov
  echo "file 'segv/$n.mov'" >> lista-v.txt
done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i lista-v.txt -c:v copy -c:a aac -b:a 256k base-vertical.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 base-vertical.mp4
