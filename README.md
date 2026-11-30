# jia-03.github.io

一个中文个人网站，收录早期前端面试准备中的技术笔记和复习大纲。

## 本地运行

使用 Node.js 24。安装依赖后启动开发服务器。

```sh
npm ci
npm run dev
```

运行 `npm run build` 生成静态站点，运行 `npm run preview` 检查构建结果。

## 更新笔记

在 `src/content/notes/` 中编辑或添加 Markdown。文件名决定 `/notes/<文件名>/` 的文章地址，文件头包含 `title`、`description`、`category` 和 `order`。调整标题时可以保留文件名，已有链接仍然有效。把文章图片放在 `public/images/notes/`，用 `/images/notes/<图片文件名>` 引用。

站名和首页介绍在 `src/site.ts`。

## GitHub Pages

仓库使用 `<GitHub 用户名>.github.io` 的命名格式。在仓库的 **Settings → Pages → Source** 中选择 **GitHub Actions**，将源码推送到 `main`。工作流根据 GitHub 提供的仓库所有者生成站点地址，并发布静态文件。后续更新 `main` 会自动部署。
