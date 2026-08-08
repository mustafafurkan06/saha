# ⚽ API-Football Entegrasyon Rehberi — SAHA Futbol Oyunları

Bu rehber, SAHA oyununa **güncel takım kadroları** ve **oyuncu bilgileri** kazandıran
API-Football (RapidAPI) entegrasyonunu anlatır. Sistem hem **Node.js (Express)**
hem de **C#** tarafında çalışır durumda kod örnekleri içerir.

---

## 🚀 Hızlı Başlangıç (Node.js)

### 1. API Anahtarı Alın
1. [RapidAPI — API-Football](https://rapidapi.com/api-sports/api/api-football) adresine gidin.
2. Ücretsiz kayıt olun ve anahtarınızı kopyalayın.
3. **Ücretsiz plan:** ~100 istek/gün → önbellek kullanımı zorunlu!

### 2. `.env` Dosyasını Oluşturun
```bash
cd backend
copy .env.example .env
```
`.env` içine anahtarınızı yazın:
```ini
RAPIDAPI_KEY=YOUR_ANAHTAR_BURAYA
RAPIDAPI_HOST=api-football-v1.p.rapidapi.com
PORT=3001
```

### 3. Bağımlılıkları Kurun ve Test Edin
```bash
cd backend
npm install
npm run test:api     # API anahtarı olmadan da çalışır; takım/oyuncu testlerini yapar
```

---

## 📡 Sunucu Uçları (REST API)

Backend çalışırken aşağıdaki uçlar kullanılabilir:

| Metot | Uç | Açıklama |
|-------|----|----------|
| GET | `/api/squad/:teamId` | Takım kadrosu (ör. `gs`, `645`) |
| GET | `/api/squad/:teamId?enrich=1` | Oyuncu istatistikleriyle zengin kadro |
| GET | `/api/squad/:teamId?force=1` | Önbelleği atla, taze çek |
| GET | `/api/team/search?name=Galatasaray` | API takım id bulma |
| GET | `/api/player/search?name=Arda` | Oyuncu arama |
| GET | `/api/cache/stats` | Önbellek durumu |
| POST | `/api/cache/clear` | Önbelleği tamamen temizle |
| POST | `/api/cache/expired` | Süresi dolan kayıtları temizle |

### Örnek İstekler
```bash
# Galatasaray kadrosu (oyun takım id: "gs")
curl "http://localhost:3001/api/squad/gs"

# API takım id ile (645 = Galatasaray)
curl "http://localhost:3001/api/squad/645?enrich=1"

# Takım id eşlemesi doğrulama
curl "http://localhost:3001/api/team/search?name=Beşiktaş"
```

---

## 🧠 JSON Ayrıştırma (Parse) → Oyun Modeli

API-Football ham verisi şu yapıdadır (`players/squads`):
```json
{
  "response": [{
    "team": { "id": 645, "name": "Galatasaray", "logo": "..." },
    "players": [
      {
        "id": 17343,
        "name": "Mauro Icardi",
        "age": 32,
        "number": 9,
        "position": "Attacker",
        "photo": "https://..."
      }
    ]
  }]
}
```

Bu veri `backend/api-football.js` içinde SAHA oyuncu modeline dönüştürülür
(`js/players.js` ile aynı alan adları):

| API Alanı | SAHA Alanı | Dönüşüm |
|-----------|------------|---------|
| `player.name` | `name` | doğrudan |
| `player.position` | `mevki` | çevirmen (`Attacker`→`Forvet`, `Winger`→`Kanat`) |
| `player.age` | `yas` | doğrudan |
| `player.number` | `no` | doğrudan |
| `player.foot` | `ayak` | zengin modda (`player/foot` ucu) |
| `player.nationality` | `uyruk` | zengin modda |
| istatistik `rating` | `guc` | `rating * 9.5` (dönüşüm formülü) |
| istatistik tabanlı | `deger` | rating + gol + asist formülü |
| `guc` türevi | `zorluk` | ≥90→1, ≥82→2, diğer→3 |

`normalizeBasic()` = **hızlı yol** (kadro ucu, 1 istek/takım, istatistik yok)
`enrichAndNormalize()` = **zengin yol** (`players` ucuyla rating/uyruk/ayak çeker)

---

## 💾 Önbellek (Cache) Stratejisi

### Neden Gerekli?
Ücretsiz API-Football planı ~**100 istek/gün** verir. Kadro başına 1 istek harcanır;
zengin modda her oyuncu için +1 istek daha gerekir. Önbellek olmadan **19 takımlık**
bir senkron 60+ istek harcar ve limiti birkaç kullanımla tüketir.

### Katmanlı Mimari
```
┌─────────────────────────────────────────────────┐
│  1. In-Memory Map (Node.js)   → anlık erişim   │  (sunucu yeniden başlarsa silinir)
├─────────────────────────────────────────────────┤
│  2. SQLite (api-cache.db)     → kalıcı depo      │  (TTL süreli auto-expire)
├─────────────────────────────────────────────────┤
│  3. JSON dosyası (out/*.json) → manuel yedek      │  (team-sync çıktısı)
└─────────────────────────────────────────────────┘
```

### TTL Değerleri (`backend/squad-cache.js`)
| Veri | TTL | Süresi |
|------|-----|--------|
| Kadro (`squad:*`) | `24 saat` | Deadlines arası taze |
| Oyuncu istatistik (`player:*`) | `7 gün` | Mevsim boyu sabit |
| Oyuncu arama (`player-search:*`) | `7 gün` | Nadir değişir |
| Takım bilgisi (`team:*`) | `30 gün` | Çok nadir değişir |

### Cache Kullanımı
```js
const SquadCache = require('./squad-cache');

// Yaz
SquadCache.set('squad:645', squadData, SquadCache.TTL.SQUAD);

// Oku (süre dolduysa null döner ve kaydı siler)
const cached = SquadCache.get('squad:645');
if (cached) return cached;

// Bakım
SquadCache.clearExpired();   // süresi dolanları sil
SquadCache.stats();          // { total, active, expired }
```

---

## 🗓 Takım Senkronizasyonu (`team-sync.js`)

Mevcut `data/teams.js` takımlarını API-Football verisiyle güncelleyin:

```bash
# Tüm eşlemeli takımları çek (önerilen: ilk test için 2-3 takım)
node team-sync.js gs fb bjk

# Oyuncu istatistikleriyle zengin çekim (yavaş, çok istek harcar)
node team-sync.js --enrich gs fb

# Çıktıyı belirli dosyaya yaz
node team-sync.js --out out/players-2025.json
```

Çıktılar:
- `backend/out/players.json` — ham JSON (tüm takımlar)
- `js/players.js` sonuna **`window.API_PLAYERS`** bloğu eklenir

> ⚠️ `js/players.js` dosyasını otomatik değiştirmeden önce **yedek alın**:
> ```bash
> copy js\players.js js\players-backup.js
> ```

---

## 🇨🇳 C# Tarafı

`CSharp-Ornek/ApiFootballClient.cs` dosyası .NET 6+ için hazır bir istemcidir:

```csharp
var api = new ApiFootballClient("YOUR_RAPIDAPI_KEY");
int season = DateTime.Now.Month >= 7 ? DateTime.Now.Year : DateTime.Now.Year - 1;

// 1) Galatasaray kadrosu (645 = API id)
var squad = await api.GetSquadAsync(645, season);
foreach (var p in squad.Players)
    Console.WriteLine($"{p.Number,2} {p.Name,-28} {p.Mevki,-10} Güç:{p.Guc}");

// 2) İkinci çağrı cache'ten gelir (in-memory TTL: 24s)
var cached = await api.GetSquadAsync(645, season);
```

Özellikler:
- `GetSquadAsync(teamId, season)` — kadro çekme + parse
- `SearchPlayersAsync(name, season)` — oyuncu arama
- Thread-safe **in-memory cache** (24 saat TTL)
- Sahne dönüşümleri (`TranslatePosition`, `GuessPower`, `Deger` hesabı)

### C# Bağımlılık
```bash
dotnet new console -o Ornek
cd Ornek
dotnet add package System.Net.Http.Json
```

---

## 🔧 Takım ID Eşleme Tablosu

`backend/api-football.js` içindeki `TEAM_ID_MAP`:

| Oyun id | API id | Takım |
|---------|--------|-------|
| `gs` | 645 | Galatasaray |
| `fb` | 611 | Fenerbahçe |
| `bjk` | 644 | Beşiktaş |
| `ts` | 649 | Trabzonspor |
| `mke` | 993 | MKE Ankaragücü |
| `gra` | 1016 | Göztepe |
| `konya` | 1000 | Konyaspor |
| `sivas` | 1014 | Sivasspor |
| `alanya` | 1005 | Alanyaspor |
| `kayseri` | 1011 | Kayserispor |
| `ist_bsk` | 787 | İstanbul Başakşehir |
| `gazi` | 1010 | Gaziantep FK |
| `adademir` | 989 | Adana Demirspor |
| `antalyaspor` | 1009 | Antalyaspor |
| `hatay` | 3779 | Hatayspor |
| `kasımpaşa` | 1012 | Kasımpaşa |
| `samsun` | 1018 | Samsunspor |
| `eyup` | 5880 | Eyüpspor |
| `bodrum` | 1023 | Bodrumspor |
| `rizespor` | 1008 | Rizespor |
| `bursa` | 1017 | Bursaspor (1. Lig) |

ID'ler sezonlara göre değişebilir. Doğrulamak için:
```bash
curl "http://localhost:3001/api/team/search?name=Trabzonspor"
```

---

## 🛡 İstek Limiti Koruma Önerileri

1. **Önbelleği hiç atlamayın** — yalnızca haftalık bakımda `?force=1` kullanın.
2. **Zengin modu idareli kullanın** — sadece şampiyonlar ligi/süper yıldızlar için.
3. **`mapWithConcurrency(players, 2, fn)`** ile istekleri 2'li eşzamanlı seriye indirin
   (API-Football aynı anda en fazla 10 istek kabul eder; 2 güvenli).
4. **`team-sync.js`** otomatik 350ms bekleme koyar.
5. **Günlük cron/planlı görev** — örneğin günde 1 kez:
   ```bash
   node team-sync.js gs fb bjk ts mke gra   # ~6 istek/gün
   ```
6. Sunucu başlangıcında `SquadCache.clearExpired()` çağırın.

---

## 📁 Dosya Yapısı

```
backend/
├── api-football.js      # API-Football istemcisi + JSON→SAHA dönüştürücü
├── api-routes.js        # Express REST uçları
├── squad-cache.js       # SQLite TTL önbellek
├── team-sync.js         # Takım senkronizasyon betiği
├── test-api.js          # Entegrasyon testi
├── .env.example         # API anahtarı şablonu
├── .env                 # (sizin) anahtarınız
├── api-cache.db         # (otomatik) önbellek veritabanı
└── out/                 # (team-sync çıktısı)

CSharp-Ornek/
└── ApiFootballClient.cs # C# HttpClient istemcisi + cache
```

---

## ❓ Sorun Giderme

| Sorun | Çözüm |
|-------|-------|
| `RAPIDAPI_KEY tanımlı değil` | `.env` oluşturun, `loadEnv()` dosyayı okur |
| `HTTP Hatası: 403` | Anahtarı/yayını kontrol edin (RapidAPI "Subscribe") |
| `HTTP Hatası: 429` | İstek limiti doldu → cache süresini uzatın, `npm run test:api` bekle |
| `Takım bulunamadı` | `TEAM_ID_MAP`'e id ekleyin veya `/api/team/search` ile bulun |
| `players/squads` boş döndü | API-Football kadro bilgisini yalnızca **sezon seçin** da döndürür; sezonu doğrulayın |

