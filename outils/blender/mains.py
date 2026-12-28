"""La main de l'enfant, qui montre et fait les gestes. Usage : python mains.py <dossier> [taille] [échantillons] [avatars, ex. 1234] [poses]
Maillage, squelette et poids du projet MakeHuman (CC0, voir makehuman/LICENSE.ASSETS.md)."""
import json
from avatars import *
OUT = os.path.abspath(sys.argv[1]); os.makedirs(OUT, exist_ok=True); T = int(sys.argv[2]) if len(sys.argv) > 2 else 400; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 64
QUI = sys.argv[4] if len(sys.argv) > 4 else '1234'
# flexion des trois phalanges, en degrés : pouce, index, majeur, annulaire, auriculaire
POSES = {
    'ouverte': dict(d=[(-4, 0, 0), (-10, 2, 2), (-10, 2, 2), (-9, 3, 2), (-8, 4, 3)], ecart=4),
    'poing': dict(d=[(18, 34, 38), (72, 88, 48), (76, 92, 50), (78, 92, 50), (78, 90, 48)], ecart=-2, angles=(0, 20, 0), poignet=12),
    'pince': dict(d=[(16, 14, 16), (52, 34, 14), (54, 38, 16), (56, 44, 22), (58, 50, 26)], ecart=1, angles=(20, 58, 0), poignet=40, cam=(.03, -.50, .29), vise=(.03, 0, -.012)),
    'doigt': dict(d=[(18, 30, 36), (2, 6, 4), (74, 90, 50), (78, 92, 50), (78, 90, 48)], ecart=-7, angles=(0, 20, 0), poignet=4),
}
SENS = 1
NOMS = sys.argv[5].split(',') if len(sys.argv) > 5 else list(POSES)

def main(race, genre, pose):
    P, G, g = [], {}, None
    for l in open(f'{MH}/base.obj'):
        t = l.split()
        if not t: continue
        if t[0] == 'v': P.append(V(map(float, t[1:4])))
        elif t[0] == 'g': g = t[1]
        elif t[0] == 'f': G.setdefault(g, []).append([int(x.split('/')[0]) - 1 for x in t[1:]])
    for n, w in ((f'{race}-{genre}-child', 1), (f'universal-{genre}-child-averagemuscle-averageweight', 1)):
        for i, d in cible(n).items(): P[i] += d * w
    vus = set(); sk = json.load(open(f'{MH}/default.mhskel')); wt = json.load(open(f'{MH}/default_weights.mhw'))['weights']
    J = {k: sum((P[i] for i in v), V((0, 0, 0))) / len(v) for k, v in sk['joints'].items()}; B = sk['bones']; ch = ['wrist.R'] + [f'metacarpal{i}.R' for i in range(1, 5)] + [f'finger{f}-{k}.R' for f in range(1, 6) for k in (1, 2, 3)]
    w0, m0 = J[B['wrist.R']['head']], J[B['finger3-1.R']['head']]; av = (m0 - w0).normalized(); lat = (J[B['finger2-1.R']['head']] - J[B['finger5-1.R']['head']]).normalized(); dos = lat.cross(av).normalized(); lat = av.cross(dos).normalized()
    if dos.y < 0: dos = -dos      # paume vers le bas dans la pose de base
    # doigts un peu allongés (ceux du maillage enfant sont très courts), puis place des ongles
    ongle = {}
    for f in range(1, 6):
        a = J[B[f'finger{f}-1.R']['head']].copy(); d = (J[B[f'finger{f}-3.R']['tail']] - a).normalized(); al = .06 if f == 1 else .17; po = {}
        for k in (1, 2, 3):
            for i, w in wt[f'finger{f}-{k}.R']: po[i] = po.get(i, 0) + w
        for i, w in po.items(): P[i] = P[i] + d * al * min(1, w) * max(0, (P[i] - a).dot(d))
        for k in (1, 2, 3):
            for e in ('head', 'tail'):
                n = B[f'finger{f}-{k}.R'][e]
                if n not in vus: vus.add(n); J[n] = J[n] + d * al * max(0, (J[n] - a).dot(d))
        h, q = J[B[f'finger{f}-3.R']['head']], J[B[f'finger{f}-3.R']['tail']]; x = (q - h).normalized(); lg = (q - h).length
        haut = dos if f > 1 else (dos * .62 + lat * .78 * SENS).normalized(); haut = (haut - x * haut.dot(x)).normalized(); cote = x.cross(haut); bout = [i for i, w in wt[f'finger{f}-3.R'] if w > .7]; ray = max(abs((P[i] - h).dot(cote)) for i in bout)
        fin = max((P[i] - h).dot(x) for i in bout)
        for i in bout:
            v = P[i] - h; u, c, z = v.dot(x) / fin, abs(v.dot(cote)) / ray, v.dot(haut) / ray
            if z > .15: ongle[i] = max(0, min(1, (u - .42) / .10)) * max(0, min(1, (.80 - c) / .15))
    M4 = {}
    for b in ch:
        pa = B[b]['parent']; loc = Matrix.Identity(4); h, t = J[B[b]['head']], J[B[b]['tail']]
        if b == 'wrist.R': loc = Matrix.Translation(h) @ Matrix.Rotation(math.radians(POSES[pose].get('poignet', 0)), 4, av.cross(-dos).normalized()) @ Matrix.Translation(-h)
        if b.startswith('finger'):
            f, k = int(b[6]), int(b[8]); a = POSES[pose]['d'][f - 1][k - 1]; di = (t - h).normalized()
            ax = di.cross(-dos).normalized() if f > 1 else di.cross((-dos * .55 + (J[B['finger4-1.R']['head']] - h).normalized() * .85)).normalized()
            R0 = Matrix.Rotation(math.radians(a), 4, ax)
            if k == 1 and f > 1: R0 = R0 @ Matrix.Rotation(math.radians(POSES[pose]['ecart'] * (3.2 - f) * (1 if lat.cross(av).dot(dos) < 0 else -1)), 4, dos)
            loc = Matrix.Translation(h) @ R0 @ Matrix.Translation(-h)
        M4[b] = M4.get(pa, Matrix.Identity(4)) @ loc
    Q = [V((0, 0, 0)) for _ in P]; W = [0.] * len(P)
    for b in ch:
        for i, w in wt.get(b, []): Q[i] += (M4[b] @ P[i]) * w; W[i] += w
    P = [q + p * (1 - w) if w < 1 else q / w for p, q, w in zip(P, Q, W)]
    F = Matrix((lat, av, dos)); P2 = [F @ (p - w0) / 10 for p in P]
    if F.determinant() < 0: P2 = [V((-p.x, p.y, p.z)) for p in P2]
    return P2, G, ongle

def rendre(k, pose):
    kw = L[f'avatar{k}']; race, genre, peau, manche = kw['race'], kw['genre'], kw['peau'], kw['haut']; reset(SP, T, T); s = bpy.context.scene; s.view_settings.exposure = .15; s.view_settings.look = 'AgX - Medium High Contrast'
    light(52, 120, 2.3, .09, (1, .93, .84), angle=6); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    P, G, ongle = main(race, genre, pose); peau = (min(1, peau[0] * 1.06), peau[1] * .96, peau[2] * .90); m = peau_mat(peau, peau, peau); ongles(m, peau); pi, la, rl = POSES[pose].get('angles', (0, 20, 0))
    o = maille(P, G['body'], m, 'main', 2, {'ongle': ongle}, garde=lambda p: abs(p.x) < .16 and p.y > -.125 and p.y < .3 and abs(p.z) < .14)
    b = M(); b.tube([(0, -.36, -.010), (0, -.17, -.006), (0, -.098, -.003)], [.042, .037, .034], tissu_main(manche), 40); b.tube([(0, -.112, -.003), (0, -.092, -.002)], [.0365, .0365], tissu_main(tuple(c * .7 for c in manche)), 40); q = b.obj('manche')
    for x in (o, q): x.rotation_mode = 'XYZ'; x.matrix_world = Matrix.Rotation(math.radians(la), 4, 'Z') @ Matrix.Rotation(math.radians(pi), 4, 'X') @ Matrix.Rotation(math.radians(rl), 4, 'Y')
    if k == '3': q.matrix_world = q.matrix_world @ Matrix.Diagonal((1.2, 1, 1.2, 1))      # avant-bras un peu plus large
    camera(POSES[pose].get('cam', (0, -.27, .52)), POSES[pose].get('vise', (.012, .020, -.012)), 94); render(f'{OUT}/main{k}-{pose}.png')
def ongles(m, peau):
    n, l = m.node_tree.nodes, m.node_tree.links; b = n.get('Principled BSDF'); a = n.new('ShaderNodeAttribute'); a.attribute_name = 'ongle'; s = b.inputs['Base Color'].links[0].from_socket
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; l.new(a.outputs['Fac'], x.inputs[0]); l.new(s, x.inputs[6]); x.inputs[7].default_value = (min(1, peau[0] * 1.25 + .03), peau[1] * 1.25 + .04, peau[2] * 1.35 + .04, 1); l.new(x.outputs[2], b.inputs['Base Color'])
    r = n.new('ShaderNodeMapRange'); r.inputs[3].default_value = .48; r.inputs[4].default_value = .2; l.new(a.outputs['Fac'], r.inputs[0]); l.new(r.outputs[0], b.inputs['Roughness'])
def tissu_main(c): return mat('manche%.3f' % sum(c), c, .85, tuple(min(1, x * 1.25) for x in c), 60, .3, 300)
if __name__ == '__main__':
    for k in QUI:
        for p in NOMS: rendre(k, p)
