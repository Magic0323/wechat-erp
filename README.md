# WeChat ERP

微信电商 ERP 系统 — 商品管理 + 多租户 + 对接订单解析器。

## 功能

- **多租户** — 注册即创建独立店铺，数据完全隔离
- **商品管理** — 货号、名称、颜色、单价、库存 CRUD
- **库存管理** — 入库/出库记录，库存自动更新
- **客户价格** — 不同客户设置不同价格
- **对接解析器** — 提供公开 lookup API，[wechat-order-parser](https://github.com/Magic0323/wechat-order-parser) 解析后自动匹配单价
- **React 前端** — 现代化 SPA 界面，支持搜索、分页、弹窗编辑

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 18 + Vite + React Router |
| 后端 | Express + sql.js (SQLite WASM) |
| 认证 | JWT (jsonwebtoken) |

## 快速开始

### 1. 启动后端

```bash
cd server
npm install
npm start
```

后端运行在 `http://localhost:3001`。

### 2. 启动前端

```bash
cd client
npm install
npm run dev
```

前端运行在 `http://localhost:5173`，自动代理 API 请求到后端。

### 3. 使用

1. 浏览器打开 `http://localhost:5173`
2. 注册账号（会自动创建你的租户/店铺）
3. 添加商品信息（货号、名称、颜色、单价）
4. 可选：设置客户专属价格

## 对接 wechat-order-parser

ERP 启动后，wechat-order-parser 解析订单时会自动调用 ERP 的 lookup API 匹配单价。

默认连接 `http://127.0.0.1:3001`，可通过环境变量修改：

```bash
ERP_URL=http://your-server:3001 node src/server.js
```

## API 文档

### 认证
| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /api/auth/register | 注册（自动创建租户） |
| POST | /api/auth/login | 登录，返回 JWT |
| GET | /api/auth/me | 当前用户信息 |

### 商品
| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/products | 列表（分页+搜索） |
| POST | /api/products | 新增 |
| PUT | /api/products/:id | 编辑 |
| DELETE | /api/products/:id | 删除 |
| POST | /api/products/import | 批量导入 |
| GET | /api/products/lookup?code=xxx | 公开查询（无需认证） |

### 库存
| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/stock?product_id=xxx | 库存变动记录 |
| POST | /api/stock | 入库/出库 |

### 客户价格
| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/customer-prices?product_id=xxx | 客户价格列表 |
| POST | /api/customer-prices | 设置客户价格 |
| DELETE | /api/customer-prices/:id | 删除 |

## 项目结构

```
├── server/                  # Express 后端
│   ├── index.js             # 入口
│   ├── db.js                # SQLite 初始化 + 迁移
│   ├── auth.js              # JWT 中间件
│   └── routes/
│       ├── auth.js          # 认证路由
│       ├── products.js      # 商品 CRUD
│       ├── stock.js         # 库存管理
│       └── customer-prices.js  # 客户价格
├── client/                  # React 前端
│   ├── src/
│   │   ├── App.jsx          # 路由配置
│   │   ├── AuthContext.jsx  # 登录状态管理
│   │   ├── api.js           # API 封装
│   │   ├── pages/           # 页面组件
│   │   └── components/      # 通用组件
│   └── vite.config.js       # Vite 配置（含 API 代理）
└── README.md
```

## License

MIT