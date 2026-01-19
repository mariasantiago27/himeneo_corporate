# 🔧 Corrección de Reglas de Firestore para Chats

## Problema

Las reglas actuales para `chats` están usando `resource.data.participants` en la operación `write`, pero cuando se crea un documento nuevo, `resource.data` no existe todavía. Necesitamos usar `request.resource.data` en su lugar para `create`.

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
    // CORRECCIÓN: usar request.resource.data para create, resource.data para update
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

## Cambio Principal

**Antes (incorrecto):**
```javascript
allow write: if request.auth != null && 
  request.auth.uid in resource.data.participants;
```

**Después (correcto):**
```javascript
allow create: if request.auth != null && 
  request.auth.uid in request.resource.data.participants;
allow update: if request.auth != null && 
  request.auth.uid in resource.data.participants;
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
2. Crea un match entre dos usuarios
3. Haz clic en "Enviar mensaje" en el modal de match
4. Debería crear el chat sin errores
