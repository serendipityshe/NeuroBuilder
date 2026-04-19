export type NeuroDimension =
  | "detail"
  | "global"
  | "memory"
  | "abstraction"
  | "stability"
  | "exploration";

export type NeuroStage = "seed" | "emerging" | "adaptive";

export type NeuroDimensions = Record<NeuroDimension, number>;

export type NeuroSignalType = "prompt" | "tool" | "challenge" | "reflection";

export interface NeuroSignal {
  type: NeuroSignalType;
  tag: string;
  weight: number;
  timestamp: string;
  source: string;
}

export interface NeuroProfile {
  id: string;
  userId: string;
  entityName: string;
  stage: NeuroStage;
  dimensions: NeuroDimensions;
  biases: string[];
  weakness: NeuroDimension;
  unlockedModules: string[];
  unlockedCards: string[];
  graphNodes: string[];
  recentSignals: NeuroSignal[];
}

export interface InitProfileInput {
  userId: string;
  entityName?: string;
  questionnaire?: Array<{ id: string; value: string }>;
  microTasks?: Array<{ id: string; score: number }>;
  boostDimension?: NeuroDimension;
  softenWeakness?: NeuroDimension;
}
