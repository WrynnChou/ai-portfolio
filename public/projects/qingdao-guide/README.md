# 青岛慢游

面向家庭旅行的手机网页。按周五抵达至次周四返程组织七天行程，另外提供餐馆与周边备选。周二的青岛市博物馆和周三的石老人海岸有大字行程图、司机地址和地图入口，方便长辈独立查阅。

[在线体验](https://wrynnchou.github.io/ai-portfolio/projects/qingdao-guide/index.html)

## 源码与资源

| 文件 | 用途 |
| --- | --- |
| [index.html](index.html) | 七天行程、餐馆、周边与摄影出处。用页面片段 ID 支持按天分享。 |
| [style.css](style.css) | 手机排版、大字行程与底部标签导航。 |
| [app.js](app.js) | 同步页面标题、焦点与标签选中状态，并注册 Service Worker。 |
| [manifest.webmanifest](manifest.webmanifest)、[sw.js](sw.js) | 安装元数据与离线缓存。缓存按部署路径隔离。 |
| [tuesday-guide.png](tuesday-guide.png)、[wednesday-guide.png](wednesday-guide.png) | 可展开和分享的大字版。图内导航二维码对应公开地点。 |

原生 HTML、CSS 和 JavaScript，项目无需安装依赖或单独构建。可直接打开 `index.html` 浏览，或在作品集仓库根目录运行 `npm ci` 和 `npm run dev`，再访问本地服务的 `/projects/qingdao-guide/index.html`。作品集构建会复制此目录到 GitHub Pages。

## 更新与验证

- 修改日程时同步检查网页版和对应大字图。已有的 `#solo` 和 `#wednesday` 是可分享入口，保留其 ID。
- 更新离线文件时同步维护 `sw.js` 的预缓存清单和版本。用 HTTPS 或 localhost 首次联网加载，待 Service Worker 安装后切换离线，重新打开行程并展开大字图。
- 外部摄影、导航及门店详情需要联网。摄影作者和许可见页面的「参考与摄影」及各图注。营业信息、价格和路程估算沿用原行程资料，可按行前核对结果更新。
