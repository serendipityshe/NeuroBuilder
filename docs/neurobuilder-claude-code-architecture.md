# NeuroBuilder Claude Code 插件架构文档

## 1. 文档目标

本文档用于收敛 `NeuroBuilder` 作为 `Claude Code plugin` 形态的第一版正式架构。

本架构重点回答以下问题：

- 为什么第一版聚焦 Claude Code 插件
- 插件整体由哪些部分组成
- MCP 在系统中承担什么职责
- 知识图谱如何融入插件体系
- 第一版的最小可运行闭环是什么
- 后续如何从最小版本扩展到完整产品

## 2. 形态判断

`NeuroBuilder` 第一版不优先做独立游戏，也不优先做传统 IDE 插件市场产品，而是优先聚焦为一个面向 `Claude Code` 的神经体系统插件。

原因如下：

- 项目的核心不是装饰型宠物，而是长期陪伴、成长记录、认知训练与知识引导
- Claude Code 插件体系天然支持 `commands`、`skills`、`hooks`、`agents`、`MCP servers`
- 神经体需要感知用户行为、记录成长、触发挑战、解锁知识，这些能力更适合通过 Claude Code 插件生态实现
- 第一版可以先以文本与结构化交互为主，避免一开始被重 UI 成本拖慢

因此，第一版产品定位可定义为：

> `NeuroBuilder` 是一个运行在 Claude Code 中的神经体成长系统插件，它通过行为感知、微挑战、结构进化和知识图谱，帮助用户在真实 AI 工作流中持续塑造并理解自己的神经体。

## 3. 总体架构概览

第一版整体建议采用如下结构：

1. `Claude Code Plugin Shell`
2. `NeuroBuilder MCP Server`
3. `Neuro Runtime`
4. `Knowledge Graph Layer`
5. `Persistent Storage`

可以将其理解为：

- 插件层负责交互入口
- MCP 层负责能力出口
- Runtime 负责神经体逻辑
- 图谱层负责知识结构
- 存储层负责长期成长记忆

## 4. 架构分层说明

### 4.1 Plugin Shell

职责：

- 向 Claude Code 注册插件身份
- 提供用户可直接使用的命令和技能
- 通过 hooks 感知用户行为
- 将请求转发给 MCP server
- 将返回结果转化为自然语言或结构化卡片

第一版建议包含：

- `plugin.json`
- `skills/`
- `commands/`
- `hooks/`
- `agents/`（可选，第一版可轻量）

### 4.2 MCP Server

职责：

- 维护神经体状态
- 记录行为信号
- 运行挑战逻辑
- 处理进化装配
- 查询知识卡
- 查询知识图谱

MCP server 是第一版真正的“神经中枢”。

原则上：

- Claude Code 插件侧不直接维护复杂状态
- 复杂成长逻辑和推荐逻辑都放在 MCP 内部

### 4.3 Neuro Runtime

职责：

- 计算初始画像
- 维护六维能力模型
- 处理行为信号到成长变化的映射
- 处理模块装配收益与代价
- 生成成长摘要与推荐路径

建议拆分为：

- `profile-engine`
- `growth-engine`
- `challenge-engine`
- `graph-engine`
- `storage`

### 4.4 Knowledge Graph Layer

职责：

- 维护 AI 概念、挑战、模块、知识卡、章节之间的关系
- 为推荐路径提供结构化依据
- 为 `/neurobuilder:neuro-graph` 提供查询底座
- 将“学什么、为什么学、怎么学、当前学到哪”串成成长地图

第一版图谱采用：

- 静态配置图谱
- 动态用户状态映射
- 查询时融合输出

### 4.5 Persistent Storage

职责：

- 持久化神经体状态
- 保存行为信号
- 保存已完成挑战
- 保存已解锁知识卡与模块
- 保存图谱进度

第一版建议：

- 先采用本地文件或轻量本地数据库
- 不急于引入复杂远程服务

## 5. 推荐目录结构

建议仓库结构如下：

```text
neurobuilder-plugin/
├── .claude-plugin/
│   └── plugin.json
├── skills/
│   ├── neuro-status/
│   │   └── SKILL.md
│   ├── neuro-reflect/
│   │   └── SKILL.md
│   ├── neuro-train/
│   │   └── SKILL.md
│   ├── neuro-evolve/
│   │   └── SKILL.md
│   └── neuro-graph/
│       └── SKILL.md
├── hooks/
│   └── hooks.json
├── commands/
│   ├── neuro-status.md
│   ├── neuro-train.md
│   ├── neuro-graph.md
│   └── neuro-reset.md
├── agents/
│   └── neuro-mentor.md
├── .mcp.json
├── bin/
│   └── neuro-mcp-server.js
├── data/
│   ├── modules.json
│   ├── challenges.json
│   ├── knowledge-graph.json
│   ├── profile-questions.json
│   └── knowledge-cards.json
├── runtime/
│   ├── profile-engine.ts
│   ├── growth-engine.ts
│   ├── graph-engine.ts
│   ├── challenge-engine.ts
│   └── storage.ts
└── README.md
```

## 6. 插件侧能力设计

第一版插件侧能力不追求多，而追求闭环清晰。

建议先提供 5 个主技能：

- `neuro-status`
- `neuro-reflect`
- `neuro-train`
- `neuro-evolve`
- `neuro-graph`

### 6.1 `neuro-status`

作用：

- 查看当前神经体状态
- 输出六维能力、主偏置、短板、最近成长信号、下一步建议

### 6.2 `neuro-reflect`

作用：

- 对最近一段时间的行为进行反思总结
- 输出成长摘要和结构平衡建议

### 6.3 `neuro-train`

作用：

- 发起一次微挑战
- 按当前画像和进度选择合适内容
- 在完成后触发成长与知识解锁

### 6.4 `neuro-evolve`

作用：

- 为神经体应用一个模块
- 改变能力结构和后续推荐路径

### 6.5 `neuro-graph`

作用：

- 查看当前知识图谱位置
- 查看已解锁节点、候选节点和推荐学习路径

## 7. Hooks 设计

Hooks 是第一版“神经体会成长”的关键来源。

第一版建议优先接入以下两个事件：

- `UserPromptSubmit`
- `PreToolUse`

### 7.1 `UserPromptSubmit`

作用：

- 分析用户提问风格与思考倾向
- 提取行为信号，如：
  - 细节导向
  - 全局导向
  - 探索导向
  - 归纳导向

### 7.2 `PreToolUse`

作用：

- 感知 Claude Code 即将使用的工具行为
- 例如：
  - 连续读文件
  - 连续查错误
  - 连续结构化分析
  - 连续做重构

这些信号不直接等于能力变化，而是先进入行为信号层，再由 `growth-engine` 做平滑更新。

## 8. MCP 工具域设计

第一版建议 MCP 分为 3 个子域：

### 8.1 Profile Domain

负责：

- 神经体初始化
- 画像读取
- 行为信号写入
- 成长总结

建议工具：

- `neuro_init_profile`
- `neuro_get_profile`
- `neuro_record_signal`
- `neuro_get_growth_summary`

### 8.2 Challenge Domain

负责：

- 微挑战生成与提交
- 模块进化与装配

建议工具：

- `neuro_run_challenge`
- `neuro_apply_evolution`

### 8.3 Knowledge Domain

负责：

- 知识卡获取
- 知识图谱查询

建议工具：

- `neuro_get_knowledge_card`
- `neuro_query_graph`

## 9. 神经体状态模型

第一版建议采用一套明确、可解释的状态对象。

```ts
type NeuroProfile = {
  id: string;
  name: string;
  stage: "seed" | "emerging" | "adaptive";
  dimensions: {
    detail: number;
    global: number;
    memory: number;
    abstraction: number;
    stability: number;
    exploration: number;
  };
  biases: string[];
  weakness: string;
  unlockedModules: string[];
  unlockedCards: string[];
  graphNodes: string[];
  recentSignals: NeuroSignal[];
};
```

其中：

- 六维能力用于承接成长系统
- `biases` 用于表达主偏置
- `weakness` 用于表达当前短板
- `graphNodes` 用于和知识图谱联动

## 10. 行为信号层

第一版建议建立独立的行为信号层，而不是让 hooks 直接修改画像。

```ts
type NeuroSignal = {
  type: "prompt" | "tool" | "challenge" | "reflection";
  tag: string;
  weight: number;
  timestamp: string;
  source: string;
};
```

设计原则：

- 先记录行为
- 再做平滑映射
- 限制每次变化幅度
- 防止画像剧烈抖动

示例映射：

- `detail_debugging` -> 提升 `detail`
- `structured_reasoning` -> 提升 `abstraction`
- `architecture_reasoning` -> 提升 `global`
- `rapid_trial` -> 提升 `exploration`

## 11. 知识图谱架构

第一版知识图谱的定位不是百科，而是成长地图。

### 11.1 节点类型

建议第一版仅保留 5 类节点：

- `concept`
- `module`
- `challenge`
- `card`
- `chapter`

### 11.2 边类型

建议第一版仅保留 8 类边：

- `prerequisite`
- `supports`
- `tests`
- `explains`
- `unlocks`
- `belongs_to`
- `contrasts_with`
- `recommended_for`

### 11.3 图谱与用户状态分离

建议采用：

- 静态图谱文件
- 动态用户进度状态
- 查询时融合返回

不要在第一版把所有用户状态直接写入主图谱。

## 12. 数据文件建议

建议将核心内容配置化：

- `modules.json`
- `challenges.json`
- `knowledge-cards.json`
- `knowledge-graph.json`
- `profile-questions.json`

这样做的好处是：

- 便于迭代内容
- 便于后续加新章节和新模块
- 便于区分“内容配置”和“运行逻辑”

## 13. 第一个垂直切片

第一版不要铺太开，建议只做一个完整垂直切片。

范围建议如下：

- 1 次初始画像构建
- 1 个状态查看技能
- 1 个微挑战技能
- 1 个成长反思技能
- 1 个最小知识图谱查询
- 2 个模块
- 1 到 2 张知识卡

主题建议聚焦：

- 局部感知
- 全局关系

推荐节点：

- `concept_local_features`
- `concept_global_relations`
- `module_hawk_eye`
- `module_global_sense`
- `challenge_observe_001`
- `challenge_relation_001`
- `card_local_vs_global`

这个切片的目标是验证：

- 神经体是否有存在感
- 行为是否能带来成长变化
- 微挑战是否能带来 AI 原理理解
- 知识图谱是否能形成路径引导

## 14. 推荐开发顺序

建议按以下顺序落地：

### 阶段 1：插件骨架

- 建立 `plugin.json`
- 建立最小 `skills`
- 建立最小 `.mcp.json`
- 启动 MCP server

### 阶段 2：画像与状态

- 实现 `neuro_init_profile`
- 实现 `neuro_get_profile`
- 建立最小存储

### 阶段 3：行为成长

- 接入 `UserPromptSubmit`
- 接入 `PreToolUse`
- 实现 `neuro_record_signal`

### 阶段 4：微挑战闭环

- 实现 `neuro_run_challenge`
- 实现知识卡返回
- 完成一次“挑战 -> 成长 -> 解锁”闭环

### 阶段 5：图谱闭环

- 增加最小图谱数据
- 实现 `neuro_query_graph`
- 完成“状态 -> 推荐路径 -> 新挑战”的图谱引导

## 15. 第一版明确不做

为了保证节奏，第一版明确不做：

- 不做重视觉动态宠物界面
- 不做复杂多用户系统
- 不做真正模型训练
- 不做大型图数据库系统
- 不做复杂剧情和世界地图
- 不做泛平台同时适配

第一版的关键不是“看起来很大”，而是“闭环成立”。

## 16. 架构结论

`NeuroBuilder` 在 Claude Code 中最合适的第一版形态，不是一个普通宠物插件，而是一个由 `skills + hooks + MCP + 知识图谱` 共同组成的神经体成长系统。

它的核心逻辑是：

- 用 hooks 感知行为
- 用 MCP 管理状态
- 用挑战推动成长
- 用知识卡解释变化
- 用知识图谱指引下一步

最终形成一条完整路径：

> 行为被感知 -> 神经体被更新 -> 挑战被触发 -> 知识被解释 -> 图谱给出方向 -> 用户继续成长

这就是 `NeuroBuilder` 作为 Claude Code 插件的第一版正式骨架。

## 17. 下一步建议

完成本架构后，最自然的下一步是：

1. 输出 `.claude-plugin/plugin.json` 草案
2. 输出 `.mcp.json` 草案
3. 输出第一版 5 个技能的 `SKILL.md` 草案
4. 输出 `knowledge-graph.json` 最小示例
5. 开始初始化插件仓库

建议下一步优先级：

1. `plugin.json`
2. `.mcp.json`
3. 最小 MCP server
4. `neuro-status` skill
5. 最小图谱数据

## 18. 参考资料

- Claude Code 插件文档：<https://code.claude.com/docs/en/plugins>
- Claude Code Hooks 文档：<https://code.claude.com/docs/en/hooks>
- Claude Code MCP 文档：<https://code.claude.com/docs/en/mcp>
