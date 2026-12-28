"""Masques des animaux animés : la silhouette seule, sans l'ombre, pour que l'ombre reste sur le décor quand l'animal bouge.
Usage : python masques.py <dossier des masques> <jeu_amis.py|jeu_etable2.py> <scènes>. Même cadre que les rendus en 1600 de large ; quelques secondes par animal.
Ensuite : python3 separer_ombres.py (voir ce fichier)."""
import sys, os, re, runpy
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import bpy, ferme_lib
sortie, script, scenes = sys.argv[1:4]
def masque(chemin):
    n = os.path.splitext(os.path.basename(chemin))[0]
    if not re.search(r'(^|--)(vache|bete\d?|([pa]-)?(laine|tondu)\d)$', n): return
    s = bpy.context.scene; c = s.cycles
    if 'blanc' not in bpy.data.materials:
        m = bpy.data.materials.new('blanc'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); t.links.new(e.outputs[0], t.nodes.new('ShaderNodeOutputMaterial').inputs[0])
    bpy.context.view_layer.material_override = bpy.data.materials['blanc']
    for o in s.objects:
        if o.is_shadow_catcher: o.is_shadow_catcher = False; o.is_holdout = True
    c.samples = 32; c.use_adaptive_sampling = False; c.use_denoising = False; c.max_bounces = 0
    s.render.film_transparent = True; s.render.filepath = os.path.join(os.path.dirname(chemin), n + '-masque.png'); bpy.ops.render.render(write_still=True)
ferme_lib.render = masque
sys.argv = [script, sortie, '1600', '32', scenes]; runpy.run_path(os.path.join(ICI, script), run_name='__main__')
