import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { 
  Home, 
  Search, 
  Gift, 
  MessageCircle, 
  Bell, 
  User, 
  Menu,
  X,
  LogOut,
  PlusCircle,
  Settings
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { cn } from '../lib/utils'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navigation = [
    { name: '首页', href: '/', icon: Home },
    { name: '探索', href: '/search', icon: Search },
    { name: '礼物商店', href: '/gifts', icon: Gift },
    { name: '消息', href: '/messages', icon: MessageCircle },
    { name: '通知', href: '/notifications', icon: Bell },
    { name: '我的', href: '/profile', icon: User },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">🐾</span>
              <span className="text-xl font-bold text-primary-600">萌宠社交</span>
            </Link>

            {/* 桌面端导航 */}
            <nav className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'flex items-center space-x-1 text-sm font-medium transition-colors',
                    location.pathname === item.href
                      ? 'text-primary-600'
                      : 'text-gray-600 hover:text-primary-600'
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </nav>

            {/* 右侧操作区 */}
            <div className="flex items-center space-x-4">
              {/* 发布按钮 */}
              <Link
                to="/pets/create"
                className="hidden sm:flex items-center space-x-1 btn-primary text-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>发布</span>
              </Link>

              {/* 用户信息 */}
              <div className="hidden md:flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-yellow-500">💰</span>
                  <span className="font-medium">{user?.coins || 0}</span>
                </div>
                {/* 管理员入口 */}
                {user?.role === 'ADMIN' || user?.role === 'MODERATOR' && (
                  <Link
                    to="/backend"
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                    title="后台管理"
                  >
                    <Settings className="w-5 h-5" />
                  </Link>
                )}
                <Link to="/profile" className="flex items-center space-x-2">
                  <img
                    src={user?.avatar || '/default-avatar.png'}
                    alt={user?.nickname || user?.username}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                  title="退出登录"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>

              {/* 移动端菜单按钮 */}
              <button
                className="md:hidden p-2 text-gray-600"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 移动端菜单 */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-4 py-3 space-y-3">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={cn(
                    'flex items-center space-x-3 px-3 py-2 rounded-lg text-base font-medium',
                    location.pathname === item.href
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              ))}
              <Link
                to="/pets/create"
                className="flex items-center space-x-3 px-3 py-2 rounded-lg text-base font-medium text-primary-600 bg-primary-50"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <PlusCircle className="w-5 h-5" />
                <span>发布宠物</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex w-full items-center space-x-3 px-3 py-2 rounded-lg text-base font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="w-5 h-5" />
                <span>退出登录</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  )
}
