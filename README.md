# API REST de videojuegos

Trabajo Práctico Integrador de Node.js, Express y MongoDB. Cada usuario puede registrar su cuenta y administrar su propia colección de videojuegos.

## Requisitos

- Node.js 22.12 o posterior, con npm.
- MongoDB Community Server iniciado. La configuración de ejemplo usa una instancia local en el puerto 27017.

## Instalación y ejecución

Abrí una terminal de PowerShell en la carpeta que contiene `package.json` y ejecutá:

```powershell
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copiá el valor generado en `JWT_SECRET` dentro de `.env`. Si MongoDB está en otro host o puerto, modificá `MONGODB_URI`. El archivo `.env` queda excluido de Git.

| Variable | Uso |
| --- | --- |
| `PORT` | Puerto de la API. El ejemplo usa `3000`. |
| `MONGODB_URI` | Conexión a MongoDB. El ejemplo usa la base `api_videojuegos`. |
| `JWT_SECRET` | Secreto de al menos 32 caracteres para firmar y verificar tokens. |

Con MongoDB iniciado, ejecutá `npm start`. Para reiniciar automáticamente al editar archivos, usá `npm run dev`. La API queda disponible en `http://127.0.0.1:3000/api`.

En Windows, si instalaste MongoDB como servicio, podés revisar su estado desde `services.msc`. Si PowerShell bloquea `npm.ps1`, usá `npm.cmd` en los mismos comandos.

## Endpoints

| Método | Ruta | JWT | Éxito |
| --- | --- | --- | --- |
| GET | `/api/health` | No | `200` Estado HTTP de la API |
| POST | `/api/auth/register` | No | `201` Cuenta creada |
| POST | `/api/auth/login` | No | `200` Token y datos públicos del usuario |
| GET | `/api/games` | Sí | `200` Colección del usuario |
| GET | `/api/games/:id` | Sí | `200` Videojuego |
| POST | `/api/games` | Sí | `201` Videojuego creado |
| PUT | `/api/games/:id` | Sí | `200` Campos editables reemplazados |
| PATCH | `/api/games/:id` | Sí | `200` Campos enviados actualizados |
| DELETE | `/api/games/:id` | Sí | `204` Eliminado |

En las rutas protegidas enviá `Authorization: Bearer <token>`. El JWT usa HS256 y vence en una hora. Las contraseñas se guardan como hashes scrypt con una sal aleatoria.

El registro recibe `name`, `email` y `password`. El login recibe `email` y `password`. La contraseña admite de 8 a 128 caracteres. El correo se normaliza a minúsculas y es único.

Para crear o reemplazar un videojuego, enviá `title`, `genre`, `platform` y `releaseYear`. El año debe ser un entero entre 1950 y 2100. Para `PATCH`, enviá uno o más campos editables. El servidor asigna el propietario a partir del token.

| Error | Caso |
| --- | --- |
| `400` | JSON, campos o ID inválidos. Las validaciones de campos incluyen `details`. |
| `401` | Credenciales incorrectas, token faltante, inválido o vencido. |
| `404` | Ruta inexistente, videojuego inexistente o de otra cuenta. |
| `409` | Correo ya registrado. |
| `413` | Cuerpo de la solicitud demasiado grande. |

## Probar el flujo desde PowerShell

Con `npm start` ejecutándose, abrí otra terminal. Cada ejecución registra una cuenta de prueba con un correo distinto.

```powershell
$api = 'http://127.0.0.1:3000/api'
$json = 'application/json'
Invoke-RestMethod "$api/health"

$email = "jugador-$([guid]::NewGuid().ToString('N'))@example.com"
$credentials = @{ email = $email; password = 'ClaveDePrueba123!' }
$registration = $credentials + @{ name = 'Jugador de prueba' }
Invoke-RestMethod "$api/auth/register" -Method Post -ContentType $json `
  -Body ($registration | ConvertTo-Json)

$login = Invoke-RestMethod "$api/auth/login" -Method Post -ContentType $json `
  -Body ($credentials | ConvertTo-Json)
$headers = @{ Authorization = "Bearer $($login.token)" }

$game = @{ title = 'Hades'; genre = 'Roguelike'; platform = 'PC'; releaseYear = 2020 }
$created = Invoke-RestMethod "$api/games" -Method Post -Headers $headers `
  -ContentType $json -Body ($game | ConvertTo-Json)
$gameUrl = "$api/games/$($created._id)"

Invoke-RestMethod "$api/games" -Headers $headers
Invoke-RestMethod $gameUrl -Headers $headers

$game.platform = 'Nintendo Switch'
Invoke-RestMethod $gameUrl -Method Put -Headers $headers -ContentType $json `
  -Body ($game | ConvertTo-Json)

Invoke-RestMethod $gameUrl -Method Patch -Headers $headers -ContentType $json `
  -Body (@{ platform = 'PC' } | ConvertTo-Json)

(Invoke-WebRequest $gameUrl -Method Delete -Headers $headers).StatusCode
```

El último comando debe mostrar `204`. Si repetís el `GET` individual después del borrado, devuelve `404`. Si consultás `/api/games` sin el encabezado de autorización, devuelve `401`.

## Estructura

| Carpeta | Responsabilidad |
| --- | --- |
| `src/config` | Variables de entorno y conexión a MongoDB. |
| `src/routes` | Definición de rutas HTTP. |
| `src/controllers` | Registro, login y operaciones del catálogo. |
| `src/models` | Esquemas e índices de Mongoose. |
| `src/middleware` | Autenticación, validación y respuestas de error. |
| `src/security` | Hash de contraseñas y firma y verificación de JWT. |
| `src/validation` | Esquemas de entrada para registro, login y videojuegos. |
