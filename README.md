# HTML 6.3 Astra Test

两个可离线打开的单文件 WebGL 场景页面，源码保存在仓库根目录，图片用于展示不同视角与渲染状态。

## 页面

| 文件 | 场景 | 打开方式 |
| --- | --- | --- |
| [`雨巷九龍_codex_gpt6.3astra.html`](./雨巷九龍_codex_gpt6.3astra.html) | 雨夜九龍街景，可拖曳环视、滚轮缩放，并提供雨声、机位、暂停和视角重置控制 | 直接用现代浏览器打开 |
| [`青凪渔港_codex_gpt6.3astra.html`](./青凪渔港_codex_gpt6.3astra.html) | 青凪漁港微缩场景，包含港口、渔船、村落、海面、水下剖面和天气动画 | 直接用现代浏览器打开 |

两个页面都把运行所需的 JavaScript 和样式内嵌在 HTML 中，适合离线预览；青凪页面内还保留了 Three.js 的许可证声明。

青凪渔港的原始构建材料也保存在 [`source/aonagi/`](./source/aonagi/)：包括 `src/` 模块、`build.mjs`、`package.json` 和锁定文件。构建脚本会把模块打包成仓库根目录的单文件 HTML。

九龙页面是单文件源码，没有额外的 JavaScript 构建工程；完整源码同时保存在 [`source/kowloon/雨巷九龍.html`](./source/kowloon/雨巷九龍.html)，与根目录页面逐字节一致。

## 预览图

| 文件 | 说明 |
| --- | --- |
| [`aonagi-release.png`](./aonagi-release.png) | 青凪渔港发布视角 |
| [`aonagi-roost.png`](./aonagi-roost.png) | 青凪渔港高处视角 |
| [`aonagi-zoom.png`](./aonagi-zoom.png) | 青凪渔港近景视角 |
| [`nobloom.jpg`](./nobloom.jpg) | 无泛光效果对比图 |
| [`vertical.jpg`](./vertical.jpg) | 竖向构图 |
| [`wide.jpg`](./wide.jpg) | 横向构图 |

![青凪渔港发布视角](./aonagi-release.png)

![青凪渔港近景](./aonagi-zoom.png)

![横向构图](./wide.jpg)

## 使用方式

1. 克隆仓库或下载源码。
2. 用现代浏览器直接打开任一 `.html` 文件。
3. 在画布上拖动旋转视角，使用滚轮缩放；页面内的按钮按各自的无障碍标签操作。

浏览器需要支持 Canvas、WebGL 和现代 JavaScript。页面不依赖网络请求；若浏览器限制 `file:///` 页面，可在项目目录启动任意静态文件服务器后访问。

## 文件完整性

已核对桌面原始文件与仓库副本的 SHA-256：

```text
雨巷九龍_codex_gpt6.3astra.html  21c499d2e2b52b74442e0d4c47d182ca39d6ffdfd710e9dc39c08d3067764be3
青凪渔港_codex_gpt6.3astra.html  392dbf5a3184c37ea3ab2192c876120f6da7b560f48b127fef5b00b9d6735e53
```

青凪渔港页面在临时目录中还找到一个同 SHA-256 的验证副本；雨巷九龍页面没有找到其他完全匹配的临时副本。

## 许可证

本仓库使用 [MIT + No Capture License 1.1（MITNC-1.1）](https://github.com/the-shop/mitnc#mit--no-capture-license-mitnc-11)，完整文本见 [`LICENSE`](./LICENSE)。该许可证的 SPDX 标识为 `LicenseRef-MITNC-1.1`。仓库中的第三方内容仍受其各自许可证约束。
