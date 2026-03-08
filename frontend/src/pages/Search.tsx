import { useState } from 'react'
import { Search as SearchIcon, Users, PawPrint } from 'lucide-react'
import { api } from '../lib/api'
import { Link } from 'react-router-dom'
import PetCard from '../components/PetCard'
import toast from 'react-hot-toast'

export default function Search() {
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState('pets')
  const [pets, setPets] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async () => {
    if (!query.trim()) return

    setIsLoading(true)
    setHasSearched(true)
    try {
      if (activeTab === 'pets') {
        const response = await api.get(`/pets/?search=${encodeURIComponent(query)}`)
        setPets(response.data.items)
      } else {
        const response = await api.get(`/users/?search=${encodeURIComponent(query)}`)
        setUsers(response.data.items)
      }
    } catch (error) {
      toast.error('搜索失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 搜索框 */}
      <div className="card p-6 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="搜索宠物或用户..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={isLoading || !query.trim()}
            className="btn-primary px-6 py-3 disabled:opacity-50"
          >
            {isLoading ? '搜索中...' : '搜索'}
          </button>
        </div>

        {/* 标签页 */}
        <div className="flex items-center space-x-1 mt-4 bg-gray-100 p-1 rounded-lg w-fit">
          <button
            onClick={() => {
              setActiveTab('pets')
              setHasSearched(false)
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'pets'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <PawPrint className="w-4 h-4" />
            <span>宠物</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('users')
              setHasSearched(false)
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'users'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>用户</span>
          </button>
        </div>
      </div>

      {/* 搜索结果 */}
      {hasSearched && (
        <div>
          {activeTab === 'pets' && (
            <div>
              {pets.length === 0 ? (
                <div className="text-center py-12 card">
                  <PawPrint className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">没有找到相关宠物</p>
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

          {activeTab === 'users' && (
            <div>
              {users.length === 0 ? (
                <div className="text-center py-12 card">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">没有找到相关用户</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {users.map((user) => (
                    <Link
                      key={user.id}
                      to={`/users/${user.id}`}
                      className="card p-4 flex items-center space-x-4 hover:shadow-md transition-shadow"
                    >
                      <img
                        src={user.avatar || '/default-avatar.png'}
                        alt={user.nickname || user.username}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-bold text-gray-900">
                            {user.nickname || user.username}
                          </h3>
                          <span className="text-sm text-gray-500">@{user.username}</span>
                        </div>
                        {user.bio && (
                          <p className="text-sm text-gray-600 mt-1 line-clamp-1">{user.bio}</p>
                        )}
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          <span>{user.followers_count} 粉丝</span>
                          <span>{user.following_count} 关注</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 默认提示 */}
      {!hasSearched && (
        <div className="text-center py-12">
          <SearchIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">输入关键词开始搜索</p>
          <p className="text-sm text-gray-400 mt-1">可以搜索宠物名称、品种或用户名</p>
        </div>
      )}
    </div>
  )
}
