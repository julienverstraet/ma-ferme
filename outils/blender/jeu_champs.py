"""Images des champs jouables : un même champ dans chaque état, les engins vus sous 32 angles, la remorque et la botte de paille.
Usage : python jeu_champs.py <dossier des rendus> [largeur] [échantillons] [liste séparée par des virgules]
Éléments : chaume laboure seme pousse vert ble mais-pousse mais-vert mais-mur (décors) ; printemps automne (abords du champ) ; charrue semoir citerne moissonneuse (32 angles) ; remorque botte
Écrit aussi champs.json : la caméra, pour passer du sol à l'image dans js/champs.js."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from scenes import SAISON, herbe, feuille, N
from engins import tractor, combine
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 56
ETATS = ['chaume', 'laboure', 'seme', 'pousse', 'vert', 'ble', 'mais-pousse', 'mais-vert', 'mais-mur']; ABORDS = ['printemps', 'automne']; ENGINS = ['charrue', 'semoir', 'citerne', 'moissonneuse']
QUOI = sys.argv[4].split(',') if len(sys.argv) > 4 else ETATS + ABORDS + ENGINS + ['remorque', 'botte']
L, P = 24, 16                                             # champ : x de -12 à 12, y de 0 à 16
CAM = dict(x=-1, y=-20, z=28, vise=7, focale=33)         # même caméra dans js/champs.js
PENTE = math.atan2(CAM['z'], CAM['vise'] - CAM['y'])
SOLEIL = dict(elev=44, azim=-55)
ECHELLE = {'charrue': 1.5, 'semoir': 1.5, 'citerne': 1.45, 'moissonneuse': 1.3}      # engins agrandis, plus faciles à suivre
COTE = 12.6                                               # mètres couverts par une image d'engin
MILIEU = {'charrue': -1.5, 'semoir': -1.0, 'citerne': -1.9, 'moissonneuse': .6}   # point de l'engin placé au centre de l'image

def decor(etat, k='ete'):
    """k : saison des abords. La lumière reste celle de l'été, pour que toutes les images s'accordent."""
    reset(SP, W, W * 3 // 4); S = SAISON[k]; light(sun=4.6, sky=.32, col=SAISON['ete']['col'], **SOLEIL); bpy.context.scene.render.image_settings.quality = 96
    # --- autour du champ : toujours tiré dans le même ordre, donc identique d'un état à l'autre
    gm = mat('sol_' + k, S['g'][0], .9, S['g'][1], .4, .3, 9); H = lambda x, y: max(0, y - 24) ** 1.2 * .08
    grid(160, 120, 1, lambda x, y: H(x, y + 40) - .03, gm, (0, 40, 0)); R.seed(11); Q = []
    dehors = lambda x, y, m=.35: not (-L / 2 - m < x < L / 2 + m and -m < y < P + m)
    while len(Q) < 34000:
        x, y = R.uniform(-31, 29), R.uniform(-9, 26)
        if dehors(x, y): Q.append((x, y, 0, R.uniform(.12, .3) * (1.5 if N(V((x * .4, y * .4, 0))) > .15 else 1)))
    scatter(tuft(herbe(S, k), 20, 1, .05, .6, .8), Q, 'herbe', .1)
    fm = feuille(S, k); far = [tree(fm, 6, 6000, False, None, .2, i) for i in (7, 8)]; T = [[], []]
    for i in range(17): T[i % 2].append((-33 + i * 4 + R.uniform(-1, 1), 25 + R.uniform(-.8, 1.6), 0, R.uniform(.7, 1.0)))
    for t, p in zip(far, T): scatter(t, p, 'arbres')
    bu = bush(fm, .8, 1500, .1)
    for i in range(23): add(bu, 'haie', (-31 + i * 2.8 + R.uniform(-.5, .5), 21 + R.uniform(-.4, .4), .4), R.uniform(0, 6), R.uniform(.8, 1.3))
    # coquelicots et marguerites au bord
    tige = mat('tige', (.10, .25, .04), .6, trans=.3); rouge = mat('coquelicot', (.70, .02, .01), .5, trans=.35); noir = mat('coeur_n', (.02, .02, .02), .6); blanc = mat('petale_b', (.85, .84, .80), .5, trans=.3); jaune = mat('coeur_j', (.8, .5, .02), .6)
    def fleur(m, c, n, r, h):
        b = M(); b.tube([(0, 0, 0), (.02, 0, h * .6), (0, .02, h)], .008, tige, 5)
        for i in range(n): a = i * 6.283 / n; d = V((math.cos(a), math.sin(a), .35)); s = V((-math.sin(a), math.cos(a), 0)) * r * (.62 if n < 6 else .22); p = V((0, .02, h)); b.raw([p, p + d * r * .7 + s, p + d * r, p + d * r * .7 - s], [(0, 1, 2, 3)], m, True)
        b.ball((0, .02, h + r * .1), r * .28, c, 8); return b.mesh('fleur')
    for f, n in ((fleur(rouge, noir, 4, .13, .42), 170), (fleur(blanc, jaune, 9, .10, .34), 130)):
        if k == 'automne': n = 5
        q = []
        while len(q) < n:
            x, y = R.uniform(-22, 20), R.uniform(-7, 20)
            if dehors(x, y, .3) and N(V((x * .35, y * .35, n))) > -.05: q.append((x, y, 0, R.uniform(.8, 1.25)))
        scatter(f, q, 'fleurs', .15)
    # --- la terre du champ
    R.seed(23)
    if etat == 'laboure': f = lambda x, y: .03 + .24 * abs(math.sin(y * math.pi / .8)) + .08 * N(V((x * 2.2, y * 2.2, 0))) + .05 * N(V((x * 8, y * 8, 0)))
    elif etat == 'chaume': f = lambda x, y: .06 + .02 * N(V((x * 2, y * 2, 0)))
    else: f = lambda x, y: .06 + .035 * math.cos(y * 2 * math.pi / .5) + .02 * N(V((x * 5, y * 5, 0))) + .012 * N(V((x * 14, y * 14, 0)))
    bord = lambda x, y: min(1, max(0, min(L / 2 - abs(x), P / 2 - abs(y)) / .25))
    grid(L, P, .06, lambda x, y: f(x, y + P / 2) * bord(x, y) - .02, soil('terre_lab'), (0, P / 2, 0), 'champ')
    if etat == 'chaume':
        st = tuft(mat('chaume', (.60, .44, .17), .8, (.76, .60, .30), 5, rnd=.25), 15, .28, .016, .3, .15, 1)
        scatter(st, [(-11.85 + i * .27 + R.uniform(-.06, .06), .15 + j * .27 + R.uniform(-.04, .04), .05, R.uniform(.8, 1.15)) for i in range(88) for j in range(59)], 'chaume', .1)
    if etat.startswith('mais'):
        sorte = [leafy(mat('semis2', (.12, .36, .05), .5, (.22, .5, .1), 9, trans=.35), 5, .30, .035, 1.8, .7).mesh() for _ in range(2)] if etat == 'mais-pousse' else [corn(0 if etat == 'mais-vert' else 2, etat == 'mais-mur') for _ in range(3)]
        e = {'mais-pousse': 1.15, 'mais-vert': .95, 'mais-mur': 1.2}[etat]; q = [[] for _ in sorte]; ny, nx = 22, int((L - .5) / .3)
        for j in range(ny):
            for i in range(nx + 1): q[R.randrange(len(sorte))].append((-L / 2 + .25 + i * .3 + R.uniform(-.05, .05), .4 + j * (P - .8) / (ny - 1) + R.uniform(-.04, .04), .03, e * R.uniform(.92, 1.1)))
        for w, p in zip(sorte, q): scatter(w, p, 'mais', .06)
    if etat in ('pousse', 'vert', 'ble'):
        h = {'pousse': .24, 'vert': .75, 'ble': 1.0}[etat]
        if etat == 'pousse': pl = [tuft(mat('ble_vert', (.11, .34, .04), .5, (.20, .46, .08), 6, trans=.35, rnd=.2), 16, 1, .05, .5, .7, 3)]; pas, px = .5, .22
        elif etat == 'vert': pl = [wheat(mat('tige_v', (.10, .30, .04), .5, (.18, .40, .07), 4, trans=.3, rnd=.2), mat('epi_v', (.16, .36, .06), .6, (.28, .46, .12), 9, rnd=.2), 13) for _ in range(2)]; pas = px = .25
        else: pl = [wheat(mat('tige_ble', (.60, .42, .12), .6, (.74, .55, .20), 4, trans=.3, rnd=.2), mat('epi', (.68, .43, .10), .6, (.84, .60, .2), 9, rnd=.2), 13) for _ in range(2)]; pas = px = .25
        q = [[] for _ in pl]; ny, nx = int((P - .3) / pas), int((L - .3) / px)
        for j in range(ny + 1):
            for i in range(nx + 1): q[(i + j) % len(pl)].append((-L / 2 + .15 + i * px + R.uniform(-.06, .06), .15 + j * pas + R.uniform(-.05, .05), .03, h * R.uniform(.92, 1.12)))
        for w, p in zip(pl, q): scatter(w, p, 'ble', .07)
    camera((CAM['x'], CAM['y'], CAM['z']), (CAM['x'], CAM['vise'], 0), CAM['focale'])
    render(f'{OUT}/{etat}.jpg' if k == 'ete' else f'{OUT}/fond-{k}.jpg')

def transparent(t, cote, z=0, mx=0):
    s = reset(max(24, SP // 2), t, t); light(sun=4.6, sky=.32, col=SAISON['ete']['col'], **SOLEIL)
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.use_persistent_data = True
    g = M(); g.box((0, 0, -.01), (40, 40, .02), mat('s', (.22, .15, .08))); g.obj('sol').is_shadow_catcher = True
    d = 60; camera((mx, -d * math.cos(PENTE), z + d * math.sin(PENTE)), (mx, 0, z), 36 * d / cote)

def engin(n):
    """Angle k : l'avant de l'engin pointe à k × 11,25° dans le sens inverse des aiguilles d'une montre, 0 = vers la droite."""
    transparent(384 * W // 1600, COTE, .6); e = ECHELLE[n]; c = MILIEU[n] * e
    m = [combine()] if n == 'moissonneuse' else [tractor(), {'charrue': plough, 'semoir': seeder, 'citerne': tanker}[n]()]
    O = [add(x, 'e', (0, 0, 0), 0, (e, e * 1.8, e) if x.name.startswith('charrue') else e) for x in m]; os.makedirs(f'{OUT}/{n}', exist_ok=True)
    for k in range(32):
        if os.path.exists(f'{OUT}/{n}/{k:02}.png') and W == 1600: continue
        if W < 1600 and k not in (0, 5, 13, 22, 27): continue
        a = k * math.pi / 16
        for o in O: o.rotation_euler = (0, 0, a); o.location = (-c * math.cos(a), -c * math.sin(a), 0)
        render(f'{OUT}/{n}/{k:02}.png')

def balle():
    sw = mat('botte', (.62, .44, .16), .85, (.80, .62, .28), 9, 1, 40); b = M(); b.lathe([(.001, -.6), (.68, -.6), (.75, -.5), (.75, .5), (.68, .6), (.001, .6)], sw, 40, Matrix.Rotation(math.pi / 2, 4, 'X'))
    for y in (-.3, 0, .3): b.lathe([(.752, y - .012), (.762, y), (.752, y + .012)], mat('ficelle', (.35, .22, .08), .7), 40, Matrix.Rotation(math.pi / 2, 4, 'X'))
    return b.mesh('balle')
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
def objets():
    t = 640 * W // 1600
    if 'remorque' in QUOI:
        for k in range(5):
            transparent(t, 9.6, 1.0, .5); add(remorque(), 'r'); bb = balle()
            for i in range(k): add(bb, 'b', (-2.25 + i * 1.5, 0, 1.80), 0)
            render(f'{OUT}/remorque-{k}.png')
    if 'botte' in QUOI:
        for n, a in (('botte-0', .5), ('botte-1', -.6)): transparent(t // 2, 2.6, .7); add(balle(), 'b', (0, 0, .75), a); render(f'{OUT}/{n}.png')

if __name__ == '__main__':
    json.dump(dict(CAM, largeur=L, profondeur=P, cote=COTE, milieu={k: round(MILIEU[k] * ECHELLE[k], 3) for k in ENGINS}, echelle=ECHELLE), open(f'{OUT}/champs.json', 'w'), indent=1)
    for q in QUOI:
        if q in ETATS: decor(q)
        elif q in ABORDS: decor('chaume', q)
        elif q in ENGINS: engin(q)
    objets()
