// ============================================================
// SAHA REST API Uçları
// ============================================================

const express = require('express');
const router = express.Router();

const ApiFootball = require('./api-football');
const FootballData = require('./football-data');
const SquadCache = require('./squad-cache');
const PlayersStore = require('./players-store');
const AdminAuth = require('./admin-auth');

function handleError(res, err) {
  console.error('[API HATA]', err.message);
  const status = err.status === 429 ? 429 : err.status === 403 ? 403 : err.code === 'NO_API_KEY' ? 400 : 500;
  res.status(status).json({ error: err.message });
}

// ---------------- API-Football (RapidAPI) uçları ----------------

router.get('/squad/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const enrich = req.query.enrich === '1';
    const force = req.query.force === '1';
    const data = await ApiFootball.getSquad(teamId, { enrich, force });
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/team/search', async (req, res) => {
  try {
    const name = req.query.name;
    if (!name) return res.status(400).json({ error: 'name parametresi gerekli' });
    const teams = await ApiFootball.searchTeam(name);
    res.json({ teams });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/player/search', async (req, res) => {
  try {
    const name = req.query.name;
    if (!name) return res.status(400).json({ error: 'name parametresi gerekli' });
    const players = await ApiFootball.searchPlayer(name);
    res.json({ players });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Önbellek yönetimi ----------------

router.get('/cache/stats', (req, res) => {
  res.json(SquadCache.stats());
});

router.post('/cache/clear', (req, res) => {
  const removed = SquadCache.clearAll();
  res.json({ removed });
});

router.post('/cache/expired', (req, res) => {
  const removed = SquadCache.clearExpired();
  res.json({ removed });
});

// ---------------- football-data.org (RapidAPI gerektirmez) ----------------

router.get('/fd/teams', async (req, res) => {
  try {
    const teams = await FootballData.listTeams();
    res.json({ teams });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/fd/team/search', async (req, res) => {
  try {
    const name = req.query.name;
    if (!name) return res.status(400).json({ error: 'name parametresi gerekli' });
    const teams = await FootballData.searchTeam(name);
    res.json({ teams });
  } catch (err) {
    handleError(res, err);
  }
});

router.get('/fd/squad/:teamId', async (req, res) => {
  try {
    const { teamId } = req.params;
    const force = req.query.force === '1';
    const data = await FootballData.getSquad(teamId, { force });
    res.json(data);
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Oyuncu veritabanı (sunucuda saklı) ----------------

// Herkese açık: sitenin ve oyunların okuduğu güncel oyuncu listesi
router.get('/players', (req, res) => {
  try {
    res.json({ players: PlayersStore.getAll() });
  } catch (err) {
    handleError(res, err);
  }
});

// ---------------- Admin girişi ----------------

router.post('/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ error: 'Şifre gerekli' });

  const token = AdminAuth.login(password);
  if (!token) return res.status(401).json({ error: 'Şifre yanlış' });

  res.json({ token });
});

router.get('/admin/check', AdminAuth.requireAdmin, (req, res) => {
  res.json({ ok: true });
});

// Korumalı: oyuncu listesini kaydet
router.put('/admin/players', AdminAuth.requireAdmin, (req, res) => {
  try {
    const { players } = req.body || {};
    if (!Array.isArray(players)) {
      return res.status(400).json({ error: 'players alanı bir dizi olmalı' });
    }
    const saved = PlayersStore.saveAll(players);
    res.json({ ok: true, count: saved.length });
  } catch (err) {
    handleError(res, err);
  }
});

// Korumalı: oyuncu listesini orijinal veriye sıfırla
router.post('/admin/players/reset', AdminAuth.requireAdmin, (req, res) => {
  try {
    const restored = PlayersStore.resetToSeed();
    res.json({ ok: true, count: restored.length });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
