import React, { useState } from 'react'

const FileUpload = ({ peers, onFileSelect }) => {
  const [selectedFiles, setSelectedFiles] = useState([])
  const [selectedPeer, setSelectedPeer] = useState('')

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    setSelectedFiles(files)
  }

  const handleSendFiles = () => {
    if (!selectedPeer || selectedFiles.length === 0) return
    
    selectedFiles.forEach(file => {
      onFileSelect(file, selectedPeer)
    })
    
    setSelectedFiles([])
    setSelectedPeer('')
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getTotalSize = () => {
    return selectedFiles.reduce((total, file) => total + file.size, 0)
  }

  return (
    <div className="space-y-4">
      {/* 文件选择区域 */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
        <input
          type="file"
          multiple
          onChange={handleFileChange}
          className="hidden"
          id="file-input"
        />
        <label htmlFor="file-input" className="cursor-pointer">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p className="text-gray-600">点击选择文件或拖拽到此处</p>
          <p className="text-sm text-gray-500 mt-1">支持多文件选择</p>
        </label>
      </div>

      {/* 已选择的文件列表 */}
      {selectedFiles.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-2">已选择的文件:</h3>
          <div className="space-y-2">
            {selectedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex-1 truncate">
                  <span className="font-medium">{file.name}</span>
                  <span className="text-gray-500 ml-2">({formatFileSize(file.size)})</span>
                </div>
                <button
                  onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== index))}
                  className="text-red-500 hover:text-red-700"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
            <div className="pt-2 border-t border-gray-200 text-sm text-gray-600">
              总计: {selectedFiles.length} 个文件, {formatFileSize(getTotalSize())}
            </div>
          </div>
        </div>
      )}

      {/* 设备选择 */}
      {selectedFiles.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            选择接收设备:
          </label>
          <select
            value={selectedPeer}
            onChange={(e) => setSelectedPeer(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">请选择设备</option>
            {peers.map(peer => (
              <option key={peer.deviceId} value={peer.deviceId}>
                {peer.userAgent.split(' ').pop() || 'Unknown Device'} ({peer.deviceId.slice(-6)})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* 发送按钮 */}
      {selectedFiles.length > 0 && selectedPeer && (
        <button
          onClick={handleSendFiles}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium"
        >
          发送 {selectedFiles.length} 个文件
        </button>
      )}

      {peers.length === 0 && selectedFiles.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
          <p className="text-sm text-yellow-800">
            没有可用的接收设备，请等待其他设备连接
          </p>
        </div>
      )}
    </div>
  )
}

export default FileUpload