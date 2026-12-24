/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// SORUYA ÖZEL NOTLAR — her soru tek tek gözden geçirildi.
//   B(soru başı, [bilgi…])  → Notlar'da "1 · BİLMEN GEREKEN" (kavram / kural; sayı yok, cevabı ele vermez)
//   O(soru başı, [formül…]) → Notlar'da "2 · GEREKLİ FORMÜLLER" (kütüphanenin yanlış/eksik seçtiği sorular)
(function () {
  const { F, SQ, s, k2, Y, bilgiEkle: B, ozelEkle: O } = FORMUL;
  const BO = (t, b, f) => { B(t, b); if (f) O(t, f); };
  const fk = `${s('f', 'k')} = ${s('μ', 'k')} · N`, fsm = `${s('f', 's,max')} = ${s('μ', 's')} · N`;
  const verim = `verim = ${F('yararlı enerji (iş)', 'harcanan enerji')} · 100`;

  // ===================== AYT · ÇEMBERSEL HAREKET =====================
  B("Roket bir turu T = 2 s'de atıyor. Roketin açısal hızı", ['Açısal hız (ω): cismin 1 saniyede taradığı açı (radyan). Bir tur = 2π radyan.', 'Periyot (T): bir turun süresi. Bir turda 2π rad, T sürede taranır.']);
  B("Kırmızı arabanın (r = 10 m) açısal hızı", ['Çizgisel hız v (m/s) çember üzerinde alınan yol; açısal hız ω (rad/s) taranan açıdır.', 'Aynı v ile dönen arabalardan yarıçapı büyük olanın ω\'sı küçüktür: v = ω · r.']);
  B("Kırmızı araba (r = 10 m, v = 10 m/s) bir turu", ['Bir tur = çevre = 2πr yol. Sabit süratle yol = sürat · süre.', 'Periyot, bir turun süresidir; ω biliniyorsa 2π radyanın kaç saniyede tarandığı da bulunabilir.']);
  B("Tepede trenin merkezcil ivmesi", ['Merkezcil ivme her an çemberin MERKEZİNE yönelir; tepede merkez aşağıda olduğu için ivme aşağıdır.', 'Büyüklüğü hızın karesiyle doğru, yarıçapla ters orantılıdır.']);

  // ===================== TYT · FİZİK BİLİMİNE GİRİŞ =====================
  B("Bir otomobil 54 km/h hızla gidiyor. Bu hız kaç m/s", ['1 km = 1000 m, 1 h = 3600 s. Önce km → m, sonra h → s çevrilir.', 'Kısa yol: km/h → m/s için 3,6\'ya bölünür; m/s → km/h için 3,6 ile çarpılır.']);
  BO("Kuvvet için hangisi doğrudur?", ['Temel büyüklükler (kütle, uzunluk, zaman, akım, sıcaklık, madde miktarı, ışık şiddeti) başka büyüklükten türetilmez; diğerleri TÜRETİLMİŞTİR.', 'Yönü olan büyüklük VEKTÖREL, yalnız sayı ve birimle tam anlatılan SKALERDİR.'],
    ['F = m · a → birimi kg · m/s² = N (newton)', 'vektörel: kuvvet, hız, ivme, yer değiştirme · skaler: kütle, zaman, enerji, sıcaklık']);
  BO("Aşağıdaki büyüklük–SI birimi eşleştirmelerinden hangisi", ['SI (uluslararası birim sistemi) her büyüklük için tek bir birim kullanır; günlük birimler (°C, dakika, gram, km) SI birimi değildir.'],
    ['SI temel birimleri: kütle → kg · uzunluk → m · zaman → s · elektrik akımı → A · sıcaklık → K · madde miktarı → mol · ışık şiddeti → cd']);
  B("I. KuvvetII. Elektrik akımıIII. ÖzkütleIV. Madde miktarı", ['Yedi temel büyüklük vardır; birimi başka birimlerden oluşan (kg·m/s², kg/m³ gibi) büyüklükler türetilmiştir.']);

  // ===================== TYT · MADDE VE ÖZELLİKLERİ =====================
  B("Özkütleleri 1 g/cm³ ve 0,8 g/cm³ olan iki sıvıdan eşit hacim", ['Karışımın özkütlesi = toplam kütle / toplam hacim (özkütleler doğrudan toplanmaz).', 'EŞİT HACİM karıştırılırsa karışımın özkütlesi iki özkütlenin aritmetik ortalamasıdır.'],
    );
  O("Özkütleleri 1 g/cm³ ve 0,8 g/cm³ olan iki sıvıdan eşit hacim", [`${s('d', 'karışım')} = ${F(`${s('m', '1')} + ${s('m', '2')}`, `${s('V', '1')} + ${s('V', '2')}`)}`, `eşit hacim: ${s('d', 'k')} = ${F(`${s('d', '1')} + ${s('d', '2')}`, '2')}`]);
  B("Özkütleleri 2 g/cm³ ve 3 g/cm³ olan iki sıvıdan eşit kütle", ['Karışımın özkütlesi = toplam kütle / toplam hacim.', 'EŞİT KÜTLE karıştırılırsa özkütlesi küçük olan sıvının hacmi büyüktür; sonuç küçük özkütleye daha yakındır.']);
  O("Özkütleleri 2 g/cm³ ve 3 g/cm³ olan iki sıvıdan eşit kütle", [`${s('d', 'karışım')} = ${F(`${s('m', '1')} + ${s('m', '2')}`, `${s('V', '1')} + ${s('V', '2')}`)}`, `eşit kütle: ${s('d', 'k')} = ${F(`2 ${s('d', '1')} ${s('d', '2')}`, `${s('d', '1')} + ${s('d', '2')}`)}`]);
  B("Özkütleleri 1 ve 3 g/cm³ olan sıvılardan 100'er gram", ['Kütleler eşit verilmiş: her sıvının hacmi V = m / d ile ayrı ayrı bulunur, sonra toplam kütle toplam hacme bölünür.']);
  O("Özkütleleri 1 ve 3 g/cm³ olan sıvılardan 100'er gram", [`V = ${F('m', 'd')}`, `${s('d', 'karışım')} = ${F(`${s('m', '1')} + ${s('m', '2')}`, `${s('V', '1')} + ${s('V', '2')}`)}`, `eşit kütle: ${s('d', 'k')} = ${F(`2 ${s('d', '1')} ${s('d', '2')}`, `${s('d', '1')} + ${s('d', '2')}`)}`]);
  B("Kenarı a olan bir küpün kenarı 2a yapılırsa dayanıklılığı", ['Dayanıklılık = kesit alanı / hacim. Boyut büyüdükçe hacim alandan daha hızlı büyür → dayanıklılık azalır.', 'Bu yüzden büyük canlıların kemikleri orantısız kalındır; karınca kendi ağırlığının katlarını taşır.']);
  B("Yarıçapı r, yüksekliği h olan silindirin r ve h değerleri", ['Bütün boyutlar aynı oranda büyürse kesit alanı oranın karesiyle, hacim oranın küpüyle büyür.', 'Dayanıklılık = kesit alanı / hacim.']);
  B("Aynı maddeden yapılmış küp biçimli X, Y, Z cisimlerinin kenarları", ['Küpte kesit alanı a², hacim a³ → dayanıklılık a büyüdükçe azalır.']);

  // ===================== TYT · HAREKET VE KUVVET =====================
  B("Araba 15 m/s sabit hızla 6 s gidiyor", ['Sabit hızlı harekette araç her saniye aynı yolu alır: alınan yol = hız × süre.']);
  B("Koşucunun ortalama sürati kaç m/s", ['Ortalama SÜRAT = toplam alınan yol / toplam süre (skaler; yön önemsiz).', 'Ortalama HIZ ise yer değiştirme / süre\'dir; başladığı yere dönen koşucunun ortalama hızı sıfırdır ama sürati sıfır değildir.']);
  BO("Bir kutuya 20 N sağa, 50 N sola kuvvet uygulanıyor", ['Aynı doğrultuda ZIT yönlü iki kuvvetin bileşkesi: büyükten küçük çıkarılır; yön büyük kuvvetin yönüdür.', 'Aynı yönlü kuvvetler ise toplanır.'],
    [`zıt yönlü: R = ${s('F', 'büyük')} − ${s('F', 'küçük')} (büyüğün yönünde)`, `aynı yönlü: R = ${s('F', '1')} + ${s('F', '2')}`]);
  B("Bir diske birbirine dik 6 N ve 8 N'luk iki kuvvet", ['Dik iki kuvvet uç uca eklenince dik üçgen oluşur; bileşke hipotenüstür (Pisagor).']);
  B("Aralarında 10 m olan iki araba 3 m/s ve 2 m/s", ['Birbirine doğru giden araçlar arasındaki uzaklık her saniye hızlarının TOPLAMI kadar azalır.', 'Karşılaşma süresi bulunduktan sonra her aracın yolu kendi hızıyla hesaplanır.']);
  B("Bir koşucu 400 m'lik pistte tam bir tur atıp", ['Yer değiştirme = son konum − ilk konum (vektör); izlenen yoldan bağımsızdır.', 'Alınan yol ise gidilen toplam uzunluktur (skaler).']);
  B("Durgun K aracı 4 m/s² ivmeyle kalkarken yanından L aracı", ['Aynı noktadan aynı anda başlayan araçlar, aldıkları yollar EŞİT olduğunda yan yana gelir (yetişir).', 'K durgundan ivmeli, L sabit hızlı gider.']);
  BO("μs = 0,4 ve μk = 0,3 olan zeminde duran 5 kg'lık koliye 15 N", ['Önce en büyük statik sürtünme bulunur. Uygulanan kuvvet bundan küçükse cisim KAYMAZ ve sürtünme uygulanan kuvvete eşit olur.', 'Statik sürtünme sabit bir sayı değildir; 0 ile en büyük değeri arasında, cismi dengede tutacak kadardır.'],
    ['N = m · g (yatay zemin, düşey ek kuvvet yok)', fsm, `kaymıyorsa: ${s('f', 's')} = F · kayıyorsa: ${fk}`]);
  BO("Aynı koli sırasıyla tahta, beton ve buz zeminde aynı hızla kayarken", ['Kayan cisme etki eden kinetik sürtünme, sürtünme katsayısı ile tepki kuvvetinin çarpımıdır; hıza bağlı değildir.', 'Aynı koli yatay zeminde → N her zeminde aynı.'], [fk, 'N = m · g']);
  BO("Kuvvet–ivme grafiğinde K'nin doğrusu", ['Newton\'un 2. yasası: aynı kuvvet uygulanınca kütlesi büyük olan cisim daha küçük ivme kazanır.', 'F–a grafiğinde doğrunun eğimi (F / a) kütleyi verir.'], [`m = ${F('F', 'a')}`, 'F = m · a']);
  BO("10 m/s ile giden araba düzgün yavaşlayarak 4 s'de duruyor", ['Hız–zaman grafiğinde grafik ile zaman ekseni arasındaki ALAN yer değiştirmeyi verir.', 'Düzgün yavaşlamada grafik eğik doğrudur → alan üçgendir.'], ['v–t grafiğinde alan = yer değiştirme', `üçgen alanı = ${F('taban · yükseklik', '2')}`]);
  BO("Aşağıdaki kuvvetlerden hangisi temas gerektirir?", ['TEMAS kuvvetleri cisimler birbirine değince oluşur: sürtünme, tepki (normal) kuvveti, ip gerilmesi, itme–çekme.', 'ALAN kuvvetleri uzaktan etki eder: kütle çekimi (ağırlık), elektriksel ve manyetik kuvvet.'], ['temas: sürtünme, tepki, gerilme · alan: ağırlık, elektriksel, manyetik']);
  BO("2 kg'lık kitap düşey duvara 50 N yatay kuvvetle bastırılarak", ['Kitap dengede: düşeyde ağırlığı DUVARIN SÜRTÜNMESİ dengeler (yukarı); yatayda itme kuvvetini duvarın TEPKİSİ dengeler.', 'Tepki kuvveti yüzeye diktir: burada yatay; mg\'nin tersi değildir.'], ['düşey denge: f = m · g', 'yatay denge: N = F', 'ΣF = 0']);
  BO("Hız–zaman grafiği verilen araba 8 s'de kaç m yer değiştirir", ['v–t grafiğinin altındaki alan yer değiştirmedir; alan parçalara (üçgen, dikdörtgen) bölünüp toplanır.'], ['v–t grafiğinde alan = yer değiştirme', `üçgen = ${F('taban · yükseklik', '2')} · dikdörtgen = taban · yükseklik`]);
  BO("Yatay zemindeki kutuya uygulanan kuvvet (F) ile sürtünme kuvvetinin (f) grafiği", ['Kutu kaymadıkça sürtünme uygulanan kuvvetle birlikte artar (statik). Grafiğin tepe noktası en büyük statik sürtünmedir → kayma o kuvvette başlar.', 'Kaymaya başlayınca sürtünme biraz düşer ve sabit kalır (kinetik).'], [fsm, fk]);
  BO("μs = 0,4 olan zeminde duran 5 kg'lık kutuya 10 N", ['En büyük statik sürtünme bulunur; uygulanan kuvvet ondan küçükse kutu kaymaz ve sürtünme uygulanan kuvvete EŞİT olur.'], ['N = m · g', fsm, `kaymıyorsa: ${s('f', 's')} = F`]);
  B("Bir araç 1 saat 60 km/h, sonraki 1 saat 100 km/h", ['Ortalama hız = toplam yer değiştirme / toplam süre; hızların ortalaması ancak SÜRELER eşitse aritmetik ortalamaya eşittir.']);
  O("Bir araç 1 saat 60 km/h, sonraki 1 saat 100 km/h", [`${s('v', 'ort')} = ${F('toplam yer değiştirme', 'toplam süre')}`, 'x = v · t']);

  // ===================== TYT · ENERJİ =====================
  B("4 kg'lık topun 5 m yükseklikteki potansiyel enerjisi", ['Yerçekimi potansiyel enerjisi kütle, yerçekimi ivmesi ve yerden yüksekliğin çarpımıdır.']);
  B("Sürtünme yoksa top yere kaç m/s hızla varır", ['Sürtünme yoksa mekanik enerji korunur: yükseklikte kaybedilen potansiyel enerji kinetik enerjiye dönüşür.', 'Sonuç kütleye bağlı değildir.']);
  BO("Sürtünmeli rampada top yere 8 m/s ile varıyor", ['Sürtünme varsa mekanik enerjinin bir kısmı ısıya dönüşür; enerji yok olmaz.', 'Isıya dönüşen enerji = baştaki mekanik enerji − sondaki mekanik enerji.'], ['Ep = m · g · h', `Ek = ${Y} m ${k2('v')}`, `${s('E', 'ısı')} = ${s('E', 'ilk')} − ${s('E', 'son')}`]);
  B("Aynı vagonun 5 m yükseklikteki noktada kinetik enerjisinin", ['Sürtünmesiz rayda toplam mekanik enerji her noktada aynıdır: Ek = toplam − Ep.']);
  B("Gücü 500 W olan bir motor 40 kg'lık yükü", ['Yararlı iş = yükü kaldırmak için gereken enerji (mgh).', 'Harcanan enerji = motorun gücü × çalışma süresi. Verim = yararlı / harcanan.']);
  O("Gücü 500 W olan bir motor 40 kg'lık yükü", [verim, 'yararlı iş = m · g · h', 'harcanan = P · t']);
  BO("Bir motor 400 J elektrik enerjisi harcayarak 300 J iş", ['Verim, harcanan enerjinin ne kadarının işe yarar biçime dönüştüğünü gösterir; kalan kısım genellikle ısıya dönüşür.'], [verim]);
  BO("Cisme hareket doğrultusunda uygulanan kuvvetin yola bağlı grafiği", ['Kuvvet–yol grafiğinin altındaki ALAN kuvvetin yaptığı iştir; alan parçalara bölünüp toplanır.'], ['F–x grafiğinde alan = iş', 'sabit kuvvet: W = F · x']);
  BO("Bir lastiğin uzama–kuvvet grafiği doğrusal", ['Esnek cisimde depolanan enerji, kuvvet–uzama grafiğinin altındaki ALANA eşittir (üçgen).'], ['F–x grafiğinde alan = depolanan enerji', `E = ${Y} F · x = ${Y} k ${k2('x')}`]);
  BO("Elinde 10 kg'lık çantayla 20 m yatay yolda sabit hızla", ['İş yalnız kuvvet doğrultusundaki yer değiştirmeyle yapılır. Kuvvet ile yer değiştirme birbirine dikse (cos 90° = 0) iş yapılmaz.'], ['W = F · x · cos θ']);
  B("Aynı yükseklikten sürtünmesiz farklı eğimli iki rampadan", ['Sürtünmesiz yolda tabandaki hız yalnız düşülen yüksekliğe bağlıdır; rampanın eğimi yalnız SÜREYİ değiştirir.']);
  BO("Sürtünmeli yolda yavaşlayıp duran bir cismin enerjisi", ['Enerji yok olmaz, biçim değiştirir. Sürtünme kuvvetinin yaptığı iş kinetik enerjiyi ısı enerjisine çevirir.'], [`${s('W', 'sürtünme')} = ΔEk`, 'toplam enerji korunur (kinetik → ısı)']);
  BO("Sürtünmeli yolda kayıp duran bir kutunun enerjisi", ['Enerji yok olmaz, biçim değiştirir. Sürtünme kinetik enerjiyi ısıya çevirir; kutu ve zemin ısınır.'], [`${s('W', 'sürtünme')} = ΔEk`, 'toplam enerji korunur (kinetik → ısı)']);

  // ===================== TYT · ISI VE SICAKLIK =====================
  B("0 °C'taki 50 g buzu tamamen eritmek için", ['Hal değişimi sırasında verilen ısı sıcaklığı artırmaz, maddeyi eritir; gereken ısı kütle ile erime ısısının çarpımıdır.']);
  BO("Ece aynı mutfakta duran metal ve tahta kaşıklara dokunuyor", ['Aynı ortamda uzun süre duran cisimler ısıl dengeye gelir: sıcaklıkları eşittir.', 'Metal iyi ısı iletkenidir; elimizden ısıyı hızlı çeker → daha soğuk HİSSEDİLİR. His, sıcaklığı değil ısı akış hızını gösterir.'], ['ısıl denge: sıcaklıklar eşitlenir', 'ısı iletimi: iletken (metal) hızlı · yalıtkan (tahta) yavaş']);
  BO("Yalıtılmış ortamda 80 °C'lik çaya 20 °C'lik metal kaşık", ['Isı, sıcaklığı yüksek olandan düşük olana akar; ısıl dengede sıcaklıklar eşitlenir.', 'Yalıtılmış sistemde ısı kaybı yoktur: verilen ısı alınan ısıya eşittir.'], [`${s('Q', 'verilen')} = ${s('Q', 'alınan')}`, 'Q = m · c · ΔT']);
  BO("Öz ısıları: alüminyum 0,22, demir 0,11, bakır 0,09", ['Öz ısı (c), 1 g maddenin sıcaklığını 1 °C artırmak için gereken ısıdır. Eşit kütle ve eşit ısıda c\'si KÜÇÜK olan daha çok ısınır.', 'Isı sığası (C), cismin tamamının sıcaklığını 1 °C artırmak için gereken ısıdır.'], ['Q = m · c · ΔT', 'ısı sığası: C = m · c', `ΔT = ${F('Q', 'm · c')}`]);
  B("0 °C'deki 50 g buz, 60 °C'deki 200 g suya", ['Önce buzun erimesi için gereken ısının sudan karşılanıp karşılanmadığına bakılır.', 'Buz tamamen eriyorsa, sonra 0 °C\'lik erimiş su ile kalan su karışır; ısı kaybı yoksa verilen ısı = alınan ısı.']);
  O("0 °C'deki 50 g buz, 60 °C'deki 200 g suya", ['erime: Q = m · L', 'Q = m · c · ΔT', `${s('Q', 'verilen')} = ${s('Q', 'alınan')}`]);
  B("X termometresi buzun erime noktasını 20 °X", ['Bütün termometrelerde aynı sıcaklık, buzun erime ve suyun kaynama noktaları arasında aynı ORANDA yer alır.']);
  B("Aynı ortamdaki Y termometresi buzu −10 °Y", ['İki termometrede aynı sıcaklık, kendi erime–kaynama aralıklarında aynı orandadır. "Aynı değeri gösterdiği" sıcaklıkta X = Y alınır.'], );
  O("Aynı ortamdaki Y termometresi buzu −10 °Y", [`${F('X − (X erime)', '(X kaynama) − (X erime)')} = ${F('Y − (Y erime)', '(Y kaynama) − (Y erime)')}`]);
  BO("Aynı sıcaklıktaki X küresi Y halkasından geçemiyor", ['Aynı maddeden yapılmış cisimler eşit ısıtılırsa bütün boyutları aynı oranda büyür; aralarındaki oran değişmez.', 'Halka ısınınca deliği de (iç çapı) genleşir, büzülmez.'], ['ΔL = L₀ · λ · ΔT', 'boşluklu cisim ısınınca boşluk da büyür']);
  BO("I. Demiryolu raylarının arasında boşluk bırakılması", ['Isınan katılar uzar (genleşir), soğuyanlar kısalır.', 'Su istisnadır: donarken hacmi ARTAR; bu, ısınma ile genleşme değildir.'], ['ΔL = L₀ · λ · ΔT', 'su 0–4 °C arasında istisna: donarken genleşir']);
  B("Su 0 °C'den 8 °C'ye kadar ısıtılıyor. Hacminin", ['Su istisnadır: 4 °C\'de en küçük hacme (en büyük özkütleye) sahiptir.']);
  BO("Ağzına kadar sıvı dolu cam kap ısıtılınca sıvı taşıyor", ['Isınan hem kap hem sıvı genleşir; sıvıların genleşme katsayısı katılardan çok daha büyüktür.', 'Taşan miktar sıvının kaptan FAZLA genleşmesidir (görünür genleşme).'], ['ΔV = V₀ · α · ΔT', `taşan = ${s('ΔV', 'sıvı')} − ${s('ΔV', 'kap')}`]);
  BO("Isı ve sıcaklık ile ilgili,I. Isı alan bir maddenin", ['Isı bir ENERJİ türüdür (birimi J, cal), sıcaklıktan farklı akar; sıcaklık taneciklerin ortalama hareket enerjisinin GÖSTERGESİDİR (birimi °C, K).', 'Hal değişimi sırasında alınan ısı sıcaklığı artırmaz.', 'Sıcaklık termometreyle doğrudan ölçülür; ısı kalorimetre kabıyla dolaylı ölçülür.'], ['Q = m · c · ΔT (sıcaklık değişirse)', 'Q = m · L (hal değişirken, sıcaklık sabit)']);

  // ===================== TYT · ELEKTROSTATİK =====================
  B("İki noktasal yük arasındaki uzaklık 2 katına çıkarılırsa", ['Coulomb kuvveti uzaklığın KARESİYLE ters orantılıdır.']);
  BO("Nötr iletken küreye (−) yüklü çubuk yaklaştırılıyor. Sırasıyla küre toprağa", ['Etkiyle yüklemede çubuk küreye dokunmaz; çubuğun yükü elektronları iter ya da çeker.', 'Toprak bağlantısı, itilen elektronlara kaçış yolu (ya da çekilenlere kaynak) olur. Bağlantı ÖNCE kesilirse küre zıt yükle kalır.', 'Etkiyle yüklenen cisim, yaklaştırılan yükün ZITTI ile yüklenir.'], ['etkiyle yükleme: küre, çubuğun yüküne ZIT işaretli yük kazanır', 'yük korunur (toprak + küre)']);
  B("+q yükünden d uzaklıkta elektrik alan E'dir", ['Noktasal yükün elektrik alanı yükle doğru, uzaklığın karesiyle ters orantılıdır.']);
  BO("(−) yüklü elektroskoba (−) yüklü çubuk yaklaştırılıyor", ['Aynı işaretli çubuk, topuzdaki elektronları yapraklara iter → yapraklardaki aynı işaretli yük ARTAR → yapraklar daha çok açılır.', 'Zıt işaretli çubuk yaklaştırılırsa yapraklar kapanır.'], ['aynı işaret yaklaşırsa: yapraklar açılır · zıt işaret: kapanır', 'yapraklar aynı işaretle yüklü → birbirini iter']);

  // ===================== TYT · ELEKTRİK VE MANYETİZMA =====================
  B("6 V'luk pille çalışan bir lambadan 0,5 A akım", ['Elektriksel güç = gerilim × akım; harcanan enerji = güç × süre (süre saniyeye çevrilir).']);
  BO("İdeal üretece seri bağlı özdeş üç lambadan L3", ['Seri devrede akımın gidebileceği TEK yol vardır; bir lamba sökülünce devre açılır ve hiçbir lambadan akım geçmez.'], ['seri: akım her elemanda aynı', 'açık devre: I = 0']);
  BO("2000 W'lık ısıtıcı günde 3 saat çalışıyor", ['Elektrik faturası kWh ile ödenir: güç kW, süre saat alınırsa enerji doğrudan kWh çıkar.', 'Önce günlük, sonra toplam gün sayısı için enerji bulunur; ücret = enerji × birim fiyat.'], ['E = P · t (kW · h = kWh)', 'ücret = E · birim fiyat']);
  B("Her biri 12 V olan iki pilden biri ters bağlanırsa", ['Seri pillerden biri ters bağlanırsa gerilimleri birbirinden ÇIKAR.']);
  O("Her biri 12 V olan iki pilden biri ters bağlanırsa", [`ters bağlı: ${s('ε', 'eş')} = ${s('ε', '1')} − ${s('ε', '2')}`, `I = ${F(s('ε', 'eş'), 'R')}`]);
  BO("Bir evde 2000 W ütü günde 1 saat, 100 W lamba günde 5 saat", ['Her cihazın enerjisi ayrı hesaplanır ve toplanır; güç kW, süre saat alınırsa enerji kWh olur.'], ['E = P · t (kW · h = kWh)', `${s('E', 'toplam')} = ${s('E', '1')} + ${s('E', '2')}`]);
  BO("Özdeş iki pil seri yerine paralel bağlanırsa lambanın", ['Seri bağlı piller gerilimleri toplar; paralel bağlı özdeş piller tek pilin gerilimini verir ama akımı paylaşır.', 'Lambanın parlaklığı üzerinden geçen akıma (gücüne) bağlıdır; pilin tükenme süresi ondan çekilen akıma bağlıdır.'], [`seri: ${s('ε', 'eş')} = ${s('ε', '1')} + ${s('ε', '2')} · paralel (özdeş): ${s('ε', 'eş')} = ε`, `I = ${F('ε', 'R')}`, `P = ${F(k2('V'), 'R')}`]);
  BO("Seri bağlı özdeş K ve L lambalarından K'nin uçları iletken", ['Kısa devre: lambanın uçları direnci olmayan telle birleştirilirse akım teli seçer, lambadan akım geçmez.', 'Devrenin direnci azalır → kalan lambanın gerilimi ve akımı artar.'], ['seri: Reş = R₁ + R₂', 'V = I · R', `P = ${F(k2('V'), 'R')}`]);
  BO("Üretece bağlı tek lambaya anahtar kapatılarak özdeş ikinci lamba PARALEL", ['Paralel kolların her birinin gerilimi üretecin gerilimine eşittir (iç direnç önemsiz).', 'Lambanın parlaklığı kendi gerilimine ve direncine bağlıdır.'], ['paralel: her kolda V aynı', `P = ${F(k2('V'), 'R')}`]);
  BO("Seri devrede akım lambalardan geçerken", ['Elektrik yükü korunur; lambalarda harcanan yük değil, yüklerin taşıdığı ENERJİDİR.', 'Seri devrede akım her noktada aynıdır.'], ['seri: I aynı', `I = ${F('q', 't')}`]);
  BO("Paralel bağlı lambalara yeni bir lamba daha paralel", ['Paralel bağlanan her yeni kol akıma yeni bir yol açar → toplam akım artar, eşdeğer direnç azalır.'], [`${F('1', 's(R,eş)')}`.replace('s(R,eş)', s('R', 'eş')) + ` = ${F('1', s('R', '1'))} + ${F('1', s('R', '2'))} + …`]);
  BO("Voltmetre devreye yanlışlıkla seri bağlanırsa", ['Voltmetrenin iç direnci çok büyüktür; bu yüzden paralel bağlanır. Seri bağlanırsa devrenin direnci çok artar, akım neredeyse sıfıra iner.', 'Ampermetrenin direnci ise çok küçüktür; seri bağlanır.'], ['voltmetre: paralel (R çok büyük) · ampermetre: seri (R çok küçük)', `I = ${F('V', s('R', 'eş'))}`]);
  BO("Evdeki lambalardan biri yandığında diğerleri neden sönmez", ['Evdeki cihazlar PARALEL bağlıdır: her biri ayrı koldadır, bir kol kopunca diğerlerinin gerilimi değişmez.'], ['paralel: her kolda V aynı, kollar birbirinden bağımsız']);

  // ===================== TYT · BASINÇ VE KALDIRMA =====================
  B("Dik duran tuğlanın süngere yaptığı basınç P'dir", ['Katı basıncı = dik kuvvet (ağırlık) / temas yüzeyi. Yüzey aynı kalırsa basınç ağırlıkla doğru orantılıdır.']);
  BO("Aynı lifte küçük piston 75 cm itilirse araç", ['Sıvı sıkıştırılamaz: küçük pistonun ittiği sıvı hacmi büyük pistonu itmeye gider.', 'Kuvvetten kazanılırsa yoldan kaybedilir.'], [`${s('A', '1')} · ${s('x', '1')} = ${s('A', '2')} · ${s('x', '2')} (itilen hacim eşit)`, `${F(s('F', '1'), s('A', '1'))} = ${F(s('F', '2'), s('A', '2'))}`]);
  BO("I. Fırtınada çatıların uçmasıII. Hızlı geçen kamyonun", ['Bernoulli ilkesi: akışkanın hızlandığı yerde basınç düşer; yüksek basınçlı taraf cismi düşük basınç tarafına iter.', 'Yüzme ise kaldırma kuvvetiyle açıklanır, Bernoulli ile değil.'], ['hız büyük → basınç küçük (Bernoulli)', 'yüzen cisim: Fk = G']);
  BO("Torricelli deneyi deniz seviyesinden 2000 m yüksekliğe", ['Açık hava basıncı, üzerindeki hava sütununun ağırlığından gelir; yükseğe çıkıldıkça azalır.', 'Cıva sütununun yüksekliği yalnız açık hava basıncına bağlıdır; borunun kalınlığına ve eğimine bağlı değildir.'], [`${s('P', '0')} = h · ${s('d', 'cıva')} · g`]);
  B("Özkütlesi 0,7 g/cm³ olan bir tahta blok suda yüzüyor", ['Yüzen cisimde kaldırma kuvveti ağırlığa eşittir; batan hacim oranı = cismin özkütlesi / sıvının özkütlesi.']);
  O("Özkütlesi 0,7 g/cm³ olan bir tahta blok suda yüzüyor", ['yüzen: Fk = G', `${s('V', 'batan')} · ${s('d', 'sıvı')} · g = V · ${s('d', 'cisim')} · g`, `${F(s('V', 'batan'), 'V')} = ${F(s('d', 'cisim'), s('d', 'sıvı'))}`]);
  BO("Aralarında birkaç cm boşluk olan iki kâğıdın arasına üflenirse", ['Bernoulli ilkesi: akışkan hızlanınca basıncı düşer. Arada hızlanan havanın basıncı dıştaki durgun havanınkinden küçük olur.'], ['hız büyük → basınç küçük (Bernoulli)', 'cisim yüksek basınçtan düşük basınca itilir']);
  BO("Aynı hacimli demir ve tahta bloklar tamamen suya batırılıp", ['Kaldırma kuvveti cismin ağırlığına ya da maddesine değil, BATAN HACME ve sıvının özkütlesine bağlıdır.'], [`${s('F', 'k')} = ${s('V', 'batan')} · ${s('d', 'sıvı')} · g`]);

  // ===================== TYT · DALGALAR =====================
  B("İpte dalga boyu 2 m, frekans 3 Hz", ['Dalga bir periyotta bir dalga boyu ilerler; saniyede f tane dalga üretilir.']);
  B("Kaynak 10 saniyede 25 titreşim yapıyor", ['Frekans = 1 saniyedeki titreşim sayısı; periyot = bir titreşimin süresi. Periyot ile frekans birbirinin tersidir.']);
  BO("Kaynak daha büyük genlikle titreştirilirse (frekans aynı)", ['Dalganın yayılma hızı yalnız ORTAMA bağlıdır (ipin gerginliği, kütlesi). Genlik ve frekans hızı değiştirmez.', 'Genlik dalganın taşıdığı enerjiyi belirler.'], [`v = ${SQ(F('F', 'μ'))} (yalnız ortama bağlı)`, 'v = λ · f']);
  BO("Bir yay dalgasında art arda 4 tepe arasındaki uzaklık", ['Ardışık iki tepe arası bir dalga boyudur. n tepe arasında (n − 1) dalga boyu vardır.'], ['ardışık iki tepe arası = λ', 'n tepe arası = (n − 1) λ']);
  B("Kaynak 4 saniyede 20 titreşim yapıyor ve dalga boyu", ['Önce frekans (saniyedeki titreşim sayısı) bulunur; dalga hızı dalga boyu ile frekansın çarpımıdır.']);
  B("Dalga boyu 40 cm, periyodu 0,2 s olan dalganın hızı", ['Dalga bir periyotluk sürede bir dalga boyu kadar ilerler.']);
  BO("Aynı yayda elin titreşim frekansı 2 katına çıkarılırsa", ['Dalga hızı ortama bağlıdır; aynı yay ve aynı gerginlikte hız değişmez.', 'Frekans artarsa hız sabit kaldığı için dalga boyu kısalır.'], ['v = λ · f (v sabit → λ ∝ 1/f)'.replace('1/f', F('1', 'f'))]);

  // ===================== TYT · OPTİK =====================
  B("Cisim duruyor, ayna cisimden 1 m/s hızla uzaklaşıyor", ['Düzlem aynada görüntü, aynanın arkasında cisimle AYNI uzaklıktadır. Cisim–görüntü uzaklığı, cisim–ayna uzaklığının iki katıdır.']);
  BO("Işık şiddeti 50 cd olan noktasal kaynağın her yöne yaydığı toplam", ['Noktasal kaynak ışığı her yöne eşit yayar; toplam ışık akısı, ışık şiddeti ile tam kürenin katı açısının (4π) çarpımıdır.'], ['Φ = 4π · I', `aydınlanma: E = ${F('I', k2('d'))}`]);
  B("Bir ışın düzlem aynaya gelme açısı 35° olacak biçimde", ['Ayna döndürülünce normal de aynı açıyla döner; gelme ve yansıma açıları değişir, yansıyan ışın aynanın dönme açısının iki katı döner. Gelme açısının değeri sonucu değiştirmez.']);
  BO("Aralarındaki açı 60° olan iki düzlem aynanın arasına", ['Açılı iki ayna arasındaki cisim çok sayıda görüntü oluşturur; görüntü sayısı aynalar arasındaki açıya bağlıdır.'], [`görüntü sayısı: n = ${F('360°', 'α')} − 1`]);
  BO("Araçlardaki dikiz aynası gibi tümsek aynada", ['Tümsek ayna ışınları dağıtır; yansıyan ışınların UZANTILARI aynanın arkasında kesişir → görüntü sanaldır.', 'Görüntü her zaman odak ile ayna arasında, düz ve küçüktür; bu yüzden görüş alanı geniştir.'], ['tümsek ayna: görüntü sanal, düz, küçük (cisim nerede olursa olsun)', `${F('1', 'f')} = ${F('1', s('d', 'c'))} + ${F('1', s('d', 'g'))} (f < 0)`]);
  B("Çukur aynada cisim merkez noktasına (M) konursa", ['Merkez noktası (M) odak uzaklığının iki katı uzaklıktadır. Merkezden gelen ışın aynaya dik çarpar ve aynı yoldan geri döner.']);

  // ===================== AYT · VEKTÖRLER / BAĞIL =====================
  B("Birbirine dik 6 N ve 8 N'luk iki kuvvetin bileşkesi", ['Dik iki vektör uç uca eklenince dik üçgen oluşur; bileşke hipotenüstür (Pisagor bağıntısı).']);
  BO("Aralarında 120° açı bulunan 10 N'luk iki kuvvetin", ['Aralarında açı olan iki vektörün bileşkesi kosinüs teoremiyle bulunur.', 'Eşit büyüklükteki iki vektör arasındaki açı büyüdükçe bileşke küçülür.'], [`${k2('R')} = ${k2(s('F', '1'))} + ${k2(s('F', '2'))} + 2${s('F', '1')}${s('F', '2')} cos θ`]);
  B("5 N ve 12 N'luk iki kuvvetin bileşkesi aşağıdakilerden", ['İki vektörün bileşkesi en büyük AYNI yönlüyken (toplam), en küçük ZIT yönlüyken (fark) olur; bu ikisi arasındaki her değeri alabilir.']);
  BO("Aralarında 60° açı bulunan 5 birimlik A ve B vektörleri için |A − B|", ['A − B = A + (−B): B ters çevrilip A ile toplanır; bu yüzden kosinüs teoreminde işaret eksiye döner.'], [`${k2('|A − B|')} = ${k2('A')} + ${k2('B')} − 2AB cos θ`]);
  BO("Büyüklükleri eşit olan A ve B vektörleri için,I. A + B ile", ['Eşit büyüklükteki iki vektörde A + B ve A − B, iki vektörün oluşturduğu eşkenar dörtgenin köşegenleridir; eşkenar dörtgenin köşegenleri birbirine diktir.', 'Aradaki açı büyüdükçe |A + B| küçülür, |A − B| büyür.'], [`${k2('|A + B|')} = ${k2('A')} + ${k2('B')} + 2AB cos θ`, `${k2('|A − B|')} = ${k2('A')} + ${k2('B')} − 2AB cos θ`]);
  B("Aynı yolda zıt yönlerde 20 m/s ve 15 m/s ile giden", ['Bağıl hız = cismin hızı − gözlemcinin hızı (vektörel). Zıt yönde giden araçlarda hızlardan birinin işareti eksidir → büyüklükler toplanır.']);
  BO("Kayığın suya göre hızı 8 m/s (kıyıya dik), akıntı 6 m/s", ['Kayığın yere göre hızı = suya göre hızı + akıntı hızı (vektörel toplam). Bu iki hız birbirine dik olduğu için Pisagor kullanılır.'], [`${s('v', 'yere göre')} = ${s('v', 'suya göre')} + ${s('v', 'akıntı')} (vektörel)`, `dik iki hız: v = ${SQ(`${k2(s('v', '1'))} + ${k2(s('v', '2'))}`)}`]);
  BO("Kayık suya göre 3 m/s ile kıyıya dik gidiyor; akıntı", ['Kıyıdaki gözlemci kayığın yere göre hızını görür: suya göre hız ile akıntı hızının vektörel toplamı. Hızlar dik → Pisagor.'], [`${s('v', 'yere göre')} = ${s('v', 'suya göre')} + ${s('v', 'akıntı')} (vektörel)`, `dik iki hız: v = ${SQ(`${k2(s('v', '1'))} + ${k2(s('v', '2'))}`)}`]);
  BO("10 kg'lık kutu ile zemin arasında μs = 0,5 ve μk = 0,3", ['Önce en büyük statik sürtünme bulunur. Uygulanan kuvvet bundan küçükse kutu kıpırdamaz, sürtünme uygulanan kuvvete eşit olur.'], ['N = m · g', fsm, `kaymıyorsa: ${s('f', 's')} = F · kayıyorsa: ${fk}`]);

  // ===================== AYT · BİR BOYUT / ATIŞLAR =====================
  B("Durgun araba 3 m/s² ivmeyle 4 s hızlanıyor", ['İvme, hızın saniyede ne kadar değiştiğidir; durgun başlayan araç her saniye ivme kadar hız kazanır.']);
  BO("Hava direncinin olmadığı ortamda serbest bırakılan cisim 4 s", ['Serbest düşmede ilk hız sıfır, ivme g\'dir (aşağı). Düşülen yükseklik zamanın karesiyle artar.'], [`h = ${Y} g ${k2('t')}`, 'v = g · t']);
  B("Topun çıkabildiği en büyük yükseklik kaç m", ['Tepe noktasında hızın DÜŞEY bileşeni sıfırdır; düşeyde hareket yukarı atış gibidir (ivme g, aşağı).', 'Çıkış yüksekliği yalnız ilk hızın düşey bileşenine bağlıdır.']);
  BO("Tepe noktasında topun hızı kaç m/s", ['Eğik atışta yatayda kuvvet yoktur → hızın YATAY bileşeni hiç değişmez.', 'Tepede yalnız düşey bileşen sıfırdır; hız = yatay bileşen.'], [`${s('v', '0x')} = ${s('v', '0')} cos θ (sabit)`, `tepede: ${s('v', 'y')} = 0 → v = ${s('v', '0x')}`]);
  BO("80 m yükseklikten serbest bırakılan cisim kaç saniyede", ['Serbest düşmede ilk hız sıfır, ivme g. Yükseklik verilince süre, yükseklik–zaman bağıntısından bulunur.'], [`h = ${Y} g ${k2('t')}`]);
  B("Cisim yere kaç m/s hızla çarpar?", ['Serbest düşmede hız her saniye g kadar artar.']);
  BO("Aynı cismin (50 m/s, 53°) tepe noktasındaki hızı", ['Eğik atışta yatay hız bileşeni uçuş boyunca sabittir; tepede düşey bileşen sıfır olduğundan hız yalnız yatay bileşendir.'], [`${s('v', '0x')} = ${s('v', '0')} cos θ`, `tepede: v = ${s('v', '0x')}`]);
  BO("Yerden eğik olarak atılan cisim için (hava direnci yok),I. Tepe", ['Hava direnci yoksa cisme yalnız ağırlık etki eder → ivme her an g, aşağı; yatayda kuvvet olmadığı için yatay hız sabittir.', 'Tepede yalnız hızın düşey bileşeni sıfırdır.'], [`${s('a', 'x')} = 0 → ${s('v', 'x')} sabit`, `${s('a', 'y')} = g (aşağı)`]);

  // ===================== AYT · ENERJİ VE HAREKET / İTME =====================
  BO("Blok 800 N/m'lik yaya çarpıyor. Yay en çok kaç m sıkışır", ['Sürtünme yoksa bloğun kinetik enerjisi tamamen yayın esneklik potansiyel enerjisine dönüşür; en çok sıkışmada blok bir an durur.'], [`${Y} m ${k2('v')} = ${Y} k ${k2('x')}`, `x = v ${SQ(F('m', 'k'))}`]);
  BO("Sürtünmeli düzlemde blok alta 8 m/s ile ulaşıyor", ['Sürtünmenin yaptığı işin büyüklüğü, kaybolan mekanik enerjiye (ısıya dönüşen enerjiye) eşittir.'], ['Ep = m · g · h', `Ek = ${Y} m ${k2('v')}`, `|${s('W', 'sürtünme')}| = ${s('E', 'ilk')} − ${s('E', 'son')}`]);
  B("1000 W'lık motor 400 kg'lık yükü 10 s'de", ['Yararlı iş: yükün kazandığı potansiyel enerji (mgh). Harcanan: güç × süre. Verim = yararlı / harcanan.']);
  BO("0,5 kg'lık top duvara 20 m/s ile dik çarpıp", ['Momentum vektördür: dönüşte hız yön değiştirdiği için işareti değişir. Değişim = son − ilk.'], ['p = m · v', `Δp = m (${s('v', 'son')} − ${s('v', 'ilk')}) (yönler işaretle)`]);
  BO("4 kg'lık araba 5 m/s ile duran 1 kg'lık arabaya çarpıp yapışıyor", ['Çarpışmada dış kuvvet yoksa toplam momentum korunur. Yapışınca iki araba aynı (ortak) hızla gider.'], [`yapışırsa: ${s('m', '1')}${s('v', '1')} + ${s('m', '2')}${s('v', '2')} = (${s('m', '1')} + ${s('m', '2')}) v′`]);
  BO("Bu yapışık çarpışmada kaç J kinetik enerji ısıya", ['Yapışık (esnek olmayan) çarpışmada momentum korunur ama kinetik enerjinin bir kısmı ısıya ve sese dönüşür.', 'Kayıp = çarpışmadan önceki toplam kinetik enerji − sonraki toplam kinetik enerji.'], [`Ek = ${Y} m ${k2('v')}`, `kayıp = ${s('E', 'k,önce')} − ${s('E', 'k,sonra')}`]);
  BO("Yapışık çarpışmada aşağıdakilerden hangisi her zaman korunur", ['Dış kuvvet yoksa HER çarpışmada toplam momentum korunur.', 'Kinetik enerji yalnız esnek çarpışmada korunur; yapışık çarpışmada bir kısmı ısıya dönüşür. Toplam enerji ise her zaman korunur.'], [`${s('p', 'önce')} = ${s('p', 'sonra')}`, `yapışık: ${s('E', 'k,sonra')} < ${s('E', 'k,önce')}`]);

  // ===================== AYT · TORK / KÜTLE MERKEZİ / MAKİNE =====================
  B("Destekten 1 m solda 60 N var. Dengeleme için", ['Dönme dengesi: desteğe göre saat yönündeki torklar toplamı, ters yöndeki torklar toplamına eşittir. Tork = kuvvet × destekten dik uzaklık.']);
  O("Destekten 1 m solda 60 N var. Dengeleme için", ['τ = F · d', `${s('F', 'sol')} · ${s('d', 'sol')} = ${s('F', 'sağ')} · ${s('d', 'sağ')}`]);
  BO("Dengedeki çubukta soldaki yük 60 N, destekten 1 m uzakta", ['Yük destekten uzaklaşınca kolu, dolayısıyla torku büyür. Torku büyük olan taraf aşağı döner.'], ['τ = F · d', 'büyük tork tarafı aşağı iner']);
  BO("Yatay zemindeki bir dolap ne zaman devrilmeye başlar", ['Ağırlık, ağırlık merkezinden düşey aşağı etki eder. Bu doğru taban alanının içinde kaldıkça ağırlığın torku cismi geri çevirir.', 'Ağırlık merkezinden geçen düşey doğru tabanın DIŞINA çıkınca tork devirme yönüne döner.'], ['denge şartı: ağırlık merkezinden inen düşey doğru taban içinde', 'τ = F · d']);
  BO("Kütle merkezi ortada olan simetrik bir sisteme sağ uca", ['Kütle merkezi, kütlelerin konumlarının kütleye göre ağırlıklı ortalamasıdır; kütle hangi tarafa eklenirse kütle merkezi o tarafa kayar.'], [`${s('x', 'KM')} = ${F(`${s('m', '1')}${s('x', '1')} + ${s('m', '2')}${s('x', '2')} + …`, `${s('m', '1')} + ${s('m', '2')} + …`)}`]);
  BO("2 m uzunluğunda kütlesiz levyede destek", ['Levyede kuvvet kolu, kuvvetin destekten uzaklığıdır: levyenin boyundan yük kolu çıkarılarak bulunur.', 'Dengede kuvvet × kuvvet kolu = yük × yük kolu.'], ['F · (kuvvet kolu) = Y · (yük kolu)', 'τ = F · d']);

  // ===================== AYT · ELEKTRİK =====================
  B("+9 μC'luk yükün 3 m uzaktaki P noktasında", ['Noktasal yükün oluşturduğu elektrik alanın büyüklüğü yükle doğru, uzaklığın karesiyle ters orantılıdır. μC = 10⁻⁶ C.'.replace('10⁻⁶', '10<sup>−6</sup>').replace(/\d/g, d => d)]);
  B("+q ve +q yükleri arasındaki uzaklık 2d. Tam orta noktadaki", ['Elektrik alan vektördür: (+) yükün alanı yükten DIŞARI doğrudur. Her yükün orta noktadaki alanı ayrı bulunup vektörel toplanır.']);
  B("Levhalar arasındaki elektrik alanın büyüklüğü kaç V/m", ['Paralel levhalar arasında alan düzgündür: büyüklüğü levhalar arasındaki gerilim farkının uzaklığa bölümüdür (uzaklık metreye çevrilir).']);
  B("5 μF'lık kondansatör 12 V'luk pile bağlanıyor", ['Kondansatörün sığası, levhalarında biriken yükün gerilime oranıdır; pile bağlanınca kondansatörün gerilimi pilin gerilimine eşit olur.']);
  BO("Raylar üzerinde çekilen çubuktan indüksiyon akımı geçiyor", ['Lenz kuralı: indüksiyon akımı kendisini oluşturan değişime karşı koyar. Manyetik alanın bu akıma uyguladığı kuvvet çubuğun hareketine ZITTIR.'], ['ε = B · L · v', 'F = B · I · L (harekete zıt — Lenz)']);
  BO("Sığası 500 μF olan kondansatör açısal frekansı 200 rad/s", ['Kondansatörün alternatif akıma gösterdiği zorluk (kapasitif reaktans) frekans ve sığa büyüdükçe azalır.'], [`${s('X', 'C')} = ${F('1', 'ω · C')}`]);
  BO("Doğru akım kaynağına seri bağlı lamba ve kondansatörden", ['Kondansatör levhaları arasında yalıtkan vardır; doğru akımda yalnız dolarken kısa süre akım geçer, dolunca akım durur.', 'Alternatif akımda sürekli dolup boşaldığı için devrede akım olur.'], ['dolu kondansatör DA\'da açık devre gibidir: I = 0', `${s('X', 'C')} = ${F('1', 'ω · C')} (DA\'da ω = 0 → X sonsuz)`]);
  BO("Yükseltici transformatör gerilimi 5 katına çıkarıyorsa", ['İdeal transformatör enerji üretmez, yalnız gerilim ile akımı değiştirir: gerilim artarsa akım aynı oranda azalır, güç aynı kalır.'], [`${F(s('V', '1'), s('V', '2'))} = ${F(s('N', '1'), s('N', '2'))}`, `${s('V', '1')}${s('I', '1')} = ${s('V', '2')}${s('I', '2')} (ideal: giriş gücü = çıkış gücü)`]);

  // ===================== AYT · DÖNME =====================
  BO("Aynı olayda dönme kinetik enerjisi nasıl değişir?", ['Dönen cismin kinetik enerjisi eylemsizlik momenti ile açısal hızın karesine bağlıdır. Açısal momentum korunurken I küçülüp ω büyüyorsa enerji ARTAR (iş kollar çekilirken yapılır).'], [`${s('E', 'dönme')} = ${Y} I ${k2('ω')}`, `L = I · ω (korunur)`]);
  B("Aynı tekerleğin en üst noktasının yere göre hızı", ['Kaymadan yuvarlanan tekerlekte her noktanın hızı = öteleme hızı + dönme hızı (vektörel). En üstte bu ikisi AYNI yöndedir, yere değen noktada zıttır.']);
  BO("Eylemsizlik momenti 2 kg·m² olan disk 3 rad/s ile dönüyor", ['Dönen cismin kinetik enerjisi, öteleme enerjisindeki kütlenin yerine eylemsizlik momenti, hızın yerine açısal hız konarak bulunur.'], [`${s('E', 'dönme')} = ${Y} I ${k2('ω')}`]);

  // ===================== AYT · KÜTLE ÇEKİM / KEPLER =====================
  BO("Yüzeyde g = 10 m/s² olan bir gezegende, yüzeyden gezegen yarıçapı", ['Çekim ivmesi gezegenin MERKEZİNE olan uzaklığın karesiyle ters orantılıdır. Yüzeyden R yükseklikte merkeze uzaklık 2R olur.'], [`g = ${F('G M', k2('r'))} (r: merkeze uzaklık)`, `${F("g′", 'g')} = ${F(k2('R'), k2('r'))}`]);
  B("Güneş'e ortalama uzaklığı 4 AB olan bir gezegenin periyodu", ['Kepler\'in 3. yasası: periyodun karesi yörünge yarıçapının (ortalama uzaklığın) küpüyle orantılıdır. Dünya için T = 1 yıl, a = 1 AB alınır.']);
  B("Güneş'e ortalama uzaklığı 9 AB olan bir cismin periyodu", ['Kepler\'in 3. yasası: Güneş çevresinde dolanan her cisim için periyodun karesi / uzaklığın küpü aynıdır. Yıl ve AB birimiyle bu oran 1\'dir.']);
  BO("Su dalgalarında kırınım ile ilgili,I. Kırınıma", ['Kırınım dalganın engel kenarından ya da yarıktan bükülerek yayılmasıdır; ışık, ses, su — bütün dalgalarda görülür.', 'Kırınım yarık genişliği dalga boyuna yakın ya da küçükken belirgindir. Frekansı kaynak belirler, kırınımla değişmez.'], ['belirgin kırınım: yarık genişliği ≤ λ', 'v = λ · f (f kaynağa bağlı, değişmez)']);

  // ===================== AYT · ATOM / MODERN =====================
  B("Elektron n = 4'ten n = 2'ye inerken yayılan fotonun", ['Hidrojende enerji düzeyleri eksi değerlidir. Elektron üst düzeyden alta inerken iki düzey arasındaki enerji farkı kadar enerjili foton yayılır.']);
  O("Elektron n = 4'ten n = 2'ye inerken yayılan fotonun", [`${s('E', 'n')} = −${F('13,6', k2('n'))} eV`, `${s('E', 'foton')} = ${s('E', 'üst')} − ${s('E', 'alt')}`]);
  BO("Yarı ömrü 5 gün olan 800 g'lık radyoaktif", ['Yarı ömür: bozunmadan kalan madde miktarının yarıya inmesi için geçen süredir. Önce geçen süre kaç yarı ömre eşit bulunur, her yarı ömürde miktar yarıya iner.'], [`yarı ömür sayısı n = ${F('t', s('T', '½'))}`, `N = ${s('N', '0')} · ${k2(`(${Y})`).replace('<sup>2</sup>', '<sup>n</sup>')}`]);
  BO("Temel hâldeki hidrojen atomunu iyonlaştırmak için", ['İyonlaşma, elektronun atomdan tamamen kopmasıdır (n = ∞, enerji 0). Gereken enerji = 0 − temel hâl enerjisi.'], [`${s('E', 'n')} = −${F('13,6', k2('n'))} eV`, `${s('E', 'iyonlaşma')} = 0 − ${s('E', '1')}`]);
  B("Kütle numarası 238, atom numarası 92 olan çekirdek bir α", ['Alfa parçacığı helyum çekirdeğidir: 2 proton + 2 nötron. Bozunmada kütle numarası ve atom numarası korunur.']);
  BO("Yarı ömrü 2 gün olan 160 g'lık radyoaktif maddenin 6 gün", ['Her yarı ömürde bozunmadan kalan madde yarıya iner. Önce geçen süre kaç yarı ömre eşit bulunur.'], [`yarı ömür sayısı n = ${F('t', s('T', '½'))}`, `N = ${s('N', '0')} · (${Y})<sup>n</sup>`]);
  BO("Kararsız ²¹⁴₈₃Bi çekirdeği önce ²¹⁴₈₄Po'ya", ['Bozunma türü, kütle numarası (A) ve atom numarasının (Z) nasıl değiştiğinden anlaşılır.'], ['α: A dört azalır, Z iki azalır', 'β⁻: A değişmez, Z bir artar · β⁺: A değişmez, Z bir azalır', 'γ: A ve Z değişmez']);
  BO("Bohr atom modeline göre,I. Elektron kararlı", ['Bohr: elektron yalnız belirli (kararlı) yörüngelerde bulunur ve buralarda ışıma yapmaz; yörünge değiştirirken enerji farkı kadar foton salar ya da soğurur.', 'Bohr modeli yalnız TEK elektronlu atom ve iyonlarda başarılıdır.'], [`${s('E', 'foton')} = ${s('E', 'üst')} − ${s('E', 'alt')} = h · f`]);
  BO("Uzak bir gökadadan gelen ışığın tayf çizgilerinin", ['Doppler etkisi: uzaklaşan kaynaktan gelen ışığın dalga boyu uzar (kırmızıya kayma), yaklaşanınki kısalır (maviye kayma).'], ['uzaklaşan kaynak: λ büyür (kırmızıya kayma)', `z = ${F('Δλ', s('λ', '0'))} ≈ ${F('v', 'c')}`]);
  B("Dalga boyu 620 nm olan ışığın bir fotonunun enerjisi", ['Foton enerjisi dalga boyuyla ters orantılıdır. Kısa yol: h · c ≈ 1240 eV · nm alınırsa, nm cinsinden dalga boyuyla enerji doğrudan eV çıkar.'.replace(/≈ 1240 eV · nm alınırsa/, '≈ 1240 eV·nm alınırsa')]);
  B("Bu elektronları durdurmak için gereken kesme gerilimi", ['Kesme gerilimi, en hızlı fotoelektronu bile durduran gerilimdir: elektrik alanın yaptığı iş, en büyük kinetik enerjiye eşittir.', 'Enerji eV cinsindense kesme gerilimi aynı sayıyla volttur.']);
  O("Bu elektronları durdurmak için gereken kesme gerilimi", [`e · ${s('V', 'k')} = ${s('E', 'k,max')}`]);
  BO("Durgun hâldeyken yatay boyu L0, düşey boyu h0 olan uzay gemisi", ['Boy kısalması (uzunluk büzülmesi) yalnız HAREKET DOĞRULTUSUNDAKİ boyda olur; harekete dik boylar değişmez.'], [`L = ${F(s('L', '0'), 'γ')} (yalnız hareket doğrultusunda)`, `γ = ${F('1', SQ(`1 − ${F(k2('v'), k2('c'))}`))}`]);
  BO("Yer atmosferinin üst katmanlarında oluşan ve çok kısa ömürlü", ['Hızla hareket eden saatler, durgun gözlemciye göre YAVAŞ işler (zaman genişlemesi). Müonun yere göre ömrü kendi ömründen uzun ölçülür.'], [`Δt = γ · ${s('Δt', '0')}`, `γ = ${F('1', SQ(`1 − ${F(k2('v'), k2('c'))}`))}`]);
  BO("Compton saçılmasında foton enerjisinin bir kısmını elektrona", ['Fotonun hızı her zaman c\'dir. Enerji kaybeden fotonun frekansı azalır, dalga boyu uzar.'], ['E = h · f', `E = ${F('h c', 'λ')}`, 'foton hızı her zaman c']);

  // ===================== ÜNİVERSİTE / SEÇMELİ =====================
  BO("3. aydınlık saçak merkezi aydınlık saçaktan kaç mm", ['Young deneyinde ardışık aydınlık saçaklar arası uzaklık (saçak aralığı) eşittir; m. aydınlık saçak merkezden m saçak aralığı uzaktadır.'], [`Δy = ${F('λ L', 'd')}`, `${s('y', 'm')} = m · Δy`]);
  BO("Kutunun boyu yarıya indirilirse E₁ kaç eV olur", ['Sonsuz kuyudaki (kutudaki) parçacığın enerjisi kutu boyunun KARESİYLE ters orantılıdır: kutu daraldıkça enerji büyür.'], [`${s('E', 'n')} = ${F(`${k2('n')} ${k2('h')}`, `8 m ${k2('L')}`)}`, `${s('E', 'n')} ∝ ${F('1', k2('L'))}`]);
  B("Bir engelden geçme olasılığı T = 0,1'dir. Yükseklik aynı", ['Tünelleme olasılığı engel kalınlığıyla ÜSTEL azalır: kalınlık iki katına çıkınca olasılık karesine iner.']);
  B("Tarama tünelleme mikroskobunun atomları görebilmesinin", ['Tünelleme akımı uç ile yüzey arasındaki uzaklığa üstel bağlıdır: uzaklıktaki çok küçük bir değişim akımı çok değiştirir.']);
  BO("Aşağıdakilerden hangisi oda sıcaklığında yarı iletkendir", ['Yarı iletkenlerin yasak enerji aralığı (Eg) küçüktür (yaklaşık 0,5–3 eV); oda sıcaklığında az sayıda elektron iletim bandına geçebilir. Silisyum ve germanyum en bilinenleridir.'.replace(/0,5–3/, 'yaklaşık birkaç eV').replace('(yaklaşık yaklaşık birkaç eV)', '(birkaç eV)')], ['iletken: Eg ≈ 0 · yarı iletken: Eg küçük · yalıtkan: Eg büyük']);
  B("5 V'luk pil, ileri yönde bağlı bir Si diyot", ['İleri yönde bağlı silisyum diyotun üzerinde sabit bir gerilim düşer; pilin geri kalan gerilimi dirence kalır.']);
  O("5 V'luk pil, ileri yönde bağlı bir Si diyot", [`${s('V', 'direnç')} = ε − ${s('V', 'diyot')}`, `I = ${F(s('V', 'direnç'), 'R')}`]);
  B("v = 0,6 c için Lorentz çarpanı", ['Lorentz çarpanı (γ) hız ışık hızına yaklaştıkça büyür; durgunken 1\'dir.']);
  B("Durgunken 100 m olan uzay gemisi 0,8 c ile geçerken", ['Hareket eden cismin boyu, hareket doğrultusunda durgun gözlemciye göre KISA ölçülür (uzunluk büzülmesi).']);
  B("1 g kütlenin durgun kütle enerjisi kaç J", ['Kütle bir enerji biçimidir: durgun kütle enerjisi kütle ile ışık hızının karesinin çarpımıdır (kütle kg\'a çevrilir).']);
  B("Dalga boyu 1 nm olan fotonun momentumu", ['Fotonun kütlesi yoktur ama momentumu vardır: momentum dalga boyuyla ters orantılıdır.']);
  B("Bir elektron Δx = 1 · 10⁻¹⁰ m içinde bulunuyor", ['Heisenberg belirsizlik ilkesi: konum ne kadar dar bölgede belirlenirse momentum o kadar belirsiz olur; çarpımları bir alt sınırdan küçük olamaz.']);
  B("Spin dahil, hidrojenin n = 2 kabuğunda kaç farklı", ['n. kabukta l = 0, 1, …, n − 1 alt kabukları; her l için (2l + 1) orbital; her orbitalde spin yukarı ve aşağı iki durum vardır.']);
  B("100 MHz'lik FM radyo dalgasının dalga boyu", ['Radyo dalgaları elektromanyetik dalgadır, boşlukta ışık hızıyla yayılır. M (mega) = 10⁶.'.replace('10⁶', '10<sup>6</sup>')]);
  B("633 nm'lik He–Ne lazerinin bir fotonunun enerjisi", ['Foton enerjisi dalga boyuyla ters orantılıdır; h · c ≈ 1240 eV · nm kısa yolu ile dalga boyu nm ise enerji doğrudan eV çıkar.']);
  BO("1 mW gücündeki bu lazer saniyede yaklaşık kaç foton", ['Güç = saniyedeki enerji. Saniyedeki foton sayısı = güç / bir fotonun enerjisi (enerji joule\'e çevrilir: 1 eV = 1,6 · 10⁻¹⁹ J).'.replace('10⁻¹⁹', '10<sup>−19</sup>')], [`N = ${F('P', s('E', 'foton'))} (saniyede)`, `${s('E', 'foton')} = ${F('h c', 'λ')}`]);
  B("He-4 için nükleon başına bağlanma enerjisi", ['Nükleon başına bağlanma enerjisi = toplam bağlanma enerjisi / nükleon sayısı (proton + nötron = A). Büyük olan çekirdek daha kararlıdır.']);
  BO("Nötronun kuark yapısı hangisidir", ['Proton ve nötron üçer kuarktan oluşur. u kuarkının yükü +⅔ e, d kuarkınınki −⅓ e\'dir; nötronun toplam yükü sıfır olmalıdır.'], ['proton = u u d · nötron = u d d', `u: +${F('2', '3')} e · d: −${F('1', '3')} e`]);
  B("X (NOT) kapısı |0⟩ durumunu neye dönüştürür", ['X kapısı klasik DEĞİL (NOT) kapısının kuantum karşılığıdır: |0⟩ ile |1⟩ yer değiştirir.']);
  BO("(|00⟩ + |11⟩)/(2) durumundaki iki kübitten ilki", ['Dolanık durumda iki kübit ayrı ayrı belirsizdir ama birbirine bağlıdır: (|00⟩ + |11⟩) durumunda iki kübit her zaman AYNI sonucu verir.', 'Biri ölçülünce durum ölçülen sonuca uygun terime çöker.'], ['dolanık çift: biri ölçülünce diğeri kesinleşir', `|ψ⟩ = α|00⟩ + β|11⟩ → ölçümden sonra tek terim kalır`]);
  B("Bu gökadanın ışığındaki kırmızıya kayma z", ['Kırmızıya kayma, uzaklaşma hızı ışık hızına göre küçükse yaklaşık olarak hız / ışık hızıdır.']);
  BO("Güneş kara deliğe dönüşseydi olay ufkunun yarıçapı", ['Olay ufku (Schwarzschild yarıçapı): ışığın bile kaçamadığı sınır; kütleyle doğru orantılıdır.'], [`${s('R', 's')} = ${F('2 G M', k2('c'))}`]);
  BO("Dünya için Schwarzschild yarıçapı yaklaşık ne kadardır", ['Schwarzschild yarıçapı kütleyle doğru orantılıdır; Dünya\'nın kütlesi çok küçük olduğu için çok küçük çıkar.'], [`${s('R', 's')} = ${F('2 G M', k2('c'))}`]);
  B("Bir saat dağın tepesinde, öbürü deniz kıyısında", ['Genel görelilik: kütle çekiminin güçlü olduğu yerde zaman YAVAŞ akar. Merkezden uzaklaştıkça çekim zayıflar.']);

  // ===================== 2. TUR: kütüphanenin yanlış / eksik seçtiği formüller =====================
  const vsec = `${k2('v')} = ${k2(s('v', '0'))} + 2 a x`, xat = `x = ${s('v', '0')} t + ${Y} a ${k2('t')}`, kos = `${k2('R')} = ${k2(s('F', '1'))} + ${k2(s('F', '2'))} + 2${s('F', '1')}${s('F', '2')} cos θ`;
  const QK = ['Q = m · c · ΔT', `${s('Q', 'verilen')} = ${s('Q', 'alınan')}`], Td = `${s('T', 'denge')} = ${F(`${s('m', '1')}${s('T', '1')} + ${s('m', '2')}${s('T', '2')}`, `${s('m', '1')} + ${s('m', '2')}`)} (aynı madde)`;
  O("Kenarı 4 cm olan tahta küp (d = 0,5 g/cm³) taşırma kabına", ['yüzen: Fk = G', `taşan su hacmi = ${s('V', 'batan')}`, `${s('V', 'batan')} · ${s('d', 'su')} = V · ${s('d', 'cisim')}`]);
  BO("Ağzına kadar su dolu taşırma kabına, yarıçapları 4 cm", ['Kaba kürelerin kütlesinin TAMAMI eklenir; kaptan yalnız taşan suyun kütlesi çıkar.', 'Kap ağzına kadar dolu olduğu için taşan suyun hacmi, kürelerin suya BATAN hacmine eşittir. Su dışında kalan parça su taşırmaz.', 'Sık yapılan yanlış: kürenin hacmi yerine dairenin alanını (πr²) almak.'], [`${s('V', 'küre')} = ${F('4', '3')} π r³`, 'm = d · V', `${s('V', 'taşan')} = ${s('V', 'batan')}`, `Δm = ${s('m', 'küreler')} − ${s('m', 'taşan su')}`]);
  O("Özkütleleri: altın 19,3, gümüş 10,5, bakır 8,9", ['batan cismin hacmi = taşan sıvının hacmi', `d = ${F('m', 'V')}`]);
  O("Özkütleleri d ve 3d olan sıvılardan eşit kütlede", [`${s('d', 'karışım')} = ${F(`${s('m', '1')} + ${s('m', '2')}`, `${s('V', '1')} + ${s('V', '2')}`)}`, `eşit kütle: ${s('d', 'k')} = ${F(`2 ${s('d', '1')} ${s('d', '2')}`, `${s('d', '1')} + ${s('d', '2')}`)}`]);
  BO("Araba artık 20 m/s sabit hızla gidiyor ve sürtünme kuvveti", ['Sabit hızla giden cismin ivmesi sıfırdır → net kuvvet sıfırdır (Newton\'un 1. yasası): ileri çeken kuvvet geri çeken sürtünmeye eşittir.'], ['sabit hız: a = 0 → ΣF = 0', `${s('F', 'motor')} = ${s('f', 'sürtünme')}`]);
  O("Hız–zaman grafiğinde: 0–2 s hız 0'dan 10 m/s'ye", ['v–t grafiğinde alan = yer değiştirme', `üçgen = ${F('taban · yükseklik', '2')} · dikdörtgen = taban · yükseklik`]);
  O("Araba A → B → C yolunu 7 s'de alıyor", [`ortalama sürat = ${F('toplam alınan yol', 'süre')}`, `ortalama hız = ${F('yer değiştirme (ilk → son konum)', 'süre')}`]);
  O("Bir koşucu doğuya 40 m, sonra batıya 10 m koşmayı", [`ortalama sürat = ${F('toplam alınan yol', 'süre')}`, `ortalama hız = ${F('yer değiştirme (ilk → son konum)', 'süre')}`]);
  BO("Sabit süratle dönen dönme dolaptaki yolcu için", ['Sabit süratle dönen cismin hız BÜYÜKLÜĞÜ sabittir ama YÖNÜ sürekli değişir → ivmesi vardır (merkezcil).', 'Hız her an çembere teğet, merkezcil ivme her an merkeze doğrudur.'], [`${s('a', 'm')} = ${F(k2('v'), 'r')}`, `${s('F', 'm')} = m ${F(k2('v'), 'r')} (merkeze doğru)`]);
  O("İlk hızı 2 m/s olan arabanın ivme–zaman grafiği", ['a–t grafiğinde alan = hız değişimi (Δv)', `${s('v', 'son')} = ${s('v', '0')} + Δv`]);
  BO("Asansörde duran 50 kg'lık kişi için asansör sabit hızla", ['Asansör SABİT hızla gidiyorsa ivmesi sıfırdır; kişi dengededir. Tepki kuvveti, ivme olmadığı için ağırlığa eşittir (yön yukarı ya da aşağı fark etmez).'], ['sabit hız: a = 0 → N = m · g', 'yukarı ivme: N = m(g + a) · aşağı ivme: N = m(g − a)']);
  O("Aynı blok yaydan geri dönüp sürtünmeli bölgeyi tekrar", [`${s('E', 'son')} = ${s('E', 'ilk')} − ${s('W', 'sürtünme')}`, `${s('W', 'sürtünme')} = f · x`, 'Ep = m · g · h']);
  O("40 kg'lık yükü 3 m yüksekliğe 6 s'de sabit hızla", [verim, 'yararlı iş = m · g · h', `P = ${F('W', 't')}`]);
  for (const t of ["100 g 80 °C su ile 300 g 20 °C su karıştırılıyor", "80 °C'deki 200 g su ile 20 °C'deki 100 g su karıştırılıyor", "70 °C'deki 300 g su ile 10 °C'deki 100 g su karıştırılıyor", "20 °C'deki 200 g su ile 80 °C'deki 100 g su karıştırılıyor"]) O(t, [...QK, Td]);
  BO("Çaydanlıktaki 1 kg su ile bardaktaki 0,2 kg suyun ikisi de", ['Sıcaklık taneciklerin ORTALAMA hareket enerjisinin göstergesidir; madde miktarına bağlı değildir.', 'İç enerji taneciklerin TOPLAM enerjisidir; aynı sıcaklıkta kütlesi büyük olanın iç enerjisi büyüktür.'], ['sıcaklık: ortalama kinetik enerjinin ölçüsü', 'iç enerji: toplam enerji (kütleye bağlı)']);
  O("Aşağıdaki olayların hangisinde madde çevresine ısı verir", ['ısı VEREN hal değişimleri: donma, yoğuşma, kırağılaşma', 'ısı ALAN hal değişimleri: erime, buharlaşma, süblimleşme']);
  O("−20 °C'deki 100 g buzun tamamını 0 °C'de su yapmak", ['ısınma: Q = m · c · ΔT', 'erime: Q = m · L', `${s('Q', 'toplam')} = ${s('Q', '1')} + ${s('Q', '2')}`]);
  O("Aynı kaplarda K'deki su 6000 cal aldıysa", ['Q = m · c · ΔT', `ΔT = ${F('Q', 'm · c')}`]);
  O("Boyları eşit X ve Y çubukları eşit ısıtılınca", ['ΔL = L₀ · λ · ΔT', 'L₀ ve ΔT eşitse: ΔL ∝ λ']);
  O("−20 °C'deki 100 g buza verilen ısıya karşı sıcaklık grafiği", ['hal değişirken sıcaklık sabit kalır (grafikte yatay kısım)', 'erime: Q = m · L · ısınma: Q = m · c · ΔT']);
  BO("Kışın göllerin yüzeyden donması ve altta canlıların", ['Su 4 °C\'de en yoğundur: soğuyan yüzey suyu 4 °C\'ye kadar dibe çöker, daha soğuk su ve buz yüzeyde kalır.', 'Buzun özkütlesi sudan küçüktür → yüzer; yüzeydeki buz alttaki suyu yalıtır.'], ['su 4 °C\'de en yoğun', `${s('d', 'buz')} < ${s('d', 'su')} → buz yüzer`]);
  O("Özdeş +6q ve −2q yüklü küreler d uzaklıkta F kuvvetiyle", [`özdeş kürelerde: q′ = ${F(`${s('q', '1')} + ${s('q', '2')}`, '2')}`, `F = k ${F(`${s('q', '1')} ${s('q', '2')}`, k2('d'))}`]);
  O("Eşkenar üçgenin köşelerinde +q, +q ve −q yükleri var", ['zıt yükler çeker, aynı yükler iter', `F = k ${F(`${s('q', '1')} ${s('q', '2')}`, k2('d'))}`, 'eşit büyüklükte iki kuvvetin bileşkesi aradaki açının açıortayı yönündedir']);
  BO("Yüklü içi dolu metal kürenin yükü nerededir", ['İletkende fazla yükler birbirini iterek olabildiğince uzaklaşır → hepsi DIŞ YÜZEYE yerleşir.', 'Dengedeki iletkenin içinde elektrik alan sıfırdır.'], ['iletkende yük dış yüzeyde', 'iletkenin içinde E = 0']);
  O("Nötr iletken küreyi etki ile (+) yüklemek için doğru işlem", ['etkiyle yükleme sırası: çubuk yaklaştır → toprakla → toprağı kes → çubuğu uzaklaştır', 'küre, çubuğun yüküne ZIT yükle yüklenir']);
  O("12 V'luk üretece 6 Ω ve 3 Ω'luk dirençler paralel", [`${F('1', s('R', 'eş'))} = ${F('1', s('R', '1'))} + ${F('1', s('R', '2'))}`, `I = ${F('V', s('R', 'eş'))}`]);
  BO("Hangi karışım bir mıknatısla ayrıştırılabilir", ['Mıknatıs yalnız demir, nikel, kobalt gibi ferromanyetik maddeleri çeker; bakır, alüminyum, tahta, kum, tuz çekilmez.'], ['mıknatısın çektikleri: demir, nikel, kobalt (ve alaşımları)']);
  for (const t of ["Deniz seviyesinde (P0 = 76 cmHg) kapalı bir kaba bağlı açık uçlu", "Açık hava basıncının 76 cmHg olduğu yerde kapalı kaptaki gaza"]) O(t, [`${s('P', 'gaz')} = ${s('P', '0')} + h (gaz tarafındaki cıva aşağıda)`, `${s('P', 'gaz')} = ${s('P', '0')} − h (gaz tarafındaki cıva yukarıda)`]);
  O("Su dolu bardakta yüzen buz tamamen eriyince", ['yüzen: Fk = G → batan kısmın yerini tutan su = buzun ağırlığı kadar su', 'eriyen buzun suyu tam batan hacmi doldurur']);
  for (const t of ["Aralarındaki açı 60° olan 10 N'luk iki kuvvetin bileşkesi", "Büyüklükleri sabit iki kuvvet arasındaki açı 60°'den 120°'ye", "Eşit büyüklükteki iki kuvvetin bileşkesi sıfır ise"]) O(t, [kos, '|A − B| ≤ R ≤ A + B']);
  O("Akıntı 3 m/s ise kayık karşı kıyıda başlangıç noktasının", [`karşıya geçiş: t = ${F('nehir genişliği', s('v', 'dik'))}`, `sürüklenme: x = ${s('v', 'akıntı')} · t`]);
  O("Kayığın yere göre hızının büyüklüğü kaç m/s", [`${s('v', 'yere göre')} = ${s('v', 'suya göre')} + ${s('v', 'akıntı')} (vektörel)`, `dik iki hız: v = ${SQ(`${k2(s('v', '1'))} + ${k2(s('v', '2'))}`)}`]);
  O("30 m/s ile giden araba 6 m/s² ile fren yapıyor", [`durunca v = 0: ${k2(s('v', '0'))} = 2 a x`, vsec]);
  O("Hızı 10 m/s'den 30 m/s'ye 5 m/s² sabit ivmeyle", [vsec, `x = ${F(`${s('v', '0')} + v`, '2')} · t`]);
  O("20 m/s ile giden araba 5 m/s² ile fren yapıyor", [`durma süresi: t = ${F(s('v', '0'), 'a')} (sonra araba durur, geri gitmez)`, xat, vsec]);
  O("Hız–zaman grafiğinde yatay doğru görülen bir araba", ['v–t grafiğinde eğim = ivme', 'yatay doğru → eğim 0 → a = 0 (sabit hız)']);
  O("45 m yükseklikten 40 m/s hızla yatay atılan gülle", [`düşey: h = ${Y} g ${k2('t')}`, `yatay: x = ${s('v', '0')} · t`]);
  O("Aynı hızla 37° ve 53° ile atılan iki cismin menzilleri", [`menzil: x = ${F(`${k2(s('v', '0'))} · sin 2θ`, 'g')}`, 'tümler açılar (θ ve 90° − θ) aynı menzili verir']);
  for (const t of ["Aynı yükseklikten bir cisim yatay atılırken, özdeş başka", "45 m yükseklikten biri 20 m/s ile yatay atılıyor, diğeri serbest"]) O(t, [`düşey: h = ${Y} g ${k2('t')} (yatay hız düşmeyi etkilemez)`, `${s('v', 'y')} = g · t`]);
  O("Sürtünmesiz iki rampadan biri dik, biri yatık", [`m g h = ${Y} m ${k2('v')} → v = ${SQ('2 g h')}`, 'eğim yalnız süreyi değiştirir']);
  O("+4 μC'luk iki yük 6 m aralıklı. Tam orta noktada", [`E = k ${F('q', k2('d'))}`, 'zıt yönlü alanlar çıkarılır: E = E₁ − E₂']);
  O("+1 μC'luk yük +4 μC'luk yüke F kuvveti uyguluyorsa", ['etki = tepki: iki yük birbirine EŞİT büyüklükte, zıt yönlü kuvvet uygular', `F = k ${F(`${s('q', '1')} ${s('q', '2')}`, k2('d'))} (iki yük için aynı)`]);
  O("Tepe değeri 311 V olan alternatif gerilimin etkin", [`${s('V', 'etkin')} = ${F(s('V', 'max'), SQ('2'))}`]);
  BO("Güneş'te enerji hangi çekirdek tepkimesiyle", ['Füzyon: hafif çekirdeklerin (hidrojen) birleşip daha ağır çekirdek (helyum) oluşturmasıdır; kaybolan kütle enerjiye dönüşür.', 'Fisyon ise ağır çekirdeğin bölünmesidir (nükleer santraller).'], ['füzyon: hafif çekirdekler birleşir · fisyon: ağır çekirdek bölünür', 'E = Δm · c²']);
  O("Aşağıdakilerden hangisi Big Bang teorisini destekleyen", ['Big Bang kanıtları: gökadaların uzaklaşması (kırmızıya kayma, Hubble yasası)', 'kozmik mikrodalga arka plan ışıması', 'evrendeki hafif element (H, He) bolluğu']);
  BO("Temel hâldeki hidrojen atomuna 13 eV'luk foton", ['Atom fotonu ancak enerjisi iki düzey arasındaki farka TAM eşitse soğurur; değilse foton soğurulmadan geçer.', 'Elektronla çarpışmada ise elektron, düzey farkı kadarını verip kalanını üzerinde tutabilir.'], [`${s('E', 'n')} = −${F('13,6', k2('n'))} eV`, `soğurma şartı: ${s('E', 'foton')} = ${s('E', 'üst')} − ${s('E', 'alt')}`]);
  BO("Boş uzayda 0,8c hızla giden gemiye doğru Dünya'dan lazer", ['Özel göreliliğin 2. varsayımı: ışığın boşluktaki hızı bütün gözlemcilere göre AYNIDIR (c); kaynağın ya da gözlemcinin hızına bağlı değildir.'], ['ışık hızı her gözlemciye göre c']);
  O("Oda sıcaklığında çok iyi iletken olan bakır için", ['iletkende serbest elektronlar çoktur; sıcaklık artınca metalin direnci ARTAR', 'süper iletkenlik yalnız kritik sıcaklığın altında: direnç sıfır']);
  BO("500 K ve 300 K sıcaklıklar arasında çalışan bir ısı makinesinin", ['Hiçbir ısı makinesi aldığı ısının tamamını işe çeviremez; en yüksek verim (Carnot verimi) yalnız sıcak ve soğuk kaynağın KELVİN sıcaklıklarına bağlıdır.'], [`${s('η', 'max')} = 1 − ${F(s('T', 'soğuk'), s('T', 'sıcak'))} (T kelvin)`]);
  for (const t of ["Silisyuma fosfor gibi 5 değerlik elektronlu atomlar katılırsa", "Saf silisyuma az miktarda fosfor (5 değerlikli) katılırsa"]) O(t, ['5 değerlikli katkı (P, As) → n-tipi (fazla elektron)', '3 değerlikli katkı (B, Al) → p-tipi (hol)']);
  O("Aynı maddeden X (L, A), Y (2L, A), Z (L/2, 2A) telleri", [`R = ρ ${F('L', 'A')}`, 'aynı madde → ρ aynı: R ∝ ' + F('L', 'A')]);
  O("Kalın yaydan ince yaya geçen atmanın iletilen kısmının", [`v = ${SQ(F('F', 'μ'))} (μ: birim uzunluğun kütlesi)`, 'ince yayda μ küçük → hız büyük']);
  O("P noktasına +2 μC'luk yük konursa yüke etki eden kuvvet", ['F = q · E', `E = k ${F('q', k2('d'))}`]);
  O("Levhalar arasındaki 2 μC'luk yüke etki eden elektriksel kuvvet", ['F = q · E', `E = ${F('V', 'd')}`]);
  O("3 μC'luk yük 0,5 T'lık alana dik olarak 2000 m/s", ['F = q · v · B · sin θ (dik girişte sin 90° = 1)']);
})();
