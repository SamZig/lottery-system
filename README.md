# 🎉 智慧班级抽奖系统

> 面向教师用户的班级随机点名、活动抽奖系统  
> 使用 **EdgeOne Pages Edge Functions + KV Storage** 实现全栈功能

## ✨ 功能特性

### 🎰 核心功能
- 名字滚动抽奖，支持 1-10 人同时抽取
- 三档速度调节（慢/中/快）
- 大号开始/停止按钮，适合投影操作
- 键盘快捷键：空格开始/停止，F 键全屏

### 📊 全栈功能（Edge Functions + KV Storage）
- 抽奖完成后自动将中奖信息写入 KV Storage
- 「历史记录」弹窗展示所有抽奖记录
- 按活动名称筛选历史记录
- 本地存储持久化（KV 不可用时优雅降级）
- 离线记录自动同步（KV 恢复后自动上传未同步记录）

### 🎨 视觉体验
- 渐变蓝紫色主题 + 明亮点缀色
- 漂浮星星/气球粒子背景
- 中奖瞬间：庆祝音效 + 金色光芒 + 彩纸飘落
- 鼠标点击爱心/星星特效
- 日夜主题自动切换

### 🛠️ 名单管理
- 粘贴导入名单（一行一个姓名，最多 500 人）
- 手动逐个添加
- 名单本地存储，刷新不丢失
- 导出/导入名单为 TXT 文件
- 活动名称可自定义

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | HTML5 + CSS3 + 原生 JavaScript |
| 后端 | EdgeOne Pages Edge Functions |
| 存储 | EdgeOne Pages KV Storage |
| API | RESTful（GET/POST/DELETE /api/records） |
| 音效 | Web Audio API |
| 动画 | CSS3 Animations + Canvas |

## 📁 项目结构

```
├── index.html                          # 前端主页面（含所有 CSS + JS）
├── edge-functions/
│   └── api/
│       └── records/
│           └── index.js                # Edge Functions API
└── README.md                           # 本文档
```

## 🚀 部署步骤

### 1. 推送代码到 GitHub

```bash
git init
git add .
git commit -m "feat: 智慧班级抽奖系统"
git remote add origin <your-github-repo>
git push -u origin main
```

### 2. 在 EdgeOne Pages 创建项目

1. 登录 [EdgeOne Pages 控制台](https://console.cloud.tencent.com/edgeone/pages)
2. 点击「创建项目」
3. 关联 GitHub 仓库
4. 构建配置保持默认（无需构建步骤）
5. 完成自动部署

### 3. 配置 KV Storage

1. 进入 EdgeOne Pages 控制台 → **KV 存储**
2. 点击「立即申请」开通账户
3. 创建命名空间，名称如 `lottery-kv`
4. 进入项目详情 → **KV 存储** → 绑定命名空间
5. ⚠️ **变量名必须填写 `LOTTERY_KV`**（与代码中保持一致）

### 4. 验证部署

访问网站后：
1. 点击「📝 管理名单」导入一些姓名
2. 点击「🎲 开始抽奖」→「✋ 停！」
3. 点击「📊 历史记录」，看到「☁️ 云端存储已连接」即配置成功

## 📡 API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| `GET` | `/api/records` | 获取所有记录（支持 `?activity=xxx` 筛选） |
| `POST` | `/api/records` | 新增记录（body: `{name, time, activity}`） |
| `DELETE` | `/api/records` | 清空所有记录 |
| `OPTIONS` | `/api/records` | CORS 预检请求 |

### 请求示例

```bash
# 获取所有记录
curl https://your-domain.com/api/records

# 按活动筛选
curl https://your-domain.com/api/records?activity=六一儿童节抽奖

# 新增记录
curl -X POST https://your-domain.com/api/records \
  -H "Content-Type: application/json" \
  -d '{"name":"张三","time":"2026-04-28T00:00:00.000Z","activity":"班级活动抽奖"}'

# 清空记录
curl -X DELETE https://your-domain.com/api/records
```

### 响应格式

```json
{
  "success": true,
  "total": 1,
  "records": [
    {
      "id": "record_1745798400000_abc123",
      "name": "张三",
      "time": "2026-04-28T00:00:00.000Z",
      "activity": "班级活动抽奖"
    }
  ],
  "activities": ["班级活动抽奖"]
}
```

## 📄 开源协议

MIT License
