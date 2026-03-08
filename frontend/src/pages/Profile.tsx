import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Settings, Edit3, MapPin, Calendar, Heart, Gift, Users } from 'lucide-react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { formatNumber } from '../lib/utils'
import PetCard from '../components/PetCard'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, updateUser } = useAuthStore()
  const [activeTab, setActiveTab] = useState('pets')
  const [pets, setPets] = useState<any[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    nickname: user?.nickname || '',
    bio: user?.bio || '',
  })

  useEffect(() => {
    fetchPets()
    fetchPosts()
  }, [])

  const fetchPets = async () => {
    try {
      const response = await api.get('/pets/my/pets')
      setPets(response.data)
    } catch (error) {
      console.error('获取宠物失败', error)
    }
  }

  const fetchPosts = async () => {
    try {
      const response = await api.get(`/posts/?user_id=${user?.id}`)
      setPosts(response.data.items)
    } catch (error) {
      console.error('获取动态失败', error)
    }
  }

  const handleUpdateProfile = async () => {
    try {
      const response = await api.put('/users/me', editForm)
      updateUser(response.data)
      setIsEditing(false)
      toast.success('资料更新成功')
    } catch (error) {
      toast.error('更新失败')
    }
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await api.post('/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      updateUser({ avatar: response.data.url })
      toast.success('头像更新成功')
    } catch (error) {
      toast.error('头像上传失败')
    }
  }

  const roleLabels: Record<string, string> = {
    USER: '普通用户',
    VIP: 'VIP用户',
    MODERATOR: '版主',
    ADMIN: '管理员',
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 用户信息卡片 */}
      <div className="card p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* 头像 */}
          <div className="relative">
            <img
              src={user?.avatar || '/default-avatar.png'}
              alt={user?.nickname || user?.username}
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-primary-100"
            />
            <label className="absolute bottom-0 right-0 p-2 bg-primary-500 text-white rounded-full cursor-pointer hover:bg-primary-600 transition-colors">
              <Edit3 className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>

          {/* 信息 */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">
                {user?.nickname || user?.username}
              </h1>
              <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full">
                {roleLabels[user?.role || 'USER']}
              </span>
              <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                Lv.{user?.level}
              </span>
            </div>
            <p className="text-gray-500 mb-1">@{user?.username}</p>
            <p className="text-gray-600 mb-4">{user?.bio || '这个人很懒，还没有写简介'}</p>

            {/* 统计 */}
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{pets.length}</div>
                <div className="text-sm text-gray-500">宠物</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(user?.followers_count || 0)}</div>
                <div className="text-sm text-gray-500">粉丝</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(user?.following_count || 0)}</div>
                <div className="text-sm text-gray-500">关注</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(user?.likes_received || 0)}</div>
                <div className="text-sm text-gray-500">获赞</div>
              </div>
            </div>
          </div>

          {/* 编辑按钮 */}
          <button
            onClick={() => setIsEditing(true)}
            className="btn-outline text-sm"
          >
            <Settings className="w-4 h-4 mr-2" />
            编辑资料
          </button>
        </div>

        {/* 金币和经验 */}
        <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-xl">
            <span className="text-2xl">💰</span>
            <div>
              <div className="text-sm text-gray-600">我的金币</div>
              <div className="text-xl font-bold text-yellow-600">{user?.coins}</div>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-xl">
            <span className="text-2xl">⭐</span>
            <div>
              <div className="text-sm text-gray-600">经验值</div>
              <div className="text-xl font-bold text-blue-600">{user?.exp}</div>
            </div>
          </div>
        </div>
      </div>

      {/* 编辑资料弹窗 */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">编辑资料</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  昵称
                </label>
                <input
                  type="text"
                  value={editForm.nickname}
                  onChange={(e) => setEditForm({ ...editForm, nickname: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  简介
                </label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="input resize-none"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                取消
              </button>
              <button
                onClick={handleUpdateProfile}
                className="btn-primary"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 标签页 */}
      <div className="flex items-center space-x-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { key: 'pets', label: '我的宠物' },
          { key: 'posts', label: '我的动态' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 内容 */}
      {activeTab === 'pets' && (
        <div>
          {pets.length === 0 ? (
            <div className="text-center py-12 card">
              <p className="text-gray-500">还没有添加宠物</p>
              <Link to="/pets/create" className="btn-primary mt-4 inline-flex">
                添加宠物
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {pets.map((pet) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'posts' && (
        <div className="space-y-6">
          {posts.length === 0 ? (
            <div className="text-center py-12 card">
              <p className="text-gray-500">还没有发布动态</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
            ))
          )}
        </div>
      )}
    </div>
  )
}
