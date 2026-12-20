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
            // Günlük görev: giriş XP'si bildirimi
            if (apiUser.questGain) {
                this.notifyQuestGain(apiUser.questGain);
                if (apiUser.questGain.completed && apiUser.questGain.completed.length) this.sfx.play('quest');
            }
            try { window.dispatchEvent(new CustomEvent('saha:login')); } catch (e) {}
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
        if (!user || !user.id) return;

        const numericScore = Number(score);
        if (isNaN(numericScore)) {
            console.warn('[SAHA] Geçersiz puan, gönderilmedi:', score);
            return;
        }

        const payload = {
            user_id: typeof user.id === 'number' ? user.id : Date.now(),
            username: user.username,
            game_type: gameId,
            score: numericScore,
            details: metadata ? JSON.stringify(metadata) : null
        };

        // ÖNEMLİ: normal fetch() + keepalive:true kullanıyoruz. Bunun
        // sebebi: navigator.sendBeacon bazı reklam engelleyici / gizlilik
        // eklentileri tarafından (analiz/takip amaçlı kullanıldığı
        // düşünülerek) SESSİZCE ENGELLENEBİLİYOR — hiçbir hata vermeden
        // isteği hiç göndermiyor. fetch({keepalive:true}) aynı "sayfa
        // kapansa bile isteği tamamla" davranışını sağlıyor ama normal
        // bir istek olduğu için engellenme ihtimali çok daha düşük.
        try {
            const res = await fetch((window.SAHA_API || '') + '/api/score', {
                method: 'POST',
                keepalive: true,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) {
                console.warn('[SAHA] Puan sunucuya kaydedilemedi, HTTP', res.status);
            } else {
                // Günlük görev + meydan okuma bildirimleri
                try {
                    const data = await res.json();
                    if (data) {
                        let prefix = '';
                        if (data.challenge && data.challenge.done) {
                            const c = data.challenge;
                            const label = c.result === 'win' ? 'MEYDAN OKUMA KAZANILDI!'
                                : c.result === 'lose' ? 'Meydan okuma kaybedildi'
                                : 'Meydan okuma berabere';
                            prefix = label + ': ' + c.myScore + ' - ' + c.oppScore + (c.opponent ? ' (' + c.opponent + ')' : '');
                        }
                        // Ses efektleri (öncelik: meydan okuma > seviye > görev > pozitif skor)
                        if (data.challenge && data.challenge.done) {
                            this.sfx.play(data.challenge.result === 'win' ? 'win' : data.challenge.result === 'lose' ? 'lose' : 'draw');
                        } else if (data.quests && data.quests.levelUp) {
                            this.sfx.play('level');
                        } else if (data.quests && data.quests.completed && data.quests.completed.length) {
                            this.sfx.play('quest');
                        } else if (numericScore > 0) {
                            this.sfx.play('win');
                        }
                        if (data.quests) this.notifyQuestGain(data.quests, prefix);
                        else if (prefix) this.notifyQuestGain(null, prefix);
                    }
                } catch (e) { /* yoksay */ }
            }
        } catch (e) {
            console.warn('[SAHA] Puan gönderilemedi (bağlantı sorunu):', e.message);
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
        const apiData = await apiFetch('/api/leaderboard/daily');
        if (apiData && apiData.length > 0) return apiData;
        return this.getAggregatedLeaderboard('daily');
    },
    getLeaderboardAllTime: async function() {
        const apiData = await apiFetch('/api/leaderboard/alltime');
        if (apiData && apiData.length > 0) return apiData;
        return this.getAggregatedLeaderboard('alltime');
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
        kariyer_first: '📈', kayip11_first: '📜', izgara9_first: '🧩',
        anagram_first: '🔤', t38_first: '🛡️', ortak_first: '🤝', oynamadi_first: '🧭',
        lvl_5: '🥉', lvl_10: '🏅', lvl_15: '🏆', lvl_20: '👑', lvl_25: '💎'
    },
    BADGE_NAMES: {
        score_100: '100 Puan', score_500: '500 Puan', score_1000: '1000 Puan', oyun_asci: 'Oyun Ası',
        golcu_first: 'Golcü', draft_first: 'Draft', piyasa_first: 'Piyasa', rota_first: 'Rota',
        kariyer_first: 'Kariyer', kayip11_first: 'Kayıp 11', izgara9_first: 'Izgara 9',
        anagram_first: 'Anagram', t38_first: '38-0', ortak_first: 'Ortak FC', oynamadi_first: 'Oynamadı',
        lvl_5: 'Seviye 5', lvl_10: 'Seviye 10', lvl_15: 'Seviye 15', lvl_20: 'Seviye 20', lvl_25: 'Seviye 25'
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
    LEVEL_TITLES: {
        1:'Çaylak', 2:'Amatör', 3:'Yedek', 4:'As', 5:'Stoper', 6:'Orta Saha', 7:'Forvet', 8:'Yıldız',
        9:'Süper Yıldız', 10:'Kaptan', 11:'Efsane', 12:'Duvar', 13:'Futbol Efsanesi', 14:'Saha Tanrısı',
        15:'Altın Krampon', 16:'Kupa Avcısı', 17:'Gezegenin En İyisi', 18:'Galaktiko',
        19:'Uzaylı', 20:'Zaman Yolcusu', 21:'Siber İkon', 22:'Hologram',
        23:'Yapay Zeka', 24:'Matris', 25:'Sistem Yöneticisi', 26:'Tanrı Modu'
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
    // 7 tema: klasik, taktik, tribun, retro, maestro, neon, galaktiko
    // Aktif tema <body> üzerine "theme-XXX" sınıfı olarak uygulanır (css/themes.css).
    // Orijinal (varsayılan) tema "klasik"tir; diğerleri puan toplandıkça açılır.
    // Temalar belirli PUAN veya SEVİYE ile açılır (hangisi gerekli eşiği sağlarsa).
    THEMES: {
        klasik:    { name: 'Klasik Stadyum',  icon: '🏟️', desc: 'Orijinal gece maçı atmosferi, çim şeritleri', requiredScore: 0,     requiredLevel: 1, c1: '#3fa34d', c2: '#175526' },
        taktik:    { name: 'Taktik Tahtası',  icon: '📋', desc: 'Kara tahta, tebeşir dokusu',               requiredScore: 300,   requiredLevel: 4, c1: '#e8e6d8', c2: '#7d7a68' },
        tribun:    { name: 'Tribün Ateşi',    icon: '🔥', desc: 'Sarı-lacivert meşale ambiyansı',           requiredScore: 1000,  requiredLevel: 7, c1: '#ffd21a', c2: '#8f1f2f' },
        retro:     { name: 'Retro / Arşiv',   icon: '📼', desc: '90\'lar CRT ve arşiv nostaljisi',          requiredScore: 2500,  requiredLevel: 10, c1: '#c9b458', c2: '#5e4f22' },
        maestro:   { name: 'Maestro Gecesi',  icon: '🎭', desc: 'Şampiyonlar gecesi, altın spot ışığı',     requiredScore: 5000,  requiredLevel: 14, c1: '#d4af37', c2: '#6b5718' },
        neon:      { name: 'Siber Neon',      icon: '⚡', desc: 'Cyberpunk tarzı, göz alıcı neon ışıklar',  requiredScore: 10000, requiredLevel: 18, c1: '#00e5ff', c2: '#ff2fd6' },
        galaktiko: { name: 'Galaktiko',       icon: '🌌', desc: 'Uzay derinliği, yıldızlar ve nebula',      requiredScore: 20000, requiredLevel: 25, c1: '#7c5cff', c2: '#241456' },
        // Faz5 — yeni temalar
        buz:       { name: 'Kutup Gecesi',    icon: '❄️', desc: 'Buz mavisi kutup atmosferi, kar taneleri', requiredScore: 7500,  requiredLevel: 16, c1: '#5ad1ff', c2: '#123f5c', yeni: true },
        gunbatimi: { name: 'Gün Batımı',      icon: '🌇', desc: 'Turuncu-mor gün batımı, sıcak ambiyans',   requiredScore: 15000, requiredLevel: 21, c1: '#ff9d5c', c2: '#5b2470', yeni: true },
        orman:     { name: 'Orman Feneri',    icon: '🌲', desc: 'Derin yeşil orman, sisli projektör ışığı', requiredScore: 30000, requiredLevel: 30, c1: '#4ade80', c2: '#0f3d24', yeni: true }
    },
    // Test modu: tüm temalar kilitli olmadan denenebilir.
    // URL'ye ?testthemes=1 eklersen veya localStorage'a saha_theme_test=1 yazarsan aktif olur.
    isThemeTestMode: function() {
        try {
            if (localStorage.getItem('saha_theme_test') === '1') return true;
            // Admin modu: admin panelinden acilir, kilitli temalari da acar
            if (localStorage.getItem('saha_admin_mode') === '1') return true;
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
        // Geçerli tema listesi THEMES objesinden dinamik üretilir (yeni temalar otomatik desteklenir)
        const valid = Object.keys(this.THEMES || {});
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

    notifyQuestGain: function(g, prefix) {
        // Görev/meydan kazançlarını tek toast'ta göster
        try {
            if (g) { try { window.dispatchEvent(new CustomEvent('saha:quest-update')); } catch (e) {} }
            if (!g && !prefix) return;
            const parts = [];
            if (g) {
                (g.completed || []).forEach(function (c) { parts.push('+' + c.xp + ' XP · ' + c.title); });
                if (g.streakBonus) parts.push('Seri ödülü +' + g.streakBonus + ' XP');
                if (!parts.length && g.xpGained) parts.push('+' + g.xpGained + ' XP');
            }
            let msg = parts.join('  |  ');
            if (prefix) msg = (msg ? prefix + '  |  ' + msg : prefix);
            if (g && g.levelUp) msg = (msg ? msg + '  |  ' : '') + 'SEVİYE ATLADIN → ' + g.levelUp;
            if (msg) this.showNotification(msg, 'success', (g && g.levelUp) ? 4500 : 4000);
        } catch (e) { /* yoksay */ }
    },
    // ---------- Ses efektleri (Faz5) — Web Audio ile sentezlenir, dosya yok ----------
    sfx: {
        _ctx: null,
        isEnabled: function() {
            try { return localStorage.getItem('saha_sound') !== '0'; } catch (e) { return true; }
        },
        setEnabled: function(v) {
            try { localStorage.setItem('saha_sound', v ? '1' : '0'); } catch (e) {}
            return v;
        },
        toggle: function() { return this.setEnabled(!this.isEnabled()); },
        _ensure: function() {
            if (!this._ctx) {
                try { this._ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
            }
            if (this._ctx && this._ctx.state === 'suspended') { try { this._ctx.resume(); } catch (e) {} }
            return this._ctx;
        },
        _note: function(freq, t0, dur, type, vol) {
            var ctx = this._ensure();
            if (!ctx) return;
            try {
                var o = ctx.createOscillator();
                var g = ctx.createGain();
                o.type = type || 'sine';
                o.frequency.setValueAtTime(freq, t0);
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
                o.connect(g); g.connect(ctx.destination);
                o.start(t0); o.stop(t0 + dur + 0.05);
            } catch (e) {}
        },
        play: function(name) {
            if (!this.isEnabled()) return;
            var ctx = this._ensure();
            if (!ctx) return;
            var t = ctx.currentTime;
            switch (name) {
                case 'win': // yükselen zafer arpeji
                    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { this._note(f, t + i * 0.09, 0.2, 'triangle', 0.20); }, this);
                    break;
                case 'lose': // alçalan hüzünlü iki nota
                    [392, 311.13].forEach(function (f, i) { this._note(f, t + i * 0.17, 0.28, 'sine', 0.16); }, this);
                    break;
                case 'draw':
                    this._note(440, t, 0.16, 'sine', 0.14);
                    this._note(440, t + 0.19, 0.16, 'sine', 0.14);
                    break;
                case 'level': // seviye atlama jeneriği
                    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) { this._note(f, t + i * 0.08, 0.3, 'square', 0.10); }, this);
                    this._note(1568, t + 0.42, 0.4, 'triangle', 0.12);
                    break;
                case 'quest': // görev tamam çınlaması
                    [880, 1174.7].forEach(function (f, i) { this._note(f, t + i * 0.1, 0.22, 'sine', 0.16); }, this);
                    break;
                case 'ready':
                    this._note(740, t, 0.1, 'triangle', 0.18);
                    this._note(988, t + 0.09, 0.12, 'triangle', 0.16);
                    break;
                case 'like':
                    this._note(988, t, 0.09, 'sine', 0.14);
                    break;
                case 'post':
                    [660, 880].forEach(function (f, i) { this._note(f, t + i * 0.07, 0.14, 'triangle', 0.14); }, this);
                    break;
            }
        }
    },
    initChallengeOverlay: function() {
        // Meydan okuma: ?ch=KOD varsa oyun boyunca mini sohbet paneli açılır
        function esc(s) { return String(s).replace(/[<>&"]/g, function (c) { return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]; }); }
        try {
            var m = location.search.match(/[?&]ch=([A-Za-z0-9]+)/);
            if (m) {
                localStorage.setItem('saha_active_ch', m[1]);
                var clean = location.pathname + (location.search || '').replace(/[?&]ch=[A-Za-z0-9]+/, '').replace(/\?$/, '');
                try { history.replaceState(null, '', clean); } catch (e) {}
            }
            var code = localStorage.getItem('saha_active_ch');
            if (!code || document.getElementById('saha-ch-panel')) return;

            var panel = document.createElement('div');
            panel.id = 'saha-ch-panel';
            panel.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;width:255px;background:#0c1520;' +
                'border:1px solid rgba(63,163,77,.4);border-radius:10px;padding:10px 12px;color:#e8f2ec;' +
                'font-family:Inter,system-ui,sans-serif;font-size:13px;box-shadow:0 8px 30px rgba(0,0,0,.55);';
            panel.innerHTML =
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                '<b style="font-family:Oswald,sans-serif;letter-spacing:.05em;font-size:12px;color:#ffcc66;">MEYDAN OKUMA</b>' +
                '<button id="chpClose" style="background:none;border:none;color:#8fa39a;cursor:pointer;font-size:16px;line-height:1;">×</button></div>' +
                '<div id="chpBody" style="margin-top:6px;color:#8fa39a;font-size:12.5px;">Yükleniyor…</div>' +
                '<div id="chpPresets" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;"></div>';
            document.body.appendChild(panel);

            var timer = null;
            var finished = false;
            function close() {
                if (timer) clearInterval(timer);
                localStorage.removeItem('saha_active_ch');
                if (panel.parentNode) panel.parentNode.removeChild(panel);
            }
            document.getElementById('chpClose').onclick = close;

            function render(c) {
                if (!c || c.error) return;
                var body = document.getElementById('chpBody');
                var pres = document.getElementById('chpPresets');
                if (!body) return;
                var opp = c.opponent || '…';
                var line = '<div style="color:#e8f2ec;font-weight:600;">' + esc(opp) + ' · ' + esc(c.gameName || '') + '</div>';
                if (c.status === 'done') {
                    var label = c.result === 'win' ? 'KAZANDIN' : c.result === 'lose' ? 'KAYBETTİN' : 'BERABERE';
                    var col = c.result === 'win' ? '#00e676' : c.result === 'lose' ? '#ff5c5c' : '#ffcc66';
                    line += '<div style="color:' + col + ';font-family:Oswald,sans-serif;font-size:15px;margin-top:4px;">' + label +
                        ' ' + (c.creatorScore != null ? c.creatorScore : '-') + ':' + (c.joinerScore != null ? c.joinerScore : '-') + '</div>';
                    body.innerHTML = line;
                    if (pres) pres.innerHTML = '';
                    finished = true;
                    localStorage.removeItem('saha_active_ch');
                    if (timer) clearInterval(timer);
                    return;
                }
                var st = c.status === 'lobby' ? 'hazır bekleniyor…' : c.status === 'playing' ? 'oynanıyor' : 'rakip bekleniyor';
                line += '<div style="font-size:11.5px;">' + st + '</div>';
                var msgs = (c.chat || []).slice(-3).map(function (x) {
                    if (x.from === 'system') return '<div style="color:#5f6f7a;font-size:11px;font-style:italic;">' + esc(x.text) + '</div>';
                    var who = x.from === 'bot' ? 'BOT' : (x.from === (window.SAHA && SAHA.getLocalUser && SAHA.getLocalUser() && SAHA.getLocalUser().username) ? 'SEN' : String(x.from).toUpperCase());
                    return '<div style="font-size:12px;margin-top:2px;"><span style="color:#ffcc66;font-family:JetBrains Mono,monospace;font-size:10.5px;">' + esc(who) + ':</span> ' + esc(x.text) + '</div>';
                }).join('');
                body.innerHTML = line + msgs;
                if (pres && !finished) {
                    var presets = c.presets || [];
                    if (!pres.childNodes.length) {
                        pres.innerHTML = presets.map(function (p) {
                            return '<button data-msg="' + p.replace(/"/g, '') + '" style="background:none;border:1px solid rgba(255,255,255,.14);color:#e8f2ec;font-size:11px;padding:4px 8px;border-radius:5px;cursor:pointer;font-family:JetBrains Mono,monospace;">' + p + '</button>';
                        }).join('');
                        Array.prototype.forEach.call(pres.querySelectorAll('button'), function (b) {
                            b.onclick = function () {
                                var usr = (window.SAHA && SAHA.getLocalUser) ? SAHA.getLocalUser() : null;
                                if (!usr) return;
                                fetch((window.SAHA_API || '') + '/api/challenges/chat', {
                                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ code: code, username: usr.username, text: b.dataset.msg })
                                }).catch(function () {});
                            };
                        });
                    }
                }
            }

            function poll() {
                var usr = (window.SAHA && SAHA.getLocalUser) ? SAHA.getLocalUser() : null;
                var qs = usr && usr.username ? '?username=' + encodeURIComponent(usr.username) : '';
                fetch((window.SAHA_API || '') + '/api/challenges/' + code + qs, { cache: 'no-store' })
                    .then(function (r) { return r.json(); })
                    .then(render)
                    .catch(function () {});
            }
            poll();
            timer = setInterval(poll, 3000);
        } catch (e) { /* yoksay */ }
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

// Meydan okuma paneli: sayfa hazır olduğunda başlat
try {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { window.SAHA.initChallengeOverlay(); });
  else window.SAHA.initChallengeOverlay();
} catch (e) {}
