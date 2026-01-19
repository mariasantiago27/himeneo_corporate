/**
 * Script para crear usuarios de prueba en Firebase
 * 
 * Ejecutar con: npx tsx scripts/createTestUsers.ts
 * 
 * IMPORTANTE: Asegúrate de tener configurado Firebase correctamente
 * y de tener permisos para crear usuarios en Authentication y Firestore
 */

import { initializeApp } from 'firebase/app'
import { getAuth, createUserWithEmailAndPassword, deleteUser, signInWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, collection, doc, setDoc, updateDoc, getDocs, deleteDoc, Timestamp } from 'firebase/firestore'
import { DEFAULT_WEDDING_ID } from '../src/config/constants'

// Configuración de Firebase (usa las mismas credenciales que config.ts)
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

// Usuarios de prueba
const testUsers = [
  {
    email: 'elena@test.com',
    password: 'test123456',
    nombre: 'Elena',
    apellido: 'Martínez',
    edad: 26,
    genero: 'mujer' as const,
    interesadoEn: ['hombres'] as const,
    mesa: 'Mesa 5',
    descripcion: 'Soy una persona alegre y extrovertida que disfruta de la buena compañía y las conversaciones interesantes. Me encanta viajar, descubrir nuevos lugares y compartir experiencias. En mi tiempo libre disfruto del deporte, especialmente del fútbol y el senderismo. Busco conectar con personas auténticas y disfrutar de momentos especiales durante esta celebración.',
    instagram: '@elena_vlc',
    imageId: 47, // Imagen más atractiva
  },
  {
    email: 'carlos@test.com',
    password: 'test123456',
    nombre: 'Carlos',
    apellido: 'García',
    edad: 28,
    genero: 'hombre' as const,
    interesadoEn: ['mujeres'] as const,
    mesa: 'Mesa 8',
    descripcion: 'Arquitecto con debilidad por el jazz y los negronis bien preparados. Siempre me encontrarás cerca de la mesa de postres o intentando convencer al DJ de poner algo de Bossa Nova. Amante de la buena conversación y los momentos espontáneos.',
    instagram: '@carlos_music',
    imageId: 33,
  },
  {
    email: 'sofia@test.com',
    password: 'test123456',
    nombre: 'Sofía',
    apellido: 'López',
    edad: 24,
    genero: 'mujer' as const,
    interesadoEn: ['hombres'] as const,
    mesa: 'Mesa 12',
    descripcion: 'Modelo y actriz ocasional. Me encanta el arte, la moda y la fotografía. Siempre estoy buscando nuevas experiencias y personas interesantes con las que compartir aventuras. Disfruto de los buenos vinos y las conversaciones profundas.',
    instagram: '@sofia_nature',
    imageId: 68,
  },
  {
    email: 'marcos@test.com',
    password: 'test123456',
    nombre: 'Marcos',
    apellido: 'Ruiz',
    edad: 29,
    genero: 'hombre' as const,
    interesadoEn: ['mujeres'] as const,
    mesa: 'Mesa 3',
    descripcion: 'Fotógrafo profesional y viajero incansable. He recorrido más de 30 países capturando momentos únicos. Me encanta la aventura, el buen vino y las personas con historias que contar. Busco alguien con quien compartir mi próxima escapada.',
    instagram: '@marcos_photo',
    imageId: 12,
  },
  {
    email: 'ana@test.com',
    password: 'test123456',
    nombre: 'Ana',
    apellido: 'Sánchez',
    edad: 27,
    genero: 'mujer' as const,
    interesadoEn: ['hombres'] as const,
    mesa: 'Mesa 10',
    descripcion: 'Diseñadora de moda con pasión por la creatividad y el estilo. Trabajo para una marca internacional y viajo constantemente. Me encanta el arte, la gastronomía y conocer personas de diferentes culturas. Busco conexiones auténticas.',
    instagram: '@ana_design',
    imageId: 44,
  },
  {
    email: 'david@test.com',
    password: 'test123456',
    nombre: 'David',
    apellido: 'Fernández',
    edad: 25,
    genero: 'hombre' as const,
    interesadoEn: ['mujeres'] as const,
    mesa: 'Mesa 7',
    descripcion: 'Médico especializado en cardiología. Cuando no estoy en el hospital, disfruto del gimnasio, la lectura y los conciertos. Me encanta cocinar y probar nuevos restaurantes. Busco alguien con quien compartir mis pasiones.',
    instagram: '@david_books',
    imageId: 15,
  },
  {
    email: 'laura@test.com',
    password: 'test123456',
    nombre: 'Laura',
    apellido: 'Torres',
    edad: 25,
    genero: 'mujer' as const,
    interesadoEn: ['hombres'] as const,
    mesa: 'Mesa 6',
    descripcion: 'Bailarina profesional y coreógrafa. La danza es mi vida, pero también disfruto de la música en vivo, el teatro y el arte contemporáneo. Me encanta conocer personas creativas y con energía positiva. Siempre lista para bailar.',
    instagram: '@laura_dance',
    imageId: 51,
  },
  {
    email: 'javier@test.com',
    password: 'test123456',
    nombre: 'Javier',
    apellido: 'Morales',
    edad: 30,
    genero: 'hombre' as const,
    interesadoEn: ['mujeres'] as const,
    mesa: 'Mesa 4',
    descripcion: 'Empresario y emprendedor. Fundé mi propia startup tecnológica hace 3 años. Me apasiona la innovación, el tenis y los viajes de negocios. Disfruto de la buena comida y el vino. Busco alguien ambiciosa y con quien compartir el éxito.',
    instagram: '@javier_tech',
    imageId: 20,
  },
  {
    email: 'maria@test.com',
    password: 'test123456',
    nombre: 'María',
    apellido: 'Jiménez',
    edad: 23,
    genero: 'mujer' as const,
    interesadoEn: ['hombres'] as const,
    mesa: 'Mesa 9',
    descripcion: 'Estudiante de medicina en mi último año. Me encanta ayudar a los demás y aprender constantemente. En mi tiempo libre disfruto del yoga, la lectura y los paseos por la playa. Busco alguien con quien compartir mis sueños y proyectos.',
    instagram: '@maria_med',
    imageId: 65,
  },
  {
    email: 'alejandro@test.com',
    password: 'test123456',
    nombre: 'Alejandro',
    apellido: 'Vargas',
    edad: 27,
    genero: 'hombre' as const,
    interesadoEn: ['mujeres'] as const,
    mesa: 'Mesa 11',
    descripcion: 'Chef en un restaurante con estrella Michelin. La gastronomía es mi pasión y mi vida. Me encanta experimentar con sabores y crear experiencias culinarias únicas. Busco alguien que aprecie la buena comida y las experiencias gastronómicas.',
    instagram: '@alejandro_chef',
    imageId: 8,
  },
  {
    email: 'carmen@test.com',
    password: 'test123456',
    nombre: 'Carmen',
    apellido: 'Díaz',
    edad: 26,
    genero: 'mujer' as const,
    interesadoEn: ['hombres'] as const,
    mesa: 'Mesa 2',
    descripcion: 'Psicóloga y terapeuta. Me apasiona entender a las personas y ayudarles a crecer. Disfruto del senderismo, la meditación y los libros de desarrollo personal. Busco conexiones profundas y significativas con personas auténticas.',
    instagram: '@carmen_psych',
    imageId: 38,
  },
  {
    email: 'pablo@test.com',
    password: 'test123456',
    nombre: 'Pablo',
    apellido: 'Moreno',
    edad: 31,
    genero: 'hombre' as const,
    interesadoEn: ['mujeres'] as const,
    mesa: 'Mesa 1',
    descripcion: 'Abogado especializado en derecho internacional. He vivido en varios países y hablo 4 idiomas. Me encanta el surf, la lectura y los debates intelectuales. Busco alguien culta, viajada y con quien compartir aventuras alrededor del mundo.',
    instagram: '@pablo_law',
    imageId: 14,
  },
]

async function createTestUsers() {
  console.log('🚀 Iniciando creación/actualización de usuarios de prueba...\n')

  for (const userData of testUsers) {
    try {
      console.log(`📝 Procesando usuario: ${userData.email}...`)

      // Buscar si el usuario ya existe en Firestore
      const usersRef = collection(db, 'users')
      const usersSnapshot = await getDocs(usersRef)
      let existingUserDoc: any = null
      let existingUserId: string | null = null

      for (const userDoc of usersSnapshot.docs) {
        const existingUser = userDoc.data()
        if (existingUser.email === userData.email) {
          existingUserDoc = userDoc
          existingUserId = userDoc.id
          break
        }
      }

      if (existingUserDoc) {
        console.log(`   ⚠️  Usuario ya existe en Firestore`)
        console.log(`   🔄 Eliminando usuario existente para recrearlo con nueva imagen...`)
        
        // Eliminar documento de Firestore
        await deleteDoc(doc(db, 'users', existingUserId!))
        console.log(`   ✅ Documento de Firestore eliminado`)
        
        // Intentar eliminar de Authentication (puede fallar si no tenemos permisos)
        try {
          // Necesitamos autenticarnos como el usuario para eliminarlo
          // Esto solo funcionará si tenemos las credenciales correctas
          const userCred = await signInWithEmailAndPassword(auth, userData.email, userData.password)
          await deleteUser(userCred.user)
          await auth.signOut()
          console.log(`   ✅ Usuario de Authentication eliminado`)
        } catch (authError: any) {
          console.log(`   ⚠️  No se pudo eliminar de Authentication: ${authError.message}`)
          console.log(`   ℹ️  El usuario se recreará con el mismo email`)
        }
      }

      // Crear usuario en Authentication
      let userCredential
      try {
        userCredential = await createUserWithEmailAndPassword(
          auth,
          userData.email,
          userData.password
        )
      } catch (createError: any) {
        if (createError.code === 'auth/email-already-in-use') {
          console.log(`   ⚠️  Email ya en uso en Authentication, usando usuario existente`)
          // Intentar iniciar sesión para obtener el usuario
          const signInCred = await signInWithEmailAndPassword(auth, userData.email, userData.password)
          userCredential = { user: signInCred.user }
          await auth.signOut()
        } else {
          throw createError
        }
      }

      const userId = userCredential.user.uid

      // Crear documento en Firestore
      const userRef = doc(db, 'users', userId)
      await setDoc(userRef, {
        email: userData.email,
        nombre: userData.nombre,
        apellido: userData.apellido,
        edad: userData.edad,
        genero: userData.genero,
        interesadoEn: userData.interesadoEn,
        mesa: userData.mesa,
        descripcion: userData.descripcion,
        instagram: userData.instagram,
        weddingId: DEFAULT_WEDDING_ID,
        createdAt: Timestamp.now(),
        // Imagen de placeholder (usa imageId si está definido, sino aleatorio)
        imageUrl: `https://i.pravatar.cc/400?img=${(userData as any).imageId || Math.floor(Math.random() * 70) + 1}`,
      })

      console.log(`✅ Usuario creado/actualizado: ${userData.nombre} (${userData.email})`)
      console.log(`   ID: ${userId}`)
      console.log(`   Imagen: https://i.pravatar.cc/400?img=${(userData as any).imageId || 'aleatorio'}\n`)
    } catch (error: any) {
      console.error(`❌ Error al procesar usuario ${userData.email}:`, error.message)
      console.log('')
    }
  }

  console.log('✨ Proceso completado!')
  console.log('\n📋 Credenciales de prueba (Password: test123456 para todos):')
  testUsers.forEach((user) => {
    console.log(`   ${user.email} - ${user.nombre} ${user.apellido} (${user.edad} años)`)
  })
}

// Ejecutar el script
createTestUsers()
  .then(() => {
    console.log('\n✅ Script ejecutado correctamente')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Error fatal:', error)
    process.exit(1)
  })
