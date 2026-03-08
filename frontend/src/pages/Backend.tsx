import { useEffect, useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  PawPrint,
  FileText,
  Gift,
  MessageSquare,
  Server,
  LogOut,
  Crown
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import Admin from './Admin'
import Ops from './Ops'

type BackendTab = 'admin' | 'ops'

export default function Backend() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState<BackendTab>('admin')

  useEffect(() => {
    // 检查是否是管理员
    if (!user || (user.role !== 'ADMIN' && user.role !== 'MODERATOR')) {
      toast.error('您没有后台访问权限')
      navigate('/')
      return
    }
  }, [user, navigate])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const tabs = [
    { id: 'admin', label: '管理控制台', icon: LayoutDashboard },
    { id: 'ops', label: '运维控制台', icon: Server },
  ]

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 后台顶部导航 */}
      <header className="sticky top-0 z-50 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <Crown className="w-6 h-6 text-yellow-400" />
              <span className="text-xl font-bold">后台管理系统</span>
            </div>

            {/* 导航 */}
            <nav className="flex items-center space-x-6">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as BackendTab)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-gray-700 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>

            {/* 用户信息 */}
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <span className="text-yellow-400">👑</span>
                <span className="ml-1">{user.nickname || user.username}</span>
                <span className="ml-2 text-xs px-2 py-1 bg-gray-700 rounded-full">
                  {user.role === 'ADMIN' ? '管理员' : user.role === 'MODERATOR' ? '版主' : user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-300 hover:text-white transition-colors"
                title="退出登录"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'admin' && <Admin />}
        {activeTab === 'ops' && <Ops />}
      </main>

      {/* 页脚 */}
      <footer className="bg-gray-900 text-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-gray-400">
            <p>© 2026 萌宠社交平台 - 后台管理系统</p>
            <p className="mt-1">管理员和运维人员专用</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
