# KYWC 3D班網 - 獨立版本

[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

KYWC 3D班網的獨立版本，移除所有 Manus 系統依賴，可以在任何支持 Node.js 的服務器上部署。

## ✨ 功能特色

- 🔐 **Firebase 認證** - 安全的用戶認證系統
- 📸 **相簿管理** - 上傳和管理班級照片
- 📢 **公告系統** - 發布和管理學校公告
- 👥 **用戶管理** - 管理學生和教師帳戶
- 🎨 **現代化 UI** - 基於 React 和 Tailwind CSS
- 📱 **響應式設計** - 支持桌面和移動設備

## 🚀 快速開始

### 環境要求

- **Node.js**: v18 或更高版本
- **npm/pnpm**: 包管理器
- **MySQL/TiDB**: 數據庫
- **Firebase**: 認證服務
- **iDrive e2**: 文件存儲

### 安裝步驟

1. **克隆項目**
   ```bash
   git clone https://github.com/your-username/kywc-3d-independent.git
   cd kywc-3d-independent
   ```

2. **安裝依賴**
   ```bash
   pnpm install
   ```

3. **環境配置**
   ```bash
   cp .env.example .env
   # 編輯 .env 文件，填入你的配置
   ```

4. **檢查環境變數**
   ```bash
   pnpm run check-env
   ```

5. **數據庫設置**
   ```bash
   pnpm run db:push
   ```

6. **啟動開發服務器**
   ```bash
   pnpm dev
   ```

7. **訪問應用**
   - 前端: http://localhost:5173
   - 後端 API: http://localhost:3000

## 📋 環境變數

詳見 [部署指南](./DEPLOYMENT_GUIDE.md) 或複製 `.env.example` 並根據註釋填入實際值。

### 必需變數
- `DATABASE_URL` - MySQL 數據庫連接字符串
- `JWT_SECRET` - Session 加密密鑰
- `FIREBASE_ADMIN_SDK_KEY` - Firebase 管理員 SDK 密鑰
- `VITE_FIREBASE_*` - Firebase 前端配置

### 可選變數
- `VITE_ANALYTICS_*` - 分析追蹤配置
- `OAUTH_SERVER_URL` - 外部 OAuth 服務器

## 🏗️ 項目結構

```
kywc-3d-independent/
├── client/                 # 前端 React 應用
│   ├── src/
│   │   ├── components/     # UI 組件
│   │   ├── pages/         # 頁面組件
│   │   └── __tests__/     # 前端測試
├── server/                 # 後端 Node.js 應用
│   ├── _core/             # 核心模塊
│   ├── routers/           # API 路由
│   └── *.test.ts          # 後端測試
├── shared/                 # 共享類型定義
├── drizzle/                # 數據庫模式和遷移
└── dist/                   # 構建輸出
```

## 🧪 測試

```bash
# 運行所有測試
pnpm test

# 運行特定測試
pnpm test firebase.test.ts

# 類型檢查
pnpm check
```

## 🚢 部署

### 開發環境
```bash
pnpm dev
```

### 生產環境
```bash
pnpm build
pnpm start
```

詳見 [部署指南](./DEPLOYMENT_GUIDE.md) 了解雲平台部署選項。

## 🔒 安全注意事項

- 🔑 **永遠不要** 將 `.env` 文件提交到版本控制系統
- 🔐 **定期輪換** API 密鑰和數據庫密碼
- 🛡️ **使用強密碼** 作為 JWT 和 Cookie 密鑰
- 📊 **監控日誌** 以檢測異常活動

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

1. Fork 此項目
2. 創建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 📄 許可證

本項目採用 MIT 許可證 - 詳見 [LICENSE](LICENSE) 文件

## 🙏 致謝

- [React](https://reactjs.org/) - 前端框架
- [Firebase](https://firebase.google.com/) - 認證和數據庫
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [tRPC](https://trpc.io/) - 類型安全的 API
- [Drizzle ORM](https://orm.drizzle.team/) - 數據庫 ORM

---

**KYWC 3D班** © 2024. 由學生為學生打造。