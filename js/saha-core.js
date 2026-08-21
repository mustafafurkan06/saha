// ===== BACKEND API =====
// NOT: Boş bırakılırsa fetch() istekleri otomatik olarak sitenin
// kendi adresine gider (örn. https://saha-xxxx.onrender.com/api/...).
// Daha önce burada 'http://localhost:3001' sabit yazılıydı, bu yüzden
// gerçek sunucuda hiçbir zaman çalışmıyor, sessizce yerel depolamaya
// (localStorage) düşülüyordu.
window.SAHA_API = '';

async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(window.SAHA_API + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers }
    });
    if (res.status === 401) {
      // Yetkilendirme reddi (örn. yanlış PIN) — bu bir ağ hatası DEĞİL,
      // yukarı fırlatılmalı ki çağıran taraf sessizce "çevrimdışı oturum"
      // açmasın (yoksa PIN koruması anlamsız kalır).
      const data = await res.json().catch(() => ({}));
      const err = new Error(data.error || 'Yetkisiz erişim.');
      err.status = 401;
      throw err;
    }
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    if (e && e.status === 401) throw e;
    console.warn('Backend bağlantı hatası, localStorage kullanılıyor:', e.message);
    return null;
  }
}

window.SAHA = {
    getLocalUser: function() {
        return JSON.parse(localStorage.getItem('saha_current_user') || 'null');
    },
    setLocalUser: function(user) {
        localStorage.setItem('saha_current_user', JSON.stringify(user));
    },
    getSavedPin: function() {
        return localStorage.getItem('saha_pin') || '';
    },
    login: async function(username, pin) {
        // Aynı cihazda daha önce PIN belirlenmişse ve şimdi PIN verilmemişse
        // (örn. otomatik/sessiz giriş), önceki PIN'i kullan.
        if (!pin) pin = this.getSavedPin();

        let apiUser;
        try {
            apiUser = await apiFetch('/api/login', {
                method: 'POST',
                body: JSON.stringify({ username, pin })
            });
        } catch (e) {
            if (e && e.status === 401) {
                // PIN yanlış / kullanıcı adı başkasına ait — ÇEVRİMDIŞI
                // OTURUM AÇMA, hatayı yukarı fırlat ki giriş ekranı
                // reddedildiğini göstersin.
                throw e;
            }
            apiUser = null; // gerçek bir ağ hatası, çevrimdışına düş
        }

        if (apiUser) {
            this.setLocalUser(apiUser);
            if (pin) localStorage.setItem('saha_pin', pin);
            return apiUser;
        }
        // Sunucuya hiç ulaşılamadıysa (bağlantı sorunu) sadece bu cihazda
        // geçerli, çevrimdışı bir oturum aç.
        const user = { id: Date.now(), username: username, avatar: 'default' };
        this.setLocalUser(user);
        return user;
    },
    logout: function() {
        localStorage.removeItem('saha_current_user');
    },
    submitScore: function(gameId, score, metadata) {
        const user = this.getLocalUser();
        if(!user) return;
        
        const today = new Date().toISOString().split('T')[0];
        let scores = JSON.parse(localStorage.getItem('saha_local_scores') || '[]');
        scores.push({
            id: Date.now(),
            user_id: user.id,
            username: user.username,
            game: gameId,
            score: score,
            date: today,
            meta: metadata
        });
        localStorage.setItem('saha_local_scores', JSON.stringify(scores));
        
        this.submitScoreAPI(gameId, score, metadata);

        // Puan/seviye eşiği aşıldıysa tema & seviye bildirimlerini göster
        this.checkAllUnlocks();
    },
    submitScoreAPI: async function(gameId, score, metadata) {
        const user = this.getLocalUser();
        if (!user || !user.username) return;

        const numericScore = Number(score);
        if (isNaN(numericScore)) {
            console.warn('[SAHA] Geçersiz puan, gönderilmedi:', score);
            return;
        }

        // user_id olarak her zaman kullanıcı adını birincil anahtar olarak
        // gönderiyoruz. Sunucu zaten findOrCreateUser(username) ile canonical
        // ID'yi belirliyor; bu sayede çevrimdışı modda Date.now() ile üretilen
        // geçici ID'ler liderlik tablosunu bozmaz.
        const payload = {
            user_id: user.id,
            username: user.username,
            game_type: gameId,
            score: numericScore,
            details: metadata ? JSON.stringify(metadata) : null
        };

        try {
            const res = await fetch((window.SAHA_API || '') + '/api/score', {
                method: 'POST',
                keepalive: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                const data = await res.json().catch(() => ({}));
                console.log('[SAHA] Puan sunucuya kaydedildi:', user.username, gameId, numericScore);
                // Sunucunun canonical user_id'sini sakla
                if (data && data.entry && data.entry.user_id) {
                    const storedUser = this.getLocalUser();
                    if (storedUser && storedUser.username === user.username) {
                        storedUser.id = data.entry.user_id;
                        this.setLocalUser(storedUser);
                    }
                }
                this.showNotification('✅ +' + numericScore + ' puan liderliğe kaydedildi!', 'success', 3000);
            } else {
                const errText = await res.text().catch(() => '');
                console.warn('[SAHA] Puan sunucuya kaydedilemedi, HTTP', res.status, errText);
                this.showNotification('⚠️ Puan sunucuya kaydedilemedi (HTTP ' + res.status + ')', 'error', 4000);
            }
        } catch (e) {
            console.warn('[SAHA] Puan gönderilemedi (bağlantı sorunu):', e.message);
            this.showNotification('⚠️ Sunucuya bağlanılamadı, puan yerel kaydedildi.', 'info', 3500);
        }
    },

    getAggregatedLeaderboard: function(period) {
        let scores = JSON.parse(localStorage.getItem('saha_local_scores') || '[]');
        const today = new Date().toISOString().split('T')[0];
        
        if (period === 'daily') {
            scores = scores.filter(s => s.date === today);
        }
        
        let lbMap = {};
        scores.forEach(s => {
            if(!lbMap[s.username]) {
                lbMap[s.username] = { id: s.user_id, username: s.username, total_score: 0, badge_count: 0 };
            }
            lbMap[s.username].total_score += s.score;
        });
        
        let lb = Object.values(lbMap);
        return lb.sort((a,b) => b.total_score - a.total_score);
    },
    getLeaderboardDaily: async function() {
        const localData = this.getAggregatedLeaderboard('daily');
        const apiData = await apiFetch('/api/leaderboard/daily');

        if (!apiData || apiData.length === 0) {
            // API boş döndü ya da hata aldı — yerel veriyi kullan
            return localData;
        }

        // API'den veri geldi ama mevcut kullanıcı eksik olabilir
        // (örn. puan sunucuya gönderilirken hata oldu). Eksikse ekle.
        const user = this.getLocalUser();
        if (user && user.username) {
            const inServer = apiData.some(e =>
                e.username === user.username || String(e.id) === String(user.id)
            );
            if (!inServer) {
                const localMe = localData.find(e => e.username === user.username);
                if (localMe) {
                    apiData.push(localMe);
                    apiData.sort((a, b) => (b.total_score || 0) - (a.total_score || 0));
                }
            }
        }
        return apiData;
    },
    getLeaderboardAllTime: async function() {
        const localData = this.getAggregatedLeaderboard('alltime');
        const apiData = await apiFetch('/api/leaderboard/alltime');

        if (!apiData || apiData.length === 0) {
            return localData;
        }

        const user = this.getLocalUser();
        if (user && user.username) {
            const inServer = apiData.some(e =>
                e.username === user.username || String(e.id) === String(user.id)
            );
            if (!inServer) {
                const localMe = localData.find(e => e.username === user.username);
                if (localMe) {
                    apiData.push(localMe);
                    apiData.sort((a, b) => (b.total_score || 0) - (a.total_score || 0));
                }
            }
        }
        return apiData;
    },

    getBadgeDefinitions: async function() { 
        const apiData = await apiFetch('/api/badges/definitions');
        if (apiData) return apiData;
        return {}; 
    },
    getUserBadges: async function(id) { 
        const apiData = await apiFetch('/api/badges/' + id);
        if (apiData) return apiData;
        return []; 
    },
    showNotification: function(msg, type, duration) {
        let toast = document.getElementById('sahaToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'sahaToast';
            toast.style.position = 'fixed';
            toast.style.top = '20px';
            toast.style.right = '20px';
            toast.style.padding = '10px 16px';
            toast.style.borderRadius = '8px';
            toast.style.zIndex = '99999';
            toast.style.fontFamily = 'Inter, sans-serif';
            toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.3)';
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            toast.style.transform = 'translateY(-10px)';
            document.body.appendChild(toast);
        }
        
        toast.style.background = type === 'error' ? '#c14b3a' : (type === 'info' ? '#f4b942' : '#3fa34d');
        toast.style.color = type === 'info' ? '#08160b' : '#fff';
        toast.textContent = msg;
        
        // Trigger reflow for animation
        void toast.offsetWidth;
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
        
        if (this._toastTimer) clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px)';
        }, duration || 3000);
    },
    updateStreak: function(gameType, won) {
        const user = this.getLocalUser();
        if (!user) return 0;
        
        const key = 'saha_streak_' + gameType;
        let streakData = JSON.parse(localStorage.getItem(key) || '{"current":0,"best":0}');
        
        if (won) {
            streakData.current += 1;
            if (streakData.current > streakData.best) {
                streakData.best = streakData.current;
            }
        } else {
            streakData.current = 0;
        }
        
        localStorage.setItem(key, JSON.stringify(streakData));
        return streakData.current;
    },
    getStreak: function(gameType) {
        const key = 'saha_streak_' + gameType;
        const streakData = JSON.parse(localStorage.getItem(key) || '{"current":0,"best":0}');
        return streakData;
    },

    // Rozet tanımları (profil & liderlik gösterimi için)
    BADGE_ICONS: {
        score_100: '⚽', score_500: '🥈', score_1000: '🥇', oyun_asci: '⭐',
        golcu_first: '🎯', draft_first: '⚔️', piyasa_first: '💹', rota_first: '🗺️',
        kariyer_first: '📈', kayip11_first: '📜', izgara9_first: '🧩'
    },
    BADGE_NAMES: {
        score_100: '100 Puan', score_500: '500 Puan', score_1000: '1000 Puan', oyun_asci: 'Oyun Ası',
        golcu_first: 'Golcü', draft_first: 'Draft', piyasa_first: 'Piyasa', rota_first: 'Rota',
        kariyer_first: 'Kariyer', kayip11_first: 'Kayıp 11', izgara9_first: 'Izgara 9'
    },

    getUserTotalScore: function() {
        // Sadece o anki kullanıcının puanlarını topla (kişiye özel)
        const user = this.getLocalUser();
        if (!user) return 0;
        const localScores = JSON.parse(localStorage.getItem('saha_local_scores') || '[]');
        let total = 0;
        localScores.forEach(s => {
            if (String(s.user_id) === String(user.id) || s.username === user.username) {
                total += (s.score || 0);
            }
        });
        return total;
    },

    // ===== SEVİYE SİSTEMİ =====
    // Her seviye bir önceki yıldız puanını toplayınca geçilir (kümülatif eşikler = puan).
    // XP_LEVELS[i] = i. seviyenin başlangıç toplam puanı (0 = 1. seviye).
    LEVELS: [0, 150, 400, 800, 1400, 2200, 3200, 4500, 6000, 8000, 10500, 14000, 18000, 23000, 30000, 40000, 50000, 65000, 80000, 100000, 125000, 150000, 200000, 250000, 300000, 500000],
    LEVEL_TITLES: { 15:'Alt�n Krampon', 16:'Kupa Avc�s�', 17:'Gezegenin En �yisi', 18:'Galaktiko', 19:'Uzayl�', 20:'Zaman Yolcusu', 21:'Siber �kon', 22:'Hologram', 23:'Yapay Zeka', 24:'Matris', 25:'Sistem Y�neticisi',
        1:'Çaylak', 2:'Amatör', 3:'Yedek', 4:'As', 5:'Stoper', 6:'Orta Saha', 7:'Forvet', 8:'Yıldız',
        9:'Süper Yıldız', 10:'Kaptan', 11:'Efsane', 12:'Duvar', 13:'Futbol Efsanesi', 14:'Saha Tanrısı'
    },
    // Toplam puandan seviye bilgisi çıkarır
    getLevelInfo: function(totalScore) {
        totalScore = totalScore || this.getUserTotalScore();
        const lvls = this.LEVELS;
        let level = 1;
        for (let i = 0; i < lvls.length; i++) {
            if (totalScore >= lvls[i]) level = i + 1;
        }
        const idx = level - 1;
        const lvlStart = lvls[idx];
        const lvlEnd = (idx + 1 < lvls.length) ? lvls[idx + 1] : null;
        const currentXp = totalScore - lvlStart;
        const xpForNext = lvlEnd !== null ? lvlEnd - lvlStart : null;
        const pct = lvlEnd !== null ? Math.min(100, Math.round((currentXp / xpForNext) * 100)) : 100;
        const title = this.LEVEL_TITLES[level] || ('Seviye ' + level);
        return {
            level: level,
            title: title,
            totalScore: totalScore,
            currentXp: currentXp,
            xpForNext: xpForNext,
            pct: pct,
            isMax: lvlEnd === null || level >= lvls.length
        };
    },
    getUserLevel: function() {
        return this.getLevelInfo(this.getUserTotalScore());
    },

    // ===== TEMA / DERİ SİSTEMİ =====
    // 5 tema: klasik, taktik, tribun, retro, maestro
    // Aktif tema <body> üzerine "theme-XXX" sınıfı olarak uygulanır (css/themes.css).
    // Orijinal (varsayılan) tema "klasik"tir; diğerleri puan toplandıkça açılır.
    // Temalar belirli PUAN veya SEVİYE ile açılır (hangisi gerekli eşiği sağlarsa).
    THEMES: {
        klasik:  { name: 'Klasik Stadyum',  icon: '🏟️', desc: 'Orijinal gece maçı atmosferi, çim şeritleri', requiredScore: 0,    requiredLevel: 1 },
        taktik:  { name: 'Taktik Tahtası',  icon: '📋', desc: 'Kara tahta, tebeşir dokusu',             requiredScore: 300,   requiredLevel: 4 },
        tribun:  { name: 'Tribün Ateşi',    icon: '🔥', desc: 'Sarı-lacivert meşale ambiyansı',         requiredScore: 1000,   requiredLevel: 7 },
        retro:   { name: 'Retro / Arşiv',   icon: '📼', desc: '90\'lar CRT ve arşiv nostaljisi',        requiredScore: 2500,   requiredLevel: 10 },
        maestro: { name: 'Maestro Gecesi',  icon: '🎭', desc: 'Şampiyonlar gecesi, altın spot ışığı',   requiredScore: 5000,  requiredLevel: 14 },
        galaktiko: { name: 'Galaktiko',     icon: '🌌', desc: 'Uzay derinliği, mor ve parlayan yıldızlar', requiredScore: 10000, requiredLevel: 18 },
        neon:    { name: 'Siber Neon',      icon: '⚡', desc: 'Cyberpunk tarzı, göz alıcı neon ışıklar',   requiredScore: 20000, requiredLevel: 25 }
    },
    // Test modu: tüm temalar kilitli olmadan denenebilir.
    // URL'ye ?testthemes=1 eklersen veya localStorage'a saha_theme_test=1 yazarsan aktif olur.
    isThemeTestMode: function() {
        try {
            if (localStorage.getItem('saha_theme_test') === '1') return true;
            if (window.location && window.location.search && window.location.search.indexOf('testthemes=1') !== -1) return true;
        } catch (e) {}
        return false;
    },
    getTheme: function() {
        const t = localStorage.getItem('saha_theme') || 'klasik';
        // Eski/bilinmeyen anahtarlar varsa güvenli varsayılana düşür
        if (!this.THEMES[t]) return 'klasik';
        // Kayıtlı tema artık açık değilse (ör. kullanıcı değişti / puan düştü) otomatik klasik'e dön
        if (t !== 'klasik' && !this.isThemeUnlocked(t)) return 'klasik';
        return t;
    },
    getThemeScore: function(name) {
        const themes = this.THEMES;
        return (themes[name] && themes[name].requiredScore) || 0;
    },
    getThemeLevel: function(name) {
        const themes = this.THEMES;
        return (themes[name] && themes[name].requiredLevel) || 1;
    },
    isThemeUnlocked: function(name) {
        if (!name) name = this.getTheme();
        if (this.isThemeTestMode()) return true;
        const lvl = this.getUserLevel();
        // Seviye veya puan eşiği sağlanıyorsa açıktır
        return lvl.level >= this.getThemeLevel(name) || this.getUserTotalScore() >= this.getThemeScore(name);
    },
    // Kilitli bir tema için ilerleme bilgisi: { current, requiredScore, requiredLevel, pct, needScore, needLevel }
    getThemeProgress: function(name) {
        const reqScore = this.getThemeScore(name);
        const reqLevel = this.getThemeLevel(name);
        const currentScore = this.getUserTotalScore();
        const lvl = this.getUserLevel();
        // İlerleme yüzdesi: seviyeye göre (varsa) yoksa puana göre
        let pct = 100;
        if (lvl.level < reqLevel) {
            pct = Math.min(100, Math.round((lvl.level / reqLevel) * 100));
        } else if (currentScore < reqScore) {
            pct = Math.min(100, Math.round((currentScore / reqScore) * 100));
        }
        return {
            current: currentScore,
            requiredScore: reqScore,
            requiredLevel: reqLevel,
            pct: pct,
            needScore: Math.max(0, reqScore - currentScore),
            needLevel: Math.max(0, reqLevel - lvl.level)
        };
    },
    // Aktif tema sınıflarını <body> üzerinde temizle ve yenisini ekle
    applyThemeClass: function(name) {
        const valid = ['klasik','taktik','tribun','retro','maestro'];
        const b = document.body;
        if (!b) return;
        valid.forEach(k => b.classList.remove('theme-' + k));
        if (name && valid.indexOf(name) !== -1) b.classList.add('theme-' + name);
    },
    setTheme: function(name) {
        const themes = this.THEMES;
        if (!themes[name]) return { ok: false, msg: 'Bilinmeyen tema' };
        if (!this.isThemeUnlocked(name)) {
            const prog = this.getThemeProgress(name);
            let needMsg = `${prog.requiredScore} puanla`;
            if (prog.needLevel > 0) needMsg = `Seviye ${prog.requiredLevel} ile`;
            else if (prog.needScore > 0) needMsg += ` (${prog.needScore} puan kaldı)`;
            return { ok: false, msg: `Bu tema ${needMsg} açılır. ${prog.pct}% ilerleme.` };
        }
        localStorage.setItem('saha_theme', name);
        this.applyThemeClass(name);
        this.showNotification(themes[name].icon + ' ' + themes[name].name + ' aktif!', 'success', 1500);
        return { ok: true };
    },
    applyTheme: function(name) {
        const t = name || this.getTheme();
        this.applyThemeClass(t);
    },
// Puan/seviye gönderildikten sonra çağrılır: yeni açılan tema varsa "🎉 Yeni tema açıldı" bildirir
    checkThemeUnlocks: function() {
        if (this.isThemeTestMode()) return [];
        const total = this.getUserTotalScore();
        const lvl = this.getUserLevel();
        const unlockedNow = [];
        const openedKey = 'saha_theme_opened';
        let opened = {};
        try { opened = JSON.parse(localStorage.getItem(openedKey) || '{}'); } catch (e) { opened = {}; }
        const user = this.getLocalUser();
        const uid = user ? user.id : 'guest';
        if (!opened[uid]) opened[uid] = {};

        Object.keys(this.THEMES).forEach(key => {
            const th = this.THEMES[key];
            if (th.requiredScore <= 0) return; // varsayılan tema bildirim gerektirmez
            const unlocked = (total >= th.requiredScore) || (lvl.level >= th.requiredLevel);
            if (unlocked && !opened[uid][key]) {
                opened[uid][key] = true;
                unlockedNow.push(key);
                const msg = '🎉 Yeni tema açıldı: ' + th.icon + ' ' + th.name + '! (Profil → Temalarım)';
                setTimeout(() => this.showNotification(msg, 'success', 4000), 600);
            }
        });

        try { localStorage.setItem(openedKey, JSON.stringify(opened)); } catch (e) {}
        return unlockedNow;
    },
    // Seviye atlandıysa "🎉 Seviye atladın" bildirir (kayıtlı son seviyeyle karşılaştırır)
    checkLevelUnlocks: function() {
        if (this.isThemeTestMode()) return null;
        const lvl = this.getUserLevel();
        const user = this.getLocalUser();
        if (!user) return null;
        const key = 'saha_level_seen';
        const prev = parseInt(localStorage.getItem(key) || '1', 10);
        const jumped = [];
        for (let l = prev + 1; l <= lvl.level; l++) {
            jumped.push({ level: l, title: this.LEVEL_TITLES[l] || ('Seviye ' + l) });
        }
        localStorage.setItem(key, String(lvl.level));
        if (jumped.length) {
            const first = jumped[0];
            const msg = '🎉 Seviye atladın: ' + first.title + ' (Seviye ' + first.level + ')! Tebrikler!';
            setTimeout(() => this.showNotification(msg, 'success', 4200), 800);
        }
        return jumped.length ? jumped : null;
    },

    // Puan gönderdikten sonra hem tema hem seviye kontrolünü tek yerden çalıştır
    checkAllUnlocks: function() {
        this.checkLevelUnlocks();
        this.checkThemeUnlocks();
    },

    // ===== SOSYAL: ARKADAŞ DAVET SİSTEMİ (sunucuda saklı, herkes için ortak) =====
    INVITE_BONUS: 50,
    generateInviteCode: async function() {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        const res = await apiFetch('/api/invite/generate', {
            method: 'POST',
            body: JSON.stringify({ user_id: user.id, username: user.username })
        });
        return res || { ok: false, msg: 'Sunucuya ulaşılamadı, lütfen tekrar dene.' };
    },
    acceptInvite: async function(code) {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        const res = await apiFetch('/api/invite/accept', {
            method: 'POST',
            body: JSON.stringify({ user_id: user.id, username: user.username, code: code })
        });
        if (res && res.ok) {
            // Sunucu bonusu zaten kaydetti (hem bana hem davet edene); burada
            // sadece BENİM yerel seviye/tema hesaplamam güncel kalsın diye
            // yerel önbelleğe de bir kopya ekliyoruz (sunucuya tekrar GÖNDERMİYORUZ).
            let scores = JSON.parse(localStorage.getItem('saha_local_scores') || '[]');
            scores.push({
                id: Date.now(), user_id: user.id, username: user.username,
                game: 'invite', score: this.INVITE_BONUS,
                date: new Date().toISOString().split('T')[0], meta: JSON.stringify({ type: 'invite', inviteCode: code })
            });
            localStorage.setItem('saha_local_scores', JSON.stringify(scores));
            this.checkAllUnlocks();
        }
        return res || { ok: false, msg: 'Sunucuya ulaşılamadı, lütfen tekrar dene.' };
    },
    getInviteInfo: async function() {
        const user = this.getLocalUser();
        const empty = { myCodes: [], usedCount: 0, bonusEarned: 0, bonusCount: 0 };
        if (!user) return empty;
        const res = await apiFetch('/api/invite/info?user_id=' + encodeURIComponent(user.id));
        return res || empty;
    },

    // ===== SOSYAL: TAKIM SİSTEMİ (sunucuda saklı, herkes için ortak) =====
    createTeam: async function(name) {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        const res = await apiFetch('/api/team/create', {
            method: 'POST',
            body: JSON.stringify({ user_id: user.id, username: user.username, name: name })
        });
        return res || { ok: false, msg: 'Sunucuya ulaşılamadı, lütfen tekrar dene.' };
    },
    joinTeam: async function(teamNameOrId) {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        const res = await apiFetch('/api/team/join', {
            method: 'POST',
            body: JSON.stringify({ user_id: user.id, username: user.username, teamNameOrId: teamNameOrId })
        });
        return res || { ok: false, msg: 'Sunucuya ulaşılamadı, lütfen tekrar dene.' };
    },
    leaveTeam: async function() {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        const res = await apiFetch('/api/team/leave', {
            method: 'POST',
            body: JSON.stringify({ user_id: user.id })
        });
        return res || { ok: false, msg: 'Sunucuya ulaşılamadı, lütfen tekrar dene.' };
    },
    getMyTeam: async function() {
        const user = this.getLocalUser();
        if (!user) return null;
        const res = await apiFetch('/api/team/mine?user_id=' + encodeURIComponent(user.id));
        return res || null;
    },
    getTeamScore: function(team) {
        // Sunucu getTeamLeaderboard/getMyTeam yanıtlarında totalScore zaten
        // hesaplanmış geliyor; bu fonksiyon geriye dönük uyumluluk için var.
        return team && team.totalScore != null ? team.totalScore : 0;
    },
    getTeamLeaderboard: async function() {
        const res = await apiFetch('/api/team/leaderboard');
        return res || [];
    },

    showNotification: function(msg, type, time) {
        // Basit/toast bildirim ekranı
        const notif = document.getElementById('sahaToast');
        if (notif) {
            const map = { success: 'var(--pitch)', error: 'var(--red)', info: 'var(--amber)' };
            notif.textContent = msg;
            notif.style.background = map[type] || map.info;
            notif.classList.add('show');
            clearTimeout(notif._t);
            notif._t = setTimeout(() => notif.classList.remove('show'), time || 2200);
        } else {
            alert(msg);
        }
    }
};
