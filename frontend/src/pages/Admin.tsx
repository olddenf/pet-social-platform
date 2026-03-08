import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  PawPrint,
  FileText,
  Gift,
  MessageSquare,
  Settings,
  Search,
  Ban,
  CheckCircle,
  Trash2,
  UserCog,
  Crown
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import { formatDate, formatNumber } from '../lib/utils'

type TabType = 'dashboard' | 'users' | 'pets' | 'posts' | 'comments' | 'gifts'

interface DashboardStats {
  users: { total: number; new_today: number; active: number }
  pets: { total: number; new_today: number }
  posts: { total: number; new_today: number }
  gifts: { total: number; transactions_today: number }
  social: { comments: number; likes: number; follows: number }
}

interface User {
  id: number
  username: string
  email: string
  nickname: string | null
  avatar: string | null
  role: string
  coins: number
  level: number
  is_active: boolean
  created_at: string
  followers_count: number
  following_count: number
}

interface Pet {
  id: number
  name: string
  type: string
  breed: string | null
  owner_id: number
  owner_username: string
  is_public: boolean
  likes_count: number
  created_at: string
}

interface Post {
  id: number
  title: string
  content: string
  author_id: number
  author_username: string
  likes_count: number
  comments_count: number
  created_at: string
}

interface Comment {
  id: number
  content: string
  author_id: number
  author_username: string
  pet_id: number | null
  post_id: number | null
  created_at: string
}

export default function Admin() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [pets, setPets] = useState<Pet[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    // 检查是否是管理员
    if (user?.role !== 'ADMIN') {
      toast.error('您没有管理员权限')
      navigate('/')
      return
    }

    loadDashboardData()
  }, [user, navigate])

  useEffect(() => {
    if (activeTab === 'users') loadUsers()
    if (activeTab === 'pets') loadPets()
    if (activeTab === 'posts') loadPosts()
    if (activeTab === 'comments') loadComments()
  }, [activeTab])

  const loadDashboardData = async () => {
    try {
      const response = await api.get('/admin/dashboard')
      setStats(response.data)
    } catch (error) {
      toast.error('获取仪表盘数据失败')
    } finally {
      setIsLoading(false)
    }
  }

  const loadUsers = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/admin/users', {
        params: { search: searchQuery || undefined }
      })
      setUsers(response.data.items)
    } catch (error) {
      toast.error('获取用户列表失败')
    } finally {
      setIsLoading(false)
    }
  }

  const loadPets = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/admin/pets', {
        params: { search: searchQuery || undefined }
      })
      setPets(response.data.items)
    } catch (error) {
      toast.error('获取宠物列表失败')
    } finally {
      setIsLoading(false)
    }
  }

  const loadPosts = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/admin/posts', {
        params: { search: searchQuery || undefined }
      })
      setPosts(response.data.items)
    } catch (error) {
      toast.error('获取帖子列表失败')
    } finally {
      setIsLoading(false)
    }
  }

  const loadComments = async () => {
    setIsLoading(true)
    try {
      const response = await api.get('/admin/comments')
      setComments(response.data.items)
    } catch (error) {
      toast.error('获取评论列表失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateUserRole = async (userId: number, role: string) => {
    try {
      await api.put(`/admin/users/${userId}/role`, null, {
        params: { role }
      })
      toast.success('用户角色已更新')
      loadUsers()
    } catch (error) {
      toast.error('更新用户角色失败')
    }
  }

  const handleUpdateUserStatus = async (userId: number, isActive: boolean) => {
    try {
      await api.put(`/admin/users/${userId}/status`, null, {
        params: { is_active: isActive }
      })
      toast.success(isActive ? '用户已启用' : '用户已禁用')
      loadUsers()
    } catch (error) {
      toast.error('更新用户状态失败')
    }
  }

  const handleDeletePet = async (petId: number) => {
    if (!confirm('确定要删除这个宠物吗？')) return
    try {
      await api.delete(`/admin/pets/${petId}`)
      toast.success('宠物已删除')
      loadPets()
    } catch (error) {
      toast.error('删除宠物失败')
    }
  }

  const handleDeletePost = async (postId: number) => {
    if (!confirm('确定要删除这个帖子吗？')) return
    try {
      await api.delete(`/admin/posts/${postId}`)
      toast.success('帖子已删除')
      loadPosts()
    } catch (error) {
      toast.error('删除帖子失败')
    }
  }

  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('确定要删除这条评论吗？')) return
    try {
      await api.delete(`/admin/comments/${commentId}`)
      toast.success('评论已删除')
      loadComments()
    } catch (error) {
      toast.error('删除评论失败')
    }
  }

  const tabs = [
    { id: 'dashboard', label: '仪表盘', icon: LayoutDashboard },
    { id: 'users', label: '用户管理', icon: Users },
    { id: 'pets', label: '宠物管理', icon: PawPrint },
    { id: 'posts', label: '帖子管理', icon: FileText },
    { id: 'comments', label: '评论管理', icon: MessageSquare },
    { id: 'gifts', label: '礼物管理', icon: Gift },
    { id: 'ops', label: '运维管理', icon: Server },
  ]

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-red-100 text-red-700'
      case 'MODERATOR':
        return 'bg-purple-100 text-purple-700'
      case 'VIP':
        return 'bg-yellow-100 text-yellow-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return '管理员'
      case 'MODERATOR':
        return '版主'
      case 'VIP':
        return 'VIP'
      default:
        return '普通用户'
    }
  }

  if (isLoading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">管理员控制台</h1>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Crown className="w-4 h-4" />
          <span>管理员: {user?.nickname || user?.username}</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* 侧边栏 */}
        <div className="lg:w-64">
          <div className="card p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* 主内容区 */}
        <div className="flex-1">
          {/* 仪表盘 */}
          {activeTab === 'dashboard' && stats && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">总用户数</p>
                      <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.users.total)}</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <Users className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-sm text-green-600 mt-2">+{stats.users.new_today} 今日新增</p>
                </div>

                <div className="card p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">总宠物数</p>
                      <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.pets.total)}</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-lg">
                      <PawPrint className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                  <p className="text-sm text-green-600 mt-2">+{stats.pets.new_today} 今日新增</p>
                </div>

                <div className="card p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">总帖子数</p>
                      <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.posts.total)}</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-lg">
                      <FileText className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                  <p className="text-sm text-green-600 mt-2">+{stats.posts.new_today} 今日新增</p>
                </div>

                <div className="card p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">礼物交易</p>
                      <p className="text-2xl font-bold text-gray-900">{formatNumber(stats.gifts.transactions_today)}</p>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-lg">
                      <Gift className="w-6 h-6 text-yellow-600" />
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">今日交易数</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">社交统计</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">总评论数</span>
                      <span className="font-semibold">{formatNumber(stats.social.comments)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">总点赞数</span>
                      <span className="font-semibold">{formatNumber(stats.social.likes)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">总关注数</span>
                      <span className="font-semibold">{formatNumber(stats.social.follows)}</span>
                    </div>
                  </div>
                </div>

                <div className="card p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">用户活跃</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">活跃用户</span>
                      <span className="font-semibold">{formatNumber(stats.users.active)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">今日新增</span>
                      <span className="font-semibold text-green-600">+{stats.users.new_today}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">礼物总数</span>
                      <span className="font-semibold">{formatNumber(stats.gifts.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 用户管理 */}
          {activeTab === 'users' && (
            <div className="card">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="搜索用户..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && loadUsers()}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={loadUsers}
                    className="btn-secondary"
                  >
                    搜索
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">用户</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">角色</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">金币</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">等级</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">注册时间</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-3">
                            <img
                              src={user.avatar || '/default-avatar.png'}
                              alt={user.username}
                              className="w-8 h-8 rounded-full"
                            />
                            <div>
                              <p className="font-medium text-gray-900">{user.nickname || user.username}</p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={user.role}
                            onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                            className={`text-xs font-medium px-2 py-1 rounded-full border-0 ${getRoleBadgeColor(user.role)}`}
                          >
                            <option value="USER">普通用户</option>
                            <option value="VIP">VIP</option>
                            <option value="MODERATOR">版主</option>
                            <option value="ADMIN">管理员</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{user.coins}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{user.level}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                            user.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {user.is_active ? '正常' : '禁用'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {formatDate(user.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleUpdateUserStatus(user.id, !user.is_active)}
                            className={`p-1 rounded ${
                              user.is_active ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={user.is_active ? '禁用用户' : '启用用户'}
                          >
                            {user.is_active ? <Ban className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 宠物管理 */}
          {activeTab === 'pets' && (
            <div className="card">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="搜索宠物..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && loadPets()}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={loadPets}
                    className="btn-secondary"
                  >
                    搜索
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">宠物名称</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">类型</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">主人</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">点赞</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">创建时间</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {pets.map((pet) => (
                      <tr key={pet.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-gray-900">{pet.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {pet.type} {pet.breed && `(${pet.breed})`}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{pet.owner_username}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{pet.likes_count}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{formatDate(pet.created_at)}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleDeletePet(pet.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="删除宠物"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 帖子管理 */}
          {activeTab === 'posts' && (
            <div className="card">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="搜索帖子..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && loadPosts()}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={loadPosts}
                    className="btn-secondary"
                  >
                    搜索
                  </button>
                </div>
              </div>

              <div className="divide-y divide-gray-200">
                {posts.map((post) => (
                  <div key={post.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{post.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{post.content}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
                          <span>作者: {post.author_username}</span>
                          <span>点赞: {post.likes_count}</span>
                          <span>评论: {post.comments_count}</span>
                          <span>{formatDate(post.created_at)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded ml-4"
                        title="删除帖子"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 评论管理 */}
          {activeTab === 'comments' && (
            <div className="card">
              <div className="divide-y divide-gray-200">
                {comments.map((comment) => (
                  <div key={comment.id} className="p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-gray-900">{comment.content}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
                          <span>作者: {comment.author_username}</span>
                          {comment.pet_id && <span>宠物ID: {comment.pet_id}</span>}
                          {comment.post_id && <span>帖子ID: {comment.post_id}</span>}
                          <span>{formatDate(comment.created_at)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded ml-4"
                        title="删除评论"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 礼物管理 */}
          {activeTab === 'gifts' && (
            <div className="card p-6">
              <div className="text-center py-12">
                <Gift className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">礼物管理</h3>
                <p className="text-gray-500">礼物管理功能开发中...</p>
                <p className="text-sm text-gray-400 mt-2">您可以通过API直接管理礼物</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
