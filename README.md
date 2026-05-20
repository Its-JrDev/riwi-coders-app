# Coders App

Adaptación del repositorio para que use la versión de `coders_app`.

## Estructura

- `backend/` - servidor Express que expone `/coders` usando datos de `backend/db.json`
- `frontend/` - app Vite con un formulario de login simple

## Cómo ejecutar

1. Instalar dependencias backend:
   ```bash
   cd backend
   npm install
   ```
2. Iniciar backend:
   ```bash
   npm run dev
   ```
3. Instalar dependencias frontend:
   ```bash
   cd ../frontend
   npm install
   ```
4. Iniciar frontend:
   ```bash
   npm run dev
   ```

## Prueba de login

- Endpoint de backend: `http://localhost:3000/coders`
- Los usuarios están definidos en `backend/db.json`
- Inicia sesión con un email y contraseña válidos del archivo JSON.
