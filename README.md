# Aqara Developer Docs

Aqara 文档中心源码仓库。

- 站点：https://docs.aqara.com
- 官方仓库：https://github.com/aqara/aqara-developer-docs
- 技术栈：Docusaurus 3.9.2
- 语言：英文默认，另有简体中文
- 当前版本：仅维护 `Beta`

中文站点路径带 `/zh/`，例如：https://docs.aqara.com/zh/docs/aqara-studio/overview/introduction

## 环境

- Node.js >= 20
- npm

仓库使用 `package-lock.json`。请用 npm 安装依赖，不要按旧模板使用 yarn。

## 安装与本地预览

```bash
npm install
npm start
```

本地一般打开 http://localhost:3000 。中文在 `/zh/`。

## 构建

```bash
npm run build
```

构建产物在 `build/`。站点配置了 `onBrokenLinks: 'throw'`，死链会导致构建失败。

如需预览构建后的站点，并验证 AIOT 在线调试代理：

```bash
npm run build
npm run serve
```

`npm start` 使用开发代理；`npm run serve` 使用构建产物代理。线上由 `nginx.conf` 转发 `/aiot-proxy/...`。

## 协作与发布

1. Fork 官方仓库
2. 在自己的 fork 上改文档
3. 向官方仓库提 Pull Request
4. 合并到 `main` 后由 Jenkins 自动构建部署

不要直接向官方仓库 `main` 推 commit。仓库内目前没有 CI，提 PR 前请先在本地跑通 `npm run build`。

## 文档位置

| 用途 | 路径 |
| --- | --- |
| 英文正文 | `versioned_docs/version-Beta/` |
| 中文正文 | `i18n/zh/docusaurus-plugin-content-docs/version-Beta/` |
| 侧边栏 | `versioned_sidebars/version-Beta-sidebars.json` |
| 中文侧边栏分类名 | `i18n/zh/docusaurus-plugin-content-docs/version-Beta.json` |
| 站点配置 | `docusaurus.config.ts` |

根目录 `docs/` 和空的 `sidebars.ts` 不是当前正文入口。新增页面时，必须同时补中英文文件，并把页面 id 写进 `version-Beta-sidebars.json`。

源文本是中文。英文由翻译后放入英文目录。中英文相对路径和文件名保持一致。

## 图片

正文截图主要放在腾讯云 COS，用 COSBrowser 上传：

`https://itad-aqara-docs-1300889962.aqara.com/dev/img/...`

先上传，再在文档里写完整 URL。站点 Logo、favicon、首页图在 `static/img/`。

## 生成内容，不要手改产物

这些文件由脚本生成，改源文件后重新生成：

```bash
# OpenAPI：AIOT API、Data Export API
npm run gen-api-docs

# WebSocket Playground
npm run gen-asyncapi-playground-specs

# WebSocket 消息结构说明页
npm run gen-websocket-message-structure
```

`llms.txt` 会在构建时自动生成，覆盖当前 Docs 下拉列表中的产品。不要手改 `static/**/llms.txt`。

相关说明：

- [LLMS_MAINTENANCE.md](./LLMS_MAINTENANCE.md)
- [WEBSOCKET_PLAYGROUND_UPDATE_FLOW.md](./WEBSOCKET_PLAYGROUND_UPDATE_FLOW.md)
- [WEBSOCKET_MESSAGE_STRUCTURE_UPDATE_FLOW.md](./WEBSOCKET_MESSAGE_STRUCTURE_UPDATE_FLOW.md)

HTTP Push 对外说明页是手写 MDX，不会根据 `asyncapi/http-push/` 里的 YAML 自动生成。

## 常用检查

```bash
npm run build
node scripts/check-doc-navigation.mjs
```

协议脚本文档有改动时，再运行：

```bash
node scripts/check-protocol-script-docs.mjs
```
