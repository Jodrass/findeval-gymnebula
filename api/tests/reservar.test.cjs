const test = require('node:test');
const assert = require('node:assert/strict');

test('POST /api/reservar devuelve 201 y guarda la reserva en MySQL', async () => {
  const config = require('../config.js');
  assert.equal(config.DB.host, 'db-pruebas');
  assert.equal(config.DB.database, 'gymnebula_pruebas');
  assert.equal(
    config.JWT_SECRET === 'valor-ficticio-solo-para-pruebas',
    true,
    'Esta prueba requiere la clave ficticia, no la configuracion real'
  );

  const jwt = require('jsonwebtoken');
  const mysql = require('mysql2/promise');
  const token = jwt.sign(
    { sub: 1, role: 'cliente' },
    config.JWT_SECRET,
    { expiresIn: '1m' }
  );

  const respuesta = await fetch('http://127.0.0.1:3000/api/reservar', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ clase_id: 1 }),
    signal: AbortSignal.timeout(5000),
  });

  assert.equal(respuesta.status, 201);
  const { id } = await respuesta.json();
  assert.ok(Number.isInteger(id) && id > 0, 'Se esperaba un ID de reserva positivo');

  const db = await mysql.createConnection({ ...config.DB, connectTimeout: 5000 });
  try {
    const [filas] = await db.execute(
      'SELECT usuario_id, clase_id FROM reservas WHERE id = ?',
      [id]
    );
    assert.deepEqual(
      filas.map(({ usuario_id, clase_id }) => ({ usuario_id, clase_id })),
      [{ usuario_id: 1, clase_id: 1 }]
    );
  } finally {
    await db.end();
  }
});
