# 🧪 Guía de Pruebas - Himeneo PWA

## 📋 Prerequisitos

1. ✅ Firebase configurado (Paso 1 completado)
2. ✅ Dependencias instaladas (`npm install`)
3. ✅ Servidor de desarrollo corriendo (`npm run dev`)

---

## 🚀 Paso 1: Crear Usuarios de Prueba

### Opción A: Usar el Script Automático (Recomendado)

Ejecuta el siguiente comando en la terminal:

```bash
npm run create-test-users
```

Este script creará 6 usuarios de prueba en Firebase Authentication y Firestore:

1. **Elena** (elena@test.com) - Mujer, 26 años, interesada en hombres
2. **Carlos** (carlos@test.com) - Hombre, 28 años, interesado en mujeres
3. **Sofía** (sofia@test.com) - Mujer, 24 años, interesada en hombres
4. **Marcos** (marcos@test.com) - Hombre, 29 años, interesado en mujeres
5. **Ana** (ana@test.com) - Mujer, 27 años, interesada en hombres
6. **David** (david@test.com) - Hombre, 25 años, interesado en mujeres

**Contraseña para todos:** `test123456`

### Opción B: Crear Usuarios Manualmente

1. Ve a Firebase Console → Authentication
2. Haz clic en "Agregar usuario"
3. Ingresa email y contraseña
4. Luego ve a Firestore y crea un documento en la colección `users` con el mismo ID del usuario de Authentication
5. Completa los campos según el tipo `User` (ver `src/types/index.ts`)

---

## 🧪 Paso 2: Probar el Flujo Completo

### 2.1 Autenticación

1. Abre la aplicación en `http://localhost:5173`
2. Deberías ver la pantalla de Splash
3. Navega a Login (`/login`)
4. Prueba iniciar sesión con:
   - Email: `elena@test.com`
   - Password: `test123456`
5. ✅ Deberías ser redirigido a `/welcome`

### 2.2 Match Discovery (Descubrir)

1. Navega a `/match-discovery`
2. ✅ Deberías ver tarjetas de usuarios que aún no has visto
3. Prueba hacer swipe o usar los botones:
   - **Like (corazón)**: Dar like a un usuario
   - **Reject (X)**: Rechazar un usuario
4. ✅ Si das like a alguien que también te dio like, deberías ver el modal de match
5. Continúa hasta que no queden más perfiles
6. ✅ Deberías ver el estado vacío con el mensaje "¡Himeneo hizo su magia!"

### 2.3 Crear Matches

Para probar el modal de match:

1. Inicia sesión como **Elena** (`elena@test.com`)
2. Da like a **Carlos** (`carlos@test.com`)
3. Cierra sesión e inicia sesión como **Carlos**
4. Da like a **Elena**
5. ✅ Deberías ver el modal de match aparecer automáticamente
6. Prueba los botones del modal:
   - "Enviar mensaje" → Debería llevarte a Connections
   - "Seguir explorando" → Debería cerrar el modal

### 2.4 Connections (Conexiones)

1. Navega a `/connections`
2. ✅ Deberías ver la lista de tus matches
3. ✅ Cada conexión debería mostrar:
   - Avatar del otro usuario
   - Nombre
   - Último mensaje (si existe)
   - Timestamp
   - Indicador de mensajes no leídos (si aplica)
4. Haz clic en una conexión
5. ✅ Deberías navegar al chat

### 2.5 Chat

1. Desde Connections, haz clic en un match
2. ✅ Deberías ver la pantalla de chat
3. ✅ Deberías ver:
   - Header con avatar y nombre del otro usuario
   - Área de mensajes (vacía si no hay mensajes)
   - Input de mensaje en la parte inferior
4. Escribe un mensaje y presiona Enter o haz clic en enviar
5. ✅ El mensaje debería aparecer inmediatamente
6. Prueba desde otro navegador/ventana incógnito:
   - Inicia sesión como el otro usuario
   - Abre el mismo chat
   - ✅ Deberías ver los mensajes en tiempo real

### 2.6 Catalog (Catálogo)

1. Navega a `/catalog`
2. ✅ Deberías ver todos los usuarios de la boda en un grid de 2 columnas
3. ✅ Cada tarjeta debería mostrar:
   - Imagen del usuario
   - Nombre y edad en la parte inferior
4. Haz clic en una tarjeta
5. ✅ Deberías navegar a los detalles del usuario

### 2.7 User Details (Detalles de Usuario)

1. Desde el catálogo, haz clic en un usuario
2. ✅ Deberías ver:
   - Imagen grande en la parte superior
   - Card blanca con:
     - Nombre y edad
     - Badge de mesa (si existe)
     - Ubicación
     - Descripción (si existe)
     - Botón de Instagram (si existe)
3. Haz clic en el botón de volver
4. ✅ Deberías regresar a la página anterior

---

## 🔍 Verificar Datos en Firebase Console

### Firestore

1. Ve a Firebase Console → Firestore Database
2. Verifica las siguientes colecciones:

#### `users`
- Debería tener 6 documentos (uno por cada usuario de prueba)
- Cada documento debería tener: email, nombre, apellido, edad, genero, interesadoEn, mesa, descripcion, etc.

#### `swipes`
- Se crean cuando haces like o reject
- Campos: fromUserId, toUserId, weddingId, type ('like' o 'reject'), createdAt

#### `matches`
- Se crean automáticamente cuando hay match mutuo
- Campos: user1Id, user2Id, weddingId, user1Liked, user2Liked, isMatched, createdAt

#### `chats`
- Se crean cuando hay un match
- Campos: matchId, participants, lastMessage, lastMessageAt, unreadCount

#### `messages`
- Se crean cuando envías mensajes
- Campos: chatId, senderId, text, createdAt, read

---

## 🐛 Solución de Problemas

### Error: "Usuario no encontrado" en Match Discovery

**Causa:** No hay usuarios en Firestore o el weddingId no coincide.

**Solución:**
1. Verifica que los usuarios tengan el campo `weddingId` correcto
2. Verifica que el `DEFAULT_WEDDING_ID` en `src/config/constants.ts` coincida

### Error: "No se pueden cargar perfiles"

**Causa:** Problemas de permisos en Firestore.

**Solución:**
1. Verifica las reglas de seguridad en Firestore
2. Asegúrate de que estás autenticado

### Los mensajes no aparecen en tiempo real

**Causa:** Problema con la suscripción a Firestore.

**Solución:**
1. Verifica la consola del navegador para errores
2. Asegúrate de que las reglas de Firestore permiten leer mensajes

### El modal de match no aparece

**Causa:** El match no se detectó correctamente.

**Solución:**
1. Verifica en Firestore que existe un documento en `matches`
2. Verifica que `isMatched` es `true`
3. Verifica que ambos usuarios tienen swipes de tipo 'like' entre ellos

---

## ✅ Checklist de Pruebas

- [ ] Puedo iniciar sesión con usuarios de prueba
- [ ] Veo usuarios en Match Discovery
- [ ] Puedo dar like y reject
- [ ] El modal de match aparece cuando hay match mutuo
- [ ] Veo mis matches en Connections
- [ ] Puedo abrir chats desde Connections
- [ ] Puedo enviar mensajes
- [ ] Los mensajes aparecen en tiempo real
- [ ] Veo todos los usuarios en Catalog
- [ ] Puedo ver detalles de usuario
- [ ] La navegación funciona correctamente

---

## 📝 Notas Adicionales

- **Imágenes**: Los usuarios de prueba tienen imágenes de placeholder de `pravatar.cc`. Puedes actualizarlas después.
- **Wedding ID**: Todos los usuarios de prueba usan `default-wedding` como `weddingId`. Puedes cambiarlo según necesites.
- **Datos de prueba**: Los usuarios tienen datos completos (descripción, Instagram, mesa) para probar todas las funcionalidades.

---

## 🎯 Próximos Pasos

Una vez que hayas probado todo:

1. ✅ Personaliza los datos de los usuarios
2. ✅ Agrega imágenes reales
3. ✅ Configura el weddingId correcto
4. ✅ Ajusta las reglas de seguridad según tus necesidades
5. ✅ Prueba en dispositivos móviles (PWA)

¡Disfruta probando Himeneo! 🎉
