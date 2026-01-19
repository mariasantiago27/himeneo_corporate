# Guía de Despliegue en Netlify

Esta guía te ayudará a desplegar la PWA Himeneo en Netlify.

## Archivos Configurados

Se han creado los siguientes archivos para el despliegue:

- `netlify.toml`: Configuración de build y redirecciones
- `public/_redirects`: Redirecciones para SPA (React Router)

## Pasos para Desplegar

### Opción 1: Despliegue desde Git (Recomendado)

1. **Sube tu código a un repositorio Git** (GitHub, GitLab, Bitbucket)

2. **Conecta con Netlify**:
   - Ve a [Netlify](https://www.netlify.com/)
   - Inicia sesión o crea una cuenta
   - Haz clic en "Add new site" → "Import an existing project"
   - Conecta tu repositorio Git

3. **Configuración automática**:
   - Netlify detectará automáticamente el archivo `netlify.toml`
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: 18

4. **Variables de Entorno (si las necesitas)**:
   - Si en el futuro quieres usar variables de entorno para Firebase:
   - Ve a Site settings → Environment variables
   - Agrega las variables con el prefijo `VITE_`:
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_AUTH_DOMAIN`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_STORAGE_BUCKET`
     - `VITE_FIREBASE_MESSAGING_SENDER_ID`
     - `VITE_FIREBASE_APP_ID`

5. **Despliega**:
   - Netlify desplegará automáticamente en cada push a la rama principal
   - O haz clic en "Deploy site" para el primer despliegue

### Opción 2: Despliegue Manual (Drag & Drop)

1. **Build local**:
   ```bash
   npm run build
   ```

2. **Sube la carpeta `dist`**:
   - Ve a [Netlify Drop](https://app.netlify.com/drop)
   - Arrastra y suelta la carpeta `dist` completa

## Configuración de Dominio

1. **Dominio personalizado**:
   - Ve a Site settings → Domain management
   - Agrega tu dominio personalizado
   - Sigue las instrucciones para configurar DNS

2. **HTTPS**:
   - Netlify proporciona HTTPS automáticamente con Let's Encrypt
   - Se activa automáticamente después del despliegue

## Verificación Post-Despliegue

Después del despliegue, verifica:

- ✅ La aplicación carga correctamente
- ✅ El routing funciona (navega a diferentes rutas)
- ✅ Firebase se conecta correctamente
- ✅ La PWA es instalable (verifica en DevTools → Application → Manifest)
- ✅ El service worker está activo

## Notas Importantes

### Iconos PWA

Los iconos PWA deben estar en `public/icons/`:
- `icon-192x192.png`
- `icon-512x512.png`
- `apple-touch-icon.png` (opcional pero recomendado)

Si faltan los iconos, la PWA funcionará pero no se verá bien al instalarse.

### Firebase

La configuración de Firebase está actualmente hardcodeada en `src/services/firebase/config.ts`. Esto funciona para producción, pero si quieres usar diferentes proyectos de Firebase para desarrollo y producción, deberías:

1. Mover la configuración a variables de entorno
2. Configurar las variables en Netlify
3. Actualizar `config.ts` para usar `import.meta.env.VITE_*`

### Redirecciones SPA

El archivo `public/_redirects` asegura que todas las rutas de React Router redirijan a `index.html` con código 200, permitiendo que el routing del lado del cliente funcione correctamente.

## Solución de Problemas

### Build falla
- Verifica que Node.js 18+ esté disponible
- Revisa los logs de build en Netlify
- Asegúrate de que todas las dependencias estén en `package.json`

### Routing no funciona
- Verifica que `public/_redirects` esté presente
- Verifica que `netlify.toml` tenga la configuración de redirects

### Firebase no funciona
- Verifica que las reglas de Firestore permitan acceso desde el dominio de Netlify
- Verifica que Authentication esté habilitado
- Revisa la consola del navegador para errores

### PWA no es instalable
- Verifica que el sitio esté servido por HTTPS
- Verifica que `manifest.json` esté presente y sea válido
- Verifica que el service worker esté registrado (DevTools → Application → Service Workers)
