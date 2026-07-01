# 海南 AI 国际文旅官 Hainan AI Global Guide

这是一个可本地运行的 Next.js + React + TypeScript + Tailwind CSS 项目，用于展示“海南热带文旅与黎苗非遗国际出海”的 AI 原生网页作品。

## 项目功能

- 输入游客需求，生成专属海南三天旅游方案。
- 展示推荐景点、海南美食、黎苗非遗文化介绍、英文宣传文案和注意事项。
- 支持“生成英文版”“复制结果”“重新生成”。
- 没有 DeepSeek API Key 时自动返回 mock 数据，方便参赛演示。
- 预留 `lib/ai.ts`，后续可接入 DeepSeek API。

## 文件作用

- `app/page.tsx`：首页和主要交互逻辑，包括输入框、按钮、结果展示。
- `app/api/generate/route.ts`：前端调用的 API 路由，负责接收需求并返回 AI 结果。
- `lib/ai.ts`：统一 AI 调用封装。这里读取 `DEEPSEEK_API_KEY`，没有 key 时返回 mock 数据。
- `types/ai.ts`：AI 结果的数据类型定义，方便 TypeScript 检查。
- `app/layout.tsx`：网页整体布局和页面标题。
- `app/globals.css`：全局样式和 Tailwind CSS 引入。
- `tailwind.config.ts`：Tailwind 配置，包含海蓝、椰绿等主题颜色。
- `package.json`：项目依赖和启动命令。
- `.env.example`：环境变量示例文件，不要把真实 API Key 写进代码。

## 安装依赖

进入项目目录：

```bash
cd hainan-ai-global-guide
```

安装依赖：

```bash
npm install
```

如果你在 Windows PowerShell 里看到“禁止运行脚本”之类的提示，请改用：

```bash
npm.cmd install
```

## 启动项目

开发模式启动：

```bash
npm run dev
```

Windows PowerShell 如果提示禁止运行脚本，请改用：

```bash
npm.cmd run dev
```

打开浏览器访问：

```text
http://localhost:3000
```

## 接入 DeepSeek API

1. 复制环境变量文件：

```bash
copy .env.example .env.local
```

macOS/Linux 使用：

```bash
cp .env.example .env.local
```

2. 打开 `.env.local`，填写你的 key：

```env
DEEPSEEK_API_KEY=你的 DeepSeek API Key
```

3. 重启开发服务：

```bash
npm run dev
```

真实 API Key 只应该放在 `.env.local`，不要写进 `lib/ai.ts` 或任何前端文件。

## 测试流程

1. 运行 `npm install`。
2. 运行 `npm run dev`。
3. 打开 `http://localhost:3000`。
4. 确认页面出现大标题“海南 AI 国际文旅官”和副标题“让 AI 带世界看见海南”。
5. 在输入框保留默认示例，点击“生成专属海南方案”。
6. 确认右侧或下方出现三天路线、景点、美食、黎苗非遗、英文文案和注意事项。
7. 点击“生成英文版”，确认内容切换为英文表达。
8. 点击“复制结果”，粘贴到任意文本编辑器，确认内容完整。
9. 修改输入框，例如“我是来自新加坡的亲子游客，喜欢雨林和美食”，点击“重新生成”。
10. 如果没有配置 API Key，页面仍应正常返回 mock 演示结果。
