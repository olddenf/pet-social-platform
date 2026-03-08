import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import PetCard from '../components/PetCard'
import PostCard from '../components/PostCard'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs'
import toast from 'react-hot-toast'

export default function Home() {
  const [activeTab, setActiveTab] = useState('pets')
  const [pets, setPets] = useState([])
  const [posts, setPosts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchPets = async () => {
    try {
      const response = await api.get('/pets/')
      setPets(response.data.items)
    } catch (error) {
      toast.error('获取宠物列表失败')
    }
  }

  const fetchPosts = async () => {
    try {
      const response = await api.get('/posts/feed')
      setPosts(response.data.items)
    } catch (error) {
      toast.error('获取动态失败')
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      await Promise.all([fetchPets(), fetchPosts()])
      setIsLoading(false)
    }
    fetchData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* 欢迎横幅 */}
      <div className="bg-gradient-to-r from-primary-500 to-orange-400 rounded-2xl p-8 mb-8 text-white">
        <h1 className="text-3xl font-bold mb-2">欢迎来到萌宠社交 🐾</h1>
        <p className="text-primary-100">分享您和宠物的精彩瞬间，结识更多宠物爱好者</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="pets">热门宠物</TabsTrigger>
          <TabsTrigger value="posts">关注动态</TabsTrigger>
        </TabsList>

        <TabsContent value="pets">
          {pets.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">暂无宠物，快去添加您的第一个宠物吧！</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {pets.map((pet: any) => (
                <PetCard key={pet.id} pet={pet} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="posts">
          <div className="max-w-2xl mx-auto space-y-6">
            {posts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">暂无动态，关注更多用户查看他们的分享！</p>
              </div>
            ) : (
              posts.map((post: any) => (
                <PostCard key={post.id} post={post} onUpdate={fetchPosts} />
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
