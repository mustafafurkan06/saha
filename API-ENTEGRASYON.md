# SAHA - API-Football Entegrasyon Rehberi

Bu rehber, SAHA futbol simülasyon oyununa **API-Football (RapidAPI)** üzerinden
güncel takım kadroları ve oyuncu bilgileri çekme sistemi ekler.

---

## 1. Hızlı Kurulum

### 1.1 API Anahtarı Alın
1. [RapidAPI - API-Football](https://rapidapi.com/api-sports/api/api-football) sayfasına gidin.
2. Ücretsiz kaydolun (ücretsiz plan: **günde ~100 istek**).
3. Anahtarınızı kopyalayın.

### 1.2 Anahtarı Yapılandırın
```bash
cd backend
copy .env.example .env    # Windows
# .env dosyasını açın ve RAPIDAPI_KEY=... satırını doldurun
```

### 1.3 Bağımlılıkları Kurun
```bash
cd backend
npm install
```

### 1.4 Sunucuyu Başlatın
```bash
cd backend
npm start
# http://localhost:3001
```

Sunucu çalışırken **kadro.html** sayfasını tarayıcıda açın:
[http://localhost:3001/kadro.html](http://localhost:3001/kadro.html)

---

## 2. API Uçları (Routes)

| Metod | Uç | Açıklama |
|------|----|----------|
| GET | `/api/team/search?name=Galatasaray` | Takım id bulma (eşleme için) |
| GET | `/api/squad/:teamId` | Takım kadrosu (basic) |
| GET | `/api/squad/:teamId?enrich=1` | Oyuncu detaylarıyla kadro (çok istek harcar) |
| GET | `/api/squad/:teamId?force=1` | Önbelleği atla, taze çek |
| GET | `/api/player/search?name=Arda` | Oyuncu arama |
| GET | `/api/cache/stats` | Önbellek durumu |
| POST | `/api/cache/clear` | Önbelleği temizle |
| POST | `/api/cache/expired` | Süresi dolanları temizle |

### Örnek: Galatasaray kadrosu
```
GET http://localhost:3001/api/squad/gs
```
`teamId` parametresi: oyun takım id'si (`"gs"`, `"fb"`, `"bjk"`) **veya** API id'si (`645`).

---

## 3. JSON Ayrıştırma & Veri Modeline Bağlama

### Ham API JSON (API-Football `players/squads`)
```json
{
  "response": [
    {
      "team": { "id": 645, "name": "Galatasaray", "logo": "https://..." },
      "players": [
        {
          "id": 1972,
          "name": "Victor Osimhen",
          "position": "Attacker",
          "photo": "https://...",
          "age": 26,
          "number": 45
        }
      ]
    }
  ]
}
```

### SAHA Oyun Modeli (`js/players.js`)
```js
// SAHA oyuncu modeli
{ id, name, uyruk, lig, kulup, mevki, yas, no, ayak, zorluk, deger, guc }
```

### Dönüşüm Mantığı (`backend/api-football.js`)
API alanları yardımcı fonksiyonlarla SAHA modeline çevrilir:

| API Alanı | SAHA Alanı | Dönüşüm |
|-----------|-----------|---------|
| `player.name` | `name` | doğrudan |
| `player.age` | `yas` | doğrudan |
| `player.number` | `no` | doğrudan |
| `player.position` | `mevki` | `translatePosition()` (İngilizce -> Türkçe) |
| `player.nationality` | `uyruk` | `enrich` modunda `player` verisinden |
| `team.name` | `kulup` | doğrudan |
| `statistics[0].games.rating` | `guc` | `powerFromRating()` (rating*9.5) |
| `statistics[0].games.rating` | `deger` | `valueFromStats()` |
| hesaplanan | `ayak` | `player.foot` (enrich) veya varsayılan "Sağ" |
| hesaplanan | `zorluk` | `difficultyFromGuc()` (güce göre) |

---

## 4. Önbellek (Cache) Stratejisi

Sistem **3 katmanlı önbellek** kullanır:

| Katman | Yer | TTL | Açıklama |
|--------|-----|-----|----------|
| **In-memory** | Node.js | anlık | Aynı isteklerin tekrarı önlenir |
| **SQLite** | `backend/api-cache.db` | kadro 24s, oyuncu 7g | Kalıcı depolama |
| **Disk** | `backend/out/players.json` | manuel | `team-sync.js` ile yedekleme |

### Neden Önbellek Kritik?
- Ücretsiz API-Football planı **günde ~100 istek** verir.
- Kadro verileri sık değişmez. **24 saat** önbellekte tutmak istekleri
  ~ %90 azaltır.
- Transfer sezonu (Ocak/Temmuz) dışında veriler stabildir.

### Önbellek Anahtarları
- `squad:645:basic` — Galatasaray basic kadrosu
- `squad:645:rich` — Galatasaray detaylı kadrosu
- `player:1972:2025` — Osimhen istatistikleri
- `player-search:arda güler:2025` — arama sonuçları

---

## 5. Takım Verilerini Senkronize Etme

Takım id eşlemesi `backend/api-football.js` içindeki `TEAM_ID_MAP` tablosundadır.
Eksik/hatalı id'leri `GET /api/team/search?name=...` ile doğrulayın.

```bash
# Tüm eşlemeli takımları çek (basic, hızlı)
cd backend
npm run sync:teams

# Sadece belirli takımlar
node team-sync.js gs fb bjk

# Oyuncu istatistikleriyle (yavaş, çok istek harcar)
node team-sync.js --enrich

# Çıktıyı özel dosyaya yaz
node team-sync.js --out out/players.json
```

Çıktılar:
- `backend/out/players.json` — ham JSON
- `js/players.js` sonuna eklenen `window.API_PLAYERS` bloğu

---

## 6. C# Örneği

`CSharp-Ornek/ApiFootballClient.cs` dosyası, HTTP client + JSON parse +
in-memory cache içeren tam çalışır bir C# sınıfı içerir.

```bash
# .NET projesi oluştur
dotnet new console -o ApiOrnek
cd ApiOrnek

# HttpClient.Json paketini ekle
dotnet add package System.Net.Http.Json

# ApiFootballClient.cs dosyasını projeye kopyala
# Program.cs içinde: await ApiFootballExample.RunAsync();
```

C# tarafında cache, `Dictionary<string, (string Json, DateTime ExpiresAt)>`
ile `SemaphoreSlim` koruması altında tutulur.

---

## 7. Dosya Yapısı

```
backend/
  api-football.js      # API istemcisi + JSON dönüşümü
  api-routes.js        # Express route'ları
  squad-cache.js       # SQLite önbellek (TTL)
  team-sync.js         # Takım senkronizasyon betiği
  test-api.js          # Entegrasyon testi
  .env.example         # API anahtarı şablonu
CSharp-Ornek/
  ApiFootballClient.cs # C# istek + cache örneği
kadro.html             # Örnek kadro görüntüleyici arayüz
```

---

## 8. Sık Karşılaşılan Sorunlar

| Sorun | Çözüm |
|-------|-------|
| `RAPIDAPI_KEY tanımlı değil` | `backend/.env` dosyasına anahtarı ekleyin |
| `fallback` / `node-fetch` hatası | `npm install` çalıştırın |
| `HTTP 429 Too Many Requests` | İstek limiti doldu, önbellek TTL süresini bekleyin |
| `Takım bulunamadı` | `TEAM_ID_MAP` içindeki id'yi `/api/team/search` ile doğrulayın |
| `HTTP 403` | RapidAPI anahtarı geçersiz veya plan dahilinde değil |

---

## 9. İstek Limitini Optimize Etme İpuçları

1. **`enrich=1` kullanmaktan kaçının** — her oyuncu için ayrı istek atar.
2. **`team-sync.js`'i sezon başı** çalıştırın, verileri yerel dosyaya kaydedin.
3. **İsteklere önbellek önceliği verin** — önce `getSquad`'ı çağırın,
   önbellek istekleri otomatik karşılar.
4. **`force=1`'i sadece gerekliyken** kullanın (transfer günleri).
5. Local verileri (`js/players.js`) oyunun ana veri kaynağı olarak tutun;
   API'yi güncellemeler için kullanın.
