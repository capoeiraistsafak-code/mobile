"""Blender ile döşenebilir yüzeyler modeller ve pişirir: renk, normal, (örtülme, pürüz, yükseklik).
Kullanım: python blender_doku.py <çıktı klasörü> <ad> [ad...]   (pip install bpy)"""
import bpy, sys, math, random
OUT, ADLAR = sys.argv[1], sys.argv[2:]
S = 1024

def temizle(tohum):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 24
    s.cycles.use_denoising = False; s.cycles.max_bounces = 0; s.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'
    s.render.resolution_x = s.render.resolution_y = S; s.render.image_settings.file_format = 'PNG'
    s.view_settings.view_transform = 'Raw'
    w = bpy.data.worlds.new('w'); s.world = w; w.color = (0, 0, 0)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1; o = bpy.data.objects.new('c', c)
    o.location = (.5, .5, 5); s.collection.objects.link(o); s.camera = o
    random.seed(tohum); return s

def dugum(m):
    m.use_nodes = True; n = m.node_tree; n.nodes.clear()
    out = n.nodes.new('ShaderNodeOutputMaterial'); em = n.nodes.new('ShaderNodeEmission')
    n.links.new(em.outputs[0], out.inputs[0]); return n, em.inputs[0]

def malz(ad, kip, renkler, olcek, leke, zmin, zmax, puruz, ao_uzak):
    """kip: renk | normal | ao | puruz | yuk"""
    m = bpy.data.materials.new(ad + kip); n, cik = dugum(m); N = n.nodes.new; L = n.links.new
    if kip == 'normal':
        g = N('ShaderNodeNewGeometry'); a = N('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'
        a.inputs[1].default_value = (.5, .5, .5); a.inputs[2].default_value = (.5, .5, .5); L(g.outputs['Normal'], a.inputs[0]); L(a.outputs[0], cik); return m
    if kip == 'yuk':
        g = N('ShaderNodeNewGeometry'); x = N('ShaderNodeSeparateXYZ'); r = N('ShaderNodeMapRange'); r.inputs[1].default_value = zmin; r.inputs[2].default_value = zmax
        L(g.outputs['Position'], x.inputs[0]); L(x.outputs[2], r.inputs[0]); L(r.outputs[0], cik); return m
    if kip == 'ao':
        a = N('ShaderNodeAmbientOcclusion'); a.samples = 24; a.inputs['Distance'].default_value = ao_uzak; L(a.outputs['AO'], cik); return m
    # nesneye bağlı desen: kopyalar aynı olduğundan kenarlar kusursuz döşenir
    tc = N('ShaderNodeTexCoord'); oi = N('ShaderNodeObjectInfo'); mp = N('ShaderNodeVectorMath'); mp.operation = 'ADD'
    cb = N('ShaderNodeCombineXYZ'); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 37.
    L(oi.outputs['Color'], cb.inputs[0]) ; sx = N('ShaderNodeSeparateColor'); L(oi.outputs['Color'], sx.inputs[0]); L(sx.outputs[0], mu.inputs[0]); L(mu.outputs[0], cb.inputs[0]); L(mu.outputs[0], cb.inputs[2])
    L(tc.outputs['Object'], mp.inputs[0]); L(cb.outputs[0], mp.inputs[1])
    def gur(sc, det, rg): q = N('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = det; q.inputs['Roughness'].default_value = rg; L(mp.outputs[0], q.inputs['Vector']); return q.outputs[0]
    if kip == 'puruz':
        r = N('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = puruz[0]; r.inputs[4].default_value = puruz[1]
        L(gur(olcek * 1.7, 8, .7), r.inputs[0]); L(r.outputs[0], cik); return m
    rp = N('ShaderNodeValToRGB'); e = rp.color_ramp.elements
    while len(e) > 1: e.remove(e[0])
    for i, c in enumerate(renkler): q = e[0] if i == 0 else e.new(i / (len(renkler) - 1)); q.position = i / (len(renkler) - 1); q.color = (*c, 1)
    L(sx.outputs[1], rp.inputs[0])
    a = N('ShaderNodeMapRange'); a.inputs[1].default_value = .25; a.inputs[2].default_value = .75; a.inputs[3].default_value = 1 - leke; a.inputs[4].default_value = 1 + leke; L(gur(olcek, 10, .72), a.inputs[0])
    b = N('ShaderNodeMapRange'); b.inputs[1].default_value = .3; b.inputs[2].default_value = .7; b.inputs[3].default_value = 1 - leke * .6; b.inputs[4].default_value = 1 + leke * .6; L(gur(olcek * 6, 6, .8), b.inputs[0])
    t = N('ShaderNodeMath'); t.operation = 'MULTIPLY'; L(a.outputs[0], t.inputs[0]); L(b.outputs[0], t.inputs[1])
    v = N('ShaderNodeVectorMath'); v.operation = 'SCALE'; L(rp.outputs[0], v.inputs[0]); L(t.outputs[0], v.inputs[3])
    gm = N('ShaderNodeGamma'); gm.inputs[1].default_value = 1 / 2.2; L(v.outputs[0], gm.inputs[0]); L(gm.outputs[0], cik); return m

def ag(ad, v, f):
    m = bpy.data.meshes.new(ad); m.from_pydata(v, [], f); m.update()
    m.shade_smooth(); return m

def koy(me, x, y, z, rot=(0, 0, 0), ol=(1, 1, 1), renk=None, sar=True, pay=.35):
    """nesneyi ve döşeme kopyalarını ekler"""
    renk = renk or (random.random(), random.random(), random.random(), 1); r = []
    for i in (-1, 0, 1) if sar else (0,):
        for j in (-1, 0, 1) if sar else (0,):
            X, Y = x + i, y + j
            if X < -pay or X > 1 + pay or Y < -pay or Y > 1 + pay: continue
            o = bpy.data.objects.new(me.name, me); o.location = (X, Y, z); o.rotation_euler = rot; o.scale = ol; o.color = renk
            bpy.context.scene.collection.objects.link(o); r.append(o)
    return r

def _h(a, b, c, s): 
    n = math.sin(a * 127.1 + b * 311.7 + c * 74.7 + s * 17.3) * 43758.5453; return n - math.floor(n)
from mathutils import noise, Vector
def gur(x, y, s, o=5, r=.55): return noise.fractal(Vector((x, y, s)), 1 - 0, 2., o)

def tas_blok(w, h, yuk, s, pah=.012, n=90, kaba=1.):
    """yontulmuş taş: pahlı kenar, kırık köşe, keski izi"""
    nx, ny = max(6, int(w * n)), max(6, int(h * n)); v = []; f = []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = (i / nx - .5) * w, (j / ny - .5) * h
            kx, ky = w / 2 - abs(x), h / 2 - abs(y)
            r = pah * (1 + 1.4 * max(0, noise.noise(Vector((x * 14, y * 14, s)))) * kaba); d = min(kx, ky)
            kose = math.hypot(max(0, r * 2 - kx), max(0, r * 2 - ky)) / (r * 2)
            e = max(0, 1 - d / r); z = yuk * (1 - e * e * .8 - max(0, kose - .7) * 1.2)
            z += (gur(x * 9, y * 9, s) * .009 + gur(x * 38, y * 38, s + 5) * .0035 + abs(noise.noise(Vector((x * 22, y * 22, s + 9)))) * -.004) * kaba * (1 - e * .6)
            v.append((x + noise.noise(Vector((y * 9, s, 0))) * .003, y + noise.noise(Vector((x * 9, s, 4))) * .003, z))
    for j in range(ny):
        for i in range(nx): a = j * (nx + 1) + i; f.append((a, a + 1, a + nx + 2, a + nx + 1))
    return ag('tas', v, f)

def zemin(z, kaba=.004, sc=24):
    n = 220; v = []; f = []
    def t(x, y, s, q):  # döşenen gürültü
        a = 2 * math.pi; return noise.noise(Vector((math.cos(x * a) * s, math.sin(x * a) * s, math.cos(y * a) * s + q))) + noise.noise(Vector((math.sin(y * a) * s, math.cos(x * a) * s + q, math.sin(x * a) * s)))
    for j in range(n + 1):
        for i in range(n + 1): x, y = i / n, j / n; v.append((x, y, z + kaba * (t(x, y, sc / 6, 3) + .6 * t(x, y, sc / 2, 8))))
    for j in range(n):
        for i in range(n): a = j * (n + 1) + i; f.append((a, a + 1, a + n + 2, a + n + 1))
    return koy(ag('zemin', v, f), 0, 0, 0, sar=False)

def pisir(ad, renkler, olcek, leke, zmin, zmax, puruz, ao_uzak=.05, zemin_nes=(), zemin_renk=None):
    s = bpy.context.scene
    for kip in ('renk', 'normal', 'puruz', 'yuk'):
        m = malz(ad, kip, renkler, olcek, leke, zmin, zmax, puruz, ao_uzak); zm = malz(ad + 'z', kip, zemin_renk or renkler, 8, .25, zmin, zmax, (.9, 1), ao_uzak)
        for o in s.collection.objects:
            if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(zm if o in zemin_nes else m)
        s.cycles.samples = 8 if kip in ('normal', 'yuk') else 14; s.render.filepath = f'{OUT}/{ad}_{kip}.png'; bpy.ops.render.render(write_still=True)

def tas():
    temizle(4); sira = 8; h = 1 / sira
    for r in range(sira):
        n = random.choice([4, 5, 5, 6]); w = [random.uniform(.7, 1.5) for _ in range(n)]; t = sum(w); x = random.random()
        for q in w:
            q = q / t; koy(tas_blok(q - .004, h - .004, .03 + random.random() * .012, random.random() * 99), (x + q / 2) % 1, (r + .5) * h, 0, (random.uniform(-.025, .025), random.uniform(-.025, .025), random.uniform(-.006, .006))); x += q
    z = zemin(.012); pisir('tas', [(.20, .18, .155), (.29, .27, .235), (.25, .245, .235), (.36, .33, .28), (.23, .20, .165)], 7, .3, .0, .06, (.72, .95), .03, z, [(.17, .15, .125)] * 2)

def parke():
    temizle(9); sira = 9; h = 1 / sira
    for r in range(sira):
        n = 9; w = [random.uniform(.75, 1.3) for _ in range(n)]; t = sum(w); x = random.random()
        for q in w:
            q = q / t; me = tas_blok(q + .004, h + .004, .040, random.random() * 99, pah=.021, n=110, kaba=.8); koy(me, (x + q / 2) % 1, (r + .5) * h + random.uniform(-.004, .004), random.uniform(-.008, .004), (random.uniform(-.06, .06), random.uniform(-.06, .06), random.uniform(-.06, .06))); x += q
    z = zemin(.013); pisir('parke', [(.17, .165, .155), (.25, .235, .215), (.21, .20, .19), (.30, .28, .25)], 9, .28, -.005, .05, (.5, .85), .03, z, [(.11, .09, .065)] * 2)

def kiremit():
    temizle(6); sira, k = 8, 9; h, g = 1 / sira, 1 / k
    def levha(s):
        n, m, v, f = 14, 26, [], []; w, L = g * .985, h * 2.25
        for j in range(m + 1):
            for i in range(n + 1):
                a, b = i / n * 2 - 1, j / m; x = a * w / 2; y = -L / 2 + b * L; y -= (1 - math.sqrt(max(0, 1 - a * a * .92))) * -.03 * (1 - b)
                z = .010 * (1 - a * a) + (1 - b) * .034 - (.007 if abs(a) > .97 or j == 0 else 0) + gur(x * 30, y * 30, s) * .0014 + gur(x * 9, y * 9, s) * .002; v.append((x, y, z))
        for j in range(m):
            for i in range(n): a = j * (n + 1) + i; f.append((a, a + 1, a + n + 2, a + n + 1))
        # ön kenar kalınlığı
        o = len(v)
        for i in range(n + 1): v.append((v[i][0], v[i][1], v[i][2] - .014))
        for i in range(n): f.append((o + i, o + i + 1, i + 1, i))
        return ag('kir', v, f)
    for r in range(sira):
        for i in range(k): koy(levha(random.random() * 99), ((i + (r % 2) * .5 + .5) * g + random.uniform(-.003, .003)) % 1, (r + .5) * h, random.uniform(0, .003), (0, random.uniform(-.03, .03), random.uniform(-.025, .025)))
    pisir('kiremit', [(.30, .105, .055), (.38, .15, .08), (.25, .09, .055), (.34, .17, .10), (.19, .085, .06)], 9, .35, -.005, .05, (.7, .95), .03)

def saman():
    temizle(3); sap = []
    for q in range(7):
        n, m, v, f = 5, 7, [], []; L, r = .30, .0022; e = [random.uniform(-.02, .02) for _ in range(3)]
        for j in range(m + 1):
            b = j / m; X = e[0] * math.sin(b * 3) + e[1] * b * b
            for i in range(n): a = i / n * 2 * math.pi; v.append((X + math.cos(a) * r * (1.1 - .5 * (1 - b)), -L / 2 + b * L, math.sin(a) * r + e[2] * .4 * b * (1 - b)))
        for j in range(m):
            for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        sap.append(ag('sap%d' % q, v, f))
    for r in range(5):
        for i in range(1500):
            y = (r + random.random() ** 1.5 * .9) / 5; koy(random.choice(sap), random.random(), y, .012 + random.random() * .022 - (y * 5 % 1) * .018, (random.uniform(.03, .1), 0, random.gauss(0, .10)), (random.uniform(.7, 1.5), random.uniform(.5, 1.05), 1), pay=.2)
    pisir('saman', [(.17, .12, .06), (.33, .25, .13), (.42, .33, .18), (.26, .20, .12), (.36, .31, .21)], 20, .3, -.02, .05, (.8, .98), .03)

def halka(R, r, a=20, b=8):
    v, f = [], []
    for i in range(a):
        for j in range(b): u, w = i / a * 6.28318, j / b * 6.28318; v.append(((R + r * math.cos(w)) * math.cos(u), (R + r * math.cos(w)) * math.sin(u), r * math.sin(w)))
    for i in range(a):
        for j in range(b): f.append((i * b + j, ((i + 1) % a) * b + j, ((i + 1) % a) * b + (j + 1) % b, i * b + (j + 1) % b))
    return ag('halka', v, f)

def zincir():
    temizle(2); n = 12; g = 1 / n; me = halka(g * .47, g * .085)
    for j in range(n * 2):
        for i in range(n): koy(me, ((i + (j % 2) * .5 + .25) * g) % 1, (j + .5) * g / 2, 0, (.5 if j % 2 else -.5, random.uniform(-.06, .06), 0), pay=.1)
    pisir('zincir', [(.34, .34, .35), (.5, .5, .5), (.42, .41, .40)], 30, .25, -.04, .04, (.25, .55), .03)

def pul():
    temizle(5); k, sira = 8, 9; g, h = 1 / k, 1 / sira; v, f = [], []; n, m = 14, 16
    for j in range(m + 1):
        for i in range(n + 1):
            a, b = i / n * 2 - 1, j / m; u = math.sqrt(max(0, 1 - a * a)); y = h * (1 - b) * .95 - b * (h * .35 + u * h * .55); v.append((a * g * .5, y, b * .022 + .010 * (1 - a * a) + (.004 * (1 - abs(a) * 4) if abs(a) < .25 else 0) - (.006 if abs(a) > .95 or j == m else 0)))
    for j in range(m):
        for i in range(n): a = j * (n + 1) + i; f.append((a + n + 1, a + n + 2, a + 1, a))
    me = ag('pul', v, f)
    for r in range(sira):
        for i in range(k): koy(me, ((i + (r % 2) * .5 + .5) * g) % 1, (r + .5) * h, 0, (0, random.uniform(-.05, .05), random.uniform(-.03, .03)), pay=.2)
    pisir('pul', [(.30, .29, .28), (.45, .44, .42), (.37, .35, .32)], 18, .3, -.01, .04, (.25, .5), .03)

def kumas():
    temizle(8); n = 26; g = 1 / n
    def ip(s):
        v, f = [], []; m, b = n * 8, 8
        for i in range(m + 1):
            t = i / m; z = math.cos(t * n * math.pi + s * math.pi) * g * .22; kal = g * (.40 + .05 * noise.noise(Vector((math.cos(t * 6.28318) * 3, math.sin(t * 6.28318) * 3, s * 7 + i % 3 * .2))))
            for j in range(b): w = j / b * 6.28318; v.append((t, kal * math.cos(w), z + kal * .62 * math.sin(w)))
        for i in range(m):
            for j in range(b): f.append((i * b + j, i * b + (j + 1) % b, (i + 1) * b + (j + 1) % b, (i + 1) * b + j))
        return ag('ip', v, f)
    me = [ip(0), ip(1)]
    for i in range(n): koy(me[i % 2], 0, (i + .5) * g, 0, pay=0.01, sar=False); koy(me[(i + 1) % 2], (i + .5) * g, 0, 0, (0, 0, math.pi / 2), sar=False)
    pisir('kumas', [(.55, .55, .55), (.72, .72, .72)], 60, .22, -.02, .02, (.8, 1), .02)

for a in ADLAR: globals()[a](); print('bitti', a, flush=True)
