const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const express = require('express');
const errorHandler = require('../error-handler.cjs');

test('el manejador devuelve 500 sin detalles internos', async () => {
  const app = express();
  app.get('/', (req, res, next) => {
    next(new Error('Detalle interno ficticio'));
  });
  app.use(errorHandler);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const { port } = server.address();
    const res = await fetch(`http://127.0.0.1:${port}/`, {
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), {
      error: 'Error interno del servidor',
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close(err => err ? reject(err) : resolve());
    });
  }
});
