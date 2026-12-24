/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// TENEKE GÖSTERİLERİ (elektrostatik, devreler, manyetizma) — adım yazma kuralları teneke_anlatim.js dosyasının başındadır.
// Devre panosunda delikler iki basamakla yazılır: 23 = 2. satır, 3. sütun (ikisi de 0'dan başlar). t.tak(tür, {ayar}, + ucun deliği, − ucun deliği) · t.tel(delik, delik)
(function () {
  const T = FZ.TENEKE;

  // ================= ELEKTROSTATİK =================
  /** Kumaşı çubuğun üzerinde ileri geri gezdirir */
  const surt = async (t, x, z) => { const k = t.n('kumas'); await t.tut(k, [[x + .9, z], [x - .9, z], [x + .9, z], [x - .9, z], [x + .9, z], [x - .9, z], [x + .9, z], [x - .9, z], [x + .9, z], [x + .9, 2.6]], null, .32); };
  T.ekle('E1', [
    ['Masaya bir <b>cam çubuk</b>, yanına bir <b>ipek kumaş</b> koyuyorum. İkisi de şimdilik nötr.', async t => { await t.al('cubuk', { m: 'cam' }, 0, 0); await t.al('kumas', { m: 'ipek' }, .9, 2.6); }],
    ['Kumaşı tutup çubuğun üzerinde <b>ileri geri</b> gezdiriyorum. Sürttükçe üstlerinde yük işaretleri beliriyor.', async t => { await surt(t, 0, 0); }],
    ['<b>Yük ölçeri</b> önce çubuğun yanına koyup yazıyorum.', async t => { await t.al('yukolcer', {}, 0, -1.7); await t.bekle(.5); await t.olc(); }],
    ['Sonra ölçeri <b>kumaşın</b> yanına götürüp yine yazıyorum. İki yükün büyüklüğünü ve işaretini karşılaştırın.', async t => { await t.tut('yukolcer', 2.5, 2.4); await t.bekle(.5); await t.olc(); }],
    ['Çubuğu <b>kâğıt parçalarına</b> yaklaştırıyorum: değdirmeden çekiyor.', async t => { await t.al('kagit', {}, -3, -1.5); await t.tut(t.n('cubuk'), -2.4, -.3); await t.bekle(1.2); }],
    ['Siz çubuğu ve kumaşı değiştirin: hangi çift (+), hangisi (−) yüklü çubuk veriyor? Bakırla da deneyin.']
  ]);
  T.ekle('E2', [
    ['<b>Elektroskobu</b> ortaya, (+) yüklü küreyi uzağa koyuyorum. Yapraklar kapalı.', async t => { await t.al('elektroskop', {}, 0, 0); await t.al('kure', { r: 4, q0: 100 }, -4.2, 0); }],
    ['Küreyi topuza <b>yaklaştırıyorum</b>, dokundurmuyorum. Yapraklara bakın.', async t => { await t.tut('kure', -1.3, 0, 1.4); await t.bekle(1); }],
    ['Uzaklaştırınca yapraklar yeniden kapanıyor: elektroskop yük <b>almadı</b>, yalnız etkilendi.', async t => { await t.tut('kure', -4.2, 0, 1.4); await t.bekle(.8); }],
    ['Şimdi küreyi topuza <b>dokundurup</b> çekiyorum. Bu kez yapraklar açık kaldı mı?', async t => { await t.tut('kure', [[-.5, 0], [-4.2, 0]], null, 1.3); await t.bekle(1); }],
    ['Topuza <b>topraklama telini</b> değdirirsem yük toprağa geçer ve yapraklar kapanır.', async t => { const p = await t.al('toprak', {}, 2.8, 1.6); await t.tut(p, [[.25, .1], [2.8, 1.6]], null, 1.2); await t.bekle(.8); }],
    ['<b>Etki ile yükleme</b>: küre yakındayken topraklıyorum, önce <b>teli</b>, sonra <b>küreyi</b> çekiyorum. Sırası önemli!', async t => { await t.tut('kure', -1.3, 0, 1.2); await t.tut('toprak', [[.25, .1], [2.8, 1.6]], null, 1.2); await t.tut('kure', -4.2, 0, 1.2); await t.bekle(1); }]
  ]);
  T.ekle('E3', [
    ['Yarıçapları eşit iki küre alıyorum: soldaki <b>+120 nC</b> yüklü, sağdaki nötr.', async t => { await t.al('kure', { r: 4, q0: 120 }, -2.6, -.4); await t.al('kure', { r: 4, q0: 0 }, 2.4, -.4); }],
    ['<b>Yük ölçerle</b> ikisini de okuyup yazıyorum.', async t => { await t.al('yukolcer', {}, -2.6, 1.1); await t.bekle(.5); await t.olc(); await t.tut('yukolcer', 2.4, 1.1); await t.bekle(.5); await t.olc(); }],
    ['Soldaki küreyi sağdakine <b>değinceye kadar</b> sürükleyip ayırıyorum.', async t => { await t.tut(t.n('kure', 0), [[1.62, -.4], [1.62, -.4], [-2.6, -.4]], null, 1.3); await t.bekle(.5); }],
    ['İki küreyi yeniden ölçüyorum. Yük nasıl paylaşıldı? Toplam değişti mi?', async t => { await t.olc(); await t.tut('yukolcer', -2.6, 1.1); await t.bekle(.5); await t.olc(); }],
    ['Siz <b>4 cm</b> ve <b>12 cm</b> yarıçaplı kürelerle yineleyin; sonra bir (+) ile bir (−) küreyi dokundurun.']
  ]);
  T.ekle('E4', [
    ['İki nötr küreyi birbirine <b>değecek</b> biçimde yan yana koyuyorum.', async t => { await t.al('kure', { r: 4, q0: 0 }, 0, 0); await t.al('kure', { r: 4, q0: 0 }, .84, 0); }],
    ['(+) yüklü küreyi soldan <b>yaklaştırıyorum</b>, değdirmiyorum. Yakın ve uzak küredeki işaretlere bakın.', async t => { await t.al('kure', { r: 6, q0: 150 }, -3.8, 0); await t.tut(t.n('kure', 2), -1.5, 0, 1.4); await t.bekle(1); }],
    ['Yüklü küre <b>yerindeyken</b> sağdaki küreyi ayırıyorum.', async t => { await t.tut(t.n('kure', 1), 3, 0, 1.2); await t.bekle(.5); }],
    ['Şimdi yüklü küreyi uzaklaştırıyorum. Ayrılan iki kürenin yükü ne oldu? Ölçüyorum.', async t => { await t.tut(t.n('kure', 2), -4.6, -2.6, 1.2); await t.al('yukolcer', {}, 0, 1.4); await t.bekle(.5); await t.olc(); await t.tut('yukolcer', 3, 1.4); await t.bekle(.5); await t.olc(); }],
    ['Siz sırayı değiştirin: önce yüklü küreyi uzaklaştırıp sonra ayırın. Sonra tek küreyi <b>topraklamayla</b> yükleyin.']
  ]);
  T.ekle('E5', [
    ['Yarıçapı 3 cm olan iki <b>+100 nC</b>’luk küreyi aralarında 15 cm olacak biçimde koyuyorum.', async t => { await t.al('kure', { r: 3, q0: 100 }, -1.5, 0); await t.al('kure', { r: 3, q0: 100 }, 0, 0); }],
    ['<b>Cetveli</b> aralarına, <b>kuvvet ölçeri</b> sağdaki kürenin yanına koyuyorum. İlk ölçümü yazıyorum.', async t => { await t.al('metre', {}, -.7, -1.5); await t.al('kuvvet', {}, .6, 1.5); await t.bekle(.5); await t.olc(); }],
    ['Yükleri değiştirmeden sağdaki küreyi <b>uzaklaştırıyorum</b>; ölçeri de yanında götürüyorum.', async t => { for (const x of [1.5]) { await t.tut(t.n('kure', 1), x, 0); await t.tut('kuvvet', x + .6, 1.5, .6); await t.bekle(.4); await t.olc(); } }],
    ['Uzaklık sabit, bir kürenin yükünü <b>iki katına</b> çıkarıyorum ve yazıyorum.', async t => { await t.ayar(t.n('kure', 0), 'qa', 200); await t.bekle(.5); await t.olc(); }],
    ['Siz en az beş uzaklıkta ölçün. Grafikte yataya önce d’yi, sonra 1/d²’yi seçin: hangisi doğru veriyor?']
  ]);
  T.ekle('E6', [
    ['<b>Faraday kabını</b> ortaya, yüklü küreyi soluna koyuyorum.', async t => { await t.al('faraday', {}, 0, 0); await t.al('kure', { r: 4, q0: 150 }, -3.8, 0); }],
    ['Küreyi kabın <b>dış yüzüne</b> değdirip çekiyorum: kap yüklendi. İşaretler hangi yüzde toplanıyor, bakın.', async t => { await t.tut('kure', [[-1.3, 0], [-4.2, -2]], null, 1.3); await t.bekle(.8); }],
    ['Nötr <b>deneme topunu</b> kabın dışına değdirip yükünü ölçüyorum.', async t => { await t.al('deneme', {}, 3.6, 0); await t.tut('deneme', [[1.08, 0], [1.08, 0], [3.6, 0]], null, 1.2); await t.al('yukolcer', {}, 3.6, 1.4); await t.bekle(.5); await t.olc(); }],
    ['Şimdi yüklü topu kabın <b>içine</b> sokup iç duvara değdiriyorum, sonra çıkarıp ölçüyorum. Topta yük kaldı mı?', async t => { await t.tut('deneme', [[0, 0], [.62, 0], [0, 0], [3.6, 0]], null, .9); await t.bekle(.5); await t.olc(); }],
    ['Siz bir <b>elektroskobu</b> kabın içine koyup dışarıdan yüklü cisim yaklaştırın. Dışarıdaki elektroskopla karşılaştırın.']
  ]);
  T.ekle('E7', [
    ['Masaya yalnız bir yük koyuyorum: <b>+100 nC</b>.', async t => { await t.al('noktayuk', { q0: 100 }, -2.6, 0); }],
    ['<b>Alan ölçeri</b> 15 cm sağına, <b>cetveli</b> yakınına koyuyorum. Yeşil ok alanın yönüdür.', async t => { await t.al('alanolcer', {}, -1.1, 0); await t.al('metre', {}, -1.8, -1.3); await t.bekle(.5); await t.olc(); }],
    ['Ölçeri uzaklaştırıp her durakta <b>ÖLÇ</b> diyorum. Ok kısalıyor mu?', async t => { for (const x of [.4]) { await t.tut('alanolcer', x, 0); await t.bekle(.4); await t.olc(); } }],
    ['<b>Alan iğnelerini</b> serpiyorum: iğneler her noktada alanın yönünü gösterir.', async t => { await t.bas('iğne'); await t.bekle(1); }],
    ['Siz bilinmeyen yükü koyup en az beş uzaklıkta ölçün. Grafikte yataya 1/d² seçin; eğimden yükü bulun.']
  ]);
  T.ekle('E8', [
    ['İki eşit <b>+100 nC</b>’luk yükü aralarında 40 cm olacak biçimde koyuyorum.', async t => { await t.al('noktayuk', { q0: 100 }, -2, 0); await t.al('noktayuk', { q0: 100 }, 2, 0); }],
    ['<b>Alan ölçeri</b> tam ortaya getiriyorum. İki alanın yönlerini düşünün; gösterge ne yazıyor?', async t => { await t.al('alanolcer', {}, 0, 0); await t.bekle(.6); await t.olc(); }],
    ['Ölçeri bir yüke yaklaştırıyorum: hangi yükün alanı baskın?', async t => { await t.tut('alanolcer', .9, 0); await t.bekle(.4); await t.olc(); }],
    ['Sağdaki yükü <b>−100 nC</b> ile değiştirip ortayı yeniden ölçüyorum.', async t => { await t.sil(t.n('noktayuk', 1)); await t.al('noktayuk', { q0: -100 }, 2, 0); await t.tut('alanolcer', 0, 0); await t.bekle(.4); await t.olc(); }],
    ['<b>Alan iğneleriyle</b> haritayı görüyorum. Siz büyüklükleri farklı yüklerde alanın sıfır olduğu noktayı arayın.', async t => { await t.bas('iğne'); await t.bekle(1); }]
  ]);
  T.ekle('E9', [
    ['Masaya <b>+100 nC</b>’luk yükü, 15 cm sağına <b>potansiyel ölçeri</b> koyuyorum. Cetvel de yanında.', async t => { await t.al('noktayuk', { q0: 100 }, -2.6, 0); await t.al('voltmetre', {}, -1.1, 0); await t.al('metre', {}, -1.8, -1.3); await t.bekle(.5); await t.olc(); }],
    ['Ölçeri uzaklaştırıp yazıyorum. Potansiyelin bir yönü yoktur; yalnız sayı ve işaret okunur.', async t => { for (const x of [.4]) { await t.tut('voltmetre', x, 0); await t.bekle(.4); await t.olc(); } }],
    ['Yükün çevresinde <b>aynı uzaklıkta</b> dolaştırıyorum. Gösterge değişti mi?', async t => { await t.tut('voltmetre', -.48, 2.12); await t.bekle(.5); await t.olc(); }],
    ['Siz bilinmeyen yükle en az beş uzaklıkta ölçüp yataya 1/d seçin; sonra (+) ile (−) yük arasında potansiyelin sıfır olduğu yeri arayın.']
  ]);
  T.ekle('E10', [
    ['4 cm yarıçaplı <b>+120 nC</b>’luk küre ile 8 cm yarıçaplı <b>nötr</b> küreyi koyuyorum.', async t => { await t.al('kure', { r: 4, q0: 120 }, -3, -.4); await t.al('kure', { r: 8, q0: 0 }, 2.4, -.4); }],
    ['Küçük küreyi büyüğe <b>değdirip</b> geri çekiyorum. Değdiklerinde potansiyelleri eşitlenir.', async t => { await t.tut(t.n('kure', 0), [[1.22, -.4], [1.22, -.4], [-3, -.4]], null, 1.3); await t.bekle(.5); }],
    ['İkisinin yükünü ayrı ayrı <b>ölçüyorum</b>.', async t => { await t.al('yukolcer', {}, -3, 1.2); await t.bekle(.5); await t.olc(); await t.tut('yukolcer', 2.4, 1.6); await t.bekle(.5); await t.olc(); }],
    ['Siz her küre için yükü yarıçapa bölün ve iki sonucu karşılaştırın. Başka yarıçaplarla da yineleyin.']
  ]);

  // ================= DEVRE PANOSU =================
  T.ekle('D1', [
    ['<b>Güç kaynağını</b> panoya takıyorum. (+) ucu solda.', async t => { await t.tak('kaynak', {}, 33, 34); await t.ayar('kaynak', 'V', 0); }],
    ['<b>Ampermetre</b> ile <b>100 Ω</b>’luk direnci yan yana takıyorum. Ampermetre akımın yolunun üstünde olmalı.', async t => { await t.tak('amper', {}, 13, 14); await t.tak('direnc', { d: 100 }, 14, 15); }],
    ['İki <b>kabloyla</b> halkayı kapatıyorum. Akımın dolaşacağı tek yol var: seri bağlama.', async t => { await t.tel(33, 13); await t.tel(15, 34, 1); }],
    ['<b>Voltmetreyi</b> boş yere takıp direncin iki ucuna kabloyla bağlıyorum: paralel bağlama.', async t => { await t.tak('volt', {}, 4, 5); await t.tel(4, 14); await t.tel(5, 15, 1); }],
    ['Kaynağın gerilimini <b>2 V</b>, sonra <b>4 V</b> yapıyorum; her birinde <b>ÖLÇ</b> diyorum.', async t => { for (const V of [2, 4]) { await t.ayar('kaynak', 'V', V); await t.bekle(.3); await t.olc(); } }],
    ['Gerilimi akıma bölünce ne çıkıyor? Siz en az beş ölçümle V – I grafiğini çizin, sonra <b>X direncini</b> takıp ölçün.']
  ]);
  T.ekle('D2', [
    ['Önce <b>seri</b>: ampermetre, 100 Ω ve 220 Ω dirençleri uç uca takıyorum.', async t => { await t.tak('amper', {}, 13, 14); await t.tak('direnc', { d: 100 }, 14, 15); await t.tak('direnc', { d: 220 }, 15, 16); }],
    ['Kaynağı <b>6 V</b> yapıp iki kabloyla halkayı kapatıyorum.', async t => { await t.tak('kaynak', {}, 33, 34); await t.ayar('kaynak', 'V', 6); await t.tel(33, 13); await t.tel(16, 34, 1); }],
    ['Voltmetreyi önce <b>birinci</b>, sonra <b>ikinci</b> dirence bağlıyorum. Gerilimleri karşılaştırın.', async t => { const v = await t.tak('volt', {}, 4, 5); await t.tel(4, 14); await t.tel(5, 15, 1); await t.bekle(.3); await t.olc(); await t.tasi(v, 5, 6); await t.tel(6, 16, 1); await t.bekle(.3); await t.olc(); await t.tasi(v, 4, 5); }],
    ['Şimdi <b>paralel</b>: 220 Ω’u 100 Ω’un altına alıyorum; sol uçlarını birbirine, sağ uçlarını birbirine bağlıyorum.', async t => { await t.tasi(t.n('direnc', 1), 24, 25); await t.tel(14, 24, 2); await t.tel(15, 25, 2); await t.tel(15, 16); }],
    ['Ampermetre artık <b>ana kolun</b> akımını gösteriyor. Seri durumdakiyle karşılaştırın.', async t => { await t.bekle(.4); await t.olc(); }],
    ['Siz ampermetreyi kollara da takın; kaynağı çıkarıp ohmmetreyle eşdeğer direnci ölçün. Sonra lambalarla yineleyin.']
  ]);
  T.ekle('D3', [
    ['<b>4,5 V</b>’luk pili takıp uçlarına <b>voltmetreyi</b> bağlıyorum. Pilden akım çekilmiyorken okuyorum.', async t => { await t.tak('pil', { V: 4.5 }, 33, 34); await t.tak('volt', {}, 43, 44); await t.tel(43, 33); await t.tel(44, 34, 1); await t.bekle(.3); await t.olc(); }],
    ['Pile seri olarak <b>ampermetre</b> ve 100 Ω’luk <b>reostayı</b> bağlıyorum.', async t => { await t.tak('amper', {}, 13, 14); await t.tak('reosta', { m: 100 }, 14, 15); await t.ayar('reosta', 'd', 100); await t.tel(33, 13); await t.tel(15, 34, 1); }],
    ['Reostanın direncini <b>100 Ω</b>’dan <b>20 Ω</b>’a indiriyorum. Akım artarken voltmetreye bakın.', async t => { await t.olc(); for (const d of [20]) { await t.ayar('reosta', 'd', d); await t.bekle(.3); await t.olc(); } }],
    ['Siz en az beş ölçümle V – I grafiğini çizin: düşey kesim pilin emk’sini, eğim iç direnci verir. Pili kısa devre yapmayın.']
  ]);
  T.ekle('D4', [
    ['<b>9 V</b>’luk pili, <b>470 Ω</b>’luk koruma direncini ve <b>kırmızı LED</b>’i takıyorum. LED’in oku akım yönünü gösterir.', async t => { await t.tak('pil', { V: 9 }, 33, 34); await t.tak('direnc', { d: 470 }, 13, 14); await t.tak('led', { d: 'kirmizi' }, 14, 15); }],
    ['Araya <b>ampermetreyi</b> de koyup halkayı kapatıyorum. LED yandı.', async t => { await t.tak('amper', {}, 15, 16); await t.tel(33, 13); await t.tel(16, 34, 1); await t.bekle(.8); }],
    ['<b>Voltmetreyi</b> LED’in iki ucuna bağlayıp ölçüyorum.', async t => { await t.tak('volt', {}, 4, 5); await t.tel(4, 14); await t.tel(5, 15, 1); await t.bekle(.3); await t.olc(); }],
    ['LED’i <b>ters</b> çeviriyorum. Yanıyor mu? Akım kaç?', async t => { await t.dg('led', 'Ters çevir'); await t.bekle(1); await t.olc(); await t.dg('led', 'Ters çevir'); }],
    ['Siz koruma direncini hesaplayın: pilin geriliminden LED’inkini çıkarıp akıma bölün. Başka renkleri de yakın.']
  ]);
  T.ekle('KE1', [
    ['<b>Wheatstone köprüsü</b> kuruyorum. Sol kola 47 Ω ile 100 Ω’u alt alta takıyorum.', async t => { await t.tak('direnc', { d: 47 }, 13, 23); await t.tak('direnc', { d: 100 }, 23, 33); }],
    ['Sağ kola <b>reosta</b> ile bir 100 Ω daha takıyorum. Üst uçları ve alt uçları birbirine bağlıyorum.', async t => { await t.tak('reosta', { m: 100 }, 15, 25); await t.tak('direnc', { d: 100 }, 25, 35); await t.tel(13, 15); await t.tel(33, 35, 1); }],
    ['Kaynağı <b>5 V</b> yapıp köprünün üst ve alt ucuna bağlıyorum.', async t => { await t.tak('kaynak', {}, 3, 4); await t.ayar('kaynak', 'V', 5); await t.tel(3, 13); await t.tel(4, 35, 1); }],
    ['İki kolun ortalarını <b>ampermetreyle</b> birleştiriyorum. Akım var: köprü dengede değil.', async t => { await t.tak('amper', {}, 23, 24); await t.tel(24, 25, 2); await t.ayar('reosta', 'd', 20); await t.bekle(.4); await t.olc(); }],
    ['Reostayı ampermetre <b>sıfır</b> gösterene kadar değiştiriyorum. Denge anındaki reosta değerini yazıyorum.', async t => { await t.ayar('reosta', 'd', 40); await t.bekle(.4); await t.ayar('reosta', 'd', 47); await t.bekle(.4); await t.olc(); }],
    ['Siz 47 Ω’un yerine <b>X direncini</b> takıp köprüyü yeniden dengeleyin. Sonra güneş pili ve LDR devrelerini kurun.']
  ]);
  T.ekle('D5', [
    ['<b>Anahtar</b>, <b>4,7 kΩ</b> direnç ve <b>1000 µF</b> sığacı yan yana takıyorum.', async t => { await t.tak('anahtar', {}, 13, 14); await t.tak('direnc', { d: 4700 }, 14, 15); await t.tak('sigac', { C: 1000 }, 15, 16); }],
    ['Kaynağı <b>10 V</b> yapıp halkayı kabloyla tamamlıyorum. Anahtar açık: akım yok.', async t => { await t.tak('kaynak', {}, 33, 34); await t.ayar('kaynak', 'V', 10); await t.tel(33, 13); await t.tel(16, 34, 1); }],
    ['<b>Osiloskobu</b> sığacın uçlarına bağlıyorum. Gerilimin zamanla değişimini çizecek.', async t => { await t.tak('osil', {}, 5, 6); await t.tel(5, 15); await t.tel(6, 16, 1); }],
    ['<b>Anahtarı kapatıyorum.</b> Sığaç doluyor: önce hızlı, sonra yavaş. Eğriyi izleyin.', async t => { await t.dokun('anahtar'); await t.bekle(9); }],
    ['<b>Boşaltmak</b> için kaynağı çıkarıp yerine kablo takıyorum. Sığaç direnç üzerinden boşalıyor.', async t => { await t.sil('kaynak'); await t.tel(33, 34); await t.bekle(8); }],
    ['τ = R · C kadar sürede gerilim kaynağın %63’üne ulaşır. Siz R ve C’yi değiştirip süreleri karşılaştırın; sonra <b>X sığacını</b> ölçün.']
  ]);
  T.ekle('D6', [
    ['<b>Sinyal üreteci</b>, ampermetre ve <b>100 Ω</b> direnci seri bağlıyorum.', async t => { await t.tak('ac', {}, 33, 34); await t.tak('amper', {}, 13, 14); await t.tak('direnc', { d: 100 }, 14, 15); await t.tel(33, 13); await t.tel(15, 34, 1); await t.ayar('ac', 'V', 10); }],
    ['Frekansı <b>50</b>, sonra <b>200 Hz</b> yapıp akımı yazıyorum. Dirençte frekans bir şey değiştiriyor mu?', async t => { for (const f of [50, 200]) { await t.ayar('ac', 'f', f); await t.bekle(.5); await t.olc(); } }],
    ['Direncin yerine <b>bobin</b> takıp aynısını yapıyorum.', async t => { await t.sil('direnc'); await t.tak('bobin', { L: .5 }, 14, 15); await t.bekle(.5); await t.olc(); await t.ayar('ac', 'f', 50); await t.bekle(.5); await t.olc(); }],
    ['Şimdi de <b>sığaç</b> takıyorum. Frekans artınca bobindekinin tersi oluyor mu?', async t => { await t.sil('bobin'); await t.tak('sigac', { C: 4.7 }, 14, 15); await t.bekle(.5); await t.olc(); await t.ayar('ac', 'f', 200); await t.bekle(.5); await t.olc(); }],
    ['Siz direnç, bobin ve sığacı seri bağlayıp I – f grafiğini çizin; tepe noktası rezonans frekansıdır.']
  ]);
  T.ekle('D7', [
    ['<b>Transformatörü</b> takıyorum. Soldaki iki delik birincil (600 sarım), sağdakiler ikincil (300 sarım) bobindir.', async t => { const D = FZ.SERBEST.DV, P = D.dug(13), Q = D.dug(22); await t.al('trafo', { n1: 600, n2: 300 }, (P.x + Q.x) / 2, (P.z + Q.z) / 2); }],
    ['<b>Sinyal üretecini</b> birincile bağlıyorum: 12 V, 50 Hz.', async t => { await t.tak('ac', {}, 13, 14); await t.tel(13, 15); await t.tel(14, 25, 1); await t.ayar('ac', 'V', 12); await t.ayar('ac', 'f', 50); }],
    ['Bir <b>voltmetreyi</b> girişe, bir voltmetreyi çıkışa bağlıyorum.', async t => { await t.tak('volt', {}, 3, 4); await t.tel(3, 13); await t.tel(4, 14, 1); await t.tak('volt', {}, 36, 37); await t.tel(36, 26, 1); await t.tel(37, 16); await t.bekle(.5); await t.olc(); }],
    ['İkincil sarımı <b>600</b>, sonra <b>1200</b> yapıp yazıyorum. Çıkış gerilimine bakın.', async t => { for (const n of [600, 1200]) { await t.ayar('trafo', 'n2', n); await t.bekle(.5); await t.olc(); } }],
    ['Siz V₁/V₂ ile N₁/N₂ oranlarını karşılaştırın; sonra üretecin yerine <b>doğru akım</b> kaynağı takıp ne olduğuna bakın.']
  ]);
  T.ekle('D8', [
    ['<b>Sinyal üreteci</b>, <b>diyot</b> ve <b>1 kΩ</b> direnç halkasını kuruyorum.', async t => { await t.tak('ac', {}, 33, 34); await t.tak('diyot', {}, 13, 14); await t.tak('direnc', { d: 1000 }, 14, 15); await t.tel(33, 13); await t.tel(15, 34, 1); await t.ayar('ac', 'V', 6); }],
    ['<b>Osiloskobu</b> direncin uçlarına bağlıyorum. Dalganın hangi yarısı geçiyor?', async t => { await t.tak('osil', {}, 4, 5); await t.tel(4, 14); await t.tel(5, 15, 1); await t.bekle(2); }],
    ['Dirence paralel <b>100 µF</b> sığaç takıyorum: sığaç tepede dolar, boşlukta devreyi besler. Dalgalanma azaldı mı?', async t => { await t.tak('sigac', { C: 100 }, 24, 25); await t.tel(14, 24, 2); await t.tel(15, 25, 2); await t.bekle(2.5); }],
    ['Siz dört diyotla <b>köprü</b> kurun: üreteç iki karşı köşeye, direnç öbür iki köşeye. Çıkışı tek diyotla karşılaştırın.']
  ]);
  T.ekle('D12', [
    ['<b>Ohmmetreyi</b> ve ısıtma bloğundaki <b>termistörü</b> takıyorum.', async t => { await t.tak('ohm', {}, 13, 14); await t.tak('ntc', {}, 33, 34); }],
    ['İki kabloyla bağlıyorum. Bu deneyde <b>kaynak yok</b>: ohmmetre kendi pilini kullanır.', async t => { await t.tel(13, 33); await t.tel(14, 34, 1); }],
    ['Bloğun sıcaklığını <b>20 °C</b>, sonra <b>60 °C</b> yapıp her birinde ölçüyorum. Direnç ne yönde değişiyor?', async t => { for (const T of [20, 60]) { await t.ayar('ntc', 'T', T); await t.bekle(.5); await t.olc(); } }],
    ['Siz 10 °C aralıklarla ölçün. Grafikte düşeye ln R, yataya 1000/T alın; eğimden bant aralığını hesaplayın.']
  ]);
  T.ekle('D9', [
    ['<b>Ampermetre</b>, <b>220 Ω</b> direnç ve silisyum <b>diyodu</b> yan yana takıyorum. Diyodun oku akım yönünde.', async t => { await t.tak('amper', {}, 13, 14); await t.tak('direnc', { d: 220 }, 14, 15); await t.tak('diyot', {}, 15, 16); }],
    ['Kaynağı bağlıyorum; <b>voltmetreyi</b> diyodun iki ucuna paralel takıyorum.', async t => { await t.tak('kaynak', {}, 33, 34); await t.ayar('kaynak', 'V', 0); await t.tel(33, 13); await t.tel(16, 34, 1); await t.tak('volt', {}, 5, 6); await t.tel(5, 15); await t.tel(6, 16, 1); }],
    ['Gerilimi <b>2 V</b>, sonra <b>5 V</b> yapıp yazıyorum. Akımla diyodun gerilimi aynı oranda mı artıyor?', async t => { for (const V of [2, 5]) { await t.ayar('kaynak', 'V', V); await t.bekle(.4); await t.olc(); } }],
    ['Diyodu <b>ters</b> çevirip bir kez daha ölçüyorum.', async t => { await t.dg('diyot', 'Ters çevir'); await t.bekle(.5); await t.olc(); }],
    ['Siz sık aralıklarla ölçüp I – V eğrisini çizin; sonra germanyum ve <b>zener</b> diyotla karşılaştırın.']
  ]);
  T.ekle('D10', [
    ['<b>Ampermetre</b>, <b>330 Ω</b> direnç ve <b>kırmızı LED</b>’i yan yana takıyorum.', async t => { await t.tak('amper', {}, 13, 14); await t.tak('direnc', { d: 330 }, 14, 15); await t.tak('led', { d: 'kirmizi' }, 15, 16); }],
    ['Kaynağı bağlıyorum, <b>voltmetreyi</b> LED’in uçlarına takıyorum.', async t => { await t.tak('kaynak', {}, 33, 34); await t.ayar('kaynak', 'V', 0); await t.tel(33, 13); await t.tel(16, 34, 1); await t.tak('volt', {}, 5, 6); await t.tel(5, 15); await t.tel(6, 16, 1); }],
    ['Gerilimi yavaş yavaş artırıyorum. LED <b>ancak görünecek kadar</b> parlayınca duruyorum (akım 1 mA dolayında) ve yazıyorum.', async t => { let V = 1.4; await t.ayar('kaynak', 'V', V); while (Math.abs(t.n('amper').io || 0) < 8e-4 && V < 4) { V = Math.round((V + .1) * 10) / 10; await t.ayar('kaynak', 'V', V); } await t.olc(); }],
    ['LED’i <b>maviyle</b> değiştirip yineliyorum. Bu kez daha büyük gerilim gerekiyor mu?', async t => { await t.sil('led'); await t.tak('led', { d: 'mavi' }, 15, 16); let V = 2.4; await t.ayar('kaynak', 'V', V); while (Math.abs(t.n('amper').io || 0) < 8e-4 && V < 5) { V = Math.round((V + .1) * 10) / 10; await t.ayar('kaynak', 'V', V); } await t.olc(); }],
    ['Siz en az dört renkle ölçüp V – 1/λ grafiğini çizin; eğimden Planck sabitini hesaplayın.']
  ]);
  T.ekle('D11', [
    ['<b>Transistörü</b> takıyorum. Sol üst ayak beyz (B), sağ üst kollektör (C), sağ alt emiterdir (E).', async t => { const D = FZ.SERBEST.DV, P = D.dug(20), Q = D.dug(29); await t.al('transistor', {}, (P.x + Q.x) / 2, (P.z + Q.z) / 2); }],
    ['<b>Kollektör kolu</b>: 470 Ω, LED ve ampermetre üzerinden kollektöre geliyorum.', async t => { await t.tak('direnc', { d: 470 }, 4, 5); await t.tak('led', { d: 'kirmizi' }, 5, 6); await t.tak('amper', {}, 6, 16); await t.tel(16, 25, 2); }],
    ['Kaynak <b>9 V</b>: (+) ucu kollektör koluna, (−) ucu emitere. LED yanmıyor; çünkü beyze akım vermedim.', async t => { await t.tak('kaynak', {}, 43, 44); await t.ayar('kaynak', 'V', 9); await t.tel(43, 4); await t.tel(44, 35, 1); await t.bekle(.8); await t.olc(); }],
    ['<b>Beyz kolu</b>: 100 kΩ ve ikinci ampermetreyle beyze çok küçük bir akım veriyorum. LED’e bakın!', async t => { await t.tak('direnc', { d: 100000 }, 13, 14); await t.tak('amper', {}, 14, 24); await t.tel(4, 13); await t.bekle(.8); await t.olc(); }],
    ['Siz kollektör akımını beyz akımına bölüp kazancı bulun; beyz direncini değiştirin. Sonra beyz koluna LDR koyup ışıkla çalışan devre yapın.']
  ]);

  // ================= MANYETİZMA =================
  T.ekle('A1', [
    ['Kâğıdın ortasına <b>çubuk mıknatısı</b> koyuyorum.', async t => { await t.al('mikn', { L: 5 }, 0, 0); }],
    ['Çevresine <b>pusulalar</b> diziyorum. Kırmızı uç, alanın o noktadaki yönünü gösterir.', async t => { await t.al('pusula', {}, 2.4, 0); await t.al('pusula', {}, 0, -1.7); await t.al('pusula', {}, -2.4, 0); await t.bekle(.8); }],
    ['<b>Demir tozu</b> serpiyorum: tozlar alan çizgileri boyunca dizildi. Nerede daha sık?', async t => { await t.bas('Demir tozu'); await t.bekle(1.4); }],
    ['Mıknatısı kaldırıp yerine <b>bobin</b> koyuyorum ve akım veriyorum: elektromıknatıs oldu.', async t => { await t.sil('mikn'); await t.al('bobin', { N: 200, L: 6, r: 1.6 }, 0, 0); await t.ayar('bobin', 'I', 3); await t.bekle(1); }],
    ['Akımın <b>yönünü ters</b> çeviriyorum. Pusulalara bakın.', async t => { await t.ayar('bobin', 'I', -3); await t.bekle(1); }],
    ['Siz iki mıknatısı aynı ve zıt kutuplarıyla karşı karşıya koyun; sonra akım geçen telin çevresinde pusula gezdirin.']
  ]);
  T.ekle('A2', [
    ['<b>20 A</b> akım geçen teli kâğıda dik olarak koyuyorum.', async t => { await t.al('tel', { I: 20 }, -1.5, 0); }],
    ['<b>Gausmetrenin</b> halkasını telden <b>2 cm</b> uzağa getiriyorum (1 kare 1 cm) ve yazıyorum.', async t => { await t.al('gauss', {}, -.5, 0); await t.bekle(.4); await t.olc(); }],
    ['Uzaklığı <b>4 cm</b> yapıp yine ölçüyorum.', async t => { for (const x of [.5]) { await t.tut('gauss', x, 0); await t.bekle(.4); await t.olc(); } }],
    ['Uzaklık sabit, telin akımını <b>10 A</b> yapıyorum. Alan nasıl değişti?', async t => { await t.ayar('tel', 'I', 10); await t.bekle(.5); await t.olc(); }],
    ['Siz en az beş uzaklıkta ölçüp yataya 1/d seçin; sonra iki tel koyup aralarında alanın sıfır olduğu yeri arayın.']
  ]);
  T.ekle('A3', [
    ['<b>200 sarımlı</b> bobini kâğıda koyup akımını <b>1 A</b> yapıyorum.', async t => { await t.al('bobin', { N: 200, L: 6, r: 1.6 }, 0, 0); await t.ayar('bobin', 'I', 1); }],
    ['<b>Gausmetrenin</b> halkasını bobinin tam ortasına götürüp ölçüyorum.', async t => { await t.al('gauss', {}, 0, 0); await t.bekle(.5); await t.olc(); }],
    ['Akımı <b>2 A</b> yapıyorum. Alan akımla nasıl değişiyor?', async t => { for (const I of [2]) { await t.ayar('bobin', 'I', I); await t.bekle(.5); await t.olc(); } }],
    ['Sondayı bobinin <b>ucuna</b> ve <b>dışına</b> götürüyorum. İçerideki alanla karşılaştırın.', async t => { await t.tut('gauss', 1.5, 0); await t.bekle(.5); await t.olc(); await t.tut('gauss', 0, 1.6); await t.bekle(.5); await t.olc(); }],
    ['Siz sarım sayısı farklı bobinlerle aynı akımda ölçün; sonra <b>X bobininin</b> sarım sayısını bulun.']
  ]);
  T.ekle('A4', [
    ['<b>200 sarımlı</b> bobini koyuyorum; <b>galvanometreyi</b> yanına bırakınca kabloları kendiliğinden bağlanıyor.', async t => { await t.al('bobin', { N: 200, L: 6, r: 1.6 }, 1, -.4); await t.al('galva', {}, 1, 1.9); }],
    ['<b>Mıknatısı</b> bobinin karşısına koyuyorum. Mıknatıs duruyor: ibre de duruyor.', async t => { await t.al('mikn', { L: 5 }, -3, -.4); await t.bekle(.6); }],
    ['Mıknatısı bobine <b>sokuyorum</b>, bekliyorum, <b>çıkarıyorum</b>. İbre ne zaman, hangi yana sapıyor?', async t => { await t.tut('mikn', 1, -.4, .9); await t.bekle(1.2); await t.tut('mikn', -3, -.4, .9); await t.bekle(.6); await t.olc(); }],
    ['Galvanometrede <b>en büyüğü sıfırlayıp</b> mıknatısı daha <b>hızlı</b> hareket ettiriyorum.', async t => { await t.dg('galva', 'sıfırla'); await t.tut('mikn', 1, -.4, .45); await t.tut('mikn', -3, -.4, .45); await t.bekle(.4); await t.olc(); }],
    ['Aynı hareketi yinelemek için mıknatısın <b>Bobine doğru it–çek</b> düğmesini kullanıyorum.', async t => { await t.dg('mikn', 'it'); await t.bekle(3); await t.dg('mikn', 'it'); }],
    ['Siz sarım sayısı farklı bobinlerle yineleyin; sonra ikinci bir bobinin akımını değiştirip indüksiyon oluşuyor mu diye bakın.']
  ]);
})();
