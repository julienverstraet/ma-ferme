"""La mauvaise herbe du potager : un pissenlit avec sa racine, en terre puis arraché."""
from ferme_lib import *
from scenes import SAISON
def plante(b=None):
    v = mat('pissenlit', (.10, .28, .04), .5, (.20, .42, .08), 8, trans=.3); o = leafy(v, 13, .24, .05, .55, 1.0).mesh(); b = M(); j = mat('petale_p', (.90, .66, .02), .5, trans=.3); R.seed(4)
    for x, y, h in ((.03, -.02, .20), (-.06, .03, .15)):
        b.tube(curve([(0, 0, .01), (x * .4, y * .4, h * .6), (x, y, h)]), .006, mat('tige_p', (.30, .36, .14), .5), 8)
        for i in range(46): a = R.uniform(0, 6.283); d = V((math.cos(a), math.sin(a), R.uniform(.05, .9))).normalized() * .036; p = V((x, y, h)); s = V((-d.y, d.x, 0)).normalized() * .006; b.raw([p, p + d * .7 + s, p + d, p + d * .7 - s], [(0, 1, 2, 3)], j)
    return o, b.mesh('fleurs_p')
def pissenlit(OUT, W, SP):
    for n, cote, sol in (('herbe', .95, True), ('r-herbe', .60, False)):
        t = (384 if sol else 240) * W // 1600; s = reset(max(32, SP), t, t); light(44, -55, 4.6, .32, SAISON['ete']['col']); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
        if sol: g = M(); g.box((0, 0, -.01), (4, 4, .02), mat('s', (.13, .08, .05))); g.obj('sol').is_shadow_catcher = True
        for me in plante(): add(me, 'p', (0, 0, 0), .5, 1.25 if sol else 1)
        if not sol:
            b = M(); b.tube(([(0, 0, .01), (.012, 0, -.08), (-.006, 0, -.17), (.01, 0, -.24)]), [.018, .014, .008, .003], mat('racine_p', (.42, .28, .15), .8), 10); b.obj('racine')
        a = math.radians(36); d = 12; z = cote * .5 - .16 if sol else -.02; camera((0, -d * math.cos(a), z + d * math.sin(a)), (0, 0, z), 36 * d / cote); render(f'{OUT}/{n}.png')
