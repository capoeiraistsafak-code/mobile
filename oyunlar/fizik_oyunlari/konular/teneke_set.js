/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// TENEKE GÖSTERİLERİ (yay, sarkaç, denge, makara, optik, dalga ve gerçek deney setleri) — adım yazma kuralları teneke_anlatim.js dosyasının başındadır.
(function () {
  const T = FZ.TENEKE, RD = Math.PI / 180;
  /** Masadaki aletlerden biri bu niceliği okuyor mu? */
  const okur = k => E => E.N.some(n => n.T.oku && n.T.oku(n, E).some(q => q[0] === k && isFinite(q[2])));
  /** Bir aletin o anda okuduğu değer */
  const deger = (E, k) => { for (const n of E.N) for (const q of n.T.oku ? n.T.oku(n, E) : []) if (q[0] === k) return q[2]; return null; };

  // ================= ASKI: YAY VE SARKAÇ =================
  T.ekle('M13', [
    ['<b>20 N/m</b>’lik yayı üstteki kancaya asıyorum. <b>Cetveli</b> yanına koyuyorum.', async t => { await t.al('yay', { k: 20 }, -1.2); await t.al('cetvel', {}, -.2, 0); }],
    ['Yayın ucuna <b>100 g</b> asıyorum. <b>Salınımları durdur</b> deyip uzamayı yazıyorum.', async t => { await t.al('agir', { m: .1 }, -1.2); await t.bas('Salınımları'); await t.bekle(.5); await t.olc(); }],
    ['Ağırlığı <b>200 g</b> yapıp yineliyorum. Uzama kuvvetle nasıl değişiyor?', async t => { for (const m of [.2]) { await t.sil('agir'); await t.al('agir', { m }, -1.2); await t.bas('Salınımları'); await t.bekle(.5); await t.olc(); } }],
    ['İkinci bir yayı birincinin <b>ucuna</b> takıyorum: seri bağlama. Aynı ağırlıkla uzamaya bakın.', async t => { await t.sil('agir'); await t.al('yay', { k: 20 }, -1.2, 5); await t.al('agir', { m: .2 }, -1.2); await t.bas('Salınımları'); await t.bekle(.5); await t.olc(); }],
    ['Kuvvet asılan ağırlıktır: F = m · g. Siz <b>X yayına</b> en az dört ağırlık asıp F – x grafiğini çizin; eğim yay sabitidir.']
  ]);
  T.ekle('M24', [
    ['Yayı kancaya, <b>200 g</b>’lık kütleyi yayın ucuna asıyorum. <b>Işık kapılı kronometreyi</b> altına koyuyorum.', async t => { await t.al('yay', { k: 20 }, -1.2); await t.al('agir', { m: .2 }, -1.2); await t.al('sayac', {}, -.2, 0); await t.bas('Salınımları'); }],
    ['Kütleyi tutup biraz <b>aşağı çekiyorum</b> ve bırakıyorum. Kronometre birkaç salınımın ortalamasını alıyor.', async t => { const a = t.n('agir'); await t.tut(a, a.x, a.y - .5); await t.kadar(okur('T'), 8); await t.bekle(2); await t.olc(); }],
    ['Kütleyi <b>500 g</b> yapıp yineliyorum. Salınım yavaşladı mı?', async t => { await t.sil('agir'); await t.al('agir', { m: .5 }, -1.2); await t.bas('Salınımları'); const a = t.n('agir'); await t.tut(a, a.x, a.y - .5); await t.kadar(okur('T'), 10); await t.bekle(2.5); await t.olc(); }],
    ['Siz en az dört kütleyle ölçüp T’yi √m’ye göre çizin. Sonra genliği değiştirin: periyot değişiyor mu?']
  ]);
  T.ekle('M25', [
    ['<b>50 cm</b>’lik ipi kancaya, küreyi ipin ucuna asıyorum.', async t => { await t.al('ip', { L: 50 }, -1.2); await t.al('agir', { m: .25, kr: 1 }, -1.2); }],
    ['<b>Cetveli</b> ve <b>kronometreyi</b> aynı askının yanına koyuyorum. L, kancadan kürenin <b>ortasına</b> kadardır.', async t => { await t.al('cetvel', {}, -2.3, 0); await t.al('sayac', {}, .1, 0); }],
    ['Küreyi yana çekip bırakıyorum. Açı <b>küçük</b> olsun: en çok 15°.', async t => { const a = t.n('agir'); await t.tut(a, a.x + .8, a.y + .1); await t.kadar(okur('T'), 9); await t.bekle(2.5); await t.olc(); }],
    ['İpi <b>20 cm</b>’lik iple değiştirip yineliyorum. Periyot nasıl değişti?', async t => { await t.sil('agir'); await t.sil('ip'); await t.al('ip', { L: 20 }, -1.2); await t.al('agir', { m: .25, kr: 1 }, -1.2); const a = t.n('agir'); await t.tut(a, a.x + .4, a.y + .05); await t.kadar(okur('T'), 9); await t.bekle(1.5); await t.olc(); }],
    ['Siz en az beş ip boyunda ölçüp T² – L grafiğini çizin; eğimden g’yi bulun. Kürenin kütlesini de değiştirip deneyin.']
  ]);

  // ================= DENGE =================
  T.ekle('M16', [
    ['Hafif çubuğu koyup <b>dayanağı</b> tam ortasının altına yerleştiriyorum.', async t => { await t.al('cubuk', { m: 0 }, 0, 4); await t.al('destek', {}, 0, 2); }],
    ['Sola, ortadan 20 cm uzağa <b>2 kg</b> asıyorum. Çubuk eğildi.', async t => { await t.al('agir', { m: 2 }, -1, 3.4); await t.bekle(.8); }],
    ['Sağa <b>1 kg</b> asıp çubuk yatay duruncaya kadar kaydırıyorum. <b>Tork ölçer</b> iki yöndeki torku gösteriyor.', async t => { await t.al('tork', {}, 3.8, 0); const n = await t.al('agir', { m: 1 }, 1, 3.4); await t.bekle(.6); await t.tut(n, 1.5, 3.4); await t.bekle(.6); await t.tut(n, 2, 3.4); await t.bekle(1); await t.olc(); }],
    ['Her yük için kütle ile uzaklığı çarpın; iki yanı karşılaştırın. Başka bir denge durumu daha kuruyorum.', async t => { await t.tut(t.n('agir', 0), -2, 3.4); await t.tut(t.n('agir', 1), 4, 3.4); await t.bekle(1); await t.olc(); }],
    ['Siz <b>X cismini</b> 20 cm’ye asıp 1 kg’ı kaydırarak dengeleyin ve kütlesini bulun. Sonra <b>açılı kuvvet</b> uygulayın.']
  ]);
  T.ekle('M17', [
    ['<b>1 kg</b>’lık homojen çubuğu koyup iki ucuna <b>dinamometreli ip</b> bağlıyorum.', async t => { await t.al('cubuk', { m: 1 }, 0, 4); await t.al('askiip', {}, -5, 4); await t.al('askiip', {}, 5, 4); }],
    ['Ortaya <b>2 kg</b> asıyorum. İki gerilme eşit mi? Yazıyorum.', async t => { await t.al('agir', { m: 2 }, 0, 3.4); await t.bekle(.8); await t.olc(); }],
    ['Ağırlığı <b>sağa</b> kaydırıyorum. Hangi ipin gerilmesi artıyor?', async t => { for (const x of [3]) { await t.tut('agir', x, 3.4); await t.bekle(.6); await t.olc(); } }],
    ['Her ölçümde iki gerilmeyi toplayın. Siz bir ipi içeri alıp dış uca büyük ağırlık asın: öbür ipin gerilmesi ne zaman sıfır olur?']
  ]);
  T.ekle('M18', [
    ['Hafif çubuğu koyup sola <b>1 kg</b>, sağa <b>3 kg</b> asıyorum.', async t => { await t.al('cubuk', { m: 0 }, 0, 4); await t.al('agir', { m: 1 }, -4, 3.4); await t.al('agir', { m: 3 }, 4, 3.4); }],
    ['Dayanağı <b>ortaya</b> koyuyorum: çubuk ağır yana devrildi.', async t => { await t.al('destek', {}, 0, 2); await t.bekle(1.2); }],
    ['Dayanağı ağır yana doğru <b>kaydırıyorum</b>. Çubuk yatay kaldığında dayanak ağırlık merkezinin tam altındadır.', async t => { await t.tut('destek', 1, 2); await t.bekle(1); await t.tut('destek', 2, 2); await t.al('tork', {}, -3.8, 0); await t.bekle(1); await t.olc(); }],
    ['Siz yerini formülle hesaplayıp karşılaştırın. <b>X çubuğunda</b> ağırlık yoktur; tek dayanakla dengelendiği nokta kendi ağırlık merkezidir.']
  ]);
  T.ekle('M21', [
    ['<b>Dayanak ortada</b>: hafif çubuğu dayanağa oturtup sola 2 kg yük asıyorum.', async t => { await t.al('cubuk', { m: 0 }, 0, 4); await t.al('destek', {}, 0, 2); await t.al('agir', { m: 2 }, -2, 3.4); await t.al('tork', {}, -3.9, 0); }],
    ['Sağ uca aşağı çeken <b>dinamometreyi</b> takıyorum. Tork ölçer dengeyi gösterene kadar kuvveti ayarlıyorum.', async t => { await t.al('cekme', { y: -1 }, 4, 4); await t.ayar('cekme', 'F', 5); await t.bekle(.6); await t.ayar('cekme', 'F', 10); await t.bekle(1); await t.olc(); }],
    ['<b>Yük ortada</b>: dayanağı sol uca alıyorum, kuvveti sağ uçtan <b>yukarı</b> uyguluyorum. El arabası böyle çalışır.', async t => { await t.tut('destek', -5, 2); await t.tut('agir', 0, 3.4); await t.tut('cekme', 5, 4); await t.ayar('cekme', 'y', 1); await t.bekle(1); await t.olc(); }],
    ['Kuvvet kolu ile yük kolunu karşılaştırın. Siz <b>kuvvetin ortada</b> olduğu düzeni (cımbız) kurup yazın.']
  ]);

  // ================= MAKARA =================
  T.ekle('M20', [
    ['Makarayı üstteki çubuğa bırakıyorum: <b>sabit makara</b> oldu. Altına 1 kg yük, sağına <b>vinç</b> koyuyorum.', async t => { await t.al('mkr', { w: 1 }, 0, 6.25); await t.al('agir', { m: 1 }, -.4, 1.6); await t.al('vinc', {}, 2, 0); }],
    ['İpi yüke bağlıyorum. Öbür ucunu <b>makaradan geçirip</b> vince bağlıyorum.', async t => { const a = t.n('agir'); const i = await t.al('ip', { L: 150 }, a.x, a.b ? a.b.y : a.y); await t.uc(i, 1, 0, 6.25); await t.uc(i, 1, 2, .66); await t.bekle(.6); }],
    ['Vinçle ipi çekip yükü kaldırıyorum, sonra ipin ucuna <b>dinamometre</b> takıyorum. Kuvveti yükün ağırlığıyla karşılaştırın.', async t => { await t.ayar('vinc', 'c', 40); await t.bekle(1); await t.al('dinamo', { mx: 20 }, 1.7, 1.9); await t.bekle(1.5); await t.olc(); }],
    ['İpleri kaldırıp <b>hareketli makaralı</b> hazır düzeneği koyuyorum. Aynı yükü bu makaraya asıyorum.', async t => { for (const k of t.E.N.slice()) await t.sil(k); await t.al('set', { n: 2 }); await t.bekle(.8); { const m = t.E.bul('mkr').filter(q => !q.bar)[0]; await t.al('agir', { m: 1 }, m.b.x, m.b.y - .9); } await t.bekle(1.5); await t.olc(); }],
    ['<b>Cetveli</b> koyup vinçle ipi çekiyorum. Çekilen ip ile yükün yükselmesini karşılaştırın: kuvvetten kazanç, yoldan kayıp.', async t => { await t.al('cetvel', {}, -3.4, 0); await t.ayar('vinc', 'c', 20); await t.bekle(1.5); await t.olc(); }],
    ['Siz makaraları ve ipleri istediğiniz gibi birbirine bağlayıp kendi palanganızı kurun; kuvveti önce hesaplayın, sonra ölçün.']
  ]);

  // ================= KUVVET MASASI, BAĞIL HAREKET, BALİSTİK =================
  const kol = (t, a) => [3 * Math.cos(a * RD), -3 * Math.sin(a * RD)];
  T.ekle('M6', [
    ['Masanın kenarına <b>0°</b> ve <b>90°</b> yönlerinde iki ağırlık koyuyorum: 300 g ve 400 g.', async t => { await t.al('kol', { m: .3 }, ...kol(t, 0)); await t.al('kol', { m: .4 }, ...kol(t, 90)); }],
    ['<b>Bileşke ölçeri</b> koyup yazıyorum. <b>Vektörleri göster</b> deyince oklar görünür.', async t => { await t.al('bileske'); await t.bas('Vektörleri'); await t.bekle(.6); await t.olc(); }],
    ['Kütleler aynı kalsın, ikinci ağırlığı <b>çevirip</b> aradaki açıyı <b>150°</b> yapıyorum. Bileşke büyüdü mü, küçüldü mü?', async t => { for (const a of [150]) { await t.tut(t.n('kol', 1), ...kol(t, a)); await t.bekle(.5); await t.olc(); } }],
    ['Halkayı ortada <b>dengelemek</b> için üçüncü kuvveti bileşkenin tam tersine koyuyorum.', async t => { await t.tut(t.n('kol', 1), ...kol(t, 90)); await t.al('kol', { m: .5 }, ...kol(t, 233)); await t.bekle(1); await t.olc(); }],
    ['Siz <b>X ağırlığını</b> bilinen kuvvetlerle dengeleyip kütlesini bulun.']
  ]);
  T.ekle('KC1', [
    ['Önce zemini koyuyorum: <b>yürüyen bant</b>, sağa 1 m/s ile gidiyor. Üstüne sağa yürüyen <b>yayayı</b> bırakıyorum.', async t => { await t.al('bant', { u: 1 }, 0, -1); await t.al('yaya', { v: 1 }, -2.4, -1); }],
    ['<b>Bağıl hız ölçeri</b> koyup başlatıyorum. Gözlemci yerde duruyor. Mavi ok yayanın, turuncu ok bandın, yeşil ok yere göre hızdır.', async t => { await t.al('radar'); await t.bas('Başlat'); await t.bekle(.8); await t.olc(); }],
    ['Yayayı <b>ters yöne</b> çevirip yineliyorum. Yere göre ne yapıyor?', async t => { await t.bas('Başa al'); await t.ayar('yaya', 'a', 180); await t.bas('Başlat'); await t.bekle(1.2); await t.olc(); }],
    ['Bandı kaldırıp <b>nehir</b> koyuyorum; kayığı karşı kıyıya dik yönelterek bırakıyorum. Akıntı onu nereye götürüyor?', async t => { await t.bas('Başa al'); await t.sil('yaya'); await t.sil('bant'); await t.al('nehir', {}, 0, 0); await t.al('kayik', { v: 2 }, -2.4, 2); await t.bas('Başlat'); await t.bekle(1.2); await t.olc(); await t.bekle(1); }],
    ['Siz kayığın yönünü ayarlayıp <b>tam karşıya</b> çıkın; sonra iki arabada gözlemciyi değiştirip hızları karşılaştırın.']
  ]);
  T.ekle('KD2', [
    ['Direk, <b>yakalayıcı sarkaç</b> ve <b>yaylı atış topunu</b> kuruyorum.', async t => { await t.al('dir'); await t.al('sar', { M: .2 }); await t.al('top'); }],
    ['Topa bilyeyi, direğe <b>açı ölçeri</b> takıyorum. Açı ölçerin ibresi en yüksek noktada kalır.', async t => { await t.al('bilye', { m: 'c' }); await t.al('aci'); }],
    ['<b>Ateşle!</b> Bilye sarkaca saplanıyor, birlikte yükseliyorlar. En büyük açıyı yazıyorum.', async t => { await t.bas('Ateşle'); await t.bekle(3); await t.olc(); }],
    ['Yayın kademesini <b>uzun</b> yapıp yineliyorum.', async t => { await t.kadar(E => !E.st, 15); await t.ayar('top', 'k', 3); await t.bas('Ateşle'); await t.bekle(3); await t.olc(); }],
    ['Çarpışmada momentum korunur, kinetik enerji korunmaz; yükselirken mekanik enerji korunur. Siz bilyenin hızını bu iki adımla hesaplayın.']
  ]);

  // ================= SIVI VE DALGA SETLERİ =================
  T.ekle('KD6', [
    ['Dar kesiti <b>3 cm²</b> olan boruyu ve <b>su pompasını</b> kuruyorum. Geniş kesit 6 cm².', async t => { await t.al('boru', { A2: 3 }); await t.al('pomp'); }],
    ['<b>Düşey boruları</b> ve <b>basınç farkı ölçeri</b> takıyorum. Suyun yüksekliği o noktadaki basıncı gösterir.', async t => { await t.al('man'); await t.al('fark'); }],
    ['Debiyi <b>300</b>, sonra <b>600 cm³/s</b> yapıp yazıyorum. Dar yerde su yükseliyor mu, alçalıyor mu?', async t => { for (const Q of [300, 600]) { await t.ayar('pomp', 'Q', Q); await t.bekle(1); await t.olc(); } }],
    ['Siz en az beş debide ölçün, dar kesiti değiştirin. Hızı v = Q/A ile bulup basınç farkıyla karşılaştırın.']
  ]);
  T.ekle('DL1', [
    ['<b>Doğrusal kaynağı</b> sola koyuyorum. Açık renkli çizgiler dalga tepeleridir.', async t => { await t.al('duz', {}, -3.6, 0); await t.bekle(2); }],
    ['<b>Dalga boyu ölçerin</b> halkasını suya bırakıp yazıyorum.', async t => { await t.al('olcer', {}, -1.6, 0); await t.bekle(.4); await t.olc(); }],
    ['<b>Frekansı</b> düğmeden artırıp yeniden ölçüyorum. Tepeler sıklaştı mı?', async t => { for (let i = 0; i < 3; i++) await t.bas('Frekans +'); await t.bekle(1.5); await t.olc(); }],
    ['Sağa <b>cam levhayı</b> koyuyorum: orası sığ. Halkayı sığ bölgeye götürüp ölçüyorum. Frekans değişmedi; dalga boyu?', async t => { await t.al('sig', {}, 1.8, 0); await t.bekle(1.5); await t.tut('olcer', 1.8, 0); await t.bekle(.4); await t.olc(); }],
    ['Levhanın yerine <b>engel</b> koyuyorum: dalga çarpıp geri dönüyor.', async t => { await t.sil('sig'); await t.al('engel', { L: 3 }, 1.6, 0); await t.bekle(3); }],
    ['Siz levhayı ve engeli <b>döndürüp</b> kırılmayı ve yansımayı açılı gelişte inceleyin; kavisli engelle dalgaları odaklayın.']
  ]);
  T.ekle('DL2', [
    ['İki <b>noktasal kaynağı</b> alt alta, aralıklı koyuyorum. Aynı anda titreşiyorlar.', async t => { await t.al('nokta', {}, -3.2, -.7); await t.al('nokta', {}, -3.2, .7); await t.bekle(3); }],
    ['Suyun hiç kıpırdamadığı çizgiler <b>düğüm çizgileridir</b>. Kaynakları uzaklaştırıyorum: çizgilerin sayısı değişti mi?', async t => { await t.tut(t.n('nokta', 0), -3.2, -1.4); await t.tut(t.n('nokta', 1), -3.2, 1.4); await t.bekle(3); }],
    ['<b>Frekansı</b> değiştirip desene yeniden bakıyorum.', async t => { for (let i = 0; i < 3; i++) await t.bas('Frekans +'); await t.bekle(2.5); }],
    ['<b>Kırınım</b> için kaynakları kaldırıp doğrusal kaynak koyuyorum; önüne arasında dar boşluk olan iki engel diziyorum.', async t => { await t.sil(t.n('nokta', 1)); await t.sil(t.n('nokta', 0)); await t.al('duz', {}, -3.6, 0); await t.al('engel', { L: 2.4 }, -1.4, -1.5); await t.al('engel', { L: 2.4 }, -1.4, 1.5); await t.bas('durult'); for (let i = 0; i < 5; i++) await t.bas('Frekans −'); await t.bekle(3.5); }],
    ['Siz aralığı daraltıp genişletin: dalga ne zaman daha çok yayılıyor? Üç engelle <b>çift yarık</b> da kurun.']
  ]);

  // ================= IŞIN MASASI =================
  T.ekle('O1', [
    ['<b>Lazeri</b> sola, <b>düz aynayı</b> sağa koyuyorum. Ayna dik durunca ışın aynı yoldan geri döner.', async t => { await t.al('lazer', { c: 'k', u: 1 }, -3.2, 0); await t.al('ayna', { t: 'duz' }, 1.6, 0); await t.bekle(.6); }],
    ['Aynayı <b>30°</b> döndürüyorum. Açıölçerin ortasını ışının değdiği noktaya getiriyorum; açılar aynanın <b>dikinden</b> ölçülür.', async t => { await t.ayar('ayna', 'ac', 30); await t.al('aciolcer', {}, 1.6, 0); await t.ayar('aciolcer', 'ac', 30); await t.bekle(.5); await t.olc(); }],
    ['Aynanın açısını <b>50°</b> yapıp yine yazıyorum. Gelme ile yansıma açısını karşılaştırın.', async t => { await t.ayar('ayna', 'ac', 50); await t.ayar('aciolcer', 'ac', 50); await t.bekle(.5); await t.olc(); }],
    ['Düz aynanın yerine <b>çukur ayna</b> koyup üç paralel ışın gönderiyorum. Işınların kesiştiği yer <b>odaktır</b>.', async t => { await t.sil('aciolcer'); await t.sil('ayna'); await t.sil('lazer'); await t.al('lazer', { c: 'k', u: 3 }, -3.2, 0); await t.al('ayna', { t: 'cukur' }, 2.6, 0); await t.bekle(1); }],
    ['<b>Cetveli</b> aynaya dayayıp odağa kadar olan uzaklığı okuyorum. 1 kare 1 cm’dir.', async t => { await t.al('cetvel', {}, 2.6, .7); await t.ayar('cetvel', 'ac', 180); await t.bekle(1); }],
    ['Siz <b>tümsek aynayla</b> yineleyin; sonra iki düz aynayla ışığı üç kez yansıtın.']
  ]);
  T.ekle('O2 O7', [
    ['<b>Cam yarım silindiri</b> koyup lazeri düz yüzünün tam <b>ortasına</b> nişanlıyorum. Eğri yüzden çıkarken ışın kırılmaz; ölçüm kolaylaşır.', async t => { await t.al('lazer', { c: 'k', u: 1 }, -3.2, 0); await t.al('cisim', { m: 'cam', b: 'yarim' }, .6, 0); await t.bekle(.6); }],
    ['<b>Açıölçerin</b> ortasını düz yüzün ortasına getiriyorum.', async t => { await t.al('aciolcer', {}, .6, 0); }],
    ['Cismi döndürüp gelme açısını <b>20°</b>, sonra <b>50°</b> yapıyorum; her birinde ÖLÇ diyorum.', async t => { for (const a of [20, 50]) { await t.ayar('cisim', 'ac', a); await t.bekle(.4); await t.olc(); } }],
    ['Şimdi ışığı <b>camın içinden</b> dışarı gönderiyorum: cismi çevirip ışını eğri yüzden sokuyorum.', async t => { await t.ayar('cisim', 'ac', 150); await t.bekle(.5); await t.olc(); }],
    ['Açıyı büyütüyorum. Kırılan ışın birden <b>kayboldu</b>: tam yansıma! Kaybolduğu açı sınır açısıdır.', async t => { await t.ayar('cisim', 'ac', 130); await t.bekle(1); await t.olc(); }],
    ['Siz en az beş açıyla sin i – sin r grafiğini çizin; eğim kırılma indisidir. Sonra <b>X maddesini</b> ölçün.']
  ]);
  T.ekle('O3', [
    ['<b>Üç ışınlı kutuyu</b> sola, f = 10 cm’lik <b>ince kenarlı merceği</b> önüne dik koyuyorum.', async t => { await t.al('lazer', { c: 'k', u: 3 }, -3.2, 0); await t.al('mercek', { t: 'i10' }, -1.4, 0); await t.bekle(.8); }],
    ['<b>Cetvelin</b> sıfırını merceğin ortasına koyup ışınların kesiştiği yeri okuyorum.', async t => { await t.al('cetvel', {}, -1.4, .7); await t.bekle(1.2); }],
    ['Merceği <b>kalın kenarlıyla</b> değiştiriyorum. Işınlar bu kez kesişiyor mu?', async t => { await t.sil('mercek'); await t.al('mercek', { t: 'k10' }, -1.4, 0); await t.bekle(1.2); }],
    ['Şimdi <b>beyaz ışığı</b> prizmaya gönderiyorum. Prizmayı biraz döndürüyorum.', async t => { await t.sil('cetvel'); await t.sil('mercek'); await t.sil('lazer'); await t.al('lazer', { c: 'b' }, -3.2, 0); await t.al('cisim', { m: 'cam', b: 'ucgen' }, 0, 0); await t.ayar('cisim', 'ac', 20); await t.bekle(1); }],
    ['Çıkan renkleri <b>perdeye</b> düşürüyorum. Hangi renk en çok, hangisi en az kırıldı?', async t => { await t.al('perde', {}, 2.7, 2); await t.ayar('perde', 'ac', 39); await t.bekle(1.2); }],
    ['Siz iki merceği arka arkaya koyup odağın yerini ölçün.']
  ]);

  // ================= OPTİK RAY =================
  const ryt = async (t, n, x) => { n = typeof n === 'string' ? t.n(n) : n; await t.tut(n, x, n.y, .7); await t.bekle(.35); };
  T.ekle('KO1', [
    ['<b>Mumu</b> rayın soluna, f = 15 cm’lik merceği <b>30 cm</b> sağına koyuyorum. Cisim odağın dışında olmalı.', async t => { await t.al('mum'); await ryt(t, 'mum', -4); await t.al('mercek', { f: 15 }); await ryt(t, 'mercek', -1.5); }],
    ['<b>Perdeyi</b> takıyorum. Görüntü bulanık.', async t => { await t.al('perde'); await ryt(t, 'perde', 2.4); await t.bekle(.6); }],
    ['Perdeyi, göstergede <b>NET</b> yazana kadar kaydırıyorum. Görüntü ters! Değerler yalnız net görüntüde yazılır.', async t => { for (const x of [1.7, 1.2, 1]) await ryt(t, 'perde', x); await t.bekle(.5); await t.olc(); }],
    ['Merceği muma <b>yaklaştırıyorum</b> (20 cm). Görüntü uzaklaştı; perdeyi yeniden netleştiriyorum.', async t => { await ryt(t, 'mercek', -4 + 20 / 12); await ryt(t, 'perde', 2.2); await ryt(t, 'perde', -4 + 80 / 12); await t.bekle(.5); await t.olc(); }],
    ['Siz en az dört net görüntüden f’yi hesaplayın; sonra <b>X merceğini</b> ölçün. Kalın kenarlı mercekle perdede görüntü oluşuyor mu?']
  ]);
  T.ekle('KO4', [
    ['<b>650 nm</b>’lik lazeri, <b>300 çizgi/mm</b>’lik kırınım ağını ve perdeyi raya diziyorum.', async t => { await t.al('lazer', { l: 650 }); await t.al('yarik', { g: 300 }); await t.al('perde'); }],
    ['Perdeyi ağa yaklaştırıyorum ki yandaki noktalar da perdeye düşsün. Ortadaki nokta kırılmadan geçen ışıktır.', async t => { await ryt(t, 'perde', .5); await t.bekle(.8); await t.olc(); }],
    ['Lazeri <b>yeşille</b> (532 nm) değiştirip yineliyorum. Noktalar merkeze yaklaştı mı?', async t => { await t.sil('lazer'); await t.al('lazer', { l: 532 }); await t.bekle(.6); await t.olc(); }],
    ['<b>Akkor lambayı</b> takınca her renk ayrı açıya gider: gökkuşağı.', async t => { await t.sil('lazer'); await t.al('tayf', { t: 'ak' }); await t.bekle(1.5); }],
    ['tan θ = x₁/L ile θ’yı, λ = d · sin θ ile dalga boyunu bulun. Siz <b>X ağının</b> çizgi sayısını da ölçün.']
  ]);
  T.ekle('KO5 KO6', [
    ['<b>Hidrojen lambası</b>, <b>600 çizgi/mm</b>’lik ağ ve perdeyi diziyorum.', async t => { await t.al('tayf', { t: 'h' }); await t.al('yarik', { g: 600 }); await t.al('perde'); await ryt(t, 'perde', -.6); await t.bekle(.8); }],
    ['Perdede ayrı ayrı <b>çizgiler</b> var. Seçili çizginin yerini yazıyorum.', async t => { await t.olc(); }],
    ['Perdenin göstergesinden <b>Sonraki tayf çizgisi</b> deyip öbür çizgileri de yazıyorum.', async t => { for (let i = 0; i < 2; i++) { await t.dg('perde', 'Sonraki'); await t.bekle(.4); await t.olc(); } }],
    ['Lambayı <b>helyumla</b> değiştiriyorum. Çizgilerin yeri aynı mı? Her atomun tayfı kendine özgüdür.', async t => { await t.sil('tayf'); await t.al('tayf', { t: 'he' }); await t.bekle(1.5); }],
    ['Siz λ = d · sin θ ile dalga boylarını hesaplayın; akkor lambanın tayfıyla karşılaştırın.']
  ]);
  T.ekle('KO2', [
    ['<b>650 nm</b>’lik lazeri, d = 0,25 mm’lik <b>çift yarığı</b> ve sağ uca <b>perdeyi</b> koyuyorum.', async t => { await t.al('lazer', { l: 650 }); await t.al('yarik', { d: .25 }); await t.al('perde'); await t.bekle(.8); }],
    ['Perdede aydınlık ve karanlık <b>saçaklar</b> var. Değerleri yazıyorum.', async t => { await t.olc(); }],
    ['Perdeyi yarığa <b>yaklaştırıyorum</b>. Saçakların aralığı ne oldu?', async t => { await ryt(t, 'perde', .8); await t.olc(); }],
    ['Perde yerinde, lazeri <b>450 nm</b>’lik maviyle değiştiriyorum.', async t => { await t.sil('lazer'); await t.al('lazer', { l: 450 }); await t.bekle(.6); await t.olc(); }],
    ['Siz perdeyi en az dört yere koyup saçak aralığı – L grafiğini çizin; sonra <b>X yarığını</b> ölçün. Bütün uzunlukları milimetreye çevirin.']
  ]);
  T.ekle('KO3', [
    ['<b>650 nm</b>’lik lazerin önüne <b>0,2 mm</b>’lik tek yarık, sağ uca perde koyuyorum.', async t => { await t.al('lazer', { l: 650 }); await t.al('yarik', { a: .2, d: 0 }); await t.al('perde'); await t.bekle(.8); }],
    ['Ortadaki parlak bölgenin merkezinden ilk karanlık çizgiye kadar olan uzaklık <b>y₁</b>’dir. Yazıyorum.', async t => { await t.olc(); }],
    ['Yarığı <b>daraltıyorum</b>: 0,1 mm, sonra 0,05 mm. Desen daralıyor mu, genişliyor mu?', async t => { for (const a of [.1, .05]) { await t.sil('yarik'); await t.al('yarik', { a, d: 0 }); await t.bekle(.5); await t.olc(); } }],
    ['Siz her yarık için a · y₁ çarpımını hesaplayın; sonra <b>X yarığını</b> ölçün.']
  ]);
  T.ekle('KO7 KO8', [
    ['<b>Lazer</b>, iki <b>kutuplayıcı</b> ve <b>ışık şiddeti ölçeri</b> raya diziyorum.', async t => { await t.al('lazer', { l: 650 }); await t.al('kutup'); await t.al('kutup'); await t.al('foto'); await t.bekle(.4); }],
    ['Birincinin açısı 0°. İkincinin açısını <b>0°</b>, sonra <b>60°</b> yapıp ışık şiddetini yazıyorum.', async t => { const k = t.n('kutup', 1); for (const a of [0, 60]) { await t.ayar(k, 't', a); await t.bekle(.4); await t.olc(); } }],
    ['Açıyı <b>90°</b> yapıyorum. Işığa bakın.', async t => { await t.ayar(t.n('kutup', 1), 't', 90); await t.bekle(.8); await t.olc(); }],
    ['İkisinin <b>arasına</b> 45°’lik üçüncü kutuplayıcıyı koyuyorum. Ne oldu?', async t => { const x = (t.n('kutup', 0).x + t.n('kutup', 1).x) / 2, k = await t.al('kutup'); await ryt(t, k, x); await t.ayar(k, 't', 45); await t.bekle(.8); await t.olc(); }],
    ['Siz iki kutuplayıcıyla en az altı açı ölçüp I – cos²θ grafiğini çizin.']
  ]);

  // ================= SETLER: ELEKTRİK, MANYETİZMA, MEKANİK =================
  T.ekle('KB1', [
    ['<b>Millikan hücresini</b>, püskürteci, lambayı, gerilim kaynağını ve <b>mikroskobu</b> kuruyorum.', async t => { for (const k of ['hucre', 'puskur', 'lamba', 'guc', 'mik']) await t.al(k); }],
    ['<b>Yağ püskürtüyorum.</b> Mikroskopta damlalar düşerken görünüyor; seçili damla sarı.', async t => { await t.dg('puskur', 'püskürt'); await t.bekle(1.5); }],
    ['Gerilim <b>0</b> iken seçili damlanın düşme hızını yazıyorum.', async t => { await t.ayar('guc', 'U', 0); await t.bekle(.6); await t.olc(); }],
    ['Gerilimi artırıyorum: elektriksel kuvvet yukarı çekiyor, damla yavaşlıyor. <b>Durduğu</b> gerilimi yazacağız.', async t => { for (const U of [100, 200, 300]) { await t.ayar('guc', 'U', U); await t.bekle(.6); } await t.olc(); }],
    ['Siz gerilimi damla <b>tam duruncaya</b> dek ayarlayın; en az dört damlanın yükünü bulun. Hepsi hangi sayının tam katı?']
  ]);
  T.ekle('KB2', [
    ['İçinde seyrek gaz bulunan <b>tüpü</b> ve <b>hızlandırma kaynağını</b> kuruyorum. Elektronların yolu ışıldıyor.', async t => { await t.al('tup'); await t.al('hizk'); await t.ayar('hizk', 'U', 200); await t.bekle(.8); }],
    ['<b>Helmholtz bobinlerini</b> ve akım kaynağını takıp akımı artırıyorum: demet bükülüp <b>çember</b> oluyor.', async t => { await t.al('bobin'); await t.al('akk'); await t.ayar('akk', 'I', 1); await t.bekle(.5); await t.ayar('akk', 'I', 1.5); await t.bekle(.8); }],
    ['<b>Işıklı ölçekle</b> çemberin çapını okuyup yazıyorum.', async t => { await t.al('cet'); await t.bekle(.5); await t.olc(); }],
    ['Akım sabit, gerilimi <b>300 V</b> yapıyorum. Çember büyüdü mü?', async t => { await t.ayar('hizk', 'U', 300); await t.bekle(.8); await t.olc(); }],
    ['Siz dört gerilim ve dört akımda ölçün; r’yi metre, B’yi tesla alarak e/m’yi hesaplayın.']
  ]);
  T.ekle('KB3', [
    ['<b>Teraziyi</b>, üstüne 80 mT’lık <b>U mıknatısı</b> koyuyorum. Terazi mıknatısla sıfırlanmıştır.', async t => { await t.al('terazi'); await t.al('mikn', { B: .08 }); }],
    ['Tutucu kola <b>4 cm</b>’lik tel çerçeveyi asıp <b>akım kaynağını</b> bağlıyorum. Tel, mıknatısın kolları arasında; ona değmiyor.', async t => { await t.al('sehpa'); await t.al('cerc', { L: 4 }); await t.al('akk'); }],
    ['Akımı <b>2 A</b>, sonra <b>4 A</b> yapıyorum. Terazi niçin değişiyor? Telin mıknatısa verdiği tepki kuvvetinden.', async t => { for (const I of [2, 4]) { await t.ayar('akk', 'I', I); await t.bekle(.6); await t.olc(); } }],
    ['Akımın <b>yönünü</b> çeviriyorum (−4 A). Terazinin işaretine bakın.', async t => { await t.ayar('akk', 'I', -4); await t.bekle(.6); await t.olc(); }],
    ['Kuvvet, terazideki değişim × g’dir. Siz tel boyunu değiştirin, sonra <b>X mıknatısının</b> alanını bulun.']
  ]);
  T.ekle('KD3', [
    ['<b>Çerçeveyi</b> kurup <b>Maxwell tekerleğini</b> iplerine asıyorum. Mili 2,5 mm yarıçaplıdır.', async t => { await t.al('cer'); await t.al('tek', { t: 't' }); }],
    ['<b>Işık kapısını</b> başlangıçtan 20 cm aşağıya takıyorum.', async t => { await t.al('kapi'); await t.ayar('kapi', 's', 20); }],
    ['<b>Bırak</b> diyorum. Tekerlek serbest düşmüyor; dönerek yavaş yavaş iniyor. Süreyi yazıyorum.', async t => { await t.bas('Bırak'); await t.kadar(okur('t'), 9); await t.bekle(.3); await t.olc(); }],
    ['Kapıyı <b>40 cm</b>’ye alıp yineliyorum.', async t => { await t.bas('Tut'); await t.ayar('kapi', 's', 40); await t.bas('Bırak'); await t.bekle(.3); await t.kadar(okur('t'), 11); await t.bekle(.3); await t.olc(); }],
    ['Siz beş uzaklıkta ölçüp s – t² grafiğini çizin; ivmeden eylemsizlik momentini bulun. Halkalı tekerlekle karşılaştırın.']
  ]);
  T.ekle('KD4', [
    ['<b>Burulma terazisini</b>, lazeri ve <b>duvar cetvelini</b> kuruyorum. Işık noktası terazinin aynasından cetvele yansıyor.', async t => { await t.al('ter'); await t.al('laz'); await t.al('cet'); await t.bekle(.8); }],
    ['<b>1,5 kg</b>’lık kurşun küreleri takıyorum. Küçük küreleri çekiyorlar; nokta kaymaya başladı. Zaman hızlandırılmıştır.', async t => { await t.al('kur', { M: 1.5 }); await t.bekle(3); await t.sar(45); await t.olc(); }],
    ['Küreleri <b>karşı yana</b> çeviriyorum. Salınımın sönmesini bekleyip ikinci denge yerini yazıyorum.', async t => { await t.bas('Küreleri çevir'); await t.bekle(3); await t.sar(45); await t.olc(); }],
    ['Kayma, iki konum arasındaki farkın <b>yarısıdır</b>. Siz başka kütlelerle karşılaştırın, sonra <b>X kürelerini</b> ölçün.']
  ]);
  T.ekle('KD5', [
    ['<b>Pohl sarkacını</b> ve <b>genlik ölçeri</b> kuruyorum. Elle çevirip bırakıyorum: kendi periyoduyla salınıyor.', async t => { await t.al('sark'); await t.al('gen'); await t.dg('sark', 'Elle'); await t.bekle(6); await t.olc(); }],
    ['<b>Girdap akımlı freni</b> takıp 0,3 A veriyorum. Genlik daha çabuk azalıyor.', async t => { await t.al('fren'); await t.ayar('fren', 'I', .3); await t.dg('sark', 'Elle'); await t.bekle(6); }],
    ['<b>Uyarıcı motoru</b> takıyorum, frekansı 0,30 Hz. Salınım <b>durağan</b> oluncaya dek bekleyip ölçüyorum.', async t => { await t.al('mot'); await t.ayar('mot', 'f', .3); await t.bekle(3); await t.sar(20); await t.olc(); }],
    ['Frekansı <b>0,50 Hz</b> yapıyorum. Aynı motor, aynı kuvvet; ama genlik?', async t => { await t.ayar('mot', 'f', .5); await t.bekle(3); await t.sar(25); await t.olc(); }],
    ['Siz en az altı frekansta durağan genliği yazıp eğriyi çizin; tepe <b>rezonans</b> frekansıdır. 2× hızla bekleme kısalır.']
  ]);
  T.ekle('KC2', [
    ['Ortaya Güneş kütleli (1 M☉) bir <b>yıldız</b> koyuyorum.', async t => { await t.al('yildiz', { M: 1 }, 0, 0); }],
    ['Dünya benzeri <b>gezegeni</b> 2 birim (1 AB) sağına koyuyorum. İlk hızı 30 km/s, yönü yola dik. <b>Yörünge ölçeri</b> de alıyorum.', async t => { await t.al('gezegen', { t: 'd' }, 2, 0); await t.al('teles'); }],
    ['<b>Zamanı akıt</b> diyorum. Yeşil ok hız, kırmızı ok kütle çekim ivmesi. Bir tur bitince T ve a yazılır.', async t => { await t.bas('Zamanı akıt'); await t.kadar(okur('T'), 25); await t.olc(); }],
    ['Hızı <b>24 km/s</b> yapıp yeniden başlatıyorum: yörünge elips oldu. Hız nerede büyük, nerede küçük?', async t => { await t.bas('Başa al'); await t.ayar('gezegen', 'v', 24); await t.bas('Zamanı akıt'); await t.bekle(8); }],
    ['Siz en az üç gezegenin T ve a değerini yazın; a³/T² oranlarını karşılaştırın. Sonra <b>X yıldızının</b> kütlesini bulun.']
  ]);

  // ================= SETLER: MODERN FİZİK =================
  T.ekle('KB9 KB10', [
    ['<b>Kobalt-60</b> gama kaynağını, <b>Geiger tüpünü</b> ve <b>sayacı</b> kuruyorum. Kaynak kurşun kutudan maşayla alınır.', async t => { await t.al('kaynak', { k: 'co' }); await t.al('tup'); await t.al('sayac'); }],
    ['<b>10 s say</b> diyorum. Işıma rastgeledir; aynı ölçümü yineleyince sayı biraz değişir.', async t => { await t.bas('10 s say'); await t.bekle(.3); await t.kadar(E => !(E.sr > 0), 14); await t.bekle(.3); await t.olc(); }],
    ['Araya <b>10 mm kurşun</b> levha koyup yeniden sayıyorum.', async t => { await t.al('levha', { m: 'pb', d: 10 }); await t.bas('10 s say'); await t.bekle(.3); await t.kadar(E => !(E.sr > 0), 14); await t.bekle(.3); await t.olc(); }],
    ['Kaynağı kaldırıp <b>doğal ışımayı</b> sayıyorum. Bu sayı bütün ölçümlerden çıkarılır.', async t => { await t.sil('levha'); await t.sil('kaynak'); await t.bas('10 s say'); await t.bekle(.3); await t.kadar(E => !(E.sr > 0), 14); await t.bekle(.3); await t.olc(); }],
    ['Siz uzaklığı ve levhayı (kâğıt, alüminyum, kurşun) değiştirin; <b>X izotopunu</b> art arda sayıp yarı ömrünü bulun.']
  ]);
  T.ekle('KB4 KB5', [
    ['<b>Potasyum fotoseli</b>, <b>405 nm</b>’lik ışık kaynağını, gerilim kaynağını ve <b>nanoampermetreyi</b> kuruyorum.', async t => { await t.al('tup', { m: 'K' }); await t.al('isikk', { l: 405 }); await t.al('guc'); await t.al('amp'); }],
    ['Gerilim <b>0</b> iken bile akım var: ışık elektronları koparıyor, elektronlar kendi hızlarıyla karşıya geçiyor.', async t => { await t.ayar('guc', 'U', 0); await t.bekle(.6); await t.olc(); }],
    ['Gerilimi <b>eksiye</b> götürüyorum: elektronlar frenleniyor, akım azalıyor.', async t => { for (const U of [-.3, -.6]) { await t.ayar('guc', 'U', U); await t.bekle(.4); } await t.olc(); }],
    ['Akımın <b>tam sıfır</b> olduğu ilk değerde duruyorum: durdurma gerilimi.', async t => { let U = -.6; while (Math.abs(deger(t.E, 'I') || 0) > .004 && U > -2.9) { U = Math.round((U - .06) * 100) / 100; await t.ayar('guc', 'U', U); } await t.bekle(.4); await t.olc(); }],
    ['Işık <b>şiddetini</b> yarıya indiriyorum. Akım sıfırken durum değişti mi?', async t => { await t.ayar('isikk', 's', 50); await t.bekle(.8); }],
    ['Siz en az dört ışıkla ölçüp U – f grafiğini çizin; eğimden Planck sabitini bulun.']
  ]);
  T.ekle('KB11', [
    ['<b>X-ışını tüpünü</b>, gerilim kaynağını ve <b>ışıldayan perdeyi</b> kuruyorum. Kutu kurşun camlıdır; ışın dışarı çıkmaz.', async t => { await t.al('tup'); await t.al('guc'); await t.al('perde'); }],
    ['<b>El modelini</b> koyup gerilimi 35 kV’a çıkarıyorum. Kemikler neden daha koyu?', async t => { await t.al('cis', { c: 'el' }); await t.ayar('guc', 'U', 35); await t.bekle(1.5); }],
    ['Gerilimi <b>60 kV</b> yapıyorum. Görüntüyü karşılaştırın.', async t => { await t.ayar('guc', 'U', 60); await t.bekle(1.5); }],
    ['Perdenin yerine <b>şiddet ölçeri</b> takıyorum. Önce levhasız, sonra <b>1 mm</b> ve <b>2 mm</b> alüminyumla ölçüyorum.', async t => { await t.sil('cis'); await t.sil('perde'); await t.al('say'); await t.ayar('guc', 'U', 35); await t.bekle(.6); await t.olc(); for (const d of [1, 2]) { await t.al('levha', { m: 'al', d }); await t.bekle(.5); await t.olc(); await t.sil('levha'); } }],
    ['Siz ln I – kalınlık grafiğini çizin; alüminyum, bakır ve kurşunu karşılaştırın.']
  ]);
  T.ekle('KB7 KB8', [
    ['<b>Neon</b> dolu Franck–Hertz tüpünü, hızlandırma kaynağını ve <b>kaydediciyi</b> kuruyorum.', async t => { await t.al('tup', { t: 'ne' }); await t.al('guc'); await t.al('osi'); }],
    ['Gerilimi elle artırıyorum: akım önce büyüyor. Sonra birden <b>düşüyor</b>! Elektronlar enerjilerini neon atomlarına verdi.', async t => { for (const U of [10, 18, 24]) { await t.ayar('guc', 'U', U); await t.bekle(.5); if (U > 10) await t.olc(); } }],
    ['<b>Gerilimi kendiliğinden artır</b> diyorum. Kaydedici eğrinin tamamını çiziyor; tüpte turuncu ışık katmanları beliriyor.', async t => { await t.dg('guc', 'kendiliğinden'); await t.bekle(12); }],
    ['Ardışık iki tepenin gerilim farkı atomun <b>uyarılma enerjisini</b> verir. Siz tepeleri yazın, sonra cıva tüpüyle yineleyin.']
  ]);
  T.ekle('KC14', [
    ['<b>Morötesi lambayı</b> ve <b>tutucuyu</b> kuruyorum.', async t => { await t.al('uv'); await t.al('stand'); }],
    ['Aynı maddeden yapılmış, yalnız <b>boyutu</b> farklı üç tüp koyuyorum: R = 1,9 nm, 2,4 nm ve 3,8 nm. Renklere bakın!', async t => { for (const R of [1.9, 2.4, 3.8]) await t.al('tup', { R }); await t.bekle(1.2); }],
    ['<b>Tayfölçeri</b> takıp ilk tüpün tepe dalga boyunu yazıyorum.', async t => { await t.al('tayf'); await t.bekle(.5); await t.olc(); }],
    ['<b>Sonraki tüpe geç</b> deyip öbürlerini de ölçüyorum.', async t => { for (let i = 0; i < 2; i++) { await t.dg('tayf', 'Sonraki'); await t.bekle(.5); await t.olc(); } }],
    ['Kutu küçüldükçe enerji nasıl değişiyor? Siz en az beş tüple E – 1/R² grafiğini çizin; <b>X tüpünün</b> yarıçapını bulun.']
  ]);
  T.ekle('KC7', [
    ['Titreşimden yalıtılmış <b>gövdeyi</b>, <b>grafit</b> örneği ve <b>tungsten ucu</b> kuruyorum.', async t => { await t.al('govde'); await t.al('orn', { m: 'gr' }); await t.al('uc'); }],
    ['<b>Pikoampermetreyi</b> takıyorum. Uç yüzeye <b>değmiyor</b>, ama akım geçiyor: elektronlar engeli tünelliyor.', async t => { await t.al('den'); await t.al('ekr'); await t.bekle(.8); }],
    ['Uzaklığı <b>0,40 nm</b>, sonra <b>0,50 nm</b> yapıp yazıyorum. Akım kaç kat değişiyor?', async t => { for (const d of [.4, .5]) { await t.ayar('uc', 'd', d); await t.bekle(.4); await t.olc(); } }],
    ['<b>Yüzeyi tara</b> diyorum: uç satır satır gezip atomların haritasını çıkarıyor.', async t => { await t.dg('ekr', 'tara'); await t.bekle(6); }],
    ['Siz en az beş uzaklıkta ölçüp ln I – d grafiğini çizin; sonra <b>X iletkenini</b> ölçün.']
  ]);
  T.ekle('KB12 KB13', [
    ['<b>Elektromıknatısı</b> kurup kutupları arasına <b>p-tipi germanyum</b> örneği yerleştiriyorum.', async t => { await t.al('mik'); await t.al('num', { t: 'p' }); }],
    ['Mıknatıs ve örnek için iki <b>akım kaynağı</b>, <b>Hall voltmetresi</b> ve <b>teslametreyi</b> takıyorum.', async t => { for (const k of ['bak', 'oak', 'vol', 'tes']) await t.al(k); await t.ayar('oak', 'I', 30); }],
    ['Örnek akımı 30 mA sabit. Mıknatıs akımını <b>1 A</b>, sonra <b>3 A</b> yapıp yazıyorum.', async t => { for (const I of [1, 3]) { await t.ayar('bak', 'Im', I); await t.bekle(.5); await t.olc(); } }],
    ['Örneği <b>n-tipi</b> ile değiştiriyorum. Hall geriliminin <b>işaretine</b> bakın.', async t => { await t.sil('num'); await t.al('num', { t: 'n' }); await t.bekle(.6); await t.olc(); }],
    ['Siz B sabitken örnek akımını değiştirin; taşıyıcı yoğunluğunu hesaplayın ve <b>X örneğinin</b> tipini bulun.']
  ]);
  T.ekle('KC8', [
    ['Yalıtımlı <b>kaba YBCO diskini</b> koyup direnç ölçeri ve termometreyi takıyorum. Oda sıcaklığındayız.', async t => { await t.al('kap'); await t.al('disk', { m: 'y' }); await t.al('ohm'); await t.al('ter'); await t.bekle(.4); await t.olc(); }],
    ['<b>R–T kaydediciyi</b> ve <b>sıvı azot termosunu</b> alıyorum. Azot 77 K’dedir: gözlük ve kalın eldiven şart!', async t => { await t.al('rec'); await t.al('azot'); }],
    ['<b>Azotu döküyorum.</b> Disk soğurken bir kez, en soğuk olduğunda bir kez daha ölçüyorum. Direnç nasıl değişiyor?', async t => { await t.dg('azot', 'dök'); await t.bekle(3); await t.olc(0); await t.sar(40); await t.olc(0); }],
    ['Soğuk diskin üstüne <b>mıknatıs</b> bırakıyorum. Bakın ne oluyor!', async t => { await t.al('mikn'); await t.bekle(2.5); }],
    ['Siz direncin sıfıra indiği sıcaklığı bulun; bakır diskle ve <b>X seramiğiyle</b> yineleyin.']
  ]);
  T.ekle('KC3', [
    ['Bir <b>müon sayacını</b> dağın tepesine, birini <b>eteğine</b> koyuyorum. Aradaki yükseklik 1907 m.', async t => { await t.al('sayac', {}, .4, 3.8); await t.al('sayac', {}, -2.6, 0); }],
    ['<b>Müon ömrü ölçeri</b> de alıyorum: duran müonun ortalama ömrünü ölçer.', async t => { await t.al('omur'); await t.bekle(1.5); }],
    ['<b>1 saat say</b> diyorum (hızlandırılmış). İki sayıyı yazıyorum.', async t => { await t.bas('1 saat say'); await t.bekle(.4); await t.kadar(E => !(E.sr > 0), 14); await t.bekle(.3); await t.olc(); }],
    ['Müonlar bu yolu yaklaşık 6,4 µs’de alır. Siz ömürlerine bakıp kaçının yere varması gerektiğini hesaplayın ve ölçtüğünüzle karşılaştırın.']
  ]);
  T.ekle('KC4', [
    ['<b>632,8 nm</b>’lik lazeri, <b>ışın ayırıcıyı</b> ve iki <b>aynayı</b> yerleştiriyorum. Işık ikiye ayrılıp iki koldan geri dönüyor.', async t => { await t.al('lazer'); await t.al('ayir'); await t.al('ay1'); await t.al('ay2'); }],
    ['<b>Perdeyi</b> koyunca iki ışının girişimiyle iç içe <b>halkalar</b> görünüyor. Halka sayacını sıfırlıyorum.', async t => { await t.al('perde'); await t.bekle(1); await t.dg('perde', 'sıfırla'); }],
    ['<b>Mikrometreyi</b> 5 µm, sonra 10 µm çeviriyorum. Geçen halkaları algılayıcı sayıyor.', async t => { for (const d of [5, 10]) { await t.ayar('ay1', 'd', d); await t.bekle(.8); await t.olc(); } }],
    ['Ayna d kadar oynayınca ışığın yolu <b>2 · d</b> uzar. Siz en az dört ölçümle λ’yı hesaplayın; sonra <b>X lazerini</b> ölçün.']
  ]);
  T.ekle('KB6', [
    ['İçinde <b>grafit</b> bulunan elektron kırınım tüpünü ve <b>yüksek gerilim</b> kaynağını kuruyorum.', async t => { await t.al('tup'); await t.al('guc'); }],
    ['Gerilimi <b>2 kV</b>’a çıkarıyorum. Tek bir nokta değil, <b>halkalar</b> oluştu: elektronlar dalga gibi kırınıma uğradı.', async t => { await t.ayar('guc', 'U', 2); await t.bekle(1); }],
    ['<b>Kumpasla</b> halkaların çapını ölçüp yazıyorum.', async t => { await t.al('kum'); await t.bekle(.5); await t.olc(); }],
    ['Gerilimi <b>4 kV</b> yapıyorum. Halkalar büyüdü mü, küçüldü mü?', async t => { await t.ayar('guc', 'U', 4); await t.bekle(.8); await t.olc(); }],
    ['Siz dört gerilimde dalga boyunu halkalardan bulun ve de Broglie bağıntısıyla karşılaştırın.']
  ]);
  T.ekle('KC15', [
    ['<b>Gümüş fırınını</b>, <b>yarıkları</b> ve <b>alanı düzgün olmayan mıknatısı</b> diziyorum. Atomlar vakumda ilerler.', async t => { await t.al('firin'); await t.al('yarik'); await t.al('mik'); }],
    ['<b>Mıknatıs kaynağını</b> ve <b>cam levhayı</b> takıyorum. Akım 0 iken levhada tek iz oluşuyor.', async t => { await t.al('guc'); await t.al('cam_'); await t.ayar('guc', 'I', 0); await t.bekle(2); }],
    ['Akımı <b>3 A</b> yapıyorum. İz bir şerit gibi yayılıyor mu, yoksa ayrılıyor mu? Yazıyorum.', async t => { await t.ayar('guc', 'I', 3); await t.bekle(2.5); await t.olc(); }],
    ['Akımı <b>5 A</b>’ya çıkarıp yine ölçüyorum.', async t => { await t.ayar('guc', 'I', 5); await t.bekle(2.5); await t.olc(); }],
    ['Siz dört akımda ölçün, fırının sıcaklığını değiştirin ve atomun manyetik momentini hesaplayın.']
  ]);
  T.ekle('KC5', [
    ['<b>Su banyosunu</b>, içine <b>gaz şırıngasını</b>, <b>basınç algılayıcıyı</b> ve <b>termometreyi</b> kuruyorum.', async t => { await t.al('banyo'); await t.al('kap', { x: undefined }); await t.al('bas'); await t.al('ter'); await t.bekle(.5); }],
    ['Sıcaklık sabit. Pistonu itip hacmi <b>50 mL</b>, sonra <b>25 mL</b> yapıyorum ve basıncı yazıyorum.', async t => { for (const V of [50, 25]) { await t.ayar('kap', 'V', V); await t.bekle(1.5); await t.olc(); } }],
    ['Şimdi hacim sabit. Suyu <b>60 °C</b>’ye ısıtıyorum; termometre <b>sabitlenene kadar</b> bekliyorum.', async t => { await t.ayar('kap', 'V', 40); await t.ayar('banyo', 'T', 60); await t.bekle(2); await t.sar(12); await t.olc(); }],
    ['<b>90 °C</b>’de bir kez daha.', async t => { await t.ayar('banyo', 'T', 90); await t.bekle(1); await t.sar(12); await t.olc(); }],
    ['Siz beş sıcaklıkta ölçüp P – t doğrusunu sola uzatın: basıncın sıfır olacağı sıcaklık <b>mutlak sıfırdır</b>.']
  ]);
  T.ekle('KC6', [
    ['<b>Isıtıcının</b> üstüne <b>Stirling motorunu</b> koyuyorum. Soğukken dönmüyor.', async t => { await t.al('ocak'); await t.al('motor'); await t.al('pv'); await t.bekle(.5); }],
    ['Isıtıcıyı <b>100 °C</b> yapıyorum. Alt ile üst arasındaki sıcaklık farkı motoru döndürüyor.', async t => { await t.ayar('ocak', 'T', 100); await t.bekle(4); await t.olc(); }],
    ['Sıcaklığı <b>200 °C</b> yapıyorum. <b>P–V eğrisinin</b> içindeki alan bir devirde yapılan iştir; alan büyüdü mü?', async t => { await t.ayar('ocak', 'T', 200); await t.bekle(4); await t.olc(); }],
    ['Üstüne <b>buz kabı</b> koyup soğuk ucu soğutuyorum.', async t => { await t.al('sog'); await t.bekle(4); await t.olc(); }],
    ['Siz verimi W/Q ile bulup Carnot verimiyle karşılaştırın (kelvin kullanın); sonra <b>fren</b> takıp motoru durdurun.']
  ]);
  T.ekle('KC9', [
    ['<b>Rayı</b>, <b>He–Ne tüpünü</b> ve akım kaynağını kurup akımı 8 mA yapıyorum. Tüp parlıyor ama bu henüz lazer değil.', async t => { await t.al('ray'); await t.al('tup'); await t.al('guc'); await t.ayar('guc', 'I', 8); await t.bekle(.6); }],
    ['Tüpün iki yanına <b>aynaları</b>, dışarıya <b>ışık gücü ölçeri</b> koyuyorum.', async t => { await t.al('ayna1', { R: 99.9 }); await t.al('ayna2', { R: 99 }); await t.al('met'); await t.bekle(.4); }],
    ['Aynaların <b>vidalarını</b> 0’a getiriyorum. İkisi birbirine tam bakınca ışın doğuyor!', async t => { await t.ayar('ayna1', 'g', 0); await t.ayar('ayna2', 'g', 0); await t.bekle(1.2); await t.olc(); }],
    ['Akımı <b>azaltıyorum</b>; gücü yazıyorum. Işının söndüğü akım <b>eşik</b> akımıdır.', async t => { for (const I of [6, 5]) { await t.ayar('guc', 'I', I); await t.bekle(.5); await t.olc(); } }],
    ['Siz en az beş akımda ölçüp P – I grafiğini çizin; başka çıkış aynasıyla eşiği karşılaştırın.']
  ]);
  T.ekle('KC10', [
    ['<b>Kuru buz tepsisini</b>, <b>sis odasını</b> ve <b>alkol damlalığını</b> kuruyorum. Tabanda aşırı doymuş alkol buharı oluşacak.', async t => { await t.al('buz'); await t.al('oda'); await t.al('alk'); }],
    ['<b>Üstten kamerayı</b> takıyorum. Oda soğuyunca kaynak olmasa da izler beliriyor: gökten gelen <b>müonlar</b>.', async t => { await t.al('kam'); await t.bekle(7); }],
    ['<b>Alfa kaynağı</b> koyuyorum. İzler nasıl: uzun mu kısa mı, ince mi kalın mı?', async t => { await t.al('kay', { t: 'al' }); await t.bekle(4); }],
    ['Kaynağı <b>elektron</b> (beta) kaynağıyla değiştirip <b>bobine</b> 100 mT veriyorum. İzler büküldü.', async t => { await t.sil('kay'); await t.al('kay', { t: 'be' }); await t.al('bob'); await t.ayar('bob', 'B', 100); await t.bekle(3); await t.olc(); }],
    ['Siz <b>pozitron</b> kaynağını deneyin: hangi yana bükülüyor? Sonra <b>X parçacığının</b> yarıçapını üç alanda ölçün.']
  ]);
  T.ekle('KC11', [
    ['Gönderen <b>Ayşe</b>: lazer ve yarım dalga levhası. Alan <b>Barış</b>: levha, ışın ayırıcı ve iki algılayıcı. <b>Kayıt birimini</b> de takıyorum.', async t => { for (const k of ['lz', 'pa', 'pb', 'ded', 'def']) await t.al(k); }],
    ['<b>Tek foton</b> gönderiyorum. Ayşe ve Barış tabanlarını (+ ya da ×) rastgele seçiyor. Tabanlar aynıysa bit tutuyor.', async t => { for (let i = 0; i < 3; i++) { await t.bas('1 foton'); await t.bekle(1.3); } }],
    ['<b>100 foton</b> gönderiyorum. Tabanı tutmayanlar atılıyor; kalanlar anahtar oluyor. Yazıyorum.', async t => { await t.bas('100 foton'); await t.bekle(3); await t.olc(); }],
    ['Kaydı temizleyip araya <b>casusu</b> koyuyorum ve yine 100 foton gönderiyorum. Yanlış bitlere bakın.', async t => { await t.bas('Kaydı temizle'); await t.al('eve'); await t.bas('100 foton'); await t.bekle(3); await t.olc(); }],
    ['Casus fotonu ölçünce durumunu bozar; bu yüzden <b>yakalanır</b>. Siz casusla en az 200 foton gönderip yanlış yüzdesini yazın.']
  ]);
  T.ekle('KC12', [
    ['<b>Teleskobu</b>, <b>tayfölçeri</b> ve gökyüzüne bir <b>galaksi</b> koyuyorum.', async t => { await t.al('teleskop'); await t.al('tayf'); await t.al('galaksi', { i: 0 }); await t.bekle(.6); }],
    ['Tayfölçerde <b>Hα</b> çizgisini seçiyorum. Laboratuvardaki yeri 656,3 nm. Galaksinin çizgisi nereye kaymış?', async t => { await t.ayar('tayf', 'c', 6); await t.bekle(.8); }],
    ['<b>Uzaklık ölçeri</b> de takıp yazıyorum.', async t => { await t.al('foto'); await t.bekle(.5); await t.olc(); }],
    ['Bir galaksi daha koyup teleskobu ona <b>çeviriyorum</b>. Kayma ve uzaklık nasıl değişti?', async t => { await t.al('galaksi', { i: 2 }); await t.bas('sonraki galaksiye'); await t.bekle(1.5); await t.olc(); }],
    ['Siz dört galaksinin hızını kaymadan hesaplayıp v – uzaklık grafiğini çizin; eğim <b>Hubble sabitidir</b>.']
  ]);
  T.ekle('KC13', [
    ['Ortaya <b>5 Güneş kütleli</b> kara deliği koyuyorum. Siyah küre olay ufkudur.', async t => { await t.al('kutle', { M: 5 }, 0, 0); }],
    ['Sola <b>beş ışınlı</b> ışık kaynağı koyuyorum. Uzaktan geçen ışın az, yakından geçen çok bükülüyor; bazıları geri dönmüyor.', async t => { await t.al('lazer', { u: 5 }, -3.6, -2); await t.bekle(1.5); }],
    ['<b>Atom saatini</b> önce uzağa, sonra yakına koyup yazıyorum. Saatin işleyişi değişiyor mu?', async t => { await t.al('saat', {}, 3.4, .8); await t.bekle(.6); await t.olc(); await t.tut('saat', 1.6, .8); await t.bekle(.6); await t.olc(); }],
    ['<b>Uzay aracını</b> kütleden 3 birim uzağa koyup bırakıyorum.', async t => { await t.al('uydu', {}, 0, 2.4); await t.ayar('uydu', 'a', 0); await t.bas('Aracı bırak'); await t.bekle(6); }],
    ['Siz saati dört uzaklığa koyup ölçün, aracı yörüngeye oturtun ve <b>X kara deliğinin</b> kütlesini bulun.']
  ]);
})();
