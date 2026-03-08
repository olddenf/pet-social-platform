import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react'
import { api } from '../lib/api'
import { formatDate, formatNumber } from '../lib/utils'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

interface PostCardProps {
  post: {
    id: number
    content: string
    images?: string
    likes_count: number
    comments_count: number
    created_at: string
    is_liked: boolean
    author?: {
      id: number
      username: string
      nickname?: string
      avatar?: string
    }
    pet?: {
      id: number
      name: string
      avatar?: string
    }
  }
  onUpdate?: () => void
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const { user } = useAuthStore()
  const [isLiked, setIsLiked] = useState(post.is_liked)
  const [likesCount, setLikesCount] = useState(post.likes_count)
  const [isLoading, setIsLoading] = useState(false)

  const handleLike = async () => {
    if (isLoading) return
    setIsLoading(true)
    
    try {
      await api.post(`/posts/${post.id}/like`)
      setIsLiked(!isLiked)
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1)
      onUpdate?.()
    } catch (error) {
      toast.error('操作失败')
    } finally {
      setIsLoading(false)
    }
  }

  const images = post.images ? JSON.parse(post.images) : []

  return (
    <div className="card p-4 sm:p-6">
      {/* 头部 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <Link to={`/users/${post.author?.id}`}>
            <img
              src={post.author?.avatar || '/default-avatar.png'}
              alt={post.author?.nickname || post.author?.username}
              className="w-10 h-10 rounded-full object-cover"
            />
          </Link>
          <div>
            <Link 
              to={`/users/${post.author?.id}`}
              className="font-medium text-gray-900 hover:text-primary-600"
            >
              {post.author?.nickname || post.author?.username}
            </Link>
            <p className="text-sm text-gray-500">{formatDate(post.created_at)}</p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* 内容 */}
      <div className="mb-4">
        <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
        
        {/* 关联宠物 */}
        {post.pet && (
          <Link 
            to={`/pets/${post.pet.id}`}
            className="mt-3 inline-flex items-center space-x-2 px-3 py-1.5 bg-primary-50 text-primary-600 rounded-full text-sm hover:bg-primary-100"
          >
            <span>🐾</span>
            <span>{post.pet.name}</span>
          </Link>
        )}
      </div>

      {/* 图片 */}
      {images.length > 0 && (
        <div className={`grid gap-2 mb-4 ${images.length === 1 ? 'grid-cols-1' : images.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {images.map((img: string, idx: number) => (
            <div key={idx} className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* 操作栏 */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-6">
          <button
            onClick={handleLike}
            disabled={isLoading}
            className={`flex items-center space-x-2 text-sm transition-colors ${
              isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            <span>{formatNumber(likesCount)}</span>
          </button>
          
          <button className="flex items-center space-x-2 text-sm text-gray-500 hover:text-primary-600 transition-colors">
            <MessageCircle className="w-5 h-5" />
            <span>{formatNumber(post.comments_count)}</span>
          </button>
          
          <button className="flex items-center space-x-2 text-sm text-gray-500 hover:text-primary-600 transition-colors">
            <Share2 className="w-5 h-5" />
            <span>分享</span>
          </button>
        </div>
      </div>
    </div>
  )
}
