# HTML 6.3 Astra Test

两个单文件的 WebGL 小场景，下载下来用浏览器打开就能看，不用联网，也不用装任何东西。样式和脚本都内嵌在 HTML 里，单个文件拷走也能跑。

## 雨巷九龍

![雨巷九龍](wide.jpg)

雨夜的九龍街景，霓虹灯、拉面摊、撑红伞的人，还有一辆停在路边的出租车。拖动可以环视，滚轮缩放，页面里还有雨声、机位、暂停和重置视角几个按钮。

文件：[`雨巷九龍_codex_gpt6.3astra_单轮在最后.html`](./雨巷九龍_codex_gpt6.3astra_单轮在最后.html)

另外两张截图也在根目录：`vertical.jpg` 是竖版构图，`nobloom.jpg` 是关掉泛光效果的样子，可以对照着看。

## 青凪渔港

![青凪渔港](aonagi-release.png)

一个微缩的渔港：码头、渔船、红白灯塔，山坡上还有个小村子。海面下面做了剖面，把视角压低到水面附近，能看到小鱼、海草和锚链。拖动旋转、滚轮缩放，双击回到全景。稍微等一会儿，灯塔会开始闪光，雨势变弱的时候还会出现彩虹。

文件：[`青凪渔港_codex_gpt6.3astra_单轮在最后.html`](./青凪渔港_codex_gpt6.3astra_单轮在最后.html)

`aonagi-roost.png` 和 `aonagi-zoom.png` 是另外两个视角的截图。

## 怎么打开

克隆仓库，或者直接把想要的那个 HTML 下载下来，用现代浏览器打开就行。需要浏览器支持 WebGL，建议开着硬件加速，画面会流畅一些。如果浏览器对 `file:///` 页面有限制，在目录里起个静态文件服务器再访问也可以。

## 源码

青凪渔港的源码在 [`source/aonagi/`](./source/aonagi/)，是几个 JS 模块加一个构建脚本，跑 `npm ci && npm run build` 就能重新打包出单文件 HTML，细节看那个目录自己的 README。

雨巷九龍没有构建工程，本身就是单文件，源码副本放在 [`source/kowloon/雨巷九龍.html`](./source/kowloon/雨巷九龍.html)。

## 许可证

[MIT + No Capture License 1.1（MITNC-1.1）](./LICENSE)，仓库里用到的第三方内容（比如青凪页面内嵌的 Three.js）按各自的许可证来。
