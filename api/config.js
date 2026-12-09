// Configuración de la aplicación — GymNebula (API)
module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'gyb-2026-jwt-secret-951',
  DB: {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'gymnebula',
    password: process.env.DB_PASSWORD || 'GymNeb2026!',
    database: process.env.DB_NAME || 'gymnebula'
  },
  PUERTO: Number(process.env.PORT) || 3000
};
