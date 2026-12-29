# Zırh kalıbı: bedenin deliksiz, parmak araları kapalı (çizme burunlu) sade kopyası. kullanım: python blender_kalip.py <beden.glb> <çıktı.json>
import bpy, bmesh, sys, json
from mathutils.bvhtree import BVHTree
GIR, CIK = sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=GIR); C = bpy.context
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); ANA = {b.name: b.parent.name if b.parent else None for b in arm.data.bones}
ten = next(o for o in bpy.data.objects if o.type == 'MESH' and any(m and m.name.split('.')[0] == 'Skin' for m in o.data.materials)); M = ten.matrix_world.copy(); ten.parent = None; ten.modifiers.clear(); ten.data.transform(M); ten.matrix_world.identity()
bm = bmesh.new(); bm.from_mesh(ten.data); ad = [m.name.split('.')[0] for m in ten.data.materials]; bmesh.ops.delete(bm, geom=[f for f in bm.faces if ad[f.material_index] not in ('Skin', 'Briefs')], context='FACES'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ten.data); bm.free()
VG = {g.index: g.name for g in ten.vertex_groups}; AG = [{VG[g.group]: g.weight for g in v.groups if g.weight > .001} for v in ten.data.vertices]
bvh = BVHTree.FromPolygons([v.co for v in ten.data.vertices], [p.vertices for p in ten.data.polygons]); s = max(v.co.z for v in ten.data.vertices) / 1.82
def toe(a): return sum(w for k, w in a.items() if 'Toe' in k)
N = [v.normal.copy() for v in ten.data.vertices]; o = bpy.data.objects.new('k', ten.data.copy()); C.collection.objects.link(o)
for v, n, a in zip(o.data.vertices, N, AG): v.co = v.co + n * (.007 * s * min(1, toe(a) * 1.5))
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o
m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0065 * s; bpy.ops.object.modifier_apply(modifier='r')
bm = bmesh.new(); bm.from_mesh(o.data); gor, PR = set(), []
for v in bm.verts:
    if v in gor: continue
    st, L = [v], []; gor.add(v)
    while st:
        q = st.pop(); L.append(q)
        for e in q.link_edges:
            w = e.other_vert(q)
            if w not in gor: gor.add(w); st.append(w)
    PR.append(L)
en = set(max(PR, key=len)); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v not in en], context='VERTS'); bm.verts.ensure_lookup_table()
yakin = lambda c: bvh.find_nearest(c); T = {}
for v in bm.verts:
    if v.co.z < .12 * s: T[v] = min(1, 1.4 * max(toe(AG[i]) for i in ten.data.polygons[yakin(v.co)[2]].vertices))
for _ in range(16):
    P = {v: sum((e.other_vert(v).co for e in v.link_edges), v.co * 0) / len(v.link_edges) for v, w in T.items() if w > .02}
    for v, c in P.items(): v.co = v.co.lerp(c, .6 * T[v])
bm.to_mesh(o.data); bm.free(); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 7600 / (2 * len(o.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')
me = o.data; me.calc_loop_triangles(); KM = sorted({k for a in AG for k in a}); P, NN, J, W = [], [], [], []
for v in me.vertices:
    co, n, i, d = yakin(v.co); vi = ten.data.polygons[i].vertices; k = [1 / ((ten.data.vertices[j].co - co).length + .002) for j in vi]; t = sum(k); w = {}
    for j, a in zip(vi, k):
        for b, x in AG[j].items(): w[b] = w.get(b, 0) + x * a / t
    w = sorted(w.items(), key=lambda a: -a[1])[:4]; t = sum(x for _, x in w) or 1; w += [('Hips', 0)] * (4 - len(w)); c, q = v.co, v.normal
    P += [round(c.x, 5), round(c.z, 5), round(-c.y, 5)]; NN += [round(q.x, 4), round(q.z, 4), round(-q.y, 4)]; J += [a for a, _ in w]; W += [round(x / t, 4) for _, x in w]
json.dump(dict(P=P, N=NN, J=J, W=W, I=[i for t in me.loop_triangles for i in t.vertices]), open(CIK, 'w')); print('kalıp', CIK, len(me.loop_triangles))
