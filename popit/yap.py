#!/usr/bin/env python3
"""Kaynakları tek bir HTML dosyasında birleştirir: popit-okulu.html (internet olmadan da çalışır)."""
import base64, pathlib, re
K = pathlib.Path(__file__).parent
oku = lambda p: (K / p).read_text(encoding='utf-8')
h = oku('index.html')
css = re.sub(r'url\((font/[^)]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((K / m[1]).read_bytes()).decode() + ')', oku('stil.css'))
h = h.replace('<link rel="stylesheet" href="stil.css">', '<style>\n' + css + '</style>')
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + oku(m[1]).replace('</script', '<\\/script') + '\n</script>', h)
(K / 'popit-okulu.html').write_text(h, encoding='utf-8')
print(len(h.encode()) // 1024, 'KB')
