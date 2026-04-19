import type {
  InitProfileInput,
  NeuroDimension,
  NeuroDimensions,
  NeuroProfile
} from "./types.js";

const BASE_DIMENSIONS: NeuroDimensions = {
  detail: 50,
  global: 50,
  memory: 50,
  abstraction: 50,
  stability: 50,
  exploration: 50
};

export function createSeedProfile(input: InitProfileInput): NeuroProfile {
  const dimensions: NeuroDimensions = { ...BASE_DIMENSIONS };

  if (input.boostDimension) {
    dimensions[input.boostDimension] += 6;
  }

  if (input.softenWeakness) {
    dimensions[input.softenWeakness] += 4;
  }

  clampDimensions(dimensions);

  const ordered = orderDimensions(dimensions);
  const weakness = ordered[ordered.length - 1][0];
  const biases = ordered.slice(0, 2).map((entry) => entry[0]);

  return {
    id: `neuro_${sanitizeId(input.userId)}`,
    userId: input.userId,
    entityName: input.entityName?.trim() || `Neuro-${sanitizeId(input.userId).slice(0, 8)}`,
    stage: "seed",
    dimensions,
    biases: biases.map(toBiasLabel),
    weakness,
    unlockedModules: [],
    unlockedCards: [],
    graphNodes: [],
    recentSignals: []
  };
}

export function summarizeProfile(profile: NeuroProfile): string {
  return `你的神经体当前更偏向${toDisplayBias(profile.biases[0])}，但${toDisplayDimension(
    profile.weakness
  )}仍是最明显的短板。`;
}

export function clampDimensions(dimensions: NeuroDimensions): void {
  for (const key of Object.keys(dimensions) as NeuroDimension[]) {
    dimensions[key] = Math.max(0, Math.min(100, Math.round(dimensions[key])));
  }
}

export function orderDimensions(dimensions: NeuroDimensions): Array<[NeuroDimension, number]> {
  return Object.entries(dimensions).sort((a, b) => b[1] - a[1]) as Array<
    [NeuroDimension, number]
  >;
}

export function toBiasLabel(dimension: NeuroDimension): string {
  const labels: Record<NeuroDimension, string> = {
    detail: "detail-sensitive",
    global: "global-oriented",
    memory: "memory-focused",
    abstraction: "pattern-seeking",
    stability: "stability-anchored",
    exploration: "exploratory"
  };

  return labels[dimension];
}

export function toDisplayDimension(dimension: NeuroDimension): string {
  const labels: Record<NeuroDimension, string> = {
    detail: "细节感知",
    global: "全局观察",
    memory: "记忆保持",
    abstraction: "归纳抽象",
    stability: "稳定一致",
    exploration: "探索倾向"
  };

  return labels[dimension];
}

export function toDisplayBias(bias: string): string {
  const labels: Record<string, string> = {
    "detail-sensitive": "细节感知",
    "global-oriented": "全局观察",
    "memory-focused": "记忆保持",
    "pattern-seeking": "归纳抽象",
    "stability-anchored": "稳定一致",
    exploratory: "探索倾向"
  };

  return labels[bias] || bias;
}

function sanitizeId(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_");
}
