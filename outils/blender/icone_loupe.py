"""Icône des petites enquêtes. Usage : python icone_loupe.py <dossier des icônes>"""
import sys, os
SORTIE = os.path.abspath(sys.argv[1]); os.makedirs(SORTIE, exist_ok=True); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from PIL import Image
s=reset(64,512,512); s.render.film_transparent=True; light(46,-34,2.6,.16)
b=M(); la=mat('laiton',(.62,.42,.12),.28,metal=.9); bo=mat('manche',(.30,.13,.05),.4,(.42,.20,.08),5,coat=.4)
b.tube([(math.cos(a)*.5,0,math.sin(a)*.5) for a in [2*math.pi*i/64 for i in range(65)]],.062,la,18,False)
d=V((math.cos(-.85),0,math.sin(-.85))); b.tube([tuple(d*.55),tuple(d*.74)],.06,la,16); b.tube([tuple(d*.72),tuple(d*.80),tuple(d*1.20),tuple(d*1.42)],[.075,.10,.105,.085],bo,18); b.obj()
g=mat('verre_l',(.72,.88,.96),.05,spec=1,coat=1); g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.38; c=M(); c.lathe([(.001,-.02),(.3,-.015),(.48,0),(.3,.015),(.001,.02)],g,48,Matrix.Rotation(math.pi/2,4,'X')); c.obj()
camera((.5,-4.6,.7),(.32,0,-.27),60); f=f'{SORTIE}/l-enquetes.png'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=f; bpy.ops.render.render(write_still=True)
im=Image.open(f); im=im.crop(im.getchannel('A').point(lambda v:255*(v>60)).getbbox()); im.thumbnail((250,250),Image.LANCZOS); q=Image.new('RGBA',(256,256)); q.paste(im,((256-im.width)//2,(256-im.height)//2)); q.save(f)
