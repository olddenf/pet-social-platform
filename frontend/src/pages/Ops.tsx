import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Server,
  Database,
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  Clock,
  AlertCircle,
  CheckCircle2,
  BarChart3,
  RefreshCw
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import { formatDate, formatNumber } from '../lib/utils'

type TabType = 'system' | 'database' | 'health' | 'logs'

interface SystemInfo {
  system: {
    os: string
    python: string
    processor: string
    arch: [string, string]
    hostname: string
    uptime: number
  }
  memory: {
    total: number
    available: number
    used: number
    percent: number
  }
  cpu: {
    count: number
    percent: number
  }
  disk: {
    [key: string]: {
      total: number
      used: number
      free: number
      percent: number
    }
  }
  network: {
    interfaces: {
      [key: string]: Array<{
        family: string
        address: string
      }>
    }
  }
  timestamp: string
}

interface DatabaseInfo {
  status: string
  tables: {
    [key: string]: {
      count: number
      error?: string
    }
  }
  timestamp: string
}

interface HealthInfo {
  status: string
  components: {
    application: string
    database: string
    system: string
  }
  timestamp: string
}

interface LogEntry {
  level: string
  message: string
  timestamp: string
}

interface LogsInfo {
  logs: LogEntry[]
  limit: number
  timestamp: string
}

export default function Ops() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState<TabType>('system')
  const [isLoading, setIsLoading] = useState(true)
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null)
  const [databaseInfo, setDatabaseInfo] = useState<DatabaseInfo | null>(null)
  const [healthInfo, setHealthInfo] = useState<HealthInfo | null>(null)
  const [logsInfo, setLogsInfo] = useState<LogsInfo | null>(null)

  useEffect(() => {
    // 检查是否是管理员
    if (user?.role !== 'ADMIN') {
      toast.error('您没有运维权限')
      navigate('/')
      return
    }

    loadData()
  }, [user, navigate])

  useEffect(() => {
    if (activeTab === 'system') loadSystemInfo()
    if (activeTab === 'database') loadDatabaseInfo()
    if (activeTab === 'health') loadHealthInfo()
    if (activeTab === 'logs') loadLogs()
  }, [activeTab])

  const loadData = async () => {
    setIsLoading(true)
    try {
      await Promise.all([
        loadSystemInfo(),
        loadDatabaseInfo(),
        loadHealthInfo(),
        loadLogs()
      ])
    } catch (error) {
      toast.error('获取运维数据失败')
    } finally {
      setIsLoading(false)
    }
  }

  const loadSystemInfo = async () => {
    try {
      const response = await api.get('/ops/system')
      setSystemInfo(response.data)
    } catch (error) {
      toast.error('获取系统信息失败')
    }
  }

  const loadDatabaseInfo = async () => {
    try {
      const response = await api.get('/ops/database')
      setDatabaseInfo(response.data)
    } catch (error) {
      toast.error('获取数据库信息失败')
    }
  }

  const loadHealthInfo = async () => {
    try {
      const response = await api.get('/ops/health')
      setHealthInfo(response.data)
    } catch (error) {
      toast.error('获取健康状态失败')
    }
  }

  const loadLogs = async () => {
    try {
      const response = await api.get('/ops/logs')
      setLogsInfo(response.data)
    } catch (error) {
      toast.error('获取日志失败')
    }
  }

  const tabs = [
    { id: 'system', label: '系统信息', icon: Server },
    { id: 'database', label: '数据库', icon: Database },
    { id: 'health', label: '健康检查', icon: Activity },
    { id: 'logs', label: '日志', icon: BarChart3 },
  ]

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getStatusIcon = (status: string) => {
    if (status === 'healthy') {
      return <CheckCircle2 className="w-4 h-4 text-green-500" />
    }
    if (status === 'error' || status.includes('error')) {
      return <AlertCircle className="w-4 h-4 text-red-500" />
    }
    return <Clock className="w-4 h-4 text-yellow-500" />
  }

  if (isLoading && !systemInfo) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">运维控制台</h1>
        <div className="flex items-center space-x-2">
          <button
            onClick={loadData}
            className="btn-secondary text-sm flex items-center space-x-1"
          >
            <RefreshCw className="w-4 h-4" />
            <span>刷新</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* 侧边栏 */}
        <div className="lg:w-64">
          <div className="card p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as TabType)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* 主内容区 */}
        <div className="flex-1">
          {/* 系统信息 */}
          {activeTab === 'system' && systemInfo && (
            <div className="space-y-6">
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">系统基本信息</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">操作系统</p>
                    <p className="font-medium">{systemInfo.system.os}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">Python 版本</p>
                    <p className="font-medium">{systemInfo.system.python}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">处理器</p>
                    <p className="font-medium">{systemInfo.system.processor}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">架构</p>
                    <p className="font-medium">{systemInfo.system.arch.join(', ')}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">主机名</p>
                    <p className="font-medium">{systemInfo.system.hostname}</p>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">启动时间</p>
                    <p className="font-medium">{formatDate(new Date(systemInfo.system.uptime * 1000))}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">内存使用</h3>
                    <Cpu className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">已用</span>
                        <span className="font-medium">{formatBytes(systemInfo.memory.used)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">可用</span>
                        <span className="font-medium">{formatBytes(systemInfo.memory.available)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium">
                        <span>总计</span>
                        <span>{formatBytes(systemInfo.memory.total)}</span>
                      </div>
                      <div className="mt-2 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary-600 h-2 rounded-full transition-all"
                          style={{ width: `${systemInfo.memory.percent}%` }}
                        ></div>
                      </div>
                      <div className="text-right text-sm text-gray-500 mt-1">
                        {systemInfo.memory.percent}% 已使用
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">CPU 使用</h3>
                    <Cpu className="w-5 h-5 text-gray-400" />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">核心数</span>
                        <span className="font-medium">{systemInfo.cpu.count} 核</span>
                      </div>
                      <div className="mt-2 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary-600 h-2 rounded-full transition-all"
                          style={{ width: `${systemInfo.cpu.percent}%` }}
                        ></div>
                      </div>
                      <div className="text-right text-sm text-gray-500 mt-1">
                        {systemInfo.cpu.percent}% 使用率
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">磁盘使用</h3>
                  <HardDrive className="w-5 h-5 text-gray-400" />
                </div>
                <div className="space-y-4">
                  {Object.entries(systemInfo.disk).map(([mountpoint, info]) => (
                    <div key={mountpoint}>
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{mountpoint}</span>
                        <span>{formatBytes(info.used)} / {formatBytes(info.total)}</span>
                      </div>
                      <div className="mt-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary-600 h-2 rounded-full transition-all"
                          style={{ width: `${info.percent}%` }}
                        ></div>
                      </div>
                      <div className="text-right text-sm text-gray-500 mt-1">
                        {info.percent}% 已使用
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">网络接口</h3>
                  <Wifi className="w-5 h-5 text-gray-400" />
                </div>
                <div className="space-y-4">
                  {Object.entries(systemInfo.network.interfaces).map(([iface, addresses]) => (
                    <div key={iface}>
                      <p className="font-medium text-gray-900">{iface}</p>
                      <div className="mt-2 space-y-1">
                        {addresses.map((addr, index) => (
                          <div key={index} className="text-sm text-gray-600">
                            {addr.family}: {addr.address}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 数据库信息 */}
          {activeTab === 'database' && databaseInfo && (
            <div className="space-y-6">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">数据库状态</h3>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(databaseInfo.status)}
                    <span className={`font-medium ${
                      databaseInfo.status === 'healthy' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {databaseInfo.status === 'healthy' ? '正常' : '异常'}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">表名</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">记录数</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {Object.entries(databaseInfo.tables).map(([table, info]) => (
                        <tr key={table} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{table}</td>
                          <td className="px-4 py-3 text-gray-900">
                            {info.error ? <span className="text-red-600">错误</span> : formatNumber(info.count)}
                          </td>
                          <td className="px-4 py-3">
                            {info.error ? (
                              <span className="text-red-600 text-sm">{info.error}</span>
                            ) : (
                              <span className="text-green-600">正常</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 健康检查 */}
          {activeTab === 'health' && healthInfo && (
            <div className="space-y-6">
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">系统健康状态</h3>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(healthInfo.status)}
                    <span className={`font-medium ${
                      healthInfo.status === 'healthy' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {healthInfo.status === 'healthy' ? '健康' : '异常'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(healthInfo.components).map(([component, status]) => (
                    <div key={component} className="card p-4">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(status)}
                        <div>
                          <p className="text-sm text-gray-500">{component === 'application' ? '应用' : component === 'database' ? '数据库' : '系统'}</p>
                          <p className={`font-medium ${
                            status === 'healthy' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {status === 'healthy' ? '正常' : '异常'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 text-center text-sm text-gray-500">
                  最后检查时间: {formatDate(healthInfo.timestamp)}
                </div>
              </div>
            </div>
          )}

          {/* 日志 */}
          {activeTab === 'logs' && logsInfo && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">系统日志</h3>
              <div className="space-y-3">
                {logsInfo.logs.map((log, index) => (
                  <div key={index} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        log.level === 'INFO' ? 'bg-green-100 text-green-700' :
                        log.level === 'WARNING' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {log.level}
                      </span>
                      <span className="text-xs text-gray-500">{formatDate(log.timestamp)}</span>
                    </div>
                    <p className="text-gray-900">{log.message}</p>
                  </div>
                ))}
              </div>
              {logsInfo.logs.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">暂无日志</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
