// ===== ORTAK FUTBOLCU VERİTABANI =====
// İki farklı takımda da oynamış futbolcular
// zorluk: 1 (çok kolay) -> 5 (çok zor)

const COMMON_PLAYERS = [
  // ===== ZORLUK 1 - İKONİK SÜPER YILDIZLAR (8 Hak) =====
  { id: 1, player: "Cristiano Ronaldo", team1: "Real Madrid", team2: "Manchester United", zorluk: 1, ipucu: "Portekizli forvet, 5 kez Ballon d'Or kazandı." },
  { id: 2, player: "Lionel Messi", team1: "Barcelona", team2: "Paris Saint-Germain", zorluk: 1, ipucu: "Arjantinli efsane, 7 kez Ballon d'Or." },
  { id: 3, player: "Luis Suárez", team1: "Barcelona", team2: "Liverpool", zorluk: 1, ipucu: "Uruguaylı forvet, bir sezonda 40+ gol attı." },
  { id: 4, player: "Neymar Jr", team1: "Barcelona", team2: "Paris Saint-Germain", zorluk: 1, ipucu: "Brezilyalı yıldız, dünyanın en pahalı transferi." },
  { id: 5, player: "Zlatan Ibrahimović", team1: "Barcelona", team2: "Paris Saint-Germain", zorluk: 1, ipucu: "İsveçli forvet, kendini tanıtmaya ihtiyacı yok." },
  { id: 6, player: "Kylian Mbappé", team1: "Monaco", team2: "Paris Saint-Germain", zorluk: 1, ipucu: "Fransız süperstar, 2018 Dünya Kupası şampiyonu." },
  { id: 7, player: "Erling Haaland", team1: "Borussia Dortmund", team2: "Manchester City", zorluk: 1, ipucu: "Norveçli gol makinesi, Premier League rekorları kırdı." },
  { id: 8, player: "Robert Lewandowski", team1: "Borussia Dortmund", team2: "Bayern Münih", zorluk: 1, ipucu: "Polonyalı golcü, Bundesliga'da sayısız rekor kırdı." },
  { id: 9, player: "Harry Kane", team1: "Tottenham", team2: "Bayern Münih", zorluk: 1, ipucu: "İngiltere kaptanı, Premier League'de 200+ gol." },
  { id: 10, player: "Mohamed Salah", team1: "Chelsea", team2: "Liverpool", zorluk: 1, ipucu: "Mısırlı kanat oyuncusu, Premier League gol kralı." },

  // ===== ZORLUK 2 - TANINMIŞ YILDIZLAR (7 Hak) =====
  { id: 11, player: "Kevin De Bruyne", team1: "Chelsea", team2: "Manchester City", zorluk: 2, ipucu: "Belçikalı orta saha, Premier League'in en iyi pasörü." },
  { id: 12, player: "Thibaut Courtois", team1: "Chelsea", team2: "Real Madrid", zorluk: 2, ipucu: "Belçikalı kaleci, dünyanın en iyilerinden." },
  { id: 13, player: "Luka Modrić", team1: "Tottenham", team2: "Real Madrid", zorluk: 2, ipucu: "Hırvat orta saha, 2018 Ballon d'Or kazananı." },
  { id: 14, player: "Gareth Bale", team1: "Tottenham", team2: "Real Madrid", zorluk: 2, ipucu: "Galli kanat oyuncusu, 100M € transfer." },
  { id: 15, player: "Virgil van Dijk", team1: "Southampton", team2: "Liverpool", zorluk: 2, ipucu: "Hollandalı stoper, Premier League'in en pahalı defansı." },
  { id: 16, player: "Sadio Mané", team1: "Southampton", team2: "Liverpool", zorluk: 2, ipucu: "Senegalli kanat, Liverpool'un üçlüsünden biri." },
  { id: 17, player: "Romelu Lukaku", team1: "Chelsea", team2: "Manchester United", zorluk: 2, ipucu: "Belçikalı forvet, Premier League'de 100+ gol." },
  { id: 18, player: "Arda Turan", team1: "Galatasaray", team2: "Barcelona", zorluk: 2, ipucu: "Türk orta saha, La Liga şampiyonu oldu." },
  { id: 19, player: "Mesut Özil", team1: "Real Madrid", team2: "Arsenal", zorluk: 2, ipucu: "Alman oyun kurucu, 2014 Dünya Kupası şampiyonu." },
  { id: 20, player: "Alexis Sánchez", team1: "Barcelona", team2: "Arsenal", zorluk: 2, ipucu: "Şilili kanat, Premier League'de fırtına gibi esti." },

  // ===== ZORLUK 3 - ORTA SEVİYE (6 Hak) =====
  { id: 21, player: "İlkay Gündoğan", team1: "Borussia Dortmund", team2: "Manchester City", zorluk: 3, ipucu: "Alman orta saha, Pep Guardiola'nın gözdesi." },
  { id: 22, player: "Pierre-Emerick Aubameyang", team1: "Borussia Dortmund", team2: "Arsenal", zorluk: 3, ipucu: "Gabonlu forvet, Premier League gol kralı oldu." },
  { id: 23, player: "Cesc Fàbregas", team1: "Barcelona", team2: "Chelsea", zorluk: 3, ipucu: "İspanyol orta saha, Premier League'de 100+ asist." },
  { id: 24, player: "Angel Di María", team1: "Real Madrid", team2: "Paris Saint-Germain", zorluk: 3, ipucu: "Arjantinli kanat, 2022 Dünya Kupası şampiyonu." },
  { id: 25, player: "Alisson Becker", team1: "Roma", team2: "Liverpool", zorluk: 3, ipucu: "Brezilyalı kaleci, dünyanın en pahalı kalecisi." },
  { id: 26, player: "Hakan Çalhanoğlu", team1: "Bayer Leverkusen", team2: "Inter", zorluk: 3, ipucu: "Türk orta saha, frikik ustası." },
  { id: 27, player: "Edin Džeko", team1: "Manchester City", team2: "Roma", zorluk: 3, ipucu: "Bosnalı forvet, Premier League ve Serie A'da oynadı." },
  { id: 28, player: "James Rodríguez", team1: "Monaco", team2: "Real Madrid", zorluk: 3, ipucu: "Kolombiyalı on numara, 2014 Dünya Kupası yıldızı." },
  { id: 29, player: "David Alaba", team1: "Bayern Münih", team2: "Real Madrid", zorluk: 3, ipucu: "Avusturyalı defans, her iki kulüpte de Şampiyonlar Ligi kazandı." },
  { id: 30, player: "Philippe Coutinho", team1: "Liverpool", team2: "Barcelona", zorluk: 3, ipucu: "Brezilyalı on numara, 160M € transfer ücreti." },

  // ===== ZORLUK 4 - AZ BİLİNEN (5 Hak) =====
  { id: 31, player: "Pepe Reina", team1: "Liverpool", team2: "Bayern Münih", zorluk: 4, ipucu: "İspanyol kaleci, 2000'lerin sonunda Premier League'deydi." },
  { id: 32, player: "Xabi Alonso", team1: "Liverpool", team2: "Bayern Münih", zorluk: 4, ipucu: "İspanyol orta saha, pas yeteneğiyle ünlü." },
  { id: 33, player: "Fernando Torres", team1: "Liverpool", team2: "Chelsea", zorluk: 4, ipucu: "İspanyol forvet, Atletico Madrid'den Liverpool'a transfer oldu." },
  { id: 34, player: "Claudio Pizarro", team1: "Bayern Münih", team2: "Werder Bremen", zorluk: 4, ipucu: "Perulu forvet, Bundesliga'da uzun yıllar oynadı." },
  { id: 35, player: "Mario Götze", team1: "Borussia Dortmund", team2: "Bayern Münih", zorluk: 4, ipucu: "Alman orta saha, 2014 Dünya Kupası final golünü attı." },
  { id: 36, player: "Mats Hummels", team1: "Borussia Dortmund", team2: "Bayern Münih", zorluk: 4, ipucu: "Alman stoper, dünya şampiyonu." },
  { id: 37, player: "Nemanja Matić", team1: "Chelsea", team2: "Manchester United", zorluk: 4, ipucu: "Sırp ön libero, Premier League'in en fizikli oyuncularından." },
  { id: 38, player: "Juan Mata", team1: "Chelsea", team2: "Manchester United", zorluk: 4, ipucu: "İspanyol on numara, Premier League'de iki kulüpte şampiyonluk." },
  { id: 39, player: "Burak Yılmaz", team1: "Galatasaray", team2: "Trabzonspor", zorluk: 4, ipucu: "Türk forvet, Süper Lig'de sayısız gol kralı." },
  { id: 40, player: "Semih Kaya", team1: "Galatasaray", team2: "Sparta Prag", zorluk: 4, ipucu: "Türk stoper, Galatasaray altyapısından yetişti." },

  // ===== ZORLUK 5 - ÇOK ZOR (ESKİ / KİRALIK / AZ BİLİNEN) (4 Hak) =====
  { id: 41, player: "Michael Owen", team1: "Liverpool", team2: "Manchester United", zorluk: 5, ipucu: "İngiliz forvet, Ballon d'Or kazanan son İngiliz." },
  { id: 42, player: "Sol Campbell", team1: "Tottenham", team2: "Arsenal", zorluk: 5, ipucu: "İngiliz stoper, North London derbisinde taraf değiştirdi." },
  { id: 43, player: "Ronaldo Nazário", team1: "Barcelona", team2: "Real Madrid", zorluk: 5, ipucu: "Brezilyalı efsane, 2002 Dünya Kupası şampiyonu." },
  { id: 44, player: "Luis Figo", team1: "Barcelona", team2: "Real Madrid", zorluk: 5, ipucu: "Portekizli kanat, Barcelona'dan Real Madrid'e geçti." },
  { id: 45, player: "Ashley Cole", team1: "Arsenal", team2: "Chelsea", zorluk: 5, ipucu: "İngiliz sol bek, Premier League tarihinin en iyilerinden." },
  { id: 46, player: "Robin van Persie", team1: "Arsenal", team2: "Manchester United", zorluk: 5, ipucu: "Hollandalı forvet, Arsenal'den United'a geçip şampiyon oldu." },
  { id: 47, player: "Carlos Tevez", team1: "Manchester United", team2: "Manchester City", zorluk: 5, ipucu: "Arjantinli forvet, Manchester'da iki kulüpte de oynadı." },
  { id: 48, player: "Emmanuel Adebayor", team1: "Arsenal", team2: "Tottenham", zorluk: 5, ipucu: "Togolu forvet, North London'da her iki takımda da oynadı." },
  { id: 49, player: "Hakan Şükür", team1: "Galatasaray", team2: "Inter", zorluk: 5, ipucu: "Türk forvet, Süper Lig'in en golcü oyuncusu." },
  { id: 50, player: "Patrick Vieira", team1: "Arsenal", team2: "Manchester City", zorluk: 5, ipucu: "Fransız orta saha, Premier League efsanesi." },
  { id: 51, player: "Claude Makélélé", team1: "Real Madrid", team2: "Chelsea", zorluk: 5, ipucu: "Fransız ön libero, mevkiinin mucidi." },
  { id: 52, player: "Michael Ballack", team1: "Bayern Münih", team2: "Chelsea", zorluk: 5, ipucu: "Alman orta saha, kariyeri boyunca 2. sırada kaldı." },
  { id: 53, player: "Andriy Shevchenko", team1: "AC Milan", team2: "Chelsea", zorluk: 5, ipucu: "Ukraynalı forvet, 2004 Ballon d'Or kazananı." },
  { id: 54, player: "Fernando Morientes", team1: "Real Madrid", team2: "Monaco", zorluk: 5, ipucu: "İspanyol forvet, Real Madrid'den kiralık gittiği Monaco'da efsane oldu." },
  { id: 55, player: "Deco", team1: "Barcelona", team2: "Chelsea", zorluk: 5, ipucu: "Portekizli orta saha, 2004'te Porto ile Şampiyonlar Ligi kazandı." },
  { id: 56, player: "Gheorghe Hagi", team1: "Galatasaray", team2: "Barcelona", zorluk: 5, ipucu: "Rumen orta saha, 'Karpatlar'ın Maradona'sı." },
  { id: 57, player: "Emre Belözoğlu", team1: "Galatasaray", team2: "Inter", zorluk: 5, ipucu: "Türk orta saha, hem İtalya hem İngiltere'de oynadı." },
  { id: 58, player: "Dirk Kuyt", team1: "Liverpool", team2: "Fenerbahçe", zorluk: 5, ipucu: "Hollandalı forvet, işçiliğiyle ünlü." },
  { id: 59, player: "Roberto Carlos", team1: "Inter", team2: "Real Madrid", zorluk: 5, ipucu: "Brezilyalı sol bek, fiziği ve frikikleriyle efsane." },
  { id: 60, player: "Clarence Seedorf", team1: "Real Madrid", team2: "AC Milan", zorluk: 5, ipucu: "Hollandalı orta saha, 3 farklı kulüpte Şampiyonlar Ligi kazandı." },
];

// Rastgele seçim fonksiyonu
function getRandomCommonPlayers(count = 5) {
  const shuffled = [...COMMON_PLAYERS];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

// Belirli zorlukta oyuncu seç
function getRandomPlayersByDifficulty() {
  const rounds = [];
  // 1. kolay -> 5. zor
  for (let d = 1; d <= 5; d++) {
    const pool = COMMON_PLAYERS.filter(p => p.zorluk === d);
    if (pool.length > 0) {
      const p = pool[Math.floor(Math.random() * pool.length)];
      rounds.push(p);
    }
  }
  return rounds;
}
