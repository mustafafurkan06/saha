// ============================================================
// AdminAuth — Basit şifre + geçici token tabanlı koruma.
// Gerçek bir kullanıcı sistemi değil; admin paneline tek bir
// paylaşılan şifreyle giriş sağlar.
// ============================================================

const crypto = require('crypto');

// Şifre .env üzerinden ADMIN_PASSWORD ile ayarlanmalı.
// Ayarlanmazsa varsayılan bir şifre kullanılır (GÜVENLİ DEĞİL, mutlaka değiştirin).
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'saha-admin-2026';

// Sunucu hafızasında geçerli token'lar (sunucu yeniden başlarsa temizlenir,
// yani herkes tekrar şifre girmeli — bu normaldir).
const validTokens = new Map(); // token -> expiresAt

const TOKEN_TTL = 12 * 60 * 60 * 1000; // 12 saat

function login(password) {
  if (password !== ADMIN_PASSWORD) {
    return null;
  }
  const token = crypto.randomBytes(24).toString('hex');
  validTokens.set(token, Date.now() + TOKEN_TTL);
  return token;
}

function isValid(token) {
  if (!token) return false;
  const expiresAt = validTokens.get(token);
  if (!expiresAt) return false;
  if (expiresAt < Date.now()) {
    validTokens.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req, res, next) {
  const token = req.headers['x-admin-token'];
  if (!isValid(token)) {
    return res.status(401).json({ error: 'Yetkisiz erişim. Lütfen tekrar giriş yapın.' });
  }
  next();
}

module.exports = { login, isValid, requireAdmin };
