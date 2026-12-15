# Preen Helper

连接 **DLsite**、**South-Plus** 与本地 **Preen** 同人音声媒体库的浏览器油猴脚本。

## 安装脚本

需要先在浏览器安装 [Tampermonkey](https://www.tampermonkey.net/) 等用户脚本管理器，打开以下链接即可直接安装并支持自动更新：

- **jsDelivr CDN（推荐）**：[Mirror](https://cdn.jsdelivr.net/gh/Clementine33/preen-helper@release/preen-helper.user.js)
- **GitHub Raw（备用）**：[Raw](https://raw.githubusercontent.com/Clementine33/preen-helper/release/preen-helper.user.js)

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

## 鸣谢

本项目的部分思路与交互设计参考了以下优秀脚本，感谢原作者的分享：

- [IceFoxy062/VoiceLinks-Extend](https://github.com/IceFoxy062/VoiceLinks-Extend) — 参考了其 RJ 编号识别、作品悬浮预览与多站联动交互设计
- [nideii / DLSite page search](https://gist.github.com/nideii/e28876549ac60a0d1cb3693e4cadcf88) — 参考了其 DLsite 作品页搜索联动思路

## 开源协议

本项目基于 [GNU General Public License v3.0 (GPL-3.0)](LICENSE) 协议开源。
