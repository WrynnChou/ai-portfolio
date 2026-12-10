# 我的 AI 项目集

这是 WrynnChou 的 AI 协作项目集，集中记录项目的用途、代码、运行方式和上线版本。作品集首页按项目展示简介、功能和在线演示。

[打开在线作品集](https://wrynnchou.github.io/ai-portfolio/)

## 项目

| 项目 | 简介 | 项目目录 |
| --- | --- | --- |
| LOL 一键喊话 | 免 Python 的 Windows 桌面填词工具，10 组可编辑台词，只填入不自动发送 | [介绍与源码](projects/lol-quick-chat/) |
| 宽基资金观察 | 四个宽基指数、11 只 ETF 的净申赎与 AI 解读 | [介绍与源码](public/projects/etf-flow/) |
| 裂隙高塔 | 2D 横版高塔防守，逐层建造抵挡六波外星虫潮 | [介绍与源码](projects/rift-tower/) |
| 涨水的钟楼 | 带 AI 人物动作短片、双语字幕和英语主持配音的钟楼救援桌游，支持单人及组队 | [介绍与源码](projects/clocktower/) |
| 青岛慢游 | 面向手机的七天家庭旅行手册，含大字版行程和离线阅读 | [介绍与源码](public/projects/qingdao-guide/) |
| 北海道跨年之旅 | 手机随行旅行助手，支持行程、预算和离线查阅 | [介绍与源码](projects/hokkaido-trip/) |
| 霓虹贪吃蛇 | 原生 JavaScript 和 Canvas 实现的闯关游戏 | [介绍与源码](public/projects/3fa7c2e91d/) |

## 本地运行

建议使用 Node.js 22 LTS。

```sh
npm ci
npm run dev
```

开发服务启动后，打开终端显示的本地地址。用 `npm run build` 生成发布版本，用 `npm run preview` 验证发布版本。GitHub Actions 在 `main` 更新后构建并部署到 GitHub Pages。

## 仓库结构

- `src/` 包含作品集网站，项目卡片集中配置在 [src/data/projects.ts](src/data/projects.ts)。
- `projects/` 存放需要独立构建的项目源码。
- `public/projects/` 按项目存放可直接展示的网页及其资源，已有路径是线上链接的一部分。
- `public/images/` 存放作品集卡片的封面。
- 新项目的目录、文档、注释与发布要求见 [项目接入准则](AGENTS.md)。
