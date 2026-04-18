# Dashboard Operacional - Áridos Solís

Sistema web interno para control diario de planta de áridos. Pensado para uso en red local (LAN) en terreno, sin dependencia de internet.

## Módulos incluidos

- **Login por rol** (Administrador / Operaciones / Mantención)
- **Dashboard principal** con KPIs en vivo (m³ vs meta, horas op/det, combustible, cumplimiento)
- **Producción diaria** (turno, jefe, m³, meta, horas, combustible, observaciones)
- **Equipos** (chancador PEX, cono PYB900, harnero, correas, cargadores, excavadoras) con estado rápido
- **Problemas del día** tipo bitácora (hora, área, problema, acción, responsable)
- **Mantenciones** preventivas/correctivas con prioridad y alertas por vencimiento
- **Historial y KPIs** (producción histórica, horas de detención, fallas frecuentes, disponibilidad)
- **Bonus:** alertas de mantención próximas, % uptime mecánico, panel de fallas repetitivas

## Stack

- **Frontend:** React 18 + Vite + TailwindCSS + Recharts
- **Backend:** Node.js + Express
- **DB:** SQLite (better-sqlite3) — archivo único, sin servicios externos

## Requisitos previos (Windows)

- [Node.js 18 o superior](https://nodejs.org/) — instalar la versión LTS
- [Git](https://git-scm.com/download/win) (opcional, solo si clonas de GitHub)

Verifica con:
```
node --version
npm --version
```

## Instalación rápida (Windows)

Opción A — Doble clic al archivo `start.bat`. Ese script instala dependencias, crea la base de datos con datos de ejemplo y levanta backend + frontend.

Opción B — manual desde terminal:

```bash
# 1. Instalar dependencias de backend y frontend
npm run install:all

# 2. Crear base de datos + datos de ejemplo (solo primera vez)
npm run seed

# 3. Levantar en modo desarrollo (backend + frontend juntos)
npm run dev
```

Luego abre:
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api/health

## Acceso en red local (LAN)

El frontend y el backend ya están configurados para escuchar en todas las interfaces (`0.0.0.0`). Desde otro PC de la misma red:

```
http://<IP-DEL-SERVIDOR>:5173
```

Para obtener la IP del servidor en Windows ejecuta `ipconfig` y copia la `IPv4 Address`.

## Usuarios de ejemplo

| Usuario   | Contraseña | Rol            |
|-----------|------------|----------------|
| admin     | admin123   | Administrador  |
| operador  | oper123    | Operaciones    |
| mantencion| mant123    | Mantención     |

## Estructura del proyecto

```
aridos-solis-dashboard/
├── backend/              Node.js + Express + SQLite
│   ├── src/              Código fuente del servidor
│   │   ├── routes/       Endpoints por módulo
│   │   └── middleware/   Autenticación
│   ├── data/             DB SQLite + schema + seed
│   └── package.json
├── frontend/             React + Vite + Tailwind
│   ├── src/
│   │   ├── pages/        Una página por módulo
│   │   └── components/   Componentes reutilizables
│   └── package.json
├── package.json          Scripts raíz (dev, build, seed)
├── start.bat             Inicio rápido para Windows
└── README.md
```

## Comandos útiles

```bash
npm run dev              # Levanta backend + frontend en paralelo
npm run seed             # Reinicializa la DB con datos de ejemplo
npm run build            # Compila el frontend para producción
npm run start            # Corre solo el backend (en producción sirve el build)
```

## Despliegue productivo en planta

1. En el PC que actuará de servidor (Windows o Linux), clonar o copiar este repo.
2. `npm run install:all`
3. `npm run build` (compila el frontend)
4. `npm run start` — el backend queda sirviendo frontend compilado + API en el puerto 4000.
5. Configurar IP fija al PC y compartir `http://<IP>:4000` al resto de la planta.
6. Opcional: instalar [PM2](https://pm2.keymetrics.io/) o crear un servicio de Windows para que arranque solo.

## Sugerencias para escalar

- Autenticación real con JWT + bcrypt (hoy usa sesión simple por rol para rapidez)
- Migrar a PostgreSQL cuando haya >1 planta o se quiera centralizar histórico
- Añadir exportación de reportes a PDF/Excel (módulo producción y KPIs)
- Integración con PLC/SCADA del chancador para leer amperaje automáticamente
- Notificaciones por WhatsApp/Telegram cuando un equipo pase a "Detenido" o una mantención esté vencida
- Backup automático diario de `backend/data/aridos.db` a disco de red o nube

## Licencia

Uso interno de Áridos Solís.
