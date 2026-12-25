// ================================================================
// hikaye_bilgi.js — HİKÂYE OYUNLARININ BİLGİ KAYDI (tek yerden)
//   Anahtar: oyunun adı ("OYUN 2 · PASLI TOP" → 'PASLI TOP').
//   nasil : "Teneke'ye sor"a ilk basışta söylenir: oyun NASIL OYNANIR (parmakla ne yapılır, ne olunca geçilir). Sonraki basışlar ipucudur.
//   bilgi : Notlar'a eklenen fizik bilgisi (yasa, formül, açı çizelgesi, sabit). Bölümün defter sayfası ve ipuçları Notlar'a kendiliğinden gelir.
//   Yeni oyun yazılınca buraya da satır eklenir. Cevabın sayısı yazılmaz.
// ================================================================
(function () {
  const HO = FZ.HO, F = HO.F, FM = HO.fm, B = HO.BILGI = {};
  /** Açı çizelgesi: açı geçen bütün oyunlarda */
  const ACI = `<b>Açıların değerleri</b><table><tr><th>açı</th><td>30°</td><td>37°</td><td>45°</td><td>53°</td><td>60°</td></tr><tr><th>sin</th><td>0,5</td><td>0,6</td><td>0,7</td><td>0,8</td><td>0,87</td></tr><tr><th>cos</th><td>0,87</td><td>0,8</td><td>0,7</td><td>0,6</td><td>0,5</td></tr><tr><th>tan</th><td>0,58</td><td>0,75</td><td>1</td><td>1,33</td><td>1,73</td></tr></table>`;
  const U3 = `<b>3–4–5 üçgeni:</b> dik kenarları 3 ve 4 birim olan dik üçgenin uzun kenarı 5 birimdir. Katları da olur: 6–8–10, 1,5–2–2,5. Açıları yaklaşık 37° ve 53°’dir.`;
  const y = (ad, nasil, ...bilgi) => { B[ad] = { nasil, bilgi }; };

  // ---------- TYT ----------
  y('KAPININ KİLİDİ', 'Masadaki ölçü aletlerinden birini parmağınızla tutup kapıdaki yuvaya sürükleyin. Yuvada yazan birimi ölçen alet oraya oturur. İki alet fazladır, masada kalır.', '<b>Yedi temel büyüklük ve aletleri:</b> uzunluk (metre): şerit metre · kütle (kilogram): eşit kollu terazi · zaman (saniye): kronometre · sıcaklık (kelvin): termometre · elektrik akımı (amper): ampermetre · ışık şiddeti (kandela): fotometre · madde miktarı (mol).');
  y('BİRİM TAŞLARI', 'Taşları tutup kesirlerin üstündeki ve altındaki boşluklara sürükleyin. Üç birim de doğru kurulunca kapı açılır.', `${FM(`hız = ${F('yer değiştirme', 'zaman')}`)} ${FM(`ivme = ${F('hız değişimi', 'zaman')}`)} ${FM('kuvvet = kütle · ivme')}`);
  y('OKLARLA YOL', 'Yeşil halkayı tutup sürükleyin; bıraktığınız yere bir ok çizilir. Okları uç uca ekleyip Teneke’yi yeşil kareye götürün.', 'Alınan yol skalerdir: bütün parçaların boyu toplanır. Yer değiştirme vektöreldir: başlangıçtan bitişe çizilen tek oktur.', U3);
  y('HER PARÇA YERİNE', 'Her parçayı tutup hangi alt dalın konusuysa onun kutusuna sürükleyin.', '<b>Alt dallar:</b> mekanik (hareket, kuvvet) · termodinamik (ısı) · elektromanyetizma · optik (ışık) · katıhâl (kristal, yarı iletken) · atom fiziği (atom, elektron) · nükleer fizik (çekirdek) · yüksek enerji ve plazma.');
  y('SANTRAL', 'Kabloların fişlerini tutup konuşan merkezin prizine sürükleyin.');
  y('İKİ SORULU KİLİT', 'Her taşı iki soruya göre doğru göze sürükleyin: temel mi türetilmiş mi, skaler mi vektörel mi?', '<b>Vektörel:</b> yer değiştirme, hız, ivme, kuvvet, momentum. <b>Skaler:</b> kütle, zaman, sıcaklık, alınan yol, sürat, enerji.');

  y('SİYAH KÜPLER', 'Küplerin üstünde kütlesi ve hacmi yazar. Kütleyi hacme bölün, çıkan sayı hangi gözde yazıyorsa küpü oraya sürükleyin. Bir küp hiçbir göze uymaz.', `${FM(`özkütle = ${F('kütle', 'hacim')}`)}`);
  y('SIVI KİLİDİ', 'Şişeleri tutup raflara sürükleyin: en alttaki sıvı 1. rafa, en üstteki 4. rafa.', 'Yaklaşık özkütleler (g/cm³): zeytinyağı 0,9 · su 1 · bal 1,4 · cıva 13,6. Karışmayan sıvılarda özkütlesi büyük olan altta kalır.');
  y('KIL GİBİ BORULAR', 'Kalın borudaki su yüksekliğini cetvelden okuyun. Kırmızı halkayı ince borunun yanında suyun çıkacağını düşündüğünüz yere sürükleyin, sonra “Boruyu daldır”a basın.', `Suyun kılcal boruda yükselmesi yarıçapla ters orantılıdır: ${FM('h · r = sabit')} Yarıçap kaçta birine inerse yükseklik o kadar kat artar. Cıva ise cama tutunmaz, boruda alçalır.`);
  y('TACIN SIRRI', 'Eksi ve artı düğmeleriyle altın ve gümüşün hacmini değiştirin. Levhadaki iki değer de (gram ve taşan su) taçınkiyle aynı olunca “Karşılaştır”a basın.', `Altının özkütlesi 19,3 g/cm³, gümüşünki 10,5 g/cm³. ${FM('kütle = özkütle · hacim')} Taşan suyun hacmi, batan cismin hacmine eşittir.`);

  y('KOLU BAS', '“Kola bas” düğmesine art arda dokunun, her basış sizi hızlandırır. Hızınızı ve süreyi göstergelerden izleyin; makasa trenle aynı anda varın.', `${FM('yol = hız · zaman')} Trenin makasa varma süresini bulun: kalan yolunu hızına bölün. Siz de o sürede başlangıçtan makasa kadar gideceksiniz.`);
  y('KIRILIR SANDIK', 'Parmağınızı sandığın üstüne koyup sağa kaydırın: ne kadar uzağa çekerseniz itme o kadar büyür. Sandık kımıldayınca itmeyi azaltın, hız sınırını aşmayın.', `${FM('f = k · N')} Yatay zeminde N = m · g. Duran cisme etkiyen en büyük sürtünme, kayarkenkinden biraz büyüktür. İtme, kayma sürtünmesine eşitse hız sabit kalır; büyükse cisim hızlanır.`);
  y('ÖRTÜYÜ ÇEK', 'Örtünün sağ ucunu tutup parmağınızı sağa doğru çekin. Hızınızı göstergeden görürsünüz; masadakiler düşerse yeniden deneyin.', `<b>Eylemsizlik:</b> duran cisim durmak ister. Örtünün tabağa verdiği sürtünme kuvveti sabittir; tabağın kazandığı hız bu kuvvetin etkime <b>süresine</b> bağlıdır: ${FM('F · Δt = m · Δv')}`);
  y('FREN!', '“Treni sal”a basın. Tren, durma yolu kadar uzaktaki tabelaya gelince “Fren”e basılı tutun; bırakırsanız fren kalkar.', `${FM(`a = ${F('F', 'm')}`)} ${FM(`durma yolu = ${F('v²', '2 · a')}`)} Tabelalar DUR çizgisine kaç metre kaldığını yazar.`);

  y('GÜLLE SARKACI', 'Gülleyi tutup yukarı çekin; h etiketi yüksekliği yazar. Hesapladığınız yükseklikte “Bırak”a basın.', `${FM(`m · g · h = ${F('1', '2')} m · v²`)} Kütle iki yanda da olduğu için sadeleşir.`);
  y('ÜÇ BALON', 'Kırmızı kolu aşağı çekin; x yayın sıkışmasını, h balonun yüksekliğini yazar. “Bırak”a basın. Üç balon sırayla gelir.', `${FM(`${F('1', '2')} k · x² = m · g · h`)} x metre cinsinden yazılır: 10 cm = 0,1 m.`);
  y('HALI USTASI', 'Halının ucunu sürükleyip boyunu (d) ayarlayın, sonra sandığı bırakın. Sandık halının tam ucunda durmalı.', `Baştaki potansiyel enerjinin hepsi halıda ısıya döner: ${FM('m · g · h = f · d')}`);
  y('KOL GÜCÜ', 'Düğmeye eşit aralıklarla art arda dokunun: hızlı dokununca güç artar. Güç gereken değerde sabit kalınca yükü bağlayın ve aynı tempoyu sürdürün.', `${FM(`yararlı güç = ${F('m · g · h', 't')}`)} ${FM(`verim = ${F('yararlı güç', 'verilen güç')}`)}`);

  y('ÜÇ TERMOMETRE', 'Kelvin ve Fahrenheit göstergelerini eksi ve artı ile değiştirin. Üçü de aynı sıcaklığı gösterince “Karşılaştır”a basın.', `${FM('K = °C + 273')} ${FM(`°F = ${F('9', '5')} · °C + 32`)}`);
  y('İKİ MUSLUK', 'Sıcak ve soğuk musluklara basılı tutup kaba su doldurun; kaptaki miktarı izleyin. Fazla akarsa “Boşalt”a basın. Olunca “Fidelere ver”.', `Sıcak suyun verdiği ısı, soğuk suyun aldığı ısıya eşittir: ${FM('m₁ · c · Δt₁ = m₂ · c · Δt₂')} İkisi de su olduğundan c sadeleşir.`);
  y('SICAK HAVA BALONU', '“Ateşle”ye basılı tutunca hava ısınır, balon biraz sonra yükselir; bırakınca soğur ve alçalır. Halkaya varmadan önce davranın.', 'Isınan hava genleşir, özkütlesi azalır; kaldırma kuvveti ağırlığı aşınca balon yükselir.');
  y('UZAYAN ÇUBUK', 'Ocağı tutup çubuğun altına sürükleyin. Levhadaki uzama istenene yaklaşınca ocağı geri çekin; çubuk soğudukça kısalır, gerekirse yeniden yaklaştırın.', `${FM('ΔL = L₀ · α · Δt')} L₀ ilk boy, α uzama katsayısı, Δt sıcaklık artışıdır.`);

  y('YÜK DOLABI', 'Her eşyayı tutup dolaplardan birine sürükleyin. Biri nötrdür, masada kalır.', 'Cam ile ipek sürtünürse cam elektron verir, ipek alır. Ebonit ile yün sürtünürse yün verir, ebonit alır. Elektron veren (+), alan (−) yüklenir.');
  y('DÖRT KÜRE', 'Kürelerin yükü altında yazar. İkisini tutup ortadaki iki ayağa koyun; dokununca yükleri paylaşırlar.', `Eş iki küre dokununca toplam yük eşit bölünür: ${FM(`son yük = ${F('q₁ + q₂', '2')}`)}`);
  y('DOKUNMADAN YÜKLE', 'Çubuğu tutup küreye yaklaştırın ya da uzaklaştırın. Toprak teli düğmesiyle teli takıp çıkarın. Sıra önemlidir.', '<b>Etki ile elektriklenme:</b> yaklaşan (−) çubuk küredeki elektronları iter. Toprak teli elektronların gidebileceği yoldur. Tel çıkınca yük kürede hapsolur.');
  y('PARATONER', 'Parçaları tutup kuledeki üç yere sürükleyin: tepe, duvar boyu ve toprağın içi. İki parça işe yaramaz.', 'Sivri uçlarda yük yoğunluğu büyüktür. Metal iletkendir; tahta ve naylon yalıtkandır. Geniş metal levha yükü toprağa kolay yayar.');

  y('DEVREYİ KUR', 'Parçaları tutup panodaki boşluklara sürükleyin. Halka kapanınca lamba yanar.', 'Akım yalnız <b>kapalı</b> devrede geçer. Bakır iletken; plastik ve pamuk yalıtkandır.');
  y('TERS PİLLER', 'Bir pile dokununca ters döner. Direnç düğmesi direnci değiştirir. Hepsi hazır olunca “Çalıştır”a basın.', `Aynı yönde seri bağlı pillerin gerilimleri toplanır, ters pil çıkarılır. ${FM(`I = ${F('V', 'R')}`)} ${FM('P = V · I')}`);
  y('TELLERİ ÇEK', 'Bir bağlantı ucuna dokunup parmağınızı kaldırmadan öteki uca çekin: tel oluşur. Yanlış teli “Telleri sök” ile kaldırın.', '<b>Paralel</b> bağlı lambaların her birine kaynağın geriliminin tamamı düşer; biri sökülünce öteki yanar. <b>Seri</b> bağlıda gerilim paylaşılır.');
  y('ELEKTROMIKNATIS SAR', 'Demirin üstünde parmağınızı yukarı–aşağı gezdirin: her gidişte tel sarılır. Akımı düğmeyle artırın, sonra mıknatısı çalıştırın.', `Mıknatısın gücü ${FM('akım · sarım sayısı')} ile artar. Akım sigortanın sınırını geçerse sigorta atar.`);

  y('İNCE BUZ', 'Tahtayı sağ ucundan tutup uzatın ya da kısaltın; alanı göstergede yazar. Hazır olunca “Buza çık”.', `${FM(`P = ${F('F', 'S')}`)} Alanı m² bulursunuz: 1 m² = 10 000 cm².`);
  y('DALGIÇ ÇANI', 'Çanı parmağınızla aşağı indirin; derinliği göstergede okuyun. Doğru derinlikte projektörü yakın.', `${FM('P = h · d · g')}`);
  y('SU CENDERESİ', '“Koy” her basışta 100 N ekler, “Al” geri alır. Hazır olunca vanayı açın.', `Sıvı, basıncı her yöne aynen iletir (Pascal): ${FM(`${F('F₁', 'S₁')} = ${F('F₂', 'S₂')}`)}`);
  y('ASKIDA KAL', '“Hava bas” tanktan su atar, denizaltı hafifler; “Su al” ağırlaştırır. Levhadaki kütleyi izleyin ve denizaltıyı yeşil çizgilerin arasında tutun.', `Askıda kalma koşulu: ${FM('kaldırma kuvveti = ağırlık')} ${FM('F = V · d · g')} ${FM('G = (boş kütle + sudaki kütle) · g')}`);

  y('DALGA RİTMİ', 'Suya 5 kez, hep eşit aralıkla dokunun. Kronometre iki vuruş arasındaki süreyi ölçmenize yardım eder.', `${FM('λ = v · T')} λ iki tepe arası uzaklık, T iki vuruş arası süredir.`);
  y('DENİZ DİBİNİ TARA', 'Sonarı sağa–sola sürükleyip “Ses gönder”e basın; yankı süresi yazılır. Süresi doğru olan yerde kancayı salın.', `Ses gidip geri gelir: ${FM('2 · derinlik = v · t')}`);
  y('SES KİLİDİ', '“Çalgıyı değiştir” ile başka dalga biçimleri seçin, “Çal ve dene” ile gri dalgayla karşılaştırın.', 'Frekans artınca dalgalar sıklaşır, ses <b>incelir</b>. Genlik (tepe yüksekliği) büyüyünce ses <b>gürleşir</b>.');
  y('ÇANIN RİTMİ', 'İpi tutup aşağı çekin, bırakın; çan tam geri dönerken yeniden çekin. Levhada çanın kendi salınım süresi yazar, ona uyun.', '<b>Rezonans:</b> kendi frekansıyla aynı ritimde verilen küçük itmeler salınımı büyütür.');

  y('KAÇAN KRİSTAL', 'Aynayı parmağınızla çevirin; yeşil ışını gezen kristalin üstünde tutun. Gösterge dolana kadar izleyin.', 'Gelme açısı yansıma açısına eşittir. Ayna θ kadar dönerse yansıyan ışın <b>2θ</b> döner; bu yüzden aynayı az çevirin.');
  y('SUDAKİ KRİSTAL', 'Feneri parmağınızla çevirin, “Işığı yak”a basın. Işın kristalin önüne ya da arkasına düşerse eğimi biraz değiştirin.', 'Işık havadan suya geçerken yavaşlar ve <b>normale yaklaşır</b>; yani su içinde daha dik iner.');
  y('KAYAN MERCEK', 'İkinci merceği ray üstünde sürükleyin; ışınlar sağda paralel olunca bırakın.', `Paralel gelen ışınlar odakta toplanır; odaktan gelen ışınlar mercekten paralel çıkar. Bu yüzden iki merceğin odakları aynı noktada olmalıdır: ${FM('aradaki uzaklık = f₁ + f₂')}`);
  y('RENK YARIŞI', 'Duvardaki yuvarlağın rengine bakın; kırmızı, yeşil, mavi ışıkları açıp kapatarak ortadaki karışımı o renge getirin.', '<b>Işıkta:</b> kırmızı + yeşil = sarı · kırmızı + mavi = magenta · yeşil + mavi = cyan · üçü birden = beyaz.');

  // ---------- AYT ----------
  y('KORSAN HARİTASI', 'Oku eklemek için harfine dokunun; ikinci dokunuş oku ters çevirir, üçüncüsü kaldırır. Okların ucu kırmızı çarpıya gelince “Yürü”ye basın.', 'Parantezdeki ilk sayı sağa (+) ya da sola (−), ikinci sayı yukarı (+) ya da aşağı (−) kaç metre gidildiğidir. Bileşenler ayrı ayrı toplanır.');
  y('İKİ VİNÇ', 'Vinçleri topuzlarından tutup açılarını değiştirin; açılar etikette yazar. Hazır olunca “Çek”.', `${FM('40 · sin α = 30 · sin β')} kızağa dik bileşenler birbirini götürsün diye.`, U3, ACI);
  y('KİLİTLİ KAPAK', 'Makaraları topuzlarından tutup birbirinden uzaklaştırın ya da yaklaştırın. İpin düşeyle yaptığı açı (θ) ve makaranın ortaya uzaklığı (x) etikette yazar. Sonra “Gerilmeyi ölç”.', `${FM(`cos θ = ${F('G', '2 · T')}`)} ${FM(`sin θ = ${F('x', 'ip boyu')}`)}`, ACI, U3);
  y('NEHİR POSTASI', 'Mavi okun ucunu tutup kayığın burnunu çevirin; açı etikette yazar. “Kürek çek”e basınca kayığın gerçek yolunu görürsünüz.', `${FM('v(kayık) · sin α = v(akıntı)')} α, burnun karşı kıyı doğrultusundan akıntıya karşı döndüğü açıdır.`, ACI, U3);
  y('ŞEMSİYE AÇISI', 'Şemsiyeyi topuzundan tutup eğin; açı etikette yazar. “Yola çık”a basınca ıslanıp ıslanmadığınızı görürsünüz.', `${FM(`tan α = ${F('v(araba)', 'v(yağmur)')}`)} α, sapın düşeyle yaptığı açıdır.`, ACI);
  y('HAREKET HÂLİNDE TESLİMAT', 'Drezinin hızını düğmelerle seçin, “Yola çık”a basın. 6. saniyede trenin kapısının tam yanında olmalısınız.', `${FM(`bağıl hız = ${F('aradaki uzaklık', 'süre')}`)} Aynı yönde gidenlerin bağıl hızı, hızlarının farkıdır.`);
  y('BASKÜL TESTİ', 'Kolu yukarı ya da aşağı çekip ivmeyi seçin, “Asansörü çalıştır”a basın. Önce büyük, sonra küçük tartı değeri istenir.', `${FM('N − m · g = m · a')} İvme yukarıysa a (+), aşağıysa (−) alınır.`);
  y('RAMPADAKİ KASA', 'Halatın kuvvetini eksi ve artı ile seçin, “Vinci çalıştır”a basın. Hız sabit kalmalı.', `${FM('F = m · g · sin θ + k · m · g · cos θ')} Sabit hızda net kuvvet sıfırdır.`, ACI);
  y('KARŞI AĞIRLIK', 'Disk takıp çıkararak karşı ağırlığı değiştirin, “Serbest bırak”a basın. Süreyi levhadan okuyun.', `${FM(`h = ${F('1', '2')} a · t²`)} ${FM('M · g − m · g = (M + m) · a')}`);
  y('HIZ GRAFİĞİNİ ÇİZ', 'Grafikteki iki kırmızı köşeyi sürükleyin: ilki hızlanmanın bittiği, ikincisi yavaşlamanın başladığı andır. “Aracı yolla” ile deneyin.', 'Hız–zaman grafiğinde <b>altta kalan alan</b> alınan yolu, <b>eğim</b> ivmeyi verir.', `Yamuğun alanı: ${FM(`${F('(alt taban + üst taban) · yükseklik', '2')}`)}`);
  y('KALKIŞ PİSTİ', 'İvmeyi 0,5’er değiştirip “Kalkış”a basın.', `${FM('v² = 2 · a · x')} (duruştan başlayan araç için)`);
  y('TAM ÇİZGİDE FREN', '“Yola çık”a basın. Araç, durma yolu kadar uzaktaki levhaya gelince FREN’e basın. Levhalar çizgiye kalan metreyi yazar.', `${FM(`durma yolu = ${F('v²', '2 · a')}`)}`);
  y('DÜŞEN KRİSTAL', 'Teneke sepetle sabit hızla yürür. Yerdeki cetvelden sepetin halkaya kaç metre kaldığını okuyun ve tam o anda “Bırak”a basın. Kaçırırsanız Teneke baştan yürür.', `Düşme süresi: ${FM(`h = ${F('1', '2')} g · t²`)} Bu sürede sepetin aldığı yol: ${FM('x = v · t')}`);
  y('PASLI TOP', 'Namluyu tutup yukarı–aşağı çevirin (θ etikette), barutla çıkış hızını seçin, “Ateş!”e basın. Turuncu iz son atışı gösterir: üstünden geçtiyse açıyı azaltın, altında kaldıysa artırın. Önce makara, sonra kapı vurulur.', `${FM('x = v · cos θ · t')} ${FM(`y = v · sin θ · t − ${F('1', '2')} g · t²`)} y, namlunun ağzından yukarı ölçülür.`, `En uzağa giden atış 45°’dir: ${FM(`x(en çok) = ${F('v²', 'g')}`)}`, ACI);
  y('SURDAN SAMANA', '“Koş”a basılı tutunca hız artar, “Yavaşla” azaltır. İki düğmeyi de bırakınca hız sabit kalır ve kahraman kenara koşup atlar.', `${FM(`h = ${F('1', '2')} g · t²`)} ${FM(`v = ${F('x', 't')}`)}`);
  y('DEV SAPAN', 'Keseyi geriye ve aşağıya çekin: yatay çekiş v<sub>x</sub>’i, düşey çekiş v<sub>y</sub>’yi büyütür. İki değeri de etiketten okuyup “Bırak”a basın.', `Tepe noktasında düşey hız sıfırdır: ${FM('v(y)² = 2 · g · h')} ${FM(`t = ${F('v(y)', 'g')}`)} ${FM('x = v(x) · t')}`);
  y('BUZDA ÇARESİZ', 'Oku ucundan çekip topun atış hızını ayarlayın, “Topu at”a basın.', `${FM('m(top) · v(top) = m(Teneke) · v(Teneke)')} ${FM(`v = ${F('yol', 'süre')}`)}`);
  y('KENETLENME', 'Kırmızı kızağın hızını seçin, “Kaydır”a basın.', `Yapışınca duracaklarsa toplam momentum sıfırdır: ${FM('m₁ · v₁ = m₂ · v₂')}`);
  y('CAM KUPA', 'Minder koyup alın, “Kupa gelsin”e basın.', `${FM(`F · x = ${F('1', '2')} m · v²`)} x, minderlerin toplam ezilme yoludur.`);
  y('BUZLU VADİ', 'Tepeyi topuzundan tutup yüksekliği ayarlayın, kızağı bırakın.', `${FM('m · g · h₁ = m · g · h₂ + F(s) · x')}`);
  y('YAYLI İNİŞ', 'Yayın sertliğini (k) seçin, paketi bırakın.', `Paket yay sıkışırken de alçalır: ${FM(`m · g · (h + x) = ${F('1', '2')} k · x²`)}`);
  y('TELESKİ MOTORU', 'Motorun gücünü seçin, “Çek”e basın.', `Sabit hızda ${FM('F = m · g · sin θ + F(s)')} ${FM('P(yararlı) = F · v')} ${FM(`verim = ${F('P(yararlı)', 'P(motor)')}`)}`, ACI);
  y('DEV TAHTEREVALLİ', 'Teneke’yi tahta üstünde sürükleyin; desteğe uzaklığı (d) etikette yazar. “Desteği çek”e basın.', `${FM('m₁ · g · d₁ = m₂ · g · d₂')}`);
  y('DEV CIVATA', 'Pirinç halkayı anahtar boyunca sürükleyin; cıvataya uzaklığı (d) etikette yazar. “Çek”e basın.', `${FM('tork = F · d · sin θ')}`, ACI);
  y('KALASIN UCU', 'Teneke’yi sürükleyin; desteğin dışına uzaklığı (d) etikette yazar. “Zile uzan”a basın.', 'Kalasın ağırlığı tam ortasındadır. Devrilme sınırında sağ desteğe göre torklar eşittir ve sol destek boşa çıkar.', `${FM('G(kalas) · a = G(Teneke) · d')} a, kalasın ortasının sağ desteğe uzaklığıdır.`);
  y('ÇEKÜL İPİ', '“Başka delikten as” ile levhanın asıldığı deliği değiştirin, her seferinde “Çizgi çek”. İki çizginin kesiştiği yere sarı işareti sürükleyin, “Merkez burası”na basın.', 'Asılı cismin ağırlık merkezi hep asıldığı noktanın tam altındadır.');
  y('BOŞLUKTA DURAN TAŞLAR', 'Taşları sağa–sola sürükleyin; altındakine göre taşması yazar. Hazır olunca “Elini çek”.', 'Üstteki taşların ortak ağırlık merkezi, alttaki taşın kenarını geçmezse devrilmez.', `Üstten başlayarak en büyük taşmalar taş boyunun ${F('1', '2')}, ${F('1', '4')}, ${F('1', '6')}, ${F('1', '8')} katıdır.`);
  y('UÇAN BALIKLAR', 'Çubuğu sürükleyip halkanın yerini seçin; yeri etikette yazar. “Asılı bırak”a basın.', `${FM(`x = ${F('m₁ · x₁ + m₂ · x₂ + m₃ · x₃', 'm₁ + m₂ + m₃')}`)}`);
  y('YOLDAKİ KAYA', 'Takozu sırığın altında sürükleyin; iki kolun boyu etikette yazar. “Sırığa bas”a basın.', `${FM('yük · yük kolu = kuvvet · kuvvet kolu')} İki kolun toplamı sırığın boyudur.`);
  y('RAMPA', 'Rampanın ucunu topuzundan sürükleyip boyunu (L) değiştirin, “Çekin”e basın.', `${FM('F · L = G · h')}`);
  y('ALTIN MÜHÜR', 'Kolun ucundaki sarı topuzu çekip boyunu (R) ayarlayın, “Çevir”e basın.', `${FM('F · R = G · r')} R kolun boyu, r silindirin yarıçapı.`);
  y('KAÇ TUR?', 'Tur sayısını seçip “Çevir”e basın.', `Bir turda ip, silindirin çevresi kadar sarılır: ${FM('h = n · 2 · π · r')}`);
  y('HAVADA DURAN POLEN', 'Poleni yukarı–aşağı sürükleyin; uzaklık (d) etikette yazar. “Bırak”a basın.', `${FM(`k · ${F('q₁ · q₂', 'd²')} = G`)}`);
  y('SAKİN NOKTA', 'Arıyı cetvel boyunca sürükleyin, “Arıyı bırak”a basın.', `İki alan eşit büyüklükte ve zıt yönlü olmalı: ${FM(`${F('q₁', 'd₁²')} = ${F('q₂', 'd₂²')}`)}`);
  y('ASILI POLEN', '“Yönü çevir” ile alanın yönünü, eksi–artı ile şiddetini seçin, “Poleni bırak”a basın.', `${FM('q · E = G')} (−) yüke etkiyen kuvvet alana <b>ters</b> yöndedir. 1 kN/C = 1000 N/C, 1 nC = 10⁻⁹ C.`);
  y('EŞ YÜKSEKLİK YOLU', 'Aracı tutup yavaşça sürün; göstergedeki voltu hep 6 V’a yakın tutun. Volt yükselirse yükten uzaklaşın, düşerse yaklaşın.', `Eş potansiyel eğrisi üzerinde giden yüke elektrik kuvveti <b>iş yapmaz</b>: ${FM('W = q · ΔV')}`);
  y('SIFIR RAKIM', 'Sarı ve yeşil topuzu cetvel boyunca sürükleyin, “Ölç”e basın.', `${FM(`V = k · ${F('q', 'd')}`)} Toplam sıfırsa ${FM(`${F('q₁', 'd₁')} = ${F('q₂', 'd₂')}`)} (yüklerin işaretsiz değerleri)`);
  y('GÖRÜNMEZ TEPE', 'Fırlatma enerjisini seçin, “Fırlat”a basın.', `${FM('kinetik enerji = q · V')} 1 µC = 10⁻⁶ C, 1 J = 1000 mJ.`);
  y('MÜREKKEP DAMLASI', 'Gerilimi seçip “Damlat”a basın; sapmayı ekrandan okuyun.', `${FM(`E = ${F('V', 'd')}`)} ${FM(`a = ${F('q · E', 'm')}`)} ${FM(`t = ${F('levha boyu', 'hız')}`)} ${FM(`sapma = ${F('1', '2')} a · t²`)}`);
  y('FLAŞIN SIĞACI', 'Alan, aralık ve yalıtkan kutularına dokunarak değiştirin; “Ölç” sığayı gösterir. Ölçme hakkı sınırlıdır, önce hesaplayın.', `${FM(`C = ε · ${F('A', 'd')}`)} Alan ve yalıtkanın katsayısı kaç kat artarsa sığa o kadar artar; aralık yarıya inerse sığa iki katına çıkar.`);
  y('FLAŞ', 'Sığaç sayısını ve gerilimi seçin, “Çek”e basın.', `Paralel sığaçların sığaları toplanır. ${FM(`E = ${F('1', '2')} C · V²`)} 100 µF = 10⁻⁴ F.`);
  y('KOPAN KABLO', 'Ölçeri parmağınızla toprağın üstünde gezdirin. Değerin en büyük olduğu çizgi kablonun üstüdür; o çizgi boyunca ilerleyin, değer yarıya inince durun. Sonra derinliği seçip “Kaz”a basın.', `Uzun düz telin alanı: ${FM(`B = ${F('2 · k · I', 'd')}`)} buradan ${FM(`d = ${F('2 · k · I', 'B')}`)}`, 'k = 10⁻⁷ N/A², I = 60 A. 1 µT = 10⁻⁶ T.', 'Kopuk uçta telin yarısı eksiktir; bu yüzden tam ucun üstünde alan, uzun telinkinin <b>yarısıdır</b>. Derinlik hesabında yarısını değil, kablonun üstündeki en büyük değeri kullanın.', 'Ölçerin iğnesi alan yönünü, yani kabloya <b>dik</b> yönü gösterir.');
  y('KUTUP DANSI', 'Trenin kırmızı N mıknatısını izleyin. Mıknatıs bir bobinle aynı hizaya geldiği anda “Kutupları değiştir”e basın.', '<b>Zıt kutuplar çeker, aynı kutuplar iter.</b> Trenin mıknatısı N olduğuna göre öndeki bobin S, arkadaki N olmalı.', 'Bobinden geçen akımın yönü değişince kutupları da yer değiştirir. Trenin arkasında kalan S, treni geri çekmeye başlar; bu yüzden tam geçerken değiştirilir.', `${FM('54 km/h = 15 m/s')} Bobinler 10 m aralıklıdır; tren hızlandıkça iki basış arası kısalır.`);
  y('GÖRÜNMEZ FREN', '“Yaklaştır”ı basılı tutunca kademe artar, “Uzaklaştır”la azalır. Yavaşlamayı 3 m/s²’nin altında tutup peron ortasında durun.', `${FM('a = 0,05 · kademe · v')} Fren, hızla doğru orantılıdır: tren yavaşladıkça zayıflar.`, `3 m/s² için kademe: 20 m/s’de 3, 10 m/s’de 6, 6 m/s’de 10. Durma yolu: ${FM(`x = ${F('v²', '2 · a')}`)}`, 'Mıknatıs metal rayın üstünden geçerken rayda <b>girdap akımı</b> oluşur. Lenz yasasına göre bu akım harekete karşı koyar.');
  y('HAVADA DURAN VAGON', '“Yönü çevir” ile akımın yönünü, eksi–artı ile şiddetini seçin, “Akımı ver”.', `${FM('B · I · L = G')}`, '<b>Sağ el kuralı:</b> dört parmak alanın (B) yönünde, başparmak akımın yönünde tutulur; avuç içi kuvvetin yönünü gösterir.');
  y('PARÇACIK SÜZGECİ', 'Manyetik alanı seçin, “Parçacığı gönder”e basın. Yarım çemberin çapı, girişten kaba olan uzaklıktır.', `${FM(`r = ${F('m · v', 'q · B')}`)} Yarım çember çizince uzaklık 2 · r olur.`);
  y('PİLSİZ IŞIKLAR', 'Mıknatısı parmağınızla bobine itin, sonra geri çekin. Yavaş hareket lambayı yakmaz, hızlı davranın.', 'Akım yalnız bobinden geçen manyetik akı <b>değişirken</b> oluşur; yönü bu değişime karşı koyacak biçimdedir (Lenz). İtme ve çekme zıt yönlü akım verir.');
  y('DALGA GİBİ AKIM', 'Dalganın ilk tepesini sürükleyin: yukarı–aşağı gerilimin en büyük değerini, sağa–sola periyodu değiştirir. Sonra “Bağla”.', `${FM(`V(etkin) = ${F('V(en büyük)', '√2')}`)} ${FM(`T = ${F('1', 'f')}`)} İlk tepe, periyodun dörtte birinde olur.`);
  y('TRAFO SARIMI', '“Sar”a basılı tutun, sarım sayısı artar; fazla olursa “Çöz”. Sonra “Gerilim ver”.', `${FM(`${F('V₁', 'V₂')} = ${F('N₁', 'N₂')}`)}`);
  y('DAĞIN ÖBÜR YANI', 'Hat gerilimini seçip şalteri kaldırın.', `${FM('P(kayıp) = I² · R')} ${FM('P(taşınan) = V · I')}`);
  y('YUVARLANMA YARIŞI', 'Her cismin sırasını düğmesine dokunarak seçin, “Bırak”a basın.', `Eylemsizlik momentleri: halka m · r², silindir ${F('1', '2')} m · r², küre ${F('2', '5')} m · r². Dönmeye çok enerji harcayan cisim yavaş iner.`);
  y('DÖNEN TABURE', 'Kol açıklığını seçin, “Kollarını çek”e basın.', `${FM('I₁ · ω₁ = I₂ · ω₂')} ${FM('I = I(tabure) + 2 · m · r²')}`);
  y('USTANIN VAZOSU', 'Sürtünme kuvvetini seçin, “Frene bas”a basın.', `${FM(`α = ${F('ω', 't')}`)} ${FM('F · r = I · α')}`);
  y('KAYIP UYDU', 'Uydunun hızını seçin, “Fırlat”a basın.', `${FM(`v = √${F('G · M', 'r')}`)} Uzaklık 4 katına çıkarsa hız kaçta birine iner, karekökünü düşünün.`);
  y('EŞİT PAY', 'Sarı dilimin ucunu topuzundan sürükleyin; mavi dilimle aynı sayıda kare kaplasın. “Yıldızı yürüt”e basın.', 'Kepler’in 2. yasası: gezegeni yıldıza bağlayan çizgi eşit sürede <b>eşit alan</b> tarar. Yıldıza yakınken hızlı gider.');
  y('PİRİNÇ GÖKYÜZÜ', 'Periyodu (yıl) seçip makineyi çalıştırın.', `${FM(`${F('T²', 'r³')} = sabit`)} Dünya için T = 1 yıl, r = 1 birimdir.`);
  y('MÜZİK KUTUSU', '“Hızlandır” ve “Yavaşlat” ile atın hızını ayarlayın, sonra “Müziği aç”.', `${FM(`v = ${F('2 · π · r', 'T')}`)}`);
  y('PİRİNÇ HALKALAR', '“Hızlandır” ile merkezcil ivmeyi artırın; koltuklar açılır. Açı, sıradaki halkanın yazdığı açıya eşitken ve halkanın önünden geçerken “Kap!”a basın.', `${FM(`tan θ = ${F('a', 'g')}`)}`, ACI);
  y('KÖR FREN', 'Tartının gösterdiği değeri izleyin, en büyük olduğu anda “Freni çek!”e basın.', `Çemberin en altında merkez yukarıdadır: ${FM(`N − m · g = ${F('m · v²', 'r')}`)} En tepede ise ${FM(`m · g − N = ${F('m · v²', 'r')}`)}`);
  y('KARA DÖNGÜ', 'Treni yokuşta tutup sürükleyin; h etikette yazar. “Treni bırak”a basın. Az yükselirse döngüde raydan ayrılır, çok yükselirse istasyonda duramaz.', `Tepede ayrılma sınırı: ${FM('v² = g · r')} Enerji korunur: ${FM(`g · h = g · h(tepe) + ${F('1', '2')} v²`)}`, 'İstasyon freni treni en çok 22 m’den bırakılmışsa durdurur.');
  y('SARKACIN BOYU', 'Topuzu yukarı–aşağı sürükleyip boyu (L) değiştirin, “Salla”ya basın.', `${FM(`T = 2 · π · √${F('L', 'g')}`)}`);
  y('ÇANIN YAYI', 'Asılı kütleyi seçin, “Bırak”a basın.', `${FM(`T = 2 · π · √${F('m', 'k')}`)}`);
  y('ON İKİ VURUŞ', 'Araba salınırken sorulan an geldiğinde düğmeye basın. Mandallar sırayla başka anları sorar.', 'Denge noktasında hız ve kinetik enerji en büyük, ivme sıfırdır. Uçlarda hız sıfır; ivme, kuvvet ve yaydaki enerji en büyüktür.');
  y('SALLANMAYAN ÖRDEK', 'Ördeği sürükleyin; iki kaynağa uzaklığı etiketlerde yazar. Farkı doğru olan yerde “Uyu bakalım”a basın.', `Sönüm (düğüm) noktası: ${FM(`yol farkı = (n + ${F('1', '2')}) · λ`)} n = 0, 1, 2…`);
  y('DAR GEÇİT', 'Frekansı seçin, “Ördeklere bak”a basın.', `${FM('v = λ · f')}`);
  y('HIZLI BOT', 'Botun hızını seçin, “Botu sür”e basın.', `Kaynak hareketliyken öndeki dalga boyu kısalır: ${FM(`λ(ön) = ${F('v(dalga) − v(bot)', 'f')}`)}`);
  y('KEMİĞİN YAŞI', 'Topuzu eğri üzerinde sürükleyin; yaş yazılır. “Müzeye bildir”e basın.', `Her yarı ömürde kalan yarıya iner: ${F('1', '2')} → ${F('1', '4')} → ${F('1', '8')}. ${FM('yaş = yarı ömür sayısı · yarı ömür')}`);
  y('RENKLİ GAZ', 'Başlangıç ve bitiş basamağını (n) dokunarak seçin, “Atla”ya basın. İkinci kilit başka renk ister.', `Foton enerjisi iki basamağın farkıdır. Hidrojenin basamakları (eV): n = 1: −13,6 · n = 2: −3,4 · n = 3: −1,51 · n = 4: −0,85. ${FM('E(foton) = E(üst) − E(alt)')}`);
  y('IŞIYAN TAŞLAR', 'Kalkanları tutup yerlerini değiştirin, “Işınları aç”a basın.', 'Alfa en az, gama en çok içe işler: alfayı kâğıt, betayı ince alüminyum, gamayı kalın kurşun durdurur.');
  y('İNATÇI ELEKTRONLAR', 'Parlaklığa ve dalga boyuna dokunarak değiştirin, “Ölç”e basın.', `${FM(`E(foton) = ${F('1240', 'λ')}`)} (λ nm, E eV) ${FM('E(kinetik) = E(foton) − bağlanma enerjisi')} Parlaklık elektronun <b>sayısını</b> artırır, enerjisini değiştirmez.`);
  y('FREN GERİLİMİ', 'Sürgüyü sürükleyip ters gerilimi artırın. Elektronların ulaşamadığı ilk değerde “Bu kadar yeter”.', `${FM('e · V(durdurma) = E(foton) − bağlanma enerjisi')}`);
  y('YILDIZ TERMOMETRESİ', 'Eğrinin tepesini sağa–sola sürükleyin, “Eğri bu”ya basın.', `${FM(`λ(tepe) = ${F('3 000 000', 'T')}`)} (nm ve kelvin) Sıcak yıldız mavi, soğuk yıldız kırmızı görünür.`);
  y('YUTULAN SOMUN', 'Mavi çerçeveyi ayıcığın üstünde gezdirin; içi görünür. Artı işareti en parlak parçanın üstündeyken “Çek”e basın.', 'X ışınlarını atom numarası büyük, yoğun maddeler (metal) çok soğurur; filmde en belirgin görünür. Plastik ve tahta az soğurur.');
  y('ÇINLAYAN PROTONLAR', 'Radyonun frekansını seçin, “Dalgayı gönder”e basın.', `${FM('f = 42 MHz · B')} (B tesla)`);
  y('NANO İLAÇ', 'Kenarın kaça bölüneceğini seçin, “Suya at”a basın.', `Kenarı 1 cm olan küpün yüzeyi 6 cm²’dir. Her kenar n parçaya bölünürse ${FM('toplam yüzey = 6 · n')}`);

  // ---------- ÜNİVERSİTE ----------
  y('IŞIĞIN ÇİZGİLERİ', 'Lazerin dalga boyunu seçin, “Cetvelle ölç”e basın.', `${FM(`Δy = ${F('λ · L', 'd')}`)} Bütün uzunlukları metreye çevirin: 1 mm = 10⁻³ m, 1 nm = 10⁻⁹ m.`);
  y('YÜRÜYEN PERDE', 'Perdeyi ray üzerinde sürükleyin, “Müziği başlat”a basın.', `${FM(`L = ${F('Δy · d', 'λ')}`)}`);
  y('KARANLIK NOKTA', 'Sarı işareti sürükleyin, “Işıkları aç”a basın.', `n’inci karanlık saçakta ${FM(`yol farkı = (n − ${F('1', '2')}) · λ`)} İlk karanlık saçak, merkezdeki aydınlığın hemen yanındadır.`);
  y('ANTENİN BOYU', 'Turuncu topuzu çekip anteni uzatın; boyu etikette. “Yayını dene”ye basın.', `${FM(`λ = ${F('c', 'f')}`)} 1 MHz = 10⁶ Hz.`);
  y('DALGANIN YÖNÜ', 'Mavi B okunu ucundan tutup çevirin, “Dalgayı sal”a basın.', 'Dalga E × B yönünde ilerler. <b>Sağ el:</b> dört parmağı E’den B’ye doğru kıvırın, başparmak dalganın yönünü gösterir. E, B ve ilerleme yönü birbirine diktir.');
  y('EĞİK ANTEN', 'Antenin ucunu tutup eğin; açı etikette. “Radyoyu aç”a basın.', `${FM('P = P₀ · cos² θ')}`, ACI);
  y('KAZANIN SICAKLIĞI', 'Kazanın sıcaklığını seçin, “Buharı aç”a basın.', `${FM(`verim = 1 − ${F('T(soğuk)', 'T(sıcak)')}`)} Sıcaklıklar kelvindir.`);
  y('İŞ DİKDÖRTGENİ', 'Sarı köşeyi sürükleyin; ΔV ve Δp altta yazar. “Pistonu çevir”e basın.', `Basınç–hacim grafiğinde çevrimin içindeki alan net iştir: ${FM('W = Δp · ΔV')}`);
  y('KARIŞAN FOTOĞRAFLAR', 'Fotoğrafları tutup yerlerini değiştirin, “Filmi oynat”a basın.', 'Kendiliğinden olan olaylarda entropi (dağınıklık) artar: gaz tek yanda toplanmaz, bütün kaba yayılır.');
  y('TEMBEL SAAT', 'Tramvayın hızını seçin, sürün ve saatleri karşılaştırın.', `${FM(`Δt = ${F('Δt₀', '√(1 − v²/c²)')}`)} Δt₀ tramvaydaki saatin ölçtüğü süredir.`, U3);
  y('KISA TÜNEL', 'Hızı seçip “Tünele gir”e basın.', `${FM('L = L₀ · √(1 − v²/c²)')}`, U3);
  y('HIZLAR TOPLANMAZ', 'Turuncu topuzu cetvelde tahmininize getirin, “Topu fırlat”a basın.', `${FM(`u = ${F('v + u′', '1 + v · u′/c²')}`)} Hiçbir hız c’yi geçemez.`);
  y('KELEBEĞİN PULU', 'Gerilimi seçin, “Resmi çek”e basın.', `${FM(`λ = ${F('1,2 nm', '√V')}`)}`);
  y('TEK TEK ELEKTRON', 'Turuncu işareti ekranda tahmin ettiğiniz yere sürükleyin, “Elektronları gönder”e basın.', 'Elektronlar tek tek gitse de dalga gibi girişir. Yarıklara eşit uzaklıktaki nokta iki yoldan da aynı evrede ulaşılan yerdir.');
  y('IŞIĞIN BİLARDOSU', 'Dedektörü elektronun çevresinde sürükleyin; θ etikette. “X ışınını gönder”e basın.', `Compton: ${FM('Δλ = 2,4 pm · (1 − cos θ)')} cos 0° = 1, cos 60° = 0,5, cos 90° = 0, cos 180° = −1.`);
  y('DAR ARALIK', 'Yarığın enini seçin, “Kilidi dene”ye basın.', `${FM(`sin θ = ${F('λ', 'a')}`)} Yarık daraldıkça demet daha çok açılır.`);
  y('HAYALETİN FOTOĞRAFI', 'Turkuaz topuzu sürükleyip Δk’yı değiştirin, “Fotoğrafı çek”e basın.', `${FM(`Δx = ${F('0,5', 'Δk')}`)}`);
  y('KAFESTEKİ ELEKTRON', 'Duvarları topuzlarından yaklaştırın; Δx etikette. “Hızı ölç”e basın.', `${FM('Δx · Δv = 6 · 10⁻⁵ m²/s')} Bulduğunuz metreyi nm’ye çevirin: 1 nm = 10⁻⁹ m.`);
  y('KUTUDAKİ DALGA', 'Dalga numarasını (n) seçin, “Makineye ver”e basın.', `${FM('E(n) = n² · E₁')}`);
  y('ELEKTRONUN SAKLAMBACI', 'Etiketi kutunun içinde sürükleyin, “Elektronu ara”ya basın.', 'Bulunma olasılığı ψ² ile orantılıdır. Eğrinin sıfırı kestiği yere <b>düğüm</b> denir; orada elektron bulunmaz.');
  y('KUANTUM BOYASI', 'Taneciği topuzundan çekip boyunu (L) değiştirin, “Mor ışık tut”a basın.', `${FM(`E = 1,75 + ${F('4', 'L²')}`)} Tanecik küçüldükçe foton enerjisi büyür, renk maviye kayar.`);
  y('DUVARDAN GEÇİŞ', 'Aralığı seçin, “Akımı ölç”e basın.', 'Her 0,1 nm yaklaşmada akım 10 kat artar: iki adımda 100, üç adımda 1000 kat olur.');
  y('ATOMLARIN ÜSTÜNDE UÇUŞ', '“Taramayı başlat”tan sonra ucu yukarı–aşağı sürükleyin: atoma yaklaşınca kaldırın, çukura gelince indirin. Akım göstergesi hep orta bölgede kalsın.', 'Tünelleme akımı uzaklığa çok duyarlıdır: yaklaşınca hızla artar, uzaklaşınca kesilir.');
  y('ATOMLA YAZI', 'Bir atomu tutup yeşil yuvaya sürükleyin. Beşi de yerleşince “İmzayı onayla”.');
  y('BULUTUN BİÇİMİ', 'n ve l’ye dokunarak değiştirin; bulutun biçimini izleyin. “Tabelayı yak”a basın.', `${FM(`E(n) = − ${F('13,6 eV', 'n²')}`)} l = 0: küre (s) · l = 1: iki lob (p) · l = 2: dört lob (d). l her zaman n’den küçüktür.`);
  y('İKİYE AYRILAN DEMET', 'Alanın metredeki değişimini seçin, “Fırını aç”a basın.', 'Elektronun spini iki değer alır: yukarı ya da aşağı; bu yüzden iki çizgi oluşur. Aradaki uzaklık alan değişimiyle doğru orantılıdır.');
  y('ELEKTRON APARTMANI', 'Odalara dokunun: her dokunuş içini değiştirir. 7 elektron yerleşince “Elektriği ver”.', '<b>Pauli:</b> bir odada en çok iki elektron, okları zıt. <b>Hund:</b> eş katlardaki odalara önce birer birer, aynı yönlü yerleşirler. Sıra: 1s, 2s, 2p.');
  y('TAŞIN KİMLİĞİ', 'X ışını tüpünü tutup kaldırın ya da indirin; θ etikette. “X ışınını aç”a basın.', `${FM('2 · d · sin θ = n · λ')}`, ACI);
  y('ÜÇ TAŞIN BANDI', 'Örnekleri tutup bant çizimlerinin altına sürükleyin, “Gerilim uygula”ya basın.', 'İletkende bantlar iç içedir, yarı iletkende arada küçük (yaklaşık 1 eV), yalıtkanda büyük (5 eV’tan çok) boşluk vardır.');
  y('TAŞIN İÇİNDEN BAKMAK', 'Dalga boyunu seçin, “Resmi çek”e basın.', `Fotonun enerjisi yasak aralıktan büyükse soğurulur. ${FM(`E = ${F('1240', 'λ')}`)} (eV, nm)`);

  // ---------- SEÇMELİ ----------
  y('KAÇAN GÖKADA', 'Topuzu sürükleyip alttaki çizgileri kaydırın; üstteki gökadanın çizgileriyle çakışınca “Hızı hesapla”.', `${FM(`z = ${F('Δλ', 'λ')}`)} ${FM('v = z · c')} c = 300 000 km/s`);
  y('EVRENİN CETVELİ', 'Gökadayı kesikli çizgi üzerinde sürükleyin, “Haritaya işle”ye basın.', `Hubble yasası: ${FM('v = H · d')} H = 75 (km/s)/Mpc`);
  y('GÖZ KIRPAN YILDIZ', 'Gezegenin yarıçapını seçin, “Önünden geçir”e basın.', `Işığın azalması, kapatılan alanın oranıdır: ${FM(`azalma = (${F('r(gezegen)', 'R(yıldız)')})²`)} %1 = 0,01.`);
  y('YAPAY AĞIRLIK', 'Geminin ivmesini seçin, “Topu bırak”a basın.', `${FM(`h = ${F('1', '2')} a · t²`)} Kapalı bir kabinde hızlanan gemi ile kütle çekimi ayırt edilemez (eşdeğerlik ilkesi).`);
  y('EĞİLEN IŞIK', 'Lazeri direk üzerinde yukarı–aşağı sürükleyin, “Lazeri ateşle”ye basın. Işın kara deliğe düşerse biraz uzaklaştırın, az eğilirse yaklaştırın.', `Işık kütlenin yanından geçerken ona doğru eğilir; ne kadar yakından geçerse o kadar çok eğilir: ${FM(`sapma açısı ∝ ${F('kütle', 'uzaklık')}`)}`);
  y('YAVAŞLAYAN SAAT', 'Gemiyi sürükleyin; r etikette. “Saatleri başlat”a basın.', `${FM(`${F('gemideki süre', 'uzaktaki süre')} = √(1 − ${F('R', 'r')})`)} R kara deliğin yarıçapıdır.`);
  y('ÇEKİRDEK BÖLÜNÜYOR', 'Kriptonun kütle numarasını seçin, “Nötronu gönder”e basın.', 'Tepkimenin iki yanında kütle numaralarının toplamı eşittir. Nötronun kütle numarası 1’dir.');
  y('ZİNCİRİ DİZGİNLEMEK', 'Kırmızı topuzu yukarı çekince çubuklar çıkar, güç artar; indirince azalır. Güç banda yaklaşırken önceden davranın.', 'Kontrol çubukları nötron yutar. Her bölünmeden ortalama <b>bir</b> nötron yeni bölünme yaparsa güç sabit kalır.');
  y('KURŞUN DUVAR', 'Kurşun levhaları tutup kapla sayacın arasına sürükleyin, “Sayacı aç”a basın.', `${FM(`I = ${F('I₀', '2ⁿ')}`)} n levha sayısı.`);
  y('KUARK TORBALARI', 'Kuarkları üçer üçer torbalara sürükleyin, “Torbaları kapat”a basın.', `u kuarkının yükü +${F('2', '3')}, d kuarkının yükü −${F('1', '3')}. Torbadaki üç yükü toplayın.`);
  y('TAM ZAMANINDA', 'Kırmızı demet bakır boşluğun içine girdiği anda düğmeye basın. 5 doğru basış gerekir.', `Her geçişte ${FM('ΔE = q · V')} kadar enerji eklenir. Demet hızlandıkça geçişler sıklaşır.`);
  y('DÖRT MÜONUN İZİ', 'En dış halkaya ulaşan izlerin yönündeki toplara dokunun, “İzleri onayla”ya basın.', 'Müon, iç ve orta halkaları geçip en dıştaki müon odasına ulaşan yüklü parçacıktır.');
  y('KRİSTALE MİSAFİR', 'Atomları tutup kristallerdeki boş yerlere sürükleyin, “Kristalleri dene”ye basın.', 'Silisyumun 4 dış elektronu vardır. <b>5</b> elektronlu atom (fosfor, arsenik) n tipi; <b>3</b> elektronlu atom (bor, galyum) p tipi yapar.');
  y('TEK YÖNLÜ YOL', '“LED’i çevir” ile yönünü, eksi–artı ile direnci seçin, anahtarı kapatın.', `LED yalnız üçgeninin gösterdiği yönde iletir. ${FM(`R = ${F('V(pil) − V(LED)', 'I')}`)} 20 mA = 0,02 A.`);
  y('DİYOT KÖPRÜSÜ', 'Diyotlara dokunarak çevirin, “Şehir elektriği”ne basın. Lamba iki yönde de yanmalı.', 'Akım hangi uçtan gelirse gelsin bir diyottan (+) çıkışa, başka bir diyottan geri uca dönebilmelidir. Dört diyotun da oku (−) çıkıştan (+) çıkışa doğru bakar.');
  y('SİHİRLİ SOĞUK', 'Diski kapların birinin üstüne sürükleyin, “Daldır ve ölç”e basın. Kapların sıcaklığı üstünde yazar.', 'Direnç, sıcaklık kritik değerin <b>altına</b> inince sıfır olur. Sıvı azot 77 K, sıvı helyum 4 K’dir; ucuz ve bol olan azottur.');
  y('UÇAN TREN', 'Takozun kalınlığını seçin, “Soğut ve it”e basın. Tren takoz kalınlığı kadar yüksekte uçar.', `${FM('takoz + tren boyu < tünel boyu')} ${FM('takoz > çıkıntı')}`);
  y('GÜÇLÜ MIKNATIS', 'Sarı topuzu eğri üzerinde sürükleyin; sıcaklık yazılır. “Akımı ver”e basın.', `${FM(`B(kritik) = B₀ · (1 − ${F('T²', 'T(k)²')})`)}`);
  y('HEM SIFIR HEM BİR', 'Sarı topuzu tutup oku çevirin; θ etikette. “100 kez ölç”e basın.', `${FM(`P(1) = sin² ${F('θ', '2')}`)} sin 30° = 0,5 · sin 45° ≈ 0,71 · sin 60° ≈ 0,87 · sin 90° = 1`);
  y('ALTIN AVİZE', 'Katları tutup yerlerini değiştirin, “Soğutucuyu çalıştır”a basın.', 'Bütün sıcaklıkları aynı birime çevirin: 1 K = 1000 mK.');
  y('DOLAŞIK KİLİTLER', 'İki kutuya dokunarak kapı seçin, “Çalıştır”a basın.', '<b>H kapısı</b> tek kübiti yarı 0, yarı 1 hâline getirir. <b>CNOT</b>, birinci kübit 1 ise ikinciyi çevirir; böylece ikisi birbirine bağlanır. Sıra önemlidir.');
  y('ATOMLARI UYANDIRMAK', '“Pompala”ya basılı tutun, uyanan (kırmızı) atomları sayın; sayı yetince hemen kıvılcımı verin. Beklerseniz atomlar kendiliğinden söner.', 'Lazer için uyarılmış atomların sayısı temel hâldekilerden <b>çok</b> olmalıdır (nüfus terslenmesi).');
  y('AYNALAR ARASINDA', 'Aynaları tepelerindeki topuzlardan çevirin: ikisi de birbirine tam paralel olsun. “Gücü ver”e basın.', 'Işık aynaya dik gelirse geldiği yoldan döner. Paralel iki ayna arasında ışık hiç kaçmadan gidip gelir.');
  y('IŞIKLA RESİM', 'Yatay ve düşey titreşim sayılarını seçin; yeşil çizgi gri şekle benzeyince “Müziği aç”.', 'Lissajous eğrisi: şeklin <b>üst kenarına</b> değen uç sayısı ile <b>yan kenarına</b> değen uç sayısı, iki titreşimin frekans oranını verir.');
})();
