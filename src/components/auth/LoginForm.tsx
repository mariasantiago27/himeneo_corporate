import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Nombre de los novios - personalizar aquí
const COUPLE_NAMES = 'María & Juan'

export const LoginForm = () => {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await login(email, password)
      navigate('/welcome')
    } catch (err: any) {
      console.error('Error en login:', err)
      setError(err.message || 'Error al iniciar sesión. Verifica tus credenciales.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-3 min-h-0">
        <div className="w-full max-w-sm space-y-3">
          {/* Logo granate (solo para login) */}
          <div className="flex justify-center -mb-1">
            <img
              src="/logo-granate.png"
              alt="Himeneo"
              className="h-28 w-auto object-contain max-w-[80vw]"
              onError={(e) => {
                console.error('Error loading logo:', e)
                const target = e.target as HTMLImageElement
                target.style.display = 'none'
              }}
            />
          </div>

          {/* Subtítulo - Nombres de los novios */}
          <p className="text-center text-secondary-dark text-sm sm:text-base font-bold mb-4 sm:mb-5">
            {COUPLE_NAMES}
          </p>

          {/* Imagen de los novios */}
          <div className="w-full mb-4 flex justify-center">
            <div className="w-full max-w-xs h-36 rounded-2xl overflow-hidden shadow-md bg-gray-100">
              <img
                src="/couple-photo.png"
                alt={`${COUPLE_NAMES}`}
                className="w-full h-full object-cover"
                style={{ objectPosition: 'center 30%' }}
                loading="eager"
                onLoad={() => {
                  console.log('✅ Imagen de los novios cargada correctamente')
                }}
                onError={(e) => {
                  console.error('❌ Error al cargar imagen de los novios:', e)
                  // Fallback si la imagen no existe
                  const target = e.target as HTMLImageElement
                  const parent = target.parentElement
                  if (parent) {
                    parent.className = 'w-full max-w-xs h-32 sm:h-40 bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20 rounded-2xl flex items-center justify-center overflow-hidden'
                    parent.innerHTML = `
                      <svg viewBox="0 0 200 120" class="w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="50" cy="40" r="8" fill="#c18c86" opacity="0.4" />
                        <circle cx="150" cy="50" r="6" fill="#977f75" opacity="0.3" />
                        <circle cx="100" cy="70" r="7" fill="#c18c86" opacity="0.35" />
                        <path d="M 40 60 Q 35 50 40 45 Q 45 50 40 60" fill="#977f75" opacity="0.2" />
                        <path d="M 160 70 Q 165 60 160 55 Q 155 60 160 70" fill="#977f75" opacity="0.2" />
                      </svg>
                    `
                  }
                }}
              />
            </div>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Campo Correo Electrónico */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-secondary-dark mb-2 uppercase tracking-wide"
              >
                Correo Electrónico
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nombre@ejemplo.com"
                className="w-full px-4 py-2.5 sm:py-3 bg-white border border-secondary-medium/30 rounded-xl text-sm sm:text-base text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                required
              />
            </div>

            {/* Campo Contraseña */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-secondary-dark mb-2 uppercase tracking-wide"
              >
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="********"
                  className="w-full px-4 py-2.5 sm:py-3 pr-12 bg-white border border-secondary-medium/30 rounded-xl text-sm sm:text-base text-secondary-dark placeholder-secondary-medium/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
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

            {/* Mensaje de error */}
            {error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                {error}
              </div>
            )}

            {/* Botón EMPIEZA LA MAGIA */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary text-white text-base font-semibold rounded-xl uppercase tracking-wide hover:bg-primary/90 active:bg-primary/95 transition-colors shadow-lg shadow-primary/20 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Iniciando sesión...' : 'Empieza la magia'}
            </button>
          </form>

          {/* Texto decorativo inferior */}
          <div className="text-center text-secondary-dark text-xs font-light mt-3 mb-2 space-y-1">
            <p className="font-bold">¿Sois los novios?</p>
            <button
              type="button"
              onClick={() => navigate('/crear-soltero')}
              className="underline underline-offset-2 cursor-pointer hover:text-primary transition-colors"
              style={{ textDecorationThickness: '0.5px' }}
            >
              Cread los perfiles de vuestros solteros
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
