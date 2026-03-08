import { useState, useEffect } from 'react'
import { X, Gift, Coins } from 'lucide-react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

interface SendGiftModalProps {
  petId: number
  receiverId: number
  onClose: () => void
  onSuccess: () => void
}

export default function SendGiftModal({ petId, receiverId, onClose, onSuccess }: SendGiftModalProps) {
  const { user, updateUser } = useAuthStore()
  const [myGifts, setMyGifts] = useState<any[]>([])
  const [selectedGift, setSelectedGift] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isBuying, setIsBuying] = useState(false)
  const [shopGifts, setShopGifts] = useState<any[]>([])

  useEffect(() => {
    fetchMyGifts()
    fetchShopGifts()
  }, [])

  const fetchMyGifts = async () => {
    try {
      const response = await api.get('/gifts/my')
      setMyGifts(response.data)
    } catch (error) {
      toast.error('获取礼物库存失败')
    }
  }

  const fetchShopGifts = async () => {
    try {
      const response = await api.get('/gifts/')
      setShopGifts(response.data.items)
    } catch (error) {
      console.error('获取商店礼物失败', error)
    }
  }

  const handleSend = async () => {
    if (!selectedGift) {
      toast.error('请选择要赠送的礼物')
      return
    }

    setIsLoading(true)
    try {
      await api.post('/gifts/send', {
        gift_id: selectedGift,
        receiver_id: receiverId,
        pet_id: petId,
        message: message || undefined,
      })
      onSuccess()
      onClose()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || '赠送失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBuy = async (giftId: number) => {
    setIsBuying(true)
    try {
      const response = await api.post('/gifts/buy', {
        gift_id: giftId,
        amount: 1,
      })
      updateUser({ coins: response.data.coins })
      toast.success('购买成功')
      fetchMyGifts()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || '购买失败')
    } finally {
      setIsBuying(false)
    }
  }

  const giftTypeColors: Record<string, string> = {
    COMMON: 'bg-gray-100 text-gray-700',
    RARE: 'bg-blue-100 text-blue-700',
    LEGENDARY: 'bg-purple-100 text-purple-700',
    SPECIAL: 'bg-pink-100 text-pink-700',
  }

  const giftTypeLabels: Record<string, string> = {
    COMMON: '普通',
    RARE: '稀有',
    LEGENDARY: '传说',
    SPECIAL: '特殊',
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 flex items-center">
            <Gift className="w-5 h-5 mr-2 text-primary-500" />
            赠送礼物
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* 我的金币 */}
          <div className="flex items-center justify-between mb-6 p-4 bg-yellow-50 rounded-xl">
            <div className="flex items-center space-x-2">
              <Coins className="w-5 h-5 text-yellow-600" />
              <span className="text-gray-700">我的金币</span>
            </div>
            <span className="text-xl font-bold text-yellow-600">{user?.coins || 0}</span>
          </div>

          {/* 我的礼物库存 */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">我的礼物</h3>
            {myGifts.length === 0 ? (
              <p className="text-gray-500 text-sm">您还没有礼物，可以去商店购买</p>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {myGifts.map((userGift) => (
                  <button
                    key={userGift.id}
                    onClick={() => setSelectedGift(userGift.gift.id)}
                    className={`p-3 rounded-xl border-2 transition-all ${
                      selectedGift === userGift.gift.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-3xl mb-1">{userGift.gift.icon}</div>
                    <div className="text-xs text-gray-600 truncate">{userGift.gift.name}</div>
                    <div className="text-xs text-primary-600 font-medium">x{userGift.amount}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 礼物商店 */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">礼物商店</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {shopGifts.map((gift) => (
                <div
                  key={gift.id}
                  className="p-4 border border-gray-200 rounded-xl hover:border-primary-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-4xl">{gift.icon}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${giftTypeColors[gift.type]}`}>
                      {giftTypeLabels[gift.type]}
                    </span>
                  </div>
                  <h4 className="font-medium text-gray-900">{gift.name}</h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{gift.description}</p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center space-x-1 text-yellow-600">
                      <Coins className="w-4 h-4" />
                      <span className="font-bold">{gift.price}</span>
                    </div>
                    <button
                      onClick={() => handleBuy(gift.id)}
                      disabled={isBuying || (user?.coins || 0) < gift.price}
                      className="text-xs px-3 py-1.5 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      购买
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 留言 */}
          {selectedGift && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                附言（可选）
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="写下您的祝福..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                rows={3}
              />
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSend}
            disabled={!selectedGift || isLoading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? '赠送中...' : '赠送礼物'}
          </button>
        </div>
      </div>
    </div>
  )
}
