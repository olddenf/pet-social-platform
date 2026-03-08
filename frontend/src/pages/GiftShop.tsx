import { useEffect, useState } from 'react'
import { Gift, Coins, ShoppingBag, History } from 'lucide-react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function GiftShop() {
  const { user, updateUser } = useAuthStore()
  const [gifts, setGifts] = useState<any[]>([])
  const [myGifts, setMyGifts] = useState<any[]>([])
  const [history, setHistory] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('shop')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [giftsRes, myGiftsRes, historyRes] = await Promise.all([
        api.get('/gifts/'),
        api.get('/gifts/my'),
        api.get('/gifts/history'),
      ])
      setGifts(giftsRes.data.items)
      setMyGifts(myGiftsRes.data)
      setHistory(historyRes.data)
    } catch (error) {
      toast.error('获取数据失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleBuy = async (giftId: number) => {
    try {
      const response = await api.post('/gifts/buy', {
        gift_id: giftId,
        amount: 1,
      })
      updateUser({ coins: response.data.coins })
      toast.success('购买成功')
      fetchData()
    } catch (error: any) {
      toast.error(error.response?.data?.detail || '购买失败')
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* 头部 */}
      <div className="bg-gradient-to-r from-primary-500 to-orange-400 rounded-2xl p-8 mb-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">礼物商店 🎁</h1>
            <p className="text-primary-100">购买礼物送给喜欢的宠物，表达您的心意</p>
          </div>
          <div className="flex items-center space-x-2 bg-white/20 px-4 py-2 rounded-xl">
            <Coins className="w-6 h-6 text-yellow-300" />
            <span className="text-2xl font-bold">{user?.coins || 0}</span>
          </div>
        </div>
      </div>

      {/* 标签页 */}
      <div className="flex items-center space-x-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {[
          { key: 'shop', label: '礼物商店', icon: ShoppingBag },
          { key: 'inventory', label: '我的背包', icon: Gift },
          { key: 'history', label: '赠送记录', icon: History },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 礼物商店 */}
      {activeTab === 'shop' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {gifts.map((gift) => (
            <div
              key={gift.id}
              className="card p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-5xl">{gift.icon}</span>
                <span className={`text-xs px-2 py-1 rounded-full ${giftTypeColors[gift.type]}`}>
                  {giftTypeLabels[gift.type]}
                </span>
              </div>
              <h3 className="font-bold text-lg text-gray-900 mb-1">{gift.name}</h3>
              <p className="text-sm text-gray-500 mb-4">{gift.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1 text-yellow-600">
                  <Coins className="w-5 h-5" />
                  <span className="text-xl font-bold">{gift.price}</span>
                </div>
                <button
                  onClick={() => handleBuy(gift.id)}
                  disabled={(user?.coins || 0) < gift.price}
                  className="btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  购买
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 我的背包 */}
      {activeTab === 'inventory' && (
        <div>
          {myGifts.length === 0 ? (
            <div className="text-center py-12 card">
              <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">您的背包是空的</p>
              <p className="text-sm text-gray-400 mt-1">去商店购买一些礼物吧</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {myGifts.map((userGift) => (
                <div
                  key={userGift.id}
                  className="card p-4 text-center"
                >
                  <div className="text-4xl mb-2">{userGift.gift.icon}</div>
                  <h4 className="font-medium text-gray-900">{userGift.gift.name}</h4>
                  <span className={`inline-block mt-2 text-xs px-2 py-1 rounded-full ${giftTypeColors[userGift.gift.type]}`}>
                    x{userGift.amount}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 赠送记录 */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {history.length === 0 ? (
            <div className="text-center py-12 card">
              <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无赠送记录</p>
            </div>
          ) : (
            history.map((item) => (
              <div key={item.id} className="card p-4 flex items-center space-x-4">
                <span className="text-3xl">{item.gift.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{item.gift.name}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(item.created_at).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {item.sender.id === user?.id ? (
                      <>
                        赠送给{' '}
                        <span className="font-medium">{item.receiver?.nickname || item.receiver?.username}</span>
                      </>
                    ) : (
                      <>
                        来自{' '}
                        <span className="font-medium">{item.sender?.nickname || item.sender?.username}</span>
                      </>
                    )}
                    {item.pet && (
                      <> 的宠物 <span className="font-medium">{item.pet.name}</span></>
                    )}
                  </p>
                  {item.message && (
                    <p className="text-sm text-gray-500 mt-1">附言：{item.message}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
