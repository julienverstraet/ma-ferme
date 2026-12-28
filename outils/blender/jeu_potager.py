"""Images du potager jouable : le décor aux bacs vides, la terre mouillée et chaque plante à chaque étape de sa croissance.
Usage : python jeu_potager.py <dossier des rendus> [largeur] [échantillons] [decor|printemps|automne|plantes]
Écrit aussi potager.json : contour de la terre et repères de chaque bac, en fraction du décor 4:3."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ferme_lib import *
import scenes
from scenes import potager, BACS, LBAC, CAGETTE, SAISON
from bpy_extras.object_utils import world_to_camera_view
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True)
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 56; QUOI = sys.argv[4] if len(sys.argv) > 4 else 'tout'
SEULES = sys.argv[5].split(',') if len(sys.argv) > 5 else []      # pour ne refaire que quelques plantes
Z = .31      # hauteur de la terre dans les bacs

def decor(k='ete'):
    reset(SP, W, W * 3 // 4); potager(k, True); s = bpy.context.scene; s.render.image_settings.quality = 96; bpy.context.view_layer.update()
    def pt(x, y, z): p = world_to_camera_view(s, s.camera, V((x, y, z))); return [round(p.x, 5), round(1 - p.y, 5)]
    if k != 'ete': render(f'{OUT}/potager-{k}.jpg'); return
    B = []
    for x, y in BACS:
        l, h = LBAC / 2 - .03, .72; B.append(dict(coins=[pt(x + a * l, y + b * h, Z) for a, b in ((-1, 1), (1, 1), (1, -1), (-1, -1))], bois=[pt(x + a * (LBAC / 2 + .04), y - .78, z) for a, z in ((-1, .36), (1, .02))], metre=[round(pt(x + .5, y + b * h, Z)[0] - pt(x - .5, y + b * h, Z)[0], 5) for b in (1, -1)]))
    cx, cy, _ = CAGETTE; json.dump(dict(bacs=B, cagette=[pt(cx + a * .42, cy + b * .26, z) for a, b, z in ((-1, 1, .3), (1, 1, .3), (1, -1, .02), (-1, -1, .02))]), open(f'{OUT}/potager.json', 'w'), indent=1)
    render(f'{OUT}/potager-decor.png')
    m = bpy.data.materials['terre']; 
    for n in m.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED': b = n
    # terre mouillée : même relief, plus sombre et un peu brillante
    l = b.inputs['Base Color'].links[0]; h = m.node_tree.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = .40; h.inputs['Saturation'].default_value = 1.1; m.node_tree.links.new(l.from_socket, h.inputs['Color']); m.node_tree.links.new(h.outputs[0], b.inputs['Base Color'])
    for e in ('Roughness',):
        for k in list(b.inputs[e].links): m.node_tree.links.remove(k)
        b.inputs[e].default_value = .55
    render(f'{OUT}/potager-mouille.png')

def fleur(b, p, r, m, coeur, n=5):
    for i in range(n):
        a = i * 6.283 / n; d = V((math.cos(a), math.sin(a) * .8, .35)); s = V((-math.sin(a), math.cos(a), 0)) * r * .42; b.raw([p, p + d * r * .6 + s, p + d * r, p + d * r * .6 - s], [(0, 1, 2, 3)], m)
    b.ball(p + V((0, 0, r * .12)), r * .2, coeur, 8)
def plantes():
    jaune = lambda: mat('petale', (.88, .62, .03), .5, trans=.3); coeur = lambda: mat('coeur', (.75, .38, .02), .6)
    pousse = lambda: leafy(mat('semis', (.13, .36, .05), .5, (.24, .5, .1), 9, trans=.35), 4, .085, .026, .8, .8).mesh()
    def avec_fleurs(base, pts, r):
        b = M()
        for p in pts: fleur(b, V(p), r, jaune(), coeur())
        return [base, b.mesh('fleurs')]
    def petite(f, k): return lambda: [(f(), k)]
    def tomate(h, fr, fl=0):
        def g():
            t = tomate_plant_(h, fr); return avec_fleurs(t, [(math.cos(a) * .17, math.sin(a) * .17 - .05, h * q) for a, q in [(R.uniform(0, 6.28), R.uniform(.35, .95)) for _ in range(fl)]], .035) if fl else [t]
        return g
    tomate_plant_ = lambda h, fr: tomato_plant(h, fr, .12)
    def courge(fruit, fl):
        def g():
            L = [big_leaf_plant(9 if not fruit else 7, .34, .16)]
            if fl: L = avec_fleurs(L[0], [(-.12, -.22, .20), (.2, -.12, .24), (.02, .1, .30)], .095)
            return L + ([(pumpkin(), 1.45, (.03, -.20, .0))] if fruit else [])
        return g
    P = {'graine': lambda: [], 'pousse': lambda: [pousse()], 'pousse-mais': lambda: [leafy(mat('semis2', (.12, .36, .05), .5, (.22, .5, .1), 9, trans=.35), 3, .16, .016, 2.4, .7).mesh()],
         'carotte-2': lambda: [(carrot(), .55)], 'carotte-3': lambda: [(carrot(), 1.25)], 'salade-2': lambda: [(lettuce(), .5)], 'salade-3': lambda: [(lettuce(), 1.12)], 'rouge-2': lambda: [(lettuce('r', (.22, .05, .05), (.36, .16, .09)), .5)], 'rouge-3': lambda: [(lettuce('r', (.22, .05, .05), (.36, .16, .09)), 1.12)],
         'tomate-2': tomate(.5, 0), 'tomate-3': tomate(1.0, 0, 12), 'tomate-4': tomate(1.12, 12), 'tomate-vide': tomate(1.12, 0),
         'citrouille-2': lambda: [(big_leaf_plant(6, .34, .16), .55)], 'citrouille-3': courge(False, True), 'citrouille-4': courge(True, False), 'citrouille-vide': lambda: [big_leaf_plant(8, .34, .16)],
         'mais-2': lambda: [(corn(0), .5)], 'mais-3': lambda: [corn()], 'mais-vide': lambda: [corn(0)]}
    haut = {'tomate': 1.5, 'mais': 1.75, 'citrouille': 1.3}
    def scene(t, cote, sol=True):
        s = reset(max(32, SP), t, t); S = SAISON['ete']; light(44, -55, 4.6, .32, S['col']); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
        if sol: g = M(); g.box((0, 0, -.01), (4, 4, .02), mat('s', (.13, .08, .05))); g.obj('sol').is_shadow_catcher = True
        return s
    def viser(cote, z):      # même angle que la caméra du décor, presque sans perspective
        a = math.radians(36); d = 12; camera((0, -d * math.cos(a), z + d * math.sin(a)), (0, 0, z), 36 * d / cote)
    for n, f in P.items():
        if SEULES and n not in SEULES: continue
        cote = haut.get(n.split('-')[0], .95) if n.split('-')[-1] in '34vide' else .95; R.seed(7); t = 384 * W // 1600; scene(t, cote)
        if n in ('graine', 'pousse', 'pousse-mais', 'carotte-2', 'salade-2', 'rouge-2'):
            b = M(); b.raw(*butte(), soil(), True); b.obj('butte')
        for o in f(): (add(o[0], 'p', o[2] if len(o) > 2 else (0, 0, 0), .5, o[1]) if isinstance(o, tuple) else add(o, 'p', (0, 0, 0), .5))
        viser(cote, cote * .5 - (.36 if cote == 1.3 else .16)); render(f'{OUT}/{n}.png')
    # légumes cueillis, sans ombre
    for n, f, c, rot in () if SEULES else (('r-carotte', lambda: carrot(True), .62, (0, 0, 0)), ('r-salade', lettuce, .46, (0, 0, 0)), ('r-rouge', lambda: lettuce('r', (.22, .05, .05), (.36, .16, .09)), .46, (0, 0, 0)), ('r-citrouille', pumpkin, .5, (0, 0, .4)), ('r-tomate', lambda: tomate_seule(), .13, (0, 0, 0)), ('r-mais', epi, .36, (0, 0, 0))):
        R.seed(3); scene(240 * W // 1600, c, False); o = add(f(), 'r'); o.rotation_euler = rot; z = {'r-carotte': .06, 'r-citrouille': .14, 'r-salade': .09, 'r-rouge': .09}.get(n, 0); viser(c, z); render(f'{OUT}/{n}.png')
def butte():
    vs, fs = [], []
    for j in range(9):
        for i in range(20): r = j / 8 * .13; a = i / 20 * 6.283; vs.append((math.cos(a) * r, math.sin(a) * r, .035 * (1 - (j / 8) ** 2) - .002 + .006 * noise.noise(V((i * .9, j * 1.3, 0))) * (j < 8)))
    return vs, [(j * 20 + i, (j + 1) * 20 + i, (j + 1) * 20 + (i + 1) % 20, j * 20 + (i + 1) % 20) for j in range(8) for i in range(20)]
def tomate_seule():
    b = M(); b.ball((0, 0, 0), .05, mat('tomate', (.62, .02, .01), .22, (.75, .05, .015), 5, coat=.5), 28, (1, 1, .86)); g = mat('calice', (.08, .24, .04), .6)
    for i in range(5): a = i * 1.257; d = V((math.cos(a), math.sin(a), .1)); s = V((-d.y, d.x, 0)) * .006; p = V((0, 0, .043)); b.raw([p, p + d * .018 + s, p + d * .04 - V((0, 0, .008)), p + d * .018 - s], [(0, 1, 2, 3)], g)
    b.tube([(0, 0, .042), (.004, 0, .062)], .003, g, 6); return b.mesh('tomate_seule')
def epi():
    j = mat('grains', (.86, .56, .06), .35, (.92, .68, .14), 9, coat=.3); m = mat('mais', (.07, .22, .03), .5, (.14, .34, .05), 5, trans=.3, rnd=.2); b = M(); ray = lambda q: .030 * (1 - max(0, (q - .55) / .45) ** 2.2 * .75)
    for k in range(24):
        q = k / 23
        for i in range(14): a = i / 14 * 6.283; r = ray(q); b.ball((math.cos(a) * r, math.sin(a) * r, -.10 + q * .22), .0075 * (1 - .35 * max(0, q - .6)), j, 6, (1, 1, .75))
    b.tube([(0, 0, -.12), (0, 0, .10)], [.026, .012], j, 12)
    for i in range(5):
        a = i * 1.257 + .5; d = V((math.cos(a), math.sin(a), 0)); s = V((-d.y, d.x, 0)); vs = []
        for k in range(7): f = k / 6; p = d * (.012 + .05 * f ** .7 + .03 * f * f) + V((0, 0, -.125 + .16 * f)); w = .028 * math.sin(math.pi * min(1, .2 + f * .8)) + .001; vs += [p - s * w, p + d * .006, p + s * w]
        b.raw(vs, [(3 * k + q, 3 * k + q + 1, 3 * k + q + 4, 3 * k + q + 3) for k in range(6) for q in (0, 1)], m, True)
    b.tube([(0, 0, -.16), (0, 0, -.12)], [.010, .014], m, 8); return b.mesh('epi')
if __name__ == '__main__':
    if QUOI in ('tout', 'decor'): decor()
    for k in ('printemps', 'automne'):
        if QUOI in ('tout', k): decor(k)
    if QUOI in ('tout', 'plantes'): plantes()
