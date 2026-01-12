# SnapDrop - EdgeOne 部署配置

## 项目信息
- 项目名称: SnapDrop
- 技术栈: React + Vite + TailwindCSS + MQTT
- 构建输出: 静态文件 (SPA)

## EdgeOne 部署步骤

### 1. 准备构建文件
```bash
cd snapdrop
pnpm run build
```

### 2. 创建 EdgeOne 配置文件
- 在腾讯云 EdgeOne 控制台创建静态网站托管
- 上传 `dist` 文件夹内容
- 配置自定义域名（可选）

### 3. EdgeOne 配置建议

#### 缓存配置
- HTML 文件: 缓存时间 1 小时
- JS/CSS 文件: 缓存时间 1 年（带版本哈希）
- 其他静态资源: 缓存时间 1 天

#### HTTPS 配置
- 启用 HTTPS
- 配置 HTTP 重定向到 HTTPS

#### 安全配置
- 启用 WAF 基础防护
- 配置 CORS 策略

### 4. 部署后的功能验证
- [ ] 页面正常加载
- [ ] MQTT 连接正常
- [ ] 文件上传功能
- [ ] 设备发现功能
- [ ] 文件传输功能

### 5. 性能优化建议
- 启用 Gzip 压缩
- 配置 CDN 加速
- 启用浏览器缓存

## 注意事项
1. MQTT 使用公共 broker，生产环境建议使用私有 broker
2. WebRTC 需要 HTTPS 环境
3. 文件传输使用 P2P 连接，不经过服务器