# 🔧 Índices de Firestore Necesarios

## Problema

Cuando usas `where` y `orderBy` juntos en Firestore, necesitas crear un índice compuesto. Si no existe, verás un error como `failed-precondition`.

## Solución Automática

Firebase normalmente te muestra un enlace para crear el índice automáticamente cuando ocurre este error. Si ves un error en la consola con un enlace, haz clic en él para crear el índice.

## Crear Índice Manualmente

Si prefieres crearlo manualmente:

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto `himeneo-webapp`
3. Ve a **Firestore Database** → **Índices**
4. Haz clic en **"Crear índice"** (Create Index)
5. Configura el índice así:
   - **Colección**: `messages`
   - **Campos a indexar**:
     - Campo 1: `chatId` (Ascendente)
     - Campo 2: `createdAt` (Ascendente)
   - **Modo de consulta**: Colección
6. Haz clic en **"Crear"** (Create)
7. Espera a que el índice se cree (puede tardar unos minutos)

## Verificación

Después de crear el índice:
1. Recarga la aplicación
2. Abre el chat con Carlos
3. Los mensajes deberían aparecer correctamente

## Nota

El código ahora tiene un fallback que intenta obtener los mensajes sin `orderBy` si hay un error de índice, y luego los ordena manualmente. Esto debería funcionar mientras se crea el índice.
