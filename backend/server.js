require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const { getJwtSecret } = require('./src/utils/jwtSecret');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'online', service: 'Clínica Saúde', timestamp: new Date().toISOString() });
});
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/pacientes', require('./src/routes/pacientes'));
app.use('/api/medicos', require('./src/routes/medicos'));
app.use('/api/consultas', require('./src/routes/consultas'));
app.use('/api/prontuarios', require('./src/routes/prontuarios'));

app.use((err, req, res, next) => {
  console.error(err.stack);
  if (res.headersSent) return next(err);
  return res.status(500).json({ error: 'Erro interno do servidor' });
});

async function connectDb(uri = process.env.MONGO_URI || 'mongodb://localhost:27017/clinica_db') {
  await mongoose.connect(uri);
  return mongoose.connection;
}

async function start() {
  getJwtSecret();
  await connectDb();
  return app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Falha ao iniciar servidor:', error.message);
    process.exit(1);
  });
}

module.exports = { app, connectDb, start };
