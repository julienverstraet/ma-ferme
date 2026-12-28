"""La remorque des livraisons en 3D : js/remorque-donnees.js. Usage : python jeu_remorque3d.py <dossier du jeu>"""
import sys, os, re
J = sys.argv[1]; T = '/tmp/remorque3d'; os.makedirs(f'{T}/js', exist_ok=True); sys.argv = ['jeu_engins3d.py', T, 'rien']
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jeu_engins3d.py')).read()
i = src.index("open(f'{J}/js/engins-donnees.js'"); src = src[:i] + '''
import jeu_champs_rem
def faire():
    jeu_champs_rem.wheel = ferme_lib.wheel; return jeu_champs_rem.remorque()
engin('remorque', faire)
print({k: v for k, v in D['remorque'].items() if k == 'roues'})
'''
G = dict(__name__="x", __file__=os.path.abspath(__file__)); exec(compile(src, "jeu_engins3d.py", "exec"), G)
import json
open(f"{J}/js/remorque-donnees.js", "w").write("/* La remorque des livraisons en 3D, écrite par outils/blender/jeu_remorque3d.py : ne pas modifier à la main. */\nwindow.EnginsDonnees.remorque = " + json.dumps(G["D"]["remorque"], separators=(",", ":")) + ";\n")
