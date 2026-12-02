# 🚀 RetoAbierto - Plataforma SaaS Multi-empresa (B2B)

Plataforma transaccional bajo el modelo SaaS (Software as a Service) Multi-empresa diseñada para conectar a empresas que tienen retos reales con estudiantes universitarios que postulan soluciones en equipo.

---

## 🏛️ Arquitectura del Sistema

* **Backend (.NET 8 + PostgreSQL):**
  * **Clean Architecture en 4 capas:** `Domain`, `Application`, `Infrastructure`, `API`.
  * **Vertical Slicing:** Organización por funcionalidades de negocio (*Features*).
  * **Aislamiento Multi-empresa:** **Global Query Filters (`HasQueryFilter`)** y validación de escrituras en Entity Framework Core sobre las 23 tablas del modelo.
  * **Seguridad IAM:** Tokens **JWT** con claims de contexto (`sub`, `name`, `rol`, `empresaId`, `universidadId`, `estudianteId`) y contraseñas hasheadas con **BCrypt**.
  * **Validación Semántica:** Reglas con **FluentValidation** interceptadas por un **Middleware global de excepciones**.
  * **Motor de Matching Explicable:** Algoritmo ponderado $100 \times (0.5H + 0.3D + 0.2E)$.
* **Frontend (React 19 + TypeScript + Vite):**
  * Autenticación JWT, rutas protegidas por rol (`ProtectedRoute`), registro de empresas, administración de plataforma (`Universidades`, `Empresas y Habilidades`), gestión universitaria (`Estudiantes`, `Becas`), perfil/habilidades de estudiante, gestión de empresa/usuarios, retos + matching, equipos, postulaciones y seguimiento completo (`Asignaciones`, `Metas`, `Avances`, `Horas`, `Evaluaciones`).

---

## 📁 Estructura del Repositorio

```plaintext
├── backend/
│   ├── RetoAbierto.sln
│   ├── RetoAbierto.Domain/               # 23 entidades 3FN, enums y contratos base
│   ├── RetoAbierto.Application/          # DTOs, FluentValidation, servicios y matching
│   ├── RetoAbierto.Infrastructure/       # EF Core DbContext, Migraciones, JWT y BCrypt
│   ├── RetoAbierto.IntegrationTests/     # Pruebas de seguridad multiempresa (SQLite)
│   └── RetoAbierto.API/                  # Controladores REST, Middleware y Scalar OpenAPI
├── frontend/                             # SPA React + Vite + Nginx Dockerfile
└── infra/
    ├── docker-compose.yml                # PostgreSQL 16 + API .NET + Frontend Nginx
    └── .env.example
```

---

## 🚀 Puesta en Marcha Completa con Docker

### 1. Configurar variables de entorno
```bash
cd infra
cp .env.example .env
```

### 2. Levantar PostgreSQL, Backend y Frontend
```bash
docker compose up -d --build
```
Al arrancar, la API ejecuta automáticamente las migraciones de EF Core (generando las 23 tablas en `RetoAbiertoDB`) y carga los 5 roles, las 8 habilidades base y el administrador inicial:
* **Correo:** `admin@retoabierto.com`
* **Contraseña:** `AdminReto2026!`

### 3. Accesos
* **Aplicación Web (Frontend):** `http://localhost:3000`
* **Documentación interactiva (Scalar OpenAPI):** `http://localhost:5000/scalar/v1`

---

## 🛠️ Desarrollo Local (sin contenedor para API/Frontend)

### Backend
```bash
cd backend/RetoAbierto.API
cp .env.example .env
dotnet run
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

---

## 🧪 Pruebas y Verificación

```bash
# Pruebas de integración del backend (SQLite en memoria)
dotnet test backend/RetoAbierto.sln

# Build y Lint del frontend
cd frontend
npm run build
npm run lint
```
