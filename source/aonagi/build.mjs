import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const license = await readFile(require.resolve('three').replace(/build[\\/]three.cjs$/, 'LICENSE'), 'utf8')
const bundle = await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  platform: 'browser',
  format: 'iife',
  target: 'es2020',
  write: false,
  minify: true,
  legalComments: 'inline'
})
const code = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
await writeFile('青凪渔港.html', `<!doctype html>
<html lang="zh-CN"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>青凪漁港　・　天気雨</title><link rel="icon" href="data:,">
<style>html,body{margin:0;width:100%;height:100%;background:#e4f6f5;overflow:hidden}canvas{display:block;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}</style>
</head><body><!-- Three.js license
${license}
--><script>${code}</script></body></html>`)
