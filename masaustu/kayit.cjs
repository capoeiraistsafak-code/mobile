// Kayıt dosyaları: Belgelerim\My Games\<oyun adı>. Önce geçici dosyaya yazılır, sonra yerine konur; böylece elektrik kesilse de eski kayıt sağlam kalır.
const fs = require('fs'), path = require('path');
const AD = { 'boz-sancak-1': 'kayit', 'boz-sancak-1-ayar': 'ayarlar', 'boz-motor-1': 'sahne' };
module.exports = (belgeler, ad) => { const D = path.join(belgeler, 'My Games', ad), yed = new Set(), yol = (k, e = '') => path.join(D, AD[k] + e + '.json'), gecerli = f => { try { const t = fs.readFileSync(f, 'utf8'); JSON.parse(t); return t } catch { return null } };
  return { klasor: D,
    // hata defteri: sorun çıkarsa kullanıcı bu dosyayı gönderebilir. En çok 200 KB tutulur
    not: t => { try { fs.mkdirSync(D, { recursive: true }); const f = path.join(D, 'hata.txt'); if (fs.existsSync(f) && fs.statSync(f).size > 2e5) fs.renameSync(f, path.join(D, 'hata.eski.txt')); fs.appendFileSync(f, `[${new Date().toLocaleString('tr-TR')}] ${String(t).slice(0, 2000)}\r\n`) } catch {} },
    oku: k => Object.hasOwn(AD, k) ? gecerli(yol(k)) ?? gecerli(yol(k, '.yedek')) : null,
    // ilk yazışta, önceki oturumdan kalan sağlam kayıt yedeklenir
    yaz: (k, t) => { if (!Object.hasOwn(AD, k) || typeof t !== 'string' || t.length > 5e7) return false; try { JSON.parse(t); fs.mkdirSync(D, { recursive: true }); const f = yol(k), g = yol(k, '.gecici'); if (!yed.has(k)) { if (gecerli(f) !== null) fs.copyFileSync(f, yol(k, '.yedek')); yed.add(k) } fs.writeFileSync(g, t); fs.renameSync(g, f); return true } catch { return false } } } };
