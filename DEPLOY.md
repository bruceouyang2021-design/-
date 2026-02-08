# SleepZen 部署指南（Supabase + 前端托管）

Supabase 提供**数据库和认证**（后端），前端需要单独部署到静态托管。按下面步骤即可完成「在 Supabase 上搭好后端 + 把前端部署上线」。

---

## 一、在 Supabase 上创建并配置项目（后端）

### 1. 创建项目

1. 打开 [https://supabase.com](https://supabase.com) 并登录。
2. 点击 **New project**，选择组织后：
   - **Name**：例如 `sleepzen`
   - **Database Password**：设一个强密码并保存好（用于直接连数据库，可选）。
   - **Region**：选离用户近的（如 `Northeast Asia (Tokyo)`）。
3. 等待项目创建完成（约 1～2 分钟）。

### 2. 获取 API 信息（给前端用）

1. 在项目里打开 **Settings**（左下）→ **API**。
2. 记下：
   - **Project URL**（例如 `https://xxxxx.supabase.co`）→ 用作前端的 `VITE_SUPABASE_URL`。
   - **anon public** key（一长串）→ 用作前端的 `VITE_SUPABASE_ANON_KEY`。

### 3. 初始化数据库（建表 + RLS）

1. 打开 **SQL Editor**。
2. 新建查询，把项目里的 **`supabase/schema.sql`** 全部复制进去。
3. 点击 **Run** 执行。
4. 若无报错，表、RLS、触发器和徽章种子数据都会建好。

### 4. 认证设置（可选）

- 在 **Authentication** → **Providers** 里可调整「邮箱/密码」等。
- 若不需要邮箱验证：**Authentication** → **Settings** 里可关闭 **Enable email confirmations**，这样注册后可直接登录。

到此，Supabase 上的「后端」就绪，前端只要用上面的 URL 和 anon key 即可连接。

---

## 二、部署前端（推荐：Vercel）

前端是 Vite + React 的静态站点，部署到 **Vercel** 最简单（免费、自动从 Git 构建）。

### 1. 代码推到 GitHub

在项目根目录执行（如尚未初始化 Git）：

```bash
git init
git add .
git commit -m "Initial commit"
```

在 [GitHub](https://github.com/new) 新建仓库（例如 `sleepzen`），然后：

```bash
git remote add origin https://github.com/你的用户名/sleepzen.git
git branch -M main
git push -u origin main
```

### 2. 用 Vercel 导入项目

1. 打开 [https://vercel.com](https://vercel.com) 并登录（可用 GitHub 账号）。
2. 点击 **Add New** → **Project**。
3. 选择刚推送的 **sleepzen** 仓库，点 **Import**。
4. 在 **Configure Project** 里：
   - **Framework Preset**：选 **Vite**（一般会自动识别）。
   - **Root Directory**：保持默认（`.`）。
   - **Build Command**：`npm run build`（默认即可）。
   - **Output Directory**：`dist`（默认即可）。

### 3. 配置环境变量（重要）

在 **Environment Variables** 里添加两条（Production / Preview 都可勾选）：

| Name | Value |
|------|--------|
| `VITE_SUPABASE_URL` | 你的 Project URL（如 `https://xxxxx.supabase.co`） |
| `VITE_SUPABASE_ANON_KEY` | 你的 anon public key |

然后点击 **Deploy**。构建完成后会得到一个 `https://xxx.vercel.app` 的地址，打开即可使用 SleepZen，并已连上 Supabase。

---

## 三、其他部署方式（Netlify / 手动）

### Netlify

1. 在 [Netlify](https://www.netlify.com) 用 GitHub 登录，**Add new site** → **Import an existing project**，选仓库。
2. 构建设置：
   - **Build command**：`npm run build`
   - **Publish directory**：`dist`
3. **Site settings** → **Environment variables** 里添加 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_ANON_KEY`。
4. 部署即可。

### 手动上传 dist（任意静态托管）

在本地执行：

```bash
npm run build
```

把生成的 **`dist`** 目录里的全部文件上传到任意静态托管（如 Cloudflare Pages、GitHub Pages、自己的 Nginx 等）。  
在托管平台配置环境变量时，若平台不支持构建时注入，可考虑在部署前用本地的 `.env.production` 写死生产环境用的 `VITE_SUPABASE_*`（注意不要将含密钥的 `.env.production` 提交到公开仓库）。

---

## 四、部署后检查

1. 打开部署好的前端地址，应能看到登录页。
2. 点击「立即注册」，用邮箱和密码注册一个账号。
3. 若 Supabase 未开启邮箱确认，注册后应直接进入首页；若开启了，需先到邮箱点确认链接再登录。
4. 在首页可修改习惯、在「我的」看等级和徽章，数据都会保存在 Supabase 里。

---

## 五、小结

| 步骤 | 说明 |
|------|------|
| Supabase 创建项目 | 在 supabase.com 新建项目，记下 **Project URL** 和 **anon key** |
| 执行 schema | 在 SQL Editor 中运行 **`supabase/schema.sql`** |
| 前端部署 | 代码推 GitHub → Vercel/Netlify 导入 → 配置 **VITE_SUPABASE_URL**、**VITE_SUPABASE_ANON_KEY** → 部署 |

这样就是「在 Supabase 上搭好后端 + 把前端部署上线」的完整流程；Supabase 只负责数据库与认证，前端由 Vercel/Netlify 等托管。
