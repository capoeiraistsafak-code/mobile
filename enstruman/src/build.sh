#!/bin/sh
# head.part + yazı tipi + data.js + app.js -> index.html (tek dosya, internetsiz çalışır)
cd "$(dirname "$0")" && python3 - <<'PY'
import base64
R=lambda f:open(f,encoding='utf-8').read()
F=lambda f,u:"@font-face{font-family:Figtree;font-weight:400 800;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(base64.b64encode(open(f,'rb').read()).decode(),u)
css=F('figtree-ext.woff2','U+0100-0130,U+0132-0151,U+0154-02BA')+'\n'+F('figtree.woff2','U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+2191,U+2193,U+2212')
open('../index.html','w',encoding='utf-8').write(R('head.part').replace('/*YAZITIPI*/',css)+'<script>\n{\n'+R('data.js')+R('app.js')+'}\n</script></body></html>\n')
PY
