"""web/sablon.html içine sesleri (mp3, base64) gömer -> web/uzum-hatirlatici.html
Kullanım: python3 tools/html_yap.py   (ffmpeg gerekir)"""
import base64, json, os, subprocess, tempfile
KOK = os.path.join(os.path.dirname(__file__), "..")
RAW = os.path.join(KOK, "app", "src", "main", "res", "raw")
ESLE = {"kedi": "ses_kedi", "zil": "ses_zil", "dingdong": "ses_dingdong", "kus": "ses_kus",
        "bip": "ses_bip", "marimba": "ses_marimba", "ruzgar": "ses_ruzgar_cani"}
sesler = {}
with tempfile.TemporaryDirectory() as d:
    for k, ad in ESLE.items():
        out = os.path.join(d, ad + ".mp3")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(RAW, ad + ".wav"),
                        "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "48k", out], check=True)
        sesler[k] = base64.b64encode(open(out, "rb").read()).decode()
s = open(os.path.join(KOK, "web", "sablon.html"), encoding="utf-8").read()
s = s.replace("__SESLER__", json.dumps(sesler))
open(os.path.join(KOK, "web", "uzum-hatirlatici.html"), "w", encoding="utf-8").write(s)
print("web/uzum-hatirlatici.html", len(s) // 1024, "KB")
