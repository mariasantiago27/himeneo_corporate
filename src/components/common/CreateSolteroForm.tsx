import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registerUser } from '../../services/firebase/auth'
import { createUser, uploadUserImage } from '../../services/firebase/users'
import { DEFAULT_WEDDING_ID } from '../../config/constants'

export const CreateSolteroForm = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    edad: '',
    genero: '',
    interesadoEn: [] as string[], // Array para permitir múltiples selecciones
    apodo: '',
    mesa: '',
    descripcion: '',
    email: '',
    password: '',
  })
  const [foto, setFoto] = useState<File | null>(null)
  const [fotoPreview, setFotoPreview] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFoto(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setFotoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    
    // Validar que se haya seleccionado al menos una preferencia
    if (formData.interesadoEn.length === 0) {
      setError('Por favor, selecciona al menos una opción en "Busco..."')
      return
    }
    
    // Validar que se haya seleccionado un género
    if (!formData.genero) {
      setError('Por favor, selecciona tu género')
      return
    }
    
    // Validar campos requeridos
    if (!formData.nombre || !formData.apellido || !formData.edad || !formData.email || !formData.password) {
      setError('Por favor, completa todos los campos requeridos')
      return
    }
    
    // Validar que la contraseña tenga al menos 8 caracteres
    if (formData.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres')
      return
    }
    
    setIsSubmitting(true)
    
    try {
      // 1. Crear usuario en Firebase Auth
      console.log('📝 Creando usuario en Firebase Auth...')
      const firebaseUser = await registerUser(formData.email, formData.password)
      console.log('✅ Usuario creado en Auth:', firebaseUser.uid)
      
      // 2. Subir foto si existe
      let imageUrl: string | undefined
      if (foto) {
        console.log('📸 Subiendo foto...')
        imageUrl = await uploadUserImage(firebaseUser.uid, foto)
        console.log('✅ Foto subida:', imageUrl)
      }
      
      // 3. Crear perfil del usuario en Firestore
      console.log('💾 Creando perfil en Firestore...')
      await createUser(firebaseUser.uid, {
        email: formData.email,
        nombre: formData.nombre,
        apellido: formData.apellido,
        edad: parseInt(formData.edad, 10),
        genero: formData.genero as 'hombre' | 'mujer',
        interesadoEn: formData.interesadoEn as ('hombres' | 'mujeres')[],
        apodo: formData.apodo || undefined,
        mesa: formData.mesa || undefined,
        descripcion: formData.descripcion || undefined,
        imageUrl: imageUrl,
        weddingId: DEFAULT_WEDDING_ID,
      })
      console.log('✅ Perfil creado en Firestore')
      
      // 4. Mostrar mensaje de éxito
      setSuccess(true)
      
      // 5. Navegar a la página de login después de 2 segundos
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (err: any) {
      console.error('❌ Error al crear soltero:', err)
      setError(err.message || 'Error al crear el soltero. Por favor, intenta de nuevo.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center px-4 py-4 bg-primary border-b border-primary/80">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 p-2 -ml-2 text-secondary-light hover:text-white transition-colors"
          aria-label="Volver"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <h1 className="text-lg font-bold text-secondary-light flex-1 text-center -ml-8">
          Registrar Soltero
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-6">
        <div className="max-w-md mx-auto px-4 space-y-4 pt-4">
          {/* Foto Upload Section */}
          <div className="space-y-2">
            <div className="relative w-full aspect-square max-w-xs mx-auto">
              {fotoPreview ? (
                <>
                  <img
                    src={fotoPreview}
                    alt="Preview"
                    className="w-full h-full object-cover rounded-2xl border-2 border-secondary-medium/20"
                  />
                  <label className="absolute bottom-3 right-3 bg-primary text-white rounded-full p-2.5 shadow-lg cursor-pointer hover:bg-primary/90 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFotoChange}
                      className="hidden"
                    />
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </label>
                </>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-full border-2 border-dashed border-secondary-medium/40 rounded-2xl bg-white cursor-pointer hover:bg-secondary-light/50 transition-colors">
                  <div className="flex flex-col items-center justify-center">
                    <svg
                      className="w-12 h-12 mb-3 text-primary"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-sm font-semibold text-primary">SUBIR FOTO</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFotoChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            <p className="text-xs text-secondary-medium text-center">
              Añade una foto que capture la esencia de tu invitado
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* DATOS PERSONALES */}
            <div className="bg-white rounded-2xl p-4 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
                <h2 className="text-sm font-bold text-secondary-dark uppercase tracking-wide">
                  Datos Personales
                </h2>
              </div>

              <div>
                <label
                  htmlFor="nombre"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Nombre
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  placeholder="Ej. Juan"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="apellido"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Apellidos
                </label>
                <input
                  type="text"
                  id="apellido"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  placeholder="Ej. Pérez"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="edad"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Edad
                </label>
                <input
                  type="number"
                  id="edad"
                  name="edad"
                  value={formData.edad}
                  onChange={handleChange}
                  min="18"
                  max="100"
                  className="w-full px-4 py-2.5 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  placeholder="28"
                  required
                />
              </div>
            </div>

            {/* MATCHING */}
            <div className="bg-white rounded-2xl p-4 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
                <h2 className="text-sm font-bold text-secondary-dark uppercase tracking-wide">
                  Matching
                </h2>
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary-dark mb-2">
                  Soy...
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, genero: 'hombre' }))}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-colors ${
                      formData.genero === 'hombre'
                        ? 'bg-primary text-white'
                        : 'bg-secondary-light text-secondary-medium border border-secondary-medium/30'
                    }`}
                  >
                    Hombre
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, genero: 'mujer' }))}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-colors ${
                      formData.genero === 'mujer'
                        ? 'bg-primary text-white'
                        : 'bg-secondary-light text-secondary-medium border border-secondary-medium/30'
                    }`}
                  >
                    Mujer
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-secondary-dark mb-2">
                  Busco...
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((prev) => {
                        const current = prev.interesadoEn as string[]
                        const isSelected = current.includes('mujeres')
                        return {
                          ...prev,
                          interesadoEn: isSelected
                            ? current.filter((item) => item !== 'mujeres')
                            : [...current, 'mujeres'],
                        }
                      })
                    }}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-colors ${
                      formData.interesadoEn.includes('mujeres')
                        ? 'bg-primary text-white'
                        : 'bg-secondary-light text-secondary-medium border border-secondary-medium/30'
                    }`}
                  >
                    Mujeres
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((prev) => {
                        const current = prev.interesadoEn as string[]
                        const isSelected = current.includes('hombres')
                        return {
                          ...prev,
                          interesadoEn: isSelected
                            ? current.filter((item) => item !== 'hombres')
                            : [...current, 'hombres'],
                        }
                      })
                    }}
                    className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-colors ${
                      formData.interesadoEn.includes('hombres')
                        ? 'bg-primary text-white'
                        : 'bg-secondary-light text-secondary-medium border border-secondary-medium/30'
                    }`}
                  >
                    Hombres
                  </button>
                </div>
                {formData.interesadoEn.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">
                    Selecciona al menos una opción
                  </p>
                )}
              </div>
            </div>

            {/* CONTEXTO BODA */}
            <div className="bg-white rounded-2xl p-4 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <h2 className="text-sm font-bold text-secondary-dark uppercase tracking-wide">
                  Contexto Boda
                </h2>
              </div>

              <div>
                <label
                  htmlFor="mesa"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Mesa
                </label>
                <input
                  type="text"
                  id="mesa"
                  name="mesa"
                  value={formData.mesa}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  placeholder="Ej. Mesa 12"
                />
              </div>

              <div>
                <label
                  htmlFor="apodo"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Apodo
                </label>
                <input
                  type="text"
                  id="apodo"
                  name="apodo"
                  value={formData.apodo}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  placeholder="Apodo"
                />
              </div>

              <div>
                <label
                  htmlFor="descripcion"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Descripción corta
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                  placeholder="Algo divertido sobre este invitado..."
                />
              </div>
            </div>

            {/* ACCESO HIMENEO */}
            <div className="bg-white rounded-2xl p-4 space-y-4 border-2 border-dashed border-primary/30">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M18 8a6 6 0 01-7.743 5.743L10 14l-4 4-4-4 4-4 .257-.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <h2 className="text-sm font-bold text-secondary-dark uppercase tracking-wide">
                  Acceso Himeneo
                </h2>
              </div>

              <p className="text-xs text-primary/80 leading-relaxed mb-2">
                Este código será su llave para entrar a su perfil el día de la boda. Déjalo
                apuntado junto al QR de la app en su sitio de la mesa, así seguro que no se pierde.
              </p>
              <p className="text-xs text-primary/80 leading-relaxed italic">
                <span className="font-semibold">Tip:</span> puedes usar un correo inventado (tipo
                nombre@gmail.com) y repetir la misma contraseña para todos los perfiles. Recuerda
                que la contraseña debe tener 8 caracteres o más.
              </p>

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  placeholder="email@ejemplo.com"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-secondary-dark mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 pr-12 bg-white border border-secondary-medium/30 rounded-xl text-sm text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    placeholder="••••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-medium hover:text-primary transition-colors"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.29 3.29m13.42 13.42l-3.29-3.29M3 3l13.42 13.42"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Mensaje de error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Mensaje de éxito */}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span className="font-semibold">¡Soltero registrado exitosamente!</span>
              </div>
            )}

            {/* Botón Guardar soltero */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 bg-primary text-white text-sm font-semibold rounded-xl uppercase tracking-wide hover:bg-primary/90 active:bg-primary/95 transition-colors shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Guardando...' : 'Guardar soltero'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
