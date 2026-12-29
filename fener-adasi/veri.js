// Oyun verileri: elementler, türler, eşyalar, binalar, görevler.
const EL = {
  su:     { ad: 'Su',     renk: '#2f9fd8', yener: 'alev' },
  alev:   { ad: 'Alev',   renk: '#ff6a3d', yener: 'yaprak' },
  yaprak: { ad: 'Yaprak', renk: '#5aa83a', yener: 'tas' },
  tas:    { ad: 'Taş',    renk: '#9a7bb8', yener: 'simsek' },
  simsek: { ad: 'Şimşek', renk: '#e0a800', yener: 'su' },
};
const carpan = (a, b) => !a || !b ? 1 : EL[a].yener === b ? 1.6 : EL[b].yener === a ? 0.65 : 1;

const IS = { odun: 'Odunculuk', tas: 'Taşçılık', tarim: 'Tarım', zanaat: 'Zanaat' };

// yakala: temel yakalama oranı · uzak: uzaktan saldırır · huy: urkek | sakin | hircin
const TUR = {
  mantarik: { ad: 'Mantarık', el: 'yaprak', can: 46, guc: 7, hiz: 3.4, yakala: .75, huy: 'sakin', is: { odun: 2, tarim: 1 },
    yet: { ad: 'Spor bulutu', tip: 'iyi' }, bilgi: 'Şapkasının altında yağmur biriktirir. Uyurken gerçek mantar sanılır.' },
  pirpir: { ad: 'Pırpır', el: 'simsek', can: 34, guc: 9, hiz: 4.6, yakala: .68, huy: 'sakin', uzak: 1, ucar: 1, is: { zanaat: 2 },
    yet: { ad: 'Kıvılcım zinciri', tip: 'zincir' }, bilgi: 'Fener ışığına dayanamaz. Kanat tozu statik elektrik taşır.' },
  damlik: { ad: 'Damlık', el: 'su', can: 50, guc: 8, hiz: 3.6, yakala: .7, huy: 'sakin', uzak: 1, is: { tarim: 2 },
    yet: { ad: 'Serin çiy', tip: 'iyi' }, bilgi: 'Başındaki çan şapkayla denizin sesini dinler.' },
  filizan: { ad: 'Filizan', el: 'yaprak', can: 62, guc: 9, hiz: 5.4, yakala: .5, huy: 'urkek', binek: 1, is: { odun: 1, tarim: 1 },
    yet: { ad: 'Kök patlaması', tip: 'patla' }, bilgi: 'Boynuzları her bahar çiçek açar. Güvendiği kişiyi sırtında taşır.' },
  kozbek: { ad: 'Közbek', el: 'alev', can: 58, guc: 11, hiz: 3.8, yakala: .5, huy: 'hircin', is: { zanaat: 1, tas: 1 },
    yet: { ad: 'Kor halkası', tip: 'patla' }, bilgi: 'Sırtındaki közler hiç sönmez. Sinirlenince top gibi kıvrılır.' },
  cakilto: { ad: 'Çakılto', el: 'tas', can: 84, guc: 10, hiz: 2.8, yakala: .42, huy: 'sakin', is: { tas: 2 },
    yet: { ad: 'Yer sarsıntısı', tip: 'patla' }, bilgi: 'Kabuğunun içi kristal doludur. Yaşı parıltısından anlaşılır.' },
  buzgaga: { ad: 'Buzgaga', el: 'su', can: 66, guc: 13, hiz: 4.4, yakala: .36, huy: 'hircin', uzak: 1, is: { tarim: 2, tas: 1 },
    yet: { ad: 'Buz yağmuru', tip: 'patla' }, bilgi: 'Tek ayak üstünde günlerce bekler, sonra bir anda gagalar.' },
  tuykor: { ad: 'Tüykor', el: 'alev', can: 78, guc: 15, hiz: 5.6, yakala: .26, huy: 'hircin', uzak: 1, binek: 1, ucurur: 1, is: { zanaat: 2 },
    yet: { ad: 'Alev kanadı', tip: 'zincir' }, bilgi: 'Kuyruğu kor gibi yanar. Binicisini gökyüzüne çıkarır.' },
  sisdevi: { ad: 'Sis Devi', el: 'tas', can: 620, guc: 21, hiz: 3, yakala: 0, huy: 'boss', is: {},
    yet: { ad: '', tip: '' }, bilgi: 'Büyük Fener’in sönmüş bekçisi. Göğsündeki ışığı sis yuttu.' },
};
const TURLER = Object.keys(TUR);
const BIYOM = {
  cayir: ['mantarik', 'pirpir', 'filizan', 'mantarik'], orman: ['filizan', 'mantarik', 'pirpir'],
  kumsal: ['damlik', 'damlik', 'buzgaga'], kor: ['kozbek', 'kozbek', 'tuykor'], dag: ['cakilto', 'cakilto', 'buzgaga'],
};
const BIYOM_AD = { cayir: 'Çiçekli Çayır', orman: 'Fısıltı Ormanı', kumsal: 'İnci Kıyısı', kor: 'Kor Toprakları', dag: 'Sisli Doruk' };

const ESYA = {
  odun: 'Odun', tas: 'Taş', meyve: 'Meyve', kristal: 'Kristal', fener: 'Fener', parlak: 'Parlak fener', yemek: 'Sıcak yemek',
};
const TARIF = [
  { id: 'fener', adet: 2, ister: { odun: 2, tas: 2 }, aciklama: 'Yabani bir yaratığa fırlat, ışığı severse yoldaşın olur.' },
  { id: 'parlak', adet: 1, ister: { fener: 1, kristal: 2 }, tezgah: 1, aciklama: 'Yakalama şansını iki katına çıkarır.' },
  { id: 'yemek', adet: 1, ister: { meyve: 2 }, ates: 1, aciklama: 'Açlığı ve canı çok daha iyi doldurur.' },
  { id: 'sapan', adet: 1, ister: { odun: 8, kristal: 1 }, tezgah: 1, tek: 1, aciklama: 'Uzaktaki hedefe taş atarsın. Her atış 1 taş harcar.' },
];
const BINA = {
  ates:   { ad: 'Kamp ateşi', ister: { odun: 8, tas: 4 }, tek: 1, aciklama: 'Üssünün kalbi. Yanında can dolar, bayılırsan burada uyanırsın.' },
  tezgah: { ad: 'Tezgâh', ister: { odun: 12, tas: 6 }, tek: 1, aciklama: 'Sapan ve parlak fener üretimini açar.' },
  kutuk:  { ad: 'Oduncu kütüğü', ister: { odun: 10, tas: 2 }, is: 'odun', verir: 'odun', aciklama: 'Odunculuk bilen yoldaş odun üretir.' },
  ocak:   { ad: 'Taş ocağı', ister: { odun: 6, tas: 14 }, is: 'tas', verir: 'tas', aciklama: 'Taşçılık bilen yoldaş taş, arada kristal çıkarır.' },
  tarla:  { ad: 'Meyve tarlası', ister: { odun: 10, meyve: 4 }, is: 'tarim', verir: 'meyve', aciklama: 'Tarım bilen yoldaş meyve yetiştirir.' },
  atolye: { ad: 'Fener atölyesi', ister: { odun: 16, tas: 12, kristal: 3 }, is: 'zanaat', verir: 'fener', harcar: { odun: 1, tas: 1 }, aciklama: 'Zanaat bilen yoldaş odun ve taştan fener yapar.' },
};
const EKIP_MAX = 4, US_MAX = 6, US_YARICAP = 24;

const GOREV = [
  { ad: 'Ağaca ve kayaya vur: 6 odun, 6 taş topla', olcu: () => [Math.min(6, S.toplam.odun) + Math.min(6, S.toplam.tas), 12] },
  { ad: 'Menüden fener üret', olcu: () => [S.toplam.fener ? 1 : 0, 1] },
  { ad: 'Yabaniyi yorup fener fırlat, ilk yoldaşını kazan', olcu: () => [Math.min(1, S.yoldas.length), 1] },
  { ad: 'İnşa menüsünden kamp ateşi kur', olcu: () => [S.bina.some(b => b.t === 'ates') ? 1 : 0, 1] },
  { ad: 'Bir üretim binası kur ve bir yoldaşı üsse gönder', olcu: () => [(S.bina.some(b => BINA[b.t].is) ? 1 : 0) + (S.yoldas.some(y => y.yer === 'us') ? 1 : 0), 2] },
  { ad: '4 farklı tür yoldaş edin', olcu: () => [Math.min(4, new Set(S.yoldas.map(y => y.tur)).size), 4] },
  { ad: '8. seviyeye ulaş', olcu: () => [Math.min(8, S.sv), 8] },
  { ad: 'Sisli Doruk’ta Sis Devi’ni yen', olcu: () => [S.kazandi ? 1 : 0, 1] },
];
