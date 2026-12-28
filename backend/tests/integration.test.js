const crypto = require('crypto');

jest.setTimeout(20000);

describe('Clínica Saúde - Estrutura do servidor', () => {
  it('deve exportar o app Express e a função de conexão MongoDB', () => {
    const { app, connectDb } = require('../server');
    expect(typeof app).toBe('function');
    expect(typeof connectDb).toBe('function');
  });
});

const describeIntegration = process.env.MONGO_URI ? describe : describe.skip;

describeIntegration('Clínica Saúde - API Express com MongoDB', () => {
  const mongoose = require('mongoose');
  const { app, connectDb } = require('../server');

  let server;
  let baseUrl;
  let token;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      headers,
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : null;
    } catch (error) {
      result = text;
    }
    return { statusCode: response.status, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    await connectDb(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    server = await new Promise((resolve, reject) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
      s.on('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterAll(async () => {
    if (server) await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
  });

  it('responde health, registra/autentica e protege rotas', async () => {
    const health = await request('GET', '/api/health');
    expect(health.statusCode).toBe(200);
    expect(health.result.status).toBe('online');

    const unauthorized = await request('GET', '/api/pacientes', { authToken: null });
    expect(unauthorized.statusCode).toBe(401);
    expect(unauthorized.result.error).toBe('Token não fornecido');

    const missing = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(missing.statusCode).toBe(400);

    const shortPassword = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Curto', email: 'curto@teste.com', password: '123' },
    });
    expect(shortPassword.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Gestor Teste',
        email: 'Gestor@Teste.com',
        password: 'senha123',
        role: 'gerente',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user).toMatchObject({
      name: 'Gestor Teste',
      email: 'gestor@teste.com',
      role: 'gerente',
    });
    expect(registered.result.user.password).toBeUndefined();
    token = registered.result.token;

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'gestor@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const invalidRole = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Usuário Comum',
        email: 'comum@teste.com',
        password: 'senha123',
        role: 'superadmin',
      },
    });
    expect(invalidRole.statusCode).toBe(201);
    expect(invalidRole.result.user.role).toBe('funcionario');

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gestor@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const missingLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'gestor@teste.com' },
    });
    expect(missingLogin.statusCode).toBe(400);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'GESTOR@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();

    const invalidToken = await request('GET', '/api/pacientes', { authToken: 'invalido' });
    expect(invalidToken.statusCode).toBe(401);
  });

  it('executa CRUD de pacientes', async () => {
    const missing = await request('POST', '/api/pacientes', {
      payload: { name: 'Sem CPF' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/pacientes', {
      payload: {
        name: 'Ana Paciente',
        cpf: '123.456.789-00',
        birthDate: '1990-05-10',
        phone: '11999990000',
        email: 'ana@teste.com',
        bloodType: 'A+',
        status: 'ativo',
        campoInexistente: 'ignorado',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.name).toBe('Ana Paciente');
    expect(created.result.bloodType).toBe('A+');
    expect(created.result.campoInexistente).toBeUndefined();
    const patientId = created.result._id;

    const list = await request('GET', '/api/pacientes?status=ativo');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === patientId)).toBe(true);

    const invalidId = await request('GET', '/api/pacientes/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/pacientes/${patientId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.cpf).toBe('123.456.789-00');

    const updated = await request('PUT', `/api/pacientes/${patientId}`, {
      payload: { name: 'Ana Souza', bloodType: 'O-', status: 'inativo' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Ana Souza');
    expect(updated.result.bloodType).toBe('O-');
    expect(updated.result.status).toBe('inativo');

    const invalidBloodType = await request('PUT', `/api/pacientes/${patientId}`, {
      payload: { bloodType: 'C+' },
    });
    expect(invalidBloodType.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/pacientes/${patientId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/pacientes/${patientId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de médicos', async () => {
    const missing = await request('POST', '/api/medicos', {
      payload: { name: 'Sem CRM' },
    });
    expect(missing.statusCode).toBe(400);

    const invalidSpecialty = await request('POST', '/api/medicos', {
      payload: { name: 'Dr. Teste', crm: 'CRM-123', specialty: 'astrologia' },
    });
    expect(invalidSpecialty.statusCode).toBe(400);

    const created = await request('POST', '/api/medicos', {
      payload: {
        name: 'Dra. Carla',
        crm: 'CRM-12345',
        specialty: 'cardiologia',
        phone: '11988887777',
        email: 'carla@teste.com',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.specialty).toBe('cardiologia');
    const doctorId = created.result._id;

    const list = await request('GET', '/api/medicos?specialty=cardiologia');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === doctorId)).toBe(true);

    const invalidId = await request('GET', '/api/medicos/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/medicos/${doctorId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.crm).toBe('CRM-12345');

    const updated = await request('PUT', `/api/medicos/${doctorId}`, {
      payload: { specialty: 'pediatria', phone: '11977776666' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.specialty).toBe('pediatria');
    expect(updated.result.phone).toBe('11977776666');

    const removed = await request('DELETE', `/api/medicos/${doctorId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/medicos/${doctorId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de consultas', async () => {
    const missing = await request('POST', '/api/consultas', {
      payload: { patient: 'Ana', doctor: 'Dra. Carla' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/consultas', {
      payload: {
        patient: 'Ana Paciente',
        doctor: 'Dra. Carla',
        date: '2026-12-30T14:00:00.000Z',
        time: '14:00',
        notes: 'Consulta de rotina',
        status: 'agendada',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.status).toBe('agendada');
    const consultationId = created.result._id;

    const list = await request('GET', '/api/consultas?patient=Ana%20Paciente');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === consultationId)).toBe(true);

    const invalidId = await request('GET', '/api/consultas/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/consultas/${consultationId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.doctor).toBe('Dra. Carla');

    const updated = await request('PUT', `/api/consultas/${consultationId}`, {
      payload: { status: 'realizada', notes: 'Paciente estável' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.status).toBe('realizada');
    expect(updated.result.notes).toBe('Paciente estável');

    const invalidStatus = await request('PUT', `/api/consultas/${consultationId}`, {
      payload: { status: 'remarcada' },
    });
    expect(invalidStatus.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/consultas/${consultationId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/consultas/${consultationId}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de prontuários', async () => {
    const missing = await request('POST', '/api/prontuarios', {
      payload: { patient: 'Ana Paciente', doctor: 'Dra. Carla' },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/prontuarios', {
      payload: {
        patient: 'Ana Paciente',
        doctor: 'Dra. Carla',
        diagnosis: 'Hipertensão leve',
        prescription: 'Losartana 50mg',
        notes: 'Retorno em 30 dias',
        date: '2026-12-30T14:30:00.000Z',
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.diagnosis).toBe('Hipertensão leve');
    const recordId = created.result._id;

    const list = await request('GET', '/api/prontuarios?patient=Ana%20Paciente');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === recordId)).toBe(true);

    const invalidId = await request('GET', '/api/prontuarios/nao-e-id');
    expect(invalidId.statusCode).toBe(400);

    const byId = await request('GET', `/api/prontuarios/${recordId}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.prescription).toBe('Losartana 50mg');

    const updated = await request('PUT', `/api/prontuarios/${recordId}`, {
      payload: { diagnosis: 'Hipertensão controlada', prescription: 'Losartana 25mg' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.diagnosis).toBe('Hipertensão controlada');
    expect(updated.result.prescription).toBe('Losartana 25mg');

    const removed = await request('DELETE', `/api/prontuarios/${recordId}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/prontuarios/${recordId}`);
    expect(notFound.statusCode).toBe(404);
  });
});
