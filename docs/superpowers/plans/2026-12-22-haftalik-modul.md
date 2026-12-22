# İşlenmiş konuları hafta hafta sıralama modülü — Uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Öğrenci Gelişim Analizi'nde her sınavı, işaretli konuların okul açılışından bugüne haftalara dağıtılmış hâline göre (sınav tarihinde işlenmiş olanlar) değerlendiren, ayrı dosyada duran ve silinebilen bir modül.

**Architecture:** app.js'e modülleri tanımayan genel bir `Moduller` kayıt nesnesi ve 4 takma yeri eklenir. Modülün bütün mantığı ve arayüzü `moduller/haftalik.js` içinde `HaftalikModul` nesnesidir; `Moduller.kaydet(HaftalikModul)` ile takılır. Dağılım her seferinde hesaplanır, saklanmaz.

**Tech Stack:** Düz JavaScript (tek sayfa, IndexedDB), build.py (tek dosya + terser gizli sürüm), Playwright ile node test betikleri.

**Spec:** `docs/superpowers/specs/2026-12-22-haftalik-modul-design.md`

## Global Constraints

- Proje klasörü: `kazanim-programi/`. Testler `$SP=/tmp/claude-0/s/750016240971/scratchpad` içinde, proje klasöründen çalıştırılır (`cd kazanim-programi && node $SP/x.js`); kilit şifresi testlerde `SSuzum0108.`, `window.KT_ARTIFACT = true`.
- Varsayılanlar: `acik: false`, `acilis: '2026-09-14'`, `tatiller: [{bas:'2026-11-16',bit:'2026-11-20'},{bas:'2027-01-25',bit:'2027-02-05'}]`, ders seçimi varsayılan "Ayrı ayrı", Gelişim "Haftalık" tuşu modül açılınca açık.
- Veri yeri: `S.ayarlar.haftalik`. app.js bu alanı hiç okumaz.
- Hafta Pazartesi başlar. Pazartesi–Cuma günlerinin hepsi tatildeyse hafta sayılmaz. İçinde bulunulan hafta sayılır.
- Kural A: konu, haftasının Pazartesisi sınavın haftasının Pazartesisinden önceyse o sınavda işlenmiş sayılır.
- Yalnız Öğrenci Gelişim Analizi etkilenir; Etüt ve raporlar değişmez.
- Ekran metinleri Türkçe; arayüz adı tam olarak "İşlenmiş konuları hafta hafta sıralama modülü".
- Commit sonu: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` ve `Claude-Session: https://claude.ai/code/session_01Xc7NeRuMzY1T9PWWAXrFsH`. Dal: `ccr-efd94838-dtt3op`.

## Review Focus

- Tarihsiz sınav (`tarihBelirsiz` ya da `tarih` boş): modül `undefined` döner, bugünkü işlenmiş duruma düşer. → Task 2 testi.
- Açılıştan önceki sınav: hiçbir konu işlenmiş sayılmaz. → Task 2 testi.
- İşaretli konu sayısı hafta sayısından az (ör. 2 konu, 5 hafta): konular ilk haftalardan başlayarak boşluklu dağılır, hata yok. → Task 2 testi.
- Açılış tarihi bugünden sonra ya da geçersiz tarih: 0 ders haftası; modül hiçbir konuyu işlenmiş saymaz, önizlemede "Henüz ders haftası yok" yazar. → Task 3 testi.
- Modül dosyası silinmiş sürüm: program açılır, Ayarlar ve Gelişim'de modülden iz yok, sayfa hatası yok. → Task 1 testi.

---

### Task 1: Genel takma yerleri ve derleme

**Files:**
- Modify: `kazanim-programi/app.js` (Moduller nesnesi; `soruKonuIslendiMi` başı ~5299; `cizAyar` ~7075; Gelişim çizimi ~7866; grafik altı not ~7915)
- Modify: `kazanim-programi/index.html` (`#ayar-analiz` içinde `#anAyarKart`tan sonra `<div class="card" id="modulAyarlari" hidden></div>`; `#gaIslenme`den sonra `<span id="gaModulAraclar"></span>`; `app.js` satırından sonra `<script src="moduller/haftalik.js"></script>`)
- Modify: `kazanim-programi/build.py`
- Test: `$SP/modul-yok-test.js`

**Interfaces:**
- Produces (app.js, global):
  - `Moduller.kaydet(m: object): void`
  - `Moduller.sor(ad: string, ...a): any` — ilk `undefined` olmayan cevabı döner, yoksa `undefined`
  - `Moduller.html(ad: string, ...a): string` — cevapları birleştirir
  - `Moduller.cagir(ad: string, ...a): void`
  - Takma yerleri: `Moduller.sor('soruIslendi', s, q)` (`soruKonuIslendiMi` başında; `undefined` değilse onu döndür), `Moduller.cagir('ayarCiz', $('#modulAyarlari'))` (`cizAyar` sonunda), `Moduller.cagir('gelisimAracCiz', $('#gaModulAraclar'))` (Gelişim düğme durumları güncellenirken), `${Moduller.html('gelisimNot')}` (grafik altı `soruSayisiHtml()` yanında).
- build.py: `moduller/*.js` (sıralı) app.js metninin sonuna eklenir (gizli ve artifact sürümler dahil, terser'dan önce); tek dosyada `<script src="moduller/...">` satırları silinir.

- [ ] **Step 1: Test yaz** — `modul-yok-test.js`: `moduller/` geçici olarak taşınmış hâlde `python3 build.py` ile kurulan dosyayı açar, kilidi açar, `ornekVeriYukle(true)`; şunları doğrular: `Moduller.liste.length === 0`, `#modulAyarlari` gizli/boş, `#gaModulAraclar` boş, Gelişim'de `degis('islenme','islenmis')` sonrası sayfa hatası yok; sonda `ERRORS: YOK`.
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** — `node $SP/modul-yok-test.js` → `Moduller is not defined`.
- [ ] **Step 3: Moduller nesnesini, takma yerlerini, index.html alanlarını ve build.py birleştirmesini ekle.**
- [ ] **Step 4: Çalıştır** — `modul-yok-test.js` → `ERRORS: YOK`; `node --check app.js`; mevcut regresyon testleri (etut-*, sistem-test, sifre-test, analiz-isl-test, soru-say-test) → hepsi `ERRORS: YOK`.
- [ ] **Step 5: Commit** — "Modül takma yerleri: Moduller kaydı, ayarlar/gelişim alanları, build.py moduller/ birleştirme".

### Task 2: HaftalikModul hesabı

**Files:**
- Create: `kazanim-programi/moduller/haftalik.js`
- Test: `$SP/haftalik-hesap-test.js`

**Interfaces:**
- Consumes: Task 1 `Moduller.kaydet`, `Moduller.sor('soruIslendi')`; app.js'ten `S`, `norm`, `konuIslendiMi`, `bugun`, `soruEtutKonusu`, `soruKonu`, `soruDers`, `sinavYksDegerlendir`, `sinavYksSeviyeleri`, `KONU_YOK`.
- Produces (`HaftalikModul`):
  - `ayar(): {acik, acilis, tatiller, birlesik, gelisim}` — eksikleri varsayılanla doldurur, `S.ayarlar.haftalik`a yazar
  - `haftalar(acilis: 'YYYY-MM-DD', bugunISO: string, tatiller): string[]` — ders haftalarının Pazartesileri
  - `dagit(n: number, W: number): number[]` — konu i → hafta `Math.floor(i * W / n)`
  - `plan(bugunISO = bugun()): { haftalar: string[], hatlar: [{ders, ad: 'TYT'|'AYT'|'TYT + AYT'|seviyeAdi, konular: [{t, hafta: string}]}], konuHafta: Map<'norm(ders)|norm(ad)', string>, dersHafta: Map<'norm(ders)|seviye', string> }` — `konuHafta` en erken haftayı, `dersHafta` dersin o seviyedeki ilk konusunun haftasını tutar; sonuç `veriSurum`a göre önbelleklenir
  - `soruIslendi(s, q): boolean|undefined` — modül kapalı ya da `gelisim` kapalı ya da sınav tarihsizse `undefined`; aksi hâlde kural A
- Hatlar: işaretli (`konuIslendiMi`), `!t.ornek` konular, `S.konular` sırasıyla, ders + seviye başına bir hat. `birlesik[norm(ders)]` true ise o dersin TYT ve AYT hatları "TYT + AYT" tek hattında birleşir (önce TYT).

- [ ] **Step 1: Test yaz** — `haftalik-hesap-test.js` (sayfa içinde `HaftalikModul` ile):
  - `haftalar('2026-09-14','2026-12-22',varsayılanTatiller).length === 14`, `[0] === '2026-09-14'`, `'2026-11-16'` yok, son `'2026-12-21'`
  - `dagit(9,3)` → `[0,0,0,1,1,1,2,2,2]`; `dagit(2,5)` → `[0,2]`
  - Örnek veride Matematik için 9 TYT + 6 AYT konu işaretle, `plan('2026-10-02')` (3 hafta): ayrı ayrı → TYT hattında her haftada 3, AYT hattında her haftada 2 konu; `birlesik.matematik = true` → tek hat, her haftada 5, ilk 9 TYT
  - Kural A: 1. haftadaki konunun sorusu için tarihi `2026-09-23` olan sınavda `true`, `2026-09-17` olan sınavda `false`, `2026-09-01` olan sınavda `false`; `tarihBelirsiz: true` sınavda `undefined`; `acik:false` iken `undefined`
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** — `HaftalikModul is not defined`.
- [ ] **Step 3: `moduller/haftalik.js` yaz; dosya sonunda `Moduller.kaydet(HaftalikModul)`.** `soruIslendi` konu çözümünü `soruKonuIslendiMi` ile aynı yoldan yapar (YKS: `soruEtutKonusu` → `konuHafta`; yoksa `dersHafta` seviyeleri; diğer: `soruKonu` → `konuHafta`, yoksa `dersHafta`).
- [ ] **Step 4: Çalıştır** → `ERRORS: YOK`; `python3 build.py`, `modul-yok-test.js` hâlâ geçer.
- [ ] **Step 5: Commit** — "Haftalık modül: hafta dağıtımı ve sınav tarihine göre işlenmiş konu".

### Task 3: Ayarlar arayüzü

**Files:**
- Modify: `kazanim-programi/moduller/haftalik.js` (`ayarCiz(el)`)
- Test: `$SP/haftalik-ayar-test.js`

**Interfaces:**
- Consumes: Task 1 `#modulAyarlari` + `ayarCiz`; Task 2 `ayar()`, `plan()`.
- Produces: `#hfAcik` (switch), `#hfAcilis` (date), tatil satırları `[data-hf-tatil-bas|bit=i]` + `[data-hf-tatil-sil=i]` + `#hfTatilEkle`, ders seçimleri `select[data-hf-ders=normDers]` (değerler `ayri`/`birlesik`, yalnız hem TYT hem AYT konusu olan dersler), önizleme `#hfOnizleme`. Her değişiklik `kaydet()` + yeniden çizim. Kapalıyken yalnız başlık, açıklama ve anahtar görünür.

- [ ] **Step 1: Test yaz** — `haftalik-ayar-test.js`: Ayarlar açılınca kartta "İşlenmiş konuları hafta hafta sıralama modülü" yazar ve anahtar kapalıdır. Anahtarı açınca `#hfAcilis` değeri `2026-09-14` olur ve iki tatil satırı görünür. Açılış `2026-10-05` yapılınca `S.ayarlar.haftalik.acilis` güncellenir. Tatil ekleme ve silme sayıyı değiştirir. Matematik seçimi `birlesik` yapılınca önizlemede "TYT + AYT" görünür. Açılış `2027-05-01` yapılınca önizlemede "Henüz ders haftası yok" yazar. Anahtar kapatılınca form gizlenir; sonda `ERRORS: YOK`.
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: `ayarCiz` yaz** — önizleme `<details>`: her hat için "Ders · Hat: 1. hafta (14–18 Eylül) Konu, Konu; 2. hafta …".
- [ ] **Step 4: Çalıştır** → `ERRORS: YOK`; `SADECE=ayar node $SP/tarayici-test.js` (yalnız "menü görünmez" uyarıları kabul).
- [ ] **Step 5: Commit** — "Haftalık modül: ayarlar kartı ve önizleme".

### Task 4: Öğrenci Gelişim Analizi tuşu ve notu

**Files:**
- Modify: `kazanim-programi/moduller/haftalik.js` (`gelisimAracCiz(el)`, `gelisimNot()`)
- Test: `$SP/haftalik-gelisim-test.js`

**Interfaces:**
- Consumes: Task 1 `#gaModulAraclar`, `gelisimNot`; Task 2 `soruIslendi`, `ayar().gelisim`.
- Produces: `#gaModulAraclar` içinde `button#hfGelisim` ("Haftalık", `aria-pressed`), yalnız `acik` iken; basınca `gelisim` tersine döner, `kaydet()`, `cizAnalizModul()`. `gelisimNot()` yalnız `acik && gelisim && AN.islenme !== 'tum'` iken `<span class="soru-notu">İşlenmiş konular sınav tarihine göre (haftalık dağıtım).</span>` döner.

- [ ] **Step 1: Test yaz** — `haftalik-gelisim-test.js`: örnek veride konuları işaretle. Modül kapalıyken `#hfGelisim` yoktur ve `sinavPuan(s,o,'islenmis')` sonuçları modülsüz değerle aynıdır. Modül açık ve Haftalık açıkken en erken sınavda sayılan soru sayısı en geç sınavdakinden azdır (ya da eşittir) ve modülsüz değerden farklıdır. Not metni görünür. `#hfGelisim`e tıklayınca sonuçlar modülsüz değere döner ve not kaybolur; sonda `ERRORS: YOK`.
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: `gelisimAracCiz` ve `gelisimNot` yaz.**
- [ ] **Step 4: Çalıştır** → `ERRORS: YOK`; `SADECE=analiz node $SP/tarayici-test.js`.
- [ ] **Step 5: Commit** — "Haftalık modül: Gelişim Analizi'nde Haftalık tuşu ve not".

### Task 5: Bütün testler ve teslim

**Files:**
- Modify: `kazanim-programi/KritikKazanımTakip.html` (build çıktısı)

- [ ] **Step 1:** Bütün regresyon testleri + Task 1–4 testleri → hepsi `ERRORS: YOK`.
- [ ] **Step 2:** `python3 build.py --gizli`; `gizli-smoke`, `gizli-moduller`, `gizli-isl`, `gizli-sifre.js $SP/KritikKazanimTakip.html` → `ERRORS: YOK`; gizli dosyada `HaftalikModul` çalışır (gizli-smoke'a ek kontrol: Ayarlar'da kart başlığı var). Sonra `python3 build.py` ile okunur sürüme dön.
- [ ] **Step 3:** Zip: `index.html` → "Kritik Kazanım Takip.html", `app.js`, `style.css`, `moduller/haftalik.js`.
- [ ] **Step 4: Commit + push** — "Haftalık modül: teslim"; `SendUserFile` ile HTML + zip; Türkçe özet (silme: `moduller/haftalik.js` + index.html'deki tek satır).
