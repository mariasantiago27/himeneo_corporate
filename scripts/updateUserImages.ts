/**
 * Script para actualizar las imágenes de los usuarios existentes
 * 
 * Ejecutar con: npx tsx scripts/updateUserImages.ts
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

// Mapeo de nombres a IDs de imágenes atractivas
const imageMap: { [key: string]: number } = {
  'Elena': 47,
  'Carlos': 33,
  'Sofía': 68,
  'Sofia': 68,
  'Marcos': 12,
  'Ana': 44,
  'David': 15,
  'Laura': 51,
  'Javier': 20,
  'María': 65,
  'Maria': 65,
  'Alejandro': 8,
  'Carmen': 38,
  'Pablo': 14,
}

async function updateUserImages() {
  console.log('🚀 Iniciando actualización de imágenes de usuarios...\n')

  try {
    // Obtener todos los usuarios
    const usersRef = collection(db, 'users')
    const snapshot = await getDocs(usersRef)

    let updated = 0
    let skipped = 0

    for (const userDoc of snapshot.docs) {
      const userData = userDoc.data()
      const nombre = userData.nombre

      if (nombre && imageMap[nombre]) {
        const imageId = imageMap[nombre]
        const newImageUrl = `https://i.pravatar.cc/400?img=${imageId}`

        // Actualizar solo si la imagen es diferente
        if (userData.imageUrl !== newImageUrl) {
          await updateDoc(doc(db, 'users', userDoc.id), {
            imageUrl: newImageUrl,
          })
          console.log(`✅ Actualizado: ${nombre} ${userData.apellido || ''} - Nueva imagen ID: ${imageId}`)
          updated++
        } else {
          console.log(`⏭️  Saltado: ${nombre} ${userData.apellido || ''} - Ya tiene la imagen correcta`)
          skipped++
        }
      } else {
        console.log(`⚠️  No encontrado en mapa: ${nombre} ${userData.apellido || ''}`)
        skipped++
      }
    }

    console.log(`\n✨ Proceso completado!`)
    console.log(`   Actualizados: ${updated}`)
    console.log(`   Saltados: ${skipped}`)
  } catch (error: any) {
    console.error('❌ Error:', error.message)
    throw error
  }
}

// Ejecutar el script
updateUserImages()
  .then(() => {
    console.log('\n✅ Script ejecutado correctamente')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Error fatal:', error)
    process.exit(1)
  })
