"""Les engins en 3D pour le jeu : js/engins-donnees.js, dessinés par js/engins3d.js.
Usage : python jeu_engins3d.py <dossier du jeu>
Chaque pièce qui bouge est à part, centrée sur son axe : roues, rabatteur, outil. L'ombre des creux (occlusion) est calculée ici et mise dans la couleur."""
import sys, os, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from ferme_lib import *
import ferme_lib, engins
J = sys.argv[1]
ROUES = []
def releve(b, c, r, w, rim, *a): ROUES.append((tuple(c), r, w, a, (rim.name, tuple(rim.diffuse_color))))
vraie_roue, vraie_wheel = engins.roue, ferme_lib.wheel
def poser(oui):
    engins.roue = releve if oui else vraie_roue
    for m in (ferme_lib, engins): m.wheel = (lambda b, c, r, w, rim, l=20: releve(b, c, r, w, rim, 'simple', l)) if oui else vraie_wheel
MATIERES = {}
def matiere(m):
    """Couleur et brillance d'une matière : la couleur de base du nœud, ou la moyenne de ses deux teintes."""
    n = m.node_tree.nodes; p = next((x for x in n if x.type == 'BSDF_PRINCIPLED'), None)
    if m.name.startswith('vitre'): return (.05, .09, .11), 1., True
    c = p.inputs['Base Color']; col = tuple(c.default_value)[:3]
    if c.is_linked:
        e = c.links[0].from_node; r = next((x for x in [e, *[l.from_node for i in e.inputs for l in i.links]] if x.type == 'VALTORGB'), None)
        if r: col = tuple(sum(q.color[i] for q in r.color_ramp.elements) / len(r.color_ramp.elements) for i in range(3))
        else:
            mx = [tuple(i.default_value)[:3] for i in e.inputs if i.type == 'RGBA' and not i.is_linked]
            if mx: col = tuple(sum(q[i] for q in mx) / len(mx) for i in range(3))
    if p.inputs['Metallic'].default_value > .5: col = tuple(x * .42 for x in col)      # un métal reflète surtout l'ombre autour de lui
    return col, max(0, 1 - p.inputs['Roughness'].default_value) * (1 if p.inputs['Metallic'].default_value < .5 else 1.), False
def exporter(nom, faire, autour=()):
    """faire() construit la pièce ; autour : roues posées à côté, seulement pour l'ombre."""
    s = reset(24, 64, 64); s.render.engine = 'CYCLES'; o = add(faire(), nom)
    for q in autour: add(mesh_roue(q), 'autour', q[0])
    apply(o); o.data = o.data.copy(); me = o.data; me.calc_loop_triangles()
    a = me.color_attributes.new('ao', 'BYTE_COLOR', 'CORNER'); me.color_attributes.active_color = a; bpy.context.view_layer.objects.active = o
    for q in bpy.context.scene.objects: q.select_set(q == o)
    s.world = s.world or bpy.data.worlds.new('w'); s.world.light_settings.distance = .9; s.cycles.samples = 24
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    me = o.data; nl = len(me.loops); ao = np.zeros(nl * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', ao); ao = ao.reshape(-1, 4)[:, 0]
    tri = np.zeros(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', tri); mi = np.zeros(len(me.loop_triangles), np.int32); me.loop_triangles.foreach_get('material_index', mi)
    vi = np.zeros(nl, np.int32); me.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
    no = np.zeros(nl * 3, np.float32); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3)
    M_ = [matiere(m) for m in me.materials]; col = np.array([m[0] for m in M_])[np.repeat(mi, 3)]; gl = np.array([m[1] for m in M_])[np.repeat(mi, 3)]; vit = np.array([m[2] for m in M_])[mi]
    P, N_, A = co[vi[tri]], no[tri], ao[tri]
    C = np.clip(col, 0, 1) ** (1 / 2.2) * 255
    q = np.concatenate([np.round(P * 1000).astype(np.int32), np.round(N_ * 60).astype(np.int32), np.round(C / 4).astype(np.int32) * 4, np.round(gl * 20)[:, None].astype(np.int32), np.round(A * 15)[:, None].astype(np.int32)], 1)
    L = {}
    for k, v in (('plein', ~vit), ('vitre', vit)):
        if not v.any(): continue
        u, inv = np.unique(q[np.repeat(v, 3)], axis=0, return_inverse=True); b = np.zeros(len(u), np.dtype([('p', '<i2', 3), ('n', 'i1', 3), ('g', 'u1'), ('c', 'u1', 3), ('a', 'u1')]))
        b['p'] = u[:, :3]; b['n'] = np.clip(u[:, 3:6] * 2, -127, 127); b['c'] = np.clip(u[:, 6:9], 0, 255); b['g'] = np.clip(u[:, 9] * 12, 0, 255); b['a'] = u[:, 10] * 17
        i = inv.astype('<u2' if len(u) < 65536 else '<u4').reshape(-1); L[k] = dict(s=base64.b64encode(b.tobytes()).decode(), i=base64.b64encode(i.tobytes()).decode(), g=int(len(u) >= 65536)); print(nom, k, len(u), 'sommets', len(i) // 3, 'triangles')
    return L
def mesh_roue(q):
    (c, r, w, a, (nom, _)) = q; b = M(); col = {'jante_r': (.45, .02, .015), 'jaune': (.8, .48, .03), 'acier': (.55, .54, .52)}.get(nom.split('.')[0], (.78, .74, .62)); rim = mat('jante_' + nom, col, .35, coat=.3)
    if a and a[0] == 'simple': vraie_wheel(b, (0, 0, 0), r, w, rim, a[1])
    else: ferme_lib.wheel = vraie_wheel; engins.wheel = vraie_wheel; vraie_roue(b, (0, 0, 0), r, w, rim, *a)
    return b.mesh('roue')
D = {}
def carrosserie(faire):
    ROUES.clear(); poser(True); me = faire(); poser(False); return me
def engin(nom, faire):
    """Une carrosserie sans ses roues, puis chaque sorte de roue une seule fois."""
    reset(8, 64, 64); carrosserie(faire); L = list(ROUES); sortes = {}; pieces = {}; roues = []
    for q in L: sortes.setdefault((q[1], q[2]), []).append(q)
    pieces['corps'] = exporter(nom, lambda: carrosserie(faire), L)
    for n, (k, v) in enumerate(sortes.items()): pieces[f'roue{n}'] = exporter(f'{nom}-roue{n}', lambda: mesh_roue(v[0])); roues += [dict(m=f'roue{n}', p=[round(x, 3) for x in q[0]], r=q[1]) for q in v]
    D[nom] = dict(pieces=pieces, roues=roues)
QUOI = sys.argv[2].split(',') if len(sys.argv) > 2 else ['tracteur', 'moissonneuse', 'charrue', 'semoir', 'citerne']
if 'tracteur' in QUOI: engin('tracteur', engins.tractor)
if 'moissonneuse' in QUOI:
    engin('moissonneuse', lambda: engins.combine(False)); 
    def moulinet(): b = M(); engins.rabatteur(b, 2.35, (0, 0), mat('rabatteur', (.5, .02, .015), .35, coat=.4), mat('chassis', (.03, .03, .032), .5)); return b.mesh('rabatteur')
    D['moissonneuse']['pieces']['rabatteur'] = exporter('rabatteur', moulinet)
for n, f in (('charrue', ferme_lib.plough), ('semoir', ferme_lib.seeder), ('citerne', ferme_lib.tanker)):
    if n in QUOI: engin(n, f)
M3 = D.pop('moissonneuse', None)      # à part : 1,5 Mo, et seulement pour la moisson (js/suite.js)
if M3: open(f'{J}/js/moissonneuse-donnees.js', 'w').write('/* La moissonneuse en 3D, à part : elle pèse plus que tous les autres engins. Écrit par outils/blender/jeu_engins3d.py : ne pas modifier à la main. */\nwindow.EnginsDonnees.moissonneuse = ' + json.dumps(M3, separators=(',', ':')) + ';\n')
open(f'{J}/js/engins-donnees.js', 'w').write('/* Les engins en 3D, écrits par outils/blender/jeu_engins3d.py : ne pas modifier à la main.\n   Un sommet : 3 × int16 (millimètres), 3 × int8 (normale), brillance, 3 × couleur, ombre. */\nwindow.EnginsDonnees = ' + json.dumps(D, separators=(',', ':')) + ';\n')
