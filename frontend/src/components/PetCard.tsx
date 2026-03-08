import { Link } from 'react-router-dom'
import { Heart, Gift, MessageCircle } from 'lucide-react'
import { formatNumber } from '../lib/utils'

interface PetCardProps {
  pet: {
    id: number
    name: string
    type: string
    breed?: string
    avatar?: string
    likes_count: number
    comments_count: number
    gifts_received: number
    owner?: {
      id: number
      username: string
      nickname?: string
      avatar?: string
    }
  }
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

export default function PetCard({ pet }: PetCardProps) {
  return (
    <Link to={`/pets/${pet.id}`} className="card-hover overflow-hidden group">
      <div className="aspect-square bg-gray-100 relative overflow-hidden">
        <img
          src={pet.avatar || '/default-pet.png'}
          alt={pet.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 left-2">
          <span className="px-2 py-1 bg-black/50 text-white text-xs rounded-full">
            {petTypeLabels[pet.type] || pet.type}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-900 mb-1">{pet.name}</h3>
        {pet.breed && (
          <p className="text-sm text-gray-500 mb-3">{pet.breed}</p>
        )}
        
        {/* 统计 */}
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1">
              <Heart className="w-4 h-4" />
              <span>{formatNumber(pet.likes_count)}</span>
            </span>
            <span className="flex items-center space-x-1">
              <MessageCircle className="w-4 h-4" />
              <span>{formatNumber(pet.comments_count)}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Gift className="w-4 h-4" />
              <span>{formatNumber(pet.gifts_received)}</span>
            </span>
          </div>
        </div>
        
        {/* 主人信息 */}
        {pet.owner && (
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center space-x-2">
            <img
              src={pet.owner.avatar || '/default-avatar.png'}
              alt={pet.owner.nickname || pet.owner.username}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-sm text-gray-600 truncate">
              {pet.owner.nickname || pet.owner.username}
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}
