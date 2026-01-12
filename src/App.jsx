import { useState, useEffect } from 'react'
import mqttService from './services/mqtt'
import fileTransferService from './services/fileTransfer'
import PeerList from './components/PeerList'
import FileUpload from './components/FileUpload'
import TransferProgress from './components/TransferProgress'

function App() {
  const [peers, setPeers] = useState([])
  const [isConnected, setIsConnected] = useState(false)
  const [transfers, setTransfers] = useState([])

  const handleSignalingMessage = async (message) => {
    const { type, from } = message

    try {
      switch (type) {
        case 'offer':
          await fileTransferService.handleOffer(from, message.offer)
          await fileTransferService.handleDataChannel(fileTransferService.connections.get(from))
          break
        case 'answer':
          await fileTransferService.handleAnswer(from, message.answer)
          break
        case 'ice-candidate':
          await fileTransferService.handleIceCandidate(from, message.candidate)
          break
      }
    } catch (error) {
      console.error('Error handling signaling message:', error)
    }
  }

  useEffect(() => {
    // 初始化MQTT连接
    mqttService.on('connect', () => {
      setIsConnected(true)
    })

    mqttService.on('disconnect', () => {
      setIsConnected(false)
    })

    mqttService.on('peerFound', (peerData) => {
      setPeers(prev => {
        const existing = prev.find(p => p.deviceId === peerData.deviceId)
        if (existing) return prev
        return [...prev, { ...peerData, lastSeen: Date.now() }]
      })
    })

    mqttService.on('messageReceived', (message) => {
      handleSignalingMessage(message)
    })

    mqttService.on('fileInfoReceived', (data) => {
      fileTransferService.setFileInfo(data.fileInfo)
    })

    // 设置文件传输回调
    fileTransferService.on('start', (filename, size) => {
      setTransfers(prev => [...prev, {
        id: Date.now(),
        filename,
        size,
        progress: 0,
        bytesTransferred: 0,
        status: 'in-progress'
      }])
    })

    fileTransferService.on('progress', (filename, progress, bytesTransferred) => {
      setTransfers(prev => prev.map(transfer => 
        transfer.filename === filename 
          ? { ...transfer, progress, bytesTransferred }
          : transfer
      ))
    })

    fileTransferService.on('complete', (filename) => {
      setTransfers(prev => prev.map(transfer => 
        transfer.filename === filename 
          ? { ...transfer, status: 'completed', progress: 100 }
          : transfer
      ))
    })

    fileTransferService.on('error', (error) => {
      console.error('File transfer error:', error)
    })

    // 连接MQTT
    mqttService.connect()

    // 定期清理离线设备
    const cleanupInterval = setInterval(() => {
      setPeers(prev => prev.filter(peer => 
        Date.now() - peer.lastSeen < 30000 // 30秒超时
      ))
    }, 10000)

    return () => {
      clearInterval(cleanupInterval)
      mqttService.disconnect()
    }
  }, [])

  const handleFileSelect = async (file, targetDeviceId) => {
    try {
      await fileTransferService.createPeerConnection(targetDeviceId, true)
      await fileTransferService.sendFile(targetDeviceId, file)
    } catch (error) {
      console.error('Error sending file:', error)
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">SnapDrop</h1>
          <p className="text-gray-600">在本地网络中安全传输文件</p>
          <div className="mt-4">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              isConnected 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              <span className={`w-2 h-2 rounded-full mr-2 ${
                isConnected ? 'bg-green-400' : 'bg-red-400'
              }`}></span>
              {isConnected ? '已连接' : '连接中...'}
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">在线设备 ({peers.length})</h2>
              <PeerList 
                peers={peers} 
                onFileSelect={handleFileSelect}
              />
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">发送文件</h2>
              <FileUpload 
                peers={peers}
                onFileSelect={handleFileSelect}
              />
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">传输进度</h2>
              <TransferProgress transfers={transfers} formatFileSize={formatFileSize} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
