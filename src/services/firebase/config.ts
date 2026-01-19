import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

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

// Inicializar Firebase
const app = initializeApp(firebaseConfig)

// Exportar servicios
export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
export default app
