import React from 'react'

const TransferProgress = ({ transfers, formatFileSize }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50'
      case 'error':
        return 'text-red-600 bg-red-50'
      case 'in-progress':
        return 'text-blue-600 bg-blue-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return '已完成'
      case 'error':
        return '错误'
      case 'in-progress':
        return '传输中'
      default:
        return '等待中'
    }
  }

  const getProgressBarColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500'
      case 'error':
        return 'bg-red-500'
      case 'in-progress':
        return 'bg-blue-500'
      default:
        return 'bg-gray-400'
    }
  }

  return (
    <div className="space-y-4">
      {transfers.length === 0 ? (
        <div className="text-center py-6 text-gray-500">
          <svg className="mx-auto h-10 w-10 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-sm">暂无传输任务</p>
        </div>
      ) : (
        transfers.map((transfer) => (
          <div key={transfer.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 truncate">
                  {transfer.filename}
                </h4>
                <div className="flex items-center mt-1 text-xs text-gray-500 space-x-2">
                  <span>{formatFileSize(transfer.size)}</span>
                  <span>•</span>
                  <span>{formatFileSize(transfer.bytesTransferred)} / {formatFileSize(transfer.size)}</span>
                </div>
              </div>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(transfer.status)}`}>
                {getStatusText(transfer.status)}
              </span>
            </div>
            
            {/* 进度条 */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>进度</span>
                <span>{transfer.progress.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${getProgressBarColor(transfer.status)}`}
                  style={{ width: `${transfer.progress}%` }}
                ></div>
              </div>
            </div>

            {/* 传输速度计算（如果有时间信息） */}
            {transfer.status === 'in-progress' && (
              <div className="mt-2 text-xs text-gray-500">
                正在传输...
              </div>
            )}
            
            {transfer.status === 'completed' && (
              <div className="mt-2 text-xs text-green-600">
                ✓ 文件已成功传输
              </div>
            )}
          </div>
        ))
      )}
    </div>
  )
}

export default TransferProgress