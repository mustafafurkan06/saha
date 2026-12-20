# SAHA site denetimi — doğrulama ve önerilen plan

**İnceleme tarihi:** 11.12.2026  
**Kapsam:** Ekli denetim notlarının mevcut çalışma alanındaki kaynak kodla ve belirtilen Render üretim sitesiyle karşılaştırılması.  
**Kaynak durumu:** Denetim düzeltmeleri çalışma alanındaki yerel commit'te toplandı. GitHub'a gönderilmedi; üretim sitesi bu değişiklikleri içermez.

## Kısa sonuç

Denetimdeki ana içerik ve SEO düzeltmeleri bu yerel çalışma ağacında uygulanmıştır; üretim sitesi hâlâ önceki sürümde olduğu için 12 oyun gösterirken kaynakta OYNAMADI ile birlikte 13 oyun bulunuyor. Güvenlik için PIN saklama iyileştirildi, varsayılan admin parolası kaldırıldı ve API anahtarı kaynak kodundan çıkarıldı. Üretim doğrulaması ancak daha sonra yayınlandıktan sonra yapılabilir.

## Doğrulanan ve güncellenen bulgular

| Öncelik | Bulgu | Doğrulama / durum |
|---|---|---|
| P1 | Oyun sayısı meta açıklamasında yanlış | Üretim sayfası hâlâ 12 kart ve eski meta gösteriyor. Yerel kaynakta OYNAMADI ile birlikte 13 oyuna göre description/OG description düzeltildi. **Yerelde tamamlandı; yayın sonrası canlı kontrol bekliyor.** |
| P1 | Ortak FC tur sayısı tutarsız | Ana sayfa, oyun ve Hakkında açıklamaları 10 tur olarak eşitlendi. **Yerelde tamamlandı.** |
| P1 | Hakkında sayfası eksik | Tesis, Penaltı ve Meydan Okuma yerel Hakkında sayfasına eklendi; OYNAMADI metni de var. **Yerelde tamamlandı; canlı sürüm eski.** |
| P1 | PIN saklama / kurtarma | İlk kaynak incelemesinde eski kayıtların saltsız SHA-256 ile tutulduğu doğrulandı. Ek taramada `backend/server.js` içinde `/api/login` için IP başına 15 başarısız deneme/15 dakika, admin girişi için 5/15 dakika sınırı bulundu; rate limit eksikliği rapor maddesi güncel değil. Bu çalışmada yeni PIN'ler saltlı scrypt'e geçirildi ve eski SHA-256 hash'leri doğru PIN ile ilk başarılı girişte yükseltiliyor. PIN sıfırlama akışı yok; kullanıcı kararıyla şimdilik eklenmiyor. |
| P1 | Kaynakta API anahtarı / admin varsayılanı | `backend/api-football.js` içinde bir API anahtarı sabit kodlanmıştı; şimdi `API_FOOTBALL_KEY` ortam değişkeninden okunuyor (eski `RAPIDAPI_KEY` adı yalnızca geçiş uyumluluğu için destekli). Önceki Git geçmişinde anahtar kalmış olabileceği için sağlayıcıda anahtarı döndürmek gerekir. Resmî API-FOOTBALL dashboard anahtarı kullanılır; RapidAPI pazaryeri aranmaz. Admin girişi `ADMIN_PASSWORD` yoksa kapalı kalıyor. Render ortam değişkenlerinin yapılandırılması gerekir. |
| P2 | Draft kartındaki mod adı | Ana kart 2 kişi/aynı ekran PvP ve CO-OP modlarını ayıracak şekilde güncellendi. **Yerelde tamamlandı.** |
| P2 | Türkçe kullanım | Ana kart, Hakkında ve Piyasa'daki hak kullanımları düzeltildi. **Yerelde tamamlandı.** |
| P2 | Giriş yönlendirmesi | Ana sayfa giriş aksiyonu görünür öğe ve yönlendirmeyle netleştirildi. **Yerelde tamamlandı.** |
| P2 | SEO açıklamaları / sosyal paylaşım | Ana sayfada meta description ve OG description var; oyun alt sayfalarında meta description yok. `og:image` ve canonical etiketleri de kaynakta bulunamadı. |
| P2 | Sitemap / robots | Depoda `sitemap.xml` ve `robots.txt` bulunamadı. |
| P3 | Oyun kuralı metinleri | Hakkında sayfasında oyun anlatımları mevcut ama bazı oyun sayfaları statik, indekslenebilir kural metinleri açısından zayıf. Oyun bazında kısa ve görünür “Nasıl oynanır?” bölümü eklemek uygun. |

## Artık geçerli olmayan veya kısmen geçerli bulgular

- **PWA varlıkları:** `manifest.webmanifest`, `icons/favicon-64.png` ve `icons/apple-touch-icon.png` mevcut. “manifest.json ekle” maddesi gerekli değil; mevcut webmanifest kullanılabilir. Manifestin üretimde doğru servis edildiği ayrıca tarayıcıda doğrulanmalı.
- **Liderlik boşluğu:** Üretim `liderlik.html` kontrolünde tablo bot kayıtlarıyla doluydu. Kaynak kodda da boş durumda “İlk sen oyna” mesajı gösteriliyor; yükleme aşamasında “Yükleniyor...” metni var. Dolayısıyla “her zaman boş” ve “hiç yükleme durumu yok” bulguları mevcut gözlemle doğrulanmadı. Spinner/skeleton yok; sadece metinsel durum var. Kişiye özel sıra/puan ise yalnızca kullanıcıda puan olduğunda görünür.
- **Hakkında oyun sayısı:** Ekli denetimdeki 10 oyun sayısı üretim Hakkında sayfası için doğru; çalışma alanına OYNAMADI açıklaması eklendiği için yerel kaynakta sayı 11'e çıktı. Bu iki sayfa sürüm farkı, GitHub'a push yapılamaması nedeniyle oluşuyor.
- **Ortak FC ipucu düğmesi:** Denetimde “İPUCU GEÇ” tek düğme izlenimi belirtilmiş; mevcut oyun sayfasında “İPUCU” düğmesi var. Bu madde güncel kaynakta doğrulanmadı.

## Henüz doğrulanmamış / tarayıcı testi isteyenler

- Takım kurma ve günlük görev bölümlerine görünür yükleniyor/başarısızlık durumları eklendi; `aria-live` geri bildirimi var. Bunların gecikme/hata senaryosundaki görsel davranışı gerçek tarayıcıda hâlâ doğrulanmalı.
- Misafir skorunun sunucuya kaydı, giriş ve hesap akışlarının gerçek API ile uçtan uca davranışı.
- Anagram'ın Türkçe harflerde cevabı doğru eşlemesi ve “Baştan Başlat” onayı.
- Tesis'in misafir erişimi, para birimi ve yeni oyuncuya uygunluğu.
- Rota, Izgara 9, Kariyer Yolu ve Kayıp 11'in canlı oyun akışı/ipuçları.
- Kontrast, ekran okuyucu, klavye akışı, mobil görünüm ve oyun sayfalarındaki gerçek görsel yükleme.
- Fotoğraf/logo kullanım hakları ve KVKK metninin hukuki yeterliliği.

Bu inceleme kaynak kodu ve sayfaların dışarıdan alınabilen metin görünümüne dayanıyor; tüm oyunları oynayarak veya gerçek hesapla fonksiyon testi yapılmış değil.

## Önerilen uygulama sırası

1. **İçerik doğruluğu:** Ana sayfa kartları, Hakkında ve meta açıklamalarını tek oyun/mod kaynağına göre eşitle; Ortak FC'yi 10 tur yap; toplam oyun sayısını yayımlanacak sürüme göre yaz; Draft kartında aynı ekran bilgisini belirt; Tesis, Penaltı ve Meydan'ı Hakkında'ya ekle.
2. **Güvenlik:** PIN saklaması scrypt + benzersiz salt'a taşındı; eski SHA-256 hash'leri başarılı girişte yükseltiliyor; mevcut IP bazlı sınırlama korundu. PIN sıfırlama akışı kullanıcı kararıyla ertelendi. Kaynakta bulunan API anahtarını sağlayıcı tarafında döndürmek ve Render'da `API_FOOTBALL_KEY` ile (admin paneli kullanılacaksa) güçlü `ADMIN_PASSWORD` yapılandırmak yayın öncesi dış işlem gerektiriyor.
3. **Geri bildirim ve boş durumlar:** Liderlik, görevler, takım bölümü ve ağ gecikmesinde görünür yükleme/başarısızlık mesajlarını tutarlılaştır; kayıtlı kullanıcı, misafir ve girişsiz durumlarını ayrı test et.
4. **SEO/paylaşım:** Alt sayfa başına özgün description, canonical ve uygun OG etiketleri ekle; sosyal görseli belirle; `sitemap.xml` ve `robots.txt` oluştur.
5. **Erişilebilirlik ve doğruluk:** Oyun yönergeleri, klavye/ekran okuyucu kullanımı, renk dışı doğru-yanlış göstergeleri, mobil kontrast ve “veri yanlış” bildirimini test et.
6. **Dağıtım doğrulaması:** Yerel değişiklikler hazır ve testli; kullanıcı yayın adımını en sonda ele almak istedi. Yayın sonrasında üretimde kart, oyun sayfası, cache/service worker ve API skor kaydını doğrula.

## Şu anki yayın engeli

Denetim düzeltmeleri yerel commit'te toplandı; önceki `19ec325` içerik commit'i de mevcut. GitHub kimlik doğrulaması bu çalışma alanında yok. Üretim adresi `https://saha-3833.onrender.com` yeni denetim commit'ini içermiyor. Push ayrıca denenmedi; kullanıcı bu konunun yalnızca finalde ele alınmasını istedi.

## Uygulama ilerlemesi — 11.12.2026

İlk içerik tutarlılığı adımı çalışma alanında uygulandı ve `19ec325` (`Align homepage and game copy`) commit'i oluşturuldu:

- Ana sayfa ve sosyal açıklamalar 13 oyuna göre güncellendi (bu sayı yerel OYNAMADI kartını içerir).
- Ortak FC kartı 10 tura çekildi; Draft kartında aynı ekran/2 kişi ile CO-OP ayrımı açıklandı.
- Hakkında'ya Tesis, Penaltı ve Meydan Okuma eklendi; 14 açıklama artık 13 oyun + Meydan Okuma'yı kapsıyor.
- Ana sayfadaki giriş metni, Izgara 9 açıklaması, hak kullanımı yazımı ve oyunlar arası geri bağlantı etiketleri tutarlılaştırıldı; Tesis metnindeki boşluklar düzeltildi.
- Service worker cache sürümü `saha-v9` yapıldı.

Bunlar **yerel commit** olarak duruyor; kimlik doğrulama engeli çözülmediği için üretim sitesine gönderilmedi. Kaynak kod kontrolleri ve değiştirilmiş ana sayfa/Hakkında inline JavaScript sözdizimi kontrolleri geçti.

PIN güvenliği adımında yeni hash'ler saltlı scrypt'e geçirildi; eski SHA-256 kayıtları doğru PIN ile ilk başarılı girişte yükseltiliyor. Yalıtılmış test, doğru/yanlış PIN, farklı salt ve eski hash geçişini doğruluyor. Giriş deneme sınırı zaten sunucuda vardı; PIN sıfırlama kullanıcının seçimiyle ertelendi. API anahtarı ortam değişkenine taşındı ve admin varsayılan parolası kaldırıldı; eski API anahtarını sağlayıcıda döndürmek gerekir.

Ek olarak 23 herkese açık HTML sayfasına description/canonical/OG etiketleri, OG görseli, robots.txt ve sitemap.xml eklendi. OYNAMADI sonuç paylaşımı ve kulüp verisi hata bildirimi, iletişim formuna ön-doldurma, oyun seçicisi ve Tesis/Meydan yönlendirmeleri eklendi. Golcü ve Kariyer Yolu'ndaki yükleme yer tutucuları iyileştirildi; Golcü hak sayısı kodun gerçek kolay mod değeri olan 10 ile eşitlendi. Güvenlik ve API testleri çevrimdışı olarak geçti.

Harici e-posta/push hizmeti ve uptime izleme hesabı gerektiren hatırlatmalar; kapsamlı istatistik grafikleri, İngilizce çeviri ve tüm oyunlara ortak paylaşım/erişilebilirlik iyileştirmeleri bu kod paketinin dışında kaldı. Nihai statik doğrulama: 24 kök HTML sayfası tarandı (404 sayfası bilinçli olarak noindex); 23 indexlenebilir sitemap URL'si, tüm gerekli SEO meta alanları ve OG görseli mevcut; 47 inline script ile backend ve service worker JavaScript sözdizimi kontrolünden geçti. `npm run test:security` (PIN + admin) ve `npm run test:api` geçti; `git diff --check` temiz.
