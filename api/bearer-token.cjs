function extractBearerToken(authorization) {
  const header = authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

module.exports = { extractBearerToken };
