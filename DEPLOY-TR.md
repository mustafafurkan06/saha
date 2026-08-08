# SAHA — GitHub'a Yükleme ve Render'a Deploy (Adım Adım)

## 1) GitHub'a Yükleme

1. https://github.com/new adresine git, yeni bir repo oluştur (örn. adı: `saha`), **Public** veya **Private** seçebilirsin, "Add README" kutucuğunu **işaretleme**.
2. Bilgisayarına indirdiğin bu proje klasöründe bir terminal aç ve şunları çalıştır:

```bash
git init
git add .
git commit -m "İlk yükleme: SAHA oyunu + backend"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/saha.git
git push -u origin main
```

> `KULLANICI_ADIN` yerine kendi GitHub kullanıcı adını yaz. Push sırasında GitHub kullanıcı adı ve şifre yerine **Personal Access Token** isteyecek (GitHub artık şifre kabul etmiyor). Token oluşturmak için: GitHub → Settings → Developer settings → Personal access tokens → Generate new token (repo yetkisiyle).

## 2) Render.com'da Deploy (Ücretsiz)

1. https://render.com adresine git, GitHub hesabınla giriş yap (ücretsiz, kredi kartı istemez).
2. **New +** → **Web Service** seç.
3. Az önce push ettiğin `saha` reposunu seç.
4. Render, proje kökündeki `render.yaml` dosyasını otomatik algılayacak ve ayarları dolduracak:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. **Environment Variables** kısmında:
   - `RAPIDAPI_KEY` — API-Football'dan aldığın anahtarı gir (opsiyonel, boş bırakılabilir; site yine çalışır, sadece canlı kadro verisi çekilemez)
6. **Create Web Service** butonuna bas. Birkaç dakika içinde build tamamlanır ve sana `https://saha-xxxx.onrender.com` gibi bir adres verir.

## 3) Kontrol

- Ana sayfa: `https://saha-xxxx.onrender.com/index.html`
- Admin paneli: `https://saha-xxxx.onrender.com/admin/static.html`
- API testi: `https://saha-xxxx.onrender.com/api/cache/stats`

## Önemli Notlar

- **Ücretsiz Render planı** 15 dakika boyunca istek gelmezse "uyur"; bir sonraki istek sunucuyu tekrar uyandırır ve ilk yüklemede birkaç saniye gecikme olabilir. Bu normaldir, veri kaybı olmaz.
- `backend/.env` dosyası Git'e **dahil edilmez** (`.gitignore` içinde). API anahtarını sadece Render panelindeki Environment Variables kısmına gir, koda yazma.
- API-Football anahtarı almak için: https://rapidapi.com/api-sports/api/api-football (ücretsiz plan ~100 istek/gün).
