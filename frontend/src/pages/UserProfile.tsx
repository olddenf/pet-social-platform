import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ChevronLeft, UserPlus, UserCheck, MapPin, Calendar, Heart, Gift } from 'lucide-react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { formatNumber } from '../lib/utils'
import PetCard from '../components/PetCard'
import PostCard from '../components/PostCard'
import toast from 'react-hot-toast'

export default function UserProfile() {
  const { id } = useParams<{ id: string }>()
  const { user: currentUser } = useAuthStore()
  const [user, setUser] = useState<any>(null)
  const [pets, setPets] = useState<any[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('pets')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchUserData()
  }, [id])

  const fetchUserData = async () => {
    setIsLoading(true)
    try {
      const [userRes, petsRes, postsRes] = await Promise.all([
        api.get(`/users/${id}`),
        api.get(`/pets/?owner_id=${id}`),
        api.get(`/posts/?user_id=${id}`),
      ])
      setUser(userRes.data)
      setPets(petsRes.data.items)
      setPosts(postsRes.data.items)
    } catch (error) {
      toast.error('获取用户信息失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFollow = async () => {
    try {
      await api.post(`/social/follow/${id}`)
      setUser({ ...user, is_following: !user.is_following })
      toast.success(user.is_following ? '已取消关注' : '关注成功')
    } catch (error) {
      toast.error('操作失败')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">用户不存在</p>
      </div>
    )
  }

  const isMe = currentUser?.id === user.id

  return (
    <div className="max-w-4xl mx-auto">
      {/* 返回按钮 */}
      <Link
        to="/"
        className="inline-flex items-center text-gray-600 hover:text-primary-600 mb-6"
      >
        <ChevronLeft className="w-5 h-5 mr-1" />
        返回首页
      </Link>

      {/* 用户信息卡片 */}
      <div className="card p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* 头像 */}
          <img
            src={user.avatar || '/default-avatar.png'}
            alt={user.nickname || user.username}
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-primary-100"
          />

          {/* 信息 */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">
                {user.nickname || user.username}
              </h1>
              <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                Lv.{user.level}
              </span>
            </div>
            <p className="text-gray-500 mb-1">@{user.username}</p>
            <p className="text-gray-600 mb-4">{user.bio || '这个人很懒，还没有写简介'}</p>

            {/* 统计 */}
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{pets.length}</div>
                <div className="text-sm text-gray-500">宠物</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(user.followers_count)}</div>
                <div className="text-sm text-gray-500">粉丝</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(user.following_count)}</div>
                <div className="text-sm text-gray-500">关注</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(user.likes_received)}</div>
                <div className="text-sm text-gray-500">获赞</div>
              </div>
            </div>
          </div>

          {/* 关注按钮 */}
          {!isMe && (
            <button
              onClick={handleFollow}
              className={`btn text-sm ${
                user.is_following
                  ? 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  : 'btn-primary'
              }`}
            >
              {user.is_following ? (
                <>
                  <UserCheck className="w-4 h-4 mr-2" />
                  已关注
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 mr-2" />
                  关注
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 标签页 */}
      <div className="flex items-center space-x-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { key: 'pets', label: 'TA的宠物' },
          { key: 'posts', label: 'TA的动态' },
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
              <p className="text-gray-500">该用户还没有添加宠物</p>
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
              <p className="text-gray-500">该用户还没有发布动态</p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={fetchUserData} />
            ))
          )}
        </div>
      )}
    </div>
  )
}
