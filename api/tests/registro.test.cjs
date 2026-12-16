const test = require('node:test');
const assert = require('node:assert/strict');

test('POST /api/registro guarda una cuenta nueva con rol cliente', async () => {
  const config = require('../config.js');
  assert.equal(config.DB.host, 'db-pruebas');
  assert.equal(config.DB.database, 'gymnebula_pruebas');

  const mysql = require('mysql2/promise');
  const email = 'registro@example.invalid';

  const respuesta = await fetch('http://127.0.0.1:3000/api/registro', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      password: 'clave-ficticia-de-registro',
      nombre: 'Cuenta ficticia de registro',
    }),
    signal: AbortSignal.timeout(5000),
  });

  assert.equal(respuesta.status, 201);
  assert.deepEqual(await respuesta.json(), { ok: true });

  const db = await mysql.createConnection({
    ...config.DB,
    connectTimeout: 5000,
  });

  try {
    const [filas] = await db.execute(
      'SELECT role FROM usuarios WHERE email = ?',
      [email]
    );
    assert.deepEqual(filas.map(fila => fila.role), ['cliente']);
  } finally {
    await db.end();
  }
});
