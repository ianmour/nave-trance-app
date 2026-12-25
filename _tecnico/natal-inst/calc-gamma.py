# escurece só os takes claros demais (brilho médio acima de 135) até ~132, como o take 1
import subprocess,math,re
segs=[l.split() for l in open('tempos.txt')]
e='1.04'
for n,t,d in segs:
    t=float(t);d=float(d);m=t+d/2
    out=subprocess.run(['ffmpeg','-nostdin','-ss',str(m),'-i','base-v2.mp4','-frames:v','1','-vf','scale=108:192,signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-','-f','null','-'],capture_output=True,text=True).stdout
    y=float(re.findall(r'YAVG=([\d.]+)',out)[0])
    g=1.04
    if y>132: g=max(0.72,1.04*math.log(y/255)/math.log(127/255))
    e=f"if(gte(t\\,{t:.3f})\\,{g:.3f}\\,{e})"
print(e)
