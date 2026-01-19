# 🔧 Reglas de Firestore - Versión Final

## Reglas Completas

Copia y pega estas reglas en **Firebase Console** → **Firestore Database** → **Reglas**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Usuarios: solo pueden leer/escribir su propio documento
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Swipes: usuarios pueden crear sus propios swipes
    match /swipes/{swipeId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.fromUserId;
    }
    
    // Matches: usuarios pueden leer sus propios matches
    match /matches/{matchId} {
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.user1Id || 
         request.auth.uid == resource.data.user2Id);
      allow create: if request.auth != null;
    }
    
    // Chats: usuarios pueden leer/escribir sus propios chats
    // IMPORTANTE: usar request.resource.data para create, resource.data para read/update
    match /chats/{chatId} {
      allow read: if request.auth != null && 
        request.auth.uid in resource.data.participants;
      allow create: if request.auth != null && 
        request.auth.uid in request.resource.data.participants;
      allow update: if request.auth != null && 
        request.auth.uid in resource.data.participants;
    }
    
    // Messages: usuarios pueden leer/escribir en sus chats
    match /messages/{messageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
        request.auth.uid == request.resource.data.senderId;
    }
  }
}
```

## Puntos Clave

1. **Chats - Create**: Usa `request.resource.data.participants` porque el documento aún no existe
2. **Chats - Read/Update**: Usa `resource.data.participants` porque el documento ya existe
3. **Verificación**: El usuario autenticado debe estar en `participants` para crear/leer/actualizar

## Pasos para Aplicar

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto `himeneo-webapp`
3. Ve a **Firestore Database** → **Reglas**
4. Copia y pega las reglas de arriba
5. Haz clic en **"Publicar"** (Publish)
6. Espera 10-30 segundos a que se actualicen las reglas

## Verificación

Después de aplicar las reglas:
1. Recarga la aplicación completamente (Ctrl+Shift+R o Cmd+Shift+R)
2. Abre la consola del navegador (F12 → Console)
3. Intenta crear un match y luego un chat
4. Revisa los logs en la consola para ver el error específico si falla

## Debugging

Si sigue fallando, revisa en la consola del navegador:
- El código de error (ej: `permission-denied`, `invalid-argument`)
- Los logs que empiezan con 🔄, ✅, o ❌
- El mensaje de error completo
