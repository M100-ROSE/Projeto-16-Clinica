const mongoose = require('mongoose');

const prontuariosSchema = new mongoose.Schema({
  patient: {
    type: String,
    required: [true, 'Paciente é obrigatório'],
    trim: true,
  },
  doctor: {
    type: String,
    required: [true, 'Médico é obrigatório'],
    trim: true,
  },
  diagnosis: {
    type: String,
    required: [true, 'Diagnóstico é obrigatório'],
    trim: true,
  },
  prescription: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  date: {
    type: Date,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Prontuario', prontuariosSchema);
