# 灵感图鉴

首页把 35 条设计术语和 1,169 个实现示例放在同一个检索入口，保留 React Bits、React Bits Pro 和 React Suite 的演示地址。每条术语包含中英文名、适用位置和使用建议。带设计指南链接的条目可核对原文，示例名沿用各自组件库的命名。

- 按 `/` 或 `Ctrl/⌘ + K` 聚焦搜索框。用空格组合关键词，例如 `桌面 粒子`。在网站设计或操作系统下选位置，可查看推荐顺序和设计建议。排序由场景和内容匹配决定，没有采集使用频率。
- 点击「记录灵感」或直接粘贴截图。可添加链接、笔记、标签和多个位置。名称和标签会匹配词典，选中术语可带入英文名与分类。打开详情可放大截图、查看类似方案或复制给 AI。图片需另附。
- 个人记录保存在当前浏览器和站点的 IndexedDB。Pro 组件沿用原有本地收藏。换浏览器、域名、端口或清理站点前，通过「数据管理」导出 JSON 备份。导入时按编号保留已有记录，合并收藏。备份内含个人图片和笔记，注意保存位置。

维护词典时在 [glossary.js](src/atlas/glossary.js) 添加条目，用 `demo` 指向现有示例。分类、位置和优先推荐由 [taxonomy.js](src/atlas/taxonomy.js) 管理，示例从[各库目录](src/atlas/catalog.js) 汇入。给新特效配中文名时，使用 [names.json](src/atlas/names.json) 中的 slug 映射。条目 ID 同时用于收藏和备份，请保持稳定。

## React Bits 基础库

reactbits.dev 的本地复刻版：五个分类 **217 个组件**，每个组件页 = 预览画布 + Customize 控件 + Props 表 + Dependencies + Code 变体标签页。

| 分类 | 数量 |
| --- | --- |
| Text Animations | 33 |
| Animations | 38 |
| Components | 48 |
| Backgrounds | 64 |
| Micro Interactions | 34 |

## 在线体验

https://kingenbomb.github.io/

> HashRouter，无需 SPA fallback。
> **但必须部署在域名根**：`public/assets/**` 里的图片/视频/glb 在 demo 源码中是写死的绝对路径
> （`/assets/demo/...`），挂在 `/子路径/` 下会全部 404。所以用 `<user>.github.io` 仓库，
> 不要用 project page。

## 本地运行

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 产物在 dist/
```

技术栈：React 19 + Vite 8 + Chakra UI v3 + gsap 3.15（SplitText 插件已内置）+ three / ogl / vgpu。

## 来源与许可

- 组件源码 / demo / 样式：<https://github.com/DavidHDev/react-bits>（`vendor/` 为只读官方镜像快照，不入库）
- 许可：MIT + Commons Clause，Copyright (c) David Haz。
  可用于应用 / 网站 / 产品（含商用）；**不得把组件本身作为库或打包物再分发或出售**。
  原文见 [`RECON/LICENSE.md`](RECON/LICENSE.md)。

## 更多

架构说明、分批移植记录、验证报告见 [`NOTES.md`](NOTES.md) 与 [`RECON/`](RECON/)。
