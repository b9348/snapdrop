# SnapDrop - 本地文件传输工具

一个基于 WebRTC 和 MQTT 的点对点文件传输应用，支持在同一网络中的设备间安全传输文件。

## 功能特性

- 🌐 **本地网络发现**: 自动发现同一网络中的其他设备
- 📁 **多文件传输**: 支持同时传输多个文件
- 🔒 **端到端加密**: 使用 WebRTC 进行 P2P 传输，文件不经过服务器
- 📱 **跨平台**: 支持桌面和移动设备
- ⚡ **实时传输**: 实时显示传输进度
- 🎨 **现代界面**: 基于 TailwindCSS 的响应式设计

## 技术栈

- **前端框架**: React 19 + Vite
- **样式框架**: TailwindCSS
- **实时通信**: MQTT (EMQX 公共 broker)
- **文件传输**: WebRTC
- **部署平台**: 腾讯云 EdgeOne

## 快速开始

### 本地开发

1. 安装依赖
```bash
pnpm install
```

2. 启动开发服务器
```bash
pnpm dev
```

3. 在浏览器中打开 `http://localhost:5173`

### 生产构建

1. 构建项目
```bash
pnpm run build
```

2. 预览构建结果
```bash
pnpm preview
```

## EdgeOne 部署

### 自动部署
```bash
pnpm run deploy:edgeone
```

### 手动部署步骤

1. 构建项目
```bash
pnpm run build
```

2. 上传 `dist` 文件夹到 EdgeOne 静态网站托管

3. 配置 EdgeOne 设置（参考 `EDGEONE_DEPLOY.md`）

## 项目结构

```
src/
├── components/          # React 组件
│   ├── PeerList.jsx    # 设备列表
│   ├── FileUpload.jsx  # 文件上传
│   └── TransferProgress.jsx # 传输进度
├── services/            # 业务逻辑服务
│   ├── mqtt.js         # MQTT 通信服务
│   └── fileTransfer.js # WebRTC 文件传输服务
├── App.jsx             # 主应用组件
└── index.css           # 全局样式
```

## 使用说明

1. **设备发现**: 打开应用后，系统会自动发现同一网络中的其他设备
2. **发送文件**: 点击设备或使用文件上传区域选择要发送的文件
3. **传输监控**: 在右侧面板查看文件传输进度

## 安全性

- 使用 WebRTC 进行端到端加密传输
- MQTT 仅用于设备发现和信令交换
- 文件内容不会经过服务器

## 浏览器兼容性

- Chrome 80+
- Firefox 80+
- Safari 14+
- Edge 80+

## 注意事项

1. WebRTC 需要 HTTPS 环境
2. 文件传输基于 P2P，需要网络支持
3. 大文件传输可能需要较长时间

## 开发团队

使用 Pnpm + Vite + React + TailwindCSS 构建

## 许可证

MIT License