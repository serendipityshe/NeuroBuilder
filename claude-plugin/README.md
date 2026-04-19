# NeuroBuilder Claude Plugin

这个目录承载 `Claude Code plugin` 壳层资源。

## 目录说明

- `.claude-plugin/plugin.json`：插件元数据
- `.mcp.json`：本地 MCP 接入配置
- `bin/`：当前最小可运行 MCP 入口
- `skills/`：神经体技能入口
- `commands/`：命令说明
- `hooks/`：行为感知事件配置
- `agents/`：后续神经导师代理
- `data/`：图谱、模块、挑战、知识卡等内容数据

## 当前状态

- 已具备最小插件配置
- 已具备最小 MCP server 入口
- 已建立插件目录结构
- 已建立后续 skills / hooks / commands / agents 的占位文件夹

后续会逐步把运行时逻辑收敛到 `packages/neuro-mcp-server/`。
