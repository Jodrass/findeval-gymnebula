const test = require('node:test');
const assert = require('node:assert/strict');

test('GET /api/salud devuelve 200 y ok: true', async () => {
  const respuesta = await fetch('http://127.0.0.1:3000/api/salud', {
    signal: AbortSignal.timeout(5000),
  });

  assert.equal(respuesta.status, 200);
  const cuerpo = await respuesta.json();
  assert.equal(cuerpo.ok, true);
});
