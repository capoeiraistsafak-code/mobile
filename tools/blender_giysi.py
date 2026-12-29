# Giysi dikişi: bedeni şişirip kalıp çıkarır, Blender kumaş simülasyonuyla bedene düşürür, kıvrımları
# normal haritasına pişirir, kemik ağırlıklarını bedenden aktarır. Gömlek (kemerli tunik), pantolon ve kemer üretir.
# kullanım: python blender_giysi.py <beden.glb> <çıktı ön eki> [kol=uzun|kisa] [etek=.24]
import bpy, bmesh, sys, math, json
from mathutils import Vector, kdtree, noise, Matrix
from mathutils.bvhtree import BVHTree
GIR, CIK = sys.argv[1:3]; AR = dict(a.split('=') for a in sys.argv[3:]); KISA = AR.get('kol') == 'kisa'; ETEK = float(AR.get('etek', .24)); BOT = float(AR.get('bot', 0)); UST = AR.get('ust', 'var') != 'yok'; KARE = int(AR.get('kare', 40)); PX = int(AR.get('px', 1024))
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=GIR)
arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); C = bpy.context
for o in list(bpy.data.objects):
    if o.type == 'MESH' and (not o.vertex_groups): bpy.data.objects.remove(o)
def tek(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o
# yalnızca ten
adlar = [m.name for o in bpy.data.objects if o.type == 'MESH' for m in o.data.materials]
ten = None
for o in [o for o in bpy.data.objects if o.type == 'MESH']:
    if any(m and m.name.startswith('Skin') and 'details' not in m.name for m in o.data.materials):
        ten = o
    else: bpy.data.objects.remove(o)
KEM = {b.name: arm.matrix_world @ b.head_local for b in arm.data.bones}; ANA = {b.name: (b.parent.name if b.parent else None) for b in arm.data.bones}
M = ten.matrix_world.copy(); ten.parent = None
for m in list(ten.modifiers): ten.modifiers.remove(m)
dg = C.evaluated_depsgraph_get(); ten.data.transform(M); ten.matrix_world = Matrix(); bm = bmesh.new(); bm.from_mesh(ten.data)
sil = [f for f in bm.faces if ten.data.materials[f.material_index].name.split('.')[0] not in ('Skin', 'Briefs')]; bmesh.ops.delete(bm, geom=sil, context='FACES'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0); bmesh.ops.triangulate(bm, faces=bm.faces); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); bm.to_mesh(ten.data); bm.free()
B = lambda n: KEM[n]; HP, NK, HD = B('Hips'), B('Neck'), B('Head'); BOY = max(v.co.z for v in ten.data.vertices); s = BOY / 1.82
diz, bil = B('LeftLeg').z, B('LeftFoot').z; BEL = HP.z + .075 * s
print('boy', BOY, 'bel', BEL, 'boyun', NK.z, 'yüz', len(ten.data.polygons))
VG = {g.index: g.name for g in ten.vertex_groups}
KEEP = ['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']
def at(n):
    while n not in KEEP: n = ANA.get(n) or 'Hips'
    return n
AG = []
for v in ten.data.vertices:
    d = {}
    for g in v.groups:
        if g.group in VG and g.weight > .001: k = at(VG[g.group]); d[k] = d.get(k, 0) + g.weight
    AG.append(d)
bvh = BVHTree.FromPolygons([v.co for v in ten.data.vertices], [p.vertices for p in ten.data.polygons])
# çarpışma için deliksiz, tek kabuk beden
tek(ten); _m = ten.modifiers.new('r', 'REMESH'); _m.mode = 'VOXEL'; _m.voxel_size = .009 * s; kat = bpy.data.objects.new('kat', bpy.data.meshes.new_from_object(ten.evaluated_get(C.evaluated_depsgraph_get()))); C.collection.objects.link(kat); ten.modifiers.clear(); ten.hide_set(True)
def kabuk(bm, oran=1):  # içeride kalan kabukları at (oran<1: en büyüğün o kadarı olan parçalar da kalır)
    bm.verts.ensure_lookup_table(); gor, en, PR = set(), [], []
    for v in bm.verts:
        if v in gor: continue
        st, L = [v], []; gor.add(v)
        while st:
            q = st.pop(); L.append(q)
            for e in q.link_edges:
                w = e.other_vert(q)
                if w not in gor: gor.add(w); st.append(w)
        PR.append(L)
    e0 = max(len(q) for q in PR); en = {v for q in PR if len(q) >= e0 * oran for v in q}; bmesh.ops.delete(bm, geom=[v for v in bm.verts if v not in en], context='VERTS')
_b = bmesh.new(); _b.from_mesh(kat.data); kabuk(_b); bmesh.ops.recalc_face_normals(_b, faces=_b.faces); print('kabuk', len(_b.faces), round(_b.calc_volume(signed=True), 4)); _b.to_mesh(kat.data); _b.free()
kbvh = BVHTree.FromPolygons([v.co for v in kat.data.vertices], [p.vertices for p in kat.data.polygons])

def kalip(pay, kes, ic=0, vox=.0125):
    """Bedenin şişirilmiş, düzleştirilmiş kopyası; kes(merkez) doğruysa o yüz atılır"""
    me = kat.data.copy(); o = bpy.data.objects.new('g', me); C.collection.objects.link(o); N = [v.normal.copy() for v in me.vertices]
    for v, n in zip(me.vertices, N):
        p = v.co + n * pay(v.co)
        if ic and v.co.z < HP.z - .02 and abs(p.x) < ic: p.x = math.copysign(ic, v.co.x)
        v.co = p
    tek(o); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox * s; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .6; m.iterations = 9
    me2 = bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me2
    bm = bmesh.new(); bm.from_mesh(me2); bmesh.ops.delete(bm, geom=[f for f in bm.faces if kes(f.calc_center_median())], context='FACES')
    kabuk(bm, .25); return o, bm
def kenarlar(bm):
    E = [e for e in bm.edges if e.is_boundary]; gor, L = set(), []
    for e in E:
        if e in gor: continue
        st, q = [e], []; gor.add(e)
        while st:
            a = st.pop(); q.append(a)
            for v in a.verts:
                for f in v.link_edges:
                    if f.is_boundary and f not in gor: gor.add(f); st.append(f)
        L.append(q)
    return L
def duzle(bm, tur=6):
    for L in kenarlar(bm):
        V = {v for e in L for v in e.verts}
        for _ in range(tur):
            P = {v: sum((e.other_vert(v).co for e in v.link_edges if e.is_boundary), Vector()) / 2 for v in V}
            for v in V: v.co = v.co.lerp(P[v], .6)
def uza(bm, sec, adim, n):
    """Seçilen kenarı n kez uzatır: adim(co, k) → yeni yer"""
    L = max((q for q in kenarlar(bm) if sec(sum((v.co for e in q for v in e.verts), Vector()) / (2 * len(q)))), key=len)
    for k in range(n):
        r = bmesh.ops.extrude_edge_only(bm, edges=L); V = [g for g in r['geom'] if isinstance(g, bmesh.types.BMVert)]
        for v in V: v.co = adim(v.co, k)
        L = [g for g in r['geom'] if isinstance(g, bmesh.types.BMEdge)]
        L = [e for e in L if e.is_boundary]
PB = None
def simule(o, bm, daralt, tut=None, bolluk=-.05, kare=KARE, ruzgar=0):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth(); vs = o.data.vertices
    g = o.vertex_groups.new(name='dar')
    for v in vs: w = daralt(v.co); w > 0 and g.add([v.index], w, 'REPLACE')
    m = o.modifiers.new('c', 'CLOTH'); st = m.settings; st.quality = 7; st.mass = .28; st.tension_stiffness = st.compression_stiffness = 26; st.shear_stiffness = 12; st.bending_stiffness = .12; st.air_damping = 2; st.vertex_group_shrink = 'dar'; st.shrink_min = bolluk; st.shrink_max = .3
    if tut:
        p = o.vertex_groups.new(name='tut'); p.add([v.index for v in vs if tut(v.co)], 1, 'REPLACE'); st.vertex_group_mass = 'tut'
    c = m.collision_settings; c.distance_min = .005; c.collision_quality = 3; c.friction = 12; m.point_cache.frame_end = kare
    for f in range(1, kare + 1): C.scene.frame_set(f)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me; C.scene.frame_set(1)
    # bedenin içinde kalan nokta olmasın
    for v in me.vertices:
        co, n, i, d = kbvh.find_nearest(v.co)
        if co and (v.co - co).dot(n) < .006 and d < .06: v.co = co + n * .006
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .4; m.iterations = 2; tek(o); bpy.ops.object.modifier_apply(modifier='s'); me.shade_smooth()
    if PB:  # pantolonun da dışında kalsın
        for _ in range(2):
            for v in me.vertices:
                co, n, i, d = PB.find_nearest(v.co)
                if co and (v.co - co).dot(n) < .008 and d < .05 and v.co.z < BEL + .02: v.co = co + n * .008
    return o
def agirlik(me, yumusat):
    W = []
    for v in me.vertices:
        co, n, i, d = bvh.find_nearest(v.co); vi = ten.data.polygons[i].vertices; k = [1 / ((ten.data.vertices[j].co - co).length + .002) for j in vi]; t = sum(k); w = {}
        for j, a in zip(vi, k):
            for b, x in AG[j].items(): w[b] = w.get(b, 0) + x * a / t
        W.append(w)
    kom = [[] for _ in me.vertices]
    for e in me.edges: a, b = e.vertices; kom[a].append(b); kom[b].append(a)
    for t in range(14):
        Y = []
        for i, w in enumerate(W):
            if t >= yumusat(me.vertices[i].co) or not kom[i]: Y.append(w); continue
            q = {k: x * .5 for k, x in w.items()}
            for j in kom[i]:
                for k, x in W[j].items(): q[k] = q.get(k, 0) + x * .5 / len(kom[i])
            Y.append(q)
        W = Y
    return [sorted(((k, x) for k, x in w.items()), key=lambda a: -a[1])[:4] for w in W]
def kirisik(p, ad):
    """Eklemlerde toplanan ince kırışıklar (m)"""
    q = p / s; n = noise.noise
    if ad == 'ust':
        k = kolda(p)
        if k > 0:
            t = k; e = math.exp(-((t - 1) / .34) ** 2) + .8 * max(0, min(1, (t - 1.35) / .4)) + .3; a = math.atan2(q.z - 1.2, q.y)
            w = 1 - abs(n(Vector((t * 7 + .9 * q.y * 9, q.y * 7, q.z * 5)))) * 2.2
        else:
            e = max(0, 1 - abs(q.z - BEL / s) / .13) * .9 + .16; w = 1 - abs(n(Vector((math.atan2(q.x, q.y) * 5.5, q.z * 2.2, 3)))) * 2.2
    else:
        d = diz / s; e = math.exp(-((q.z - d) / .075) ** 2) * .8 + max(0, 1 - (q.z - PACA / s) / .14) * .9 + max(0, 1 - abs(q.z - HP.z / s + .1) / .12) * .5 + .18
        w = 1 - abs(n(Vector((q.x * 6, q.y * 7 + q.z * 6, q.z * 17)))) * 2.2
    return max(0, w) * e * .0065 * s
def bitir(o, ad, yuz, yumusat, pisir=True):
    """Yüksek ayrıntılı kumaştan sade ağ + kıvrım haritası"""
    y = o; y.name = ad + '_y'; tek(y); m = y.modifiers.new('b', 'SUBSURF'); m.levels = 1; bpy.ops.object.modifier_apply(modifier='b')
    N = [v.normal.copy() for v in y.data.vertices]
    for v, n in zip(y.data.vertices, N): v.co = v.co + n * kirisik(v.co, ad)
    bpy.ops.object.duplicate(); d = C.object; d.name = ad
    m = d.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, yuz / (2 * len(d.data.polygons))); bpy.ops.object.modifier_apply(modifier='d')
    bm = bmesh.new(); bm.from_mesh(d.data); bm.normal_update(); E = [e for e in bm.edges if e.is_boundary]; g = bmesh.ops.extrude_edge_only(bm, edges=E)['geom']  # kenar kalınlığı
    YV = [v for v in g if isinstance(v, bmesh.types.BMVert)]; KN = {}
    for v in YV:
        q = [e.other_vert(v) for e in v.link_edges if e.other_vert(v) not in YV]; KN[v] = sum((w.normal for w in q), Vector()) / max(1, len(q))
    for v in YV: v.co -= KN[v] * .009 * s
    bm.to_mesh(d.data); bm.free(); d.data.shade_smooth()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=.012); bpy.ops.object.mode_set(mode='OBJECT')
    S = C.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.render.bake.use_selected_to_active = True; S.render.bake.cage_extrusion = .02; S.render.bake.max_ray_distance = .045; S.render.bake.margin = 10
    if not S.world: S.world = bpy.data.worlds.new('w')
    mt = bpy.data.materials.new(ad); mt.use_nodes = True; d.data.materials.clear(); d.data.materials.append(mt); nt = mt.node_tree; n = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = n
    for tip, spp, px in (('NORMAL', 1, PX), ('AO', 40, PX // 2)):
        S.cycles.samples = spp; im = bpy.data.images.new(ad + tip, px, px, float_buffer=False); im.colorspace_settings.name = 'Non-Color'; n.image = im; bpy.ops.object.select_all(action='DESELECT'); y.select_set(True); d.select_set(True); C.view_layer.objects.active = d
        bpy.ops.object.bake(type=tip); im.filepath_raw = f'{CIK}_{ad}_{tip.lower()}.png'; im.file_format = 'PNG'; im.save()
    yaz(d, ad, yumusat); bpy.data.objects.remove(y); return d
def yaz(o, ad, yumusat):
    me = o.data; me.calc_loop_triangles(); UV = me.uv_layers.active.data; W = agirlik(me, yumusat); ix, P, N, U, I, J, G = {}, [], [], [], [], [], []
    nr = me.corner_normals
    for t in me.loop_triangles:
        for li in t.loops:
            v = me.loops[li].vertex_index; u = UV[li].uv; nn = me.vertices[v].normal; k = (v, round(u.x, 5), round(u.y, 5))
            if k not in ix:
                ix[k] = len(ix); c = me.vertices[v].co; P += [round(c.x, 5), round(c.z, 5), round(-c.y, 5)]; N += [round(nn.x, 4), round(nn.z, 4), round(-nn.y, 4)]; U += [round(u.x, 5), round(1 - u.y, 5)]; w = W[v]; T = sum(x for _, x in w) or 1; w = w + [('Hips', 0)] * (4 - len(w)); J += [KEEP.index(a) for a, _ in w]; G += [round(x / T, 4) for _, x in w]
            I.append(ix[k])
    json.dump(dict(P=P, N=N, U=U, I=I, J=J, W=G), open(f'{CIK}_{ad}.json', 'w')); print('bitti', ad, len(I) // 3, 'üçgen')

kat.modifiers.new('k', 'COLLISION'); kat.collision.thickness_outer = .004; kat.collision.cloth_friction = 10
dirsek, el = B('LeftForeArm'), B('LeftHand'); kol0 = B('LeftArm')
def kolda(p):  # omuzdan bileğe 0..1..2 (dirsek 1)
    q = Vector((abs(p.x), p.y, p.z))
    if q.x < kol0.x: return -1
    a, b = dirsek - kol0, el - dirsek; t = (q - kol0).dot(a) / a.length_squared
    return t if t < 1 else 1 + (q - dirsek).dot(b) / b.length_squared
SON = .62 if KISA else 1.9
gov = (B('Spine1') + B('Spine2')) / 2
omuz = lambda p: abs(p.x) > kol0.x * .8
BY = NK.lerp(HD, .35)
def yaka(p, pay=0):  # boyun çevresinde yuvarlak yaka, önde biraz aşağı (ön -y)
    d = Vector((p.x / 1.08, p.y - BY.y + .018 * s)).length; return p.z > NK.z - .07 * s and d < (.083 + pay) * s
def pay(p):
    k = kolda(p); d = Vector((p.x, p.y - BY.y, p.z - BY.z)).length / s
    if k <= 0 and d < .15 and p.z > NK.z - .06 * s: return .007 * s
    if k > 0: return (.012 + (.012 if KISA else .010 * min(1, k))) * s
    return (.014 + .012 * max(0, min(1, (NK.z - .1 - p.z) / .3))) * s
kes = lambda p: p.z < HP.z - .035 * s or yaka(p) or kolda(p) > SON or p.z > NK.z + .075 * s
PACA = BOT - .035 if BOT else bil + .055 * s
# pantolon: çizmenin içine girer, dizde ve bilekte toplanır
o, bm = kalip(lambda p: (.013 + .012 * max(0, min(1, (HP.z - p.z) / .3))) * s, lambda p: p.z > BEL + .03 * s or p.z < PACA or abs(p.x) > .32 * s, ic=.011 * s, vox=.011)
_x = [v.co.x for v in bm.verts]
if abs(max(_x) + min(_x)) > .03: bmesh.ops.symmetrize(bm, input=bm.verts[:] + bm.edges[:] + bm.faces[:], direction='-X' if -min(_x) > max(_x) else 'X', dist=.002); print('eksik bacak aynalandı')  # yeniden örme bir bacağı düşürürse
duzle(bm)
u = simule(o, bm, lambda p: 1 if p.z > BEL - .0 else (max(0, 1 - max(0, p.z - BOT) / (.03 * s)) if BOT else max(0, 1 - abs(p.z - bil - .08 * s) / (.03 * s)) * .5), tut=lambda p: p.z > BEL + .012 * s, bolluk=-.13); PANT = u; PB = BVHTree.FromPolygons([v.co for v in u.data.vertices], [q.vertices for q in u.data.polygons]); u.modifiers.new('k', 'COLLISION'); u.collision.thickness_outer = .005; u.collision.cloth_friction = 6

mer = Vector((0, HP.y, 0))
def etek(p, k): d = Vector((p.x - mer.x, p.y - mer.y, 0)); d.normalize(); return p + d * (.0052 * s) + Vector((0, 0, -.02 * s))
def dar(p):
    a = max(0, 1 - abs(p.z - BEL) / (.022 * s)) if abs(p.x) < .3 * s and kolda(p) < .5 else 0
    k = kolda(p); b = max(0, 1 - abs(k - (SON - .05)) / .07) * .75 if not KISA else 0; return min(1, max(a, b))
if UST:
    o, bm = kalip(pay, kes); duzle(bm); uza(bm, lambda c: c.z < HP.z + .05 and abs(c.x) < .06, etek, max(4, round(ETEK * s / .02)))
    u = simule(o, bm, dar, tut=lambda p: yaka(p, .016) and p.z > NK.z - .07 * s, bolluk=-.1); ust = bitir(u, 'ust', 5200, lambda c: 14 if c.z < HP.z else 3)
else: ust = bitir(PANT, 'alt', 4800, lambda c: 5)
# kemer: belde, kumaşın dışından geçen kayış
bu = BVHTree.FromObject(ust, C.evaluated_depsgraph_get()); K = 56; hal = []; bm = bmesh.new(); ox = Vector((0, HP.y + .005, BEL)); R = []
for i in range(K):
    a = i / K * math.tau; d = Vector((math.sin(a), -math.cos(a), 0)); r = 0
    for dz in (-.018, 0, .018):
        h = bu.ray_cast(ox + Vector((0, 0, dz * s)) + d * .27 * s, -d); r = max(r, .27 * s - h[3] if h[0] else 0)
    R.append(r)
for _ in range(3): R = [(R[i - 1] + 2 * R[i] + R[(i + 1) % K]) / 4 for i in range(K)]
for i in range(K):
    a = i / K * math.tau; d = Vector((math.sin(a), -math.cos(a), 0)); r = R[i]; h = .021 * s; q = [(r + .001, -h), (r + .006, -h * .92), (r + .006, h * .92), (r + .001, h), (r - .006, 0)]; hal.append([bm.verts.new(ox + d * x + Vector((0, 0, z))) for x, z in q])
for i in range(K):
    for j in range(5): bm.faces.new((hal[i][j], hal[i][(j + 1) % 5], hal[(i + 1) % K][(j + 1) % 5], hal[(i + 1) % K][j]))
def kutu(x0, x1, z0, z1, d0, d1):
    V = [bm.verts.new(ox + Vector((x, -(R[0] + d), z)) * 1) for d in (d0, d1) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]
    for q in ((0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): bm.faces.new([V[i] for i in q])
TK = len(bm.faces); b_, h_, t_ = .026 * s, .029 * s, .006 * s
kutu(-b_, b_, h_ - t_, h_, .004, .013); kutu(-b_, b_, -h_, -h_ + t_, .004, .013); kutu(-b_, -b_ + t_, -h_, h_, .004, .013); kutu(b_ - t_, b_, -h_, h_, .004, .013); kutu(-b_, b_, -t_ / 2, t_ / 2, .009, .015)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('kemer'); bm.to_mesh(me); bm.free(); ke = bpy.data.objects.new('kemer', me); C.collection.objects.link(ke); me.shade_smooth(); L = me.uv_layers.new().data
for p in me.polygons:
    for li in p.loop_indices: c = me.vertices[me.loops[li].vertex_index].co; L[li].uv = (.5, 9) if p.index >= TK else (math.atan2(c.x, -c.y) / math.tau * 8, (c.z - BEL) * 8)
yaz(ke, 'kemer', lambda c: 14); bpy.data.objects.remove(ust)
if not UST: sys.exit()
# tuniğin altında kalan pantolon üstü atılır
bm = bmesh.new(); bm.from_mesh(PANT.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z > HP.z - (ETEK - .1) * s], context='FACES'); PANT.modifiers.clear(); bm.to_mesh(PANT.data); bm.free(); bitir(PANT, 'alt', 4200, lambda c: 5)
