// ============================================================
// bad-words.js — Uygunsuz ifade filtresi. Akış paylaşımı,
// yorumları ve klan sohbetinde kullanılır. Türkçe + İngilizce.
// ============================================================

const WORDS = [
  // Türkçe (güçlü küfür / hakaret)
  'orospu', 'orospucocugu', 'fahise', 'pezevenk', 'kaltak', 'yarrak', 'yarak',
  'amcik', 'gotveren', 'gotune', 'ibne', 'sikerim', 'siker', 'sikim', 'sikik',
  'kahpe', 'serefsiz', 'gerizekali', 'anani', 'anasini', 'bacini',
  'orospuevladi', 'sikicem', 'gavat', 'dangalak',
  // İngilizce
  'fuck', 'bitch', 'cunt', 'slut', 'whore', 'nigger', 'nigga', 'retard',
  'dickhead', 'asshole', 'motherfucker', 'dumbass', 'shit', 'bastard'
];

// Normalize: küçük harf + Türkçe karakterleri ASCII'ye çevir + boşlukları sadeleştir
function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/ı/g, 'i').replace(/İ/g, 'i')
    .replace(/ş/g, 's').replace(/ğ/g, 'g')
    .replace(/ü/g, 'u').replace(/ö/g, 'o')
    .replace(/ç/g, 'c').replace(/â/g, 'a')
    .replace(/\s+/g, ' ');
}

// İlk yasaklı kelimeyi döndürür; temizse null
function find(text) {
  const n = normalize(text);
  if (!n) return null;
  for (const w of WORDS) {
    if (n.includes(w)) return w;
  }
  return null;
}

function contains(text) {
  return find(text) !== null;
}

module.exports = { find, contains, normalize, WORDS };
