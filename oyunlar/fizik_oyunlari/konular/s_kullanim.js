/*
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır. Fizik Oyunları'nın parçasıdır; izinsiz kopyalanamaz.
 */
// NASIL KULLANILIR? — laboratuvarda bir malzemeye dokununca açılan penceredeki açıklamalar. KUL[masa][tür] = yazı ya da (n, E) => yazı.
// Yeni malzeme eklenince buraya da bir satır eklenir. Deneyin cevabını ele veren bilgi yazılmaz; yalnız kullanımı anlatılır.
(function () {
  const K = FZ.SERBEST.KUL;
  K.hiztreni = {
    vagon: 'İstasyon rayına sürükleyin: ilk vagon raya konur, sonrakiler trenin önüne ya da arkasına <b>kenetlenir</b>. Tutup çekince ayrılır. Bakım alanına da bırakabilirsiniz.',
    kam1: 'Gözünden bakmak istediğiniz <b>vagonun</b> üstüne sürükleyin; alttaki <b>◀ ▶</b> kamera seçicisine <b>1. Şahıs</b> eklenir. O vagonda önde, solda oturan yolcunun gözünden gösterir; ekranı sürükleyince baş döner. Çıkarmak için tren istasyondayken tutup çekin ya da dokunup <b>Kamerayı çıkar</b>’a basın.',
    kam3: 'İzlemek istediğiniz <b>vagonun</b> üstüne sürükleyin; alttaki <b>◀ ▶</b> kamera seçicisine <b>3. Şahıs</b> eklenir. Vagonu arkasından ve yukarıdan izler; ekranı sürükleyince vagonun çevresinde döner. Kamera bir tanedir: öbürünü takmak için önce bunu çıkarıp dolaba atın.',
    kumanda: 'Pistin ve trenin bütün ayarları buradadır. Tepe ve döngü yüksekliği yalnız tren istasyondayken değişir. Hız motoru, döngüden önce treni seçtiğiniz hıza <b>çıkarır ya da indirir</b>.',
    hizolc: 'Bakım alanına koyun. Trenin hızını canlı gösterir.',
    golc: 'Rayın vagona uyguladığı kuvvetin ağırlığa oranını gösterir. Eksi değer, vagonu emniyet tekerleklerinin tuttuğunu anlatır. Hangi vagonun ölçüleceğini seçin.',
    kapi: 'Ölçülecek yeri seçin; ışıklı halka oraya gider. Tren geçince değer ekranda kalır, sonra <b>ÖLÇ</b>’e basın.',
    enerji: 'Trenin kinetik ve potansiyel enerjisini gösterir. Potansiyel enerji istasyon düzeyine göredir. İkisinin toplamındaki azalma ısıya dönüşen enerjidir.',
    kancaolc: 'İlk iki vagon arasındaki kancanın çekme kuvvetini gösterir. Eksi değer, arkadaki vagonların öndekini ittiğini anlatır.' };
  K.elektro = {
    cubuk: 'Bir kumaşı tutup çubuğun üstünde ileri geri sürtün: ikisi de yüklenir. Sonra çubuğu tutup küreye, kâğıda ya da elektroskoba <b>yaklaştırın</b> (etki) ya da <b>dokundurun</b>.',
    kumas: 'Çubuğun üstüne getirip birkaç kez sürtün. Sürtme bitince kumaş ve çubuk zıt yüklenir.',
    kure: 'Yükünü aşağıdaki ibreyle verin. Başka bir küreye <b>değene kadar</b> sürüklerseniz yük paylaşılır; ayırınca paylaşılmış yükler kalır.',
    deneme: 'Yalıtkan sapından tutulur. Yüklü cisme dokundurup yük alın, sonra başka cisme taşıyın.',
    elektroskop: 'Yüklü cismi topuzuna yaklaştırın ya da dokundurun; yaprakların açılmasını izleyin.',
    faraday: 'Yüklü bir topu kovanın içine sürükleyin. İç duvara değdirmek ve değdirmemek arasındaki farkı inceleyin.',
    vdg: 'Aşağıdaki ibreyle gerilimi açın. Yüklemek istediğiniz iletkeni büyük küreye değdirin.',
    toprak: 'Telin ucunu iletkene değdirin. Etkiyle yüklemede <b>önce teli, sonra yüklü cismi</b> uzaklaştırın.',
    sarkac: 'Yüklü cismi hafif topa yavaşça yaklaştırın; çekilmesini, değince itilmesini izleyin.',
    kagit: 'Sürtülmüş çubuğu üstüne getirin.', su: 'Yüklü çubuğu suya değdirmeden yaklaştırın; akışın bükülmesini izleyin.',
    yukolcer: 'Ölçülecek cismin yanına koyun. Sarı kesikli çizgi hangi cismi ölçtüğünü gösterir.',
    alanolcer: 'Alanını merak ettiğiniz noktaya sürükleyin. Ok alanın yönünü, gösterge büyüklüğünü verir.',
    voltmetre: 'Potansiyelini merak ettiğiniz noktaya sürükleyin.', kuvvet: 'Kuvvetini ölçeceğiniz kürenin yanına koyun; kendiliğinden bağlanır.',
    metre: 'İki kürenin arasına koyun; merkezleri arasındaki uzaklığı okur. Küreyi sürükledikçe değer değişir.',
    noktayuk: 'Masada istediğiniz yere koyun. Çevresinde alan ya da potansiyel ölçerle gezinin.', gizliyuk: 'Yükü bilinmez. Belli uzaklıkta alanı ya da potansiyeli ölçüp yükü hesaplayın.' };
  const araba = 'Rayın üstünde bırakın. İlk hızını aşağıdan verin, sonra <b>Bırak / Başlat</b> deyin. Yanına dinamometre ya da motor, üstüne ek ağırlık takılabilir.';
  K.ray = {
    ray: 'Eğim açısını ibreyle değiştirin. Yüzey levhasını üstüne bırakınca rayın yüzeyi değişir. Bu parça sabittir.',
    yuzey: 'Rayın üstüne bırakın; ray bu malzemeyle kaplanır.',
    blok: 'Rayın üstünde bırakın. <b>Yanına</b> dinamometre takarsanız çeker, <b>dinamometrenin altına</b> götürürseniz kancaya asılır ve ağırlığı ölçülür.', araba,
    plaka: 'Bir cismin üstüne ya da makaranın askısına bırakın; kütlesi oraya eklenir.',
    dinamo: n => n.dik ? 'Ağırlık ölçer durumunda, ayağıyla dik durur. Kancasının altına bir cisim getirin; asılınca ağırlığını okuyun.' : '<b>Yatay çekme:</b> cismin sağına ya da solunda bırakın, kancası takılır; kuvveti ibreyle ayarlayın. <b>Ağırlık ölçme:</b> cismin tam üstünde (yukarıda) bırakın, cisim kancaya asılır.',
    motor: 'Cismin yanında bırakın; ipi kendiliğinden bağlanır ve rayın ucuna yerleşir. Çekme hızını ayarlayıp <b>Bırak / Başlat</b> deyin.',
    makara: 'Rayın sağ ucuna takılır; ipi en sağdaki cisme bağlanır. Ek ağırlıkları askısına bırakın.',
    yay: 'Rayın sol ucuna takılır. Yanına cismi koyun, sıkışmayı ayarlayın, <b>Bırak / Başlat</b> deyin.',
    kapi: 'Rayın istediğiniz noktasına bırakın. Cisim içinden geçince hızını ve zamanını yazar. Birden çok kapı koyabilirsiniz.',
    sensor: 'Rayın sol ucuna takılır. Hareket boyunca konumu, hızı ve ivmeyi okur.' };
  K.aski = {
    yay: 'Üstteki kancaya, ipin ya da dinamometrenin ucuna asın. Altına ağırlık asınca uzar. Asılı bir ağırlığın <b>üstüne</b> bırakırsanız araya girer.',
    ip: 'Bir kancaya asın, ucuna küre ya da ağırlık takın. Boyunu ibreyle değiştirin.',
    agir: 'Kancaya, yayın, ipin, dinamometrenin ya da makaranın ucuna asın. Asılıyken biraz çekip bırakınca salınır.',
    dinamo: 'Üç yolla takılır: boş kancaya asıp altına ağırlık takın · asılı ağırlığın üstüne bırakın, <b>araya girer</b> · alt kancasını masadaki ağırlığa değdirin, ağırlığı alır. Gösterge altındaki toplam kuvveti okur.',
    cetvel: 'Askının yanına koyun; yayın uzamasını ya da sarkacın boyunu okur.', sayac: 'Salınan askının yanına koyun. Birkaç salınımdan sonra ortalama periyodu yazar.',
    kronometre: 'Her dokunuşta çalışır ya da durur. 10 salınımı ölçüp süreyi 10’a bölün.' };
  K.makara = {
    mkr: 'Çubuğa bırakın: <b>sabit makara</b>. İpin üstüne bırakın: <b>hareketli makara</b>. Kancaya ya da ipin ucuna da asılır. Alt kancasına yük, dinamometre ya da ip bağlanır.',
    ip: 'Ucundan tutup götürün: çubuğa, kancaya, yüke, vince ya da <b>başka ipin ucuna</b> bağlanır. Makaranın üstüne bırakırsanız ip <b>makaradan geçer</b>, ucu boş kalır; yeniden tutup devam edin.',
    agir: 'Makaranın ya da dinamometrenin kancasına, ipin boş ucuna asın. Çekince ayrılır.',
    dinamo: 'İpin ucuna bırakın, o ipteki gerilmeyi okur. Asılı yükün üstüne bırakırsanız araya girer. Çubuğa ya da makaranın kancasına da asılır.',
    vinc: 'Masaya koyun, ipin ucunu bağlayın. Aşağıdaki ibreyle ipi çekin; yük yükselir.',
    cetvel: 'Yükün yanına koyun. Yükün masadan yüksekliğini, vinç ipi çekince de yükselmesini okur.',
    set: 'Çubuğun altında bir yere bırakın; makara, ip, vinç ve dinamometre ayrı parçalar olarak kurulur. Altına yük asın, istediğiniz parçayı söküp değiştirin.' };
  K.denge = {
    cubuk: 'Ortaya yerleşir. Altına dayanak koyun ya da askı ipleriyle asın. Üstündeki sayılar ortadan uzaklıktır (cm).',
    destek: 'Çubuğun altında istediğiniz yere bırakın. İki dayanak koyarsanız her birinin tepki kuvvetini okursunuz.',
    askiip: '<b>Çubuğun hizasında</b> bırakırsanız çubuğa bağlanır ve onu taşır. Çubuktan uzakta bırakırsanız tavandan sarkar; kancasına ağırlık asıp tartabilirsiniz.',
    agir: 'Çubuğun altında istediğiniz yere ya da boştaki askı ipinin kancasına asın. Aynı yere asılanlar alt alta dizilir.',
    cekme: 'Çubuğun bir noktasında bırakın; kancası takılır. Kuvveti, açıyı ve yönünü aşağıdan ayarlayın.',
    tork: 'Masaya koyun. Tek destek varken desteğe göre iki yöndeki torku yazar.' };
  K.atis = {
    atici: 'Hızını ve açısını aşağıdan ayarlayın, <b>Fırlat</b> düğmesine basın. Top değiştirmek için dolaptan başka topu üstüne bırakın.',
    birakici: 'Fırlatıcıyla aynı yüksekliğe koyun. <b>Fırlat / Bırak</b> deyince mıknatıs kapanır, top serbest düşer.',
    top: 'Fırlatıcının ya da bırakıcının üstüne bırakın.', kapi: 'Topun geçeceği yere sürükleyin; geçen topun hızını ve zamanını yazar.',
    kum: 'Yere serilir. Düşen topun yatay uzaklığını ve uçuş süresini ölçer.', perde: 'Topun yoluna koyun; çarptığı yüksekliği gösterir.' };
  K.doner = {
    disk: 'Alttaki düğmelerle hızlandırıp yavaşlatın. <b>Motoru ayır</b> derseniz kendi başına döner. Bu parça sabittir.',
    kutle: 'Platformun üstünde bırakın; iple merkeze bağlanır. Merkeze yaklaştırıp uzaklaştırmak için sürükleyin.',
    para: 'Platformun üstüne koyun, hızı yavaş yavaş artırın; ne zaman kaydığını izleyin.',
    kuvvet: 'Masaya koyun; ipli kütleye kendiliğinden bağlanır ve ipteki kuvveti okur.', devir: 'Masaya koyun; açısal hızı ve periyodu okur.' };
  K.kuvvet = { kol: 'Masanın kenarında sürükleyerek açısını, aşağıdan kütlesini değiştirin. İp ortadaki halkayı bu yöne çeker.', bileske: 'Masaya koyun. Halka ortada durduğunda bileşke sıfırdır.' };
  K.sivi = {
    kap: 'Üstüne sıvı şişesi, içine cisim bırakın. Teraziye koyup tartabilirsiniz. Sürükleyince içindekiler birlikte gelir.',
    sise: 'Bir kabın üstünde bırakın; içindeki sıvının hepsi kaba dökülür.',
    cisim: 'Dört yere konur: <b>dinamometrenin kancasına</b> (ağırlık), <b>kabın içine</b> (yüzme), <b>teraziye</b> (kütle), <b>süngere</b> (basınç).',
    plaka: 'Bir cismin üstünde bırakın; kütlesi cisme eklenir.', terazi: 'Üstüne cisim ya da kap koyun. Kabın kütlesini saymamak için boş kapla <b>Dara al</b> deyin.',
    dinamo: 'Cismi kancasına götürün ya da dinamometreyi cismin üstüne getirin; <b>ikisinde de takılır</b>. Asılıyken aşağı sürükleyince cisim kaptaki sıvıya dalar.',
    basinc: 'Ucunu kaptaki sıvının içinde gezdirin; derinliği ve basıncı okur.', sunger: 'Üstüne blok koyun. Bloğu başka yüzüne çevirip çökmeyi karşılaştırın.', cetvel: 'Kabın yanına koyun; sıvı yüksekliğini okur.' };
  K.isi = {
    ikap: 'İçine sıvı dökün, metal ya da buz bırakın. Beheri ısıtıcının üstüne koyabilirsiniz.', isivi: 'Bir kabın üstünde bırakın; kaba dökülür.',
    blok: 'Kabın içine bırakın. Isıtmak için kaynayan suya koyun, sonra tutup kalorimetreye taşıyın.', buz: 'Kabın içine bırakın; erimesini izleyin.',
    isitici: 'Üstüne beheri koyun, gücünü ibreyle açın.', termo: 'Kabın içine ya da metal bloğun üstüne bırakın; değer yavaşça ulaşır, durulunca okuyun.',
    kayit: 'Termometre takılıyken dokunun: kayda başlar ve sıcaklığı deftere kendisi yazar. Yeniden dokununca durur.',
    genles: 'Üstüne bir çubuk bırakın. Her dokunuşta alev yanar ya da söner; saat uzamayı gösterir.', cubuk: 'Genleşme düzeneğinin üstünde bırakın.' };
  const iki = 'Deliklerin üstünde bırakın; iki ucu komşu deliklere girer. <b>Döndür</b> ile yönünü değiştirin. ';
  K.devre = {
    tel: 'Bir ucunu tutup istediğiniz deliğe sürükleyin. Boş bir delikten başlayıp sürüklerseniz yeni kablo çekilir.', direnc: iki + 'Akımı sınırlar.', reosta: iki + 'Direncini ibreyle değiştirin.',
    lamba: iki + 'Akım geçince yanar.', led: iki + 'Yalnız bir yönde yanar; yanmazsa <b>Ters çevir</b> deyin. Yanına direnç koymayı unutmayın.', diyot: iki, anahtar: iki + 'Dokununca açılır ya da kapanır.',
    motor: iki + 'Akım yönü değişince ters döner.', pil: iki + 'Uzun çıkıntılı uç (+) dir.', kaynak: iki + 'Gerilimini aşağıdan ayarlayın.', ac: iki + 'Frekansı ve genliği aşağıdan ayarlayın.',
    amper: 'Ölçülecek kolu açıp araya takın (seri).', volt: 'Ölçülecek parçanın iki ucuna kabloyla bağlayın (paralel).', ohm: 'Ölçülecek direncin iki ucuna bağlayın; devrede kaynak bulunmasın.', osil: 'Ölçülecek parçanın iki ucuna paralel bağlayın.',
    sigac: iki + 'Dirençle seri bağlayıp dolmasını, kaynağı çıkarınca boşalmasını izleyin.', bobin: iki, ntc: iki + 'Sıcaklığını ibreyle değiştirin.', ldr: iki + 'Üstüne düşen ışığı ibreyle değiştirin.',
    gunes: iki + 'Işık şiddetini ibreyle değiştirin.', transistor: 'Dört deliğe birden oturur. Küçük baz akımı büyük kolektör akımını açar.', trafo: 'Sol iki deliğe sinyal üretecini, sağ iki deliğe yükü ya da ölçü aletini bağlayın.' };
  K.alan = {
    mikn: 'Tutup sürükleyin; <b>Döndür</b> ile kutuplarını çevirin. Bobine yaklaştırıp uzaklaştırarak akım üretin.', tel: 'Akımını ibreyle ayarlayın, çevresinde pusula ya da gausmetre gezdirin.',
    bobin: 'Akım verirseniz mıknatıs gibi davranır. Akımı 0 yapıp yanına galvanometre koyarsanız indüksiyon deneyi yapılır.', helm: 'Akımını ayarlayın, ortasına gausmetre koyun.',
    pusula: 'Alanın yönünü öğrenmek istediğiniz yere sürükleyin; kırmızı uç alanın yönünü gösterir.', gauss: 'Sondanın ucunu ölçülecek noktaya getirin.', galva: 'Akımsız bobinin yanına koyun, mıknatısı hareket ettirin.', toz: 'Masaya bırakınca tozlar alan çizgilerine dizilir; yeniden bırakınca kalkar.' };
  K.isin = {
    lazer: 'Sürükleyip hedefe yöneltin, <b>Döndür</b> ya da açı ibresiyle nişan alın.', cisim: 'Işının yoluna koyun; döndürerek geliş açısını değiştirin.', mercek: 'Işınların yoluna dik koyun; kırılan ışınların nerede birleştiğine bakın.',
    ayna: 'Işının yoluna koyun, açısını değiştirip yansıyan ışını izleyin.', aciolcer: 'Ortasını ışının yüzeye değdiği yere getirin, 0 çizgisini normale çakıştırın.', perde: 'Görüntü ya da ışık noktası oluşacak yere koyun.', cetvel: 'Sürükleyip ölçülecek uzaklığın yanına koyun, döndürebilirsiniz.' };
  const oray = 'Rayın üstünde istediğiniz yere bırakın, sürükleyerek kaydırın. ';
  K.oray = { lazer: oray + 'Işını sağa gider.', tayf: oray + 'Önüne kırınım ağı koyun.', mum: oray + 'Merceğin soluna koyun.', mercek: oray + 'Cisim ile perde arasına koyun.', yarik: oray + 'Işık kaynağı ile perde arasına koyun.', kutup: oray + 'Açısını ibreyle çevirin.', foto: oray + 'Işığın sonuna koyun; ışık şiddetini okur.', perde: oray + 'Görüntü netleşene kadar kaydırın.' };
  K.hava = { disk: 'Masada istediğiniz yere koyun, hızını ve yönünü aşağıdan ayarlayın, <b>Havayı aç</b> deyin.', takoz: 'Masanın arka kenarına bırakın; masa eğilir. Çıkarınca masa düzelir.', kamera: 'Kenara koyun; ilk iki diskin hızını ve yönünü okur.', cetvel: 'Kıvılcım izlerinin yanına koyun, <b>Döndür</b> ile çevirin.' };
  K.dalga = { nokta: 'Suya koyun; frekansını ibreyle ayarlayın. İki tane koyarsanız girişim oluşur.', duz: 'Suya koyun; doğrusal dalga üretir. Önüne engel ya da sığ bölge koyun.', engel: 'Dalganın önüne koyun. İkisini aralıklı koyarsanız dar aralıktan kırınım izlenir.', kavis: 'Dalganın önüne koyun; yansıyan dalganın toplandığı yeri bulun.', sig: 'Dalganın yoluna koyun; dalga boyunun değişimini izleyin.', olcer: 'Halkasını ölçülecek dalganın üstüne getirin.' };
  K.millikan = { hucre: 'Ortaya önce bu konur; damlalar levhaların arasında hareket eder.', puskur: 'Hücrenin üstüne takılır. <b>Yağ püskürt</b> deyince damlalar içeri düşer.', lamba: 'Hücreyi yandan aydınlatır; damlalar parlak nokta gibi görünür.', guc: 'Levhalar arasındaki gerilimi ibreyle değiştirin; damla durana kadar ayarlayın.', mik: 'Hücrenin önüne takılır, ölçekli görüntüyü ekrana verir.' };
  K.demet = { tup: 'Bobinlerin arasına yerleşir. İçindeki gaz elektronların yolunu parlatır.', bobin: 'Tüpün iki yanına yerleşir; akım verilince düzgün manyetik alan oluşturur.', hizk: 'Elektronları hızlandıran gerilimi ayarlayın.', akk: 'Bobin akımını ayarlayın; demet çember olana kadar artırın.', cet: 'Tüpün önüne takılır; çemberin çapını okur.' };
  K.akimt = { terazi: 'Önce bunu koyun, sonra mıknatısı üstüne bırakıp <b>Dara al</b> deyin.', mikn: 'Terazinin üstüne konur; kutuplarının arasına tel çerçeve girer.', sehpa: 'Tel çerçeveyi mıknatısın içinde havada tutar.', cerc: 'Tutucu kola takılır. Farklı uzunlukta çerçeveler deneyin.', akk: 'Teldeki akımı ibreyle değiştirin; terazideki değişimi okuyun.' };
  K.foto = { tup: 'Işık katoda düşünce elektron kopar. Farklı katotlu tüplerle değiştirebilirsiniz.', isikk: 'Tüpe bakacak biçimde yerleşir. Dalga boyunu dolaptan başka kaynak alarak, şiddetini ibreyle değiştirin.', guc: 'Gerilimi eksiye doğru azaltın; akımın sıfır olduğu değeri arayın.', amp: 'Tüpten geçen çok küçük akımı okur.' };
  K.kirinim = { tup: 'Elektron demeti grafitten geçip ekranda halkalar oluşturur.', guc: 'Hızlandırma gerilimini ibreyle artırın; halkaların çapını izleyin.', kum: 'Tüpün ekranına yaklaştırılır; halka çapını okur.' };
  K.franck = { tup: 'Isıtılmış gaz tüpüdür; kaynağı ve kaydediciyi bağlayın.', guc: 'Gerilimi yavaşça artırın; akımın yükselip düştüğü yerleri yazın.', osi: 'Akım – gerilim eğrisini çizer; tepeleri buradan okuyun.' };
  K.geiger = { kaynak: 'Tüpün önüne koyun; uzaklığını sürükleyerek değiştirin.', levha: 'Kaynak ile tüpün arasına koyun. Üst üste birkaç tane koyabilirsiniz.', tup: 'Kaynağa bakacak biçimde koyun; sayaca kendiliğinden bağlanır.', sayac: 'Ölçme süresini ayarlayıp <b>10 s say</b> deyin. Kaynak yokken de sayıp doğal fonu bulun.' };
  K.xisin = { tup: 'Işını sağa doğru gönderir; önce kaynağını bağlayın.', guc: 'Tüpün gerilimini ibreyle ayarlayın.', levha: 'Işının yoluna takılır; kalınlığı ve malzemeyi değiştirip karşılaştırın.', cis: 'Işının yoluna takılır; gölgesi perdede görünür.', say: 'Işının sonunda geçen ışının şiddetini okur.', perde: 'Işının sonuna koyun; görüntü burada oluşur.' };
  K.hall = { mik: 'Önce bunu koyun; örnek kutuplarının arasına girer.', num: 'Kutupların arasına takılır. p ve n tipini değiştirip gerilimin işaretine bakın.', bak: 'Mıknatısın akımını ayarlar.', oak: 'Örnekten geçen akımı ayarlar.', tes: 'Kutuplar arasındaki manyetik alanı okur.', vol: 'Örneğin iki yanı arasındaki Hall gerilimini okur.' };
  const git = 'Zeminin üstüne koyup kendi hızını ve yönünü aşağıdan ayarlayın, sonra <b>Başlat</b> deyin.';
  K.bagil = { bant: 'Yere serilir; hızını ibreyle ayarlayın. Üstüne araba ya da yaya koyun.', nehir: 'Yere serilir; akıntı hızını ayarlayın. Üstüne kayık koyun.', araba: git, yaya: git, kayik: 'Nehrin içine koyun; hızını ve yönünü ayarlayıp <b>Başlat</b> deyin.', radar: 'Yere göre ve seçtiğiniz gözlemciye göre hızı okur.' };
  K.yorunge = { yildiz: 'Ortaya koyun. Kütlesi bütün gezegenlerin hareketini belirler.', gezegen: 'Yıldızdan uzağa bırakın; başlangıç hızını aşağıdan ayarlayın.', teles: 'Kenara koyun; dönen gezegenin periyodunu ve yarıçapını yazar.' };
  K.muon = { sayac: 'Dağın yamacında ya da deniz düzeyinde bırakın; o yükseklikteki müonları sayar.', omur: 'Yere koyun; duran müonların ortalama ömrünü ölçer.' };
  K.michel = { lazer: 'Sol uca takılır; ışını ayırıcıya gönderir.', ayir: 'Ortaya takılır; ışını ikiye böler.', ay1: 'Sağ uca takılır. Aynayı ibreyle çok az kaydırın; halkalar geçer.', ay2: 'Arka uca takılır, yerinde durur.', perde: 'Öne takılır; geçen halkaları kendisi sayar.' };
  K.gaz = { kap: 'Pistonu ibreyle itip hacmi değiştirin.', banyo: 'Şırınganın altına yerleşir; suyun sıcaklığını ayarlayın.', bas: 'Gazın basıncını okur; hortumu kendiliğinden bağlanır.', ter: 'Gazın sıcaklığını okur.' };
  K.stirling = { ocak: 'Motorun altına konur; sıcaklığını ibreyle ayarlayın.', motor: 'Isıtıcının üstüne oturur. Isınınca <b>volana dokunarak</b> çalıştırın.', sog: 'Motorun üst (soğuk) yüzüne konur; sıcaklık farkını artırır.', yuk: 'Motorun miline takılır; yükü artırıp güce bakın.', pv: 'Bir çevrimin P – V eğrisini çizer.' };
  K.stm = { govde: 'Önce bunu koyun; titreşimi keser.', uc: 'Gövdenin üst koluna takılır. Yüksekliğini ibreyle ayarlayın.', orn: 'Gövdenin altındaki yuvaya konur; başka örnekle değiştirebilirsiniz.', den: 'Uç ile örnek arasındaki tünelleme akımını okur.', ekr: 'Yüzey taramasının görüntüsünü verir.' };
  K.super = { kap: 'Önce bunu koyun; sıvı azotu içinde tutar.', disk: 'Kabın içine konur.', azot: 'Kabın yanına koyun, <b>Kaba sıvı azot dök</b> düğmesine basın.', mikn: 'Diskin üstüne bırakın. Disk soğukken ve sıcakken ne yaptığını karşılaştırın.', ohm: 'Diskin direncini okur.', ter: 'Diskin sıcaklığını okur.', rec: 'Direnç – sıcaklık eğrisini çizer.' };
  K.hene = { ray: 'Önce bunu koyun; öbür parçalar bunun üstüne dizilir.', tup: 'Rayın ortasına oturur.', ayna1: 'Tüpün arkasına oturur; eğimini ayarlayıp tüpe dik yapın.', ayna2: 'Tüpün önüne oturur; ışın buradan çıkar.', guc: 'Tüpün akımını ayarlar; belli bir akımdan sonra lazer başlar.', met: 'Çıkan ışının önüne konur; gücünü okur.' };
  K.bulut = { oda: 'Önce bunu koyun; izler içinde görünür.', buz: 'Odanın altına konur, tabanı soğutur.', alk: 'Odanın üstüne takılır; alkol buharı sağlar.', kay: 'Odanın içine takılır; ışınım türünü dolaptan değiştirin.', bob: 'Odanın çevresine takılır; akım verince yüklü parçacıkların yolu bükülür.', kam: 'Üstten görüntüyü verir; izin yarıçapını ölçer.' };
  K.bb84 = { lz: 'Tek tek foton gönderir.', pa: 'Açısını seçerek gönderilen fotonun kutuplanmasını belirler.', pb: 'Ölçüm yönünü belirler.', eve: 'Araya koyun; fotonları dinleyince hata oranı değişir. Çıkarınca hat temizlenir.', ded: 'Fotonu 0 ya da 1 olarak kaydeder.', def: 'Aynı yönde ölçülenleri ayıklar ve hata oranını yazar.' };
  K.gokyuzu = { galaksi: 'Gökyüzünde istediğiniz yere bırakın; düğmeyle teleskobu ona çevirin.', teleskop: 'Yere koyun; ışığı tayfölçere gönderir.', tayf: 'Teleskobun yanına koyun. İzlenecek çizgiyi seçip dalga boylarını karşılaştırın.', foto: 'Yanına koyun; seçili galaksinin uzaklığını okur.' };
  K.karad = { kutle: 'Uzay ağının üstüne bırakın. Kütlesini dolaptan seçin.', lazer: 'Kütlenin soluna koyun, yönünü ayarlayın; ışığın nasıl büküldüğünü izleyin.', uydu: 'Kütleden uzağa koyup hızını ayarlayın, <b>Aracı bırak</b> deyin.', saat: 'Değişik uzaklıklara sürükleyin; uzaktaki saate göre ne hızla işlediğini okur.' };
  K.nokta = { uv: 'Önce bunu koyun; tüpleri alttan aydınlatır.', stand: 'Lambanın üstüne oturur; altı tüp alır.', tup: 'Tutucunun boş yuvasına girer. Yan yana koyup renkleri karşılaştırın.', tayf: 'Dokunup ölçülecek tüpü seçin; ışığının dalga boyunu okur.' };
  K.stern = { firin: 'Atom demetini sağa gönderir.', yarik: 'Demeti inceltir; fırının önüne takılır.', mik: 'Demetin yoluna takılır; alanı bir kutbunda daha güçlüdür.', guc: 'Mıknatısın akımını ayarlar. 0 iken ve artırınca izi karşılaştırın.', cam_: 'Demetin sonuna takılır; atomların bıraktığı izi gösterir.' };
  K.temel = { parca: 'Terazinin üstüne konur. Terazi, kumpas ve mikrometre bu parçayı ölçer; yeni parça koyunca eskisi kalkar.', teraz: 'Parçanın kütlesini okur.', kum: 'Önce sürgünün 0 çizgisinin solundaki mm’yi, sonra çakışan (kırmızı) çizgiyi okuyun.', mik: 'Çapı 0,01 mm duyarlıkla okur. En çok 25 mm ölçer.' };
  K.balis = { dir: 'Önce bunu koyun; sarkaç buna asılır.', sar: 'Direğe asılır, bilye içine saplanır. Hafif ve ağır sarkacı deneyin.', top: 'Sarkacın karşısına konur. Yay kademesini seçip <b>Ateşle</b> deyin.', bilye: 'Atış topunun ağzına konur.', aci: 'Sarkacın çıktığı en büyük açıyı saklar.' };
  K.maxw = { cer: 'Önce bunu koyun; tekerlek buna asılır.', tek: 'Çerçeveye asılır, ipi miline sarılıdır. <b>Bırak</b> deyince döne döne iner.', kapi: 'Kapının uzaklığını ibreyle ayarlayın; tekerleğin oraya varış süresini ölçer.' };
  K.caven = { ter: 'Önce bunu koyun. İnce tele asılı kol çok küçük kuvvetle döner.', kur: 'Terazinin iki yanına takılır. <b>Küreleri çevir</b> ile çekme yönünü değiştirin.', laz: 'Işını terazinin aynasına gönderir.', cet: 'Aynadan dönen ışık noktasının yerini okur.' };
  K.pohl = { sark: 'Önce bunu koyun. <b>Elle 100° çevirip bırak</b> derseniz kendi başına salınır.', mot: 'Sarkaca kolla bağlanır; frekansını ibreyle yavaşça değiştirin.', fren: 'Sarkacın altına takılır; akımı artınca salınım çabuk söner.', gen: 'Genliği ve periyodu okur. “Durağan” yazınca ölçüm alın.' };
  K.venturi = { boru: 'Ortaya oturur. Dar kesiti farklı borularla değiştirin.', pomp: 'Boruya su verir; debiyi ibreyle ayarlayın.', man: 'Borunun üç yerine takılır; suyun yükseldiği düzey basıncı gösterir.', fark: 'Geniş ve dar yer arasındaki basınç farkını okur.' };
  K.isies = { ayg: 'Önce bunu koyun; silindir ve ip buna takılır.', sil: 'Düzeneğin miline takılır; kolu çevirdikçe ısınır.', ip: 'Silindire sarılır, ucundaki ağırlık sürtünmeyi sağlar. Farklı ağırlıklar deneyin.', ter: 'Silindirin sıcaklığını okur.', say: 'Kolun tur sayısını sayar; <b>Sıfırla</b> ile baştan başlatın.' };
})();
