# NeuroBuilder

NeuroBuilder 是一个面向 `Claude Code` 的神经体成长系统项目。

当前仓库目标不是直接实现完整产品，而是先把后续开发所需的项目骨架、模块边界和插件结构搭起来，方便继续迭代与上传到 GitHub。

## 当前定位

- 宿主：`Claude Code plugin`
- 核心：`神经体画像 + 行为信号 + 微挑战 + 知识图谱`
- 架构：`claude-plugin + neuro-core + neuro-mcp-server + docs`

## 仓库结构

```text
NeuroBuilder/
├── README.md
├── package.json
├── tsconfig.base.json
├── .editorconfig
├── .gitattributes
├── .gitignore
├── docs/
├── packages/
│   ├── neuro-core/
│   └── neuro-mcp-server/
└── claude-plugin/
    ├── .claude-plugin/
    ├── .mcp.json
    ├── agents/
    ├── bin/
    ├── commands/
    ├── data/
    ├── hooks/
    └── skills/
```

## 模块职责

### `docs/`

沉淀产品规划、Claude Code 插件架构、后续知识图谱和实现方案。

### `packages/neuro-core/`

存放领域模型与核心逻辑：

- 神经体类型定义
- 六维能力系统
- 初始画像生成
- 推荐逻辑
- 后续成长计算的共享基础

### `packages/neuro-mcp-server/`

存放未来正式 MCP server 的 TypeScript 实现：

- MCP 服务入口
- tool 注册
- tool handler
- 持久化与 runtime 编排

### `claude-plugin/`

Claude Code 插件壳层：

- `plugin.json`
- `.mcp.json`
- `skills`
- `commands`
- `hooks`
- `agents`
- 插件使用的数据文件

目前 `claude-plugin/bin/neuro-mcp-server.js` 是最小可运行入口，后续可以逐步迁移到 `packages/neuro-mcp-server/` 的正式实现。

## 当前已完成

- 项目规划文档
- Claude Code 插件架构文档
- 最小 `plugin.json`
- 最小 `.mcp.json`
- 最小可运行 MCP server
- 基础内容数据文件
- monorepo 项目骨架

## 下一步推荐

1. 完成 `neuro_record_signal`
2. 完成 `neuro_run_challenge`
3. 完成第一个 `neuro-status` skill
4. 将 MCP 逻辑逐步迁移到 `packages/neuro-mcp-server/`
5. 增加最小知识图谱查询闭环
