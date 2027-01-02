/* Kritik Kazanım Takip · Kazanım cümlesinden konu adı
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
'use strict';

// Kazanım cümlesinde konunun adı geçmeyebilir ("Hayvanları tanır" → "Canlıların Sınıflandırılması"). Kelime benzerliği bunları
// bulamaz ya da yanlış bulur; bu tabloda sınav türüne ve derse göre karşılıkları yazılıdır. Elle yapılan eşleştirme her zaman önceliklidir.
// Satır: [konu adı, cümlede aranan kalıp]. "Ders|Konu" yazılırsa konu o dersin listesindedir.
const KAZANIM_KONU = {
  TYT: {
    Türkçe: [['Paragrafta Anlam', /ana fikr|ana düşünce|yardımcı (fikir|düşünce)/], ['Anlatım Biçimleri', /düşünceyi geliştirme yollar|anlatım biçim/]],
    Matematik: [['Mutlak Değer', /mutlak değer/], ['Denklem Çözme', /bir bilinmeyenli denklem/], ['Kümeler', /^kümelerde/], ['Oran Orantı', /oran ve orantı/], ['Bölme ve Bölünebilme', /bölünebilme/], ['Köklü Sayılar', /köklü ifade/], ['Üslü Sayılar', /üslü ifade/], ['Mantık', /önerme/], ['İstatistik', /veri grup|merkez[iî] eğilim|yayılım ölçü/], ['Kombinasyon', /kaç farklı şekilde seçil/]],
    Fizik: [['Madde ve Özellikleri', /özkütle/], ['Optik', /renkli görül|ayna|mercek|kırılma/], ['Hareket ve Kuvvet', /ortalama hız|etki-tepki/], ['Isı, Sıcaklık ve Genleşme', /enerji iletim yol|h[aâ]l değişim/], ['Fizik Bilimine Giriş', /fiziksel nicelik/]],
    Kimya: [['Kimya Bilimi', /kimyacıların|laboratuvar/], ['Maddenin Halleri', /viskozite|buhar basınc|buharlaşma/], ['Kimyanın Temel Yasaları', /mol sayısı/], ['Karışımlar', /çözelti|çözünmüş madde/], ['Periyodik Sistem', /periyodik özellik/], ['Kimyasal Tür Arası Etkileşimler', /hidrojen ba[ğg]/]],
    Biyoloji: [['Canlıların Temel Bileşenleri', /nükleik asit|enzim|lipit|protein|karbonhidrat|inorganik/], ['Kalıtım', /soyağa|soy ağa|otozomal/], ['Hücre Zarından Madde Geçişi', /moleküllerin taşınma/], ['Hücre ve Organelleri', /hücresel yapı/], ['Canlıların Sınıflandırılması', /hayvanları tanır|bitkileri tanır|mantarları/], ['Mayoz ve Eşeyli Üreme', /mitoz ve mayoz|mayoz/], ['Mitoz ve Eşeysiz Üreme', /mitoz/], ['Ekosistem Ekolojisi', /madde döngü/]],
    Coğrafya: [['Harita Bilgisi', /harita(ları|ya|larda)/], ['İklim Bilgisi', /hava olay|iklim eleman/], ["Dünya'nın Yapısı ve Oluşum Süreci", /tektonik|iç kuvvet|dış kuvvet/], ['Çevre ve Toplum', /afet/], ["Nüfus-Türkiye'de Nüfus", /nüfus/]],
    Tarih: [['İlk Türk Devletleri', /islamiyet öncesi/], ['Türkiye Tarihi', /anadolu'daki ilk türk/], ['Türk-İslam Devletleri', /büyük selçuklu/], ['1. Dünya Savaşı – Milli Mücadeleye Hazırlık Dönemi', /kuvay|büyük millet meclisinin açıl/], ['Beylikten Devlete (1300-1453)', /tımar sistem/], ['Kurtuluş Savaşında Cepheler', /mill[iî] mücadele sonucunda/], ['Türk İnkılabı', /^siyasi alanda meydana gelen/]],
    Felsefe: [['Felsefenin Alanı', /felsefi düşüncenin|akıl yürütme|felsefi bir görüş/], ['20. Yüzyıl Felsefesi', /20\. yüzyıl f/], ['18. Yüzyıl - 19. Yüzyıl Felsefesi', /18\. yüzyıl/]],
    'Din Kültürü ve Ahlak Bilgisi': [['İnsan ve Din (İnanç)', /allah'ı tanır|iman/], ['Vahiy ve Akıl', /bilginin kaynak/], ['İslamda Değerler, Sanat ve Laiklik', /islam medeniyetinin|yerilen|temel değer/]],
  },
  AYT: {
    'Türk Dili ve Edebiyatı': [['Edebi Bilgiler (Şiir Bilgisi)', /ahengi sağlayan/], ['Halk Edebiyatı', /halk şair/], ['Tanzimat Edebiyatı', /tanzimat/], ['Servetifünun Edebiyatı', /servetifünun/], ['Divan Edebiyatı', /divan edebiyat/], ['Cumhuriyet Romanı', /1923.*roman/]],
    Matematik: [['Mantık', /önerme/], ['Trigonometri', /trigonometrik/]],
    Fizik: [['Elektrik Alan ve Potansiyel', /elektriksel kuvvet|elektrik alan/], ['İtme ve Momentum', /çizgisel momentum/], ['Çembersel Hareket', /açısal momentum|çembersel hareket/], ['Atışlar', /atış hareket/], ['Basit Harmonik Hareket', /harmonik|sarka/], ['Büyük Patlama ve Radyoaktivite', /radyoaktif|büyük patlama/], ['İndüksiyon, Alternatif Akım ve Transformatörler', /indüktans|transformatör/], ['Modern Fizik', /compton|fotoelektrik|enerji-frekans/], ['Kuvvet, Tork ve Denge', /denge şart/], ["Newton'un Hareket Yasaları", /net kuvvet/], ['Manyetik Alan ve Manyetik Kuvvet', /akım geçen iletken|manyetik alan/], ['Atom Modelleri', /atomun uyarıl/], ['Modern Fiziğin Teknolojideki Uygulamaları', /güneş pil/]],
    Kimya: [['Modern Atom Teorisi', /periyodik özellik/], ['Gazlar', /gaz yasa/], ['Tepkimelerde Hız ve Denge', /tepkime hız|dengeyi etkileyen|ph de[ğg]er|asit\/baz/], ['Kimya ve Elektrik', /galvanik|elektroliz/], ['Karbon Kimyası', /karbon allotrop|hibritleş/], ['Organik Kimya', /alken|alkan|alkin/]],
    Biyoloji: [['Genetik Şifre ve Protein Sentezi', /protein sentez/], ['Destek ve Hareket Sistemi', /iskelet kas/], ['Solunum Sistemi', /alveol/], ['Dolaşım ve Bağışıklık Sistemi', /kalbin çalış/], ['Üriner Sistem', /idrar/], ['Komünite ve Popülasyon Ekolojisi', /büyüme eğri/], ['Nükleik Asitler', /dna'nın kendini/], ['Fotosentez ve Kemosentez', /kemosentez/], ['Bitki Biyolojisi', /bitki/], ['Canlılar ve Çevre', /genetik değişim/]],
    Coğrafya: [['Çevre ve İnsan', /çevre sorun|çevresel örgüt|çevre üzerindeki/], ['Ekosistem ve Madde Döngüleri', /biyoçeşitlilik|biyoçeşitliliğin|ekosistem/], ['Doğal Afetler', /ekstrem/], ['İklim Bilgisi', /iklim eleman/], ['Beşeri Sistemler', /nüfus|şehirleri|yerleşme|ticaret|baskın ekonomik|doğal kaynaklar ile ekonomi/], ['Küresel Ortam: Bölgeler ve Ülkeler', /küresel ölçekteki örgüt/], ['Mekansal Bir Sentez: Türkiye', /türkiye'nin maden/]],
    Tarih: [['Birinci Dünya Savaşı', /^(i\.|ı\.|birinci) dünya savaşı/], ['İslam Tarihi ve Medeniyeti', /dört halife/], ['İlk Türk İslam Devletleri', /büyük selçuklu/], ['İslam Öncesi Türk Tarihi', /türklerin asya/], ['Osmanlı Kültür ve Medeniyeti', /osmanlı ekonomik|lonca/], ['Yüzyıl Değişim ve Diploması', /1700-1774/], ['En Uzun Yüzyıl', /1774-1914|iç ve dış tehdit|tanzimat ferman/], ['İnkılap Tarihi Tüm Konular', /kuvay|mill[iî] mücadele|atatürk ilke|düzenli ordu|^ekonomi alanında/]],
    'Din Kültürü ve Ahlak Bilgisi': [['İnançla İlgili Meseleler', /allah'ın varlığı/], ['İslam ve Bilim', /bilginin kaynak|kültür, sanat ve düşünce/]],
    'Felsefe Grubu': [['Psikoloji|Öğrenme, Bellek, Düşünme', /öğrenme|bellek/], ['Sosyoloji|Sosyolojiye Giriş', /sosyoloji hakkında/], ['Sosyoloji|Toplumsal Yapı', /toplumsal yapı/], ['Mantık|Mantığa Giriş', /mantık ve doğru düşünme/], ['Mantık|Klasik Mantık', /önerme/]],
  },
  LGS: {
    Türkçe: [['Paragrafta Anlam ve Yapı', /yardımcı fikir|bakış açı|ana fikr|metinle ilgili soru|çıkarım|düşünceyi geliştirme|anlatım biçim|karşılaştırma yapar|içeriğini yorumlar|metnin konusu|hik[aâ]ye unsur|farklı çözüm/], ['Sözel Mantık ve Görsel Okuma', /grafik, tablo|görsel/], ['Metin Türleri', /türün özellik/], ['Sözcükte Anlam', /kelimeleri anlam|bilmediği kelime/]],
    Matematik: [['Çarpanlar ve Katlar', /aralarında asal|ebob|ekok|çarpan(ları|larını)/], ['Kareköklü İfadeler', /karekök/], ['Üslü İfadeler', /10'un|tam sayı kuvvet|üslü|bilimsel gösterim/]],
    'Fen Bilimleri': [['Mevsimlerin Oluşumu', /güneş ışınlarının gelme/], ['İklim ve Hava Hareketleri', /rüzg[aâ]r|hava olay/], ['Mutasyon ve Modifikasyon', /modifikasyon|mutasyon/], ['Adaptasyon (Çevreye Uyum)', /doğal seçilim|varyasyon|çevreye uyum/], ['Kalıtım', /çaprazlama/], ['DNA ve Genetik Kod', /dna|gen kavram/]],
    'T.C. İnkılap Tarihi ve Atatürkçülük': [['Bir Kahraman Doğuyor', /mustafa kemal'in (askerlik|çocukluk|fikir)|yirminci yüzyılın/], ['Bağımsızlık Yolunda Atılan Adımlar', /birinci dünya|mondros|kuv[aâ]-?y/]],
    'Din Kültürü ve Ahlak Bilgisi': [['Kader İnancı', /kader|hz\. musa|ayet el/], ['Zekât ve Sadaka', /zek[aâ]t|paylaşma ve yardımlaşma/]],
    'Yabancı Dil': [['Friendship', /friendship|invitation/], ['Teen Life', /teenagers|prefer, like|daily activities/], ['In The Kitchen', /a process/]],
  },
};
KAZANIM_KONU.LGS['İngilizce'] = KAZANIM_KONU.LGS['Yabancı Dil'];
const KAZANIM_KONU_SURUM = 1;   // tablo değişince artırılır: kayıtlı eşleştirmeler yeniden hesaplanır
const kkOnb = new Map();
/** Kazanım cümlesinin tablodaki konusu → { ders, ad } ya da null. tur: 'TYT' | 'AYT' | 'LGS' */
function kuralKonusu(tur, ders, metin) {
  if (!metin) return null;
  const a = `${tur}|${ders}|${metin}`; let r = kkOnb.get(a);
  if (r === undefined) {
    r = null; const l = KAZANIM_KONU[tur]?.[ders];
    if (l && kazanimCumlesiMi(metin)) { const t = trLower(metin).replace(/[’‘`]/g, "'").trim(), x = l.find(([, k]) => k.test(t)); if (x) { const p = x[0].split('|'); r = p.length > 1 ? { ders: p[0], ad: p[1] } : { ders, ad: p[0] }; } }
    if (kkOnb.size > 20000) kkOnb.clear(); kkOnb.set(a, r);
  }
  return r;
}
/** Konu listesinden karşılığı: havuz(ders) o dersin konularını verir. Konu listede yoksa null. */
function kuralKonusuBul(svSet, seviye, ders, metinler, havuz) {
  const turler = svSet ? [svSet.has('TYT') && 'TYT', svSet.has('AYT Sayısal') && 'AYT'].filter(Boolean) : ['', '8'].includes(String(seviye || '')) ? ['LGS'] : [];
  for (const tur of turler) for (const [m] of metinler) {
    const k = kuralKonusu(tur, ders, String(m || '').replace(/^\S*\d\S*\s+(?=\S)/, x => /^\d+\.\s$/.test(x) ? x : '')); if (!k) continue;
    const t = havuz(k.ders).find(t => t.ad === k.ad && (tur === 'LGS' ? String(t.seviye) === '8' : String(t.seviye).startsWith(tur))); if (t) return t;
  }
  return null;
}
