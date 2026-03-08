import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import PetDetail from './pages/PetDetail'
import PetCreate from './pages/PetCreate'
import Profile from './pages/Profile'
import UserProfile from './pages/UserProfile'
import GiftShop from './pages/GiftShop'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import Search from './pages/Search'
import Backend from './pages/Backend'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/pets/:id" element={<PetDetail />} />
                  <Route path="/pets/create" element={<PetCreate />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/users/:id" element={<UserProfile />} />
                  <Route path="/gifts" element={<GiftShop />} />
                  <Route path="/messages" element={<Messages />} />
                  <Route path="/messages/:userId" element={<Messages />} />
                  <Route path="/notifications" element={<Notifications />} />
                  <Route path="/search" element={<Search />} />
                </Routes>
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/backend/*"
          element={
            <PrivateRoute>
              <Backend />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
