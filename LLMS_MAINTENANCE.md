# llms.txt Maintenance Guide

本文档说明本项目中 `llms.txt` 的创建方式、配置入口、生成逻辑与后续维护方法。

## Overview

本项目中的 `llms.txt` 不是手写维护的，而是由生成器自动产出。

当前会生成以下几类文件：

- 站点级英文索引：`/llms.txt`
- 站点级中文索引：`/zh/llms.txt`
- 产品级英文索引：`/{product}/llms.txt`
- 产品级中文索引：`/zh/{product}/llms.txt`

产品清单不再写死在生成脚本里。生成器会读取 `docusaurus.config.ts` 中 Docs 下拉列表，按当前导航自动生成对应产品的 `llms.txt`。

当前导航中的产品包括：

- `aqara-studio`
- `aqara-developer`
- `aqara-builder`
- `aqara-life`
- `aqara-space`
- `aqara-openlink`

## Source Of Truth

`llms.txt` 的内容来自以下几个位置：

1. 产品清单：
   `docusaurus.config.ts` 里 Docs 下拉列表的 `label` 和 `activeBasePath`

2. 文档侧边栏结构：
   `versioned_sidebars/version-Beta-sidebars.json`

3. 英文文档源文件：
   `versioned_docs/version-Beta`

4. 中文文档源文件：
   `i18n/zh/docusaurus-plugin-content-docs/version-Beta`

5. 可选文案覆盖：
   `plugins/llms-generator/generator.cjs` 中的 `PRODUCT_OVERRIDES`

其中最重要的几条原则是：

- **只有出现在 `versioned_sidebars/version-Beta-sidebars.json` 中的文档，才会进入生成后的 `llms.txt`。**
- **英文源文件标记了 `draft: true` 的页面不会进入中英文 `llms.txt`。**
- **侧边栏里的内部 `type: "link"` 会按目标文档收录。**
- **新增产品时，只要文档、侧边栏和 Docs 下拉列表都已加上，构建时就会自动生成该产品的 `llms.txt`。**

## Generator Files

与 `llms.txt` 相关的核心实现文件如下：

- 生成逻辑：
  `plugins/llms-generator/generator.cjs`

- Docusaurus 插件入口：
  `plugins/llms-generator/index.cjs`

- 插件注册位置：
  `docusaurus.config.ts`

### generator.cjs 负责什么

`plugins/llms-generator/generator.cjs` 负责：

- 从 Docs 下拉列表发现产品
- 按产品 slug 匹配对应 sidebar
- 扫描英文和中文文档源目录
- 解析 Markdown / MDX front matter
- 从 sidebar 中筛选允许进入 `llms.txt` 的文档
- 排除草稿页
- 生成站点级和产品级的中英文 `llms.txt`
- 输出到 `static/` 和 `static/zh/`

`PRODUCT_OVERRIDES` 只用于覆盖已有产品的简介和推荐阅读。没有覆盖项时，生成器会使用默认简介，并用该产品侧边栏中前 2 篇可用文档作为推荐阅读。

### index.cjs 负责什么

`plugins/llms-generator/index.cjs` 负责：

- 在 Docusaurus 构建开始时调用生成器
- 在中文构建产物输出后，将 `static/zh` 下全部 `llms.txt` 复制到 `build/zh/...`

这一步很重要，因为 Docusaurus 的 i18n 构建会让静态文件路径表现得和源码目录不完全一致。复制列表现在会自动扫描 `static/zh`，新增产品后不需要再手改 `filesToCopy`。

## How llms.txt Is Generated

生成流程如下：

1. 读取 `docusaurus.config.ts` 的 Docs 下拉列表
2. 读取 `versioned_sidebars/version-Beta-sidebars.json`
3. 按产品 slug 匹配 sidebar，并提取其中的 doc id 和内部链接
4. 扫描英文与中文文档目录
5. 跳过 `draft: true` 的页面
6. 根据 doc id 匹配实际文档标题和链接
7. 生成：
   - `static/llms.txt`
   - `static/zh/llms.txt`
   - `static/{product}/llms.txt`
   - `static/zh/{product}/llms.txt`
8. 构建后再将中文版本覆盖到最终 `build/zh/...`

根索引中的“推荐优先阅读”取每个产品侧边栏里前 2 篇可用文档，并覆盖当前导航中的全部产品。

产品级索引中的“推荐优先阅读”优先使用 `PRODUCT_OVERRIDES.recommendedDocIds`；如果没有覆盖，则使用该产品前 2 篇可用文档。

链接统一写成 `https://docs.aqara.com/...` 绝对地址。页面上的“复制 llms.txt”会按当前访问域名改写这些链接。

## How To Update Existing llms.txt

如果你只是更新现有产品文档，通常不需要手改任何 `llms.txt` 文件。

### 场景 1：只是改文档内容

例如修改：

- 标题
- 描述
- 页面内容
- 文档链接路径

你只需要改对应的 `.md` 或 `.mdx` 文件，然后重新构建：

```bash
npm run build
```

### 场景 2：要让某篇文档进入或移出 llms.txt

你需要修改：

`versioned_sidebars/version-Beta-sidebars.json`

因为生成器只收录 sidebar 中出现过的页面。草稿页即使写在 sidebar 里，也不会进入索引。

改完之后重新构建：

```bash
npm run build
```

### 场景 3：要调整“推荐优先阅读”或产品简介

你需要修改：

`plugins/llms-generator/generator.cjs`

中的 `PRODUCT_OVERRIDES`，例如：

- `recommendedDocIds`
- `description.en`
- `description.zh`

改完后重新构建：

```bash
npm run build
```

## Manual Regeneration Without Full Build

如果只想重生成 `static` 下的 `llms.txt`，不跑完整站点构建，可以执行：

```bash
node -e "require('./plugins/llms-generator/generator.cjs').generateLlmsArtifacts(process.cwd())"
```

这适合在你只想检查生成结果时使用。

注意：

- 这一步只会更新 `static/...`
- 不会自动生成最终 `build/...`
- 如果你要验证最终站点输出，仍然应执行 `npm run build`

## How To Add A New Product From Scratch

如果未来需要新增一套产品文档，并自动生成对应的 `llms.txt`，建议按下面步骤执行。

### Step 1: Add docs

新增英文文档到：

`versioned_docs/version-Beta/{new-product}`

新增中文文档到：

`i18n/zh/docusaurus-plugin-content-docs/version-Beta/{new-product}`

### Step 2: Add the product sidebar

在：

`versioned_sidebars/version-Beta-sidebars.json`

里新增一组 sidebar。sidebar 中的文档 id 需要以新产品 slug 开头，例如：

```json
"aqaraNewProductSidebar": [
  "aqara-new-product/introduction"
]
```

如果页面没有进入这份 sidebar，它就不会进入生成后的 `llms.txt`。

### Step 3: Add the product to the Docs dropdown

在：

`docusaurus.config.ts`

的 Docs 下拉列表中新增一项，例如：

```ts
{
  label: "Aqara New Product",
  to: "docs/aqara-new-product/introduction",
  activeBasePath: "docs/aqara-new-product",
}
```

生成器会根据 `activeBasePath` 识别新产品，不需要再改 `PRODUCT_OVERRIDES`，也不需要再改复制列表。

### Step 4: Optional copy overrides

如果默认简介或“前 2 篇推荐阅读”不够用，再在 `PRODUCT_OVERRIDES` 里补一项。

### Step 5: Build

执行：

```bash
npm run build
```

### Step 6: Verify

重点检查以下文件：

- `build/aqara-new-product/llms.txt`
- `build/zh/aqara-new-product/llms.txt`
- `build/llms.txt`
- `build/zh/llms.txt`

并确认：

- 英文版内容为英文
- 中文版内容为中文
- 页面链接是否正确
- 推荐文档是否正确
- 根索引是否出现新产品

## Current Output Paths

当前建议以以下路径为准：

### English

- `build/llms.txt`
- `build/aqara-studio/llms.txt`
- `build/aqara-developer/llms.txt`
- `build/aqara-builder/llms.txt`
- `build/aqara-life/llms.txt`
- `build/aqara-space/llms.txt`
- `build/aqara-openlink/llms.txt`

### Chinese

- `build/zh/llms.txt`
- `build/zh/aqara-studio/llms.txt`
- `build/zh/aqara-developer/llms.txt`
- `build/zh/aqara-builder/llms.txt`
- `build/zh/aqara-life/llms.txt`
- `build/zh/aqara-space/llms.txt`
- `build/zh/aqara-openlink/llms.txt`

## Rules And Constraints

当前项目内 `llms.txt` 的维护规则如下：

- 不手写维护最终产物，统一通过生成器生成
- 产品清单以 Docs 下拉列表为准
- 不在 `llms.txt` 中收录 sidebar 未出现的页面
- 不收录 `draft: true` 的页面
- 中英文分别从各自文档源目录生成
- 根索引推荐阅读按“每产品前 2 篇”生成，并覆盖全部导航产品
- 产品级 `llms.txt` 当前不再包含 `Site root index` / `站点根索引`

## Recommended Workflow

日常维护建议采用下面的工作流：

1. 更新文档内容
2. 更新 `version-Beta-sidebars.json`（如有必要）
3. 如有新产品，把它加进 Docs 下拉列表
4. 如需定制简介或推荐阅读，更新 `PRODUCT_OVERRIDES`
5. 运行 `npm run build`
6. 检查 `build/.../llms.txt`

## Troubleshooting

### 中文 llms.txt 看起来还是英文

优先检查：

- `build/zh/{product}/llms.txt` 是否已经是中文
- 中文源文档是否存在于 `i18n/zh/...`

### 某篇文档没有进入 llms.txt

优先检查：

- 这篇文档是否出现在 `versioned_sidebars/version-Beta-sidebars.json`
- doc id 是否和 sidebar 中引用一致
- 对应英文源文件是否设置了 `draft: true`

### 新产品没有生成 llms.txt

优先检查：

- Docs 下拉列表是否已加入该产品
- `activeBasePath` 是否为 `docs/{product-slug}`
- sidebar 中是否有以该 slug 开头的文档 id

### 推荐优先阅读不对

优先检查：

- `plugins/llms-generator/generator.cjs` 中 `PRODUCT_OVERRIDES.recommendedDocIds`
- 如果没有覆盖项，检查该产品侧边栏前 2 篇可用文档
