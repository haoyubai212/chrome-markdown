# Chrome Markdown

[English](README.md) | [简体中文](README.zh-CN.md)

用 Chrome 打开本地 Markdown 或 JSON 文件，就能在同一个标签页里阅读文档、比较表格数据、逐层查看嵌套结构，还能从侧栏切换同一目录下的文件。扩展可离线使用，只读不写。

![Chrome Markdown](design/browser-final.png)

## 安装与更新

1. 从 [v1.1.2 发布页](https://github.com/haoyubai212/chrome-markdown/releases/tag/v1.1.2) 下载 `chrome-markdown-1.1.2.zip`，解压到准备长期保留的文件夹。
2. 打开 `chrome://extensions`，开启**开发者模式**。
3. 点击**加载已解压的扩展程序**，选择包含 `manifest.json` 的文件夹。
4. 打开 Chrome Markdown 的**详情**，开启**允许访问文件网址**。
5. 将本地 `.md` 或 `.json` 文件拖进 Chrome 即可阅读。

**已安装旧版？** 将新版 ZIP 解压到原来加载的扩展目录，替换旧版文件。在扩展管理页点击 Chrome Markdown 的**重新加载**，再刷新已打开的文档。如果你加载的是源码构建生成的 `dist/`，请先重新构建。

## 阅读 JSON

扩展会根据文件结构选择视图。适合用表格展示的数组，可以在**表格**和**树形**之间切换。

- **表格**适合字段相近的对象数组。点击表头排序，点击任意一行，在右侧查看完整内容。排序后，`#` 列仍显示记录在原数组中的下标。工具栏右侧显示记录数和字段数。
- **树形**适合配置文件、嵌套对象和混合数组。可以逐层展开，也可以全部展开或收起。将鼠标移到字段上，即可复制原始 JSON 值或 `$[2].name` 这样的路径。
- **原文**仅在解析失败时显示。遇到语法错误时，阅读器会标出首个出错位置，并显示行号和列号。可以开启自动换行或复制原文。

长整数 ID 会保留原始数字。遇到同名字段时，阅读器使用树形视图保留每一项。表格和详情面板会把描述中的段落与换行标签显示为换行，所有 JSON 字符串都按文本处理。

## 阅读 Markdown

支持 `.md`、`.markdown`、`.mdown`、`.mkd` 和 `.mdx` 文件。阅读器支持 GitHub 风格 Markdown、代码高亮、KaTeX 数学公式、Mermaid 图表、YAML 文档属性和本地图片。MDX 文件按 Markdown 渲染，不执行 JSX。

切换到**大纲**即可跳转到指定标题。文档中的相对链接可以直接打开本地 Markdown 或 JSON 文件。点击同页标题链接时，页面滚动到对应位置，地址栏保持不变。

## 浏览文件夹

直接打开文件后，左侧显示它所在的目录，展开子文件夹时才读取其中的内容。按 `⌘K` 或 `Ctrl+K` 可以在已加载的目录中搜索文件名。侧栏可以调宽或收起，阅读设置支持调整字号、切换浅色或深色主题，以及切换中英文界面。

从侧栏切换文件时，Chrome 地址栏保留最初打开的文件地址。阅读器顶部的路径栏显示当前文件，点击旁边的复制按钮即可获取它的完整 `file://` 地址。开启自动刷新后，在编辑器中保存修改，阅读器会随之更新。

如需浏览其他目录，点击 Chrome 工具栏中的扩展图标，在独立阅读页选择**打开文件夹**。

## 隐私与权限

- 文件在本地读取，不会上传。扩展无需账号或后端，不含遥测和远程脚本。
- 直接打开文件时，读取范围限于文件所在目录及其子目录。通过文件夹选择器打开时，读取范围为你选择的目录。支持读取 Markdown、JSON 和本地图片。
- Chrome 的 `storage` 权限用于保存阅读设置。主动选择的文件夹句柄保存在浏览器的 IndexedDB 中。
- 文件树始终跳过 `.git`、`.svn`、`.hg`、`node_modules`、`dist` 和 `build`，其他隐藏项默认不显示。
- Markdown 中的 HTML 由 DOMPurify 清洗，Mermaid 使用 `securityLevel: strict`。

## 从源码构建

```bash
npm ci
npm run build
```

按上面的安装步骤加载生成的 `dist/` 文件夹。

```bash
npm run dev       # http://127.0.0.1:5173/reader.html?demo=1
npm run lint
npm test
npm run package   # releases/chrome-markdown-1.1.2.zip
```

## 许可证

[MIT](LICENSE)
