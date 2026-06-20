require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const morgan      = require('morgan');
const chatRoute   = require('./routes/chat');
const extractRoute = require('./routes/extract');

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000' }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.use('/api', chatRoute);
app.use('/api', extractRoute);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: { message: err.message || 'Internal server error' } });
});

app.listen(PORT, () => console.log(`SOP Assistant API listening on http://localhost:${PORT}`));