/**
 * Script para eliminar un usuario específico de Firebase
 * 
 * Ejecutar con: npx tsx scripts/deleteUser.ts
 */

import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, deleteUser } from 'firebase/auth'
import { getFirestore, collection, getDocs, doc, deleteDoc } from 'firebase/firestore'

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyAWsqi5DocOpqpaNaIvVMburtUmOcz4t8c",
  authDomain: "himeneo-webapp.firebaseapp.com",
  projectId: "himeneo-webapp",
  storageBucket: "himeneo-webapp.firebasestorage.app",
  messagingSenderId: "842196634229",
  appId: "1:842196634229:web:7b241edd6ee15ea6b3063c",
  measurementId: "G-WGPYLXKG09"
}

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const db = getFirestore(app)

async function deleteUserByName(nombre: string) {
  console.log(`🔍 Buscando usuario: ${nombre}...\n`)

  try {
    // Buscar en Firestore
    const usersRef = collection(db, 'users')
    const snapshot = await getDocs(usersRef)

    let found = false

    for (const userDoc of snapshot.docs) {
      const userData = userDoc.data()
      if (userData.nombre === nombre) {
        found = true
        const userId = userDoc.id
        const email = userData.email

        console.log(`✅ Usuario encontrado:`)
        console.log(`   Nombre: ${userData.nombre} ${userData.apellido || ''}`)
        console.log(`   Email: ${email}`)
        console.log(`   ID: ${userId}\n`)

        // Mostrar información para eliminación manual
        console.log(`\n📋 Para eliminar este usuario:`)
        console.log(`   1. Ve a Firebase Console: https://console.firebase.google.com/`)
        console.log(`   2. Selecciona el proyecto: himeneo-webapp`)
        console.log(`   3. Ve a Authentication → Usuarios`)
        console.log(`   4. Busca el email: ${email}`)
        console.log(`   5. Haz clic en los tres puntos y selecciona "Eliminar usuario"`)
        console.log(`   6. Ve a Firestore Database → users`)
        console.log(`   7. Busca el documento con ID: ${userId}`)
        console.log(`   8. Elimina el documento`)
        
        console.log(`\n⚠️  Nota: Las reglas de seguridad no permiten eliminar desde el cliente.`)
        console.log(`   Debes hacerlo manualmente desde Firebase Console.`)
        return
      }
    }

    if (!found) {
      console.log(`❌ No se encontró ningún usuario con el nombre "${nombre}"`)
    }
  } catch (error: any) {
    console.error(`❌ Error:`, error.message)
    throw error
  }
}

// Ejecutar el script
const nombreABuscar = 'Antonia'
deleteUserByName(nombreABuscar)
  .then(() => {
    console.log('\n✅ Script ejecutado correctamente')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Error fatal:', error)
    process.exit(1)
  })
