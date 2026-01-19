import { useNavigate } from 'react-router-dom'
import { SplashScreen } from '../components/common/SplashScreen'

export const SplashPage = () => {
  const navigate = useNavigate()

  const handleSplashComplete = () => {
    // Después de la splash, redirigir al login
    navigate('/login')
  }

  return <SplashScreen onComplete={handleSplashComplete} />
}
