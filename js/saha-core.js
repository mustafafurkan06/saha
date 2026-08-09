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

        // ÖNEMLİ: navigator.sendBeacon kullanıyoruz çünkü fetch() isteği,
        // kullanıcı sonucu görüp hemen sayfadan ayrılırsa (başka sayfaya
        // geçerse / sekmeyi kapatırsa) yarıda kesilebiliyor — özellikle
        // sunucu "uyku modundan" uyanırken (Render ücretsiz plan) bu süre
        // uzayabiliyor. sendBeacon, sayfa kapansa bile isteği arka planda
        // güvenilir şekilde tamamlamaya çalışır.
        try {
            if (navigator.sendBeacon) {
                const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
                const ok = navigator.sendBeacon((window.SAHA_API || '') + '/api/score', blob);
                if (ok) return;
            }
        } catch (e) { /* sendBeacon desteklenmiyorsa fetch'e düş */ }

        await apiFetch('/api/score', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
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
        const bonus = this.getInviteBonus(user.username);
        total += bonus.total;
        return total;
    },

    // ===== SEVİYE SİSTEMİ =====
    // Her seviye bir önceki yıldız puanını toplayınca geçilir (kümülatif eşikler = puan).
    // XP_LEVELS[i] = i. seviyenin başlangıç toplam puanı (0 = 1. seviye).
    LEVELS: [0, 150, 400, 800, 1400, 2200, 3200, 4500, 6000, 8000, 10500, 14000, 18000, 23000],
    LEVEL_TITLES: {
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
        taktik:  { name: 'Taktik Tahtası',  icon: '📋', desc: 'Kara tahta, tebeşir dokusu',             requiredScore: 150,   requiredLevel: 2 },
        tribun:  { name: 'Tribün Ateşi',    icon: '🔥', desc: 'Sarı-lacivert meşale ambiyansı',         requiredScore: 500,   requiredLevel: 4 },
        retro:   { name: 'Retro / Arşiv',   icon: '📼', desc: '90\'lar CRT ve arşiv nostaljisi',        requiredScore: 900,   requiredLevel: 5 },
        maestro: { name: 'Maestro Gecesi',  icon: '🎭', desc: 'Şampiyonlar gecesi, altın spot ışığı',   requiredScore: 1600,  requiredLevel: 7 }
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

    // ===== SOSYAL: ARKADAŞ DAVET SİSTEMİ =====
    INVITE_BONUS: 50,
    generateInviteCode: function() {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        let code = 'SAHA' + Math.random().toString(36).slice(2, 8).toUpperCase();
        const invites = JSON.parse(localStorage.getItem('saha_invites') || '{}');
        invites[code] = { hostId: user.id, hostName: user.username, createdAt: Date.now() };
        localStorage.setItem('saha_invites', JSON.stringify(invites));
        return { ok: true, code: code };
    },
    acceptInvite: function(code) {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        code = String(code || '').trim().toUpperCase();
        const invites = JSON.parse(localStorage.getItem('saha_invites') || '{}');
        if (!invites[code]) return { ok: false, msg: 'Geçersiz davet kodu' };
        if (invites[code].hostId === user.id) return { ok: false, msg: 'Kendi kodunu kullanamazsın' };

        // Kabul edene bonus puan kaydet (yerel sayaç)
        const usedKey = 'saha_invite_used';
        const used = JSON.parse(localStorage.getItem(usedKey) || '{}');
        if (used[code]) return { ok: false, msg: 'Bu kod zaten kullanıldı' };
        used[code] = { invitedId: user.id, invitedName: user.username, at: Date.now() };
        localStorage.setItem(usedKey, JSON.stringify(used));

        // Davet eden kişiye de bonus ekle (host)
        const host = invites[code];
        const hostBonusKey = 'saha_invite_host_bonus';
        const hostBonus = JSON.parse(localStorage.getItem(hostBonusKey) || '{}');
        if (!hostBonus[host.hostId]) hostBonus[host.hostId] = [];
        hostBonus[host.hostId].push({ code: code, invitedName: user.username, at: Date.now(), points: this.INVITE_BONUS });
        localStorage.setItem(hostBonusKey, JSON.stringify(hostBonus));

        // Kabul eden kişiye bonus (yerel olarak ekler, sunucu üzerinden de gider)
        this.submitScore('invite', this.INVITE_BONUS, JSON.stringify({ type: 'invite', inviteCode: code }));

        return { ok: true, msg: host.hostName + ' davetini kabul ettin +' + this.INVITE_BONUS + ' bonus. Davet eden de +' + this.INVITE_BONUS + ' kazandı!' };
    },
    getInviteInfo: function() {
        const user = this.getLocalUser();
        const invites = JSON.parse(localStorage.getItem('saha_invites') || '{}');
        // Bu kullanıcının oluşturduğu kodları bul
        const myCodes = [];
        if (user) {
            for (const code of Object.keys(invites)) {
                if (invites[code].hostId === user.id) myCodes.push(code);
            }
        }
        const used = JSON.parse(localStorage.getItem('saha_invite_used') || '{}');
        let usedCount = 0;
        myCodes.forEach(c => { if (used[c]) usedCount++; });

        // Davet edenin kazandığı bonus toplamı
        const hostBonusKey = 'saha_invite_host_bonus';
        const hostBonus = JSON.parse(localStorage.getItem(hostBonusKey) || '{}');
        const myBonus = user ? (hostBonus[user.id] || []) : [];
        const bonusTotal = myBonus.reduce((sum, b) => sum + (b.points || 0), 0);

        return { myCodes: myCodes, usedCount: usedCount, bonusEarned: bonusTotal, bonusCount: myBonus.length };
    },
    getInviteBonus: function(username) {
        // Bir kullanıcının davetlerden kazandığı toplam bonusu hesapla
        const hostBonusKey = 'saha_invite_host_bonus';
        const hostBonus = JSON.parse(localStorage.getItem(hostBonusKey) || '{}');
        const user = this.getLocalUser();
        let total = 0;
        let count = 0;
        if (user && hostBonus[user.id]) {
            hostBonus[user.id].forEach(b => { total += (b.points || 0); count++; });
        }
        // Kabul ettiği davetten aldığı bonuslar zaten saha_local_scores içinde 'invite' tipiyle kayıtlı
        return { total: total, count: count };
    },

    // ===== SOSYAL: TAKIM SİSTEMİ =====
    createTeam: function(name) {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        name = String(name || '').trim();
        if (name.length < 2 || name.length > 20) return { ok: false, msg: 'Takım adı 2-20 karakter olmalı' };

        const teams = JSON.parse(localStorage.getItem('saha_teams') || '{}');
        for (const key of Object.keys(teams)) {
            if (teams[key].name.toLowerCase() === name.toLowerCase()) return { ok: false, msg: 'Bu takım adı zaten alınmış' };
        }
        const id = 'team_' + Date.now();
        teams[id] = {
            id: id,
            name: name,
            ownerId: user.id,
            ownerName: user.username,
            members: [{ id: user.id, username: user.username, joinedAt: Date.now() }],
            createdAt: Date.now()
        };
        localStorage.setItem('saha_teams', JSON.stringify(teams));
        return { ok: true, team: teams[id] };
    },
    joinTeam: function(teamNameOrId) {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        const q = String(teamNameOrId || '').trim();

        const teams = JSON.parse(localStorage.getItem('saha_teams') || '{}');
        // Mevcut takımından ayrıl
        for (const key of Object.keys(teams)) {
            const t = teams[key];
            if (t.members.some(m => m.id === user.id)) {
                if (t.ownerId === user.id) return { ok: false, msg: 'Kendi takımından ayrılıp başkasına katılamazsın. Önce takımı sil.' };
                t.members = t.members.filter(m => m.id !== user.id);
            }
        }

        let target = null;
        for (const key of Object.keys(teams)) {
            const t = teams[key];
            if (t.id === q || t.name.toLowerCase() === q.toLowerCase()) { target = t; break; }
        }
        if (!target) return { ok: false, msg: 'Takım bulunamadı. Takım adı veya ID ile dene.' };
        if (target.members.some(m => m.id === user.id)) return { ok: false, msg: 'Zaten bu takımdasın' };

        target.members.push({ id: user.id, username: user.username, joinedAt: Date.now() });
        localStorage.setItem('saha_teams', JSON.stringify(teams));
        return { ok: true, team: target };
    },
    leaveTeam: function() {
        const user = this.getLocalUser();
        if (!user) return { ok: false, msg: 'Giriş yapmalısın' };
        const teams = JSON.parse(localStorage.getItem('saha_teams') || '{}');
        for (const key of Object.keys(teams)) {
            const t = teams[key];
            if (t.members.some(m => m.id === user.id)) {
                if (t.ownerId === user.id) {
                    // Kurucu takımdan ayrılırsa takım silinir
                    delete teams[key];
                    localStorage.setItem('saha_teams', JSON.stringify(teams));
                    return { ok: true, msg: 'Takımın silindi' };
                }
                t.members = t.members.filter(m => m.id !== user.id);
                localStorage.setItem('saha_teams', JSON.stringify(teams));
                return { ok: true, msg: 'Takımdan ayrıldın' };
            }
        }
        return { ok: false, msg: 'Bir takımda değilsin' };
    },
    getMyTeam: function() {
        const user = this.getLocalUser();
        if (!user) return null;
        const teams = JSON.parse(localStorage.getItem('saha_teams') || '{}');
        for (const key of Object.keys(teams)) {
            const t = teams[key];
            if (t.members.some(m => m.id === user.id)) return t;
        }
        return null;
    },
    getTeamMembers: function(teamId) {
        const teams = JSON.parse(localStorage.getItem('saha_teams') || '{}');
        const team = teams[teamId];
        if (!team) return [];
        return team.members;
    },
    getTeamScore: function(team) {
        // Takım üyelerinin toplam puanı (davet bonusu dahil)
        const localScores = JSON.parse(localStorage.getItem('saha_local_scores') || '[]');
        const hostBonusKey = 'saha_invite_host_bonus';
        const hostBonus = JSON.parse(localStorage.getItem(hostBonusKey) || '{}');
        let total = 0;
        const memberIds = new Set(team.members.map(m => String(m.id)));
        localScores.forEach(s => {
            if (memberIds.has(String(s.user_id))) total += (s.score || 0);
        });
        team.members.forEach(m => {
            const bonus = hostBonus[m.id] || [];
            bonus.forEach(b => { total += (b.points || 0); });
        });
        return total;
    },
    getTeamLeaderboard: function() {
        const teams = JSON.parse(localStorage.getItem('saha_teams') || '{}');
        const list = Object.keys(teams).map(key => {
            const t = teams[key];
            return {
                id: t.id,
                name: t.name,
                ownerName: t.ownerName,
                memberCount: t.members.length,
                totalScore: this.getTeamScore(t),
                members: t.members
            };
        });
        return list.sort((a, b) => b.totalScore - a.totalScore);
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
