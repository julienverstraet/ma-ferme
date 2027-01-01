"""Images de l'hiver : le hangar (engins à laver), la table des graines, et les poussins du printemps.
Usage : python jeu_hiver.py <dossier des rendus> [largeur] [échantillons] [hangar,graines,loupes,poussin]
Écrit aussi hangar.json et graines.json : place de chaque morceau, en fraction du décor 4:3."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
from scenes import SAISON, N
from engins import tractor, combine
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 56; H = W * 3 // 4
QUOI = sys.argv[4].split(',') if len(sys.argv) > 4 else ['hangar', 'graines', 'loupes', 'poussin']

def montrer(o, oui):
    for q in [o, *o.children_recursive]: q.hide_render = not oui
def morceau(nom, boite, P):
    s = bpy.context.scene; x0, y0, x1, y1 = boite; a, b, c, d = round(x0 * W), round(x1 * W), round((1 - y1) * H), round((1 - y0) * H)
    s.render.use_border = s.render.use_crop_to_border = True; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = a / W, b / W, c / H, d / H
    render(f'{OUT}/{nom}.jpg'); P[nom] = [round(v, 5) for v in (a / W, 1 - d / H, (b - a) / W, (d - c) / H)]
def boite(o, m=.012):
    s = bpy.context.scene; q = [world_to_camera_view(s, s.camera, o.matrix_world @ V(c)) for c in o.bound_box]
    return max(0, min(p.x for p in q) - m), max(0, 1 - max(p.y for p in q) - m), min(1, max(p.x for p in q) + m), min(1, 1 - min(p.y for p in q) + m)

def salir(o):
    """Ajoute des croûtes de boue sur toutes les matières d'un engin, surtout vers le bas."""
    for i, m in enumerate(o.data.materials):
        m = m.copy(); o.data.materials[i] = m; n, L = m.node_tree.nodes, m.node_tree.links; b = n.get('Principled BSDF')
        if not b: continue
        tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 2.6; t.inputs['Detail'].default_value = 8; t.inputs['Roughness'].default_value = .62; L.new(tc.outputs['Object'], t.inputs['Vector'])
        s = n.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], s.inputs[0]); r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = 2.4; r.inputs[3].default_value = .16; r.inputs[4].default_value = -.05; L.new(s.outputs['Z'], r.inputs[0])
        a = n.new('ShaderNodeMath'); L.new(t.outputs['Fac'], a.inputs[0]); L.new(r.outputs[0], a.inputs[1]); g = n.new('ShaderNodeMapRange'); g.inputs[1].default_value = .53; g.inputs[2].default_value = .57; L.new(a.outputs[0], g.inputs[0])
        t2 = n.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value = 26; L.new(tc.outputs['Object'], t2.inputs['Vector']); c = n.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .35; c.color_ramp.elements[1].position = .65; c.color_ramp.elements[0].color = (.15, .09, .045, 1); c.color_ramp.elements[1].color = (.30, .20, .11, 1); L.new(t2.outputs['Fac'], c.inputs[0])
        terre = n.new('ShaderNodeBsdfDiffuse'); L.new(c.outputs[0], terre.inputs[0]); out = n.get('Material Output'); avant = out.inputs[0].links[0].from_socket; mx = n.new('ShaderNodeMixShader'); L.new(g.outputs[0], mx.inputs[0]); L.new(avant, mx.inputs[1]); L.new(terre.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])

def hangar():
    reset(SP, W, H); s = bpy.context.scene; s.render.image_settings.quality = 96; s.view_settings.exposure = -.45; light(34, -28, 3.6, .28, (1, .90, .78))
    neige = mat('neige_sol', (.80, .84, .92), .8, (.90, .93, .98), .5, .3, 6); beton = mat('beton', (.36, .34, .31), .85, (.50, .47, .43), 2.2, .5, 24)
    grid(120, 70, .8, lambda x, y: .1 * N(V((x * .15, y * .15, 0))) + max(0, y - 14) ** 1.2 * .06, neige, (0, 38.2, -.08))
    grid(26, 11, .1, lambda x, y: .012 * N(V((x * 1.4, y * 1.4, 0))), beton, (0, -2.2, 0));
    # La neige est poussée sur les bords : devant, sur les côtés et contre le mur. Le milieu reste dégagé pour les engins.
    def congere(x, y):
        n = N(V((x * .55, y * .55, 3))); fin = N(V((x * 2.6, y * 2.6, 1)))
        h = max((-5.0 - y + .9 * n) * .30, (abs(x) - 7.6 + .8 * n) * .34, ((y - 2.15 + .35 * n) * .55 if abs(x) > 2.9 else -1))
        return min(.42, h) * (1 + .10 * n) + .035 * n + .012 * fin - .03
    grid(26, 11.6, .07, lambda x, y: congere(x, y - 2.5), neige, (0, -2.5, 0), 'congeres')
    bois = planks('bardage', (.33, .21, .12), (.45, .30, .18), .22); pou = mat('poutre', (.24, .15, .085), .8, (.36, .24, .14), 4, .5, 30)
    b = M()
    for x0, x1 in ((-9.5, -2.6), (2.6, 9.5)): b.box(((x0 + x1) / 2, 3.2, 2.6), (x1 - x0, .1, 5.4), bois)      # mur du fond, grande porte ouverte au milieu
    b.box((0, 3.2, 4.9), (5.4, .1, 1.0), bois); b.obj('mur'); b = M()
    for x in (-9, -5.8, -2.7, 2.7, 5.8, 9): b.box((x, 3.08, 2.6), (.24, .22, 5.4), pou)
    for z in (1.4, 4.35): b.box((-5.9, 3.10, z), (6.4, .14, .18), pou); b.box((5.9, 3.10, z), (6.4, .14, .18), pou)
    b.box((0, 3.05, 4.35), (5.6, .2, .26), pou); b.obj('charpente', bevel=.015)
    b = M(); [b.ball((x, 3.12, z), .17, neige, 12, (1.9, 1.3, .8 + .25 * N(V((x, 2, 0))))) for x, z in [(-9.6 + i * .24, 5.40 if abs(-9.6 + i * .24) > 2.65 else 5.46) for i in range(81)]]; b.obj('neige_mur')
    far = [tree(feuille_nue(), 7, 100, True, None, .2, i) for i in (7, 8)]
    for i, (x, y) in enumerate(((-3.4, 20), (-.8, 25), (1.8, 19), (4.2, 26), (-6, 27))): add(far[i % 2], 'arbre', (x, y, .3), i * 2.1, 1.0)
    fence([(-9, 13), (9, 13)], False, 1.1, 2.0)
    ml = mat('etabli', (.40, .25, .12), .7, (.55, .36, .19), 5, .3, 30); b = M(); b.box((-7.4, 2.4, 1.0), (2.6, .8, .1), ml)      # établi et seaux
    for x in (-8.5, -6.3): b.box((x, 2.4, .5), (.12, .7, 1.0), ml)
    b.obj('etabli', bevel=.01); add(bucket(), 'seau', (-7.9, 2.35, 1.05), .3, 1.1); add(bucket(), 'seau', (-6.9, 2.3, 1.05), 1.3, 1.1); st = straw(40, .3); scatter(st, [(R.uniform(-9, 9), R.uniform(1.4, 3.0), .01, R.uniform(.7, 1.3)) for _ in range(900)], 'paille', .3)
    E = {}
    for n, f, x, y, a, e in (('tracteur', tractor, -3.15, -1.0, -.42, 1.12), ('moissonneuse', combine, 3.55, .55, math.pi + .62, .84)):
        p = add(f(), n, (x, y, .02), a, e); m = p.data.copy(); q = add(m, n + '_sale', (x, y, .02), a, e); salir(q); E[n] = (p, q)
    camera((0, -12.6, 3.7), (0, .4, 1.25), 36); bpy.context.view_layer.update(); P = {}
    for p, q in E.values(): montrer(q, False)
    render(f'{OUT}/hangar-decor.jpg')
    for n, (p, q) in E.items(): montrer(p, False); montrer(q, True); morceau('sale-' + n, boite(q), P); montrer(p, True); montrer(q, False)
    json.dump(dict(morceaux=P), open(f'{OUT}/hangar.json', 'w'), indent=1)
def feuille_nue(): return mat('nu', (.2, .15, .1))

SACHETS = ['tomate', 'mais', 'carotte', 'citrouille', 'salade']      # de gauche à droite
BOLS = ['citrouille', 'carotte', 'mais', 'salade', 'tomate']
def graine(n, fin=False):
    """Une graine reconnaissable, en vrai relief. fin : plus détaillée, pour la vue de près. Rend (forme, nombre dans un bol)."""
    L, l, e, cotes, creux, prof, a, c, k = {
        'citrouille': (.150, .050, .015, 0, 0, lambda v: math.sin(math.pi * v ** .72) ** .55, mat('g_cit', (.62, .47, .24), .5, (.76, .62, .38), 8), mat('g_cit2', (.84, .74, .54), .5), 46),
        'mais': (.078, .038, .022, 0, 0, lambda v: (.42 + .58 * min(1, v * 2.2)) * (1 - max(0, v - .72) ** 2 * 7) ** .5, mat('g_mais', (.80, .42, .03), .32, (.90, .56, .07), 9, coat=.4, rnd=.1), mat('g_mais2', (.88, .78, .55), .6), 105),
        'tomate': (.060, .025, .009, 0, 0, lambda v: math.sin(math.pi * v ** .85) ** .6, mat('g_tom', (.50, .33, .14), .9, (.66, .48, .25), 30, .5, 60), mat('g_tom2', (.60, .44, .22), .9), 230),
        'carotte': (.060, .0125, .0095, 9, .26, lambda v: math.sin(math.pi * v) ** .6, mat('g_car', (.20, .115, .05), .85, (.30, .19, .09), 40, .5, 90), mat('g_car2', (.58, .44, .25), .8), 300),
        'salade': (.072, .0105, .008, 6, .22, lambda v: math.sin(math.pi * v ** .8) ** .9, mat('g_sal', (.030, .024, .022), .55, (.085, .065, .05), 40, .3, 90), mat('g_sal2', (.14, .11, .09), .6), 300)}[n]
    b = M(); U, H_ = (72, 40) if fin else (24, 10); bouts = lambda v: max(.0004, prof(min(.9995, max(.0005, v))))
    vs = [((i / H_ - .5) * L, l * bouts(i / H_) * math.cos(u) * (1 + creux * math.cos(cotes * u)), e * bouts(i / H_) * math.sin(u) * (1 + creux * math.cos(cotes * u))) for i in range(H_ + 1) for u in [2 * math.pi * q / U for q in range(U)]]
    def clair(i, q):
        u = 2 * math.pi * (q + .5) / U; v = (i + .5) / H_
        return v < .20 if n == 'mais' else abs(math.cos(u)) > .80 if n == 'citrouille' else math.cos(cotes * u) > .55 if cotes else False
    f = {False: [], True: []}
    for i in range(H_):
        for q in range(U): f[clair(i, q)].append((i * U + q, i * U + (q + 1) % U, (i + 1) * U + (q + 1) % U, (i + 1) * U + q))
    b.raw(vs, f[False], a, True)
    if f[True]: b.raw(vs, f[True], c, True)
    if n == 'tomate' and fin:      # un fin duvet
        for _ in range(420):
            v, u = R.uniform(.03, .97), R.uniform(0, 6.283); q = V(((v - .5) * L, l * prof(v) * math.cos(u), e * prof(v) * math.sin(u))); d = V((R.uniform(-.3, .3), math.cos(u), math.sin(u) * 1.6)).normalized() * .0020; b.tube([tuple(q), tuple(q + d)], .00022, c, 4, False)
    return b.mesh('graine_' + n), k
def loupes():
    """La même poignée vue de tout près, dans un rond : images/hiver/loupe-<graine>.webp."""
    for n in BOLS:
        t = 460 * W // 1600; s = reset(max(40, SP), t, t); s.view_settings.exposure = -1.15; s.render.image_settings.quality = 95; light(44, -50, 4.0, .34, (1, .94, .84))
        g, _ = graine(n, True); ech = {'citrouille': .62, 'mais': .92, 'tomate': 1.35, 'carotte': 1.45, 'salade': 1.35}[n]      # les petites restent plus petites que les grandes
        fond = mat('feutre', (.10, .20, .16), .95, (.13, .25, .20), 30, .3, 120); grid(2, 2, .04, lambda x, y: 0, fond, (0, 0, 0)); R.seed(5); P = []; u = {'citrouille': .088, 'mais': .062, 'tomate': .066, 'carotte': .060, 'salade': .066}[n] 
        for i in range(-3, 4):
            for j in range(-3, 4):
                x, y = (i + .5 * (j % 2)) * u * 1.12, j * u * .86
                if math.hypot(x, y) < .150: P.append((x + R.uniform(-.1, .1) * u, y + R.uniform(-.1, .1) * u))
        for x, y in P: add(g, 'g', (x, y, .012), R.uniform(0, 6.28), ech)
        camera((0, -.30, .62), (0, 0, 0), 76); render(f'{OUT}/loupe-{n}.jpg')
GROS = 1.35      # un peu agrandies, pour mieux les reconnaître
def graines():
    reset(SP, W, H); s = bpy.context.scene; s.render.image_settings.quality = 96; s.view_settings.exposure = -.75; light(42, -52, 3.6, .30, (1, .90, .76))
    bois = mat('table', (.36, .21, .11), .55, (.52, .33, .18), 3, .35, 26, coat=.1); b = M()
    for i in range(12): b.box((0, -4.41 + i * .62, -.05), (9.6, .605, .1), bois)
    b.obj('table', bevel=.015); mur = planks('mur_cabane', (.40, .27, .16), (.54, .38, .24), .2); b = M(); b.box((-3.1, 3.0, 1.6), (3.4, .1, 3.6), mur); b.box((3.1, 3.0, 1.6), (3.4, .1, 3.6), mur); b.box((0, 3.0, .15), (2.9, .1, .7), mur); b.obj('mur')
    blanc = mat('cadre', (.80, .78, .73), .5); b = M(); b.box((0, 2.93, .52), (3.1, .22, .09), blanc)
    for x in (-1.45, 0, 1.45): b.box((x, 2.96, 1.7), (.09, .1, 2.4), blanc)
    b.box((0, 2.96, 1.45), (2.9, .08, .07), blanc); b.obj('fenetre', bevel=.01)
    grid(80, 40, .8, lambda x, y: .2 * N(V((x * .2, y * .2, 0))) - 1.4, mat('neige_sol', (.80, .84, .92), .8, (.90, .93, .98), .5, .3, 6), (0, 24, 0)); far = tree(feuille_nue(), 7, 100, True, None, .2, 7)
    for x, y in ((-4, 16), (1.5, 20), (5, 15)): add(far, 'arbre', (x, y, -1.3), x, .9)
    terre = mat('bol', (.42, .19, .10), .55, (.54, .27, .15), 6, .2, 30, coat=.15); kraft = mat('kraft', (.56, .40, .24), .85, (.66, .49, .31), 14, .25, 60); ficelle = mat('ficelle', (.30, .18, .08), .8)
    o = M(); o.lathe([(.001, 0), (.26, 0), (.40, .10), (.475, .24), (.485, .25), (.47, .255), (.385, .12), (.25, .035), (.001, .03)], terre, 48); bol = o.mesh('bol'); X = [-2.72, -1.36, 0, 1.36, 2.72]; J = {}; pts = {}
    for i, n in enumerate(BOLS):
        add(bol, 'bol', (X[i], .95, 0), 0, 1.18); g, k = graine(n); P = []
        for j in range(k): a = R.uniform(0, 6.283); r = .40 * math.sqrt(R.random()); P.append((X[i] + math.cos(a) * r, .95 + math.sin(a) * r, .125 + .13 * (1 - (r / .42) ** 2) + R.uniform(0, .03) + r * .12, R.uniform(.9, 1.1) * GROS))
        q = M(); q.lathe([(.001, .235), (.21, .215), (.40, .14), (.425, .11)], g.materials[0], 30); J[n] = [scatter(g, P, 'tas', 1.2), q.obj('fond_tas', (X[i], .95, -.01))]; pts['bol-' + n] = (X[i], .95, .18)
    for i, n in enumerate(SACHETS):      # sachets de papier posés à plat, un peu bombés ; le dessin est ajouté par le jeu
        x, y = X[i], -1.05; vs = []; a = (.03, -.04, .02, .05, -.03)[i]
        for v in range(13):
            for u in range(11): p, q = u / 10 * 2 - 1, v / 12 * 2 - 1; z = .015 + .10 * (1 - p ** 4) * (1 - max(0, q) ** 3) * (1 - max(0, -q) ** 6) + .004 * N(V((p * 3, q * 3, i))); vs.append((p * .52 * math.cos(a) - q * .70 * math.sin(a), p * .52 * math.sin(a) + q * .70 * math.cos(a), z))
        b = M(); b.raw(vs, [(r * 11 + c, r * 11 + c + 1, (r + 1) * 11 + c + 1, (r + 1) * 11 + c) for r in range(12) for c in range(10)], kraft, True); b.obj('sachet', (x, y, .005)); b = M(); b.box((0, .56, .055), (1.06, .22, .02), kraft); b.obj('rabat', (x, y, .01), a, bevel=.006); b = M(); b.tube([(-.54, .47, .05), (0, .46, .10), (.54, .47, .05)], .012, ficelle, 8); b.obj('ficelle', (x, y, .01), a); pts['sachet-' + n] = (x, y - .06, .1)
    camera((0, -6.6, 5.6), (0, .16, 0), 42); bpy.context.view_layer.update(); render(f'{OUT}/graines-decor.jpg'); P = {}
    def cadre(x, y, r, z=.15): q = [world_to_camera_view(s, s.camera, V((x + a, y + b, z + c))) for a in (-r, r) for b in (-r, r) for c in (-.15, .15)]; return min(p.x for p in q), 1 - max(p.y for p in q), max(p.x for p in q), 1 - min(p.y for p in q)
    for i, n in enumerate(BOLS):
        for o in J[n]: o.hide_render = True
        morceau('vide-' + n, cadre(X[i], .95, .60), P)
        for o in J[n]: o.hide_render = False
    pt = lambda p: (lambda q: [round(q.x, 5), round(1 - q.y, 5)])(world_to_camera_view(s, s.camera, V(p)))
    json.dump(dict(morceaux=P, points={k: pt(v) for k, v in pts.items()}, sachet=[round(v, 5) for v in cadre(X[2], -1.05, .6, .05)]), open(f'{OUT}/graines.json', 'w'), indent=1)

def poussin():
    for pose in ('debout', 'pas1', 'pas2', 'picore'):
        t = 240 * W // 1600; s = reset(max(32, SP), t, t); light(36, 42, 5.2, .3, (1, .86, .64)); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
        b = M(); du = mat('duvet', (.80, .50, .06), .95, (.90, .66, .16), 18, .6, 60, sss=.15); or_ = mat('patte', (.80, .36, .06), .5); oe = mat('oeil_p', (.006, .006, .006), .05, coat=1); bas = pose == 'picore'
        b.ball((-.01, 0, .115), .085, du, 24, (1.15, .92, .95)); b.ball((-.095, 0, .135), .030, du, 12, (1.3, .8, .8)); tx, tz = (.105, .10) if bas else (.062, .215)
        b.ball((tx, 0, tz), .058, du, 24, (1, .94, .98)); b.ball(((tx + .04) / 2, 0, (tz + .13) / 2), .055, du, 16)
        bx, bz = (tx + .035, tz - .058) if bas else (tx + .062, tz - .008); b.tube([(tx + .035, 0, tz - .03) if bas else (tx + .045, 0, tz - .005), (bx, 0, bz)], [.013, .003], or_, 10)
        for s_ in (-1, 1):
            b.ball((tx + .030, s_ * .046, tz + .012), .009, oe, 10); b.ball((-.015, s_ * .076, .12), .048, du, 14, (1.35, .32, .8)); dx = {'debout': 0, 'pas1': .03, 'pas2': -.03, 'picore': 0}[pose] * s_
            b.tube([(0, s_ * .035, .05), (dx, s_ * .037, .006)], .0055, or_, 8)
            for a in (-.5, 0, .5): b.tube([(dx, s_ * .037, .005), (dx + .032 * math.cos(a), s_ * .037 + .032 * math.sin(a), .003)], .004, or_, 6)
        b.obj('poussin'); g = M(); g.box((0, 0, -.01), (3, 3, .02), mat('s', (.4, .3, .18))); g.obj('sol').is_shadow_catcher = True
        a = math.radians(22); d = 10; z = .13; camera((0, -d * math.cos(a), z + d * math.sin(a)), (0, 0, z), 36 * d / .46); render(f'{OUT}/poussin-{pose}.png')
if 'hangar' in QUOI: hangar()
if 'graines' in QUOI: graines()
if 'loupes' in QUOI: loupes()
if 'poussin' in QUOI: poussin()
