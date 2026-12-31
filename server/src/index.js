require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initSchema } = require('./db/database');
const authRoutes = require('./routes/auth');
const packageRoutes = require('./routes/packages');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Tryout Bu Ella API (PostgreSQL)' });
});

app.use('/api/auth', authRoutes);
app.use('/api', packageRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
});

initSchema()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Tryout Bu Ella API berjalan di http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Gagal menghubungkan ke PostgreSQL:', err.message);
    process.exit(1);
  });
