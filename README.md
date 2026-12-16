# GymNebula

## Pruebas de la API

Desde la raíz del repositorio, en una máquina con Docker disponible:

```bash
bash scripts/test-api.sh
```

El script construye una imagen de pruebas y usa una instancia temporal de MySQL
con datos ficticios. No utiliza la base de datos de la demo.

Última ejecución local: 8 pruebas aprobadas, 0 fallos.

- Extracción del token Bearer (3 casos): cabecera ausente, esquema incorrecto
  y extracción del token cuando la cabecera usa el esquema Bearer.
- Salud: `GET /api/salud` devuelve HTTP 200 y `ok: true`.
- Clases: `GET /api/clases` devuelve la clase ficticia guardada en MySQL.
- Reservas: `POST /api/reservar` devuelve HTTP 201 y guarda la reserva en MySQL.
- Registro: `POST /api/registro` devuelve HTTP 201 y guarda la cuenta ficticia
  con rol `cliente`. El diff del servidor muestra que el rol ya no se lee
  del cuerpo de la solicitud.
- Manejo de errores: el manejador, probado en una app Express aislada,
  devuelve HTTP 500 con un mensaje genérico, sin mensaje interno ni traza.

La suite no comprueba el acceso administrativo mediante mTLS. El caso del
manejador tampoco verifica que todas las rutas asíncronas le deriven sus errores.
