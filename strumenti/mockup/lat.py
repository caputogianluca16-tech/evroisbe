from PIL import Image
def gira(f,o):  # 21:9 pieno sullo schermo orizzontale 2.16:1: si taglia appena ai lati
    i=Image.open(f).convert('RGB'); w,h=i.size; r=15.48/6.88; n=int(h*r); i=i.crop(((w-n)//2,0,(w-n)//2+n,h)); i.transpose(Image.Transpose.ROTATE_270).save(o,quality=95)
if __name__=='__main__':
    for k in range(3): gira(f'lat/o{k}.png',f'tex/lat{k}.jpg')
