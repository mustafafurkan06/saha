// ============================================================
// SAHA REST API Uçları
// ============================================================

const express = require('express');
const router = express.Router();

const ApiFootball = require('./api-football');
const FootballData = require('./football-data');
const SquadCache = require('./squad-cache');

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

module.exports = router;
