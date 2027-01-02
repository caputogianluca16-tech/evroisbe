# i fotogrammi del passaggio: lo stesso oggetto che cambia pagina, luce o immagine
import sys,os,math; from scene import *; import scene
PC,N=56,20; O='/home/claude/mk/an/'
def va(nome,i,f,pc=PC,n=N):
    p=f'{O}{nome}_{i:03d}.png'
    if os.path.exists(p): return
    f(); scatta(p,pc=pc,n=n)
def scena(nome):
    if nome=='evroisbe': [va(nome,i,lambda:evroisbe(0,f'posa{i}.png')) for i in range(10)]
    if nome=='genealogie': [va(nome,i,lambda:genealogie(-26+52*(.5-.5*math.cos(math.pi*i/17))),pc=50,n=16) for i in range(18)]
    if nome=='infrangere': [va(nome,i,lambda:infrangere(i),n=18) for i in range(10)]
    if nome=='bassi': [va(nome,i,lambda:bassi(i),n=18) for i in range(9)]
    if nome=='wematter': [va(nome,i,lambda:wematter(i),n=18) for i in range(3)]
    if nome=='legami': [va(nome,i,lambda:legami(i),n=18) for i in range(6)]
    if nome=='moholy': [va(nome,i,lambda:moholy(i),n=18) for i in range(4)]
    if nome=='trittico': [va(nome,i,lambda:trittico(0,tuple(f'an/{t}{i+1:03d}.jpg' for t in('noia','paura','pelle'))),pc=50,n=10) for i in range(30)]
    if nome=='latency': [va(nome,i,lambda:latency(0,tuple(f'an/la{max(0,i-j*6)}.jpg' for j in range(3))),n=14) for i in range(48)]
for s in sys.argv[1:]: scena(s)
