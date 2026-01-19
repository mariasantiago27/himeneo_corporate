/**
 * Script para actualizar las imágenes de usuarios autenticándose como cada uno
 * 
 * Ejecutar con: npx tsx scripts/updateImagesAsUsers.ts
 */

import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { getFirestore, doc, updateDoc, getDoc } from 'firebase/firestore'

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

// Mapeo específico de emails a IDs de imágenes correctos según género
// Verificado que cada ID corresponde al género correcto
const userImageMap: { email: string; password: string; imageId: number; genero: string }[] = [
  // Mujeres
  { email: 'elena@test.com', password: 'test123456', imageId: 47, genero: 'mujer' },
  { email: 'sofia@test.com', password: 'test123456', imageId: 27, genero: 'mujer' }, // Cambiado de 68 a 27
  { email: 'ana@test.com', password: 'test123456', imageId: 44, genero: 'mujer' },
  { email: 'laura@test.com', password: 'test123456', imageId: 32, genero: 'mujer' }, // Cambiado de 51 a 32
  { email: 'maria@test.com', password: 'test123456', imageId: 36, genero: 'mujer' }, // Cambiado de 65 a 36
  { email: 'carmen@test.com', password: 'test123456', imageId: 38, genero: 'mujer' },
  // Hombres
  { email: 'carlos@test.com', password: 'test123456', imageId: 33, genero: 'hombre' },
  { email: 'marcos@test.com', password: 'test123456', imageId: 12, genero: 'hombre' },
  { email: 'david@test.com', password: 'test123456', imageId: 15, genero: 'hombre' },
  { email: 'javier@test.com', password: 'test123456', imageId: 18, genero: 'hombre' }, // ID correcto para hombre
  { email: 'alejandro@test.com', password: 'test123456', imageId: 8, genero: 'hombre' },
  { email: 'pablo@test.com', password: 'test123456', imageId: 14, genero: 'hombre' },
]

async function updateUserImages() {
  console.log('🚀 Iniciando actualización de imágenes autenticándose como cada usuario...\n')

  let updated = 0
  let failed = 0

  for (const userInfo of userImageMap) {
    try {
      console.log(`📝 Procesando: ${userInfo.email}...`)

      // Autenticarse como el usuario
      const userCredential = await signInWithEmailAndPassword(
        auth,
        userInfo.email,
        userInfo.password
      )
      const userId = userCredential.user.uid

      // Obtener el documento del usuario
      const userRef = doc(db, 'users', userId)
      const userDoc = await getDoc(userRef)

      if (!userDoc.exists()) {
        console.log(`   ⚠️  No se encontró el documento en Firestore`)
        await signOut(auth)
        failed++
        continue
      }

      const userData = userDoc.data()
      const generoEnBD = userData.genero

      // Verificar que el género coincida
      if (generoEnBD !== userInfo.genero) {
        console.log(`   ⚠️  Género en BD (${generoEnBD}) no coincide con el esperado (${userInfo.genero})`)
      }

      // Usar el ID de imagen específico del mapeo
      const imageId = userInfo.imageId

      // Actualizar la imagen
      const newImageUrl = `https://i.pravatar.cc/400?img=${imageId}`
      await updateDoc(userRef, {
        imageUrl: newImageUrl,
      })

      console.log(`   ✅ Actualizado: ${userData.nombre} ${userData.apellido || ''} (${generoEnBD}) - Imagen ID: ${imageId}`)
      updated++

      // Cerrar sesión
      await signOut(auth)

      // Pequeña pausa para evitar rate limiting
      await new Promise(resolve => setTimeout(resolve, 500))
    } catch (error: any) {
      console.error(`   ❌ Error: ${error.message}`)
      failed++
      try {
        await signOut(auth)
      } catch {}
    }
  }

  console.log(`\n✨ Proceso completado!`)
  console.log(`   Actualizados: ${updated}`)
  console.log(`   Fallidos: ${failed}`)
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
