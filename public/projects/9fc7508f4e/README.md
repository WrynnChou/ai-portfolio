# 北海道跨年之旅

面向 2026–2027 跨年旅程的手机随行助手。涵盖五天行程、酒店与预算、出行清单、汇率、天气、旅行攻略和 Vlog 拍摄计划。支持添加到主屏与离线查阅。

## 文件与维护

| 文件 | 用途 |
| --- | --- |
| [index.html](index.html) | 演示入口，加载相对路径下的脚本、样式和 PWA 配置 |
| [assets/](assets/) | React、TypeScript、Vite 和 Tailwind CSS 项目的编译产物 |
| [manifest.webmanifest](manifest.webmanifest)、[sw.js](sw.js) | PWA 安装配置、离线缓存和更新策略 |
| [images/](images/)、[audio/](audio/)、[icons/](icons/) | 页面素材、日语短语音频和安装图标 |

当前仓库提交的是部署版本，可编辑的 React/TypeScript 源码及其构建配置尚未归档。后续拿到源项目后，将源码归档到 `projects/hokkaido-trip/`，记录构建命令，再更新此目录中的完整部署产物。

在仓库根目录启动 `npm run dev`，访问终端给出的本地地址下的 `/projects/9fc7508f4e/index.html`。更新资源时检查 PWA 缓存版本，并保持演示路径及 Service Worker 作用域稳定。
