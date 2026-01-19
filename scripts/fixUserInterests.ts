/**
 * Script para actualizar usuarios existentes y convertir interesadoEn de string a array
 * 
 * Ejecutar con: npx tsx scripts/fixUserInterests.ts
 */

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, getDocs, doc, updateDoc } from 'firebase/firestore'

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
const db = getFirestore(app)

async function fixUserInterests() {
  console.log('🔧 Iniciando corrección de usuarios...\n')

  try {
    // Obtener todos los usuarios
    const usersSnapshot = await getDocs(collection(db, 'users'))
    
    console.log(`📊 Total de usuarios encontrados: ${usersSnapshot.size}\n`)

    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data()
      const userId = userDoc.id
      
      // Verificar si interesadoEn es string y necesita conversión
      if (typeof userData.interesadoEn === 'string') {
        console.log(`🔄 Actualizando usuario: ${userData.nombre} (${userId})`)
        console.log(`   Antes: interesadoEn = "${userData.interesadoEn}" (string)`)
        
        // Convertir a array
        await updateDoc(doc(db, 'users', userId), {
          interesadoEn: [userData.interesadoEn]
        })
        
        console.log(`   Después: interesadoEn = [${userData.interesadoEn}] (array)`)
        console.log('')
      } else if (Array.isArray(userData.interesadoEn)) {
        console.log(`✅ Usuario ${userData.nombre} ya tiene interesadoEn como array:`, userData.interesadoEn)
      } else {
        console.log(`⚠️  Usuario ${userData.nombre} tiene formato inesperado:`, typeof userData.interesadoEn)
      }
    }

    console.log('✨ Proceso completado!')
  } catch (error) {
    console.error('❌ Error:', error)
  }
}

fixUserInterests()
  .then(() => {
    console.log('\n✅ Script ejecutado correctamente')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Error fatal:', error)
    process.exit(1)
  })
