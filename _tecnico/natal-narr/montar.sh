#!/bin/bash
# Vídeo institucional Sonho de Natal (vertical 1080x1920): mistura Salvador Lyra (vertical) e Benedito Bentes.
# Modos: v = já vertical; c = horizontal recortado seguindo o assunto; f = horizontal inteiro num quadro, com fundo desfocado.
set -e
O=/home/user/nave-trance-app/originais/sonho-de-natal; cd "$(dirname "$0")"; mkdir -p seg; > lista.txt; > tempos.txt; > agrupados.txt
COR="null"  # sem tratamento de cor: cores originais (pedido da pessoa)
t=0
grep -v '^#' cortes.txt | while read src a b v vol n modo c0 c1; do
  if [ "${src%%:*}" = ARQ ]; then cp "${src#*:}" seg/$n.mov; echo "file 'seg/$n.mov'" >> lista.txt; continue; fi
  case ${src%%:*} in SL) p=$O/salvador-lyra-verticais;; BB) p=$O/benedito-bentes-horizontais;; BBN) p=$O/benedito-bentes-novos;; SO) p=$O/socorro;; esac
  f=$p/${src#*:}
  # vídeos HDR do iPhone (HLG): converter para cor normal (SDR) antes de tudo, senão o vermelho estoura
  TRC=$(ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of csv=p=0 "$f" | tr -d ',')
  if [ "$TRC" = "arib-std-b67" ]; then HDR="zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"; else HDR=""; fi; L=$(python3 -c "print(round($b-$a,3))"); d=$(python3 -c "print(round(($b-$a)/$v,3))")
  case $modo in
    v) VF="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,$COR";;
    c) VF="crop=ih*9/16:ih:'clip(($c0+($c1-$c0)*t/$d)*iw-ow/2,0,iw-ow)':0,scale=1080:1920,$COR";;
    k) X=$(python3 -c "
p=[tuple(map(float,x.split(':'))) for x in '$c0'.split(',')]
e=str(p[-1][1])
for (t0,a),(t1,b) in reversed(list(zip(p,p[1:]))): e=f'if(lt(t,{t1}),{a}+({b}-{a})*(t-{t0})/{t1-t0},{e})'
print(e)"); VF="crop=ih*9/16:ih:'clip(($X)*iw-ow/2,0,iw-ow)':0,scale=1080:1920,$COR";;
    f) VF="split[x][y];[x]scale=-2:1920,crop=1080:1920,boxblur=30:2,eq=brightness=-0.18:saturation=0.8[bg];[y]scale=1080:-2,$COR[fg];[bg][fg]overlay=0:(H-h)/2-60";;
  esac
  ffmpeg -nostdin -v error -y -ss $a -t $L -i "$f" -f lavfi -t $d -i anullsrc=r=48000:cl=stereo \
    -filter_complex "[0:v]${HDR}setpts=(PTS-STARTPTS)/$v,fps=30,$VF,format=yuv420p[v];[0:a]atrim=0:$L,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=$vol,alimiter=limit=0.89:level=false,afade=t=in:d=0.04,afade=t=out:st=$(python3 -c "print(max(0,$d-0.06))"):d=0.06,apad,atrim=0:$d[a0];[1:a][a0]amix=inputs=2:normalize=0,atrim=0:$d[a]" \
    -map "[v]" -map "[a]" -t $d -c:v libx264 -preset fast -crf 15 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:a pcm_s16le seg/$n.mov
  echo "file 'seg/$n.mov'" >> lista.txt
done
# narração por cima: a fala de um take continua sobre os takes seguintes (ex.: carta lida sobre as entregas)
[ -f narracao.txt ] && while read n1 n2 src a vol; do
  L=$(grep -v '^#' cortes.txt | awk '{print $6}' | sed -n "/^$n1$/,/^$n2$/p")
  for n in $L; do echo "file 'seg/$n.mov'"; done > grupo.txt
  ffmpeg -nostdin -v error -y -f concat -safe 0 -i grupo.txt -c copy seg/_g.mov
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 seg/_g.mov)
  ffmpeg -nostdin -v error -y -i seg/_g.mov -ss $a -t $d -i "$O/benedito-bentes-horizontais/${src#BB/}" -filter_complex "[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=$vol,alimiter=limit=0.89:level=false,afade=t=in:d=0.04,afade=t=out:st=$(python3 -c "print($d-0.3)"):d=0.3,apad,atrim=0:$d[a]" -map 0:v -map "[a]" -c:v copy -c:a pcm_s16le seg/$n1.mov
  for n in $L; do [ $n != $n1 ] && sed -i "/seg\/$n.mov/d" lista.txt && echo "$n" >> agrupados.txt; done
done < narracao.txt
> agrupados.txt.tmp
for n in $(grep -v '^#' cortes.txt | awk '{print $6}'); do d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 seg/$n.mov); grep -qx "$n" agrupados.txt 2>/dev/null && continue; echo "$n $t $d" >> tempos.txt; t=$(python3 -c "print(round($t+$d,4))"); done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i lista.txt -c:v copy -c:a aac -b:a 256k base.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 base.mp4
