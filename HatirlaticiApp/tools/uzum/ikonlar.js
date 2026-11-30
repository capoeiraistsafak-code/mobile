// Uygulama ikonlarını üretir (her ekran yoğunluğu için PNG): node tools/uzum/ikonlar.js
//  - mipmap-*/ic_launcher.png, ic_launcher_round.png : klasik ikon (eski ve üretici arayüzleri için)
//  - mipmap-*/ic_launcher_foreground.png, ic_launcher_background.png : uyarlanabilir ikon katmanları
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const src = fs.readFileSync(path.join(__dirname, 'uzum_parcalar.js'), 'utf8');
const YUZ_DEFS = src.match(/const YUZ_DEFS = `([\s\S]*?)`;/)[1];
const YUZ = src.match(/const YUZ = `([\s\S]*?)`;/)[1];
const RES = path.join(__dirname, '..', '..', 'app', 'src', 'main', 'res');
const YOGUNLUK = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
const ARKA = `<linearGradient id="ik-arka" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE6DC"/><stop offset="1" stop-color="#FFD6E6"/></linearGradient>`;

// Uyarlanabilir ön katman: 108 birimlik tuval, yüz ortadaki güvenli alanda
const on = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -22 112 112" width="100%" height="100%"><defs>${YUZ_DEFS}</defs>${YUZ}</svg>`;
const arka = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="100%" height="100%"><defs>${ARKA}</defs><rect width="108" height="108" fill="url(#ik-arka)"/></svg>`;
// Klasik ikon: 48 birim; yuvarlatılmış kare ya da daire, içinde yüz
const klasik = (yuvarlak) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%"><defs>${ARKA}${YUZ_DEFS}</defs>
  ${yuvarlak ? '<circle cx="24" cy="24" r="22" fill="url(#ik-arka)"/>' : '<rect x="2" y="2" width="44" height="44" rx="10" fill="url(#ik-arka)"/>'}
  <svg x="7" y="6" width="34" height="34" viewBox="0 0 64 64">${YUZ}</svg></svg>`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  async function ciz(dosya, svg, px) {
    await p.setViewportSize({ width: px, height: px });
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    fs.mkdirSync(path.dirname(dosya), { recursive: true });
    await p.screenshot({ path: dosya, omitBackground: true });
  }
  for (const [ad, k] of Object.entries(YOGUNLUK)) {
    const d = path.join(RES, 'mipmap-' + ad);
    await ciz(path.join(d, 'ic_launcher.png'), klasik(false), Math.round(48 * k));
    await ciz(path.join(d, 'ic_launcher_round.png'), klasik(true), Math.round(48 * k));
    await ciz(path.join(d, 'ic_launcher_foreground.png'), on, Math.round(108 * k));
    await ciz(path.join(d, 'ic_launcher_background.png'), arka, Math.round(108 * k));
    console.log('mipmap-' + ad);
  }
  await b.close();
})();
