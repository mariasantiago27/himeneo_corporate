import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { SplashPage } from './pages/SplashPage'
import { LoginPage } from './pages/LoginPage'
import { CreateSolteroPage } from './pages/CreateSolteroPage'
import { WelcomePage } from './pages/WelcomePage'
import { MatchDiscoveryPage } from './pages/MatchDiscoveryPage'
import { CatalogPage } from './pages/CatalogPage'
import { UserDetailsPage } from './pages/UserDetailsPage'
import { ConnectionsPage } from './pages/ConnectionsPage'
import { ChatPage } from './pages/ChatPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-white">
          <Routes>
            <Route path="/" element={<SplashPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/crear-soltero" element={<CreateSolteroPage />} />
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/match-discovery" element={<MatchDiscoveryPage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/user/:id" element={<UserDetailsPage />} />
            <Route path="/connections" element={<ConnectionsPage />} />
            <Route path="/chat/:id" element={<ChatPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
