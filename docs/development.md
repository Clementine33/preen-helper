# 开发与发布

## 本地开发与构建

项目通过 `mise.toml` 固定 Node.js（26）与 pnpm（`12.29.0`），首次检出可执行 `mise trust && mise install`：

```bash
pnpm install
pnpm dev
pnpm lint && pnpm build
```

构建产物位于 `dist/preen-helper.user.js` 与 `dist/preen-helper.meta.js`，可直接导入 Tampermonkey 安装使用。

## 发布版本

推送 `v*` 标签后会自动触发 [.github/workflows/release.yml](../.github/workflows/release.yml) 构建脚本、更新 `release` 分支、刷新 jsDelivr 缓存并创建 GitHub Release：

```bash
pnpm version <x.y.z> && git push origin main --follow-tags
```

## 相关文档

- [AGENTS.md](../AGENTS.md) — 开发规范、工作流与约束清单
- [GLOSSARY.md](../GLOSSARY.md) — 领域词汇表
- [architecture.md](architecture.md) — 子系统接口、缓存策略与站点适配说明
