# 低成本上线指南：Cloudflare + 香港轻量服务器

项目已配置为运行在一台 Linux 服务器上。Cloudflare 免费套餐负责 DNS、HTTPS 访问保护和海外 CDN；香港服务器负责 Next.js 页面和 API。这个组合不需要 ICP 备案，国内外通常都能访问。

> 中国大陆跨境网络会受运营商和监管影响，因此没有备案的境外站点无法承诺所有地区始终高速或可达。若以后需要稳定大陆加速，办理 ICP 备案后可接入腾讯云 EdgeOne 或阿里云 CDN。

## 购买与准备

1. 注册 Cloudflare 免费账号，购买一个 `.com` 域名。
2. 在腾讯云或阿里云购买香港轻量应用服务器：Ubuntu 24.04、至少 1 vCPU / 1 GB RAM。
3. 在服务器防火墙中只放行 TCP `22`、`80`、`443`；不要开放 `3000`。
4. 在 Cloudflare 添加域名，按提示将域名的名称服务器改为 Cloudflare 给出的两个地址。DNS 生效后，将 SSL/TLS 模式设为 **Full (strict)**。

## 首次部署

在自己的电脑上把项目推送到 GitHub，然后在服务器中执行：

```bash
git clone <你的 GitHub 仓库地址> isla-space
cd isla-space
cp .env.production.example .env.production
nano .env.production
# 将 example.com 改为你的域名，例如 isla.example.com
docker compose -f compose.production.yaml --env-file .env.production up -d --build
```

将 Cloudflare DNS 中的 `A` 记录设为你的服务器公网 IP，**先关闭橙色云朵代理（DNS only）**。Caddy 会自动申请 HTTPS 证书；首次部署后等一两分钟，确认能访问 `https://你的域名`，再开启橙色云朵代理。这样 Cloudflare 才会提供 CDN 和基础防护。

## 更新网站

```bash
cd isla-space
git pull
docker compose -f compose.production.yaml --env-file .env.production up -d --build
```

## 目前的功能边界

这次部署保证前端页面和只读内容 API 可以公开访问。当前登录、验证码、发布、点赞和本地图片选择只在访问者当前浏览器会话中生效，不会保存到服务器，也不是安全认证。要启用真实的多人留言、后台发布和图片长期保存，需要下一步接入 PostgreSQL、对象存储以及安全登录。
