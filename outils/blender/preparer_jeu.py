"""Convertit les rendus 4:3 (ferme.jpg, traite.jpg, potager.jpg, moisson.jpg) en WebP pour le jeu
et y découpe le portrait de la vache (poulailler et poules : preparer_poulailler.py). Usage : python preparer_jeu.py <dossier des rendus>"""
import os, sys
from PIL import Image      # pip install pillow
S = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'images', '')
for n in 'ferme traite potager moisson'.split(): Image.open(f'{S}/{n}.jpg').convert('RGB').save(f'{D}decors/4x3/{n}.webp',quality=86,method=5)
for id,s,x,y,t in (('marguerite','traite',438,180,84),):
    m=Image.open(f'{S}/{s}.jpg').convert('RGB'); k=m.width/640; m.crop(tuple(round(v*k) for v in (x-t/2,y-t/2,x+t/2,y+t/2))).resize((240,240),Image.LANCZOS).save(f'{D}portraits/{id}.webp',quality=88)
