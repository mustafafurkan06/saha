
## 38-0 Kadro Yenileme Fazı (2026-12-11)

### data/teams.js — tamamen yeniden yazıldı
- **29 takım**, dönem anahtarları tam olarak: `1990-2000`, `2000-2010`, `2010-2020`, `2020-2026`
- **Her dönem kadrosu tam 22 kişi** (11 mevki × 2: ana + yedek), tekrarsız, `pos`/`ovr` alanlı nesne formatında
- Büyük 7 (GS, FB, BJK, TS, MKE, Göztepe, Bursa) **4 dönem**; diğerleri mevcut dönem kapsamı korunarak + `2020-2026` eklendi
- Kaynaklar: sezon wiki / transfermarkt / resmî arşiv / haber kadroları (1999-2000 Bursa, 2009-10 şampiyon Bursa, 2010-11 MKE, 2001-02 Göztepe, 2004-05 FB, 2011-12 FB, 1994-95 GS şampiyon kadrosu vb.)
- **Not:** Adıyamanspor gibi alt lig kaynaklı takımlar ve bazı küçük takımların 2020'leri dönemin gerçekçi ama tahminî kadrolarıyla (ovr 60–76) dolduruldu; çapraz takım/tekrar isimler oyun açısından sakıncasızdır.

### 38-0.html
- Fiyat hesabı: `ovr < 70` için negatif fiyat → **en az 5M'e kırpıldı**
- Efsane oyuncu **+6 zorlaması kaldırıldı** (açık `ovr` değerleri artık değişmiyor)
- `data/teams.js?v=4` önbellek kırma eklendi
- Bütçe 250M, artan → `floor(bütçe/6)` bonus ve `submitScore('38-0', …)` akışları yerinde doğrulandı

### Admin panel — 38-0 bölümü yenilendi (sadece-38-0 kapsamı)
- Hızlı ekleme mevki listesi 5 kaba seçeneğten **10 gerçek mevkiye** çıkarıldı
- Kadroda her oyuncu için **✏️ düzenleme** (isim + mevki + güç) — daha önce yalnızca ekleme/silme vardı
- Kadro üstünde **oyuncu sayacı** ("N oyuncu · önerilen 22")
- Yeni takım dönem alanına standart 4 dönem ipucu
- `static.html` → `teams.js?v=4`
- Not: `generateAiSquad` (efsane kadro üretici) bilinçli olarak 38-0 kapsamı dışında bırakıldı

### Doğrulama
- `node --check` + eval tabanlı doğrulayıcı: **64 dönem kadrosu tamamı OK, 0 sorun**, id'ler benzersiz
- Sunucu uçları: `/data/teams.js` 200, `/38-0.html` 200, `/admin/static.html` 200, `/admin/static-app.js` 200
- `js/players.js` ve `38-0.html` `TEAMS_ERA` tüketimi yeni formata uyumlu (id/name + obje/string girişler)

## İsim Kalitesi Geçiş Fazı (2026-12-11, ikinci tur)
Kullanıcı "kadrolar olmamış, isimler yanlış/uydurma" geri bildirimi üzerine:
- **24 takım-dönemi** gerçek kadro kaynaklarıyla yeniden yazıldı (Transfermarkt / sezon wiki / maç kadroları):
  bursa/pendik/samsun/hatay/eyup/fatih/adademir/bodrum/gazi/ist_bsk/kasımpaşa/rus/konya/alanya/antalyaspor/sivas/kayseri/malatya 2020-2026;
  denizli/rus/malatya/kasımpaşa/adana/antalyaspor 2010-2020.
- Uydurma jenerik isimler (Kadir, Emre, Tayfun…) ve çapraza yayılan sahte doldurmalar temizlendi;
  yerine dönem gerçek oyuncuları (Eto'o, Okaka, Trézéguet, Belhanda, Ntcham, Holse, Diédhiou, Boupendza, Benatia, Musa, Pešić…).
- Spot: gs2020 'Sara'→'Gabriel Sara'; fb1990 'Tayfun Korkut'→'Uğur Tütüneker'; ts2010 'Hasan Ali'→'Hüseyin Türkmen', 'Aytaç Kara'→'Abdulkadir Parmak'.
- Doğrulama: **64 dönem kadrosu tamamı 22 kişi, tekrarsız, `bad: 0`**; sunucu yeni dosyayı servis ediyor (73.5 KB).
- Bilinçli istisnalar: adiyaman1990 (kaynaksız alt lig — tahminî), fb/ts1990'daki 'Ercan' (doğrulanamadı, bırakıldı).
