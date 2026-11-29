// =====================================================================================
// FORMÜL KÜTÜPHANESİ — Notlar'ın "GEREKLİ FORMÜLLER" bölümü (hatırlatıcı).
// Her sorunun notunda o soruyu çözdürecek formüller bulunur:
//   1) soru.fm (elle yazılmışsa)  2) çözümdeki/bilgideki sarı çerçeveli formüller (sayısız olanlar)
//   3) bu kütüphaneden: sorunun metni + çözümündeki anahtar kelimelere göre seçilen formüller.
// Formüller yalnız harfle yazılır (sayı yok) → cevabı ele vermez.
// =====================================================================================
(function () {
  const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const SQ = x => `<span class="sq"><span>${x}</span></span>`;
  const s = (x, i) => `${x}<sub>${i}</sub>`, k2 = x => `${x}<sup>2</sup>`;
  const Y = F('1', '2');
  // [anahtar kelimeler (küçük harf, regex), [formüller]]
  const K = [
    // --- birim, vektör, bağıl hareket
    [/km\/h|km\/sa/, [`v (m/s) = ${F('v (km/h)', '3,6')}`]],
    [/temel büyüklük|türetilmiş|si birim/, ['SI temel: kütle (kg), uzunluk (m), zaman (s), akım (A), sıcaklık (K), madde miktarı (mol), ışık şiddeti (cd)']],
    [/vektör|bileşke/, [`R<sup>2</sup> = ${k2(s('F', '1'))} + ${k2(s('F', '2'))} + 2${s('F', '1')}${s('F', '2')} cos θ`, `dik iki vektör: R = ${SQ(`${k2(s('F', '1'))} + ${k2(s('F', '2'))}`)}`, `${s('F', 'x')} = F cos θ · ${s('F', 'y')} = F sin θ`]],
    [/bağıl|akıntı|yüzücü|nehir|kayık|gözlemci/, [`${s('v', 'bağıl')} = ${s('v', 'cisim')} − ${s('v', 'gözlemci')}`, `karşıya geçiş: t = ${F('nehir genişliği', s('v', 'dik'))}`]],
    // --- doğrusal hareket
    [/ortalama hız|ortalama sürat/, [`${s('v', 'ort')} = ${F('Δx', 'Δt')}`, `ortalama sürat = ${F('alınan yol', 'süre')}`]],
    [/sabit hız|düzgün doğrusal|hızla gid|km\/h|m\/s hızla|kaç saniye|kaç dakika/, ['x = v · t']],
    [/ivme|hızlan|yavaşla|fren/, [`a = ${F('Δv', 'Δt')}`, `v = ${s('v', '0')} + a · t`, `x = ${s('v', '0')} · t + ${Y} a ${k2('t')}`, `${k2('v')} = ${k2(s('v', '0'))} + 2 a x`]],
    [/grafi/, ['x–t grafiğinde eğim = hız', 'v–t grafiğinde eğim = ivme, alan = yer değiştirme', 'a–t grafiğinde alan = hız değişimi']],
    [/serbest düş|serbest bırak|yükseklikten bırakıl|durgun bırakıl/, [`h = ${Y} g ${k2('t')}`, 'v = g · t', `${k2('v')} = 2 g h`]],
    [/yukarı atıl|düşey atış|düşey yukarı/, [`${s('t', 'çıkış')} = ${F(s('v', '0'), 'g')}`, `${s('h', 'max')} = ${F(k2(s('v', '0')), '2g')}`, `${s('t', 'uçuş')} = ${F(`2${s('v', '0')}`, 'g')}`]],
    [/yatay atıl|yatay atış|yatay hız/, [`x = ${s('v', '0')} · t`, `h = ${Y} g ${k2('t')}`, `${s('v', 'y')} = g · t · v = ${SQ(`${k2(s('v', 'x'))} + ${k2(s('v', 'y'))}`)}`]],
    [/eğik atış|açıyla atıl|menzil|tepe nokta/, [`${s('v', '0x')} = ${s('v', '0')} cos θ · ${s('v', '0y')} = ${s('v', '0')} sin θ`, `${s('t', 'çıkış')} = ${F(s('v', '0y'), 'g')}`, `${s('h', 'max')} = ${F(k2(s('v', '0y')), '2g')}`, `menzil x = ${s('v', '0x')} · ${s('t', 'uçuş')}`]],
    // --- dinamik
    [/net kuvvet|newton|kuvvet uygul|ivmesi kaç|ivme kaç|ivmesiyle/, [`${s('F', 'net')} = m · a`]],
    [/ağırlık|kütlesi.*kg|mg\b/, ['G = m · g']],
    [/sürtünme/, [`${s('f', 's')} = k · N`, `durgun: ${s('f', 's')} ≤ ${s('f', 'max')} = ${s('k', 's')} · N`]],
    [/eğik düzlem|eğimli|rampa/, ['eğime paralel: mg sin θ', 'eğime dik: N = mg cos θ']],
    [/ip gerilme|makara|bağlı|vagon|sistem/, [`a = ${F(s('F', 'net'), s('m', 'toplam'))}`, 'her cisim için ayrı: F<sub>net</sub> = m · a']],
    [/asansör/, ['yukarı ivme: N = m(g + a)', 'aşağı ivme: N = m(g − a)']],
    [/momentum|itme/, ['p = m · v', 'F · Δt = Δp']],
    [/çarpış|yapışık|kenetlen|patla|ayrıl/, [`${s('m', '1')}${s('v', '1')} + ${s('m', '2')}${s('v', '2')} = ${s('m', '1')}${s('v', '1')}′ + ${s('m', '2')}${s('v', '2')}′`, `yapışırsa: ${s('m', '1')}${s('v', '1')} + ${s('m', '2')}${s('v', '2')} = (${s('m', '1')} + ${s('m', '2')}) v′`]],
    [/tork|döndürme etkisi|kaldıraç|tahterevalli|menteşe|denge şart|dengede kal|dengede dur|destek|çubuk dengede|bu dengede|tepki kuvveti/, ['τ = F · d', 'dengede: Στ = 0 · ΣF = 0']],
    [/kütle merkez|ağırlık merkez/, [`${s('x', 'KM')} = ${F(`${s('m', '1')}${s('x', '1')} + ${s('m', '2')}${s('x', '2')} + …`, `${s('m', '1')} + ${s('m', '2')} + …`)}`]],
    [/basit makine|makara|palanga|çıkrık|vida|eğik düzlem.*kuvvet|kuvvet kazanç/, ['F · (kuvvet kolu) = Y · (yük kolu)', `kuvvetten kazanç = ${F('Y', 'F')}`, `verim = ${F('yararlı iş', 'harcanan iş')} · 100`]],
    // --- enerji
    [/kinetik/, [`${s('E', 'k')} = ${Y} m ${k2('v')}`]],
    [/potansiyel enerji|yüksekliğ|yükseklikten|yükseğe/, [`${s('E', 'p')} = m · g · h`]],
    [/(?:^|[^a-zçğıöşü])(yay|yayın|yaya|yayı|yaydan)(?![a-zçğıöşü])|esnek|yay sabit/, ['F = k · x', `${s('E', 'yay')} = ${Y} k ${k2('x')}`]],
    [/(?:^|[^a-zçğıöşü])(iş|işi|işin|işe)(?![a-zçğıöşü])|yapılan iş|joule/, ['W = F · x · cos θ', 'W = ΔE']],
    [/güç(?!lü)|gücü|watt|\d\s*w(?![a-zçğıöşü])|motor/, [`P = ${F('W', 't')}`, 'P = F · v']],
    [/verim/, [`verim = ${F('yararlı enerji', 'harcanan enerji')} · 100`]],
    [/korun|mekanik enerji|sürtünmesiz/, [`${s('E', 'k')} + ${s('E', 'p')} = sabit`, `${Y} m ${k2(s('v', '1'))} + m g ${s('h', '1')} = ${Y} m ${k2(s('v', '2'))} + m g ${s('h', '2')}`]],
    // --- çembersel, kütle çekimi, harmonik
    [/periyot|frekans|tur |turu|devir/, [`T = ${F('1', 'f')}`, `T = ${F('2πr', 'v')} = ${F('2π', 'ω')}`]],
    [/açısal hız|ω/, [`ω = ${F('2π', 'T')} = 2πf`, 'v = ω · r']],
    [/merkezcil|çembersel|viraj|döngü|kova|dönme dolap|konik/, [`${s('a', 'm')} = ${F(k2('v'), 'r')} = ${k2('ω')} r`, `${s('F', 'm')} = m ${F(k2('v'), 'r')}`]],
    [/viraj/, [`${s('v', 'max')} = ${SQ('μ g r')}`]],
    [/tepede|kova|döngü/, [`tepede en küçük hız: ${s('v', 'min')} = ${SQ('g r')}`]],
    [/açısal ivme|teğetsel/, [`α = ${F(s('a', 't'), 'r')}`]],
    [/kütle çekim|gezegen|uydu|kepler|yer çekimi ivmesi/, [`F = G ${F(`${s('m', '1')} ${s('m', '2')}`, k2('d'))}`, `g = ${F('G M', k2('R'))}`, `${F(k2('T'), `r<sup>3</sup>`)} = sabit (Kepler)`]],
    [/harmonik|sarkaç|salınım|yay-kütle|yaya bağlı/, [`sarkaç: T = 2π ${SQ(F('L', 'g'))}`, `yay–kütle: T = 2π ${SQ(F('m', 'k'))}`]],
    // --- madde
    [/özkütle|yoğunluk|g\/cm/, [`d = ${F('m', 'V')}`]],
    [/karış/, [`${s('d', 'karışım')} = ${F(`${s('m', '1')} + ${s('m', '2')}`, `${s('V', '1')} + ${s('V', '2')}`)}`]],
    [/dayanıklılık/, [`dayanıklılık ∝ ${F('kesit alanı', 'hacim')} ∝ ${F('1', 'boyut')}`]],
    // --- ısı
    [/ısı|sıcaklık|kalori|cal\b|°c/, ['Q = m · c · ΔT', 'ısı sığası: C = m · c']],
    [/erime|donma|buharlaş|kaynama|yoğuşma|hal değiş|buz/, ['Q = m · L', 'hal değişirken sıcaklık sabit kalır']],
    [/denge sıcaklı|karıştırıl|ısıl denge/, [`${s('Q', 'alınan')} = ${s('Q', 'verilen')}`]],
    [/genleş|uzama|boy uzar/, [`ΔL = ${s('L', '0')} · λ · ΔT`, `ΔV = ${s('V', '0')} · α · ΔT`]],
    [/kelvin|fahrenheit|termometre|°x/, ['K = °C + 273', `${F('C − 0', '100')} = ${F('F − 32', '180')} = ${F('X − alt', 'üst − alt')}`]],
    [/iletim|ısı iletim/, [`ısı iletim hızı ∝ ${F('k · A · ΔT', 'L')}`]],
    // --- basınç, kaldırma
    [/basınç/, [`katı: P = ${F('F', 'A')}`, 'sıvı: P = h · d · g']],
    [/kaldırma|batan|batar|yüzer|yüzen|askıda/, [`${s('F', 'k')} = ${s('V', 'batan')} · ${s('d', 'sıvı')} · g`, `yüzen/askıda: ${s('F', 'k')} = G`]],
    [/hidrolik|pascal|piston/, [`${F(s('F', '1'), s('A', '1'))} = ${F(s('F', '2'), s('A', '2'))}`]],
    [/açık hava|barometre|torricelli|atmosfer basınc|cmhg/, [`${s('P', '0')} = h · ${s('d', 'cıva')} · g (deniz seviyesinde 76 cmHg)`]],
    [/gaz basınc|manometre|boyle|kapalı kap/, ['P · V = sabit (sabit sıcaklık)', `${s('P', 'gaz')} = ${s('P', '0')} ± h`]],
    [/bernoulli|akış|daralan|kesit alan/, [`${s('A', '1')}${s('v', '1')} = ${s('A', '2')}${s('v', '2')}`, 'dar kesitte hız büyük, basınç küçük']],
    // --- elektrostatik
    [/coulomb|elektriksel kuvvet|yükler arası|itme kuvvet|çekme kuvvet/, [`F = k ${F(`${s('q', '1')} ${s('q', '2')}`, k2('d'))}`]],
    [/elektrik alan/, [`E = k ${F('q', k2('d'))}`, 'F = q · E']],
    [/elektrik(sel)? potansiyel|potansiyel fark/, [`V = k ${F('q', 'd')}`, 'W = q · ΔV']],
    [/dokundur|özdeş küre|yük paylaş|topraklan/, [`özdeş kürelerde: q′ = ${F(`${s('q', '1')} + ${s('q', '2')}`, '2')}`, 'yük yarıçapla orantılı paylaşılır; toplam yük korunur']],
    [/kondansatör|elektrik(sel)? sığa|levhalı/, [`C = ${F('q', 'V')}`, `C = ε ${F('A', 'd')}`, `E = ${Y} C ${k2('V')}`]],
    [/paralel levha|levhalar aras/, [`E = ${F('V', 'd')}`, 'F = q · E']],
    // --- elektrik akımı
    [/akım|direnç|ohm|gerilim|volt|ampul|devre/, ['V = I · R', `I = ${F('q', 't')}`]],
    [/seri/, [`${s('R', 'eş')} = ${s('R', '1')} + ${s('R', '2')} + …`]],
    [/paralel/, [`${F('1', s('R', 'eş'))} = ${F('1', s('R', '1'))} + ${F('1', s('R', '2'))} + …`]],
    [/güç(?!lü)|gücü|watt|parlak|kwh|enerji tüket|fatura/, [`P = V · I = ${k2('I')} R = ${F(k2('V'), 'R')}`, 'E = P · t']],
    [/özdirenç|kesit|telin boy/, [`R = ρ ${F('L', 'A')}`]],
    [/emk|üreteç|iç direnç|pil/, [`I = ${F('ε', 'R + r')}`]],
    // --- manyetizma, indüksiyon, AC
    [/manyetik alan|akım geçen tel|bobin|selenoid/, [`düz tel: B = 2k ${F('I', 'd')}`, 'tel kuvveti: F = B · I · L']],
    [/yüklü parçacık|lorentz|manyetik kuvvet/, ['F = q · v · B', `r = ${F('m v', 'q B')}`]],
    [/indüksiyon|manyetik akı|(?:^|[^a-zçğıöşü])akı(?![a-zçğıöşü])|faraday|lenz|dinamo/, ['Φ = B · A', `ε = −${F('ΔΦ', 'Δt')}`, 'hareketli çubuk: ε = B · L · v']],
    [/transformatör/, [`${F(s('V', '1'), s('V', '2'))} = ${F(s('N', '1'), s('N', '2'))}`, `${s('V', '1')}${s('I', '1')} = ${s('V', '2')}${s('I', '2')} (ideal)`]],
    [/alternatif|etkin değer|maksimum değer/, [`${s('V', 'etkin')} = ${F(s('V', 'max'), SQ('2'))}`]],
    // --- dalgalar
    [/dalga|frekans|dalga boyu|ses/, ['v = λ · f', `f = ${F('1', 'T')}`]],
    [/ipte|yay dalga|gerilme kuvvet/, [`v = ${SQ(F('F', 'μ'))}`]],
    [/young|girişim|saçak/, [`Δx = ${F('λ L', 'd')}`]],
    [/tek yarık|kırınım/, [`merkezi aydınlık saçak genişliği = ${F('2 λ L', 'a')}`]],
    [/doppler/, ['yaklaşan kaynak → algılanan f büyük · uzaklaşan → küçük']],
    [/ses rezonans|açık uçlu|kapalı uçlu|hava sütun|borusu/, [`iki ucu açık: L = n ${F('λ', '2')}`, `bir ucu kapalı: L = (2n − 1) ${F('λ', '4')}`]],
    // --- optik
    [/düzlem ayna/, ['görüntü uzaklığı = cisim uzaklığı · boy aynı']],
    [/çukur ayna|tümsek ayna|(?:^|[^a-zçğıöşü])ayna/, [`${F('1', 'f')} = ${F('1', s('d', 'cisim'))} + ${F('1', s('d', 'görüntü'))}`, `f = ${F('r', '2')}`, `büyütme = ${F(s('h', 'g'), s('h', 'c'))} = ${F(s('d', 'g'), s('d', 'c'))}`]],
    [/mercek/, [`${F('1', 'f')} = ${F('1', s('d', 'cisim'))} + ${F('1', s('d', 'görüntü'))}`, `büyütme = ${F(s('d', 'g'), s('d', 'c'))}`]],
    [/kırılma|kırıcılık|snell|ışığın hızı|prizma/, [`${s('n', '1')} sin ${s('θ', '1')} = ${s('n', '2')} sin ${s('θ', '2')}`, `n = ${F('c', 'v')}`]],
    [/tam yansıma|sınır açı/, [`sin ${s('θ', 'sınır')} = ${F(s('n', 'az'), s('n', 'çok'))}`]],
    [/aydınlanma|ışık şiddeti|lüks|lümen/, [`E = ${F('I', k2('d'))}`]],
    [/renk|filtre|boya/, ['ışıkta: kırmızı + yeşil = sarı · kırmızı + mavi = magenta · yeşil + mavi = cyan · üçü = beyaz']],
    // --- modern fizik
    [/foton|ışık enerji|ışığın enerji/, ['E = h · f', `E = ${F('h c', 'λ')}`]],
    [/fotoelektrik|eşik|bağlanma enerji|söküm|fotosel/, [`${s('E', 'k')} = h f − ${s('W', '0')}`, `eşik frekansı: ${s('f', '0')} = ${F(s('W', '0'), 'h')}`]],
    [/de broglie|madde dalga/, [`λ = ${F('h', 'p')} = ${F('h', 'm v')}`]],
    [/bohr|enerji seviye|hidrojen|yörünge|spektrum/, [`${s('E', 'n')} = −${F('13,6', k2('n'))} eV`, `ΔE = ${s('E', 'üst')} − ${s('E', 'alt')} = h f`]],
    [/yarı ömür|yarılanma|radyoaktif|bozunma/, [`N = ${s('N', '0')} · (${Y})<sup>t / T</sup>`]],
    [/görelilik|zaman genişle|boy kısal|ışık hızına yakın|müon|ışık hızının|0,\d+ ?c\b/, [`γ = ${F('1', SQ(`1 − ${F(k2('v'), k2('c'))}`))}`, `Δt = γ · ${s('Δt', '0')} · L = ${F(s('L', '0'), 'γ')}`, `E = m ${k2('c')}`]],
    [/noktasal yük|iki yük|yüklü .*küre|μc|yüklü iki/, [`F = k ${F(`${s('q', '1')} ${s('q', '2')}`, k2('d'))}`, 'etki = tepki: iki yük birbirine EŞİT büyüklükte, zıt yönlü kuvvet uygular']],
    [/elektroskop|topuz|iletken telle|yük.*toplan|sürt.*yüklen|nötr|yüklü çubuk/, ['sürtünmede yalnız elektron geçer; toplam yük korunur', `özdeş iletkenler birleşince: q′ = ${F(`${s('q', '1')} + ${s('q', '2')}`, '2')}`, 'iletkende yük dış yüzeyde, sivri uçlarda toplanır', 'aynı işaretli yükler iter, zıt işaretliler çeker; nötr cisim yüklü cisme çekilir']],
    [/potansiyeli/, [`V = k ${F('q', 'd')}`]],
    [/tekerle|yuvarlan/, [`${s('v', 'merkez')} = ω · r`, 'yere değen nokta: v = 0 · en üst nokta: v = 2 ' + s('v', 'merkez')]],
    [/sarka[çc]/, [`T = 2π ${SQ(F('L', 'g'))}`]],
    [/k₁|k₂|kaynaktan|yol farkı|çizgi üzerinde/, [`yol farkı = |${s('d', '1')} − ${s('d', '2')}| = n · λ → dolgun (katar) çizgi`, `yol farkı = (n − ${Y}) · λ → düğüm çizgisi`]],
    [/kuark|baryon|mezon|lepton|proton ve nötron/, ['proton = u u d · nötron = u d d', `u: +${F('2', '3')} e · d: −${F('1', '3')} e`, 'baryon: 3 kuark · mezon: kuark + karşıt kuark']],
    [/yarı iletken|n-tipi|p-tipi|silisyum|fosfor|bor|değerlik/, ['5 değerlikli katkı (P, As) → n-tipi (fazla elektron)', '3 değerlikli katkı (B, Al) → p-tipi (hol)']],
    [/pozitron|yok olma|pet|anihilasyon/, [`e<sup>+</sup> + e<sup>−</sup> → 2γ · her foton E = ${s('m', 'e')} ${k2('c')} ≈ 0,511 MeV`]],
    [/kutu|kuyu|parçacık.*kutu/, [`${s('E', 'n')} = ${F(`${k2('n')} ${k2('h')}`, `8 m ${k2('L')}`)}`, `${s('E', 'n')} ∝ ${F(k2('n'), k2('L'))}`, 'n. durumda kutu içinde n − 1 düğüm (olasılık sıfır) noktası']],
    [/engel|tünelleme|geçme olasılığı/, ['T ≈ e<sup>−2κa</sup> · kalınlık (a) artınca olasılık üstel azalır']],
    [/birim hücre|kübik|bcc|fcc/, ['basit kübik: 1 atom · hacim merkezli (BCC): 2 · yüzey merkezli (FCC): 4', `köşe atomu ${F('1', '8')} · yüz atomu ${F('1', '2')} · merkez atomu 1 sayılır`]],
    [/orbital|ml\b|m<sub>l<\/sub>|kuantum sayı/, ['l için ml: −l … +l → (2l + 1) değer', 'n için l: 0 … n − 1']],
    [/kübit|ψ|süperpozisyon|dolanık/, ['|ψ⟩ = α|0⟩ + β|1⟩ · P(0) = |α|² · P(1) = |β|²', '|α|² + |β|² = 1 · dolanık çiftte biri ölçülünce diğeri belirlenir']],
    [/kırmızıya kayma|gökada|hubble/, [`z = ${F('Δλ', s('λ', '0'))} ≈ ${F('v', 'c')}`, `v = ${s('H', '0')} · d (Hubble)`]],
    [/kara delik|olay ufku|schwarzschild/, [`${s('R', 's')} = ${F(`2 G M`, k2('c'))}`]],
    [/mıknatıs|kutup/, ['mıknatıs kırılınca her parça yine N ve S kutuplu olur (tek kutup yoktur)', 'aynı kutuplar iter, zıt kutuplar çeker']],
    [/tabana uygula|kap tabanı|ağzı dar|ağzı geniş/, ['taban basıncı: P = h · d · g · taban kuvveti: F = P · A', 'ağzı dar kapta tabana kuvvet > suyun ağırlığı; ağzı geniş kapta <']],
    [/uzay|tübitak|türksat|kurum/, ['Türkiye Uzay Ajansı (TUA): Türkiye\'nin uzay çalışmalarını yürütür']],
    [/(^|[^a-z])mr(?![a-z])|manyetik rezonans/, ['MR: güçlü manyetik alan + radyo dalgaları (iyonlaştırıcı değil)', 'röntgen/BT: X ışını · PET: pozitron–elektron yok olması (gama)']],
    [/bilimsel|teori|hipotez|kanun|model/, ['hipotez: test edilebilir öneri · teori: kanıtlarla desteklenmiş açıklama (değişebilir) · kanun: olayın NASIL olduğunu söyler', 'bilimsel bilgi kesin değildir; yeni kanıtlarla değişebilir']],
    [/yer değiştirme|alınan yol/, ['yer değiştirme = son konum − ilk konum (vektör)', 'alınan yol = gidilen toplam uzunluk (skaler) · düz yolda tek yönde gidilirse ikisi eşit']],
    [/yenilenebilir|santral|enerji kaynağ/, ['yenilenebilir: güneş, rüzgâr, hidroelektrik, jeotermal, biyokütle, dalga', 'yenilenemez: kömür, petrol, doğal gaz, nükleer']],
    [/eğik geçer|havadan suya|sudan havaya|ortam değiştir/, ['az yoğun → çok yoğun ortam: ışık normale YAKLAŞIR, hızı azalır', `${s('n', '1')} sin ${s('θ', '1')} = ${s('n', '2')} sin ${s('θ', '2')}`]],
    [/gölge/, ['noktasal kaynak: yalnız tam gölge · geniş kaynak: tam gölge + yarı gölge', 'kaynak büyürse tam gölge küçülür, yarı gölge büyür']],
    [/alan çizgi/, ['alan çizgileri (+) yükten çıkar, (−) yüke girer', 'çizgilerin sık olduğu yerde alan şiddetli; çizgiler kesişmez']],
    [/α parçacı|alfa|beta|gama|kütle numara|atom numara/, [`α bozunması: <sup>A</sup><sub>Z</sub>X → <sup>A−4</sup><sub>Z−2</sub>Y + <sup>4</sup><sub>2</sub>α`, 'β⁻ bozunması: Z bir artar, A değişmez · γ: A ve Z değişmez']],
    [/terazi/, ['eşit kollu terazi: sol kefedeki kütle = sağ kefedeki kütle ise denge', 'ağır basan kefedeki toplam kütle büyüktür']],
    [/cisim gerçek|odak|sanal görüntü|gerçek görüntü|ters görüntü|düz görüntü|görüntünün|aynanın önün|merceğin önün/, [`${F('1', 'f')} = ${F('1', s('d', 'cisim'))} + ${F('1', s('d', 'görüntü'))}`, 'çukur ayna / ince kenarlı mercek: cisim odaktan uzaktaysa gerçek ve ters, odak içindeyse sanal ve düz görüntü', 'tümsek ayna / kalın kenarlı mercek: her zaman sanal, düz, küçük görüntü']],
    [/dönme kinetik|eylemsizlik moment|açısal momentum|dönen|yuvarlan/, [`${s('E', 'dönme')} = ${Y} I ${k2('ω')}`, 'L = I · ω (dış tork yoksa korunur)']],
    [/elektron durum|spin|kabuk/, ['n. kabukta en fazla 2n² elektron', '(n, l, m<sub>l</sub>, m<sub>s</sub>): m<sub>s</sub> = ±½']],
    [/compton/, [`Δλ = ${F('h', `${s('m', 'e')} c`)} (1 − cos θ)`]],
    [/siyah cisim|wien|ısıl ışıma/, [`${s('λ', 'max')} · T = sabit`]],
  ];
  const GENEL = ['ivme|hızlan', 'sabit hız', 'grafi', 'net kuvvet', 'ağırlık', 'güç|watt', 'akım|direnç', 'dalga|frekans', 'basınç/', 'periyot|frekans', 'potansiyel enerji', 'kinetik'];
  const genelMi = re => GENEL.some(g => String(re).includes(g));
  const duz = h => String(h || '').replace(/<[^>]+>/g, ' ').toLowerCase();
  const say = h => /\d/.test(String(h).replace(/<su[bp]>[^<]*<\/su[bp]>/g, '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ''));
  const _d = document.createElement('div');
  const anahtar = h => h.replace(/<[^>]+>|\s/g, '');
  // çözümdeki ve bilgideki sarı çerçeveli formüller (sayı içermeyenler)
  function cerceveli(Q) { _d.innerHTML = (Q.s || []).concat(Q.b || []).join(' '); return [..._d.querySelectorAll('.fm')].filter(e => !e.parentElement.closest('.fm')).map(e => e.outerHTML).filter(h => !say(h)); }
  function kutuphane(Q) { const kok = duz(Q.t), sik = duz((Q.o || []).join(' ')), cozum = duz((Q.s || []).join(' ')), soru = kok + ' ' + sik;
    const ok_ = [], sk = [], gen = [], sonra = [];
    K.forEach(([re, L]) => { if (genelMi(re)) { if (re.test(soru)) gen.push(...L); else if (re.test(cozum)) sonra.push(...L); }
      else if (re.test(kok)) ok_.push(...L); else if (re.test(sik)) sk.push(...L); else if (re.test(cozum)) sonra.push(...L); });
    const L = ok_.concat(sk, gen); return (L.length ? L : sonra).map(f => `<span class="fm">${f}</span>`); }   // öncelik: soru kökü > şıklar > genel > çözüm   // önce sorunun kendi konusu (özel), sonra genel; soru metni eşleşmezse çözüme bakılır
  // soruFormul'un bulduklarını tamamlar: en fazla 5 formül, tekrar yok
  // iç içe çerçeveyi tek çerçeveye indir; aynı formülü (yalnız alt indis adı farklı: t_ç / t_çıkış) bir kez göster
  const tekCerceve = h => { _d.innerHTML = h; _d.querySelectorAll('.fm .fm').forEach(e => { e.replaceWith(...e.childNodes); }); const d = _d.firstElementChild;
    if (d && d.classList.contains('fm') && d.childElementCount === 1 && d.firstElementChild.classList.contains('fm')) d.replaceWith(d.firstElementChild); return _d.innerHTML; };
  const imza = h => anahtar(h.replace(/<sub>[^<]*<\/sub>/g, '_'));
  function tamamla(Q, L) { const gor = new Set(), out = [];
    const ekle = h0 => { const h = tekCerceve(h0), k = imza(h); if (!k || gor.has(k)) return; gor.add(k); out.push(h); };
    (L || []).forEach(ekle); cerceveli(Q).forEach(ekle); if (out.length < 3) kutuphane(Q).forEach(ekle);
    return out.slice(0, 5); }
  window.FORMUL = { K, tamamla, kutuphane, cerceveli };
})();
