const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'tryoutella_dev_secret_2027';

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Token autentikasi tidak ditemukan.' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Sesi tidak valid atau sudah berakhir.' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Akses khusus Admin Bu Ella.' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin, JWT_SECRET };
