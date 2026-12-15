# Preen Helper

连接 **DLsite**、**South-Plus** 与本地 **Preen** 同人音声媒体库的浏览器油猴脚本。

## 安装脚本

需要先在浏览器安装 [Tampermonkey](https://www.tampermonkey.net/) 等用户脚本管理器，打开以下链接即可直接安装并支持自动更新：

- **jsDelivr CDN（推荐）**：`https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.user.js`
- **GitHub Raw（备用）**：`https://raw.githubusercontent.com/Clementine33/preen-helper/release/preen-helper.user.js`

## 核心功能

- **DLsite 作品页**：
  - 悬浮气泡展示 Preen 收录状态（已持有 / 同链持有 / 未收录 / 离线）与 ASMR.one 探测状态
  - 多译版/父级作品支持在面板上方切换目标版本，一键联动搜索 South-Plus、复制 RJ 号与探测/打开 ASMR.one
  - 解除标题复制限制，可选自动将繁体中文译版占位标题替换为真实繁体标题
- **South-Plus**：
  - 自动识别帖子标题与正文中的 6/8 位 `RJ` 编号，悬停展示自适应视口的作品信息卡片
  - 卡片展示 Preen 持有状态、评分与首个所属媒体库、4:3 封面（支持 SFW 模糊开关）、原始社团名、声优/标签及贪心中日版本链
  - 支持在面板 `RJ 快查` 页签手动输入 RJ 号联动查询 Preen 与 DLsite
- **油猴菜单**：支持通过 Tampermonkey 扩展菜单“打开设置”快速配置 Preen 地址、Bearer Token 与默认镜像站（镜像站间搜索依赖对应域名下已登录的 Cookie）。

## 本地开发与构建

项目通过 `mise.toml` 固定 Node.js（26）与 pnpm（`12.29.0`），首次检出可执行 `mise trust && mise install`：

```bash
pnpm install
pnpm dev
pnpm lint && pnpm build
```

构建产物位于 `dist/preen-helper.user.js` 与 `dist/preen-helper.meta.js`，可直接导入 Tampermonkey 安装使用。

## 发布版本

推送 `v*` 标签后会自动触发 [.github/workflows/release.yml](.github/workflows/release.yml) 构建脚本、更新 `release` 分支、刷新 jsDelivr 缓存并创建 GitHub Release：

```bash
pnpm version <x.y.z> && git push origin main --follow-tags
```

## 相关文档

- [AGENTS.md](AGENTS.md) — 开发规范、工作流与约束清单
- [GLOSSARY.md](GLOSSARY.md) — 领域词汇表
- [docs/architecture.md](docs/architecture.md) — 子系统接口、缓存策略与站点适配说明
