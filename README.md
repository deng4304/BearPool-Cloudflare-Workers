# 双熊台球 · Cloudflare Workers 联机版

这是完整的 Workers 工程。网页在 public，联机逻辑在 src/worker.js。所有球局都由 Cloudflare Durable Objects 管理，无需连接 Windows 或 Linux 上的游戏服务。

## 发布

1. 解压到独立目录，安装 Node.js 24（含 npm）。打开 wrangler.jsonc，检查 name 字段。若账号已有名为 bear-pool-game 的其他项目，请先改为未用过的英文名称，以免覆盖。
2. Windows 用户双击 deploy.cmd，按提示用浏览器登录并授权 Cloudflare，等待控制台打印访问网址。脚本会先安装锁定版本的依赖并运行打包预检。
3. 也可以在解压目录中依次执行以下命令。已经运行脚本的用户无需重复执行。

```sh
npm ci
npm run check
npx wrangler login
npm run deploy
```

首次发布时按 Cloudflare 提示选择账号和设置 workers.dev 子域名。部署使用 wrangler.jsonc 中的 ROOMS 绑定和 v1 迁移自动创建 SQLite 支持的 Durable Object，无需单独创建 D1 或 KV。后续更新保留类名和迁移记录。

## 验证

- 运行 npm run dev 可以先在本机试用。手机扫码联机时请使用部署后输出的 HTTPS 网址。
- 一台设备点击「好友对战」并创建房间。另一台设备扫码、打开邀请链接，或在同一游戏站点输入六位房号。
- 进房后先由蜜糖开球。用原标签页刷新可以恢复座位。两位玩家中任一人退出房间会关闭该房间。最后一次加入、击球或重开一小时后，房间自动过期。
- 同屏模式可直接在一个浏览器中轮流出杆。自选头像只保存在当前浏览器中。

## 运维

这是公开游戏页面。获得有效房号的人可以占用空位，请私下分享邀请链接。未设置账号登录或全站访问密码。WebSocket 用于通知，连接中断时会自动重试并通过 HTTP 同步。浏览器没有远程关服权限。

仅生成工程或运行打包预检不会发布。实际部署后的请求、存储和计算计入你的 Cloudflare 账户用量。可在 Cloudflare 控制台查看该 Worker 和 Durable Objects 的用量。

- [Workers 静态资源](https://developers.cloudflare.com/workers/static-assets/)
- [Durable Objects 创建与部署](https://developers.cloudflare.com/durable-objects/get-started/)
- [Durable Objects 用量说明](https://developers.cloudflare.com/durable-objects/platform/pricing/)

二维码组件的许可见 public/LICENSE-QR.txt。
