# PaddleOCR (PP-OCRv5 mobil tanıyıcı) -> Ödev Kontrol için tek veri dosyası (paddle-veri.js)
# rec_latin.onnx: Türkçe el yazısıyla eğitilmiş, iki çıkışlı model (bkz. BENI_OKU.txt)
import base64, gzip, json, re, sys
D = 'node_modules/onnxruntime-web/dist/'
bundle = open(D + 'ort.wasm.bundle.min.mjs', encoding='utf-8').read()
m = re.search(r'export\{([^}]*)\};?\s*(//# sourceMappingURL=.*)?\s*$', bundle)
adlar = dict(reversed(p.split(' as ')) for p in m.group(1).split(',') if ' as ' in p)
bundle = bundle[:m.start()].replace('import.meta.url', 'self.location.href') + 'const ort={InferenceSession:%s,Tensor:%s,env:%s};\n' % (adlar['InferenceSession'], adlar['Tensor'], adlar['env'])
# Bağlayıcı (glue) modül: klasik işçide çalışsın diye "export" yerine global değişkene yazılır ve
# ort, onu dinamik import yerine bu değişkenden alır (dosyadan açılan sayfada modül yüklenemez).
glue = open(D + 'ort-wasm-simd-threaded.mjs', encoding='utf-8').read().replace('import.meta.url', '"file:///ort/ort-wasm.mjs"').replace('export default ortWasmThreaded', 'self.__ortGlue = ortWasmThreaded;').replace('await import(', 'require(')
assert 'self.__ortGlue' in glue
eski = 'Dn=async e=>(await import(/*webpackIgnore:true*/e)).default'
assert eski in bundle
bundle = glue + '\n' + bundle.replace(eski, 'Dn=async e=>self.__ortGlue')
def gz(yol): return base64.b64encode(gzip.compress(open(yol, 'rb').read(), 9)).decode()
anahtar = json.load(open('latin_keys.json', encoding='utf-8'))
out = '/* PaddleOCR PP-OCRv5 mobil tanıyıcı (Apache-2.0, PaddlePaddle) + ONNX Runtime Web 1.22.0 (MIT, Microsoft).\n   Bu dosya PaddleOCR/hazirla.py ile üretilir; elle değiştirmeyin. Lisanslar: PaddleOCR/LICENSE-*.txt */\n'
out += 'window.PADDLE_VERI = ' + json.dumps({'ort': bundle, 'wasm': gz(D + 'ort-wasm-simd-threaded.wasm'), 'model': gz('rec_latin.onnx'), 'anahtar': anahtar, 'surum': 'PP-OCRv5_mobile_rec latin-128 el-yazisi-tr'}, ensure_ascii=False).replace('</script', '<\\/script') + ';\n'
open(sys.argv[1], 'w', encoding='utf-8').write(out)
print(len(out.encode()) / 1e6, 'MB')
