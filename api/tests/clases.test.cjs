const test = require('node:test');
const assert = require('node:assert/strict');

test('GET /api/clases devuelve la clase ficticia guardada en MySQL', async () => {
  const respuesta = await fetch('http://127.0.0.1:3000/api/clases', {
    signal: AbortSignal.timeout(5000),
  });

  assert.equal(respuesta.status, 200);
  assert.deepEqual(await respuesta.json(), [{
    id: 1,
    nombre: 'Clase ficticia de integracion',
    aforo: 12,
    plazas_libres: 9,
    horario: 'Lunes 10:00',
  }]);
});
