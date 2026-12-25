const mongoose = require('mongoose');

const medicosSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
  },
  crm: {
    type: String,
    required: [true, 'CRM é obrigatório'],
    trim: true,
  },
  specialty: {
    type: String,
    required: [true, 'Especialidade é obrigatório'],
    enum: ["clinica geral","pediatria","cardiologia","ortopedia","dermatologia","ginecologia"],
  },
  phone: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Medico', medicosSchema);
