require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/pacientes', require('./src/routes/pacientes'));
app.use('/api/medicos', require('./src/routes/medicos'));
app.use('/api/consultas', require('./src/routes/consultas'));
app.use('/api/prontuarios', require('./src/routes/prontuarios'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'online', service: 'Clínica Saúde', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URI || 'mongodb://localhost:27017/clinica_db')
    .then(() => {
      console.log('Conectado ao MongoDB');
      app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
    })
    .catch((err) => console.error('Erro ao conectar ao MongoDB:', err));
}

module.exports = app;
