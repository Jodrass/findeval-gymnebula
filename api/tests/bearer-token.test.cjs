const test = require('node:test');
const assert = require('node:assert/strict');
const { extractBearerToken } = require('../bearer-token.cjs');

test('devuelve null si no hay cabecera Authorization', () => {
  assert.equal(extractBearerToken(undefined), null);
});

test('devuelve null si el esquema no es Bearer', () => {
  assert.equal(extractBearerToken('Basic dato-ficticio'), null);
});

test('extrae el token de una cabecera Bearer', () => {
  assert.equal(extractBearerToken('Bearer token-ficticio'), 'token-ficticio');
});
