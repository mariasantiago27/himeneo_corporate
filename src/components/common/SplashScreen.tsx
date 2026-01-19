import { useEffect, useState } from 'react'
import { HimeneoLogo } from './HimeneoLogo'

interface SplashScreenProps {
  onComplete?: () => void
  duration?: number
}

export const SplashScreen = ({ onComplete, duration = 2000 }: SplashScreenProps) => {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      if (onComplete) {
        // Pequeño delay para la animación de salida
        setTimeout(onComplete, 300)
      }
    }, duration)

    return () => clearTimeout(timer)
  }, [onComplete, duration])

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-primary transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ height: '100vh', height: '100dvh' }}
    >
      {/* Logo */}
      <HimeneoLogo size="xl" />
    </div>
  )
}
