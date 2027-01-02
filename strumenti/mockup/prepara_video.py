import subprocess,os
from lat import gira
V='/home/claude/evroisbe/video/'; r=lambda *a:subprocess.run(a,check=True)
# latency: lo stesso gesto su tre telefoni, ognuno in ritardo sul precedente
r('ffmpeg','-v','error','-y','-ss','13.4','-i',V+'latency.mp4','-t','4.8','-vf','fps=10,scale=960:-1','lat/a%03d.png')
n=len([f for f in os.listdir('lat') if f.startswith('a')]); print('latency',n)
for k in range(n): gira(f'lat/a{k+1:03d}.png',f'tex/an/la{k}.jpg')
for nome,ss in(('noia',12.2),('paura',9),('pelle',18.1)):
    r('ffmpeg','-v','error','-y','-ss',str(ss),'-i',V+nome+'.mp4','-t','3','-vf','fps=10,scale=-2:600',f'tex/an/{nome}%03d.jpg')
