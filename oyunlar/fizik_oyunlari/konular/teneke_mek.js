/*
 * FİKRÎ MÜLKİYET UYARISI
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Yazılı izin olmadan kopyalanması, çoğaltılması, değiştirilmesi, dağıtılması YASAKTIR.
 * (c) 2026 Safak Ulusoy. All rights reserved. Copying, modifying or distributing without written permission is PROHIBITED.
 */
// TENEKE GÖSTERİLERİ (mekanik, sıvılar, ısı) — adım yazma kuralları teneke_anlatim.js dosyasının başındadır.
(function () {
  const T = FZ.TENEKE, dur = E => E.N.every(n => Math.abs(n.v || 0) < .01);

  // ================= RAY =================
  T.ekle('M1', [
    ['Yüzeyi seçiyoruz. <b>Tahta</b> yüzeyi dolaptan rayın üstüne bırakıyorum.', async t => { await t.al('yuzey', { y: 'tahta' }); }],
    ['1 kg’lık <b>tahta takozu</b> rayın ortasına koyuyorum.', async t => { await t.al('blok', { mal: 'tahta', m: 1 }, -1, 3); }],
    ['Sağına <b>dinamometreyi</b> bırakıyorum. İpi takoza kendiliğinden bağlanır.', async t => { await t.al('dinamo', { mx: 10 }, .8, 3); }],
    ['<b>Bırak / Başlat</b> deyip kuvveti yavaş yavaş artırıyorum. Takozun kımıldadığı anı kaçırmayın: o andaki değer, en büyük duran sürtünmedir.', async t => { await t.bas('Başlat'); const d = t.n('dinamo'); for (const F of [1.5, 3, 4]) { await t.ayar(d, 'F', F); if (F < 4) await t.bekle(.8); } await t.kadar(E => E.bul('blok')[0].v > .05, 3); }],
    ['Kayarkenki sürtünme için dinamometreyi kaldırıp yerine <b>sabit hızla çeken motoru</b> bağlıyorum.', async t => { await t.bas('Başa al'); await t.sil(t.n('dinamo')); await t.al('motor', {}, .8, 3); }],
    ['Motor takozu sabit hızla çeker; ivme sıfırdır. Bu yüzden motorun gösterdiği kuvvet sürtünmeye eşittir. Okuyup <b>ÖLÇ</b> diyorum.', async t => { await t.bas('Başlat'); await t.bekle(.8); await t.olc(); }],
    ['Takozun üstüne <b>1 kg</b> ekleyip yineliyorum. Siz de en az dört ayrı kütleyle ölçün, sonra F – m grafiğini çizin.', async t => { await t.bas('Başa al'); await t.al('plaka', { m: 1 }); await t.bas('Başlat'); await t.bekle(.8); await t.olc(); }]
  ]);

  T.ekle('M2', [
    ['Önce <b>hava rayını</b> seçiyorum. Hava yastığı sürtünmeyi yok denecek kadar azaltır.', async t => { await t.al('yuzey', { y: 'hava' }); }],
    ['1 kg’lık arabayı rayın soluna koyuyorum.', async t => { await t.al('araba', { m: 1 }, -3.4, 3); }],
    ['Sağına <b>dinamometreyi</b>, rayın ucuna <b>hareket algılayıcıyı</b> bırakıyorum. Biri kuvveti, öbürü ivmeyi ölçecek.', async t => { await t.al('dinamo', { mx: 5 }, -1.6, 3); await t.al('sensor'); }],
    ['Çekme kuvvetini <b>1 N</b> yapıp <b>Bırak / Başlat</b> diyorum. Araba giderken <b>ÖLÇ</b> deyince kuvvet, kütle ve ivme deftere yazılıyor.', async t => { await t.ayar('dinamo', 'F', 1); await t.bas('Başlat'); await t.bekle(1); await t.olc(); }],
    ['<b>Başa al</b> deyip kuvveti <b>2 N</b> yapıyorum ve yineliyorum. Kütle hep aynı kalıyor; tek bir şeyi değiştiriyorum.', async t => { await t.bas('Başa al'); await t.ayar('dinamo', 'F', 2); await t.bas('Başlat'); await t.bekle(.8); await t.olc(); }],
    ['Şimdi kuvvet aynı kalsın, arabaya <b>1 kg</b> ekleyeyim. İvmeyi yine yazıyorum. Siz en az dört kuvvetle ölçüp F – a grafiğini çizin.', async t => { await t.bas('Başa al'); await t.al('plaka', { m: 1 }); await t.bas('Başlat'); await t.bekle(1); await t.olc(); }]
  ]);
  T.ekle('M3', [
    ['Hava rayının soluna 1 kg’lık arabayı koyuyorum.', async t => { await t.al('yuzey', { y: 'hava' }); await t.al('araba', { m: 1 }, -3.6, 3); }],
    ['<b>Hareket algılayıcıyı</b> takıyorum. Her 0,2 saniyede bir zamanı, konumu ve hızı kendisi yazar.', async t => { await t.al('sensor'); }],
    ['Arabaya dokunup ilk hızını <b>0,5 m/s</b> yapıyorum ve bırakıyorum. Defter kendiliğinden doluyor.', async t => { await t.ayar('araba', 'v0', .5); await t.bas('Başlat'); await t.bekle(2.4); }],
    ['Şimdi ilk hızı sıfırlayıp raya <b>5° eğim</b> veriyorum.', async t => { await t.bas('Başa al'); await t.ayar('araba', 'v0', 0); await t.ayar('ray', 'a', 5); }],
    ['Yeniden bırakıyorum. Yeni satırlardaki hızlara bakın.', async t => { await t.bas('Başlat'); await t.bekle(1.8); }],
    ['Siz her denemeden önce defteri temizleyin, sonra <b>Grafik</b> sekmesinde x – t ve v – t grafiklerini çizin.']
  ]);
  T.ekle('HR0', [
    ['0,2 kg’lık <b>kızağı</b> hava rayının soluna koyuyorum.', async t => { await t.al('araba', { m: .2 }, -3.6, 3); }],
    ['Rayın iki ayrı yerine birer <b>ışık kapısı</b> takıyorum. Kızak geçerken hızını okurlar.', async t => { await t.al('kapi', {}, -1.5, 3); await t.al('kapi', {}, 2.5, 3); }],
    ['Kızağa dokunup ilk hızını <b>0,5 m/s</b> yapıyorum ve bırakıyorum.', async t => { await t.ayar('araba', 'v0', .5); await t.bas('Başlat'); await t.kadar(E => E.bul('kapi').every(k => k.v_ != null), 7); }],
    ['İki kapının gösterdiği hızları karşılaştırıp deftere yazıyorum.', async t => { await t.olc(); }],
    ['Kızağa <b>200 g</b> ekleyip aynı ilk hızla yineliyorum.', async t => { await t.bas('Başa al'); await t.al('plaka', { m: .2 }); await t.bas('Başlat'); await t.bekle(3.8); await t.olc(); }],
    ['Son olarak raya küçük bir eğim veriyorum. Kapılardaki hızları bu kez de karşılaştırın.', async t => { await t.bas('Başa al'); await t.ayar('ray', 'a', 2); await t.bas('Başlat'); await t.bekle(3); await t.olc(); }]
  ]);
  T.ekle('M5', [
    ['Hava rayının sol ucuna <b>k = 200 N/m</b> yayını takıyorum.', async t => { await t.al('yuzey', { y: 'hava' }); await t.al('yay', { k: 200 }); }],
    ['1 kg’lık arabayı yayın önüne, ışık kapısını rayın ortasına koyuyorum.', async t => { await t.al('araba', { m: 1 }, -3.4, 3); await t.al('kapi', {}, 1, 3); }],
    ['Yaya dokunup <b>5 cm</b> sıkıştırıyorum ve bırakıyorum. Kapı, arabanın hızını okuyor.', async t => { await t.ayar('yay', 'x', 5); await t.bas('Başlat'); await t.kadar(E => E.bul('kapi')[0].v_ != null, 6); await t.olc(); }],
    ['Sıkışmayı <b>10 cm</b> yapıp yineliyorum. İki hızı karşılaştırın.', async t => { await t.bas('Başa al'); await t.ayar('yay', 'x', 10); await t.bas('Başlat'); await t.bekle(1.6); await t.olc(); }],
    ['Şimdi <b>sürtünmeli yüzeye</b> geçiyorum: raya halı serip arabanın yerine tahta takoz koyuyorum.', async t => { await t.bas('Başa al'); await t.sil('araba'); await t.al('yuzey', { y: 'hali' }); await t.al('blok', { mal: 'tahta', m: 1 }, -3.4, 3); }],
    ['Aynı yayla takozu fırlatıyorum. Nerede durduğuna bakın: yayın enerjisi nereye gitti, siz düşünün.', async t => { await t.ayar('yay', 'x', 25); await t.bas('Başlat'); await t.bekle(2.2); }]
  ]);
  T.ekle('M7', [
    ['Hava rayının soluna 1 kg’lık arabayı koyuyorum.', async t => { await t.al('yuzey', { y: 'hava' }); await t.al('araba', { m: 1 }, -3.4, 3); }],
    ['Rayın sağ ucuna <b>makarayı</b> takıyorum. İp arabaya bağlanıyor, askı aşağı sarkıyor.', async t => { await t.al('makara'); await t.al('sensor'); }],
    ['Askıya <b>100 g</b> koyuyorum ve bırakıyorum. Askının ağırlığı hem arabayı hem kendisini hızlandırıyor.', async t => { await t.al('plaka', { m: .1 }, 5.1, 1.6); await t.bas('Başlat'); await t.bekle(1); await t.olc(); }],
    ['<b>Başa al</b> deyip askıya <b>200 g</b> daha ekliyorum, ivmeyi yine yazıyorum.', async t => { await t.bas('Başa al'); await t.al('plaka', { m: .2 }, 5.1, 1.6); await t.bas('Başlat'); await t.bekle(.8); await t.olc(); }],
    ['Hareket eden toplam kütle, araba ile askıdakinin toplamıdır. Siz en az dört ayrı askı kütlesiyle ölçün, sonra her satırdan g’yi hesaplayın.']
  ]);
  T.ekle('M8', [
    ['Raya <b>tahta</b> yüzey serip 1 kg’lık tahta takozu rayın soluna koyuyorum.', async t => { await t.al('yuzey', { y: 'tahta' }); await t.al('blok', { mal: 'tahta', m: 1 }, -3, 3); await t.al('sensor'); }],
    ['Raya dokunup <b>10°</b> eğim veriyorum ve bırakıyorum. Kaydı mı, durdu mu? Bakıyoruz.', async t => { await t.ayar('ray', 'a', 10); await t.bas('Başlat'); await t.bekle(1); }],
    ['Kaymadıysa <b>Başa al</b> deyip eğimi artırıyorum. Takoz kayarken <b>ÖLÇ</b> diyorum: açı ve ivme deftere yazılıyor.', async t => { await t.bas('Başa al'); await t.ayar('ray', 'a', 25); await t.bas('Başlat'); await t.kadar(E => Math.abs(E.bul('blok')[0].v) > .3, 3); await t.olc(); }],
    ['<b>Kuvvetleri göster</b> deyince ağırlık, yüzeyin tepkisi ve sürtünme okları görünür. Yönlerini inceleyin.', async t => { await t.bas('Başa al'); await t.bas('Kuvvetleri göster'); await t.bas('Başlat'); await t.bekle(.5); }],
    ['Siz eğimi <b>birer derece</b> artırarak kayma açısını bulun; sonra ek ağırlık koyup açı değişiyor mu diye bakın.', async t => { await t.bas('Başa al'); await t.al('plaka', { m: 1 }); }]
  ]);
  T.ekle('HR1', [
    ['0,2 kg’lık kızağı rayın soluna, <b>makarayı</b> sağ uca koyuyorum. İp kendiliğinden bağlanıyor.', async t => { await t.al('araba', { m: .2 }, -3.6, 3); await t.al('makara'); }],
    ['Kızağın yoluna iki <b>ışık kapısı</b> takıyorum.', async t => { await t.al('kapi', {}, -1.5, 3); await t.al('kapi', {}, 2, 3); }],
    ['Askıya <b>50 g</b> koyup bırakıyorum. Her kapı, geçiş hızını ve geçiş zamanını okuyor.', async t => { await t.al('plaka', { m: .05 }, 5.1, 1.6); await t.bas('Başlat'); await t.kadar(E => E.bul('kapi').every(k => k.v_ != null), 5); await t.olc(); }],
    ['Askıya <b>50 g</b> daha ekleyip yineliyorum.', async t => { await t.bas('Başa al'); await t.al('plaka', { m: .05 }, 5.1, 1.6); await t.bas('Başlat'); await t.bekle(1.8); await t.olc(); }],
    ['Şimdi de kızağa <b>200 g</b> ekliyorum: çeken kuvvet aynı, kütle daha büyük.', async t => { await t.bas('Başa al'); await t.al('plaka', { m: .2 }, -3.6, 3.4); await t.bas('Başlat'); await t.bekle(2.2); await t.olc(); }],
    ['İvme, iki kapıdaki hız farkının geçiş zamanları farkına bölümüdür. Siz her satır için hesaplayın.']
  ]);
  T.ekle('M9', [
    ['Hava rayının soluna arabayı koyup <b>hareket algılayıcıyı</b> takıyorum.', async t => { await t.al('yuzey', { y: 'hava' }); await t.al('araba', { m: 1 }, -3.6, 3); await t.al('sensor'); }],
    ['Raya <b>5°</b> eğim verip arabayı ilk hızsız bırakıyorum. Algılayıcı t, x ve v değerlerini yazıyor.', async t => { await t.ayar('ray', 'a', 5); await t.bas('Başlat'); await t.bekle(1.8); }],
    ['Şimdi arabayı <b>yokuş yukarı</b> göndereceğim: onu alçak uca götürüyorum.', async t => { await t.bas('Başa al'); await t.ayar('ray', 'a', 0); await t.tut('araba', 3.4, 3); await t.ayar('ray', 'a', 5); }],
    ['İlk hızını yokuş yukarı <b>1 m/s</b> yapıp bırakıyorum. Çıkışını, durduğu anı ve dönüşünü izleyin.', async t => { await t.ayar('araba', 'v0', -1); await t.bas('Başlat'); await t.bekle(2.2); }],
    ['Siz her denemeden önce defteri temizleyin. v – t grafiğinin eğimi size ivmeyi verir.']
  ]);
  T.ekle('HR3', [
    ['Hava rayı <b>4°</b> eğimli. 0,2 kg’lık kızağı yüksek uca koyuyorum.', async t => { await t.al('araba', { m: .2 }, -3.6, 3.4); }],
    ['<b>Hareket algılayıcıyı</b> takıp otomatik kaydı açıyorum.', async t => { await t.al('sensor'); await t.ayar('sensor', 'oto', 1); }],
    ['Kızağı bırakıyorum. Zaman, konum ve hız kendiliğinden yazılıyor.', async t => { await t.bas('Başlat'); await t.bekle(2); }],
    ['Eğimi <b>6°</b> yapıp yineliyorum.', async t => { await t.bas('Başa al'); await t.ayar('ray', 'a', 6); await t.bas('Başlat'); await t.bekle(1.7); }],
    ['Siz v – t grafiğini çizip eğiminden ivmeyi bulun, sonra a = g · sin θ ile karşılaştırın.']
  ]);
  T.ekle('M14', [
    ['Hava rayının sol ucuna <b>k = 200 N/m</b> yayını, önüne 1 kg’lık arabayı koyuyorum.', async t => { await t.al('yuzey', { y: 'hava' }); await t.al('yay', { k: 200 }); await t.al('araba', { m: 1 }, -3.4, 3); }],
    ['Işık kapısını yaydan uzağa takıyorum: araba yaydan ayrıldıktan sonraki hızı ölçeceğiz.', async t => { await t.al('kapi', {}, 1.5, 3); }],
    ['Yayı <b>8 cm</b> sıkıştırıp bırakıyorum, hızı yazıyorum.', async t => { await t.ayar('yay', 'x', 8); await t.bas('Başlat'); await t.kadar(E => E.bul('kapi')[0].v_ != null, 5); await t.olc(); }],
    ['Sıkışmayı <b>14 cm</b> yapıp yineliyorum. Siz en az dört sıkışmayla ölçün.', async t => { await t.bas('Başa al'); await t.ayar('yay', 'x', 14); await t.bas('Başlat'); await t.bekle(1.2); await t.olc(); }],
    ['Raya <b>eksi eğim</b> veriyorum: araba bu kez yokuş yukarı gidecek.', async t => { await t.bas('Başa al'); await t.ayar('ray', 'a', -6); await t.bas('Başlat'); await t.bekle(1.6); }],
    ['X yayını takınca k’yi bilmeyeceksiniz. Ölçtüğünüz hız, kütle ve sıkışmayla siz bulacaksınız.']
  ]);
  const carp = (kz, p1, p2) => [
    [`${kz ? 'Raya' : 'Hava rayına'} iki <b>cırt cırtlı ${kz ? 'kızak' : 'araba'}</b> koyuyorum. Bunlar çarpışınca birbirine yapışır.`, async t => { if (!kz) await t.al('yuzey', { y: 'hava' }); await t.al('araba', Object.assign({ t: 'cirt' }, p1), -3.6, 3); await t.al('araba', Object.assign({ t: 'cirt' }, p2), .4, 3); }],
    ['Birinci <b>ışık kapısını</b> aralarına, ikincisini sağdakinin önüne takıyorum: biri önceki, öbürü sonraki hızı okur.', async t => { await t.al('kapi', {}, -1.6, 3); await t.al('kapi', {}, 2.6, 3); }],
    ['Soldakinin ilk hızını <b>1 m/s</b> yapıyorum, sağdaki duruyor. Bırakıyorum!', async t => { await t.ayar(t.n('araba', 0), 'v0', 1); await t.bas('Başlat'); await t.kadar(E => E.say.carpisma || E.say.kenet, 5); await t.bekle(1.3); await t.olc(); }],
    ['Şimdi <b>esnek çarpışma</b>: ikisinin de tamponunu yaylı yapıyorum.', async t => { await t.bas('Başa al'); await t.ayar(t.n('araba', 0), 't', 'yay'); await t.ayar(t.n('araba', 1), 't', 'yay'); }],
    ['Aynı hızla yeniden çarpıştırıp hızları yazıyorum.', async t => { await t.bas('Başlat'); await t.bekle(2.2); await t.olc(); }],
    ['Siz her çarpışma için <b>önceki ve sonraki</b> toplam m · v ile toplam kinetik enerjiyi hesaplayıp karşılaştırın. Başka kütleleri de deneyin.']
  ];
  T.ekle('M15', carp(false, { m: 1 }, { m: 1 })); T.ekle('HR2', carp(true, { m: .2 }, { m: .4 }));
  T.ekle('M19', [
    ['Ray <b>20°</b> eğimli. 1 kg’lık arabayı rayın ortasına koyuyorum.', async t => { await t.al('yuzey', { y: 'hava' }); await t.ayar('ray', 'a', 0); await t.al('araba', { m: 1 }, .6, 3); }],
    ['<b>Sabit hızla çeken motoru</b> arabanın yokuş yukarı yanına bağlıyorum, sonra eğimi 20° yapıyorum.', async t => { await t.al('motor', {}, -1.2, 3); await t.ayar('ray', 'a', 20); }],
    ['Bırakınca motor arabayı sabit hızla yukarı çekiyor. Göstergesi, gereken kuvvettir. Yazıyorum.', async t => { await t.bas('Başlat'); await t.bekle(1); await t.olc(); }],
    ['Eğimi <b>30°</b> yapıp yineliyorum. Siz en az dört eğimde ölçün.', async t => { await t.bas('Başa al'); await t.ayar('ray', 'a', 30); await t.bas('Başlat'); await t.bekle(1); await t.olc(); }],
    ['Kuvveti arabanın ağırlığına bölün, sonucu sin θ ile karşılaştırın. Ardından <b>tahta yüzeyde takozla</b> yineleyin; verimi siz hesaplayın.']
  ]);

  // ================= DÖNER PLATFORM =================
  T.ekle('M22', [
    ['<b>200 g</b>’lık kütleyi platformun üzerine, merkezden 20 cm uzağa koyuyorum. İple merkeze bağlanıyor.', async t => { await t.al('kutle', { m: .2 }, 2, 0); }],
    ['<b>Kuvvet algılayıcı</b> ipteki kuvveti, <b>açısal hız ölçer</b> ω’yı gösterecek.', async t => { await t.al('kuvvet', {}, -3.9, 2.9); await t.al('devir', {}, 3.9, 2.9); }],
    ['<b>Hızlandır</b> düğmesine dört kez basıyorum: ω = 2 rad/s. Hız oturunca yazıyorum.', async t => { for (let i = 0; i < 4; i++) await t.bas('Hızlandır'); await t.bekle(2); await t.olc(); }],
    ['Yalnız ω’yı artırıp yineliyorum: ω = 4 rad/s.', async t => { for (let i = 0; i < 4; i++) await t.bas('Hızlandır'); await t.bekle(2); await t.olc(); }],
    ['Şimdi yalnız <b>yarıçapı</b> değiştiriyorum: kütleyi tutup merkeze yaklaştırıyorum.', async t => { const f = t.n('kutle').fi + t.E.fi; await t.tut('kutle', Math.cos(f), -Math.sin(f)); await t.bekle(.8); await t.olc(); }],
    ['Son olarak <b>ipsiz küp</b> koyuyorum. Onu yalnız sürtünme tutar. Hızlandırdıkça ne olacağını izleyin!', async t => { await t.al('para', {}, 0, -2.4); for (let i = 0; i < 4; i++) await t.bas('Hızlandır'); await t.kadar(E => E.say.kaydi, 6); await t.bekle(1); }]
  ]);
  T.ekle('M23', [
    ['İki <b>500 g</b>’lık kütleyi platforma karşılıklı, merkezden 28 cm uzağa koyuyorum.', async t => { await t.al('kutle', { m: .5 }, 2.8, 0); await t.al('kutle', { m: .5 }, -2.8, 0); await t.al('devir', {}, 3.9, 2.9); }],
    ['Motorla ω = <b>2 rad/s</b> yapıyorum.', async t => { for (let i = 0; i < 4; i++) await t.bas('Hızlandır'); await t.bekle(2.4); }],
    ['<b>Motoru ayır</b> diyorum. Artık platformu dışarıdan döndüren bir etki yok. İlk açısal hızı yazıyorum.', async t => { await t.bas('Motoru ayır'); await t.bekle(.6); await t.olc(); }],
    ['Kütleleri tutup <b>merkeze doğru</b> çekiyorum. Göstergeye bakın!', async t => { for (const i of [0, 1]) { const n = t.n('kutle', i), f = n.fi + t.E.fi; await t.tut(n, 1.2 * Math.cos(f), -1.2 * Math.sin(f), .6); } await t.bekle(1); await t.olc(); }],
    ['Her durum için eylemsizlik momentini hesaplayıp I · ω çarpımlarını karşılaştırın. Sonra kütleleri dışa kaydırıp yineleyin.']
  ]);

  // ================= HIZ TRENİ =================
  T.ekle('HT1', [
    ['Dolaptan iki <b>vagonu</b> istasyon rayına götürüyorum. Yeşil halkaya bırakılınca birbirine kenetleniyorlar.', async t => { await t.al('vagon', { yuk: 'yetiskin' }); await t.al('vagon', { yuk: 'yetiskin' }); }],
    ['<b>Ölçüm kapısını</b> büyük döngünün tepesine kuruyorum: tren oradan geçerken hızını okuyacak.', async t => { await t.al('kapi'); await t.ayar('kapi', 'k', 'd1'); }],
    ['<b>Hız ölçeri</b> trene bağlıyorum.', async t => { await t.al('hizolc'); }],
    ['<b>Treni gönder</b> diyorum. Zincir treni tepeye çıkarıyor, sonrası yer çekiminin işi!', async t => { await t.bas('Treni gönder'); await t.kadar(E => E.kap && E.kap.v != null, 60); await t.bekle(1.5); await t.olc(); }],
    ['Siz kumandadan tepenin yüksekliğini değiştirip en az dört ölçüm alın. Sonra dolaptan <b>1. şahıs kamerasını</b> bir vagona takın; turu yolcunun gözünden izleyin.']
  ]);

  // ================= SIVILAR =================
  T.ekle('S1', [
    ['<b>Dereceli silindiri</b> ve <b>cetveli</b> masaya koyuyorum.', async t => { await t.al('kap', { t: 'ince' }, -2.4, 0); await t.al('cetvel', {}, -1.2, 0); }],
    ['Silindire <b>100 mL su</b> döküyorum. Cetvel yüksekliği, silindirin çizgileri hacmi gösterir. Yazıyorum.', async t => { await t.al('sise', { s: 'su', V: 100 }, -2.4); await t.bekle(1); await t.olc(); }],
    ['<b>100 mL</b> daha ekleyip yine okuyorum. Göz, suyun yüzeyiyle aynı hizada olmalı.', async t => { await t.al('sise', { s: 'su', V: 100 }, -2.4); await t.bekle(1); await t.olc(); }],
    ['Şimdi suyun kütlesi. Teraziye <b>boş beheri</b> koyuyorum.', async t => { await t.al('terazi', {}, 2, 0); await t.al('kap', { t: 'beher' }, 2); await t.bekle(.5); }],
    ['Teraziye dokunup <b>Dara al</b> diyorum: gösterge sıfırlanıyor, kabın kütlesi hesaba girmiyor.', async t => { await t.dg('terazi', 'Dara'); }],
    ['Behere <b>200 mL su</b> döküyorum. Terazi artık yalnız suyu tartıyor.', async t => { await t.al('sise', { s: 'su', V: 200 }, 2); await t.bekle(1); await t.olc(); }],
    ['Siz aynı ölçümü üç kez yazın: değerler neden tam aynı çıkmıyor, düşünün.']
  ]);
  T.ekle('S2', [
    ['Teraziyi koyup üstüne <b>alüminyum küpü</b> bırakıyorum. Kütlesini okuyorum.', async t => { await t.al('terazi', {}, 2, 0); await t.al('cisim', { mal: 'aluminyum', b: 'kup', a: 4 }, 2); await t.bekle(.6); await t.olc(); }],
    ['Aynı maddeden <b>daha küçük</b> bir küp koyuyorum. Düzgün cismin hacmi, kenar uzunluğundan hesaplanır.', async t => { await t.sil('cisim'); await t.al('cisim', { mal: 'aluminyum', b: 'kup', a: 3 }, 2); await t.bekle(.6); await t.olc(); }],
    ['Küre gibi cisimlerde hacmi <b>suyla</b> ölçeriz. Dereceli silindire 200 mL su döküyorum.', async t => { await t.al('kap', { t: 'beher' }, -2, 0); await t.al('sise', { s: 'su', V: 200 }, -2); await t.bekle(1); }],
    ['Cam küreyi suya bırakıyorum. Su yüzeyinin ne kadar yükseldiğine bakın: bu artış, kürenin hacmidir.', async t => { await t.al('cisim', { mal: 'cam', b: 'kure' }, -2); await t.bekle(2); }],
    ['Kütleyi hacme bölünce özkütle bulunur. Siz en az üç ayrı maddeyi ölçüp m – V grafiğini çizin; X maddesinin ne olduğunu siz bulun.']
  ]);
  T.ekle('S3', [
    ['<b>Dinamometreyi</b> masanın üstüne asıyorum.', async t => { await t.al('dinamo', { mx: 5 }, 0, 6.2); }],
    ['Alüminyum küpü kancasına takıyorum: bu, <b>havadaki ağırlığı</b>. Yazıyorum.', async t => { await t.al('cisim', { mal: 'aluminyum', b: 'kup', a: 4 }, 0); await t.bekle(1); await t.olc(); }],
    ['Altına beheri koyup <b>700 mL su</b> döküyorum.', async t => { await t.al('kap', { t: 'beher' }, 0, 0); await t.al('sise', { s: 'su', V: 500 }, 0); await t.al('sise', { s: 'su', V: 200 }, 0); await t.bekle(1); }],
    ['Dinamometreyi tutup yavaşça <b>aşağı</b> indiriyorum. Küpün bir bölümü suda; göstergeyi okuyup yazıyorum.', async t => { await t.tut('dinamo', 0, 4.4, 1.6); await t.bekle(.8); await t.olc(); }],
    ['Biraz daha indirip küpü <b>tamamen batırıyorum</b>. Tabana değdirmiyorum; değerse gösterge yanıltır.', async t => { await t.tut('dinamo', 0, 3.4, 1.4); await t.bekle(.8); await t.olc(); }],
    ['Kaldırma kuvveti = havadaki değer − sıvıdaki değer. Siz daha derine indirip, sonra da başka bir sıvıda deneyip karşılaştırın.']
  ]);
  T.ekle('S4', [
    ['Behere <b>500 mL su</b> döküyorum.', async t => { await t.al('kap', { t: 'buyuk' }, -1, 0); await t.al('sise', { s: 'su', V: 500 }, -1); await t.bekle(1); }],
    ['<b>Tahta küpü</b> suya bırakıyorum. Yanındaki yazı, yüzde kaçının battığını gösterir.', async t => { await t.al('cisim', { mal: 'tahta', b: 'kup', a: 4 }, -1); await t.bekle(2); await t.olc(); }],
    ['Üstüne <b>10 g</b>’lık ağırlık koyuyorum. Batan hacmi yine yazıyorum.', async t => { await t.al('plaka', { m: 10 }); await t.bekle(1.5); await t.olc(); }],
    ['<b>Kuvvetleri göster</b> deyince ağırlık ile kaldırma kuvvetinin okları görünür. Boylarını karşılaştırın.', async t => { await t.bas('Kuvvetleri göster'); await t.bekle(1.2); }],
    ['Şimdi <b>içi boş demir küpü</b> yanına, başka bir su kabına bırakıyorum. Batacak mı, yüzecek mi?', async t => { await t.al('kap', { t: 'beher' }, 2.4, 0); await t.al('sise', { s: 'su', V: 200 }, 2.4); await t.bekle(.6); await t.al('cisim', { mal: 'demir', bos: .9 }, 2.4); await t.bekle(2); }],
    ['Siz aynı küpü başka sıvılarda da yüzdürün; batan oranla sıvının özkütlesi arasındaki ilişkiyi bulun.']
  ]);
  T.ekle('S5', [
    ['Beheri koyup içine <b>700 mL su</b> döküyorum.', async t => { await t.al('kap', { t: 'beher' }, 0, 0); await t.al('sise', { s: 'su', V: 500 }, 0); await t.al('sise', { s: 'su', V: 200 }, 0); await t.bekle(1); }],
    ['<b>Basınç ölçerin sondasını</b> suyun içine sokuyorum. Gösterge hem derinliği hem basıncı yazar.', async t => { const n = await t.al('basinc', {}, 0, 1.8); await t.bekle(.5); await t.olc(); }],
    ['Sondayı <b>daha derine</b> indirip yine ölçüyorum. Derinlik, sıvının yüzeyinden ölçülür.', async t => { await t.tut('basinc', 0, .6); await t.bekle(.4); await t.olc(); }],
    ['Aynı derinlikte sondayı <b>yana</b> kaydırıyorum. Gösterge değişti mi, bakın.', async t => { await t.tut('basinc', .6, .6); await t.bekle(.6); await t.olc(); }],
    ['Siz en az dört derinlikte ölçüp P – derinlik grafiğini çizin; sonra dar bir kapta aynı derinliği deneyin.']
  ]);
  T.ekle('S6', [
    ['<b>Basınç algılayıcılı süngeri</b> koyup üstüne demir bloğu bırakıyorum. Kuvveti, yüzeyi ve basıncı yazıyorum.', async t => { await t.al('sunger', {}, 0, 0); await t.al('cisim', { mal: 'demir', c: 1, k1: 3 }, 0); await t.bekle(1); await t.olc(); }],
    ['Bloğun üstüne <b>1 kg</b> koyuyorum: yüzey aynı, kuvvet daha büyük.', async t => { await t.al('plaka', { m: 1000 }); await t.bekle(1); await t.olc(); }],
    ['Ağırlığı alıp bloğu <b>başka yüzüne</b> çeviriyorum: kuvvet yine eskisi gibi, yüzey farklı. Süngerin çöküşüne bakın.', async t => { await t.dg('cisim', 'Ağırlıkları al'); await t.dg('cisim', 'Başka yüzüne'); await t.dg('cisim', 'Başka yüzüne'); await t.bekle(1); await t.olc(); }],
    ['Basınç, kuvvetin yüzeye bölümüdür. Siz her satırda hesaplayıp göstergeyle karşılaştırın, sonra P – F grafiğini çizin.']
  ]);

  // ================= TEMEL ÖLÇÜMLER =================
  T.ekle('KD1', [
    ['Ölçeceğim parçayı, <b>çelik bilyeyi</b> alıyorum. Hassas terazi kütlesini gösteriyor.', async t => { await t.al('teraz'); await t.al('parca', { t: 'bilye' }); await t.bekle(.5); }],
    ['<b>Kumpası</b> takıyorum. Sürgünün 0 çizgisinin solundaki tam milimetreyi, sonra ana cetvelle çakışan kırmızı çizgiyi okuruz.', async t => { await t.al('kum'); await t.bekle(.6); await t.olc(); }],
    ['<b>Mikrometre</b> daha da duyarlıdır: 0,01 mm’ye kadar ölçer. Aynı bilyeyi onunla da ölçüyorum.', async t => { await t.al('mik'); await t.bekle(.6); await t.olc(); }],
    ['Aynı ölçümü bir daha yapıyorum. Son basamak değişti mi? Bu yüzden ortalama alırız.', async t => { await t.bekle(.4); await t.olc(); }],
    ['Yeni parça koyunca eskisinin yerine geçer. Şimdi de <b>silindiri</b> ölçüyorum.', async t => { await t.al('parca', { t: 'sil' }); await t.bekle(.6); await t.olc(); }],
    ['Bilyenin çapından hacmini, kütlesinden de özkütlesini bulabilirsiniz. X bilyesinin maddesini siz belirleyin.']
  ]);

  // ================= HAVA MASASI =================
  T.ekle('HM1', [
    ['500 g’lık <b>diski</b> masanın sol kenarına koyuyorum.', async t => { await t.al('disk', { m: .5, y: 0 }, -3.4, 0); }],
    ['Diske dokunup itme hızını <b>40 cm/s</b> yapıyorum; yönü 0°, yani sağa.', async t => { await t.ayar('disk', 'v', 40); await t.ayar('disk', 'a', 0); }],
    ['<b>Havayı aç</b> diyorum. Disk kâğıda değmeden kayar; her kıvılcımda kâğıtta bir iz bırakır.', async t => { await t.bas('Havayı aç'); await t.bekle(1.3); }],
    ['<b>Cetveli</b> izlerin yanına koyuyorum. 20 Hz’de iki iz arası 0,05 saniyedir. Aralıkları ölçün.', async t => { await t.al('cetvel', {}, 0, 1.2); }],
    ['Şimdi masanın arkasına <b>4 cm’lik takoz</b> koyup diski arkadan, itmeden bırakıyorum.', async t => { await t.bas('Başa al'); await t.bas('İzleri sil'); await t.al('takoz', { h: 2 }); await t.tut('disk', -1, -2); await t.ayar('disk', 'v', 0); await t.bas('Havayı aç'); await t.bekle(1.2); }],
    ['İki denemedeki izlerin aralıklarını karşılaştırın. Siz başka hızları ve başka kıvılcım frekanslarını da deneyin.']
  ]);
  T.ekle('HM4', [
    ['Masanın arkasına <b>2 cm’lik takozu</b> koyuyorum: masa öne doğru eğiliyor.', async t => { await t.al('takoz', { h: 4 }); }],
    ['Diski arka kenara koyuyorum, itme hızı <b>sıfır</b>. <b>Hız ölçeri</b> de masaya alıyorum.', async t => { await t.al('disk', { m: .5, y: 0 }, -1, -2.1); await t.ayar('disk', 'v', 0); await t.al('kamera'); }],
    ['Havayı açıyorum. Disk inerken arka arkaya <b>ÖLÇ</b> diyorum: zaman ve hız yazılıyor.', async t => { await t.bas('Havayı aç'); for (let i = 0; i < 3; i++) { await t.bekle(.3); await t.olc(0); } }],
    ['Yanına <b>1 kg</b>’lık disk koyup ikisini birlikte bırakıyorum. Hangisi önce inecek, izleyin.', async t => { await t.bas('Başa al'); await t.bas('İzleri sil'); await t.al('disk', { m: 1, y: 0 }, 1.2, -2.1); await t.bas('Havayı aç'); await t.bekle(1.8); }],
    ['Siz v – t grafiğinin eğiminden ivmeyi bulun. sin θ, takoz yüksekliğinin 80 cm’ye bölümüdür.']
  ]);
  T.ekle('HM3', [
    ['Masanın arkasına <b>2 cm’lik takoz</b> koyuyorum. Küçük eğim, atışı yavaş çekim gibi izletir.', async t => { await t.al('takoz', { h: 2 }); }],
    ['Diski sol üst köşeye koyup hızını <b>40 cm/s</b>, yönünü 0° yapıyorum: yatay atış.', async t => { await t.al('disk', { m: .5, c: 0, y: 0 }, -3.4, -2); await t.ayar('disk', 'v', 40); await t.ayar('disk', 'a', 0); }],
    ['Yanına, hızı sıfır olan <b>ikinci diski</b> koyuyorum.', async t => { await t.al('disk', { m: .5, c: 1, y: 0 }, -2.4, -2); await t.ayar(t.n('disk', 1), 'v', 0); await t.tut(t.n('disk', 1), 2.6, -2); await t.tut(t.n('disk', 0), -3.4, -2); }],
    ['Havayı açıyorum, ikisi birlikte başlıyor. Öne varma zamanlarını karşılaştırın.', async t => { await t.bas('Havayı aç'); await t.bekle(1.6); }],
    ['Şimdi diski sol alttan <b>60°</b> ile yukarı gönderiyorum: eğik atış.', async t => { await t.bas('Başa al'); await t.bas('İzleri sil'); await t.sil(t.n('disk', 1)); await t.tut(t.n('disk', 0), -3, 2.1); await t.ayar('disk', 'v', 50); await t.ayar('disk', 'a', 60); await t.bas('Havayı aç'); await t.bekle(2); }],
    ['İzlerin yatay ve düşey aralıklarını <b>cetvelle</b> ayrı ayrı ölçün. Kâğıtta bir kare 5 cm’dir.', async t => { await t.al('cetvel', {}, 1.6, 1.4); }]
  ]);
  T.ekle('HM2', [
    ['Hızı sıfır olan diski masanın <b>ortasına</b> koyuyorum.', async t => { await t.al('disk', { m: .5, c: 0, y: 0 }, .4, 0); await t.ayar('disk', 'v', 0); }],
    ['İkinci diski sola, biraz <b>yana kaydırarak</b> koyuyorum: merkezleri aynı doğruda olmasın. Hızı 60 cm/s, yönü 0°.', async t => { await t.al('disk', { m: .5, c: 1, y: 0 }, -3.3, .35); await t.ayar(t.n('disk', 1), 'v', 60); await t.ayar(t.n('disk', 1), 'a', 0); }],
    ['<b>Hız ölçeri</b> koyuyorum. Hızları ve yönleri bu alet okuyacak.', async t => { await t.al('kamera'); }],
    ['Havayı açıyorum. Çarpışmadan <b>önce</b> bir kez, <b>hemen sonra</b> bir kez daha ÖLÇ diyorum.', async t => { await t.bas('Havayı aç'); await t.bekle(.1); await t.olc(0); await t.kadar(E => E.say.carpisma, 6); await t.bekle(.15); await t.olc(0); }],
    ['Siz her disk için x ve y yönündeki m · v değerlerini hesaplayın; önceki ve sonraki toplamları karşılaştırın. Cırt bantlı diskleri de deneyin.']
  ]);

  // ================= ATIŞLAR =================
  T.ekle('M4', [
    ['<b>Bırakıcıyı</b> koyup yüksekliğini <b>1,5 m</b> yapıyorum. Çelik bilye mıknatısta duruyor.', async t => { await t.al('birakici', {}, -.62, 0); await t.ayar('birakici', 'h', 1.5); }],
    ['<b>Işık kapısını</b> bilyenin tam altına, yere yakın takıyorum.', async t => { await t.al('kapi', {}, 0, .6); }],
    ['<b>Fırlat / Bırak</b> diyorum. Kapı, bilyenin hızını okuyor.', async t => { await t.bas('Fırlat'); await t.kadar(E => E.bul('kapi')[0].v != null, 3); await t.bekle(.4); await t.olc(); }],
    ['Yüksekliği <b>2,5 m</b> yapıp yineliyorum. Düşülen yol, iki yükseklik arasındaki farktır.', async t => { await t.ayar('birakici', 'h', 2.5); await t.bas('Fırlat'); await t.bekle(1.2); await t.olc(); }],
    ['Şimdi topu değiştiriyorum: <b>kurşun bilyeyi</b> bırakıcının üstüne götürünce yerine takılıyor. Aynı yükseklikten bırakıyorum.', async t => { await t.al('top', { t: 'kursun' }); await t.bas('Fırlat'); await t.bekle(1.2); await t.olc(); }],
    ['<b>Havayı açıp</b> köpük topu bırakıyorum. Kapının okuduğu hızı öncekilerle karşılaştırın.', async t => { await t.bas('Hava: yok'); await t.al('top', { t: 'kopuk' }); await t.bas('Fırlat'); await t.bekle(1.6); await t.olc(); }]
  ]);
  T.ekle('M10', [
    ['<b>Bırakıcıyı</b> koyup yüksekliğini 1 m yapıyorum.', async t => { await t.al('birakici', {}, -.62, 0); await t.ayar('birakici', 'h', 1); }],
    ['Işık kapısını bilyenin altına takıyorum: düşme <b>süresini</b> de okur.', async t => { await t.al('kapi', {}, 0, .5); }],
    ['Bırakıyorum ve yazıyorum.', async t => { await t.bas('Fırlat'); await t.kadar(E => E.bul('kapi')[0].v != null, 3); await t.bekle(.4); await t.olc(); }],
    ['Yüksekliği <b>2 m</b>, sonra <b>3 m</b> yapıp yineliyorum. Siz en az beş yükseklikte ölçün.', async t => { for (const h of [2, 3]) { await t.ayar('birakici', 'h', h); await t.bas('Fırlat'); await t.bekle(1.2); await t.olc(); } }],
    ['Şimdi yukarı atış: <b>fırlatıcı</b> 90°’ye ayarlı. Topun çıkışını ve inişini izleyin.', async t => { await t.al('atici', { al: 90 }, 3, 0); await t.bas('Fırlat'); await t.bekle(1.6); }],
    ['Düşeyde h, yatayda t² ile grafik çizin; eğimden g’yi bulun. <b>Yer</b> düğmesiyle Ay’da ve Mars’ta da deneyebilirsiniz.']
  ]);
  T.ekle('M11', [
    ['4 m/s’lik <b>fırlatıcıyı</b> sola, <b>kum havuzunu</b> önüne koyuyorum. Havuz, menzili ölçer.', async t => { await t.al('atici', { v: 4 }, -4.4, 0); await t.al('kum'); }],
    ['Fırlatıcıya dokunup açıyı <b>30°</b> yapıyorum ve fırlatıyorum.', async t => { await t.ayar('atici', 'al', 30); await t.bas('Fırlat'); await t.kadar(E => E.bul('kum')[0].R != null, 3); await t.bekle(.4); await t.olc(); }],
    ['Hız aynı kalsın, açıyı <b>45°</b> yapıyorum.', async t => { await t.ayar('atici', 'al', 45); await t.bas('Fırlat'); await t.bekle(1.4); await t.olc(); }],
    ['Bir de <b>60°</b> deniyorum. Üç menzili karşılaştırın.', async t => { await t.ayar('atici', 'al', 60); await t.bas('Fırlat'); await t.bekle(1.4); await t.olc(); }],
    ['Siz en az beş açıda ölçün. Sonra açıyı sabit tutup hızı değiştirin; X fırlatıcısının hızını siz bulun.']
  ]);
  T.ekle('M12', [
    ['<b>Yatay fırlatıcıyı</b> sola koyuyorum: açısı 0°, namlusu 1,5 m yüksekte.', async t => { await t.al('atici', { v: 3 }, -4.2, 0); }],
    ['Yanına <b>bırakıcıyı</b> koyuyorum. Onun da yüksekliği 1,5 m; yani iki top aynı hizadan başlayacak.', async t => { await t.al('birakici', {}, -2.6, 0); await t.al('kum'); }],
    ['<b>Fırlat / Bırak</b> ikisini aynı anda başlatıyor. Hangi top önce yere değecek? İzleyin.', async t => { await t.bas('Fırlat'); await t.bekle(1.3); await t.olc(); }],
    ['Yatay hızı <b>5 m/s</b> yapıp yineliyorum. Menzile ve süreye ayrı ayrı bakın.', async t => { await t.ayar('atici', 'v', 5); await t.bas('Fırlat'); await t.bekle(1.3); await t.olc(); }],
    ['Yoluna <b>düşey levhayı</b> koyuyorum: topun çarptığı yükseklik okunur. Siz bu yüksekliği önceden hesaplayın.', async t => { await t.al('perde', {}, 1.4, 0); await t.bas('Fırlat'); await t.bekle(1.2); await t.olc(); }]
  ]);

  // ================= ISI =================
  T.ekle('I1', [
    ['<b>Isıtıcıyı</b> masaya, <b>beheri</b> üstüne koyuyorum.', async t => { await t.al('isitici', {}, -1, 0); await t.al('ikap', { t: 'beher' }, -1); }],
    ['Behere <b>200 g su</b> döküp termometreyi içine bırakıyorum.', async t => { await t.al('isivi', { s: 'su', m: 200, T: 20 }, -1); await t.al('termo', {}, -1); }],
    ['Isıtıcıya dokunup gücünü <b>500 W</b> yapıyorum. Verilen ısı, güç çarpı süredir; gösterge onu da yazar.', async t => { await t.ayar('isitici', 'P', 500); }],
    ['<b>Kaydediciyi</b> koyup göstergesine dokunuyorum: her 20 saniyede bir sıcaklığı kendisi yazar. Zaman 10 kat hızlı akıyor.', async t => { await t.al('kayit', {}, 2.4, 0); await t.dokun('kayit'); await t.bekle(9); }],
    ['Kaydı ve ısıtıcıyı kapatıyorum. Q ile ΔT artık defterde.', async t => { await t.dokun('kayit'); await t.ayar('isitici', 'P', 0); }],
    ['Siz kütleyi iki katına çıkarın, sonra başka bir sıvı deneyin. Öz ısı, Q’nun m · ΔT’ye bölümüdür. Beher çok ısınmadan ölçün; havaya ısı kaçar.']
  ]);
  T.ekle('I2', [
    ['Isıtıcının üstündeki behere <b>90 °C’lik su</b> koyup kaynatıyorum.', async t => { await t.al('isitici', {}, -2.2, 0); await t.al('ikap', { t: 'beher' }, -2.2); await t.al('isivi', { s: 'su', m: 200, T: 90 }, -2.2); await t.ayar('isitici', 'P', 800); }],
    ['<b>200 g’lık bakır bloğu</b> kaynayan suya bırakıyorum; suyun sıcaklığına gelsin.', async t => { await t.al('blok', { mal: 'bakir', m: 200 }, -2.2); await t.bekle(9); }],
    ['Bu sırada <b>kalorimetreye</b> 200 g, 20 °C su ve termometre koyuyorum. Kalorimetre ısıyı dışarı kaçırmaz.', async t => { await t.al('ikap', { t: 'kalori' }, 1.8, 0); await t.al('isivi', { s: 'su', m: 200, T: 20 }, 1.8); await t.al('termo', {}, 1.8); await t.bekle(.5); }],
    ['Sıcak bloğu <b>çabucak</b> kalorimetreye taşıyorum. Yolda oyalanırsam havada soğur.', async t => { await t.tut('blok', [[-2.2, 3.4], [1.8, 3.4], [1.8, 1.2]], null, .35); await t.bekle(6); }],
    ['Sıcaklık sabitlenince okuyup yazıyorum.', async t => { await t.olc(); }],
    ['Metalin verdiği ısı, suyun aldığı ısıya eşittir. Bu eşitlikten metalin öz ısısını siz hesaplayın; sonra X metaline geçin.']
  ]);
  T.ekle('I3', [
    ['Isıtıcının üstündeki behere <b>50 g, −10 °C buz</b> koyuyorum.', async t => { await t.al('isitici', {}, -1, 0); await t.al('ikap', { t: 'beher' }, -1); await t.al('buz', { m: 50, T: -10 }, -1); }],
    ['Biraz soğuk su ekliyorum ki ısı buza iyi iletilsin. Termometreyi de içine bırakıyorum.', async t => { await t.al('isivi', { s: 'su', m: 100, T: 5 }, -1); await t.al('termo', {}, -1); }],
    ['Kaydediciyi başlatıp gücü <b>500 W</b> yapıyorum. Buz erirken termometreye dikkat edin!', async t => { await t.al('kayit', {}, 2.4, 0); await t.dokun('kayit'); await t.ayar('isitici', 'P', 500); await t.bekle(6); }],
    ['Zamanı hızlandırıyorum. Buz bitti, su ısınıyor; kaynayana kadar bekliyoruz.', async t => { await t.bas('Zaman'); await t.kadar(E => E.say.kaynadi, 14); await t.bekle(1.2); await t.dokun('kayit'); await t.ayar('isitici', 'P', 0); }],
    ['Siz T – t grafiğini çizin: yatay kalan bölümlerde verilen ısı nereye gidiyor, düşünün. Sonra kalorimetrede buzun erime ısısını bulun.']
  ]);
  T.ekle('I4', [
    ['<b>Genleşme düzeneğini</b> koyuyorum. Sağdaki saat, uzamayı milimetrenin binde biri olarak gösterir.', async t => { await t.al('genles', {}, 0, 0); }],
    ['50 cm’lik <b>alüminyum çubuğu</b> düzeneğin üstüne yerleştiriyorum.', async t => { await t.al('cubuk', { mal: 'aluminyum', L: 50 }, 0); }],
    ['Göstergeye dokununca <b>alev</b> yanıyor. Çubuk ısınırken iki kez ölçüyorum.', async t => { await t.dokun('genles'); for (let i = 0; i < 2; i++) { await t.bekle(1.6); await t.olc(); } }],
    ['Alevi söndürüp yerine <b>demir çubuğu</b> takıyorum ve yineliyorum. Aynı sıcaklık artışındaki uzamaları karşılaştırın.', async t => { await t.dokun('genles'); await t.al('cubuk', { mal: 'demir', L: 50 }, 0); await t.dokun('genles'); await t.bekle(3); await t.olc(); }],
    ['Siz 25 cm’lik çubuğu da deneyin; boy yarıya inince uzama ne oluyor? X çubuğunun maddesini siz bulun.']
  ]);
  T.ekle('KD7', [
    ['Önce <b>kollu düzeneği</b>, sonra içine 200 g’lık <b>alüminyum silindiri</b> takıyorum.', async t => { await t.al('ayg'); await t.al('sil', { m: 'al' }); }],
    ['Silindire <b>ip</b> sarıp ucuna 5 kg asıyorum. İp, dönen silindire sürtünecek.', async t => { await t.al('ip', { M: 5 }); }],
    ['<b>Termometreyi</b> silindire, <b>tur sayacını</b> kola takıyorum. Başlangıç değerlerini yazıyorum.', async t => { await t.al('ter'); await t.al('say'); await t.bekle(.4); await t.olc(); }],
    ['<b>Kolu çevir</b> diyorum. Tur sayısı da sıcaklık da artıyor; durmadan bir kez daha yazıyorum.', async t => { await t.bas('Kolu çevir'); await t.bekle(6); await t.olc(); }],
    ['Yapılan iş: ağırlık × silindirin çevresi × tur sayısı. Siz bu işi silindirin aldığı ısıyla karşılaştırın; başka ağırlık ve başka metalle yineleyin.']
  ]);
})();
