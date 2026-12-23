'use strict';
// =====================================================================================================
// SORU AYARI — soru ekrandayken sahne CEVABI SEZDİRMESİN (bütün konular için tek yer).
//  1) Kural: soruda, Verilenler'de ya da ölçek/eksen yazılarında olmayan sayı (sahnenin hesapladığı değer) cevaplanana kadar gösterilmez.
//     "K: 100 g · 42,5 °C" → "K: 100 g",  "Fk = 7 N" → "Fk",  sorulan değer → "v = ?"
//  2) AYAR: soruya özel istisnalar (anahtar = boşluksuz soru metninin başı):
//     gizle: cevaba kadar görünmeyecek etiket ve ok kimlikleri · acik: değeri görünsün istenen kimlikler · yaz: etikete cevaba kadar yazılacak yazı
// =====================================================================================================
(() => {
  const AYAR = {
    "Aytaç;özdeşçiviler,yalıtılmıştellerveiçdirenciönemsiz": {"acik": ["msK", "msL", "msP", "msR"]},
    "Aşağıdakilerdenhangisivektörelbirbüyüklüktür?": {"gizle": ["f1b5", "f1F"]},
    "Birotomobil54km/hhızlagidiyor.Buhızkaçm/s'dir?": {"gizle": ["f1b5", "f1F"]},
    "I.KuvvetII.ElektrikakımıIII.ÖzkütleIV.Maddemiktarıbüyüklükle": {"gizle": ["k3K"]},
    "Hız,kütle,kuvvet,enerji,ivme,zamanbüyüklüklerindenkaçtanesiv": {"gizle": ["k3K"]},
    "KuvvethangialetleölçülürveSIbiriminedir?": {"gizle": ["k3a"]},
    "Kenarıaolanbirküpünkenarı2ayapılırsadayanıklılığınasıldeğişi": {"gizle": ["yzC"], "yaz": {"yzA": "a", "yzB": "2a"}},
    "Suyüzeyindedurançelikiğne,suyadeterjandamlatılıncabatıyor.Ha": {"gizle": ["yzT"]},
    "AynımaddedenyapılmışküpbiçimliX,Y,Zcisimlerininkenarlarısıra": {"gizle": ["k3a", "k3b", "k3c", "k3K"]},
    "Birmobilyaustasıaynıtahtadanbirtaburevebütünboyutları2katıol": {"gizle": ["k3a", "k3b", "k3c", "k3K"]},
    "Arabadurgunhâlden4m/s²ivmeyle5shızlanıyor.Busüredekaçmetreyo": {"gizle": ["f3m0", "f3m1", "f3m2", "f3m3", "f3m4", "f3m5", "f3m6", "f3m7", "f3m8", "f3m9", "f3m10", "f3m11", "f3m12"]},
    "Karacıx=0'dan+10m/s,Laracıx=60m'den−5m/silesabithızlahareket": {"acik": ["k4v1", "k4v2"]},
    "μs=0,4veμk=0,3olanzemindeduran5kg'lıkkoliye15Nyataykuvvetuyg": {"yaz": {"k4K": "m = 5 kg · F = 15 N · μs = 0,4 · μk = 0,3"}},
    "Kutuyutaşıyanbirionuyereparalelsabithızla4myürütüyor.Taşıyan": {"gizle": ["enT"]},
    "40kg'lıkyükü3myüksekliğe6s'desabithızlaçıkaranmotorunverimi%": {"gizle": ["enT"]},
    "−20°C'deki100gbuzuntamamını0°C'desuyapmakiçinkaçkalorigereki": {"gizle": ["hsT"]},
    "GenleşmekatsayısıλK>λLolanKveLmetallerindenyapılmışbimetalşe": {"gizle": ["hsT", "hsA", "hsB"]},
    "Su0°C'den4°C'yeısıtılıyor.Hangisidoğrudur?": {"gizle": ["hsT", "hsA", "hsB"]},
    "K,L,Mkaplarında20°C'desırasıyla100g,200gve300gsuvardır.Eşitg": {"gizle": ["k2K"]},
    "AynıkaplardaK'dekisu6000calaldıysasıcaklığıkaç°C'yeçıkar?": {"gizle": ["k2K"]},
    "EşitkütleliX,Y,Zsıvılarınaeşitısıverilincesıcaklıkartışları1": {"gizle": ["k2K"]},
    "Ortasındadelikbulunanmetallevhaısıtılıyor.Levhanındışyarıçap": {"gizle": ["k2b"]},
    "I.DemiryoluraylarınınarasındaboşlukbırakılmasıII.Elektriktel": {"gizle": ["k2K"]},
    "200gsu20°C'den60°C'yeısıtılıyor.Suyakaçkaloriısıverilmiştir?": {"gizle": ["k2a", "k2c"]},
    "Triboelektriksıradacam,ipektenöncegelir.Camçubukipeğesürtülü": {"gizle": ["esT"]},
    "Yüklübirçubuknötrkâğıtparçalarınayaklaştırılıyor.Kâğıtlarınb": {"gizle": ["esT"]},
    "(−)yüklüelektroskobuntopuzunabirKcismidokunmadanyaklaştırılı": {"gizle": ["esT", "esB", "esC"]},
    "Üstüdelikli,nötr,içiboşmetalkapbirelektroskobabağlı.+4qyüklü": {"gizle": ["esB", "esT"]},
    "Yıldırımdüşenbirarabanıniçindekiyolcununzarargörmemesininseb": {"gizle": ["esT", "esA", "esB"]},
    "İdealüreteceseribağlıözdeşüçlambadanL3sökülüyor.L1veL2içinne": {"gizle": ["dvT"]},
    "12V'luküretece4Ωve4Ω'lukampullerseribağlı.AmpermetreveR1'eba": {"gizle": ["k5K"]},
    "12V'luküretece6Ωve3Ω'lukdirençlerparalelbağlanıyor.Anakoldak": {"gizle": ["k5K"]},
    "Aynıdevredehangidirençdahaçokısınır(güç)?": {"gizle": ["k5K"], "acik": ["k5c", "k5d"]},
    "Herbiri12Volanikipildenbiritersbağlanırsa8Ω'lukdevredengeçen": {"gizle": ["k5K"]},
    "Seridevredeakımlambalardangeçerken\"harcanır\"mı?": {"gizle": ["k5K"]},
    "Aynıcisminözkütlesikaçg/cm³'tür?": {"acik": ["bsG", "bsT"]},
    "Suiçindebırakıldığıyerdekalanbircisimiçin;I.Özkütlesisuyunöz": {"gizle": ["bsK"]},
    "20kg'lıkdikdörtgenkutununyüzeyalanları0,1m²,0,2m²ve0,4m².Kut": {"gizle": ["bsK"]},
    "Işıkhavadan(n=1)kırıcılıkindisi√3olancama60°gelmeaçısıylagir": {"acik": ["opD"]},
    "Aralarında120°açıbulunan10N'lukikikuvvetinbileşkesikaçN'dur?": {"gizle": ["v1t", "v1R"]},
    "10kg'lıkkutuilezeminarasındaμs=0,5veμk=0,3.Durankutuya40Nyat": {"gizle": ["nwT"]},
    "Bu4saniyedearabakaçmetreyolalır?": {"gizle": ["a4m0", "a4m1", "a4m2", "a4m3", "a4m4", "a4m5", "a4m6", "a4m7", "a4m8", "a4m9", "a4m10", "a4m11", "a4m12", "a4m13", "a4m14", "a4m15", "a4m16", "a4m17", "a4m18", "a4m19", "a4m20", "a4m21", "a4m22", "a4m23"]},
    "Durgunaraba4m/s²sabitivmeyle5shızlanıyor.Busüredekaçmyolalır": {"gizle": ["a4m0", "a4m1", "a4m2", "a4m3", "a4m4", "a4m5", "a4m6", "a4m7", "a4m8", "a4m9", "a4m10", "a4m11", "a4m12", "a4m13", "a4m14", "a4m15", "a4m16", "a4m17", "a4m18", "a4m19", "a4m20", "a4m21", "a4m22", "a4m23"]},
    "20m/silegidenaraba5m/s²ilefrenyapıyor.6ssonrakonumu,frenbaşl": {"gizle": ["a4m0", "a4m1", "a4m2", "a4m3", "a4m4", "a4m5", "a4m6", "a4m7", "a4m8", "a4m9", "a4m10", "a4m11", "a4m12", "a4m13", "a4m14", "a4m15", "a4m16", "a4m17", "a4m18", "a4m19", "a4m20", "a4m21", "a4m22", "a4m23"]},
    "4kg'lıkaraba5m/sileduran1kg'lıkarabayaçarpıpyapışıyor.Ortakh": {"gizle": ["m7t"]},
    "Destekten1msolda60Nvar.Dengelemeiçindestekten3msağakaçN'luky": {"gizle": ["t8t"]},
    "Kütlesizçubukdengede.Desteğinçubuğauyguladığıtepkikuvvetikaç": {"acik": ["t8a", "t8b"]},
    "Soluçta2kg,sağuçta(x=8m)6kgvar.Kütlemerkezisoluçtankaçmuzakt": {"gizle": ["k9t", "k9m"]},
    "x=0'da1kg,x=3m'de2kg,x=6m'de3kgvar.Kütlemerkezikaçm'dedir?": {"gizle": ["k9t", "k9m"]},
    "4muzunluğunda2kg'lıktürdeşçubuğunsağucuna2kg'lıkcisimasılıyo": {"gizle": ["k9t", "k9m"]},
    "Yatayzemindekibirdolapnezamandevrilmeyebaşlar?": {"gizle": ["k9t", "k9m"]},
    "8m'likkütlesizçubuğunsolucunda2kg,sağucunda6kgvar.Kütlemerke": {"gizle": ["k9t", "k9m"]},
    "x=0'da1kg,x=4m'de1kg,x=8m'de2kgvar.Kütlemerkezikaçm'dedir?": {"gizle": ["k9t", "k9m"]},
    "6muzunluğunda3kg'lıktürdeşçubuğunsağucuna3kg'lıkcisimasılıyo": {"gizle": ["k9t", "k9m"]},
    "Kütlemerkeziortadaolansimetrikbirsistemesağucaekkütlekonursa": {"gizle": ["k9t", "k9m"]},
    "Türdeşvesimetrikcisimleriçin,I.Kütlemerkezisimetrimerkezinde": {"gizle": ["k9t", "k9m"]},
    "Ağırlığıönemsizçubuğunbirucunam,diğerucuna3mkütlelicisimlera": {"gizle": ["k9t", "k9m"]},
    "Sabitmakarada120N'lukyüküsabithızlaçekmekiçinkaçNkuvvetgerek": {"gizle": ["b10t"]},
    "AynıyükhareketlimakarayaasılırsakaçNkuvvetgerekir?": {"gizle": ["b10t"]},
    "Hareketlimakaraylayükün1,5myükselmesiiçinipkaçmçekilmelidir?": {"gizle": ["b10t"]},
    "2muzunluğundakütlesizlevyededestek,ucundaki400N'lukyükten0,4": {"gizle": ["b10t"]},
    "Sabitmakarayla90N'lukyükdengedetutuluyor(sürtünmevemakaraağı": {"gizle": ["b10t"]},
    "Aynı90N'lukyükhareketlimakarayaasılırsakaçNkuvvetledengedetu": {"gizle": ["b10t"]},
    "Hareketlimakaradaip2mçekilirseyükkaçmyükselir?": {"gizle": ["b10t"]},
    "Hareketlimakarayla100N'lukyükkaldırılırkenipe60Nkuvvetuygula": {"gizle": ["b10t"]},
    "120N'lukyükhareketlimakarayaasılıyor(makaraağırlığıvesürtünm": {"gizle": ["b10t"]},
    "Sürtünmesizveağırlıksızbasitmakineleriçin,I.Hareketlimakarad": {"gizle": ["b10t"]},
    "Sürtünmesizeğikdüzlemdebiryüksabithızlabelirlibiryüksekliğeç": {"gizle": ["b10t"]},
    "Hareketlimakarakuvvettenkazançsağlıyorsaiştendekazançsağlarm": {"gizle": ["b10t"]},
    "Pnoktasına+2μC'lukyükkonursayükeetkiedenkuvvetkaçNolur?": {"acik": ["e11a"]},
    "+1μCve+4μC'lukyükler3maralıklı.Aralarındaalanınsıfırolduğuno": {"gizle": ["e11t", "e11e1", "e11e2", "e11n", "e11p"]},
    "Şekildekialançizgileriiçinaşağıdakilerdenhangisidoğrudur?": {"gizle": ["eaT", "eaQ", "eaQ2"]},
    "Paralellevhalararasındadurgunbırakılanbirelektronnasılhareke": {"gizle": ["eaT"]},
    "+4μCve+9μC'lukyükler5maralıklı.Aralarındabileşkealanınsıfıro": {"gizle": ["e11e1", "e11e2", "e11t", "e11n", "e11p"]},
    "Levhalararasınakonanbirelektronhangilevhayadoğruhızlanır?": {"gizle": ["c13F"]},
    "Çubuğaetkiedenmanyetikkuvvetinyönünedir?": {"gizle": ["m14F", "m14D"]},
    "Raylarüzerindeçekilençubuktanindüksiyonakımıgeçiyor.Alanınbu": {"gizle": ["m14F", "m14D"]},
    "BirACkaynağınenbüyükgerilimi1002V'tur.VoltmetrekaçVgösterir?": {"gizle": ["t15t"]},
    "N₁=400,N₂=100sarımlıtransformatörünbirincibobinine220Vuygula": {"gizle": ["t15t"]},
    "Birincibobinden2AakımgeçiyorsaikincibobindenkaçAgeçer?(ideal": {"gizle": ["t15t"]},
    "Kaynak220V'lukdoğruakımkaynağıyladeğiştirilirseikincibobinin": {"gizle": ["t15t"]},
    "Hidrojenatomundan=2seviyesininenerjisikaçeV'tur?": {"gizle": ["a21n1"]},
    "Elektronn=4'tenn=2'yeinerkenyayılanfotonunenerjisikaçeV'tur?": {"gizle": ["a21n1"]},
    "Dalgaboyu620nmolanışığınbirfotonununenerjisikaçeV'tur?": {"yaz": {"p22t": "Foton enerjisi = ?"}},
    "Aşağıdakilerdenhangisilazerışığınınbirözelliğideğildir?": {"gizle": ["u23t"]},
    "n=3durumundakutununiçinde(duvarlarhariç)bulunmaolasılığınıns": {"gizle": ["k2e2"]},
    "Hacimmerkezlikübik(BCC)birimhücreyekaçatomdüşer?": {"gizle": ["kht"]},
    "Safsilisyumaazmiktardafosfor(5değerlikli)katılırsanetüryarıi": {"gizle": ["pnn", "pnp"]},
    "Kritiksıcaklığı92KolanYBCO,sıvıazotunkaynamanoktasında(77K)h": {"gizle": ["sut"]},
    "Süperiletkenbirhalkadabaşlatılanakım,halkaTc'ninaltındatutul": {"gizle": ["sut"]},
    "Birnoktadaelektrikalanınbüyüklüğü300V/misemanyetikalankaçT'd": {"gizle": ["emt"]},
    "Uyarılmışsalmadaçıkanikincifotongelenfotonagörenasıldır?": {"gizle": ["lzt"]},
    "Nüfusterslenmesinedemektir?": {"gizle": ["lzt"]},
    "He-4çekirdeğininkütleeksikliği0,0304u'dur.Bağlanmaenerjisiya": {"gizle": ["nkt"]},
    "He-4içinnükleonbaşınabağlanmaenerjisiyaklaşıkkaçMeV'tur?": {"gizle": ["nkt"]},
    "Kuarkyapısıuudolanparçacığınyükükaçe'dir?": {"yaz": {"pft": "Proton = uud · yük = ?"}},
    "Nötronunkuarkyapısıhangisidir?": {"gizle": ["pq0", "pq1", "pq2"], "yaz": {"pft": "Nötron = ?"}},
    "|ψ⟩=12|0⟩+12|1⟩durumundakikübitölçülürse1çıkmaolasılığınedir": {"gizle": ["kqt"]},
    "X(NOT)kapısı|0⟩durumununeyedönüştürür?": {"gizle": ["kqt", "kqv"]},
    "100Mpcuzaklıktakibirgökadabizdenkaçkm/shızlauzaklaşır?": {"gizle": ["akt"]},
    "Bugökadanınışığındakikırmızıyakaymazyaklaşıkkaçtır?": {"gizle": ["akt"]}
  };
  const duz = h => String(h == null ? '' : h).replace(/<[^>]+>/g, '').replace(/[\s\u00a0]+/g, ''), ANAH = Object.keys(AYAR);
  const ALT = '₀₁₂₃₄₅₆₇₈₉', kesirsiz = h => { let s = String(h), o; do { o = s; s = s.replace(/<span class="fr">\s*<span>(?:(?!<span)[\s\S])*?<\/span>\s*<span>(?:(?!<span)[\s\S])*?<\/span>\s*<\/span>/g, ' ¦ '); } while (s !== o); return s; };
  const yazi = h => String(h).replace(/<sub>([^<]*)<\/sub>/g, (_, t) => t.replace(/\d/g, d => ALT[d])).replace(/<sup>2<\/sup>/g, '²').replace(/<sup>3<\/sup>/g, '³').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  const OLCEK = /^[−-]?[\d.,]+\s*[a-zçğıöşü°μΩ/³²]{0,4}\??$/i, kok = k => k.replace(/\d+$/, '');
  // metindeki [sayı, birim] çiftleri (indisler ve kesirler sayılmaz)
  const ciftler = h => { const t = yazi(kesirsiz(h).replace(/<sub>[\s\S]*?<\/sub>/g, '')).replace(/[\u00a0\u202f]/g, ' ').replace(/·\s*10(<sup>)?[⁻⁰¹²³⁴-⁹−-]*\d*/g, ' '), L = []; SAYI_RE.lastIndex = 0; let m; while ((m = SAYI_RE.exec(t))) { if (/[A-Za-zçğıöşüÇĞİÖŞÜ]$/.test(t.slice(0, m.index))) continue; L.push([sayiOku(m[0]), birimBul(t.slice(m.index + m[0].length))]); } return L; };
  const parcala = h => String(h).split(/<br\s*\/?>|\n/).flatMap(s => { const P = []; s.split(/\s+·\s+/).forEach(p => { if (P.length && !/[=:≈]|[a-zçğıöşü]{3}/i.test(yazi(p)) && !/\d\s*[a-zçğıöşü°%]/i.test(yazi(p))) P[P.length - 1] += ' · ' + p; else P.push(p); }); return P; }).filter(p => yazi(p));
  const SA = {
    AYAR, duz,
    bul(q) { if (!q || !q.t) return null; if (q._sa !== undefined) return q._sa; const t = duz(q.t), k = ANAH.find(a => t.startsWith(a)); return (q._sa = k ? AYAR[k] : null); },
    gizli(id) { const Q = GAME.q; if (!Q || Q.answered || Q.ders) return false; const a = this.bul(Q.q); return !!(a && a.gizle && a.gizle.includes(id)); },
    // soruda verilen değerler (soru "Aynı…", "Bu…" diye başlıyorsa önceki soru ve cevabı da verilmiş sayılır)
    verilen(Q) { if (Q._ver) return Q._ver; let t = Q.q.t + ' | ' + ((GAME.M && GAME.M.data) || []).map(d => d[0] + ' ' + d[1]).join(' | '); const q = Q.q;
      if (/^\s*(Aynı|Bu|Çubuğa|Devreden|Bloğun|Genlik|Birinci)/.test(yazi(q.t)) && GAME.M) for (let i = GAME.i - 1, n = 0; i >= 0 && n < 2; i--) { const p = GAME.M.steps[i].q; if (p && p.o) { t += ' | ' + p.t + ' | ' + p.o[0]; n++; } }
      Q._verHam = t; return (Q._ver = ciftler(t)); },
    olcek(k, d) { if (/^(tb|gr|bsg|k4g)/.test(k)) return true; const h = d._h != null ? d._h : d.innerHTML; if (!OLCEK.test(yazi(h))) return false; const r = kok(k); const D = []; for (const a in TAG) if (TAG[a]._on && kok(a) === r) { const y = yazi(TAG[a]._h != null ? TAG[a]._h : TAG[a].innerHTML); if (OLCEK.test(y)) D.push(sayiOku(y)); }
      if (D.length < 4) return false; D.sort((a, b) => a - b); const f = D[1] - D[0]; return D.every((v, i) => !i || Math.abs(v - D[i - 1] - f) <= Math.abs(f) * 0.02); },   // eşit aralıklı sayılar = ölçek
    turetilmis(p, V) { return ciftler(p).some(([v, b]) => !V.some(([w, c]) => Math.abs(v - w) < 1e-9 && (b === c || !b || !c))); },
    // etiketin soru boyunca görünecek hâli: null = olduğu gibi, '' = hiç gösterme, yazı = bunu göster
    yaz(k, d, re) { const Q = GAME.q; if (!Q || Q.answered || Q.ders || !Q.q.o || k === 'qlab' || this.olcek(k, d)) return null; const h = d._h != null ? d._h : d.innerHTML, a = this.bul(Q.q); if (a && a.acik && a.acik.includes(k)) return null; if (a && a.yaz && a.yaz[k] != null) return a.yaz[k];
      const V = this.verilen(Q), P = parcala(h), kart = d.classList.contains('chip'), S = []; let degisti = false;
      for (const p of P) { const siz = !!(re && re.test(p)), tur = !siz && this.turetilmis(p, V); if (!siz && !tur) { S.push(/class="fr"/.test(p) ? null : yazi(p)); continue; } degisti = true; const t = yazi(kesirsiz(p)), e = /^([^=≈:]*)[=≈:]/.exec(t), ad = (e ? e[1] : t.replace(/[×(]?[+−-]?\d[\s\S]*$/, '')).replace(/[¦×(]/g, '').trim();
        if (siz && ad) S.push(ad + ' = ?'); else if (tur && ad && ad.length < 18 && P.length === 1 && (!kart || (Q.q.f || []).includes(k))) S.push(ad); }
      if (!degisti) return re && re.test(h) ? '' : null; return S.filter(Boolean).join(' · '); }
  };
  window.SORUAYAR = SA;
})();
