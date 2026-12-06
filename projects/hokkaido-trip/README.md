# 北海道跨年之旅

为 2026–2027 年跨年旅行制作的手机随行助手。项目包含五天行程、酒店和预订记录、预算换算、出行清单、天气、旅行攻略、Vlog 拍摄计划和日语应急音频。

[打开现有演示](https://wrynnchou.github.io/ai-portfolio/projects/9fc7508f4e/index.html)

## 源码与运行

使用 React、TypeScript、Vite 和 Tailwind CSS。这个目录归档自原项目工作区，可独立构建。

| 路径 | 用途 |
| --- | --- |
| [src/App.tsx](src/App.tsx)、[src/pages/](src/pages/) | 路由、各功能页和行程入口 |
| [src/data/](src/data/) | 行程、景点详情、酒店、应急和拍摄资料 |
| [src/sections/](src/sections/) | 预算、天气、预订追踪和清单等页面模块 |
| [public/](public/) | 图片、日语音频、PWA 清单和离线 Worker |
| [scripts/fetch-detail-images.py](scripts/fetch-detail-images.py) | 可选的景点图片更新脚本，依赖 Pillow |

在本目录运行：

```sh
npm ci
npm run dev
```

用 `npm run build` 生成 `dist/`，再用 `npm run preview` 检查生产版本。页面使用 HashRouter，所以手机分享子页时可以保留 `#/days` 等片段。图片、音频和 Worker 都使用相对地址，以便继续部署在同一个 GitHub Pages 子目录。

## 维护与发布

1. 更新行程时同步核对 `src/data/` 下的景点详情、导航来源与对应素材。清单、预订备注和收藏保存在当前浏览器，公开数据文件只放可公开内容。
2. 运行 `npm run build`，验证手机行程页、攻略图、日语音频、PWA 安装与离线重开。离线应用骨架会预缓存，外部天气和地图仍需联网。修改 Worker 的缓存内容时更新 `cacheName` 版本。
3. 验证通过后，把 `dist/` 里的完整生成文件同步到 [现有演示目录](../../public/projects/9fc7508f4e/)，保留目录名和对外入口，并保留演示目录的 README。提交前检查新入口引用的 JS、CSS、图片与 Worker 都存在，避免旧构建资产混入。

此次归档保留现有演示版本。作品集根目录的构建负责发布已提交的演示文件；需要上线源代码更新时，按上面的步骤重新构建并同步。
