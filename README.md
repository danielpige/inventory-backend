# 🚀 NestJS Inventory App — Infraestructura y Configuración

Este documento describe la configuración completa del proyecto **Inventory App**, construido con **NestJS**, **PostgreSQL**, **Redis**, **Prometheus** y **OpenTelemetry**.  
Incluye información sobre el entorno `.env`, los servicios definidos en Docker y los módulos principales de Nest.

---

## 📦 Tecnologías principales

| Componente        | Descripción                                        |
| ----------------- | -------------------------------------------------- |
| **NestJS**        | Framework backend principal.                       |
| **PostgreSQL**    | Base de datos relacional.                          |
| **Redis**         | Cache y soporte para rate limiting e idempotencia. |
| **OpenTelemetry** | Recolección de trazas distribuidas.                |
| **Prometheus**    | Métricas de rendimiento expuestas desde NestJS.    |
| **Pino Logger**   | Logging estructurado con niveles configurables.    |

---

## ⚙️ Variables de entorno (`.env`)

```env
# --------------------------
# App
# --------------------------
NODE_ENV=development
PORT=3000
LOG_LEVEL=info

# --------------------------
# Database (Postgres)
# --------------------------
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=inventory-app

# ==========================
# LOGGING & SYNC
# ==========================
DB_LOGGING=true
DB_SYNCHRONIZE=true  # ⚠️ Solo en desarrollo

# --------------------------
# Auth / JWT
# --------------------------
JWT_SECRET=super-secret-jwt-key-change-me
JWT_EXPIRATION=1h

# --------------------------
# CORS
# --------------------------
# Lista separada por comas de orígenes permitidos
CORS_ORIGIN=http://localhost:4200,http://localhost:3000

# --------------------------
# Redis (para rate-limit e idempotencia)
# --------------------------
REDIS_URL=redis://default:redispass@redis:6379
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=redispass

# --------------------------
# OpenTelemetry
# --------------------------
OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4318/v1/traces
OTEL_SERVICE_NAME=nestjs-app

# --------------------------
# Prometheus
# --------------------------
PROMETHEUS_METRICS_PATH=/metrics
```

## ⚙️ Comandos (`cmd`)

```cmd
# 1️. Instalar paquetes necesarios
npm install

# 2. Construir los contenedores
docker-compose up --build

# 3. Acceder al backend
http://localhost:3000

# 4. Métricas Prometheus
http://localhost:3000/metrics

# 5. Consola Prometheus
http://localhost:9090

# 6. Iniciar proyecto
npm run start:dev
```
