# -*- coding: utf-8 -*-

f = 'anagram.html'
s = open(f, encoding='utf-8').read()

# 1) Oyun durumu değişkenlerini localStorage'dan yükle
old_state = """  let currentPlayer = null;
  let askedPlayers = [];      // Sorulan oyuncuların id'leri (tekrar önleme)
  let correctCount = 0;
  let wrongCount = 0;
  let points = 0;
  let gameFinished = false;"""

new_state = """  const SCORE_KEY = 'saha_anagram_score';
  let currentPlayer = null;
  let askedPlayers = [];      // Sorulan oyuncuların id'leri (tekrar önleme)
  let correctCount = 0;
  let wrongCount = 0;
  let points = 0;
  let gameFinished = false;

  // ==== Kalıcı skor (localStorage) ====
  function loadScore() {
    try {
      const saved = JSON.parse(localStorage.getItem(SCORE_KEY) || 'null');
      if (saved) {
        correctCount = saved.correct || 0;
        wrongCount = saved.wrong || 0;
        points = saved.points || 0;
      }
    } catch (e) { /* yok say */ }
  }
  function saveScore() {
    try {
      localStorage.setItem(SCORE_KEY, JSON.stringify({
        correct: correctCount,
        wrong: wrongCount,
        points: points
      }));
    } catch (e) { /* yok say */ }
  }"""

assert old_state in s, "state block not found"
s = s.replace(old_state, new_state, 1)

# 2) updateStats içinde saveScore çağır
old_update = """  function updateStats() {
    $('correctCount').textContent = correctCount;
    $('wrongCount').textContent = wrongCount;
    $('remainingCount').textContent = Math.max(0, PLAYER_POOL.length - askedPlayers.length);
    $('pointDisplay').textContent = points;
  }"""
new_update = """  function updateStats() {
    $('correctCount').textContent = correctCount;
    $('wrongCount').textContent = wrongCount;
    $('remainingCount').textContent = Math.max(0, PLAYER_POOL.length - askedPlayers.length);
    $('pointDisplay').textContent = points;
    saveScore();
  }"""
assert old_update in s, "updateStats not found"
s = s.replace(old_update, new_update, 1)

# 3) resetGame içinde localStorage skorunu sıfırla
old_reset = """  function resetGame() {
    currentPlayer = null;
    askedPlayers = [];
    correctCount = 0;
    wrongCount = 0;
    points = 0;
    gameFinished = false;
    updateStats();
    startNewQuestion();
  }"""
new_reset = """  function resetGame() {
    currentPlayer = null;
    askedPlayers = [];
    correctCount = 0;
    wrongCount = 0;
    points = 0;
    gameFinished = false;
    try { localStorage.removeItem(SCORE_KEY); } catch (e) {}
    updateStats();
    startNewQuestion();
  }"""
assert old_reset in s, "resetGame not found"
s = s.replace(old_reset, new_reset, 1)

# 4) BAŞLAT kısmında loadScore çağır (updateStats + startNewQuestion öncesi)
old_start = """  updateStats();
  startNewQuestion();
})();"""
new_start = """  loadScore();
  updateStats();
  startNewQuestion();
})();"""
assert old_start in s, "start block not found"
s = s.replace(old_start, new_start, 1)

open(f, 'w', encoding='utf-8').write(s)
print("anagram.html updated OK")
