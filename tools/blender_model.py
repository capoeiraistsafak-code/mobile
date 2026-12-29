# Blender ile oyun modelleri: yelkenli tekne (yelken gerçek kumaş simülasyonu), işaret kulesi, balina.
# kullanım: python tools/blender_model.py <çıktı klasörü> [tekne|kule|balina]
# Her parça malzeme adıyla dışa aktarılır (tahta, tas, saman, yelken, g). UV metre ölçüsündedir. Köşe renginde Cycles ile pişmiş köşe karartması vardır.
import bpy, bmesh, sys, math, random
from mathutils import Vector, noise
OUT, NE = sys.argv[1], sys.argv[2:] or ['tekne', 'kule', 'balina']
R = random.Random(7)
def temiz(): bpy.ops.wm.read_factory_settings(use_empty=True)
def nesne(ad, bm, renk, duz=False):
    me = bpy.data.meshes.new(ad); bm.normal_update(); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(ad, me); bpy.context.collection.objects.link(o); o['mal'] = ad.split('.')[0]; o['renk'] = renk
    if duz: me.shade_smooth()
    return o
def kutu(bm, w, d, h, x, y, z, rz=0, rx=0, ry=0, pah=.02):
    from mathutils import Euler, Matrix
    M = Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Diagonal((w, d, h, 1)); r = bmesh.ops.create_cube(bm, size=1, matrix=M)
    if pah: bmesh.ops.bevel(bm, geom=list({e for v in r['verts'] for e in v.link_edges}), offset=pah, segments=1, affect='EDGES')
def boru(bm, P, r, n=8):  # yol boyunca tüp
    P = [Vector(p) for p in P]; onceki = None
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = t.cross(Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))).normalized(); b = t.cross(a); rr = r[i] if isinstance(r, list) else r
        h = [bm.verts.new(p + (a * math.cos(k / n * math.tau) + b * math.sin(k / n * math.tau)) * rr) for k in range(n)]
        if onceki: [bm.faces.new((onceki[k], onceki[(k + 1) % n], h[(k + 1) % n], h[k])) for k in range(n)]
        else: bm.faces.new(h[::-1])
        onceki = h
    bm.faces.new(onceki)
def uv(o, s=1.0):
    me = o.data; L = me.uv_layers.new(name='UVMap').data
    for p in me.polygons:
        n = p.normal; a = max(range(3), key=lambda i: abs(n[i]))
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co; L[li].uv = ((c.y, c.z) if a == 0 else (c.x, c.z) if a == 1 else (c.x, c.y)); L[li].uv *= s
def pisir_disa(ad):
    S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 48; S.world = bpy.data.worlds.new('w'); S.world.light_settings.distance = 1.6
    ob = [o for o in bpy.context.collection.objects if o.type == 'MESH']
    for o in ob:
        if not o.data.uv_layers: uv(o)
        ca = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = ca; m = bpy.data.materials.new(o['mal']); o.data.materials.clear(); o.data.materials.append(m)
    for o in ob:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        ca = o.data.color_attributes['Col'].data; rk = o['renk']; f = rk if isinstance(rk, str) else None
        for i, v in enumerate(o.data.vertices):
            k = .3 + .7 * ca[i].color[0]; c = BOYA[f](v.co, v.normal) if f else rk; k *= .93 + .14 * noise.noise(v.co * 1.7); ca[i].color = (c[0] * k, c[1] * k, c[2] * k, 1)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{ad}.glb', export_format='GLB', export_yup=True, export_apply=True, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT')
    print('bitti', ad, sum(len(o.data.polygons) for o in ob))
BOYA = {}

def tekne():  # burun -y yönünde (oyunda +z)
    temiz(); N, B, U = 26, 8, 9.2
    gen = lambda t: 1.38 * (1 - abs(2 * t - 1) ** 2.5) ** .8 + .03; kus = lambda t: .95 + 1.35 * abs(2 * t - 1) ** 3.2; omg = lambda t: -.55 + 1.35 * abs(2 * t - 1) ** 5
    def nok(t, u, pay=0):  # u: 0 omurga, 1 küpeşte
        g, a, b = gen(t), omg(t), kus(t); x = g * math.sin(min(1, u * 1.08) * math.pi / 2) ** .72; z = a + (b - a) * (u ** 1.55); return x + pay, (t - .5) * U, z
    bm = bmesh.new()
    for s in (1, -1):
        for k in range(B):  # bindirme kaplama tahtaları
            u0, u1 = k / B, (k + 1) / B + .035; hal = []
            for i in range(N + 1):
                t = i / N; al, ust = nok(t, u0, .045), nok(t, min(1, u1), .008); ic = [nok(t, min(1, u1), -.03), nok(t, u0, -.015)]; hal.append([bm.verts.new((max(0, p[0]) * s, p[1], p[2])) for p in (al, ust, *ic)])
            for i in range(N):
                for j in range(4):
                    q = (hal[i][j], hal[i][(j + 1) % 4], hal[i + 1][(j + 1) % 4], hal[i + 1][j])
                    try: bm.faces.new(q if s > 0 else q[::-1])
                    except ValueError: pass
    for i in range(2, N - 1, 2):  # kaburgalar
        for s in (1, -1): boru(bm, [(max(.02, nok(i / N, u / 6)[0] - .07) * s, nok(i / N, 0)[1], nok(i / N, u / 6)[2] + .03) for u in range(7)], .045, 5)
    nesne('tahta.govde', bm, (.78, .6, .44))
    bm = bmesh.new()
    for s in (1, -1): boru(bm, [((nok(i / N, 1)[0]) * s, nok(i / N, 1)[1], nok(i / N, 1)[2] + .03) for i in range(N + 1)], .065, 6)
    for uc in (0, 1):  # bodoslama: kıvrılan burun ve kıç
        y0 = (uc - .5) * U; s = 1 if uc else -1; P = [(0, y0 - s * d * U, omg(d) - .03) for d in (.2, .11, .055, .02)] + [(0, y0 + s * .04, .95), (0, y0 + s * .14, 1.7), (0, y0 + s * .2, 2.45)]
        if not uc: P += [(0, y0 + s * (.24 + .34 * math.sin(a)), 2.5 + .42 * (1 - math.cos(a)) + .3 * a / 6) for a in [i * .55 for i in range(1, 9)]]
        boru(bm, P, [.09, .1, .11, .12, .13, .12, .11] + [.1 - i * .009 for i in range(len(P) - 7)], 7)
    boru(bm, [(0, -3.6, -.56), (0, 3.6, -.56)], .09, 6)
    for i in range(3, N - 2, 5): t = i / N; kutu(bm, gen(t) * 1.75, .28, .05, 0, (t - .5) * U, .52)  # oturaklar
    boru(bm, [(0, .1, -.4), (0, .1, 6.6)], [.12, .075], 10); boru(bm, [(-2.1, .0, 5.7), (0, -.02, 5.74), (2.1, .0, 5.7)], [.05, .075, .05], 8)
    boru(bm, [(1.0, 3.75, 1.9), (1.05, 3.95, -.6)], [.05, .06], 6); kutu(bm, .06, .5, 1.05, 1.06, 4.1, -.35); boru(bm, [(1.0, 3.75, 1.85), (.2, 3.3, 1.75)], .035, 6)
    nesne('tahta.donanim', bm, (.52, .38, .27))
    bm = bmesh.new()
    for k in range(-4, 5):  # güverte
        x = k * .27; L = max(0, (1 - (abs(x) / 1.32) ** 2)) ** .5 * U * .74
        if L > .5: kutu(bm, .255, L, .04, x, 0, .1 + R.random() * .01, pah=.01)
    nesne('tahta.guverte', bm, (.86, .72, .55))
    bm = bmesh.new()
    for p in [((0, .1, 6.4), (0, -4.3, 2.3)), ((0, .1, 6.4), (0, 4.4, 1.8)), ((0, .1, 6.2), (1.3, .9, 1.05)), ((0, .1, 6.2), (-1.3, .9, 1.05)), ((-1.75, -.05, 2.35), (-1.2, 1.9, 1.05)), ((1.75, -.05, 2.35), (1.2, 1.9, 1.05))]:
        a, b = Vector(p[0]), Vector(p[1]); boru(bm, [a.lerp(b, i / 6) - Vector((0, 0, .12 * math.sin(i / 6 * math.pi))) for i in range(7)], .017, 4)
    for k in range(4): 
        import mathutils; bmesh.ops.create_circle(bm, cap_ends=True, radius=.2 - k * .03, segments=14, matrix=mathutils.Matrix.Translation((.55, -2.7, .16 + k * .03)))
    nesne('g.halat', bm, (.42, .33, .2))
    bm = bmesh.new()
    for i in range(5, N - 5, 3):  # küpeştede kalkanlar
        for s in (1, -1):
            t = i / N; x, y, z = nok(t, .93); M = mathutils.Matrix.Translation(((x + .085) * s, y, z)) @ mathutils.Matrix.Rotation(math.pi / 2 * s, 4, 'Y'); bmesh.ops.create_cone(bm, cap_ends=True, segments=18, radius1=.33, radius2=.29, depth=.05, matrix=M); bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=5, radius=.09, matrix=M @ mathutils.Matrix.Translation((0, 0, .03)))
    nesne('g.kalkan', bm, 'kalkan', True); BOYA['kalkan'] = lambda c, n: (.42, .1, .09) if round((c.y + 9.2 * .5) / (9.2 * 3 / 26)) % 2 else (.16, .3, .27)
    # yelken: kumaş simülasyonu, rüzgâr burna doğru
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=26, y_segments=24, size=.5); 
    for v in bm.verts: x, y = v.co.x, v.co.y; v.co = Vector((x * (3.9 - (.5 - y) * .35), -.09, 3.98 + y * 3.4))
    o = nesne('yelken', bm, 'yelken', True); uv(o, .5)
    SERIT = [int((v.co.x + 9) / .62) % 2 for v in o.data.vertices]; vg = o.vertex_groups.new(name='sabit'); vg.add([v.index for v in o.data.vertices if v.co.z > 5.67], 1, 'REPLACE'); vg.add([v.index for v in o.data.vertices if v.co.z < 2.33 and abs(v.co.x) > 1.6], 1, 'REPLACE')
    m = o.modifiers.new('k', 'CLOTH'); m.settings.vertex_group_mass = 'sabit'; m.settings.quality = 8; m.settings.mass = .35; m.settings.tension_stiffness = 22; m.settings.shrink_min = -.12
    bpy.ops.object.effector_add(type='WIND', location=(0, 6, 4), rotation=(math.pi / 2, 0, 0)); w = bpy.context.object; w.field.strength = 900; w.field.flow = .3
    for f in range(1, 46): bpy.context.scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me; me.shade_smooth(); bpy.data.objects.remove(w); print('yelken şişme', min(v.co.y for v in me.vertices), max(v.co.y for v in me.vertices))
    say = iter(SERIT); BOYA['yelken'] = lambda c, n: (.4, .1, .09) if next(say) else (.78, .7, .56)
    pisir_disa('tekne')

def kule():  # 4.6 m kare taş kule, tepesinde ateş sepeti; yanında saman arabası (0,-6)
    temiz(); H, W = 17.0, 2.3; bm = bmesh.new()
    for z in range(17):  # taş sıraları
        n = 9; kutu(bm, W * 2, W * 2, 1.02, 0, 0, z + .5, pah=.012)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > 1.5], cuts=6, use_grid_fill=True)
    for v in bm.verts:
        d = noise.noise(v.co * 1.9) * .035; v.co.x += math.copysign(d, v.co.x); v.co.y += math.copysign(d, v.co.y)
    kutu(bm, 5.1, 5.1, 3.2, 0, 0, -1.2, pah=.08); nesne('tas.govde', bm, (.86, .83, .78))
    bm = bmesh.new()
    for z in range(34):  # köşe taşları
        for sx in (1, -1):
            for sy in (1, -1): a = z % 2; kutu(bm, .72 if a else .46, .46 if a else .72, .46, sx * (W - (.3 if a else .17)), sy * (W - (.17 if a else .3)), z * .5 + .25, pah=.035)
    for a in range(4):  # konsollar, mazgallar
        c, s = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2); P = lambda u, v: (u * c - v * s, u * s + v * c)
        for i in range(6): x, y = P(-2.1 + i * .84, W + .16); kutu(bm, .26, .5, .5, x, y, H - .35, rz=a * math.pi / 2, pah=.05)
        for i in range(5): x, y = P(-2.35 + i * 1.175, W + .22); kutu(bm, .66, .36, .95, x, y, H + 1.15, rz=a * math.pi / 2, pah=.04)
        x, y = P(0, W + .22); kutu(bm, 5.4, .36, .5, x, y, H + .42, rz=a * math.pi / 2, pah=.03)
        for z in (4.5, 9.2, 13.2): x, y = P(.0, W + .03); kutu(bm, .9, .12, .18, x, y, z - .75, rz=a * math.pi / 2); kutu(bm, .9, .14, .22, x, y, z + .78, rz=a * math.pi / 2)
    kutu(bm, 5.4, 5.4, .3, 0, 0, H + .05, pah=.05); kutu(bm, 1.5, 1.5, .75, 0, 0, H + .55, pah=.06); nesne('tas.kose', bm, (.72, .69, .65))
    bm = bmesh.new()
    for a in range(4):
        c, s = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2)
        for z in (4.5, 9.2, 13.2): kutu(bm, .26, .1, 1.3, -s * (W + .012), c * (W + .012), z, rz=a * math.pi / 2, pah=0)
    nesne('g.delik', bm, (.02, .018, .016))
    bm = bmesh.new()
    for sx in (1, -1):
        for sy in (1, -1): kutu(bm, .2, .2, 3.3, sx * 1.95, sy * 1.95, H + 1.8); 
    for a in range(4):
        c, s = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2); kutu(bm, 4.4, .18, .2, -s * 1.95, c * 1.95, H + 3.45, rz=a * math.pi / 2)
        for i in range(3): kutu(bm, .09, .09, 1.0, (-1.5 + i * 0) * c * (1 if i else 1) - s * 1.95, (-1.5) * s + c * 1.95, H + 3.1, rz=a * math.pi / 2, ry=.8) if i == 0 else None
    for i in range(9): kutu(bm, .52, .07, 2.35, -.0 + (-2.2 + i * .55), -W - .13, 1.15, pah=.01) if abs(-2.2 + i * .55) < .6 else None  # kapı
    # saman arabası
    ay = -6.2
    for i in range(7): kutu(bm, .3, 3.0, .07, -.95 + i * .317, ay, .72)
    for s in (1, -1):
        for k in range(3): kutu(bm, .06, 3.05, .2, s * (1.06 + k * .05), ay, .88 + k * .24, ry=s * .2)
        boru(bm, [(s * 1.22 + math.copysign(.02, s), ay + .62 * math.cos(q / 16 * math.tau), .62 + .62 * math.sin(q / 16 * math.tau)) for q in range(17)], .06, 6)
        for q in range(4): kutu(bm, .05, .06, 1.2, s * 1.22, ay, .62, rx=q * math.pi / 4)
    nesne('tahta.parca', bm, (.55, .43, .33))
    bm = bmesh.new()
    for a in range(4):
        q = [(2.75, 2.75), (-2.75, 2.75)]; c, s = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2); v = [bm.verts.new((x * c - y * s, x * s + y * c, H + 3.45)) for x, y in q] + [bm.verts.new((0, 0, H + 5.6))]; f = bm.faces.new(v); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)], vec=(0, 0, .16))
    nesne('kiremit.cati', bm, (.9, .82, .76))
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1)
    for v in bm.verts:
        d = 1 + .13 * noise.noise(v.co * 2.6) + .07 * noise.noise(v.co * 9); v.co = Vector((v.co.x * 1.05 * d, v.co.y * 1.5 * d + ay, 1.0 + max(-.25, v.co.z) * .95 * d))
    for i in range(900):  # tek tek saman sapları
        a, b = R.random() * math.tau, R.random(); p = Vector((math.cos(a) * 1.08 * math.sqrt(b), ay + math.sin(a) * 1.55 * math.sqrt(b), 1.0 + .98 * math.sqrt(max(0, 1 - b)))); d = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-.1, .9))).normalized() * R.uniform(.12, .3); y = d.cross(Vector((0, 0, 1))).normalized() * .008; bm.faces.new([bm.verts.new(q) for q in (p - y, p + y, p + d + y * .4, p + d - y * .4)])
    nesne('saman', bm, (1.0, .9, .62), True)
    bm = bmesh.new()
    for i in range(10): a = i / 10 * math.tau; boru(bm, [(math.cos(a) * .4, math.sin(a) * .4, H + .92), (math.cos(a) * .62, math.sin(a) * .62, H + 1.55)], .025, 5)
    for r, z in ((.42, .95), (.54, 1.25), (.64, 1.56)): boru(bm, [(math.cos(q / 18 * math.tau) * r, math.sin(q / 18 * math.tau) * r, H + z) for q in range(19)], .028, 5)
    nesne('g.sepet', bm, (.09, .085, .08))
    bm = bmesh.new()
    for i in range(12): a = R.random() * 6.3; kutu(bm, .12, .85, .12, R.uniform(-.2, .2), R.uniform(-.2, .2), H + 1.05 + i * .045, rz=a, rx=R.uniform(-.4, .4), pah=.015)
    nesne('tahta.odun', bm, (.4, .27, .18)); pisir_disa('kule')

def balina():  # burun -y (oyunda +z), 13 m
    temiz(); N, M = 90, 44; bm = bmesh.new(); hal = []
    pr = [(0, .05), (.03, .55), (.09, 1.05), (.18, 1.45), (.3, 1.68), (.42, 1.62), (.55, 1.3), (.68, .88), (.8, .52), (.9, .3), (.97, .2), (1, .12)]
    def yar(t):
        for (a, x), (b, y) in zip(pr, pr[1:]):
            if t <= b: k = (t - a) / (b - a); k = k * k * (3 - 2 * k); return x + (y - x) * k
        return .1
    for i in range(N + 1):
        t = i / N; r = yar(t); y = -6.5 + 13 * t; zc = -.35 * math.sin(math.pi * min(1, t * 1.6)) + .35 * max(0, t - .6)
        L = []
        for k in range(M):
            a = k / M * math.tau; x, z = math.sin(a), math.cos(a); al = max(0, -z); d = 1 + (.1 * al if .03 < t < .5 else 0)
            if al > .25 and .05 < t < .5: d -= .035 * (.5 + .5 * math.sin(a * 46)) * min(1, (al - .25) * 3) * min(1, (.5 - t) * 8)  # boğaz olukları
            yan = 1.0 - .22 * (t > .7) * min(1, (t - .7) * 4); d += .03 * noise.noise(Vector((x * 2, y * .7, z * 2)))
            L.append(bm.verts.new((x * r * d * yan, y, zc + z * r * d * .92)))
        hal.append(L)
    for i in range(N):
        for k in range(M): bm.faces.new((hal[i][k], hal[i][(k + 1) % M], hal[i + 1][(k + 1) % M], hal[i + 1][k]))
    bm.faces.new(hal[0]); bm.faces.new(hal[N][::-1])
    def yuzgec(P, kal):  # P: kenar halkaları [(ön, arka)]
        o = None
        for i, (a, b) in enumerate(P):
            a, b = Vector(a), Vector(b); n = 10; t = kal * (1 - .85 * i / (len(P) - 1)); L = []
            up = (b - a).cross(Vector(P[min(i + 1, len(P) - 1)][0]) - Vector(P[max(0, i - 1)][0])).normalized()
            for k in range(n): q = k / n * math.tau; u = .5 - .5 * math.cos(q); L.append(bm.verts.new(a.lerp(b, u) + up * math.sin(q) * t * (1 - u * .7)))
            if o: [bm.faces.new((o[k], o[(k + 1) % n], L[(k + 1) % n], L[k])) for k in range(n)]
            o = L
        bm.faces.new(o)
    for s in (1, -1):
        yuzgec([((s * 1.25, -2.9, -.75), (s * 1.25, -1.7, -.75)), ((s * 2.1, -2.6, -1.2), (s * 2.0, -1.45, -1.2)), ((s * 3.1, -1.9, -1.6), (s * 2.9, -1.0, -1.6)), ((s * 3.9, -.9, -1.85), (s * 3.7, -.35, -1.85)), ((s * 4.3, .05, -1.95), (s * 4.25, .15, -1.95))], .2)
        yuzgec([((s * .05, 5.5, .15), (s * .05, 6.6, .15)), ((s * .7, 5.8, .18), (s * .6, 6.65, .18)), ((s * 1.6, 6.3, .22), (s * 1.4, 6.95, .22)), ((s * 2.3, 6.95, .26), (s * 2.15, 7.2, .26)), ((s * 2.6, 7.4, .28), (s * 2.58, 7.45, .28))], .13)
    yuzgec([((0, 1.5, .8), (0, 2.6, .7)), ((0, 1.95, 1.15), (0, 2.65, 1.0)), ((0, 2.45, 1.4), (0, 2.75, 1.3))], .1)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    def boya(c, n):
        k = min(1, max(0, (-n.z * .6 - c.z * .45 + .1 + .25 * noise.noise(c * .9)))); k *= 1 if c.y < 1.5 else max(0, 1 - (c.y - 1.5) * .5); l = noise.noise(c * 5.5); u = (.055, .07, .085); a = (.5, .52, .5); r = [u[i] + (a[i] - u[i]) * k for i in range(3)]
        if l > .42: r = [x + (.3 - x) * .5 for x in r]
        return r
    BOYA['balina'] = boya; o = nesne('deri', bm, 'balina', True)
    bm = bmesh.new()
    for s in (1, -1): bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=.09, matrix=__import__('mathutils').Matrix.Translation((s * 1.37, -4.55, -.45)))
    nesne('g.goz', bm, (.01, .01, .012), True); pisir_disa('balina')
for n in NE: globals()[n]()
