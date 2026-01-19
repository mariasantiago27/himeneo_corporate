/**
 * Script para actualizar las imágenes de usuarios usando Admin SDK
 * 
 * Ejecutar con: npx tsx scripts/updateImagesAdmin.ts
 * 
 * NOTA: Este script requiere las credenciales de servicio de Firebase
 * Crea un archivo serviceAccount.json en la raíz del proyecto
 */

import * as admin from 'firebase-admin'
import { readFileSync } from 'fs'
import { join } from 'path'

// Intentar cargar las credenciales de servicio
let serviceAccount: any
try {
  const serviceAccountPath = join(process.cwd(), 'serviceAccount.json')
  serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'))
} catch (error) {
  console.error('❌ Error: No se encontró serviceAccount.json')
  console.log('   Para usar este script, necesitas:')
  console.log('   1. Ir a Firebase Console > Project Settings > Service Accounts')
  console.log('   2. Generar nueva clave privada')
  console.log('   3. Guardar el JSON como serviceAccount.json en la raíz del proyecto')
  process.exit(1)
}

// Inicializar Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  })
}

const db = admin.firestore()

// Mapeo de emails a IDs de imágenes atractivas
const imageMap: { [key: string]: number } = {
  'elena@test.com': 47,
  'carlos@test.com': 33,
  'sofia@test.com': 68,
  'marcos@test.com': 12,
  'ana@test.com': 44,
  'david@test.com': 15,
  'laura@test.com': 51,
  'javier@test.com': 20,
  'maria@test.com': 65,
  'alejandro@test.com': 8,
  'carmen@test.com': 38,
  'pablo@test.com': 14,
}

async function updateUserImages() {
  console.log('🚀 Iniciando actualización de imágenes con Admin SDK...\n')

  try {
    const usersRef = db.collection('users')
    const snapshot = await usersRef.get()

    let updated = 0
    let notFound = 0

    for (const userDoc of snapshot.docs) {
      const userData = userDoc.data()
      const email = userData.email

      if (email && imageMap[email]) {
        const imageId = imageMap[email]
        const newImageUrl = `https://i.pravatar.cc/400?img=${imageId}`

        await userDoc.ref.update({
          imageUrl: newImageUrl,
        })

        console.log(`✅ Actualizado: ${userData.nombre} ${userData.apellido || ''} (${email}) - Imagen ID: ${imageId}`)
        updated++
      } else if (email) {
        console.log(`⚠️  No encontrado en mapa: ${userData.nombre} ${userData.apellido || ''} (${email})`)
        notFound++
      }
    }

    console.log(`\n✨ Proceso completado!`)
    console.log(`   Actualizados: ${updated}`)
    console.log(`   No encontrados en mapa: ${notFound}`)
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
