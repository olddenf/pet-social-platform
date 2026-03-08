import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Send, ChevronLeft, User } from 'lucide-react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import { formatDate } from '../lib/utils'
import toast from 'react-hot-toast'

interface Conversation {
  user_id: number
  username: string
  nickname: string | null
  avatar: string | null
  last_message: string
  last_message_time: string
  unread_count: number
}

interface Message {
  id: number
  content: string
  sender_id: number
  receiver_id: number
  is_read: boolean
  created_at: string
  sender?: {
    id: number
    username: string
    nickname: string | null
    avatar: string | null
  }
}

export default function Messages() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const { user: currentUser } = useAuthStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [selectedUser, setSelectedUser] = useState<Conversation | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchConversations()
  }, [])

  useEffect(() => {
    if (userId) {
      const user = conversations.find(c => c.user_id === parseInt(userId))
      if (user) {
        setSelectedUser(user)
        fetchMessages(parseInt(userId))
      }
    }
  }, [userId, conversations])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchConversations = async () => {
    try {
      const response = await api.get('/social/conversations')
      setConversations(response.data.items)
    } catch (error) {
      console.error('获取会话列表失败', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchMessages = async (userId: number) => {
    try {
      const response = await api.get(`/social/messages?user_id=${userId}`)
      setMessages(response.data.items.reverse())
    } catch (error) {
      toast.error('获取消息失败')
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return

    try {
      await api.post('/social/messages', {
        receiver_id: selectedUser.user_id,
        content: newMessage,
      })
      setNewMessage('')
      fetchMessages(selectedUser.user_id)
      fetchConversations()
    } catch (error) {
      toast.error('发送失败')
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedUser(conversation)
    navigate(`/messages/${conversation.user_id}`)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-140px)]">
      <div className="card h-full flex overflow-hidden">
        {/* 左侧：会话列表 */}
        <div className="w-full sm:w-80 border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-bold text-lg text-gray-900">消息</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>暂无消息</p>
              </div>
            ) : (
              conversations.map((conversation) => (
                <button
                  key={conversation.user_id}
                  onClick={() => handleSelectConversation(conversation)}
                  className={`w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors ${
                    selectedUser?.user_id === conversation.user_id ? 'bg-primary-50' : ''
                  }`}
                >
                  <div className="relative">
                    <img
                      src={conversation.avatar || '/default-avatar.png'}
                      alt={conversation.nickname || conversation.username}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    {conversation.unread_count > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {conversation.unread_count}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">
                      {conversation.nickname || conversation.username}
                    </div>
                    <div className="text-sm text-gray-500 truncate">
                      {conversation.last_message}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {formatDate(conversation.last_message_time)}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* 右侧：聊天窗口 */}
        <div className="flex-1 flex flex-col hidden sm:flex">
          {selectedUser ? (
            <>
              {/* 头部 */}
              <div className="p-4 border-b border-gray-200 flex items-center space-x-3">
                <img
                  src={selectedUser.avatar || '/default-avatar.png'}
                  alt={selectedUser.nickname || selectedUser.username}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="font-medium text-gray-900">
                    {selectedUser.nickname || selectedUser.username}
                  </div>
                  <div className="text-xs text-gray-500">@{selectedUser.username}</div>
                </div>
              </div>

              {/* 消息列表 */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => {
                  const isMe = message.sender_id === currentUser?.id
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                          isMe
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <p>{message.content}</p>
                        <div
                          className={`text-xs mt-1 ${
                            isMe ? 'text-primary-100' : 'text-gray-500'
                          }`}
                        >
                          {formatDate(message.created_at)}
                        </div>
                      </div>
                    </div>
                  )
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* 输入框 */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="输入消息..."
                    className="flex-1 input"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="btn-primary disabled:opacity-50"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <User className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>选择一个会话开始聊天</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
