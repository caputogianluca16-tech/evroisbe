# mette in fila i fotogrammi: (nome, durata di ogni stato in fotogrammi a 24 al secondo, ordine)
import subprocess,sys,os,glob
from PIL import Image
PP=list(range(18)); S={'bassi':(11,[1,2,3,4,5,6,7,8,0]),'infrangere':(13,list(range(10))),'legami':(17,[1,2,3,4,5,0]),'moholy':(20,[1,2,3,0]),'wematter':(22,[1,2,0]),'evroisbe':(4,list(range(10))*2),'genealogie':(3,[17-i for i in range(18)]+list(range(1,17))),'latency':(2.4,list(range(48))),'trittico':(2.4,list(range(30)))}
for n in sys.argv[1:]:
    d,o=S[n]; l=f'/tmp/{n}.txt'; v=f'/home/claude/evroisbe/video/anteprime/{n}-oggetto.mp4'
    with open(l,'w') as f:
        for i in o: f.write(f"file '/home/claude/mk/an/{n}_{i:03d}.png'\nduration {d/24:.5f}\n")
        f.write(f"file '/home/claude/mk/an/{n}_{o[-1]:03d}.png'\n")
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',l,'-vf','scale=960:720:flags=lanczos:out_color_matrix=bt709:out_range=tv,fps=24,format=yuv420p','-t',f'{d/24*len(o):.3f}','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-c:v','libx264','-preset','slow','-crf','21' if n not in('latency','trittico') else '23','-movflags','+faststart','-an',v],check=True); print(n,round(d/24*len(o),2),'s',os.path.getsize(v)//1024,'KB')
