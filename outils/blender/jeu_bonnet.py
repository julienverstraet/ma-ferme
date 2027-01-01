"""Le bonnet de laine (js/tricot.js) : trois formes tricotées, en laine claire, et pour chacune une carte qui dit à quelle bande appartient chaque point.
Le jeu colorie lui-même les bandes : une seule image par forme suffit pour tous les bonnets. Aussi le rouet, sa roue, la laine brute, les brins et la bobine.
Usage : python jeu_bonnet.py <dossier des rendus> [taille] [échantillons] [noms]
Sortie : bonnet-<forme>.png (lumière) et bonnet-<forme>-carte.png : rouge = hauteur dans la partie (0 en bas), vert = partie (85 revers, 170 corps, 255 pompon)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True); W = int(sys.argv[2]) if len(sys.argv) > 2 else 480; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 64; SEULS = sys.argv[4].split(',') if len(sys.argv) > 4 else []

def laine(nom='laine'):
    m = mat(nom, (.72, .70, .66), .95, bump=.35, bscale=260); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value = .55; b.inputs['Sheen Roughness'].default_value = .6; return m
def maille(u, v, cols, rangs):
    """Relief du jersey : des colonnes de petits V. u, v en tours et en hauteur, de 0 à 1."""
    x = (u * cols) % 1; a = abs(x - .5); y = v * rangs + a * 1.15; t = .5 + .5 * math.cos(2 * math.pi * y); return (1 - (2 * abs(2 * a - .5)) ** 2 * .9) * (.45 + .55 * t ** .7)
def cotes(u, v, cols):
    x = (u * cols) % 1; return .5 + .5 * math.cos(2 * math.pi * x)
def tricot(prof, n, m, relief, part, nom, k=420, axe=(0, 0), plis=None, bas=0., haut=1.):
    """Surface tournée autour de prof : [(rayon, z)], avec son relief, et la couleur de sa carte."""
    P = curve([(r, 0, z) for r, z in prof], 1) if False else [V((r, 0, z)) for r, z in prof]; L = [0]
    for i in range(1, len(P)): L.append(L[-1] + (P[i] - P[i - 1]).length)
    vs, fs, cs = [], [], []
    for j in range(n + 1):
        v = j / n; d = v * L[-1]; i = max(1, next((q for q in range(1, len(L)) if L[q] >= d - 1e-9), len(L) - 1)); t = (d - L[i - 1]) / (L[i] - L[i - 1]); p = P[i - 1].lerp(P[i], t); a = P[max(0, i - 1)]; b = P[i]; nn = V((b.z - a.z, 0, -(b.x - a.x))).normalized()
        for q in range(k):
            u = q / k; h = relief(u, v); r, z = p.x + nn.x * h, p.z + nn.z * h; w = plis(u, v) if plis else (0, 0, 0); c = 2 * math.pi * u; vs.append((r * math.cos(c) + w[0], r * .94 * math.sin(c) + w[1], z + w[2])); cs.append((bas + (haut - bas) * v, part, 0, 1))
    for j in range(n):
        for q in range(k): fs.append((j * k + q, j * k + (q + 1) % k, (j + 1) * k + (q + 1) % k, (j + 1) * k + q))
    me = bpy.data.meshes.new(nom); me.from_pydata(vs, [], fs); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(fs)); at = me.color_attributes.new('carte', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cs): at.data[i].color = c
    me.update(); return add(me, nom)
def lisse(pts, k=10):
    """Courbe douce par les points (rayon, z)."""
    return [(p.x, p.z) for p in curve([(r, 0, z) for r, z in pts], k)]
def pompon(c, r, m, n=2600):
    b = M(); rn = random.Random(3)
    for i in range(n):
        d = V((rn.gauss(0, 1), rn.gauss(0, 1), rn.gauss(0, 1))).normalized(); e = r * rn.uniform(.86, 1.06); p = V(c) + d * r * .35; f = d + V((rn.uniform(-.14, .14), rn.uniform(-.14, .14), rn.uniform(-.2, .04))); b.tube([p, V(c) + d * e * .7, V(c) + f.normalized() * e], [.010, .011, .007], m, 5, False)
    me = b.mesh('pompon'); at = me.color_attributes.new('carte', 'FLOAT_COLOR', 'POINT')
    for v in me.vertices: at.data[v.index].color = (min(1, max(0, (v.co.z - c[2]) / r * .5 + .5)), 1, 0, 1)
    return add(me, 'pompon')
RM = .062
def rond(m, h=1.22, pointe=0):
    corps = lisse([(.985, .20), (1.03, .42), (.99, .72), (.82, .98), (.52, 1.15), (.20, h - .01), (.02, h)] if not pointe else [(.985, .20), (1.03, .42), (.98, .78), (.82, 1.12), (.60, 1.42), (.34, 1.66), (.12, 1.80), (.02, 1.83)])
    pl = None
    if pointe: pl = lambda u, v: (.55 * max(0, v - .45) ** 1.6 * 1.7, 0, -.55 * max(0, v - .62) ** 1.5 * 1.6)
    o = [tricot(corps, 420 if not pointe else 520, m, lambda u, v: RM * maille(u, v, 38, 19 if not pointe else 25) * (1 - .5 * v ** 4), 170 / 255, 'corps', plis=pl)]
    o.append(tricot(lisse([(1.0, -.10), (1.07, -.08), (1.085, .06), (1.085, .22), (1.055, .34), (1.0, .355), (.97, .30)], 6), 120, m, lambda u, v: .050 * cotes(u, v, 46) * (1 if .08 < v < .9 else .5) + .006 * math.sin(v * 110), 85 / 255, 'revers')); return o
def oreilles(m):
    o = rond(m)
    for s in (-1, 1):
        vs, fs, cs = [], [], []; n, k = 90, 60
        for j in range(n + 1):
            v = j / n; z = .02 - v * .62; w = .46 * (1 - v ** 2.4) ** .55 + .02 * (1 - v)
            for q in range(k + 1):
                u = (q / k - .5) * 2; a = (0 if s > 0 else math.pi) - s * .42 + u * w * 1.02 * -s; r = 1.05 - .10 * v + .026 * maille(q / k * 9 / 38, 1 - v, 38, 9); vs.append((r * math.cos(a), r * .94 * math.sin(a), z)); cs.append((1 - v, 85 / 255, 0, 1))
        for j in range(n):
            for q in range(k): a = j * (k + 1) + q; fs.append((a, a + 1, a + k + 2, a + k + 1))
        me = bpy.data.meshes.new('oreille'); me.from_pydata(vs, [], fs); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(fs)); at = me.color_attributes.new('carte', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(cs): at.data[i].color = c
        me.update(); q = add(me, 'oreille'); mo = q.modifiers.new('e', 'SOLIDIFY'); mo.thickness = .05; o.append(q)
        b = M()
        for i in range(3):
            P = [V((s * .86 + .035 * math.cos(t * 15 + i * 2.1), -.40 + .03 * math.sin(t * 15 + i * 2.1), -.56 - t * .42)) for t in [j / 30 for j in range(31)]]; b.tube(P, .034, m, 8)
        for i in range(60): a = R.uniform(0, 6.28); b.tube([(s * .86, -.40, -.98), (s * .86 + .08 * math.cos(a), -.40 + .08 * math.sin(a), -1.16 + R.uniform(-.03, .03))], .010, m, 5, False)
        me = b.mesh('tresse'); at = me.color_attributes.new('carte', 'FLOAT_COLOR', 'POINT')
        for v in me.vertices: at.data[v.index].color = (.5, 1, 0, 1)
        o.append(add(me, 'tresse'))
    return o
CAD = dict(rond=((0, .62), 3.05), long=((.10, .78), 3.05), oreilles=((0, .32), 3.05))      # centre x, z et hauteur du cadre
def lumiere(): light(46, -44, 3.3, .22, (1, .94, .86))
def rendre(nom, c, h, carte=True, w=W, ht=None):
    s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.resolution_x = w; s.render.resolution_y = ht or w; cam = camera((c[0], -14, c[1] + .9), (c[0], 0, c[1]), 50); cam.data.type = 'ORTHO'; cam.data.ortho_scale = h; render(f'{OUT}/{nom}.png')
    if not carte: return
    e = bpy.data.materials.new('carte'); e.use_nodes = True; n = e.node_tree.nodes; n.clear(); a = n.new('ShaderNodeVertexColor'); a.layer_name = 'carte'; em = n.new('ShaderNodeEmission'); o = n.new('ShaderNodeOutputMaterial'); e.node_tree.links.new(a.outputs[0], em.inputs[0]); e.node_tree.links.new(em.outputs[0], o.inputs[0])
    for q in s.objects:
        if q.type == 'MESH': q.data.materials.clear(); q.data.materials.append(e)
    s.view_settings.view_transform = 'Raw'; s.view_settings.look = 'None'; s.view_settings.exposure = 0; s.cycles.samples = 8; s.cycles.use_denoising = False; s.cycles.pixel_filter_type = 'BOX'; render(f'{OUT}/{nom}-carte.png')
def bonnet(f):
    for pom in (False, True):
        s = reset(SP, W, W); s.view_settings.exposure = -.75; m = laine(); lumiere(); {'rond': rond, 'long': lambda q: rond(q, pointe=1), 'oreilles': oreilles}[f](m)
        if pom: pompon((0, 0, 1.40) if f != 'long' else (.86, 0, 1.52), .27, m)
        rendre(f'bonnet-{f}' + ('-pompon' if pom else ''), *CAD[f])
# --- le rouet, vu de face : le pied et la roue sont deux images ; le jeu fait tourner la roue
def rouet(quoi):
    s = reset(SP, W, W); s.view_settings.exposure = -1.0; lumiere(); w = mat('rouet', (.34, .17, .07), .45, (.50, .28, .13), 5, .25, 30, coat=.25); c = mat('rouet_c', (.52, .32, .16), .5, (.64, .43, .24), 6, .2, 30, coat=.2); b = M(); RY = R_(math.pi / 2, 4, 'X') if False else Matrix.Rotation(math.pi / 2, 4, 'X')
    if quoi == 'roue':
        T = Matrix.Identity(4) @ RY; b.lathe([(.80, -.06), (.96, -.06), (.97, -.02), (.945, 0), (.97, .02), (.96, .06), (.80, .06), (.80, -.06)], w, 72, T); b.lathe([(.001, -.12), (.12, -.12), (.15, -.06), (.15, .06), (.12, .12), (.001, .12)], c, 36, T)
        for i in range(10): a = i * math.pi / 5; d = V((math.cos(a), 0, math.sin(a))); b.tube([d * t for t in (.12, .24, .34, .46, .58, .70, .84)], [.032, .030, .050, .030, .046, .030, .036], c, 14)
        b.tube([(0, -.13, 0), (.0, -.13, .30)], .022, fer_(), 8); b.ball((0, -.17, .31), .045, c, 14); b.obj('roue'); rendre('rouet-roue', (0, 0), 2.1, False); return
    b.box((.62, .15, -1.15), (3.0, .36, .12), w)
    for x in (-.55, .62): b.tube([(x, .0, -1.1), (0 if x < 0 else 0, .22, .02)], [.055, .045], c, 14)
    for x, y in ((-.7, -.10), (1.9, -.1), (.6, .5)): b.tube([(x * .94, y * .4, -1.12), (x, y, -1.60), (x * 1.06, y, -1.95)], [.055, .075, .045], c, 14)
    b.tube([(1.62, .1, -1.15), (1.62, .1, -.80), (1.62, .1, -.42)], [.05, .075, .04], c, 14); b.tube([(1.94, .1, -1.15), (1.94, .1, -.80), (1.94, .1, -.42)], [.05, .075, .04], c, 14); b.box((1.78, .1, -.40), (.50, .12, .08), w); b.ball((1.62, .1, -.30), .055, c, 14); b.ball((1.94, .1, -.30), .055, c, 14)
    b.box((-.05, -.12, -1.86), (.95, .34, .05), w, rx=.10); b.tube([(-.05, -.02, -1.84), (0, .10, -.10)], .020, c, 8); b.obj('rouet', bevel=.008); rendre('rouet', (.55, -.55), 3.5, False)
def fer_(): return mat('fer_r', (.10, .10, .11), .35, metal=.8)
def brute():
    """Une touffe de laine pas encore filée."""
    s = reset(SP, W, W); s.view_settings.exposure = -.85; lumiere(); m = laine('brute'); b = M(); rn = random.Random(5)
    for i in range(5200):
        g = V((rn.gauss(0, 1), rn.gauss(0, 1), rn.gauss(0, 1))).normalized() * rn.uniform(.55, 1); a = V((g.x * .62, g.y * .45, .30 + g.z * .36)); d = V((rn.gauss(0, 1), rn.gauss(0, 1), rn.gauss(0, .7))).normalized(); e = d.cross(V((0, 0, 1))).normalized(); r_ = rn.uniform(.04, .085); P = [a + d * (t * .16) + (e * math.cos(t * 9) + V((0, 0, 1)) * math.sin(t * 9)) * r_ * .55 for t in [j / 9 for j in range(10)]]; b.tube(P, .0085, m, 4, False)
    b.ball((0, 0, .30), .36, m, 20, (1.5, 1, .7)); b.obj('brute'); rendre('laine-brute', (0, .30), 1.75, False)
def brin():
    s = reset(SP, W // 2, W // 2); s.view_settings.exposure = -.9; lumiere(); p = mat('paille_b', (.66, .47, .16), .6, (.82, .64, .28), 14, .2, 40); b = M(); b.tube([(-.8, 0, -.05), (-.2, 0, .03), (.25, 0, .0), (.8, 0, .10)], [.045, .05, .046, .03], p, 10); b.tube([(-.1, -.02, .02), (.2, -.05, .24), (.42, -.05, .38)], [.03, .024, .012], p, 8); b.ball((-.1, 0, .02), .058, p, 12); b.obj('brin'); rendre('brin', (0, .12), 1.9, False, W // 2)
def bobine(n):
    s = reset(SP, W // 2, W // 2); s.view_settings.exposure = -.9; lumiere(); w = mat('bob', (.42, .23, .10), .45, (.58, .36, .18), 6, .2, 30, coat=.25); m = laine('fil'); b = M(); T = Matrix.Rotation(math.pi / 2, 4, 'Y')
    for x in (-.55, .55): b.lathe([(.001, -.05), (.36, -.05), (.40, 0), (.36, .05), (.001, .05)], w, 40, Matrix.Translation((x, 0, 0)) @ T)
    b.tube([(-.72, 0, 0), (.72, 0, 0)], .09, w, 18)
    if n:
        r0 = .10 + n * .075
        for k in range(26): x = -.47 + k * .94 / 25; r_ = r0 * (1 - .10 * abs(k / 12.5 - 1) ** 3); b.tube([(x + .022 * math.sin(3 * t), r_ * math.cos(t), r_ * math.sin(t)) for t in [2 * math.pi * q / 40 for q in range(41)]], .026, m, 8, False)
        b.lathe([(r0 - .01, -.48), (r0 - .01, .48)], m, 30, T)
    b.obj('bobine'); rendre(f'bobine-{n}', (0, 0), 1.75, False, W // 2)
TOUT = {**{f'bonnet-{f}': (lambda f=f: bonnet(f)) for f in CAD}, 'rouet': lambda: rouet(''), 'roue': lambda: rouet('roue'), 'brute': brute, 'brin': brin, **{f'bobine-{i}': (lambda i=i: bobine(i)) for i in range(4)}}
for nom, f in TOUT.items():
    if not SEULS or nom in SEULS: R.seed(7); f()
