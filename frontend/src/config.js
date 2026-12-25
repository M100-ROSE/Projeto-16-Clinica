const config = {
  "appName": "Clínica Saúde",
  "description": "Gestão de Clínicas Médicas — pacientes, médicos, consultas e prontuários.",
  "tagline": "Gestão clínica",
  "resource": {
    "route": "/pacientes",
    "listPath": "/api/pacientes",
    "label": "Pacientes",
    "subtitle": "Pacientes cadastrados na clínica",
    "fields": [
      {
        "name": "name",
        "label": "Nome completo",
        "required": true
      },
      {
        "name": "cpf",
        "label": "CPF",
        "required": true
      },
      {
        "name": "phone",
        "label": "Telefone"
      },
      {
        "name": "email",
        "label": "E-mail",
        "type": "email"
      },
      {
        "name": "bloodType",
        "label": "Tipo sanguíneo",
        "type": "select",
        "options": [
          "A+",
          "A-",
          "B+",
          "B-",
          "AB+",
          "AB-",
          "O+",
          "O-"
        ]
      },
      {
        "name": "status",
        "label": "Status",
        "type": "select",
        "options": [
          "ativo",
          "inativo"
        ],
        "default": "ativo"
      }
    ],
    "columns": [
      {
        "key": "name",
        "label": "Nome"
      },
      {
        "key": "cpf",
        "label": "CPF"
      },
      {
        "key": "phone",
        "label": "Telefone"
      },
      {
        "key": "bloodType",
        "label": "Sangue"
      },
      {
        "key": "status",
        "label": "Status"
      }
    ]
  },
  "dashboardCards": [
    {
      "label": "Módulos",
      "value": "4",
      "hint": "Pacientes, médicos, consultas, prontuários"
    },
    {
      "label": "API",
      "value": "REST",
      "hint": "JWT + MongoDB"
    }
  ]
};

export default config;
