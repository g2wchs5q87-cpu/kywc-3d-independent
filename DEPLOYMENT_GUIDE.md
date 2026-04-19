# KYWC 3D班網 - 獨立版本部署指南

## 概述

這是 KYWC 3D班網的獨立版本，已移除所有 Manus 系統依賴。你可以在任何支持 Node.js 的服務器上部署此應用。

## 系統要求

- **Node.js**: v18 或更高版本
- **npm/pnpm**: 用於依賴管理
- **MySQL/TiDB**: 用於數據庫
- **Firebase**: 用於認證
- **iDrive e2**: 用於存儲照片（S3 相容）

## 環境配置

### 1. 數據庫設置

```bash
# .env 文件
DATABASE_URL=mysql://user:password@localhost:3306/kywc_3d
```

### 2. Firebase 配置

在 Firebase Console 中建立項目，然後添加以下環境變數：

```bash
# 前端配置（client/.env）
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# 後端配置（.env）
FIREBASE_ADMIN_SDK_KEY='{"type":"service_account","project_id":"...","...":"..."}'
```

### 3. iDrive e2 配置

在 iDrive e2 中建立 bucket 和存取金鑰，然後添加以下環境變數：

```bash
# .env 文件
IDRIVE_E2_ENDPOINT=https://s3.idriveone.com
IDRIVE_E2_ACCESS_KEY_ID=your_access_key
IDRIVE_E2_SECRET_ACCESS_KEY=your_secret_key
IDRIVE_E2_BUCKET=your-bucket-name
```

**iDrive e2 設置步驟：**
1. 訪問 [iDrive e2](https://www.idriveone.com/e2)
2. 建立帳戶並登入
3. 建立新的 bucket
4. 在「Access Keys」中建立新的存取金鑰
5. 複製 Endpoint、Access Key ID 和 Secret Access Key

### 4. 其他配置

```bash
# .env 文件
NODE_ENV=production
JWT_SECRET=your_secret_key_for_sessions
VITE_APP_ID=your_app_id
```

## 安裝和運行

### 開發環境

```bash
# 安裝依賴
pnpm install

# 運行開發服務器
pnpm dev

# 訪問 http://localhost:3000
```

### 生產環境

```bash
# 安裝依賴
pnpm install

# 構建應用
pnpm build

# 啟動服務器
pnpm start
```

## 部署到雲平台

### Railway

```bash
# 連接 GitHub 倉庫
# 在 Railway 中建立新項目
# 添加環境變數
# 自動部署
```

### Render

```bash
# 連接 GitHub 倉庫
# 建立新 Web Service
# 設定構建命令: pnpm install && pnpm build
# 設定啟動命令: pnpm start
# 添加環境變數
```

### Vercel（前端）+ Railway/Render（後端）

```bash
# 前端部署到 Vercel
# 後端部署到 Railway/Render
# 配置 API 端點
```

## 數據庫遷移

```bash
# 生成遷移文件
pnpm drizzle-kit generate

# 執行遷移
pnpm drizzle-kit migrate
```

## 功能說明

### 公開頁面
- 首頁
- 最新公告
- 班級相冊
- 學習資源
- 班會幹事
- 學校資訊
- 考試資訊

### 認證功能
- Firebase 電郵/密碼登入
- 忘記密碼重置
- 登出

### 管理員功能
- 查看學生列表
- 建立/刪除學生帳號
- CSV 批量導入學生
- 上傳相冊照片到 iDrive e2
- 管理相冊

## 故障排除

### Firebase 認證失敗
- 檢查 Firebase API Key 是否正確
- 確保 Firebase 項目已啟用 Authentication 服務
- 檢查 CORS 設置

### iDrive e2 上傳失敗
- 檢查 iDrive e2 認證信息
- 確保 bucket 存在且可寫
- 檢查存取金鑰權限

### 數據庫連接失敗
- 檢查 DATABASE_URL 是否正確
- 確保數據庫服務正在運行
- 檢查防火牆設置

## 安全建議

1. **環境變數**: 使用 `.env` 文件，不要提交到 Git
2. **HTTPS**: 生產環境必須使用 HTTPS
3. **CORS**: 配置適當的 CORS 策略
4. **認證**: 定期更新 Firebase 安全規則
5. **備份**: 定期備份數據庫

## 支持

如有問題，請檢查以下文件：
- `server/firebase.ts` - Firebase 配置
- `server/storage.ts` - iDrive e2 存儲配置
- `server/_core/env.ts` - 環境變數
