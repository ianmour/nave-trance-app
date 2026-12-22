#!/bin/bash
# Monta a base do Sonho de Natal (Benedito Bentes): cortes em 1920x1080 30fps, cor quente. Original só é lido.
set -e
O=/home/user/nave-trance-app/originais/sonho-de-natal; cd "$(dirname "$0")"; mkdir -p seg; > lista.txt
COR="eq=saturation=1.1:contrast=1.05:gamma=0.98,colorbalance=rs=0.04:gs=0.01:bs=-0.04:rm=0.03:bm=-0.03"
grep -v '^#' cortes.txt | while read f a b v vol n; do
  if [[ $f == V:* ]]; then src=$O/benedito-bentes-novos/${f#V:}
    VF="split[x][y];[x]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=40:2,eq=brightness=-0.12[bg];[y]scale=-2:1080[fg];[bg][fg]overlay=(W-w)/2:0,$COR"
  else src=$O/benedito-bentes-horizontais/$f; VF="scale=1920:1080,$COR"; fi
  d=$(python3 -c "print(($b-$a)/$v)")
  ffmpeg -nostdin -v error -y -ss $a -t $(python3 -c "print($b-$a)") -i "$src" -f lavfi -t $d -i anullsrc=r=48000:cl=stereo \
    -filter_complex "[0:v]setpts=(PTS-STARTPTS)/$v,fps=30,$VF,format=yuv420p[v];[0:a]atrim=0:$(python3 -c "print($b-$a)"),asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=$vol,apad,atrim=0:$d[a0];[1:a][a0]amix=inputs=2:normalize=0,atrim=0:$d[a]" \
    -map "[v]" -map "[a]" -t $d -c:v libx264 -preset fast -crf 17 -c:a pcm_s16le seg/$n.mov
  echo "file 'seg/$n.mov'" >> lista.txt; echo "$n $d"
done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i lista.txt -c copy base.mov
ffprobe -v error -show_entries format=duration -of csv=p=0 base.mov
