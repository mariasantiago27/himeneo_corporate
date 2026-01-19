# 🚀 Inicio Rápido - Configuración de Firebase

## 📋 Resumen de Pasos

1. ✅ **Crear proyecto en Firebase Console** (Sigue `FIREBASE_SETUP.md`)
2. ⏳ Instalar dependencias de Firebase
3. ⏳ Configurar archivos de Firebase en el proyecto
4. ⏳ Implementar servicios y lógica

---

## 🎯 Paso 1: Crear Proyecto en Firebase Console

**Sigue la guía completa en:** `FIREBASE_SETUP.md`

### Resumen rápido:

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto llamado `himeneo-webapp`
3. Registra una app web
4. **Copia las credenciales** que aparecen (las necesitarás después)
5. Habilita **Authentication** (Email/Password)
6. Crea **Firestore Database** (modo prueba)
7. Configura **Storage** (modo prueba)
8. Configura las **reglas de seguridad** (ver `FIREBASE_SETUP.md`)

### 📝 Credenciales que necesitarás:

Cuando registres la app web, verás algo como esto:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "himeneo-webapp.firebaseapp.com",
  projectId: "himeneo-webapp",
  storageBucket: "himeneo-webapp.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef..."
}
```

**Guarda estos valores** - los usarás en el siguiente paso.

---

## ✅ Checklist del Paso 1

- [ ] Proyecto creado en Firebase Console
- [ ] App web registrada
- [ ] Credenciales copiadas y guardadas
- [ ] Authentication habilitado (Email/Password)
- [ ] Firestore Database creado
- [ ] Storage configurado
- [ ] Reglas de seguridad configuradas

---

## 🎯 ¿Listo para continuar?

Una vez completado el Paso 1, avísame y continuamos con:
- **Paso 2**: Instalar dependencias (`npm install firebase`)
- **Paso 3**: Configurar los archivos de Firebase en el proyecto
- **Paso 4**: Implementar la lógica de autenticación y datos

---

## 📚 Archivos de Referencia

- `FIREBASE_SETUP.md` - Guía detallada paso a paso
- `ENV_SETUP.md` - Configuración de variables de entorno
- `src/services/firebase/config.template.ts` - Template de configuración
