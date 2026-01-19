# 🔐 Configuración de Variables de Entorno

## Opción 1: Usar archivo .env.local (Recomendado)

1. Crea un archivo `.env.local` en la raíz del proyecto (al mismo nivel que `package.json`)
2. Copia el siguiente contenido y reemplaza con tus credenciales:

```env
VITE_FIREBASE_API_KEY=tu_api_key_aqui
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

3. Luego actualiza `src/services/firebase/config.ts` para usar estas variables:

```typescript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
```

## Opción 2: Configuración directa en config.ts

Si prefieres no usar variables de entorno, puedes editar directamente `src/services/firebase/config.ts` con tus credenciales.

⚠️ **IMPORTANTE**: Nunca subas archivos `.env.local` o `config.ts` con credenciales reales a Git.
