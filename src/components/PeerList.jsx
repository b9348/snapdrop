import React from 'react'

const PeerList = ({ peers, onFileSelect }) => {
  const handlePeerClick = (peer) => {
    // 触发文件选择对话框
    const input = document.createElement('input')
    input.type = 'file'
    input.multiple = true
    input.onchange = (e) => {
      const files = Array.from(e.target.files)
      files.forEach(file => {
        onFileSelect(file, peer.deviceId)
      })
    }
    input.click()
  }

  const formatTime = (timestamp) => {
    const now = new Date();
    const seconds = Math.floor((now.getTime() - timestamp) / 1000)
    if (seconds < 60) return '刚刚'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟前`
    return `${Math.floor(seconds / 3600)}小时前`
  }

  const getDeviceIcon = (userAgent) => {
    if (/Mobile|Android|iPhone|iPad/.test(userAgent)) {
      return '📱'
    }
    return '💻'
  }

  return (
    <div className="space-y-3">
      {peers.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🔍</div>
          <p>没有发现其他设备</p>
          <p className="text-sm">确保其他设备在同一个网络中</p>
        </div>
      ) : (
        peers.map(peer => (
          <div 
            key={peer.deviceId}
            onClick={() => handlePeerClick(peer)}
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="text-2xl">
                {getDeviceIcon(peer.userAgent)}
              </div>
              <div>
                <div className="font-medium text-gray-900">
                  {peer.userAgent.split(' ').pop() || 'Unknown Device'}
                </div>
                <div className="text-sm text-gray-500">
                  {formatTime(peer.lastSeen)} • ID: {peer.deviceId.slice(-6)}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                在线
              </span>
              <button className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default PeerList