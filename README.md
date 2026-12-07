# 忆刻 · 记忆训练室

一间安静的记忆训练室：12 种短练习，分成 4 类能力，每天一组，五分钟。

纯静态网页，无后端、无账号、无依赖。所有记录只保存在你自己浏览器的 localStorage 里。

> 在线体验：<https://blackcat-guo.github.io/yike/>  
> 单文件版：`dist/忆刻.html` 双击即用，也可以拷到手机里离线打开。

---

## 功能

### 12 种练习，4 类能力

| 类别 | 练习 | 练什么 |
| --- | --- | --- |
| 工作记忆 | 数字回响 | 记住逐渐变长的数字序列 |
| 工作记忆 | 数字倒流 | 倒着回忆数字序列 |
| 工作记忆 | 流转判断 | 当前刺激与上一步是否相同（N-back） |
| 视觉空间 | 序列光点 | 记住依次亮起的格子顺序 |
| 视觉空间 | 空间闪现 | 同时闪现的格子位置 |
| 视觉空间 | 成对记忆 | 翻牌配对 |
| 语言联想 | 词语迷雾 | 在干扰词中判断目标词是否出现过 |
| 语言联想 | 词对联想 | 记住词对，再完成配对 |
| 专注速度 | 舒尔特方格 | 按 1→25 顺序点击 |
| 专注速度 | 色彩迷阵 | 忽略字义、只判断文字颜色（Stroop） |
| 专注速度 | 反应闪击 | 看到信号立刻反应 |
| 专注速度 | 目光追踪 | 目光跟随移动目标 |

### 每日组合

每天从四类能力里各抽 1 项，固定成「今日组合」（同一天打开两次结果相同，由日期做种子）。走完会生成当天平均分，并计入连续天数。

### 训练页

- 按能力筛选，或者「随机练一项」
- 「今天最值得练的一项」推荐卡，附一句理由
- 每张卡片显示最佳成绩与练过次数

### 数据页

- **记忆指数**：四类能力的平均值
- **记忆指纹**：四类能力雷达图
- **练习日历**：最近 35 天，按当天练习量着色，点开看明细
- **分数走势**：可切换近 7 / 30 / 90 天
- **个人最佳**：每项练习各自的最好成绩
- **逐项明细**：点开任意一项，看最佳、近 6 次平均、最近记录，并可一键开练
- **最近练习**：跟随所选时间范围过滤
- **成就**：18 个，从「初次留痕」到「习惯成形」

### 设置与数据

- 外观：跟随系统 / 浅色 / 深色
- 音效、触感反馈、减少动态效果
- 导出备份 / 从备份恢复（JSON）
- 清空全部记录

### 适配

- 桌面：左侧导航 + 12 栏数据网格
- 手机：顶部状态 + 底部标签栏，弹层变为底部抽屉，安全区适配
- 深色主题完整覆盖，支持 `prefers-reduced-motion`
- 部分练习支持键盘操作

---

## 快速开始

直接用浏览器打开 `index.html` 即可（`file://` 也能正常运行，数据存在 localStorage）。

想用本地服务器：

```bash
cd yike
python3 -m http.server 4173
# 打开 http://127.0.0.1:4173
```

## 构建单文件版

把 CSS、JS、图标内联进一个 HTML，方便离线分发：

```bash
node build-single.js
# 输出 dist/忆刻.html
```

## 部署到 Cloudflare Pages（连接 GitHub）

仓库根目录就是站点根目录，没有依赖、没有构建步骤，连上 GitHub 就能发布，之后每次 `push` 自动重新部署。

1. 把仓库推到 GitHub（本仓库 `blackcat-guo/yike`，生产分支 `main`）。
2. 打开 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，授权并选中这个仓库。
3. 构建设置：
   - **Framework preset**：`None`
   - **Build command**：留空
   - **Build output directory**：`/`
4. **Save and Deploy**。完成后得到 `https://<项目名>.pages.dev`；之后向 `main` 推送会自动部署，其他分支和 PR 会各自生成预览地址。
5. 自定义域名：项目 → **Custom domains** → **Set up a domain**，域名也托管在 Cloudflare 时可一键完成。

仓库里的 `_headers` 会被 Pages 自动读取，用来加安全响应头（CSP、`nosniff`、`Referrer-Policy` 等）和缓存策略：入口页、`js/`、`css/` 每次都回源校验，图标缓存一天。站点本身不发任何网络请求，所以 CSP 的 `connect-src` 只放行同源。

想把单文件版作为线上产物也可以：Build command 填 `node build-single.js && mkdir -p out && cp "dist/忆刻.html" out/index.html`，Build output directory 填 `out`，这样线上只有一个 HTML 文件。

不想连 GitHub 时，也可以在本地直接上传：`npx wrangler pages deploy . --project-name yike`。

## 目录结构

```
yike/
├── index.html            # 页面骨架与 SVG 图标 sprite
├── manifest.webmanifest  # PWA 清单
├── _headers              # Cloudflare Pages 响应头（安全头 + 缓存）
├── css/main.css          # 全部样式（含深色与响应式）
├── js/
│   ├── data.js           # 练习元数据、词库、成就定义、每日组合
│   ├── store.js          # localStorage 状态、计分、统计
│   ├── ui.js             # 图标、弹层、提示、音效、彩纸
│   ├── games.js          # 12 种练习的交互与结算
│   └── app.js            # 路由、三个页面、设置、备份
├── assets/               # 应用图标
├── build-single.js       # 单文件打包脚本
└── dist/忆刻.html        # 构建产物
```

## 数据与隐私

- 所有数据保存在浏览器 `localStorage`，键名 `yike.memory.v1`
- 没有后端、没有账号、没有统计脚本，不会向任何服务器发送训练记录
- 换设备或清理浏览器数据前，先在「设置 → 导出备份」保存一份 JSON

## 技术细节

- 原生 HTML / CSS / JavaScript，无框架、无第三方运行时依赖
- SVG symbol sprite 做图标，Canvas 画完成彩纸
- 单文件构建脚本会内联全部资源，并移除 manifest / favicon 引用
- 分数统一归一化到 0–100；不同练习按各自口径比较（位数、步数、准确率、用时）

## 浏览器支持

现代 Chrome / Edge / Safari / Firefox 桌面与移动版。需要支持 CSS Grid、`backdrop-filter`、`svh` 单位。

## 许可

尚未指定开源许可。如需开源，可补充 `LICENSE`（例如 MIT）。
