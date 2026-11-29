"""Uygulamadaki hatırlatma seslerini sentezler (lisans derdi yok, tamamen kodla üretilir).
Kullanım: python3 tools/sesleri_uret.py  -> app/src/main/res/raw/*.wav
"""
import os, wave
import numpy as np

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "app", "src", "main", "res", "raw")


def save(name, x):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    # kısa fade in/out (tık sesi olmasın)
    n = int(0.005 * SR)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    pcm = (x * 32767).astype("<i2")
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(name, f"{len(x)/SR:.2f}s")


def t_axis(d):
    return np.arange(int(d * SR)) / SR


def interp(t, pts):
    """pts: [(zaman_oranı, değer), ...]"""
    xs, ys = zip(*pts)
    return np.interp(t / t[-1], xs, ys)


def meow():
    d = 0.85
    t = t_axis(d)
    rng = np.random.default_rng(7)
    f0 = interp(t, [(0, 520), (0.25, 780), (0.55, 720), (1, 430)])
    f0 = f0 * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))  # hafif titreşim
    phase = 2 * np.pi * np.cumsum(f0) / SR
    # "mi-a-uv" formant geçişi
    F1 = interp(t, [(0, 350), (0.3, 900), (0.65, 750), (1, 380)])
    F2 = interp(t, [(0, 2300), (0.3, 1500), (0.65, 1200), (1, 800)])
    F3 = interp(t, [(0, 3000), (1, 2600)])
    y = np.zeros_like(t)
    for k in range(1, 16):
        fk = k * f0
        a = (np.exp(-((fk - F1) / 220) ** 2) + 0.7 * np.exp(-((fk - F2) / 300) ** 2)
             + 0.3 * np.exp(-((fk - F3) / 400) ** 2) + 0.02) / k ** 0.6
        a = np.where(fk < SR / 2, a, 0)
        y += a * np.sin(k * phase)
    y += 0.03 * rng.standard_normal(len(t)) * interp(t, [(0, 1), (0.2, 0.2), (1, 0.4)])
    env = interp(t, [(0, 0), (0.08, 1), (0.6, 0.85), (0.85, 0.4), (1, 0)])
    return y * env


def bell(f, d, partials=((1, 1), (2.0, .6), (2.76, .4), (5.4, .25), (8.9, .1)), decay=3.0):
    t = t_axis(d)
    return sum(a * np.exp(-decay * r ** 0.5 * t) * np.sin(2 * np.pi * f * r * t) for r, a in partials)


def zil():  # klasik zil
    return bell(880, 1.6)


def ding_dong():
    a = bell(784, 1.4, decay=2.5)
    b = bell(622, 1.8, decay=2.2)
    gap = int(0.45 * SR)
    out = np.zeros(gap + len(b))
    out[:len(a)] += a
    out[gap:] += b
    return out


def kus():  # kuş cıvıltısı
    out = []
    rng = np.random.default_rng(3)
    for i in range(5):
        d = 0.09 + 0.03 * rng.random()
        t = t_axis(d)
        f = interp(t, [(0, 3200 + 300 * rng.random()), (0.5, 4600), (1, 3600)])
        ph = 2 * np.pi * np.cumsum(f) / SR
        env = np.sin(np.pi * t / d) ** 2
        out.append(env * np.sin(ph))
        out.append(np.zeros(int(0.05 * SR)))
    return np.concatenate(out)


def bip():  # bip bip
    t = t_axis(0.12)
    b = np.sign(np.sin(2 * np.pi * 1600 * t)) * 0.4 + np.sin(2 * np.pi * 1600 * t)
    z = np.zeros(int(0.1 * SR))
    return np.concatenate([b, z, b, z, b])


def marimba():  # neşeli arpej
    notes = [523.25, 659.25, 783.99, 1046.5]
    out = np.zeros(int(1.4 * SR))
    for i, f in enumerate(notes):
        t = t_axis(0.8)
        n = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-25 * t)) * np.exp(-6 * t)
        s = int(i * 0.15 * SR)
        out[s:s + len(n)] += n
    return out


def cancagi():  # yumuşak rüzgar çanı
    out = np.zeros(int(2.2 * SR))
    for i, f in enumerate([1318.5, 1567.98, 1174.66, 1760.0, 1396.9]):
        n = bell(f, 1.6, partials=((1, 1), (2.7, .3), (5.1, .1)), decay=4)
        s = int(i * 0.12 * SR)
        out[s:s + len(n)] += n * (0.9 - 0.1 * i)
    return out


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    save("ses_kedi", meow())
    save("ses_zil", zil())
    save("ses_dingdong", ding_dong())
    save("ses_kus", kus())
    save("ses_bip", bip())
    save("ses_marimba", marimba())
    save("ses_ruzgar_cani", cancagi())
