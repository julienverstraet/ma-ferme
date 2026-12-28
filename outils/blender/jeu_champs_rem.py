"""La remorque des champs, reprise de jeu_champs.py pour le hangar."""
from ferme_lib import *
def remorque():
    v = mat('outil_vert', (.03, .22, .06), .35, coat=.5); bo = mat('plateau', (.40, .25, .12), .75, (.52, .34, .18), 4, .4, 40); j = mat('jaune', (.8, .48, .03), .35, coat=.4); st = mat('acier', (.55, .54, .52), .28, metal=1); b = M(); w = M()
    for i in range(9): b.box((0, -.96 + i * .24, 1.0), (6.2, .225, .06), bo)
    for s in (-1, 1): b.box((0, s * 1.09, .97), (6.24, .06, .16), v); b.box((0, s * .4, .85), (6.0, .1, .2), v)
    for s in (-1, 1):
        for y in (-1, -.5, 0, .5, 1): w.tube([(s * 3.05, y, 1.0), (s * 3.1, y, 1.95)], .03, v, 8)
        for z in (1.45, 1.93): w.tube([(s * 3.08, -1, z), (s * 3.08, 1, z)], .03, v, 8)
        for x in (-1.9, 1.9): wheel(w, (x, s * .92, .45), .45, .3, j, 16)
    for x in (-1.9, 1.9): b.box((x, 0, .45), (.12, 1.7, .12), v)
    w.tube([(3.0, 0, .75), (4.4, 0, .5)], .06, v, 10); w.lathe([(.05, 0), (.1, .02), (.05, .04)], st, 16, Matrix.Translation((4.48, 0, .48))); return _m(b, w, 'remorque')
def _m(b, w, n): o = b.obj(bevel=.012); apply(o); return join([o, w.obj()], n)
