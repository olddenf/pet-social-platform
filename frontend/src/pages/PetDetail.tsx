import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Heart, Gift, MessageCircle, Share2, ChevronLeft, Calendar } from 'lucide-react'
import { api } from '../lib/api'
import { formatDate, formatNumber } from '../lib/utils'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import SendGiftModal from '../components/SendGiftModal'

export default function PetDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuthStore()
  const [pet, setPet] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false)
  const [newComment, setNewComment] = useState('')

  const fetchPet = async () => {
    try {
      const response = await api.get(`/pets/${id}`)
      setPet(response.data)
    } catch (error) {
      toast.error('获取宠物信息失败')
    }
  }

  const fetchComments = async () => {
    try {
      const response = await api.get(`/social/comments?pet_id=${id}`)
      setComments(response.data.items)
    } catch (error) {
      console.error('获取评论失败', error)
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      await Promise.all([fetchPet(), fetchComments()])
      setIsLoading(false)
    }
    fetchData()
  }, [id])

  const handleSendComment = async () => {
    if (!newComment.trim()) return
    
    try {
      await api.post('/social/comments', {
        content: newComment,
        pet_id: parseInt(id!),
      })
      setNewComment('')
      toast.success('评论成功')
      fetchComments()
      fetchPet()
    } catch (error) {
      toast.error('评论失败')
    }
  }

  const handleLike = async () => {
    try {
      await api.post('/social/likes', {
        pet_id: parseInt(id!),
      })
      toast.success('点赞成功')
      fetchPet()
    } catch (error) {
      toast.error('点赞失败')
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!pet) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">宠物不存在</p>
      </div>
    )
  }

  const petTypeLabels: Record<string, string> = {
    DOG: '狗狗',
    CAT: '猫咪',
    BIRD: '鸟类',
    FISH: '鱼类',
    RABBIT: '兔子',
    HAMSTER: '仓鼠',
    REPTILE: '爬宠',
    OTHER: '其他',
  }

  const genderLabels: Record<string, string> = {
    MALE: '公',
    FEMALE: '母',
    UNKNOWN: '未知',
  }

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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 左侧：图片 */}
        <div className="space-y-4">
          <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden">
            <img
              src={pet.avatar || '/default-pet.png'}
              alt={pet.name}
              className="w-full h-full object-cover"
            />
          </div>
          {pet.images && pet.images.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {pet.images.map((img: any) => (
                <div key={img.id} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={img.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 右侧：信息 */}
        <div className="space-y-6">
          {/* 基本信息 */}
          <div className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{pet.name}</h1>
                <div className="flex items-center space-x-2 mt-2">
                  <span className="px-2 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                    {petTypeLabels[pet.type]}
                  </span>
                  {pet.breed && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                      {pet.breed}
                    </span>
                  )}
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                    {genderLabels[pet.gender]}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={handleLike}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Heart className="w-6 h-6" />
                </button>
                <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                  <Share2 className="w-6 h-6" />
                </button>
              </div>
            </div>

            {pet.description && (
              <p className="text-gray-600 mb-4">{pet.description}</p>
            )}

            {pet.birthday && (
              <div className="flex items-center text-sm text-gray-500 mb-4">
                <Calendar className="w-4 h-4 mr-2" />
                生日：{formatDate(pet.birthday)}
              </div>
            )}

            {/* 统计 */}
            <div className="flex items-center space-x-6 py-4 border-t border-gray-100">
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(pet.likes_count)}</div>
                <div className="text-sm text-gray-500">喜欢</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(pet.comments_count)}</div>
                <div className="text-sm text-gray-500">评论</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-gray-900">{formatNumber(pet.gifts_received)}</div>
                <div className="text-sm text-gray-500">礼物</div>
              </div>
            </div>

            {/* 赠送礼物按钮 */}
            {pet.owner_id !== user?.id && (
              <button
                onClick={() => setIsGiftModalOpen(true)}
                className="w-full btn-primary mt-4"
              >
                <Gift className="w-4 h-4 mr-2" />
                赠送礼物
              </button>
            )}
          </div>

          {/* 主人信息 */}
          {pet.owner && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">宠物主人</h3>
              <Link
                to={`/users/${pet.owner.id}`}
                className="flex items-center space-x-3 hover:bg-gray-50 p-2 rounded-lg transition-colors"
              >
                <img
                  src={pet.owner.avatar || '/default-avatar.png'}
                  alt={pet.owner.nickname || pet.owner.username}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-medium text-gray-900">
                    {pet.owner.nickname || pet.owner.username}
                  </div>
                  <div className="text-sm text-gray-500">@{pet.owner.username}</div>
                </div>
              </Link>
            </div>
          )}

          {/* 评论区 */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              评论 ({comments.length})
            </h3>
            
            {/* 评论输入 */}
            <div className="flex space-x-3 mb-6">
              <img
                src={user?.avatar || '/default-avatar.png'}
                alt={user?.nickname || user?.username}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="flex-1">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="写下您的评论..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                  rows={2}
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={handleSendComment}
                    disabled={!newComment.trim()}
                    className="btn-primary text-sm disabled:opacity-50"
                  >
                    发表评论
                  </button>
                </div>
              </div>
            </div>

            {/* 评论列表 */}
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <img
                    src={comment.author?.avatar || '/default-avatar.png'}
                    alt={comment.author?.nickname || comment.author?.username}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">
                        {comment.author?.nickname || comment.author?.username}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>
                    <p className="text-gray-600 mt-1">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 赠送礼物弹窗 */}
      {isGiftModalOpen && (
        <SendGiftModal
          petId={pet.id}
          receiverId={pet.owner_id}
          onClose={() => setIsGiftModalOpen(false)}
          onSuccess={() => {
            fetchPet()
            toast.success('礼物赠送成功！')
          }}
        />
      )}
    </div>
  )
}
