# 🚀 完整上线部署指南

## 概述

本指南将帮助你将 KYWC 3D班网部署为真正可用的生产网站。

## 📋 前置准备

### 1. 域名注册
推荐域名提供商：
- [Namecheap](https://www.namecheap.com/) - 性价比高
- [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) - DNS一体化
- [GoDaddy](https://www.godaddy.com/) - 知名品牌

### 2. 云服务注册
- [Railway](https://railway.app) - 全栈应用部署 (推荐)
- [PlanetScale](https://planetscale.com) - MySQL数据库
- [iDrive e2](https://www.idriveone.com/e2) - 对象存储
- [Firebase](https://firebase.google.com) - 认证服务

## 🏗️ 部署架构

```
用户浏览器 ──HTTPS──► Railway App
                        │
                        ├── 前端 (React/Vite)
                        ├── 后端 (Node.js/Express)
                        ├── 数据库 (MySQL)
                        └── 存储 (iDrive e2)
```

## 📦 步骤1: 准备生产环境配置

### 创建生产环境文件

```bash
# 复制生产环境配置模板
cp .env.production.example .env.production

# 编辑生产环境变量
nano .env.production
```

### 生产环境变量配置

```bash
# 生产数据库 (Railway MySQL)
DATABASE_URL=mysql://user:password@containers-us-west-1.railway.app:1234/railway

# 安全密钥 (生成随机字符串)
JWT_SECRET=your_super_secure_random_jwt_secret_64_chars_minimum
COOKIE_SECRET=your_super_secure_random_cookie_secret_64_chars_minimum

# 应用配置
NODE_ENV=production
VITE_APP_ID=kywc-3d-production

# Firebase 生产项目
VITE_FIREBASE_API_KEY=your_production_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=kywc-3d-prod.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=kywc-3d-prod
# ... 其他 Firebase 配置

# iDrive e2 生产存储
IDRIVE_E2_ACCESS_KEY_ID=your_production_access_key
IDRIVE_E2_SECRET_ACCESS_KEY=your_production_secret_key
IDRIVE_E2_BUCKET=kywc-3d-production

# 管理员配置
OWNER_EMAIL=admin@yourdomain.com

# 可选: 分析和监控
VITE_ANALYTICS_ENDPOINT=https://your-analytics-endpoint.com
```

## 🗄️ 步骤2: 设置数据库

### Railway MySQL 数据库

1. **创建 Railway 账户**
   - 访问 [railway.app](https://railway.app)
   - 使用 GitHub 账户注册

2. **创建新项目**
   - 点击 "New Project"
   - 选择 "Database" → "MySQL"

3. **获取数据库连接信息**
   - 在 Railway 控制台找到数据库
   - 复制 `DATABASE_URL` 到 `.env.production`

4. **运行数据库迁移**
   ```bash
   # 本地测试迁移
   pnpm run db:push

   # 或在 Railway 中运行
   railway run pnpm run db:push
   ```

## ☁️ 步骤3: 设置存储服务

### iDrive e2 配置

1. **创建生产 Bucket**
   - 访问 [iDrive e2](https://www.idriveone.com/e2)
   - 创建新账户 (使用生产邮箱)

2. **创建 Bucket**
   - Bucket 名称: `kywc-3d-production`
   - 区域: 选择离用户最近的区域

3. **生成访问密钥**
   - 进入 "Access Keys" 页面
   - 创建新密钥对
   - 复制到 `.env.production`

4. **配置 CORS** (如果需要)
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
       "AllowedOrigins": ["https://yourdomain.com"],
       "ExposeHeaders": [],
       "MaxAgeSeconds": 3000
     }
   ]
   ```

## 🔐 步骤4: 设置认证服务

### Firebase 生产项目

1. **创建生产项目**
   - 访问 [Firebase Console](https://console.firebase.google.com/)
   - 创建新项目: `kywc-3d-production`

2. **启用认证服务**
   - 进入 "Authentication" → "Sign-in method"
   - 启用 "Email/Password"

3. **生成服务账户密钥**
   - 进入 "Project settings" → "Service accounts"
   - 生成新私钥 (JSON)
   - 下载并配置到 `FIREBASE_ADMIN_SDK_KEY`

4. **配置安全规则**
   ```javascript
   // Firestore 规则 (如果使用)
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```

## 🚀 步骤5: 部署到 Railway

### 连接 GitHub 仓库

1. **在 Railway 中创建项目**
   - 点击 "New Project" → "Deploy from GitHub repo"
   - 连接到你的 `kywc-3d-independent` 仓库

2. **配置环境变量**
   - 在 Railway 控制台进入项目设置
   - 添加所有 `.env.production` 中的变量

3. **配置构建设置**
   ```
   Build Command: pnpm install && pnpm run check-env
   Start Command: pnpm start
   Root Directory: /
   ```

4. **添加数据库**
   - 在项目中添加 MySQL 数据库
   - Railway 会自动生成 `DATABASE_URL`

5. **部署**
   - Railway 会自动检测更改并重新部署
   - 查看构建日志确保成功

## 🌐 步骤6: 配置域名

### Railway 自定义域名

1. **添加自定义域名**
   - 在 Railway 项目设置中找到 "Domains"
   - 添加你的域名 (如: `kywc3d.com`)

2. **配置 DNS**
   - 在域名提供商处添加 CNAME 记录
   - 指向 Railway 提供的域名

3. **启用 HTTPS**
   - Railway 自动提供 Let's Encrypt SSL 证书
   - 无需额外配置

### Cloudflare 配置 (推荐)

1. **设置 Cloudflare**
   - 将域名 DNS 指向 Cloudflare
   - 启用代理模式

2. **配置页面规则**
   ```
   URL: https://kywc3d.com/*
   Setting: Always Use HTTPS
   ```

3. **启用缓存和 CDN**
   - 静态资源自动缓存
   - 提升加载速度

## 📊 步骤7: 监控和维护

### 基本监控

1. **Railway 监控**
   - 查看应用日志
   - 监控 CPU/内存使用
   - 设置告警

2. **数据库监控**
   - 监控连接数
   - 查看慢查询
   - 定期备份

### 错误追踪

1. **添加日志服务**
   ```bash
   # 安装日志库
   pnpm add winston winston-cloudwatch
   ```

2. **配置错误追踪**
   ```typescript
   // server/_core/logger.ts
   import winston from 'winston';

   export const logger = winston.createLogger({
     level: 'info',
     format: winston.format.json(),
     transports: [
       new winston.transports.Console(),
       // 添加云日志服务
     ],
   });
   ```

### 备份策略

1. **数据库备份**
   - Railway 自动备份
   - 设置定期导出

2. **文件备份**
   - iDrive e2 自动冗余
   - 设置跨区域备份

## 🔧 步骤8: 性能优化

### 前端优化

1. **启用压缩**
   ```typescript
   // vite.config.ts
   export default defineConfig({
     build: {
       minify: 'terser',
       terserOptions: {
         compress: {
           drop_console: true,
           drop_debugger: true,
         },
       },
     },
   });
   ```

2. **CDN 配置**
   - 使用 Cloudflare CDN
   - 优化图片加载

### 后端优化

1. **连接池配置**
   ```typescript
   // server/db.ts
   export const db = drizzle({
     connection: {
       uri: ENV.databaseUrl,
       connectionLimit: 10,
       acquireTimeout: 60000,
     },
   });
   ```

2. **缓存策略**
   - 实现 Redis 缓存 (可选)
   - 缓存静态资源

## 🧪 步骤9: 测试生产环境

### 部署前检查清单

- [ ] 环境变量正确配置
- [ ] 数据库连接正常
- [ ] Firebase 认证工作
- [ ] iDrive e2 存储可用
- [ ] HTTPS 证书有效
- [ ] 域名正确指向

### 功能测试

1. **用户注册/登录**
2. **管理员功能**
3. **文件上传**
4. **页面加载速度**
5. **移动端兼容性**

## 💰 成本估算

### 每月费用 (约人民币)

| 服务 | 免费额度 | 超出费用 | 估算 |
|------|----------|----------|------|
| Railway | $5/月 | $0.0004/小时 | ¥30 |
| PlanetScale | 1GB | $0.01/GB | ¥5 |
| iDrive e2 | 10GB | $0.004/GB | ¥10 |
| 域名 | - | ¥50/年 | ¥4 |
| **总计** | | | **¥49/月** |

## 🚨 紧急情况处理

### 回滚部署
```bash
# Railway 控制台回滚到上一版本
# 或重新部署旧的 Git commit
git revert HEAD
git push
```

### 数据恢复
- 使用 Railway 数据库备份
- 从 iDrive e2 恢复文件

## 📞 支持和维护

### 定期维护任务
- [ ] 每周检查日志
- [ ] 每月更新依赖
- [ ] 每季度安全审计
- [ ] 每年续订域名

### 获取帮助
- Railway 文档: https://docs.railway.app/
- Firebase 文档: https://firebase.google.com/docs
- iDrive e2 支持: https://www.idriveone.com/support

---

## 🎉 恭喜！

完成以上步骤后，你就拥有了一个真正可用的生产网站！

访问 `https://yourdomain.com` 查看你的 KYWC 3D班网！