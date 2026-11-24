// SAHA — oyun ekstra içeriklerini sunucudan alır (admin panelinde eklenenler).
// Oyun sayfaları içeriği localStorage'dan okuduğu için, sayfa açılırken sunucudaki
// güncel içerik oraya yazılır. Sunucuya ulaşılamazsa eski içerik aynen kalır.
(function () {
  var MAP = { rota: 'rota_extra', common: 'common_extra', draft: 'draft_extra', kariyer: 'kariyer_extra', izgara9: 'izgara9_extra', anagram: 'anagram_extra', kayip11: 'kayip11_extra' };
  try {
    var x = new XMLHttpRequest();
    x.open('GET', '/api/game-extras', false); // eşzamanlı: oyun kodu çalışmadan önce hazır olsun
    x.send();
    if (x.status !== 200) return;
    var d = JSON.parse(x.responseText);
    Object.keys(MAP).forEach(function (g) {
      if (!Array.isArray(d[g])) return;
      var key = MAP[g], marker = 'saha_extras_srv_' + g, local = [];
      try { local = JSON.parse(localStorage.getItem(key) || '[]') || []; } catch (e) {}
      // Korunma: sunucu boşken bu tarayıcıda (henüz aktarılmamış) yerel içerik varsa dokunma.
      if (d[g].length === 0 && local.length > 0 && !localStorage.getItem(marker)) return;
      localStorage.setItem(key, JSON.stringify(d[g]));
      localStorage.setItem(marker, '1');
    });
  } catch (e) { /* sessizce geç: oyun mevcut yerel içerikle çalışır */ }
})();
