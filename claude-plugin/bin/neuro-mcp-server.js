#!/usr/bin/env node

"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");

const SERVER_NAME = "neurobuilder-core";
const SERVER_VERSION = "0.1.0";

const dataRoot = process.env.NEUROBUILDER_DATA_DIR
  ? path.resolve(process.env.NEUROBUILDER_DATA_DIR)
  : path.join(os.tmpdir(), "neurobuilder");
const profilesDir = path.join(dataRoot, "profiles");

const toolDefinitions = [
  {
    name: "neuro_init_profile",
    description:
      "Initialize a NeuroBuilder entity profile from questionnaire and micro-task signals.",
    inputSchema: {
      type: "object",
      properties: {
        user_id: {
          type: "string",
          description: "Stable user identifier for the Claude Code user."
        },
        entity_name: {
          type: "string",
          description: "Optional visible name for the neural companion."
        },
        seed_answers: {
          type: "object",
          properties: {
            questionnaire: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  value: { type: "string" }
                },
                required: ["id", "value"],
                additionalProperties: false
              }
            },
            micro_tasks: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  score: { type: "number" }
                },
                required: ["id", "score"],
                additionalProperties: false
              }
            }
          },
          additionalProperties: false
        },
        profile_adjustment: {
          type: "object",
          properties: {
            boost_dimension: {
              type: "string",
              enum: [
                "detail",
                "global",
                "memory",
                "abstraction",
                "stability",
                "exploration"
              ]
            },
            soften_weakness: {
              type: "string",
              enum: [
                "detail",
                "global",
                "memory",
                "abstraction",
                "stability",
                "exploration"
              ]
            }
          },
          additionalProperties: false
        }
      },
      required: ["user_id"],
      additionalProperties: false
    }
  },
  {
    name: "neuro_get_profile",
    description:
      "Read the current NeuroBuilder entity profile, including dimensions and recent signals.",
    inputSchema: {
      type: "object",
      properties: {
        user_id: {
          type: "string",
          description: "Stable user identifier for the Claude Code user."
        },
        include_recent_signals: {
          type: "boolean",
          description: "Whether to include recent behavioral signals."
        },
        include_recommendations: {
          type: "boolean",
          description: "Whether to include challenge and module recommendations."
        }
      },
      required: ["user_id"],
      additionalProperties: false
    }
  }
];

ensureDirSync(profilesDir);

let inputBuffer = "";

process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  inputBuffer += chunk;
  flushMessages();
});

process.stdin.on("end", () => {
  flushMessages(true);
});

function flushMessages(force) {
  let newlineIndex = inputBuffer.indexOf("\n");

  while (newlineIndex !== -1) {
    const line = inputBuffer.slice(0, newlineIndex).trim();
    inputBuffer = inputBuffer.slice(newlineIndex + 1);

    if (line) {
      handleRawMessage(line);
    }

    newlineIndex = inputBuffer.indexOf("\n");
  }

  if (force && inputBuffer.trim()) {
    handleRawMessage(inputBuffer.trim());
    inputBuffer = "";
  }
}

function handleRawMessage(line) {
  let message;

  try {
    message = JSON.parse(line);
  } catch (error) {
    writeError(null, -32700, "Invalid JSON", { message: error.message });
    return;
  }

  handleMessage(message);
}

function handleMessage(message) {
  if (!message || typeof message !== "object") {
    writeError(null, -32600, "Invalid request");
    return;
  }

  if (message.method === "notifications/initialized") {
    return;
  }

  switch (message.method) {
    case "initialize":
      writeResult(message.id, {
        protocolVersion: "2024-11-05",
        capabilities: {
          tools: {
            listChanged: false
          }
        },
        serverInfo: {
          name: SERVER_NAME,
          version: SERVER_VERSION
        }
      });
      return;
    case "ping":
      writeResult(message.id, {});
      return;
    case "tools/list":
      writeResult(message.id, {
        tools: toolDefinitions
      });
      return;
    case "tools/call":
      handleToolCall(message);
      return;
    default:
      if (typeof message.id !== "undefined") {
        writeError(message.id, -32601, `Method not found: ${message.method}`);
      }
  }
}

function handleToolCall(message) {
  const params = message.params || {};
  const toolName = params.name;
  const args = params.arguments || {};

  try {
    switch (toolName) {
      case "neuro_init_profile":
        writeResult(message.id, createToolResult(initProfile(args)));
        return;
      case "neuro_get_profile":
        writeResult(message.id, createToolResult(getProfile(args)));
        return;
      default:
        writeResult(
          message.id,
          createToolError(`Unknown NeuroBuilder tool: ${String(toolName || "")}`)
        );
    }
  } catch (error) {
    writeResult(
      message.id,
      createToolError(error.message || "Unexpected tool failure")
    );
  }
}

function initProfile(args) {
  const userId = requireUserId(args);
  const questionnaire = safeArray(args.seed_answers && args.seed_answers.questionnaire);
  const microTasks = safeArray(args.seed_answers && args.seed_answers.micro_tasks);
  const adjustment = args.profile_adjustment || {};
  const entityName =
    typeof args.entity_name === "string" && args.entity_name.trim()
      ? args.entity_name.trim()
      : createDefaultEntityName(userId);

  const dimensions = {
    detail: 50,
    global: 50,
    memory: 50,
    abstraction: 50,
    stability: 50,
    exploration: 50
  };

  applyQuestionnaire(questionnaire, dimensions);
  applyMicroTasks(microTasks, dimensions);
  applyAdjustment(adjustment, dimensions);
  clampDimensions(dimensions);

  const ordered = orderDimensions(dimensions);
  const weakness = ordered[ordered.length - 1][0];
  const biases = ordered
    .slice(0, 2)
    .filter((entry) => entry[1] >= 55)
    .map((entry) => toBiasLabel(entry[0]));

  const profile = {
    profile_id: `neuro_${sanitizeId(userId)}`,
    user_id: userId,
    entity_name: entityName,
    stage: "seed",
    dimensions,
    biases: biases.length ? biases : [toBiasLabel(ordered[0][0])],
    weakness,
    unlocked_modules: [],
    unlocked_cards: [],
    graph_nodes: [],
    recent_signals: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  saveProfile(profile);

  return {
    profile_id: profile.profile_id,
    entity_name: profile.entity_name,
    stage: profile.stage,
    dimensions: profile.dimensions,
    biases: profile.biases,
    weakness: profile.weakness,
    recommended_challenge_ids: recommendChallenges(profile),
    recommended_module_ids: recommendModules(profile),
    summary: summarizeProfile(profile)
  };
}

function getProfile(args) {
  const userId = requireUserId(args);
  const profile = loadProfile(userId);

  if (!profile) {
    throw new Error(
      `No NeuroBuilder profile found for user_id "${userId}". Run neuro_init_profile first.`
    );
  }

  const includeSignals = args.include_recent_signals !== false;
  const includeRecommendations = args.include_recommendations !== false;

  const result = {
    profile_id: profile.profile_id,
    entity_name: profile.entity_name,
    stage: profile.stage,
    dimensions: profile.dimensions,
    biases: profile.biases,
    weakness: profile.weakness,
    unlocked_modules: profile.unlocked_modules,
    unlocked_cards: profile.unlocked_cards,
    graph_nodes: profile.graph_nodes
  };

  if (includeSignals) {
    result.recent_signals = profile.recent_signals.slice(-5);
  }

  if (includeRecommendations) {
    result.recommendations = {
      next_challenge_ids: recommendChallenges(profile),
      next_module_ids: recommendModules(profile)
    };
  }

  return result;
}

function applyQuestionnaire(questionnaire, dimensions) {
  const questionnaireWeights = {
    detail_first: { detail: 10, global: -3 },
    global_first: { global: 10, detail: -3 },
    explore_then_refine: { exploration: 10, stability: -3 },
    refine_then_commit: { stability: 10, exploration: -3 },
    pattern_first: { abstraction: 10, detail: 2 },
    memorize_then_answer: { memory: 10, exploration: -2 },
    structured_reasoning: { abstraction: 8, stability: 4 },
    intuitive_leap: { exploration: 8, global: 4 }
  };

  for (const entry of questionnaire) {
    const weights = questionnaireWeights[entry.value];
    if (weights) {
      applyWeights(dimensions, weights);
    }
  }
}

function applyMicroTasks(microTasks, dimensions) {
  for (const task of microTasks) {
    const normalizedScore = normalizeScore(task.score);
    if (task.id.includes("detail")) {
      dimensions.detail += normalizedScore;
    } else if (task.id.includes("global") || task.id.includes("relation")) {
      dimensions.global += normalizedScore;
    } else if (task.id.includes("memory")) {
      dimensions.memory += normalizedScore;
    } else if (task.id.includes("abstract") || task.id.includes("pattern")) {
      dimensions.abstraction += normalizedScore;
    } else if (task.id.includes("stable")) {
      dimensions.stability += normalizedScore;
    } else if (task.id.includes("explore")) {
      dimensions.exploration += normalizedScore;
    }
  }
}

function applyAdjustment(adjustment, dimensions) {
  if (adjustment.boost_dimension && dimensions[adjustment.boost_dimension] !== undefined) {
    dimensions[adjustment.boost_dimension] += 6;
  }

  if (adjustment.soften_weakness && dimensions[adjustment.soften_weakness] !== undefined) {
    dimensions[adjustment.soften_weakness] += 4;
  }
}

function recommendChallenges(profile) {
  const weakness = profile.weakness;
  if (weakness === "detail") {
    return ["observe_001"];
  }
  if (weakness === "global") {
    return ["relation_001"];
  }
  if (weakness === "memory") {
    return ["memory_001"];
  }
  if (weakness === "abstraction") {
    return ["pattern_001"];
  }
  if (weakness === "stability") {
    return ["stability_001"];
  }
  return ["explore_001"];
}

function recommendModules(profile) {
  const weakness = profile.weakness;
  const moduleMap = {
    detail: ["hawk_eye"],
    global: ["global_sense"],
    memory: ["memory_loop"],
    abstraction: ["induction_core"],
    stability: ["stability_anchor"],
    exploration: ["exploration_pulse"]
  };
  return moduleMap[weakness] || ["hawk_eye"];
}

function summarizeProfile(profile) {
  const primaryBias = biasDisplayName(profile.biases[0]);
  return `你的神经体当前更偏向${primaryBias}，但${dimensionDisplayName(
    profile.weakness
  )}仍是最明显的短板。`;
}

function orderDimensions(dimensions) {
  return Object.entries(dimensions).sort((a, b) => b[1] - a[1]);
}

function toBiasLabel(dimension) {
  const labels = {
    detail: "detail-sensitive",
    global: "global-oriented",
    memory: "memory-focused",
    abstraction: "pattern-seeking",
    stability: "stability-anchored",
    exploration: "exploratory"
  };
  return labels[dimension] || dimension;
}

function biasDisplayName(bias) {
  const labels = {
    "detail-sensitive": "细节感知",
    "global-oriented": "全局观察",
    "memory-focused": "记忆保持",
    "pattern-seeking": "归纳抽象",
    "stability-anchored": "稳定一致",
    exploratory: "探索倾向"
  };
  return labels[bias] || bias;
}

function dimensionDisplayName(dimension) {
  const labels = {
    detail: "细节感知",
    global: "全局观察",
    memory: "记忆保持",
    abstraction: "归纳抽象",
    stability: "稳定一致",
    exploration: "探索倾向"
  };
  return labels[dimension] || dimension;
}

function requireUserId(args) {
  if (!args || typeof args.user_id !== "string" || !args.user_id.trim()) {
    throw new Error('The required field "user_id" must be a non-empty string.');
  }
  return args.user_id.trim();
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeScore(score) {
  if (typeof score !== "number" || Number.isNaN(score)) {
    return 0;
  }
  return Math.max(-10, Math.min(10, Math.round((score - 50) / 5)));
}

function applyWeights(dimensions, weights) {
  for (const [key, value] of Object.entries(weights)) {
    if (dimensions[key] !== undefined) {
      dimensions[key] += value;
    }
  }
}

function clampDimensions(dimensions) {
  for (const key of Object.keys(dimensions)) {
    dimensions[key] = Math.max(0, Math.min(100, Math.round(dimensions[key])));
  }
}

function createDefaultEntityName(userId) {
  const base = sanitizeId(userId).slice(0, 8) || "seed";
  return `Neuro-${base}`;
}

function sanitizeId(value) {
  return String(value).replace(/[^a-zA-Z0-9_-]/g, "_");
}

function getProfilePath(userId) {
  return path.join(profilesDir, `${sanitizeId(userId)}.json`);
}

function loadProfile(userId) {
  const profilePath = getProfilePath(userId);
  if (!fs.existsSync(profilePath)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(profilePath, "utf8"));
}

function saveProfile(profile) {
  ensureDirSync(profilesDir);
  profile.updated_at = new Date().toISOString();
  fs.writeFileSync(
    getProfilePath(profile.user_id),
    JSON.stringify(profile, null, 2),
    "utf8"
  );
}

function ensureDirSync(targetPath) {
  fs.mkdirSync(targetPath, { recursive: true });
}

function createToolResult(data) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            ok: true,
            data,
            meta: {
              version: SERVER_VERSION,
              timestamp: new Date().toISOString()
            },
            error: null
          },
          null,
          2
        )
      }
    ]
  };
}

function createToolError(message) {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            ok: false,
            data: null,
            meta: {
              version: SERVER_VERSION,
              timestamp: new Date().toISOString()
            },
            error: {
              message
            }
          },
          null,
          2
        )
      }
    ],
    isError: true
  };
}

function writeResult(id, result) {
  if (typeof id === "undefined" || id === null) {
    return;
  }
  writeMessage({
    jsonrpc: "2.0",
    id,
    result
  });
}

function writeError(id, code, message, data) {
  if (typeof id === "undefined") {
    return;
  }
  writeMessage({
    jsonrpc: "2.0",
    id,
    error: {
      code,
      message,
      data
    }
  });
}

function writeMessage(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}
