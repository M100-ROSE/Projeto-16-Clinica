const mongoose = require('mongoose');

const consultasSchema = new mongoose.Schema({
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
  date: {
    type: Date,
    required: [true, 'Data é obrigatório'],
  },
  time: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ["agendada","realizada","cancelada"],
    default: "agendada",
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Consulta', consultasSchema);
