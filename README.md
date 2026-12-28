# Clínica Saúde — Projeto 16

API REST em **Express** + **MongoDB (Mongoose)** para pacientes, médicos, consultas e prontuários, com autenticação JWT. O frontend React oferece login, dashboard e CRUD de pacientes.

Não há cálculo de encaixe/agenda automática, prescrição eletrônica integrada nem prontuário com anexos nesta versão.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, Express, Helmet, CORS, Mongoose
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js                 # app Express, rotas e conexão MongoDB
  src/
    controllers/
    middleware/auth.js
    models/
    routes/
    utils/
  tests/
    api.test.js             # testes estruturais
    integration.test.js     # testes de integração
frontend/
  src/
    config.js
    pages/
    services/
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/clinica_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name clinica-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`. A rota `/pacientes` lista, cria, edita e remove pacientes usando `/api/pacientes`.

## API

Exceto `/api/health` e `/api/auth/*`, todas as rotas exigem `Authorization: Bearer <token>` e retornam `401` com `{ "error": "..." }` quando o token falta ou é inválido.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password` com ao menos 6 caracteres; `role` opcional: `admin`, `gerente`, `funcionario`, `cliente`). Retorna `201` com token e usuário sem senha. |
| `POST` | `/api/auth/login` | Autentica com `email` e `password`. Retorna `200` com token JWT (validade de 1h) e usuário. |

### Pacientes (`Paciente`)

Campos: `name` e `cpf` obrigatórios; `birthDate`, `phone`, `email`, `bloodType` (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`; padrão `O+`), `status` (`ativo`, `inativo`; padrão `ativo`).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/pacientes` | Lista pacientes; aceita filtros `name`, `cpf`, `phone`, `email`, `status`. |
| `GET` | `/api/pacientes/{id}` | Busca paciente por ID. |
| `POST` | `/api/pacientes` | Cria paciente. |
| `PUT` | `/api/pacientes/{id}` | Atualiza paciente. |
| `DELETE` | `/api/pacientes/{id}` | Remove paciente. |

### Médicos (`Medico`)

Campos: `name`, `crm` e `specialty` obrigatórios; `specialty` aceita `clinica geral`, `pediatria`, `cardiologia`, `ortopedia`, `dermatologia`, `ginecologia`; `phone`, `email`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/medicos` | Lista médicos; aceita filtros `name`, `crm`, `specialty`, `phone`. |
| `GET` | `/api/medicos/{id}` | Busca médico por ID. |
| `POST` | `/api/medicos` | Cria médico. |
| `PUT` | `/api/medicos/{id}` | Atualiza médico. |
| `DELETE` | `/api/medicos/{id}` | Remove médico. |

### Consultas (`Consulta`)

Campos: `patient`, `doctor` e `date` obrigatórios; `time`, `notes`, `status` (`agendada`, `realizada`, `cancelada`; padrão `agendada`). `patient` e `doctor` são texto (não há vínculo por ID com os cadastros).

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/consultas` | Lista consultas; aceita filtros `patient`, `doctor`, `time`, `notes`, `status`. |
| `GET` | `/api/consultas/{id}` | Busca consulta por ID. |
| `POST` | `/api/consultas` | Cria consulta. |
| `PUT` | `/api/consultas/{id}` | Atualiza consulta. |
| `DELETE` | `/api/consultas/{id}` | Remove consulta. |

### Prontuários (`Prontuario`)

Campos: `patient`, `doctor` e `diagnosis` obrigatórios; `prescription`, `notes`, `date`. `patient` e `doctor` são texto.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/prontuarios` | Lista prontuários; aceita filtros `patient`, `doctor`, `diagnosis`, `prescription`. |
| `GET` | `/api/prontuarios/{id}` | Busca prontuário por ID. |
| `POST` | `/api/prontuarios` | Cria prontuário. |
| `PUT` | `/api/prontuarios/{id}` | Atualiza prontuário. |
| `DELETE` | `/api/prontuarios/{id}` | Remove prontuário. |

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam os 18 testes estruturais (modelos, controllers, rotas Express e exportação do servidor).
- Com `MONGO_URI`, executam também os 5 testes de integração contra MongoDB (health/autenticação e CRUD de pacientes, médicos, consultas e prontuários).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/clinica_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/clinica_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- Não há cálculo de encaixe, agenda automática, prontuário com anexos nem integração com sistemas externos.
- `patient` e `doctor` em consultas/prontuários são nomes em texto; excluir um paciente ou médico não atualiza consultas/prontuários.
- O frontend cobre login, dashboard e CRUD de pacientes; médicos, consultas e prontuários são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- O `role` é armazenado no token, mas não há autorização por perfil nas rotas (qualquer usuário autenticado pode gerenciar os cadastros).
- CPF e CRM não são validados além de obrigatoriedade/formato texto e não são únicos.
