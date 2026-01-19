# 🔧 Corrección de Reglas de Firestore

## Problema

Las reglas actuales para `swipes` están usando `resource.data.fromUserId` en la operación `create`, pero cuando se crea un documento nuevo, `resource.data` no existe todavía. Necesitamos usar `request.resource.data` en su lugar.

## Reglas Corregidas

Ve a **Firebase Console** → **Firestore Database** → **Reglas** y reemplaza las reglas por estas:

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
    // CORRECCIÓN: usar request.resource.data en lugar de resource.data para create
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
    
    // Chats: usuarios pueden leer sus propios chats
    match /chats/{chatId} {
      allow read: if request.auth != null && 
        request.auth.uid in resource.data.participants;
      allow write: if request.auth != null && 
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

## Cambio Principal

**Antes (incorrecto):**
```javascript
allow create: if request.auth != null && request.auth.uid == resource.data.fromUserId;
```

**Después (correcto):**
```javascript
allow create: if request.auth != null && request.auth.uid == request.resource.data.fromUserId;
```

## Pasos para Aplicar

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto `himeneo-webapp`
3. Ve a **Firestore Database** → **Reglas**
4. Copia y pega las reglas corregidas de arriba
5. Haz clic en **"Publicar"** (Publish)
6. Espera unos segundos a que se actualicen las reglas

## Verificación

Después de aplicar las reglas:
1. Recarga la aplicación
2. Intenta dar like a un usuario
3. Debería funcionar sin errores
