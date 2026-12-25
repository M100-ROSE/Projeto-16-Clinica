const mongoose = require('mongoose');

const pacientesSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
  },
  cpf: {
    type: String,
    required: [true, 'CPF é obrigatório'],
    trim: true,
  },
  birthDate: {
    type: Date,
  },
  phone: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
  },
  bloodType: {
    type: String,
    enum: ["A+","A-","B+","B-","AB+","AB-","O+","O-"],
    default: "O+",
  },
  status: {
    type: String,
    enum: ["ativo","inativo"],
    default: "ativo",
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Paciente', pacientesSchema);
