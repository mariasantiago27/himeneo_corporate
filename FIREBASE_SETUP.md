# 🔥 Guía de Configuración de Firebase para Himeneo

## Paso 1: Crear Proyecto en Firebase Console

### 1.1 Acceder a Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Inicia sesión con tu cuenta de Google
3. Si no tienes proyectos, verás la pantalla de bienvenida

### 1.2 Crear Nuevo Proyecto

1. Haz clic en **"Agregar proyecto"** o **"Create a project"**
2. **Nombre del proyecto**: Ingresa `himeneo-webapp` (o el nombre que prefieras)
3. Haz clic en **"Continuar"**

### 1.3 Configurar Google Analytics (Opcional pero recomendado)

1. Firebase te preguntará si quieres habilitar Google Analytics
2. **Recomendado**: Activa Google Analytics para tener métricas de uso
3. Selecciona o crea una cuenta de Analytics
4. Haz clic en **"Crear proyecto"**
5. Espera a que Firebase termine de crear el proyecto (30-60 segundos)
6. Haz clic en **"Continuar"**

### 1.4 Obtener las Credenciales del Proyecto

1. En la pantalla principal del proyecto, haz clic en el icono de **⚙️ Configuración** (Settings) junto a "Project Overview"
2. Selecciona **"Configuración del proyecto"** (Project settings)
3. Desplázate hasta la sección **"Tus aplicaciones"** (Your apps)
4. Haz clic en el icono **`</>`** (Web) para agregar una app web

### 1.5 Registrar la App Web

1. **Apodo de la app**: `Himeneo Web App`
2. **Marca la casilla** "También configura Firebase Hosting" (opcional, pero útil)
3. Haz clic en **"Registrar app"**

### 1.6 Copiar la Configuración

Verás un código JavaScript con tu configuración. Se verá así:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "himeneo-webapp.firebaseapp.com",
  projectId: "himeneo-webapp",
  storageBucket: "himeneo-webapp.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
}
```

**⚠️ IMPORTANTE**: Copia estos valores. Los necesitarás en el siguiente paso.

### 1.7 Habilitar Authentication

1. En el menú lateral izquierdo, haz clic en **"Authentication"** (Autenticación)
2. Haz clic en **"Comenzar"** (Get started)
3. Ve a la pestaña **"Sign-in method"** (Métodos de inicio de sesión)
4. Haz clic en **"Correo electrónico/Contraseña"** (Email/Password)
5. **Activa** el primer toggle (Email/Password)
6. Haz clic en **"Guardar"**

### 1.8 Configurar Firestore Database

1. En el menú lateral, haz clic en **"Firestore Database"**
2. Haz clic en **"Crear base de datos"** (Create database)
3. Selecciona **"Comenzar en modo de prueba"** (Start in test mode) para desarrollo
   - ⚠️ **IMPORTANTE**: En producción, necesitarás configurar reglas de seguridad
4. Selecciona una ubicación para tu base de datos (elige la más cercana a tus usuarios)
   - Ejemplo: `europe-west` (Europa) o `us-central` (Estados Unidos)
5. Haz clic en **"Habilitar"**
6. Espera a que se cree la base de datos

### 1.9 Configurar Storage (para imágenes)

1. En el menú lateral, haz clic en **"Storage"** (Almacenamiento)
2. Haz clic en **"Comenzar"** (Get started)
3. Lee y acepta los términos
4. Selecciona **"Comenzar en modo de prueba"** (Start in test mode)
5. Selecciona la misma ubicación que elegiste para Firestore
6. Haz clic en **"Listo"**

### 1.10 Configurar Reglas de Seguridad (IMPORTANTE)

#### Firestore Rules

1. Ve a **Firestore Database** → **Reglas** (Rules)
2. Reemplaza las reglas por estas (ajusta según tus necesidades):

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
      allow create: if request.auth != null && request.auth.uid == resource.data.fromUserId;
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
        request.auth.uid == resource.data.senderId;
    }
  }
}
```

3. Haz clic en **"Publicar"** (Publish)

#### Storage Rules

1. Ve a **Storage** → **Reglas** (Rules)
2. Reemplaza las reglas por estas:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Usuarios pueden subir/leer sus propias imágenes
    match /users/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

3. Haz clic en **"Publicar"**

---

## ✅ Checklist de Configuración

- [done] Proyecto creado en Firebase Console
- [done] App web registrada
- [done] Credenciales copiadas (apiKey, authDomain, etc.)
- [done] Authentication habilitado (Email/Password)
- [done] Firestore Database creado
- [done] Storage configurado
- [done] Reglas de seguridad configuradas

---

## 📝 Próximos Pasos

Una vez completado este paso:

1. Copia las credenciales de Firebase
2. Crea un archivo `.env.local` en la raíz del proyecto con tus credenciales
3. Continúa con el **Paso 2**: Instalar dependencias y configurar el proyecto

---

## 🔒 Seguridad

**⚠️ IMPORTANTE**: 
- Nunca subas el archivo `.env.local` a Git
- Las reglas de seguridad son críticas para proteger los datos
- En producción, revisa y ajusta las reglas según tus necesidades específicas
