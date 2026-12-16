#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
contexto=$(mktemp -d)
red="gymnebula-tests-$(date +%Y%m%d-%H%M%S)-$$"
db="${red}-db"
red_creada=0
db_creada=0

limpiar() {
  if [ "$db_creada" -eq 1 ]; then
    sudo docker rm -f -v "$db" >/dev/null || true
  fi
  if [ "$red_creada" -eq 1 ]; then
    sudo docker network rm "$red" >/dev/null || true
  fi
  rm -rf -- "$contexto"
}
trap limpiar EXIT

cp api/Dockerfile api/package.json api/package-lock.json \
   api/server.js api/bearer-token.cjs api/error-handler.cjs "$contexto/"

imagen="gymnebula-api:tests-$(date +%Y%m%d-%H%M%S)-$$"
sudo docker build --pull=false -t "$imagen" "$contexto"

cat > "$contexto/config.prueba.js" <<'CONFIG'
module.exports = {
  PUERTO: 3000,
  JWT_SECRET: 'valor-ficticio-solo-para-pruebas',
  DB: {
    host: 'db-pruebas',
    port: 3306,
    user: 'usuario_prueba',
    password: 'clave_ficticia',
    database: 'gymnebula_pruebas',
  },
};
CONFIG
chmod 644 "$contexto/config.prueba.js"

cat > "$contexto/clases.sql" <<'SQL'
CREATE TABLE clases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  aforo INT NOT NULL,
  plazas_libres INT NOT NULL,
  horario VARCHAR(40) NOT NULL
);
INSERT INTO clases (id, nombre, aforo, plazas_libres, horario)
VALUES (1, 'Clase ficticia de integracion', 12, 9, 'Lunes 10:00');

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(64) NOT NULL,
  nombre VARCHAR(80) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'cliente'
);
INSERT INTO usuarios (id, email, password, nombre)
VALUES (1, 'reserva@example.invalid', 'sin-login-en-esta-prueba', 'Usuario ficticio');

CREATE TABLE reservas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  clase_id INT NOT NULL,
  creada_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
SQL
chmod 644 "$contexto/clases.sql"

sudo docker network create --internal "$red" >/dev/null
red_creada=1

sudo docker run -d --pull=never --name "$db" \
  --network "$red" --network-alias db-pruebas \
  --tmpfs /var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD=root_ficticia \
  -e MYSQL_DATABASE=gymnebula_pruebas \
  -e MYSQL_USER=usuario_prueba \
  -e MYSQL_PASSWORD=clave_ficticia \
  --mount "type=bind,source=$contexto/clases.sql,target=/docker-entrypoint-initdb.d/01-clases.sql,readonly" \
  mysql:8.0 >/dev/null
db_creada=1

echo "Esperando a que MySQL de pruebas cargue la clase ficticia..."
intentos=0
until sudo docker exec -e MYSQL_PWD=clave_ficticia "$db" \
  mysql --protocol=TCP -h 127.0.0.1 -u usuario_prueba \
  --connect-timeout=2 -Nse 'SELECT c.id FROM clases c JOIN usuarios u ON u.id = 1 WHERE c.id = 1' \
  gymnebula_pruebas 2>/dev/null | grep -qx '1'; do
  intentos=$((intentos + 1))
  if [ "$intentos" -ge 60 ]; then
    echo "MySQL de pruebas no quedó listo a tiempo." >&2
    sudo docker logs --tail 30 "$db" >&2
    exit 1
  fi
  sleep 2
done

sudo docker run --rm --pull=never --network "$red" \
  --mount "type=bind,source=$contexto/config.prueba.js,target=/app/config.js,readonly" \
  --mount "type=bind,source=$PWD/api/tests,target=/app/tests,readonly" \
  --entrypoint sh "$imagen" -c '
    set -eu
    node server.js &
    pid=$!
    trap "kill $pid 2>/dev/null || true" EXIT

    intentos=0
    until node -e "fetch(\"http://127.0.0.1:3000/api/salud\", {
      signal: AbortSignal.timeout(1000)
    }).catch(() => process.exit(1))"; do
      intentos=$((intentos + 1))
      if ! kill -0 "$pid" 2>/dev/null || [ "$intentos" -ge 10 ]; then
        echo "La API de prueba no arrancó o no respondió en el puerto 3000." >&2
        exit 1
      fi
      sleep 1
    done

    node --test tests/*.test.cjs
  '
