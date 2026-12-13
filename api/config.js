// Configuración de la aplicación — GymNebula (API)
const fs = require('fs');

function requerida(n) {
  if (!process.env[n]) throw new Error('Falta la variable de entorno ' + n);
  return process.env[n];
}

module.exports = {
  JWT_SECRET: requerida('JWT_SECRET'),
  DB: {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'gymnebula',
    password: requerida('DB_PASSWORD'),
    database: process.env.DB_NAME || 'gymnebula',
    ssl: process.env.DB_SSL_CA ? {
      ca: fs.readFileSync(process.env.DB_SSL_CA),
      checkServerIdentity: () => undefined
    } : undefined
  },
  PUERTO: Number(process.env.PORT) || 3000
};
