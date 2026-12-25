#!/bin/bash
# Versão 4: carta lida até o fim, choro depois, voz editada pela pessoa + música contínua
set -e; cd "$(dirname "$0")"
VOZ=/root/.claude/uploads/054d45d1-ff4b-548a-a381-ff7c1ef499d1/5fe54b2f-copy_4FF08CDB-7077-4FB7-B13E-66FA0FE29A7F.mp4
./montar.sh > montar.log 2>&1
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 base.mp4)
OLD=53.2567; NEW=$(awk '$1=="cesta"{print $2}' tempos.txt); SH=$(python3 -c "print(round($NEW-$OLD,4))")
echo "base $D cesta $NEW shift $SH"
# cor de referência (para medir) e cor por take
ffmpeg -nostdin -v error -y -i base.mp4 -vf "$(cat cor-final.txt),format=yuv420p" -an -c:v libx264 -preset fast -crf 18 base-v2.mp4
python3 calc-gamma.py > gamma-expr.txt
# voz: a sua edição até o fim da carta, silêncio no choro, e o resto deslocado
ffmpeg -nostdin -v error -y -i "$VOZ" -filter_complex "[0:a]aresample=48000,atrim=0:$OLD,asetpts=PTS-STARTPTS[a];[0:a]aresample=48000,atrim=$OLD:92.4566,asetpts=PTS-STARTPTS[b];anullsrc=r=48000:cl=stereo,atrim=0:$SH[s];[a][s][b]concat=n=3:v=0:a=1,apad=pad_dur=7,atrim=0:$(python3 -c "print($D+6.5)")[o]" -map "[o]" -c:a pcm_s24le voz-v4.wav
X=$(cat gamma-expr.txt)
ffmpeg -nostdin -v error -y -i base.mp4 -i voz-v4.wav -map 0:v -map 1:a -vf "eq=gamma='$X':saturation=1.03:eval=frame,curves=all='0/0 0.70/0.68 1/0.90',tpad=stop_mode=clone:stop_duration=6.5,format=yuv420p" -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -preset slow -crf 15 -c:a aac -b:a 320k -t $(python3 -c "print($D+6.5)") base-v4.mp4
cp base-v4.mp4 ../hyperframes/natal-inst/assets/base.mp4
python3 - "$SH" "$D" <<'PY'
import json,sys
sh=float(sys.argv[1]);d=float(sys.argv[2])
R=json.load(open('roteiro-v3.json'))
m=lambda t: round(t+sh,3) if t>=53.2 else t
for x in R['textos']:
    if x['a']>=53.2: x['a']=round(x['a']+sh,3); x['b']=round(x['b']+sh,3)
R['zooms']=[[m(a),m(b),z0,z1] for a,b,z0,z1 in R['zooms']]
R['sons']=[[n,m(t),v] for n,t,v in R['sons']]
R['dur']=round(d,4)
json.dump(R,open('roteiro.json','w'),ensure_ascii=False,indent=1)
print('roteiro ok dur',R['dur'])
PY
cd ..; node scripts/gerar-natal-a.mjs hyperframes/natal-inst natal-inst/roteiro.json
