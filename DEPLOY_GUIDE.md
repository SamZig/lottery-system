# 🎉 智慧班级抽奖系统 - 部署指南

## 前置准备

1. **GitHub账号** - 如果没有，去 https://github.com 注册
2. **腾讯云EdgeOne Pages账号** - https://console.cloud.tencent.com/edgeone/pages

---

## 第一步：推送代码到GitHub

### 1.1 创建GitHub仓库

1. 打开 https://github.com/new
2. 仓库名称填写 `lottery-system`（或其他名称）
3. 选择 **Private**（私有）或 **Public**（公开）
4. 点击「Create repository」

### 1.2 初始化本地Git并推送

```bash
# 进入项目目录
cd "C:\Users\Administrator\WorkBuddy\20260427230032"

# 添加远程仓库（把 YOUR_USERNAME 换成你的GitHub用户名）
git remote add origin https://github.com/YOUR_USERNAME/lottery-system.git

# 提交所有文件
git add .
git commit -m "feat: 智慧班级抽奖系统 - UI优化完成"

# 推送到GitHub
git push -u origin master
```

---

## 第二步：在EdgeOne Pages创建项目

### 2.1 连接GitHub仓库

1. 打开 https://console.cloud.tencent.com/edgeone/pages
2. 点击「创建项目」
3. 选择「从GitHub导入」
4. 授权GitHub账号
5. 选择刚才创建的仓库 `lottery-system`

### 2.2 配置构建

构建配置保持**默认**：
- 构建命令留空
- 输出目录填写 `.`（当前目录）
- 不需要构建步骤（纯HTML+JS）

### 2.3 点击「立即部署」

---

## 第三步：配置KV存储

### 3.1 创建KV命名空间

1. 在EdgeOne Pages控制台左侧菜单找到「KV存储」
2. 点击「立即申请」开通服务
3. 创建命名空间，名称填写 `lottery-kv`

### 3.2 绑定到项目

1. 进入刚才创建的项目
2. 找到「KV存储绑定」
3. 添加绑定：
   - **变量名**：`LOTTERY_KV`
   - **命名空间**：选择刚创建的 `lottery-kv`

---

## 第四步：验证部署

1. 访问分配给你的域名（如 `xxxx.edgeone.app`）
2. 点击「📝 管理名单」导入几个姓名
3. 点击「🎲 开始抽奖」
4. 打开「📊 历史记录」
5. 如果显示「☁️ 云端存储已连接」✅ 说明配置成功！

---

## 故障排除

| 问题 | 解决方案 |
|------|----------|
| 推送失败 | 检查GitHub用户名和仓库名是否正确 |
| KV绑定失败 | 确保变量名填写的是 `LOTTERY_KV` |
| 云端存储未连接 | 检查KV命名空间是否正确绑定到项目 |

---

## 自定义域名（可选）

在项目设置中可以绑定自己的域名，需配置DNS解析到EdgeOne提供的CNAME记录。
