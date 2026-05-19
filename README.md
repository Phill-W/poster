# Poster

一个基于 React + TypeScript + Go 的在线海报设计器。项目提供登录鉴权、画布编辑、图片上传、AI 生图、素材持久化、草稿自动恢复和 PNG 导出等能力，目标是做一个具备基础 Canva 类体验的 Web 端海报编辑工具。

## 项目概览

本项目采用前后端分离结构：

- `client`：React + Vite 前端编辑器
- `server`：Go + Gin 后端接口服务
- `OSS`：阿里云 OSS 私有素材存储
- `DashScope`：阿里云百炼 AI 文生图

用户登录后可以在画布中添加文本、形状和图片素材，对元素进行拖拽、缩放、旋转、图层调整、样式编辑和导出下载；上传图片和 AI 生成图片都会保存为当前用户素材；刷新页面或重新登录后，可以恢复当前用户的素材列表和最近一次编辑草稿。

## 核心功能

### 1. 用户与鉴权

- 用户注册、登录
- JWT 登录态持久化
- 路由守卫：未登录禁止访问编辑器
- 退出登录时清理本地 token、编辑器会话和本地草稿缓存

### 2. 画布编辑

- 文本、形状、图片元素添加
- 选中框、控制手柄、旋转手柄
- 元素拖拽、缩放、旋转
- 智能辅助线与吸附
- 右键图层菜单：上移一层、下移一层、置顶、置底
- 撤销 / 重做
- 画布缩放
- PNG 导出

### 3. 素材管理

- 本地图片上传到阿里云 OSS
- 我的上传 / AI 生成素材分组展示
- 素材元数据持久化到后端数据库
- 清空素材采用软删除，不物理删除 OSS 对象

### 4. AI 生图

- 支持接入阿里云百炼文生图模型
- 前端创建任务，后端调用模型接口并轮询结果
- 生成成功后自动转存到 OSS
- 前端展示当前生成状态、阶段文案和结果素材

### 5. 草稿恢复

- 自动保存当前编辑草稿
- 刷新页面后恢复画布内容、选中元素、缩放比例、滚动位置
- 图片元素恢复时重新签名，避免旧预览链接过期

## 技术栈

### 前端

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Zustand
- React Router
- Konva / react-konva

### 后端

- Go
- Gin
- GORM
- SQLite
- golang-jwt/jwt

### 云服务

- 阿里云 OSS
- 阿里云百炼 DashScope

## 目录结构

```text
poster/
├─ client/                     # React 前端
│  ├─ public/
│  ├─ src/
│  │  ├─ api/                  # 前端 API 封装
│  │  ├─ app/                  # 路由与应用入口
│  │  ├─ features/editor/      # 编辑器核心功能
│  │  └─ pages/                # 登录页 / 编辑器页 / 404
│  ├─ package.json
│  └─ vite.config.ts
├─ server/                     # Go 后端
│  ├─ internal/
│  │  ├─ auth/                 # JWT 中间件与认证
│  │  ├─ config/               # 环境变量配置
│  │  ├─ database/             # 数据库初始化
│  │  ├─ handlers/             # API 处理函数
│  │  ├─ models/               # GORM 模型
│  │  ├─ router/               # 路由注册
│  │  └─ services/             # OSS / AI / 草稿等服务
│  ├─ main.go
│  └─ go.mod
└─ README.md
```

## 本地开发

### 1. 启动后端

进入后端目录：

```powershell
cd C:\Users\Administrator\Desktop\go_workspace\home\wanyihang\week07\homework\poster\server
```

复制环境变量模板并填写真实值：

```powershell
Copy-Item .env.example .env
```

启动后端：

```powershell
go run .
```

默认监听：

- `http://localhost:8080`

健康检查接口：

- `GET /api/health`

### 2. 启动前端

进入前端目录：

```powershell
cd C:\Users\Administrator\Desktop\go_workspace\home\wanyihang\week07\homework\poster\client
```

安装依赖：

```powershell
npm install
```

启动开发服务器：

```powershell
npm run dev
```

默认访问地址：

- `http://localhost:5173`

说明：

- 前端开发环境通过 `vite.config.ts` 将 `/api` 代理到 `http://localhost:8080`
- OSS 直传不会走 Vite 代理，需要在 OSS 控制台正确配置 CORS

## 环境变量说明

后端读取 `server/.env`，未配置时部分字段会使用默认值。推荐直接从 `server/.env.example` 复制。

| 变量名 | 说明 | 默认值 / 示例 |
| --- | --- | --- |
| `PORT` | 后端端口 | `8080` |
| `DB_PATH` | SQLite 数据库路径 | `./data/poster.db` |
| `JWT_SECRET` | JWT 签名密钥 | `replace-with-your-own-secret` |
| `JWT_EXPIRE_HOURS` | Token 过期时间（小时） | `168` |
| `OSS_REGION` | OSS 地域 | `cn-beijing` |
| `OSS_BUCKET` | OSS Bucket 名称 | `image-gen1` |
| `OSS_UPLOAD_DIR` | 上传目录前缀 | `uploads/` |
| `OSS_ACCESS_KEY_ID` | OSS AccessKey ID | 留空，手动填写 |
| `OSS_ACCESS_KEY_SECRET` | OSS AccessKey Secret | 留空，手动填写 |
| `OSS_POLICY_EXPIRE_MINUTES` | OSS 上传策略有效期 | `10` |
| `OSS_PREVIEW_EXPIRE_MINUTES` | OSS 预览签名有效期 | `30` |
| `MAX_UPLOAD_MB` | 单文件上传大小上限 | `10` |
| `DASHSCOPE_API_KEY` | 百炼 API Key | 留空，手动填写 |
| `DASHSCOPE_BASE_URL` | 百炼 API 基础地址 | `https://dashscope.aliyuncs.com/api/v1` |
| `AI_POLL_INTERVAL_SECONDS` | AI 任务轮询间隔 | `3` |
| `AI_TASK_TIMEOUT_SECONDS` | AI 任务超时时间 | `180` |

## 已实现的主要接口

### 认证

- `POST /api/register`
- `POST /api/login`

### OSS

- `POST /api/oss/policy`
- `GET /api/oss/sign`

### AI

- `POST /api/ai/tasks`
- `GET /api/ai/tasks/:taskId`

### 素材

- `GET /api/assets/images`
- `POST /api/assets/images`
- `DELETE /api/assets/images`

### 草稿

- `GET /api/editor/draft`
- `PUT /api/editor/draft`
- `DELETE /api/editor/draft`

## 开发验证命令

前端构建：

```powershell
cd C:\Users\Administrator\Desktop\go_workspace\home\wanyihang\week07\homework\poster\client
npm run build
```

后端测试：

```powershell
cd C:\Users\Administrator\Desktop\go_workspace\home\wanyihang\week07\homework\poster\server
go test ./...
```

## OSS 配置说明

推荐采用以下策略：

- Bucket 保持私有
- 打开阻止公共访问
- 不给所有账号开放读写权限
- 前端通过后端获取表单上传策略后直传 OSS
- 前端预览私有图片时使用后端签发的短期签名 URL

这样做的好处是：

- 不会把 AccessKey 暴露到浏览器
- 未签名的 OSS 链接无法直接访问
- 即使素材链接过期，也可以重新签名恢复预览

## AI 生图说明

当前项目将 AI 生图设计为“后端代理 + 结果转存”模式：

1. 前端提交 prompt、模型、风格、比例等参数
2. 后端调用阿里云百炼接口创建任务
3. 对异步任务轮询状态，拿到结果图 URL
4. 下载结果图并转存到当前用户自己的 OSS 路径
5. 返回签名后的预览 URL 与 `ossKey`

这样可以避免直接依赖百炼临时图片地址，减少链接过期导致的素材失效问题。

## 安全检查结果

本次仓库检查重点关注了以下敏感信息：

- `.env` 文件
- `OSS_ACCESS_KEY_ID`
- `OSS_ACCESS_KEY_SECRET`
- `DASHSCOPE_API_KEY`
- `JWT_SECRET`
- 常见私钥 / Token / GitHub PAT / Slack Token 模式

检查结论：

- `server/.env` 已被 `.gitignore` 忽略
- `server/data/` 已被 `.gitignore` 忽略
- 仓库中未发现明显真实 OSS 密钥、DashScope Key、私钥或 GitHub Token
- 当前代码中出现的 `JWT_SECRET` 默认值仅用于本地开发兜底，不是生产环境真实密钥

仍然建议你在正式部署前再做两件事：

1. 将本地 `.env` 中的 `JWT_SECRET` 替换为强随机字符串
2. 只通过环境变量或部署平台密钥管理注入真实云服务凭证

## 当前已知说明

- 项目当前以“前后端分离开发模式”为主，前端开发期依赖 Vite 代理
- 如果要部署到单一服务入口，可以额外将 `client/dist` 交给静态服务或 Go 后端托管
- AI 能力依赖真实百炼 API Key；未配置时其余编辑器能力仍可正常开发和验证

## 后续可继续扩展的方向

- 多海报项目管理
- 模板中心
- 文本样式预设
- 图片滤镜和裁剪增强
- 团队协作与分享链接
- Docker / Docker Compose 一键启动

## License

仅用于学习、课程作业与个人作品展示。
