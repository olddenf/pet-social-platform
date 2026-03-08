import { useEffect, useState } from 'react'
import { Bell, Heart, MessageCircle, Gift, UserPlus, Check, Trash2 } from 'lucide-react'
import { api } from '../lib/api'
import { formatDate } from '../lib/utils'
import toast from 'react-hot-toast'

interface Notification {
  id: number
  type: string
  title: string
  content: string
  is_read: boolean
  created_at: string
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/social/notifications')
      setNotifications(response.data.items)
    } catch (error) {
      toast.error('获取通知失败')
    } finally {
      setIsLoading(false)
    }
  }

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.post(`/social/notifications/${id}/read`)
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, is_read: true } : n
      ))
    } catch (error) {
      toast.error('操作失败')
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await api.post('/social/notifications/read-all')
      setNotifications(notifications.map(n => ({ ...n, is_read: true })))
      toast.success('全部已标记为已读')
    } catch (error) {
      toast.error('操作失败')
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-5 h-5 text-red-500" />
      case 'comment':
        return <MessageCircle className="w-5 h-5 text-blue-500" />
      case 'gift':
        return <Gift className="w-5 h-5 text-yellow-500" />
      case 'follow':
        return <UserPlus className="w-5 h-5 text-green-500" />
      default:
        return <Bell className="w-5 h-5 text-gray-500" />
    }
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* 头部 */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <h1 className="text-2xl font-bold text-gray-900">通知</h1>
          {unreadCount > 0 && (
            <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">
              {unreadCount} 未读
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            全部标记为已读
          </button>
        )}
      </div>

      {/* 通知列表 */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="card p-12 text-center">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无通知</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              className={`card p-4 flex items-start space-x-4 ${
                !notification.is_read ? 'bg-primary-50 border-primary-200' : ''
              }`}
            >
              <div className="p-2 bg-white rounded-full shadow-sm">
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{notification.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{notification.content}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-400">
                    {formatDate(notification.created_at)}
                  </span>
                  {!notification.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                    >
                      标记为已读
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
